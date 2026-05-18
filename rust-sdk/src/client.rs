use reqwest::{Client, Method, Response};
use serde::de::DeserializeOwned;
use serde_json::Value;
use std::collections::HashMap;
use thiserror::Error;

use crate::models::ButtrBaseErrorResponse;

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

// ─── Core ────────────────────────────────────────────────────────────────────

impl ButtrBaseClient {
    pub fn new(base_url: String) -> Self {
        Self {
            base_url,
            client: Client::new(),
            token: None,
        }
    }

    pub fn set_token(&mut self, token: &str) {
        self.token = Some(token.to_string());
    }

    pub async fn request<T: DeserializeOwned>(
        &self,
        method: Method,
        endpoint: &str,
        body: Option<&impl serde::Serialize>,
    ) -> Result<T, ButtrBaseClientError> {
        let url = format!("{}{}", self.base_url, endpoint);
        let mut rb = self.client.request(method, &url);

        if let Some(token) = &self.token {
            rb = rb.bearer_auth(token);
        }
        if let Some(body) = body {
            rb = rb.json(body);
        }

        let response = rb.send().await?;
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

    /// Build a query-string from optional params and append to an endpoint.
    fn build_url_with_params(endpoint: &str, params: Option<&HashMap<&str, &str>>) -> String {
        let mut url = endpoint.to_string();
        if let Some(p) = params {
            if !p.is_empty() {
                let qs: Vec<String> = p.iter().map(|(k, v)| format!("{}={}", k, v)).collect();
                url.push('?');
                url.push_str(&qs.join("&"));
            }
        }
        url
    }
}

// ─── Auth ────────────────────────────────────────────────────────────────────

impl ButtrBaseClient {
    pub async fn register(
        &self,
        email: &str,
        password: &str,
        username: &str,
        first_name: &str,
        last_name: &str,
        org_name: &str,
    ) -> Result<Value, ButtrBaseClientError> {
        let body = serde_json::json!({
            "email": email,
            "password": password,
            "username": username,
            "first_name": first_name,
            "last_name": last_name,
            "org_name": org_name,
        });
        self.request(Method::POST, "/api/auth/register", Some(&body))
            .await
    }

    pub async fn login(
        &mut self,
        email: &str,
        password: &str,
        org_name: Option<&str>,
    ) -> Result<Value, ButtrBaseClientError> {
        let body = serde_json::json!({
            "email": email,
            "password": password,
            "org_name": org_name,
        });
        let resp: Value = self
            .request(Method::POST, "/api/auth/login", Some(&body))
            .await?;
        if let Some(tok) = resp.get("access_token").and_then(|t| t.as_str()) {
            self.token = Some(tok.to_string());
        }
        Ok(resp)
    }

    pub async fn refresh(&mut self, refresh_token: &str) -> Result<Value, ButtrBaseClientError> {
        let body = serde_json::json!({ "refresh": refresh_token });
        let resp: Value = self
            .request(Method::POST, "/api/auth/refresh", Some(&body))
            .await?;
        if let Some(tok) = resp.get("token").and_then(|t| t.as_str()) {
            self.token = Some(tok.to_string());
        }
        Ok(resp)
    }

    pub async fn send_otp(&self, email: &str) -> Result<Value, ButtrBaseClientError> {
        let body = serde_json::json!({ "email": email });
        self.request(Method::POST, "/api/auth/otp", Some(&body))
            .await
    }

    pub async fn verify_otp(
        &mut self,
        email: &str,
        otp: &str,
    ) -> Result<Value, ButtrBaseClientError> {
        let body = serde_json::json!({ "email": email, "otp": otp });
        let resp: Value = self
            .request(Method::POST, "/api/auth/otp/verify", Some(&body))
            .await?;
        if let Some(tok) = resp.get("token").and_then(|t| t.as_str()) {
            self.token = Some(tok.to_string());
        }
        Ok(resp)
    }

