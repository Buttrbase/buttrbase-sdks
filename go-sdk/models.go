package buttrbasesdk

type User struct {
	ID       int    `json:"id"`
	UserUUID string `json:"user_uuid"`
	Email    string `json:"email"`
	OrgUUID  string `json:"org_uuid"`
}

type Profile struct {
	ID        int    `json:"id"`
	UserUUID  string `json:"user_uuid"`
	Email     string `json:"email"`
	FirstName string `json:"first_name"`
	LastName  string `json:"last_name"`
	Phone     string `json:"phone"`
	OrgUUID   string `json:"org_uuid"`
}

type LoginResponse struct {
	AccessToken string `json:"access_token"`
	User        User   `json:"user"`
}

type CheckoutResponse struct {
	ID  string `json:"id"`
	URL string `json:"url"`
}

type Invoice struct {
	ID               int    `json:"id"`
	UserID           int    `json:"user_id"`
	SubscriptionID   int    `json:"subscription_id"`
	Provider         string `json:"provider"`
	ProviderInvoiceID string `json:"provider_invoice_id"`
	Amount           int    `json:"amount"`
	Status           string `json:"status"`
	InvoicePDFURL    string `json:"invoice_pdf_url"`
	CreatedAt        string `json:"created_at"`
	UpdatedAt        string `json:"updated_at"`
}

type Permission struct {
	ID          int    `json:"id"`
	Name        string `json:"name"`
	Description string `json:"description"`
}

type Role struct {
	ID        int    `json:"id"`
	Name      string `json:"name"`
	ProductID int    `json:"product_id"`
}

type CreateRoleRequest struct {
	Name        string `json:"name"`
	Permissions []struct {
		ID int `json:"id"`
	} `json:"permissions"`
}

type HelpCategory struct {
	ID          int    `json:"id"`
	Name        string `json:"name"`
	Slug        string `json:"slug"`
	Description string `json:"description"`
	DisplayOrder int   `json:"display_order"`
	Visibility  string `json:"visibility"`
}

type HelpArticle struct {
	ID           int          `json:"id"`
	CategoryID   *int         `json:"category_id"`
	Title        string       `json:"title"`
	Slug         string       `json:"slug"`
	Summary      string       `json:"summary"`
	BodyMarkdown string       `json:"body_markdown"`
	BodyHTML     string       `json:"body_html"`
	Status       string       `json:"status"`
	Tags         []string     `json:"tags"`
	AuthorID     *int         `json:"author_id"`
	EditorID     *int         `json:"editor_id"`
	PublishedAt  *string      `json:"published_at"`
	CreatedAt    string       `json:"created_at"`
	UpdatedAt    string       `json:"updated_at"`
	HelpCategory HelpCategory `json:"help_category"`
}

type Organization struct {
	ID             int    `json:"id"`
	OrgUUID        string `json:"org_uuid"`
	Name           string `json:"name"`
	OrgDisplayName string `json:"org_display_name"`
	AppUUID        string `json:"app_uuid"`
	IconURL        string `json:"icon_url"`
}

type Team struct {
	ID       int    `json:"id"`
	TeamUUID string `json:"team_uuid"`
	OrgUUID  string `json:"org_uuid"`
	Name     string `json:"name"`
}

type ApiKey struct {
	ID        int    `json:"id"`
	KeyUUID   string `json:"key_uuid"`
	OrgUUID   string `json:"org_uuid"`
	Name      string `json:"name"`
	AccessKey string `json:"access_key"`
}

type OrgAddress struct {
	ID      int    `json:"id"`
	OrgUUID string `json:"org_uuid"`
	Street  string `json:"street"`
	City    string `json:"city"`
	State   string `json:"state"`
	Zip     string `json:"zip"`
	Country string `json:"country"`
}

type Subscription struct {
	ID                   int    `json:"id"`
	UserID               int    `json:"user_id"`
	UserUUID             string `json:"user_uuid"`
	PriceID              int    `json:"price_id"`
	Provider             string `json:"provider"`
	ProviderSubscriptionID string `json:"provider_subscription_id"`
	Status               string `json:"status"`
	CreatedAt            string `json:"created_at"`
	UpdatedAt            string `json:"updated_at"`
}

type UserAccount struct {
	ID          int    `json:"id"`
	AccountUUID string `json:"account_uuid"`
	DeviceUUID  string `json:"device_uuid"`
	Email       string `json:"email"`
	OrgName     string `json:"org_name"`
	OrgUUID     string `json:"org_uuid"`
	UserUUID    string `json:"user_uuid"`
}
