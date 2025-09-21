use reqwest::Client;
use serde::de::DeserializeOwned;
use std::collections::HashMap;

use crate::models::User;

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

    async fn request<T: DeserializeOwned>(
        &self,
        method: reqwest::Method,
        endpoint: &str,
        body: Option<HashMap<&str, &str>>,
    ) -> Result<T, reqwest::Error> {
        let url = format!("{}{}", self.base_url, endpoint);
        let mut request = self.client.request(method, &url);

        if let Some(token) = &self.token {
            request = request.bearer_auth(token);
        }

        if let Some(body) = body {
            request = request.json(&body);
        }

        let response = request.send().await?;
        response.json::<T>().await
    }

    // Authentication
    pub async fn login(
        &mut self,
        email: &str,
        password: &str,
        org_name: &str,
    ) -> Result<HashMap<String, serde_json::Value>, reqwest::Error> {
        let mut body = HashMap::new();
        body.insert("email", email);
        body.insert("password", password);
        body.insert("org_name", org_name);

        let response: HashMap<String, serde_json::Value> = self
            .request(reqwest::Method::POST, "/api/auth/login", Some(body))
            .await?;

        if let Some(token) = response.get("access_token").and_then(|v| v.as_str()) {
            self.token = Some(token.to_string());
        }

        Ok(response)
    }

    // ... other methods
}