    pub async fn send_phone_otp(&self, phone: &str) -> Result<Value, ButtrBaseClientError> {
        let body = serde_json::json!({ "phone": phone });
        self.request(Method::POST, "/api/auth/phone/otp", Some(&body))
            .await
    }

    pub async fn verify_phone_otp(
        &mut self,
        phone: &str,
        otp: &str,
    ) -> Result<Value, ButtrBaseClientError> {
        let body = serde_json::json!({ "phone": phone, "otp": otp });
        let resp: Value = self
            .request(Method::POST, "/api/auth/phone/otp/verify", Some(&body))
            .await?;
        if let Some(tok) = resp.get("token").and_then(|t| t.as_str()) {
            self.token = Some(tok.to_string());
        }
        Ok(resp)
    }

    pub async fn reset_password(
        &self,
        token: &str,
        password: &str,
    ) -> Result<Value, ButtrBaseClientError> {
        let body = serde_json::json!({ "token": token, "password": password });
        self.request(Method::POST, "/api/auth/reset-password", Some(&body))
            .await
    }

    pub async fn change_password(
        &self,
        password: &str,
        new_password: &str,
    ) -> Result<Value, ButtrBaseClientError> {
        let body = serde_json::json!({ "password": password, "new_password": new_password });
        self.request(Method::PUT, "/api/auth/change-password", Some(&body))
            .await
    }

    pub async fn lookup_organizations(
        &self,
        email: &str,
    ) -> Result<Value, ButtrBaseClientError> {
        let body = serde_json::json!({ "email": email });
        self.request(Method::POST, "/api/auth/organizations/lookup", Some(&body))
            .await
    }
}

// ─── Passkeys (WebAuthn) ─────────────────────────────────────────────────────

impl ButtrBaseClient {
    pub async fn passkey_register_begin(&self) -> Result<Value, ButtrBaseClientError> {
        self.request(Method::POST, "/api/passkeys/register/begin", None::<&()>)
            .await
    }

    pub async fn passkey_register_complete(
        &self,
        registration_state: &str,
        credential: &Value,
    ) -> Result<Value, ButtrBaseClientError> {
        let body = serde_json::json!({
            "registration_state": registration_state,
            "credential": credential,
        });
        self.request(Method::POST, "/api/passkeys/register/complete", Some(&body))
            .await
    }

    pub async fn passkey_authenticate_begin(&self) -> Result<Value, ButtrBaseClientError> {
        self.request(Method::POST, "/api/passkeys/authenticate/begin", None::<&()>)
            .await
    }

    pub async fn passkey_authenticate_complete(
        &self,
        auth_state: &str,
        credential: &Value,
    ) -> Result<Value, ButtrBaseClientError> {
        let body = serde_json::json!({
            "auth_state": auth_state,
            "credential": credential,
        });
        self.request(Method::POST, "/api/passkeys/authenticate/complete", Some(&body))
            .await
    }
}

// ─── Profile ─────────────────────────────────────────────────────────────────

impl ButtrBaseClient {
    pub async fn get_profile(&self) -> Result<Value, ButtrBaseClientError> {
        self.request(Method::GET, "/api/profile", None::<&()>).await
    }

    pub async fn update_profile(&self, data: &Value) -> Result<Value, ButtrBaseClientError> {
        self.request(Method::PUT, "/api/profile", Some(data)).await
    }
}

// ─── Users ───────────────────────────────────────────────────────────────────

impl ButtrBaseClient {
    pub async fn list_users(&self) -> Result<Value, ButtrBaseClientError> {
        self.request(Method::GET, "/api/users", None::<&()>).await
    }

    pub async fn get_user(&self, user_uuid: &str) -> Result<Value, ButtrBaseClientError> {
        self.request(
            Method::GET,
            &format!("/api/users/{}", user_uuid),
            None::<&()>,
        )
        .await
    }

