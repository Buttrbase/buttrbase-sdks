mod client;
mod models;

use client::ButtrBaseClient;

#[tokio::main]
async fn main() {
    let mut client = ButtrBaseClient::new("https://api.buttrbase.com".to_string());

    let login_response = client
        .login("user@example.com", "yourpassword", "your-organization-name")
        .await;

    match login_response {
        Ok(resp) => println!("Logged in successfully: {:?}", resp),
        Err(e) => println!("Error logging in: {:?}", e),
    }
}