package buttrbasesdk

type User struct {
    ID       int    `json:"id"`
    UserUUID string `json:"user_uuid"`
    Email    string `json:"email"`
    OrgUUID  string `json:"org_uuid"`
}

// ... other models