    pub async fn update_user(
        &self,
        user_uuid: &str,
        data: &Value,
    ) -> Result<Value, ButtrBaseClientError> {
        self.request(
            Method::PUT,
            &format!("/api/users/{}", user_uuid),
            Some(data),
        )
        .await
    }
}

// ─── Organizations ───────────────────────────────────────────────────────────

impl ButtrBaseClient {
    pub async fn create_org(
        &self,
        name: &str,
        display_name: Option<&str>,
    ) -> Result<Value, ButtrBaseClientError> {
        let body = serde_json::json!({
            "name": name,
            "org_display_name": display_name,
        });
        self.request(Method::POST, "/api/organizations", Some(&body))
            .await
    }

    pub async fn update_org(
        &self,
        org_uuid: &str,
        data: &Value,
    ) -> Result<Value, ButtrBaseClientError> {
        self.request(
            Method::PUT,
            &format!("/api/organizations/{}", org_uuid),
            Some(data),
        )
        .await
    }

    pub async fn list_org_users(&self, org_uuid: &str) -> Result<Value, ButtrBaseClientError> {
        self.request(
            Method::GET,
            &format!("/api/v2/organizations/{}/users", org_uuid),
            None::<&()>,
        )
        .await
    }

    pub async fn get_org_address(&self, org_uuid: &str) -> Result<Value, ButtrBaseClientError> {
        self.request(
            Method::GET,
            &format!("/api/v2/organizations/{}/address", org_uuid),
            None::<&()>,
        )
        .await
    }

    pub async fn update_org_address(
        &self,
        org_uuid: &str,
        data: &Value,
    ) -> Result<Value, ButtrBaseClientError> {
        self.request(
            Method::PUT,
            &format!("/api/v2/organizations/{}/address", org_uuid),
            Some(data),
        )
        .await
    }
}

// ─── Apps ────────────────────────────────────────────────────────────────────

impl ButtrBaseClient {
    pub async fn list_apps(&self) -> Result<Value, ButtrBaseClientError> {
        self.request(Method::GET, "/api/apps", None::<&()>).await
    }

    pub async fn update_app(
        &self,
        app_uuid: &str,
        data: &Value,
    ) -> Result<Value, ButtrBaseClientError> {
        let mut body = data.clone();
        if let Some(obj) = body.as_object_mut() {
            obj.insert("app_uuid".to_string(), Value::String(app_uuid.to_string()));
        }
        self.request(
            Method::PUT,
            &format!("/api/apps/{}", app_uuid),
            Some(&body),
        )
        .await
    }

    pub async fn list_app_organizations(
        &self,
        app_uuid: &str,
    ) -> Result<Value, ButtrBaseClientError> {
        self.request(
            Method::GET,
            &format!("/api/apps/{}/organizations", app_uuid),
            None::<&()>,
        )
        .await
    }

    pub async fn get_app_client_config(
        &self,
        app_id: &str,
    ) -> Result<Value, ButtrBaseClientError> {
        self.request(
            Method::GET,
            &format!("/api/apps/{}/client-config", app_id),
            None::<&()>,
        )
        .await
    }

    pub async fn list_app_users(
        &self,
        app_uuid: &str,
        org_uuid: &str,
    ) -> Result<Value, ButtrBaseClientError> {
        self.request(
            Method::GET,
            &format!("/api/apps/{}/users?org_uuid={}", app_uuid, org_uuid),
            None::<&()>,
        )
        .await
    }
}

// ─── Teams ───────────────────────────────────────────────────────────────────

impl ButtrBaseClient {
    pub async fn create_team(
        &self,
        name: &str,
        org_uuid: &str,
    ) -> Result<Value, ButtrBaseClientError> {
        let body = serde_json::json!({ "name": name, "org_uuid": org_uuid });
        self.request(Method::POST, "/api/teams", Some(&body)).await
    }

    pub async fn list_org_teams(&self, org_uuid: &str) -> Result<Value, ButtrBaseClientError> {
        self.request(
            Method::GET,
            &format!("/api/organizations/{}/teams", org_uuid),
            None::<&()>,
        )
        .await
    }

    pub async fn list_team_members(
        &self,
        team_uuid: &str,
    ) -> Result<Value, ButtrBaseClientError> {
        self.request(
            Method::GET,
            &format!("/api/teams/{}/members", team_uuid),
            None::<&()>,
        )
        .await
    }

