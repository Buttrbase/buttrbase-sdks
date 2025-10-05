use reqwest::{Client, Method, Response};
use serde::de::DeserializeOwned;
use serde_json::Value;
use std::collections::HashMap;
use thiserror::Error;

use crate::models::{
    ButtrBaseErrorResponse, CheckoutResponse, Credentials, CredentialsDetails, CreateCredentialsRequest,
    Invoice, LoginResponse, Profile, UpdateCredentialsRequest,
};

#[derive(Error, Debug)]
pub enum ButtrBaseClientError {
    #[error("Request error: {0}")]
    Request(#[from] reqwest::Error),
    #[error("API error: {message} (code: {code:?})")]
    Api {
        message: String,
        code: Option<String>,
    },
}

#[derive(Debug, Clone)]
pub struct ButtrBaseClient {
    base_url: String,
    client: Client,
    token: Option<String>,
}

impl ButtrBaseClient {
    pub fn new(base_url: String) -> Self {
        Self {
            base_url,
            client: Client::new(),
            token: None,
        }
    }

    pub async fn request<T: DeserializeOwned>(
        &self,
        method: Method,
        endpoint: &str,
        body: Option<&impl serde::Serialize>,
    ) -> Result<T, ButtrBaseClientError> {
        let url = format!("{}{}", self.base_url, endpoint);
        let mut request_builder = self.client.request(method, &url);

        if let Some(token) = &self.token {
            request_builder = request_builder.bearer_auth(token);
        }

        if let Some(body) = body {
            request_builder = request_builder.json(body);
        }

        let response = request_builder.send().await?;
        self.handle_response(response).await
    }

    async fn handle_response<T: DeserializeOwned>(
        &self,
        response: Response,
    ) -> Result<T, ButtrBaseClientError> {
        if response.status().is_success() {
            Ok(response.json::<T>().await?)
        } else {
            let error_response: ButtrBaseErrorResponse = response.json().await?;
            Err(ButtrBaseClientError::Api {
                message: error_response.error.message,
                code: error_response.error.code,
            })
        }
    }

    // Authentication
    pub async fn login(
        &mut self,
        email: &str,
        password: &str,
        org_name: &str,
    ) -> Result<LoginResponse, ButtrBaseClientError> {
        let mut body = HashMap::new();
        body.insert("email", email);
        body.insert("password", password);
        body.insert("org_name", org_name);

        let response: LoginResponse = self
            .request(Method::POST, "/api/auth/login", Some(&body))
            .await?;

        if let Some(token) = &response.access_token {
            self.token = Some(token.clone());
        }

        Ok(response)
    }

    // Profile
    pub async fn get_profile(&self) -> Result<Profile, ButtrBaseClientError> {
        self.request(Method::GET, "/api/profile", None::<&()>)
            .await
    }

    pub async fn update_profile(
        &self,
        data: &HashMap<&str, &str>,
    ) -> Result<Profile, ButtrBaseClientError> {
        self.request(Method::PUT, "/api/profile", Some(data)).await
    }

    // Billing
    pub async fn checkout(
        &self,
        price_id: &str,
        coupon_code: Option<&str>,
        add_ons: Option<Vec<&str>>,
    ) -> Result<CheckoutResponse, ButtrBaseClientError> {
        let mut body: HashMap<&str, Value> = HashMap::new();
        body.insert("priceId", price_id.into());
        if let Some(code) = coupon_code {
            body.insert("couponCode", code.into());
        }
        if let Some(ons) = add_ons {
            body.insert("addOns", ons.into());
        }

        self.request(Method::POST, "/api/billing/checkout", Some(&body))
            .await
    }

    pub async fn get_billing_history(&self) -> Result<Vec<Invoice>, ButtrBaseClientError> {
        self.request(Method::GET, "/api/billing/history", None::<&()>)
            .await
    }

    pub async fn get_provider_config(
        &self,
        provider: &str,
    ) -> Result<HashMap<String, Value>, ButtrBaseClientError> {
        self.request(
            Method::GET,
            &format!("/api/billing/config/{}", provider),
            None::<&()>,
        )
        .await
    }

