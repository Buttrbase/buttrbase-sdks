use serde::Deserialize;

#[derive(Deserialize, Debug)]
pub struct User {
    pub id: i32,
    pub user_uuid: String,
    pub email: String,
    pub org_uuid: String,
}

// ... other models