    pub async fn add_team_member(
        &self,
        team_uuid: &str,
        user_uuid: &str,
    ) -> Result<Value, ButtrBaseClientError> {
        let body = serde_json::json!({ "user_uuid": user_uuid });
        self.request(
            Method::POST,
            &format!("/api/teams/{}/members", team_uuid),
            Some(&body),
        )
        .await
    }

    pub async fn remove_team_member(
        &self,
        team_uuid: &str,
        user_uuid: &str,
    ) -> Result<Value, ButtrBaseClientError> {
        self.request(
            Method::DELETE,
            &format!("/api/teams/{}/members/{}", team_uuid, user_uuid),
            None::<&()>,
        )
        .await
    }
}

// ─── Invitations ─────────────────────────────────────────────────────────────

impl ButtrBaseClient {
    pub async fn create_invitation(
        &self,
        email: &str,
        org_uuid: &str,
        team_id: i32,
        role_id: i32,
    ) -> Result<Value, ButtrBaseClientError> {
        let body = serde_json::json!({
            "email": email,
            "org_uuid": org_uuid,
            "team_id": team_id,
            "role_id": role_id,
        });
        self.request(Method::POST, "/api/invitations", Some(&body))
            .await
    }

    pub async fn list_org_invitations(
        &self,
        org_uuid: &str,
    ) -> Result<Value, ButtrBaseClientError> {
        self.request(
            Method::GET,
            &format!("/api/invitations/{}", org_uuid),
            None::<&()>,
        )
        .await
    }

    pub async fn accept_invitation(
        &self,
        id: i32,
        token: &str,
    ) -> Result<Value, ButtrBaseClientError> {
        let body = serde_json::json!({ "token": token });
        self.request(
            Method::PUT,
            &format!("/api/invitations/{}/accept", id),
            Some(&body),
        )
        .await
    }

    pub async fn delete_invitation(&self, id: i32) -> Result<Value, ButtrBaseClientError> {
        self.request(
            Method::DELETE,
            &format!("/api/invitations/{}", id),
            None::<&()>,
        )
        .await
    }
}

// ─── Wallet ──────────────────────────────────────────────────────────────────

impl ButtrBaseClient {
    pub async fn get_wallet(&self) -> Result<Value, ButtrBaseClientError> {
        self.request(Method::GET, "/api/wallet", None::<&()>).await
    }

    pub async fn set_wallet_budget(&self, budget: f64) -> Result<Value, ButtrBaseClientError> {
        let body = serde_json::json!({ "budget": budget });
        self.request(Method::POST, "/api/wallet/budget", Some(&body))
            .await
    }

    pub async fn wallet_deposit(
        &self,
        amount: f64,
        description: Option<&str>,
    ) -> Result<Value, ButtrBaseClientError> {
        let body = serde_json::json!({ "amount": amount, "description": description });
        self.request(Method::POST, "/api/wallet/deposit", Some(&body))
            .await
    }

    pub async fn wallet_withdraw(
        &self,
        amount: f64,
        description: Option<&str>,
    ) -> Result<Value, ButtrBaseClientError> {
        let body = serde_json::json!({ "amount": amount, "description": description });
        self.request(Method::POST, "/api/wallet/withdraw", Some(&body))
            .await
    }

    pub async fn list_wallet_transactions(&self) -> Result<Value, ButtrBaseClientError> {
        self.request(Method::GET, "/api/wallet/transactions", None::<&()>)
            .await
    }

    pub async fn get_wallet_transaction(&self, id: i32) -> Result<Value, ButtrBaseClientError> {
        self.request(
            Method::GET,
            &format!("/api/wallet/transactions/{}", id),
            None::<&()>,
        )
        .await
    }
}

// ─── Subscriptions ───────────────────────────────────────────────────────────

impl ButtrBaseClient {
    pub async fn list_subscriptions(&self) -> Result<Value, ButtrBaseClientError> {
        self.request(Method::GET, "/api/subscriptions", None::<&()>)
            .await
    }