    pub async fn add_add_on(&self, add_on: &str) -> Result<HashMap<String, Value>, ButtrBaseClientError> {
        let mut body = HashMap::new();
        body.insert("addOn", add_on);
        self.request(
            Method::POST,
            "/api/billing/subscriptions/add-on",
            Some(&body),
        )
        .await
    }

    pub async fn list_invoices(&self) -> Result<Vec<Invoice>, ButtrBaseClientError> {
        self.request(Method::GET, "/api/billing/invoices", None::<&()>)
            .await
    }

    // RBAC
    // App Administrator methods
    pub async fn get_product_permissions(
        &self,
        product_id: &str,
    ) -> Result<Vec<crate::models::Permission>, ButtrBaseClientError> {
        self.request(
            Method::GET,
            &format!("/api/v2/products/{}/permissions", product_id),
            None::<&()>,
        )
        .await
    }

    pub async fn create_product_role(
        &self,
        product_id: &str,
        role_data: &crate::models::CreateRoleRequest,
    ) -> Result<crate::models::Role, ButtrBaseClientError> {
        self.request(
            Method::POST,
            &format!("/api/v2/products/{}/roles", product_id),
            Some(role_data),
        )
        .await
    }

    // Org Administrator methods
    pub async fn get_assignable_roles(
        &self,
        org_uuid: &str,
        product_id: &str,
    ) -> Result<Vec<crate::models::Role>, ButtrBaseClientError> {
        self.request(
            Method::GET,
            &format!("/api/v2/organizations/{}/products/{}/roles", org_uuid, product_id),
            None::<&()>,
        )
        .await
    }

    pub async fn assign_role_to_user(
        &self,
        org_uuid: &str,
        user_uuid: &str,
        role_id: i32,
    ) -> Result<(), ButtrBaseClientError> {
        let mut body = HashMap::new();
        body.insert("roleId", role_id);
        self.request(
            Method::PUT,
            &format!("/api/v2/organizations/{}/users/{}/role", org_uuid, user_uuid),
            Some(&body),
        )
        .await
    }

    // Credentials
    pub async fn create_credentials(
        &self,
        data: &CreateCredentialsRequest<'_>,
    ) -> Result<Credentials, ButtrBaseClientError> {
        self.request(Method::POST, "/api/credentials", Some(data))
            .await
    }

    pub async fn list_credentials(&self) -> Result<Vec<Credentials>, ButtrBaseClientError> {
        self.request(Method::GET, "/api/credentials", None::<&()>)
            .await
    }

    pub async fn get_credentials_by_id(
        &self,
        id: i32,
    ) -> Result<Credentials, ButtrBaseClientError> {
        self.request(
            Method::GET,
            &format!("/api/credentials/{}", id),
            None::<&()>,
        )
        .await
    }

    pub async fn get_credentials_details(
        &self,
        id: i32,
    ) -> Result<CredentialsDetails, ButtrBaseClientError> {
        self.request(
            Method::GET,
            &format!("/api/credentials/{}/details", id),
            None::<&()>,
        )
        .await
    }

    pub async fn update_credentials(
        &self,
        id: i32,
        data: &UpdateCredentialsRequest<'_>,
    ) -> Result<Credentials, ButtrBaseClientError> {
        self.request(
            Method::PATCH,
            &format!("/api/credentials/{}", id),
            Some(data),
        )
        .await
    }

    pub async fn replace_credentials(
        &self,
        id: i32,
        data: &CreateCredentialsRequest<'_>,
    ) -> Result<Credentials, ButtrBaseClientError> {
        self.request(
            Method::PUT,
            &format!("/api/credentials/{}", id),
            Some(data),
        )
        .await
    }

    pub async fn delete_credentials(&self, id: i32) -> Result<(), ButtrBaseClientError> {
        self.request(
            Method::DELETE,
            &format!("/api/credentials/{}", id),
            None::<&()>,
        )
        .await
    }
}