    pub async fn create_subscription(&self, data: &Value) -> Result<Value, ButtrBaseClientError> {
        self.request(Method::POST, "/api/subscriptions", Some(data))
            .await
    }

    pub async fn update_subscription(
        &self,
        id: i32,
        data: &Value,
    ) -> Result<Value, ButtrBaseClientError> {
        self.request(
            Method::PUT,
            &format!("/api/subscriptions/{}", id),
            Some(data),
        )
        .await
    }

    pub async fn cancel_subscription(&self, id: i32) -> Result<Value, ButtrBaseClientError> {
        self.request(
            Method::DELETE,
            &format!("/api/subscriptions/{}", id),
            None::<&()>,
        )
        .await
    }
}

// ─── Billing ─────────────────────────────────────────────────────────────────

impl ButtrBaseClient {
    pub async fn get_billing_history(&self) -> Result<Value, ButtrBaseClientError> {
        self.request(Method::GET, "/api/billing/history", None::<&()>)
            .await
    }
}

// ─── Agent Tokens ────────────────────────────────────────────────────────────

impl ButtrBaseClient {
    pub async fn list_agent_tokens(&self, org_id: i32) -> Result<Value, ButtrBaseClientError> {
        self.request(
            Method::GET,
            &format!("/api/agent-tokens/{}", org_id),
            None::<&()>,
        )
        .await
    }

    pub async fn create_agent_token(
        &self,
        name: &str,
        scopes: Option<&[&str]>,
        expires_in_days: Option<i32>,
    ) -> Result<Value, ButtrBaseClientError> {
        let body = serde_json::json!({
            "name": name,
            "scopes": scopes,
            "expires_in_days": expires_in_days,
        });
        self.request(Method::POST, "/api/agent-tokens", Some(&body))
            .await
    }

    pub async fn revoke_agent_token(&self, id: &str) -> Result<Value, ButtrBaseClientError> {
        self.request(
            Method::DELETE,
            &format!("/api/agent-tokens/{}", id),
            None::<&()>,
        )
        .await
    }
}

// ─── Features ────────────────────────────────────────────────────────────────

impl ButtrBaseClient {
    pub async fn list_features(&self) -> Result<Value, ButtrBaseClientError> {
        self.request(Method::GET, "/api/features", None::<&()>).await
    }

    pub async fn list_org_features(
        &self,
        org_uuid: &str,
    ) -> Result<Value, ButtrBaseClientError> {
        self.request(
            Method::GET,
            &format!("/api/organizations/{}/features", org_uuid),
            None::<&()>,
        )
        .await
    }

    pub async fn create_feature(&self, data: &Value) -> Result<Value, ButtrBaseClientError> {
        self.request(Method::POST, "/api/features", Some(data)).await
    }

    pub async fn update_feature(
        &self,
        id: i32,
        data: &Value,
    ) -> Result<Value, ButtrBaseClientError> {
        self.request(
            Method::PUT,
            &format!("/api/features/{}", id),
            Some(data),
        )
        .await
    }

    pub async fn delete_feature(&self, id: i32) -> Result<Value, ButtrBaseClientError> {
        self.request(
            Method::DELETE,
            &format!("/api/features/{}", id),
            None::<&()>,
        )
        .await
    }

    pub async fn toggle_org_feature(
        &self,
        org_uuid: &str,
        feature_id: i32,
        enabled: bool,
    ) -> Result<Value, ButtrBaseClientError> {
        let body = serde_json::json!({ "enabled": enabled });
        self.request(
            Method::PUT,
            &format!("/api/organizations/{}/features/{}", org_uuid, feature_id),
            Some(&body),
        )
        .await
    }
}

// ─── Environments ────────────────────────────────────────────────────────────

impl ButtrBaseClient {
    pub async fn list_environments(&self) -> Result<Value, ButtrBaseClientError> {
        self.request(Method::GET, "/api/environments", None::<&()>)
            .await
    }

    pub async fn create_environment(&self, data: &Value) -> Result<Value, ButtrBaseClientError> {
        self.request(Method::POST, "/api/environments", Some(data))
            .await
    }

    pub async fn update_environment(
        &self,
        id: i32,
        data: &Value,
    ) -> Result<Value, ButtrBaseClientError> {
        self.request(
            Method::PUT,
            &format!("/api/environments/{}", id),
            Some(data),
        )
        .await
    }

    pub async fn delete_environment(&self, id: i32) -> Result<Value, ButtrBaseClientError> {
        self.request(
            Method::DELETE,
            &format!("/api/environments/{}", id),
            None::<&()>,
        )
        .await
    }
}

// ─── Roles (RBAC) ───────────────────────────────────────────────────────────

impl ButtrBaseClient {
    pub async fn list_roles(&self) -> Result<Value, ButtrBaseClientError> {
        self.request(Method::GET, "/api/roles", None::<&()>).await
    }

    pub async fn list_permissions(&self) -> Result<Value, ButtrBaseClientError> {
        self.request(Method::GET, "/api/roles/permissions", None::<&()>)
            .await
    }

    pub async fn get_role_permissions(
        &self,
        role_id: i32,
    ) -> Result<Value, ButtrBaseClientError> {
        self.request(
            Method::GET,
            &format!("/api/roles/{}/permissions", role_id),
            None::<&()>,
        )
        .await
    }

    pub async fn update_role_permissions(
        &self,
        role_id: i32,
        permission_ids: &[i32],
    ) -> Result<Value, ButtrBaseClientError> {
        let body = serde_json::json!({ "permissions": permission_ids });
        self.request(
            Method::PUT,
            &format!("/api/roles/{}/permissions", role_id),
            Some(&body),
        )
        .await
    }

    pub async fn create_role(
        &self,
        name: &str,
        product_id: Option<i32>,
    ) -> Result<Value, ButtrBaseClientError> {
        let body = serde_json::json!({ "name": name, "product_id": product_id });
        self.request(Method::POST, "/api/admin/roles", Some(&body))
            .await
    }

    pub async fn assign_permission(
        &self,
        role_id: i32,
        permission_id: i32,
    ) -> Result<Value, ButtrBaseClientError> {
        let body = serde_json::json!({ "permission_id": permission_id });
        self.request(
            Method::POST,
            &format!("/api/admin/roles/{}/permissions", role_id),
            Some(&body),
        )
        .await
    }
}

// ─── Custom Data ─────────────────────────────────────────────────────────────

impl ButtrBaseClient {
    pub async fn get_app_custom_data(
        &self,
        app_uuid: &str,
    ) -> Result<Value, ButtrBaseClientError> {
        self.request(
            Method::GET,
            &format!("/api/custom-data/app/{}", app_uuid),
            None::<&()>,
        )
        .await
    }

    pub async fn set_app_custom_data(
        &self,
        app_uuid: &str,
        data: &Value,
    ) -> Result<Value, ButtrBaseClientError> {
        let body = serde_json::json!({ "data": data });
        self.request(
            Method::POST,
            &format!("/api/custom-data/app/{}", app_uuid),
            Some(&body),
        )
        .await
    }

    pub async fn get_org_custom_data(
        &self,
        org_uuid: &str,
    ) -> Result<Value, ButtrBaseClientError> {
        self.request(
            Method::GET,
            &format!("/api/custom-data/org/{}", org_uuid),
            None::<&()>,
        )
        .await
    }

    pub async fn set_org_custom_data(
        &self,
        org_uuid: &str,
        data: &Value,
    ) -> Result<Value, ButtrBaseClientError> {
        let body = serde_json::json!({ "data": data });
        self.request(
            Method::POST,
            &format!("/api/custom-data/org/{}", org_uuid),
            Some(&body),
        )
        .await
    }

    pub async fn get_user_custom_data(
        &self,
        user_uuid: &str,
    ) -> Result<Value, ButtrBaseClientError> {
        self.request(
            Method::GET,
            &format!("/api/custom-data/user/{}", user_uuid),
            None::<&()>,
        )
        .await
    }

    pub async fn set_user_custom_data(
        &self,
        user_uuid: &str,
        data: &Value,
    ) -> Result<Value, ButtrBaseClientError> {
        let body = serde_json::json!({ "data": data });
        self.request(
            Method::POST,
            &format!("/api/custom-data/user/{}", user_uuid),
            Some(&body),
        )
        .await
    }
}

// ─── Prompts ─────────────────────────────────────────────────────────────────

impl ButtrBaseClient {
    pub async fn list_prompts(
        &self,
        org_uuid: Option<&str>,
    ) -> Result<Value, ButtrBaseClientError> {
        let url = match org_uuid {
            Some(uuid) => format!("/api/prompts?org_uuid={}", uuid),
            None => "/api/prompts".to_string(),
        };
        self.request(Method::GET, &url, None::<&()>).await
    }

    pub async fn create_prompt(&self, data: &Value) -> Result<Value, ButtrBaseClientError> {
        self.request(Method::POST, "/api/prompts", Some(data)).await
    }

    pub async fn update_prompt(
        &self,
        id: i32,
        data: &Value,
    ) -> Result<Value, ButtrBaseClientError> {
        self.request(
            Method::PUT,
            &format!("/api/prompts/{}", id),
            Some(data),
        )
        .await
    }

    pub async fn delete_prompt(&self, id: i32) -> Result<Value, ButtrBaseClientError> {
        self.request(
            Method::DELETE,
            &format!("/api/prompts/{}", id),
            None::<&()>,
        )
        .await
    }
}

// ─── Audit Logs ──────────────────────────────────────────────────────────────

impl ButtrBaseClient {
    pub async fn list_audit_logs(
        &self,
        params: Option<&HashMap<&str, &str>>,
    ) -> Result<Value, ButtrBaseClientError> {
        let url = Self::build_url_with_params("/api/audit-logs", params);
        self.request(Method::GET, &url, None::<&()>).await
    }
}

// ─── Help ────────────────────────────────────────────────────────────────────

impl ButtrBaseClient {
    pub async fn list_help_categories(&self) -> Result<Value, ButtrBaseClientError> {
        self.request(Method::GET, "/api/help", None::<&()>).await
    }

    pub async fn get_help_category(&self, slug: &str) -> Result<Value, ButtrBaseClientError> {
        self.request(
            Method::GET,
            &format!("/api/help/categories/{}", slug),
            None::<&()>,
        )
        .await
    }

    pub async fn get_help_article(&self, slug: &str) -> Result<Value, ButtrBaseClientError> {
        self.request(
            Method::GET,
            &format!("/api/help/articles/{}", slug),
            None::<&()>,
        )
        .await
    }

    pub async fn search_help(&self, q: &str) -> Result<Value, ButtrBaseClientError> {
        self.request(
            Method::GET,
            &format!("/api/help/search?q={}", urlencoding::encode(q)),
            None::<&()>,
        )
        .await
    }

    pub async fn create_help_article(&self, data: &Value) -> Result<Value, ButtrBaseClientError> {
        self.request(Method::POST, "/api/help/admin/articles", Some(data))
            .await
    }

    pub async fn update_help_article(
        &self,
        id: i32,
        data: &Value,
    ) -> Result<Value, ButtrBaseClientError> {
        self.request(
            Method::PUT,
            &format!("/api/help/admin/articles/{}", id),
            Some(data),
        )
        .await
    }

    pub async fn delete_help_article(&self, id: i32) -> Result<Value, ButtrBaseClientError> {
        self.request(
            Method::DELETE,
            &format!("/api/help/admin/articles/{}", id),
            None::<&()>,
        )
        .await
    }

    pub async fn create_help_category(&self, data: &Value) -> Result<Value, ButtrBaseClientError> {
        self.request(Method::POST, "/api/help/admin/categories", Some(data))
            .await
    }

    pub async fn update_help_category(
        &self,
        id: i32,
        data: &Value,
    ) -> Result<Value, ButtrBaseClientError> {
        self.request(
            Method::PUT,
            &format!("/api/help/admin/categories/{}", id),
            Some(data),
        )
        .await
    }

    pub async fn delete_help_category(&self, id: i32) -> Result<Value, ButtrBaseClientError> {
        self.request(
            Method::DELETE,
            &format!("/api/help/admin/categories/{}", id),
            None::<&()>,
        )
        .await
    }
}

// ─── Entitlements ────────────────────────────────────────────────────────────

impl ButtrBaseClient {
    pub async fn check_entitlement(&self, data: &Value) -> Result<Value, ButtrBaseClientError> {
        self.request(Method::POST, "/api/entitlements/check", Some(data))
            .await
    }

    pub async fn check_entitlements_batch(
        &self,
        data: &Value,
    ) -> Result<Value, ButtrBaseClientError> {
        self.request(Method::POST, "/api/entitlements/check/batch", Some(data))
            .await
    }

    pub async fn get_effective_entitlements(&self) -> Result<Value, ButtrBaseClientError> {
        self.request(Method::GET, "/api/entitlements/effective", None::<&()>)
            .await
    }
}

// ─── Pricing ─────────────────────────────────────────────────────────────────

impl ButtrBaseClient {
    pub async fn preview_pricing(&self, data: &Value) -> Result<Value, ButtrBaseClientError> {
        self.request(Method::POST, "/api/pricing/preview", Some(data))
            .await
    }

    pub async fn get_pricing_quote(&self, data: &Value) -> Result<Value, ButtrBaseClientError> {
        self.request(Method::POST, "/api/pricing/quote", Some(data))
            .await
    }

    pub async fn create_checkout_session(
        &self,
        data: &Value,
    ) -> Result<Value, ButtrBaseClientError> {
        self.request(Method::POST, "/api/pricing/checkout-session", Some(data))
            .await
    }
}

// ─── Devices (Session Management) ────────────────────────────────────────────

impl ButtrBaseClient {
    pub async fn list_device_accounts(
        &self,
        device_uuid: &str,
    ) -> Result<Value, ButtrBaseClientError> {
        self.request(
            Method::GET,
            &format!("/api/devices/{}/accounts", device_uuid),
            None::<&()>,
        )
        .await
    }

    pub async fn add_device_account(
        &self,
        device_uuid: &str,
        data: &Value,
    ) -> Result<Value, ButtrBaseClientError> {
        self.request(
            Method::POST,
            &format!("/api/devices/{}/accounts", device_uuid),
            Some(data),
        )
        .await
    }

    pub async fn switch_active_account(
        &self,
        device_uuid: &str,
        account_uuid: &str,
    ) -> Result<Value, ButtrBaseClientError> {
        let body = serde_json::json!({ "account_uuid": account_uuid });
        self.request(
            Method::POST,
            &format!("/api/devices/{}/active-account", device_uuid),
            Some(&body),
        )
        .await
    }

    pub async fn get_device_session_inventory(
        &self,
        device_uuid: &str,
    ) -> Result<Value, ButtrBaseClientError> {
        self.request(
            Method::GET,
            &format!("/api/devices/{}/session-inventory", device_uuid),
            None::<&()>,
        )
        .await
    }

    pub async fn revoke_all_device_sessions(
        &self,
        device_uuid: &str,
    ) -> Result<Value, ButtrBaseClientError> {
        self.request(
            Method::POST,
            &format!("/api/devices/{}/revoke-all", device_uuid),
            None::<&()>,
        )
        .await
    }
}

// ─── Seed (Dev/Testing) ─────────────────────────────────────────────────────

impl ButtrBaseClient {
    pub async fn seed_full(&self, prefix: &str) -> Result<Value, ButtrBaseClientError> {
        let body = serde_json::json!({ "prefix": prefix });
        self.request(Method::POST, "/api/seed/full", Some(&body))
            .await
    }

    pub async fn seed_docs(&self) -> Result<Value, ButtrBaseClientError> {
        self.request(Method::GET, "/api/seed/full", None::<&()>)
            .await
    }
}
