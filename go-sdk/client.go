package buttrbasesdk

import (
	"bytes"
	"encoding/json"
	"fmt"
	"io/ioutil"
	"net/http"
)

type ButtrBaseError struct {
	Message string `json:"message"`
	Code    string `json:"code"`
}

func (e *ButtrBaseError) Error() string {
	return fmt.Sprintf("ButtrBase API Error: %s (code: %s)", e.Message, e.Code)
}

type ErrorResponse struct {
	Error ButtrBaseError `json:"error"`
}

type ButtrBaseClient struct {
	BaseURL    string
	HTTPClient *http.Client
	Token      string
	Version    string
}

func NewClient(baseURL string) *ButtrBaseClient {
	return &ButtrBaseClient{
		BaseURL:    baseURL,
		HTTPClient: &http.Client{},
		Version:    "1.0.0",
	}
}

func (c *ButtrBaseClient) SetVersion(version string) {
	c.Version = version
}

func (c *ButtrBaseClient) doRequest(method, endpoint string, data interface{}, target interface{}) error {
	var body []byte
	var err error
	if data != nil {
		body, err = json.Marshal(data)
		if err != nil {
			return err
		}
	}

	req, err := http.NewRequest(method, c.BaseURL+endpoint, bytes.NewBuffer(body))
	if err != nil {
		return err
	}

	req.Header.Set("Content-Type", "application/json")
	req.Header.Set("x-buttrbase-sdk-version", c.Version)

	if c.Version != "" && c.Version[0] == '2' {
		req.Header.Set("Accept", "application/x-flatbuffers, application/json")
	} else {
		req.Header.Set("Accept", "application/json")
	}

	if c.Token != "" {
		req.Header.Set("Authorization", "Bearer "+c.Token)
	}

	resp, err := c.HTTPClient.Do(req)
	if err != nil {
		return err
	}
	defer resp.Body.Close()

	if resp.StatusCode >= 400 {
		var errorResponse ErrorResponse
		if err := json.NewDecoder(resp.Body).Decode(&errorResponse); err != nil {
			bodyBytes, _ := ioutil.ReadAll(resp.Body)
			return fmt.Errorf("failed to decode error response: %s", string(bodyBytes))
		}
		return &errorResponse.Error
	}

	if target != nil {
		return json.NewDecoder(resp.Body).Decode(target)
	}

	return nil
}

// Authentication
func (c *ButtrBaseClient) GetStatus() (map[string]interface{}, error) {
	var status map[string]interface{}
	if err := c.doRequest("GET", "/api/auth/status", nil, &status); err != nil {
		return nil, err
	}
	return status, nil
}

func (c *ButtrBaseClient) SendOtp(email, app string) (map[string]interface{}, error) {
	data := map[string]string{
		"email": email,
		"app":   app,
	}
	var result map[string]interface{}
	if err := c.doRequest("POST", "/api/auth/otp", data, &result); err != nil {
		return nil, err
	}
	return result, nil
}

func (c *ButtrBaseClient) VerifyOtp(email, otp, app string) (map[string]interface{}, error) {
	data := map[string]string{
		"email": email,
		"otp":   otp,
		"app":   app,
	}
	var result map[string]interface{}
	if err := c.doRequest("POST", "/api/auth/otp/verify", data, &result); err != nil {
		return nil, err
	}
	return result, nil
}

func (c *ButtrBaseClient) SendPhoneOtp(phone, app string) (map[string]interface{}, error) {
	data := map[string]string{
		"phone": phone,
		"app":   app,
	}
	var result map[string]interface{}
	if err := c.doRequest("POST", "/api/auth/phone/otp", data, &result); err != nil {
		return nil, err
	}
	return result, nil
}

func (c *ButtrBaseClient) VerifyPhoneOtp(phone, otp, app string) (map[string]interface{}, error) {
	data := map[string]string{
		"phone": phone,
		"otp":   otp,
		"app":   app,
	}
	var result map[string]interface{}
	if err := c.doRequest("POST", "/api/auth/phone/otp/verify", data, &result); err != nil {
		return nil, err
	}
	return result, nil
}

func (c *ButtrBaseClient) VerifyEmail(email string) (map[string]interface{}, error) {
	data := map[string]string{
		"email": email,
	}
	var result map[string]interface{}
	if err := c.doRequest("POST", "/api/auth/verify-email", data, &result); err != nil {
		return nil, err
	}
	return result, nil
}

func (c *ButtrBaseClient) ActivateAccount(token string) (map[string]interface{}, error) {
	data := map[string]string{
		"token": token,
	}
	var result map[string]interface{}
	if err := c.doRequest("POST", "/api/auth/activate", data, &result); err != nil {
		return nil, err
	}
	return result, nil
}

func (c *ButtrBaseClient) SendMagicLink(email, application, orgName string) (map[string]interface{}, error) {
	data := map[string]string{
		"email":       email,
		"application": application,
		"org_name":    orgName,
	}
	var result map[string]interface{}
	if err := c.doRequest("POST", "/api/auth/magic-link", data, &result); err != nil {
		return nil, err
	}
	return result, nil
}

func (c *ButtrBaseClient) ResetPassword(token, password string) (map[string]interface{}, error) {
	data := map[string]string{
		"token":    token,
		"password": password,
	}
	var result map[string]interface{}
	if err := c.doRequest("POST", "/api/auth/reset-password", data, &result); err != nil {
		return nil, err
	}
	return result, nil
}

func (c *ButtrBaseClient) ChangePassword(password, newPassword string) (map[string]interface{}, error) {
	data := map[string]string{
		"password":     password,
		"new_password": newPassword,
	}
	var result map[string]interface{}
	if err := c.doRequest("PUT", "/api/auth/change-password", data, &result); err != nil {
		return nil, err
	}
	return result, nil
}

func (c *ButtrBaseClient) Login(email, password, orgName string) (*LoginResponse, error) {
	data := map[string]string{
		"email":    email,
		"password": password,
		"org_name": orgName,
	}
	var loginResponse LoginResponse
	if err := c.doRequest("POST", "/api/auth/login", data, &loginResponse); err != nil {
		return nil, err
	}

	if loginResponse.AccessToken != "" {
		c.Token = loginResponse.AccessToken
	}

	return &loginResponse, nil
}

// Profile
func (c *ButtrBaseClient) GetProfile() (*Profile, error) {
	var profile Profile
	if err := c.doRequest("GET", "/api/profile", nil, &profile); err != nil {
		return nil, err
	}
	return &profile, nil
}

func (c *ButtrBaseClient) UpdateProfile(data map[string]interface{}) (*Profile, error) {
	var profile Profile
	if err := c.doRequest("PUT", "/api/profile", data, &profile); err != nil {
		return nil, err
	}
	return &profile, nil
}

// Users
func (c *ButtrBaseClient) GetUsers(filters map[string]string) ([]User, error) {
	var users []User
	endpoint := "/api/users"
	if len(filters) > 0 {
		endpoint += "?"
		i := 0
		for k, v := range filters {
			if i > 0 {
				endpoint += "&"
			}
			endpoint += k + "=" + v
			i++
		}
	}
	if err := c.doRequest("GET", endpoint, nil, &users); err != nil {
		return nil, err
	}
	return users, nil
}

func (c *ButtrBaseClient) GetUserLevel(userUUID string) (map[string]interface{}, error) {
	var level map[string]interface{}
	if err := c.doRequest("GET", fmt.Sprintf("/api/users/%s/level", userUUID), nil, &level); err != nil {
		return nil, err
	}
	return level, nil
}

func (c *ButtrBaseClient) SetUserLevel(userUUID, userType string) (map[string]interface{}, error) {
	data := map[string]string{
		"type": userType,
	}
	var result map[string]interface{}
	if err := c.doRequest("POST", fmt.Sprintf("/api/users/%s/level", userUUID), data, &result); err != nil {
		return nil, err
	}
	return result, nil
}

func (c *ButtrBaseClient) GetUserProfilePicture(userUUID string) (map[string]interface{}, error) {
	var picture map[string]interface{}
	if err := c.doRequest("GET", fmt.Sprintf("/api/users/%s/picture", userUUID), nil, &picture); err != nil {
		return nil, err
	}
	return picture, nil
}

func (c *ButtrBaseClient) UploadUserProfilePicture(userUUID string, picture []byte) (map[string]interface{}, error) {
	var result map[string]interface{}
	if err := c.doRequest("POST", fmt.Sprintf("/api/users/%s/picture", userUUID), picture, &result); err != nil {
		return nil, err
	}
	return result, nil
}

func (c *ButtrBaseClient) UpdateUserStatus(userUUID string, active bool) (map[string]interface{}, error) {
	data := map[string]bool{
		"active": active,
	}
	var result map[string]interface{}
	if err := c.doRequest("PUT", fmt.Sprintf("/api/users/%s/status", userUUID), data, &result); err != nil {
		return nil, err
	}
	return result, nil
}

func (c *ButtrBaseClient) UpdateUserRole(userUUID, role string) (map[string]interface{}, error) {
	data := map[string]string{
		"role": role,
	}
	var result map[string]interface{}
	if err := c.doRequest("PUT", fmt.Sprintf("/api/users/%s/role", userUUID), data, &result); err != nil {
		return nil, err
	}
	return result, nil
}


// Billing
func (c *ButtrBaseClient) Checkout(priceId string, couponCode string, addOns []string) (*CheckoutResponse, error) {
	data := map[string]interface{}{
		"priceId": priceId,
	}
	if couponCode != "" {
		data["couponCode"] = couponCode
	}
	if len(addOns) > 0 {
		data["addOns"] = addOns
	}

	var checkoutResponse CheckoutResponse
	if err := c.doRequest("POST", "/api/billing/checkout", data, &checkoutResponse); err != nil {
		return nil, err
	}
	return &checkoutResponse, nil
}

func (c *ButtrBaseClient) GetBillingHistory() ([]Invoice, error) {
	var history []Invoice
	if err := c.doRequest("GET", "/api/billing/history", nil, &history); err != nil {
		return nil, err
	}
	return history, nil
}

func (c *ButtrBaseClient) GetProviderConfig(provider string) (map[string]interface{}, error) {
	var config map[string]interface{}
	if err := c.doRequest("GET", "/api/billing/config/"+provider, nil, &config); err != nil {
		return nil, err
	}
	return config, nil
}

func (c *ButtrBaseClient) AddAddOn(addOn interface{}) (map[string]interface{}, error) {
	data := map[string]interface{}{
		"addOn": addOn,
	}
	var result map[string]interface{}
	if err := c.doRequest("POST", "/api/billing/subscriptions/add-on", data, &result); err != nil {
		return nil, err
	}
	return result, nil
}

func (c *ButtrBaseClient) ListInvoices() ([]Invoice, error) {
	var invoices []Invoice
	if err := c.doRequest("GET", "/api/billing/invoices", nil, &invoices); err != nil {
		return nil, err
	}
	return invoices, nil
}

// RBAC
// App Administrator methods
func (c *ButtrBaseClient) GetProductPermissions(productID string) ([]Permission, error) {
	var permissions []Permission
	endpoint := fmt.Sprintf("/api/v2/products/%s/permissions", productID)
	if err := c.doRequest("GET", endpoint, nil, &permissions); err != nil {
		return nil, err
	}
	return permissions, nil
}

func (c *ButtrBaseClient) CreateProductRole(productID string, roleData CreateRoleRequest) (*Role, error) {
	var role Role
	endpoint := fmt.Sprintf("/api/v2/products/%s/roles", productID)
	if err := c.doRequest("POST", endpoint, roleData, &role); err != nil {
		return nil, err
	}
	return &role, nil
}

// Org Administrator methods
func (c *ButtrBaseClient) GetAssignableRoles(orgUUID, productID string) ([]Role, error) {
	var roles []Role
	endpoint := fmt.Sprintf("/api/v2/organizations/%s/products/%s/roles", orgUUID, productID)
	if err := c.doRequest("GET", endpoint, nil, &roles); err != nil {
		return nil, err
	}
	return roles, nil
}

func (c *ButtrBaseClient) AssignRoleToUser(orgUUID, userUUID string, roleID int) error {
	data := map[string]int{
		"roleId": roleID,
	}
	endpoint := fmt.Sprintf("/api/v2/organizations/%s/users/%s/role", orgUUID, userUUID)
	return c.doRequest("PUT", endpoint, data, nil)
}

// Help
func (c *ButtrBaseClient) GetHelpOverview() (map[string]interface{}, error) {
	var overview map[string]interface{}
	if err := c.doRequest("GET", "/api/help", nil, &overview); err != nil {
		return nil, err
	}
	return overview, nil
}

func (c *ButtrBaseClient) SearchHelp(query string) ([]HelpArticle, error) {
	var articles []HelpArticle
	if err := c.doRequest("GET", "/api/help/search?q="+query, nil, &articles); err != nil {
		return nil, err
	}
	return articles, nil
}

func (c *ButtrBaseClient) GetHelpCategory(slug string) (*HelpCategory, error) {
	var category HelpCategory
	if err := c.doRequest("GET", "/api/help/categories/"+slug, nil, &category); err != nil {
		return nil, err
	}
	return &category, nil
}

func (c *ButtrBaseClient) GetHelpArticle(slug string) (*HelpArticle, error) {
	var article HelpArticle
	if err := c.doRequest("GET", "/api/help/articles/"+slug, nil, &article); err != nil {
		return nil, err
	}
	return &article, nil
}

func (c *ButtrBaseClient) TrackHelpArticleView(slug string, contextKey string) error {
	data := map[string]string{
		"context_key": contextKey,
	}
	return c.doRequest("POST", "/api/help/articles/"+slug+"/view", data, nil)
}

func (c *ButtrBaseClient) SubmitHelpArticleFeedback(slug string, rating string, comment string) error {
	data := map[string]string{
		"rating":  rating,
		"comment": comment,
	}
	return c.doRequest("POST", "/api/help/articles/"+slug+"/feedback", data, nil)
}

// Help Admin
func (c *ButtrBaseClient) AdminListHelpArticles(status string, categoryID int) ([]HelpArticle, error) {
	var articles []HelpArticle
	endpoint := "/api/help/admin/articles"
	if status != "" || categoryID != 0 {
		endpoint += "?"
		if status != "" {
			endpoint += "status=" + status
		}
		if categoryID != 0 {
			if status != "" {
				endpoint += "&"
			}
			endpoint += fmt.Sprintf("category_id=%d", categoryID)
		}
	}
	if err := c.doRequest("GET", endpoint, nil, &articles); err != nil {
		return nil, err
	}
	return articles, nil
}

func (c *ButtrBaseClient) AdminUpsertHelpArticle(article HelpArticle) (*HelpArticle, error) {
	var newArticle HelpArticle
	if err := c.doRequest("POST", "/api/help/admin/articles", article, &newArticle); err != nil {
		return nil, err
	}
	return &newArticle, nil
}

func (c *ButtrBaseClient) AdminDeleteHelpArticle(articleID int) error {
	return c.doRequest("DELETE", fmt.Sprintf("/api/help/admin/articles/%d", articleID), nil, nil)
}

func (c *ButtrBaseClient) AdminListHelpCategories() ([]HelpCategory, error) {
	var categories []HelpCategory
	if err := c.doRequest("GET", "/api/help/admin/categories", nil, &categories); err != nil {
		return nil, err
	}
	return categories, nil
}

func (c *ButtrBaseClient) AdminUpsertHelpCategory(category HelpCategory) (*HelpCategory, error) {
	var newCategory HelpCategory
	if err := c.doRequest("POST", "/api/help/admin/categories", category, &newCategory); err != nil {
		return nil, err
	}
	return &newCategory, nil
}

func (c *ButtrBaseClient) AdminDeleteHelpCategory(categoryID int) error {
	return c.doRequest("DELETE", fmt.Sprintf("/api/help/admin/categories/%d", categoryID), nil, nil)
}

// Organizations
func (c *ButtrBaseClient) CreateOrganization(name, displayName string) (*Organization, error) {
	data := map[string]string{
		"name":               name,
		"org_display_name": displayName,
	}
	var org Organization
	if err := c.doRequest("POST", "/api/v2/organizations", data, &org); err != nil {
		return nil, err
	}
	return &org, nil
}

func (c *ButtrBaseClient) ListOrganizations() ([]Organization, error) {
	var orgs []Organization
	if err := c.doRequest("GET", "/api/v2/organizations", nil, &orgs); err != nil {
		return nil, err
	}
	return orgs, nil
}

func (c *ButtrBaseClient) ListOrganizationUsers(orgUUID string) ([]User, error) {
	var users []User
	if err := c.doRequest("GET", fmt.Sprintf("/api/v2/organizations/%s/users", orgUUID), nil, &users); err != nil {
		return nil, err
	}
	return users, nil
}

func (c *ButtrBaseClient) UpdateOrganization(orgUUID string, data map[string]interface{}) (*Organization, error) {
	var org Organization
	if err := c.doRequest("PUT", fmt.Sprintf("/api/v2/organizations/%s", orgUUID), data, &org); err != nil {
		return nil, err
	}
	return &org, nil
}

func (c *ButtrBaseClient) UploadOrganizationIcon(orgUUID string, icon []byte) (map[string]interface{}, error) {
	var result map[string]interface{}
	if err := c.doRequest("POST", fmt.Sprintf("/api/v2/organizations/%s/icon", orgUUID), icon, &result); err != nil {
		return nil, err
	}
	return result, nil
}

func (c *ButtrBaseClient) DeleteOrganization(orgUUID string) error {
	return c.doRequest("DELETE", fmt.Sprintf("/api/v2/organizations/%s", orgUUID), nil, nil)
}

func (c *ButtrBaseClient) ListApiKeys(orgUUID string) ([]ApiKey, error) {
	var keys []ApiKey
	if err := c.doRequest("GET", fmt.Sprintf("/api/v2/organizations/%s/api-keys", orgUUID), nil, &keys); err != nil {
		return nil, err
	}
	return keys, nil
}

func (c *ButtrBaseClient) CreateApiKey(orgUUID, name string) (*ApiKey, error) {
	data := map[string]string{
		"name": name,
	}
	var key ApiKey
	if err := c.doRequest("POST", fmt.Sprintf("/api/v2/organizations/%s/api-keys", orgUUID), data, &key); err != nil {
		return nil, err
	}
	return &key, nil
}

func (c *ButtrBaseClient) DeleteApiKey(orgUUID, keyUUID string) error {
	return c.doRequest("DELETE", fmt.Sprintf("/api/v2/organizations/%s/api-keys/%s", orgUUID, keyUUID), nil, nil)
}

func (c *ButtrBaseClient) GetOrganizationAddress(orgUUID string) (*OrgAddress, error) {
	var address OrgAddress
	if err := c.doRequest("GET", fmt.Sprintf("/api/v2/organizations/%s/address", orgUUID), nil, &address); err != nil {
		return nil, err
	}
	return &address, nil
}

func (c *ButtrBaseClient) UpdateOrganizationAddress(orgUUID string, data map[string]interface{}) (*OrgAddress, error) {
	var address OrgAddress
	if err := c.doRequest("POST", fmt.Sprintf("/api/v2/organizations/%s/address", orgUUID), data, &address); err != nil {
		return nil, err
	}
	return &address, nil
}

func (c *ButtrBaseClient) ListOrganizationTeams(orgUUID string) ([]Team, error) {
	var teams []Team
	if err := c.doRequest("GET", fmt.Sprintf("/api/v2/organizations/%s/teams", orgUUID), nil, &teams); err != nil {
		return nil, err
	}
	return teams, nil
}

func (c *ButtrBaseClient) GetOrganizationProductID(orgUUID string) (map[string]interface{}, error) {
	var result map[string]interface{}
	if err := c.doRequest("GET", fmt.Sprintf("/api/v2/organizations/%s/product", orgUUID), nil, &result); err != nil {
		return nil, err
	}
	return result, nil
}


func (c *ButtrBaseClient) CreateReferralCode(payload map[string]interface{}) (map[string]interface{}, error) {
	var result map[string]interface{}
	if err := c.doRequest("POST", "/api/v2/referrals/codes", payload, &result); err != nil {
		return nil, err
	}
	return result, nil
}

// Search & Discovery
func (c *ButtrBaseClient) SearchIndex(payload map[string]interface{}) (map[string]interface{}, error) {
	var result map[string]interface{}
	if err := c.doRequest("POST", "/api/v2/search/index", payload, &result); err != nil {
		return nil, err
	}
	return result, nil
}

func (c *ButtrBaseClient) SearchQuery(q string, options map[string]interface{}) (map[string]interface{}, error) {
	payload := map[string]interface{}{"q": q}
	for k, v := range options { payload[k] = v }
	var result map[string]interface{}
	if err := c.doRequest("POST", "/api/v2/search/query", payload, &result); err != nil {
		return nil, err
	}
	return result, nil
}


func (c *ButtrBaseClient) SearchChat(q string, options map[string]interface{}) (map[string]interface{}, error) {
	payload := map[string]interface{}{"q": q}
	for k, v := range options { payload[k] = v }
	var result map[string]interface{}
	if err := c.doRequest("POST", "/api/v2/search/chat", payload, &result); err != nil {
		return nil, err
	}
	return result, nil
}

// Lifecycle Jobs
func (c *ButtrBaseClient) EnqueueJob(name string, payload map[string]interface{}, options map[string]interface{}) (map[string]interface{}, error) {
	data := map[string]interface{}{"name": name, "payload": payload}
	for k, v := range options { data[k] = v }
	var result map[string]interface{}
	if err := c.doRequest("POST", "/api/v2/jobs/enqueue", data, &result); err != nil {
		return nil, err
	}
	return result, nil
}

// Notifications
func (c *ButtrBaseClient) SendNotification(payload map[string]interface{}) (map[string]interface{}, error) {
	var result map[string]interface{}
	if err := c.doRequest("POST", "/api/v2/notifications/send", payload, &result); err != nil {
		return nil, err
	}
	return result, nil
}

func (c *ButtrBaseClient) ListNotifications(filters map[string]string) ([]map[string]interface{}, error) {
	var result []map[string]interface{}
	if err := c.doRequest("GET", "/api/v2/notifications", nil, &result); err != nil {
		return nil, err
	}
	return result, nil
}

// Blog
func (c *ButtrBaseClient) ListBlogPosts(filters map[string]string) ([]map[string]interface{}, error) {
	var posts []map[string]interface{}
	endpoint := "/api/v2/blog/posts"
	if len(filters) > 0 {
		endpoint += "?"
		i := 0
		for k, v := range filters {
			if i > 0 {
				endpoint += "&"
			}
			endpoint += k + "=" + v
			i++
		}
	}
	if err := c.doRequest("GET", endpoint, nil, &posts); err != nil {
		return nil, err
	}
	return posts, nil
}

func (c *ButtrBaseClient) CreateBlogPost(payload map[string]interface{}) (map[string]interface{}, error) {
	var result map[string]interface{}
	if err := c.doRequest("POST", "/api/v2/blog/posts", payload, &result); err != nil {
		return nil, err
	}
	return result, nil
}

// Custom Variables
func (c *ButtrBaseClient) GetCustomVariable(key string) (map[string]interface{}, error) {
	var result map[string]interface{}
	if err := c.doRequest("GET", fmt.Sprintf("/api/v2/custom-variables/%s", key), nil, &result); err != nil {
		return nil, err
	}
	return result, nil
}

func (c *ButtrBaseClient) SetCustomVariable(key, value, scope string) (map[string]interface{}, error) {
	data := map[string]interface{}{
		"key":   key,
		"value": value,
	}
	if scope != "" {
		data["scope"] = scope
	}
	var result map[string]interface{}
	if err := c.doRequest("POST", "/api/v2/custom-variables", data, &result); err != nil {
		return nil, err
	}
	return result, nil
}

// Webhooks
func (c *ButtrBaseClient) RegisterWebhook(url string, events []string, orgUUID string) (map[string]interface{}, error) {
	data := map[string]interface{}{
		"url":    url,
		"events": events,
	}
	if orgUUID != "" {
		data["org_uuid"] = orgUUID
	}
	var result struct {
		Data map[string]interface{} `json:"data"`
	}
	if err := c.doRequest("POST", "/api/v2/webhooks", data, &result); err != nil {
		return nil, err
	}
	return result.Data, nil
}

// AI Gateway
func (c *ButtrBaseClient) AIChatCompletions(orgUUID, provider string, payload map[string]interface{}) (map[string]interface{}, error) {
	var body []byte
	var err error
	if payload != nil {
		body, err = json.Marshal(payload)
		if err != nil {
			return nil, err
		}
	}

	req, err := http.NewRequest("POST", "https://gateway.buttrbase.com/v1/chat/completions", bytes.NewBuffer(body))
	if err != nil {
		return nil, err
	}

	req.Header.Set("Content-Type", "application/json")
	req.Header.Set("x-buttrbase-target-org", orgUUID)
	req.Header.Set("x-buttrbase-provider", provider)

	if c.Token != "" {
		req.Header.Set("Authorization", "Bearer "+c.Token)
	}

	resp, err := c.HTTPClient.Do(req)
	if err != nil {
		return nil, err
	}
	defer resp.Body.Close()

	if resp.StatusCode >= 400 {
		var errorResponse ErrorResponse
		if err := json.NewDecoder(resp.Body).Decode(&errorResponse); err != nil {
			bodyBytes, _ := ioutil.ReadAll(resp.Body)
			return nil, fmt.Errorf("failed to decode error response: %s", string(bodyBytes))
		}
		return nil, &errorResponse.Error
	}

	var target map[string]interface{}
	if err := json.NewDecoder(resp.Body).Decode(&target); err != nil {
		return nil, err
	}
	return target, nil
}

// ── Auth (additional) ───────────────────────────────────────────

func (c *ButtrBaseClient) Register(email, password, username, firstName, lastName, orgName string) (map[string]interface{}, error) {
	data := map[string]string{
		"email":      email,
		"password":   password,
		"username":   username,
		"first_name": firstName,
		"last_name":  lastName,
		"org_name":   orgName,
	}
	var result map[string]interface{}
	if err := c.doRequest("POST", "/api/auth/register", data, &result); err != nil {
		return nil, err
	}
	return result, nil
}

func (c *ButtrBaseClient) RefreshToken(refreshToken string) (map[string]interface{}, error) {
	data := map[string]string{
		"refresh": refreshToken,
	}
	var result map[string]interface{}
	if err := c.doRequest("POST", "/api/auth/refresh", data, &result); err != nil {
		return nil, err
	}
	if token, ok := result["token"].(string); ok && token != "" {
		c.Token = token
	}
	return result, nil
}

func (c *ButtrBaseClient) LookupOrganizations(email string) (map[string]interface{}, error) {
	data := map[string]string{
		"email": email,
	}
	var result map[string]interface{}
	if err := c.doRequest("POST", "/api/auth/organizations/lookup", data, &result); err != nil {
		return nil, err
	}
	return result, nil
}

// ── Passkeys (WebAuthn) ─────────────────────────────────────────

func (c *ButtrBaseClient) PasskeyRegisterBegin() (map[string]interface{}, error) {
	var result map[string]interface{}
	if err := c.doRequest("POST", "/api/passkeys/register/begin", nil, &result); err != nil {
		return nil, err
	}
	return result, nil
}

func (c *ButtrBaseClient) PasskeyRegisterComplete(registrationState string, credential map[string]interface{}) (map[string]interface{}, error) {
	data := map[string]interface{}{
		"registration_state": registrationState,
		"credential":         credential,
	}
	var result map[string]interface{}
	if err := c.doRequest("POST", "/api/passkeys/register/complete", data, &result); err != nil {
		return nil, err
	}
	return result, nil
}

func (c *ButtrBaseClient) PasskeyAuthenticateBegin() (map[string]interface{}, error) {
	var result map[string]interface{}
	if err := c.doRequest("POST", "/api/passkeys/authenticate/begin", nil, &result); err != nil {
		return nil, err
	}
	return result, nil
}

func (c *ButtrBaseClient) PasskeyAuthenticateComplete(authState string, credential map[string]interface{}) (map[string]interface{}, error) {
	data := map[string]interface{}{
		"auth_state": authState,
		"credential": credential,
	}
	var result map[string]interface{}
	if err := c.doRequest("POST", "/api/passkeys/authenticate/complete", data, &result); err != nil {
		return nil, err
	}
	return result, nil
}

// ── Apps ─────────────────────────────────────────────────────────

func (c *ButtrBaseClient) ListApps() ([]map[string]interface{}, error) {
	var apps []map[string]interface{}
	if err := c.doRequest("GET", "/api/apps", nil, &apps); err != nil {
		return nil, err
	}
	return apps, nil
}

func (c *ButtrBaseClient) UpdateApp(appUuid string, data map[string]interface{}) (map[string]interface{}, error) {
	data["app_uuid"] = appUuid
	var result map[string]interface{}
	if err := c.doRequest("PUT", fmt.Sprintf("/api/apps/%s", appUuid), data, &result); err != nil {
		return nil, err
	}
	return result, nil
}

func (c *ButtrBaseClient) ListAppOrganizations(appUuid string) ([]map[string]interface{}, error) {
	var orgs []map[string]interface{}
	if err := c.doRequest("GET", fmt.Sprintf("/api/apps/%s/organizations", appUuid), nil, &orgs); err != nil {
		return nil, err
	}
	return orgs, nil
}

func (c *ButtrBaseClient) GetAppClientConfig(appId string) (map[string]interface{}, error) {
	var config map[string]interface{}
	if err := c.doRequest("GET", fmt.Sprintf("/api/apps/%s/client-config", appId), nil, &config); err != nil {
		return nil, err
	}
	return config, nil
}

func (c *ButtrBaseClient) ListAppUsers(appUuid, orgUuid string) ([]map[string]interface{}, error) {
	var users []map[string]interface{}
	if err := c.doRequest("GET", fmt.Sprintf("/api/apps/%s/users?org_uuid=%s", appUuid, orgUuid), nil, &users); err != nil {
		return nil, err
	}
	return users, nil
}

// ── Teams ────────────────────────────────────────────────────────

func (c *ButtrBaseClient) CreateTeam(name, orgUuid string) (map[string]interface{}, error) {
	data := map[string]string{
		"name":     name,
		"org_uuid": orgUuid,
	}
	var result map[string]interface{}
	if err := c.doRequest("POST", "/api/teams", data, &result); err != nil {
		return nil, err
	}
	return result, nil
}

func (c *ButtrBaseClient) ListOrgTeams(orgUuid string) ([]map[string]interface{}, error) {
	var teams []map[string]interface{}
	if err := c.doRequest("GET", fmt.Sprintf("/api/organizations/%s/teams", orgUuid), nil, &teams); err != nil {
		return nil, err
	}
	return teams, nil
}

func (c *ButtrBaseClient) ListTeamMembers(teamUuid string) ([]map[string]interface{}, error) {
	var members []map[string]interface{}
	if err := c.doRequest("GET", fmt.Sprintf("/api/teams/%s/members", teamUuid), nil, &members); err != nil {
		return nil, err
	}
	return members, nil
}

func (c *ButtrBaseClient) AddTeamMember(teamUuid, userUuid string) (map[string]interface{}, error) {
	data := map[string]string{
		"user_uuid": userUuid,
	}
	var result map[string]interface{}
	if err := c.doRequest("POST", fmt.Sprintf("/api/teams/%s/members", teamUuid), data, &result); err != nil {
		return nil, err
	}
	return result, nil
}

func (c *ButtrBaseClient) RemoveTeamMember(teamUuid, userUuid string) (map[string]interface{}, error) {
	var result map[string]interface{}
	if err := c.doRequest("DELETE", fmt.Sprintf("/api/teams/%s/members/%s", teamUuid, userUuid), nil, &result); err != nil {
		return nil, err
	}
	return result, nil
}

// ── Invitations ──────────────────────────────────────────────────

func (c *ButtrBaseClient) CreateInvitation(email, orgUuid string, teamId, roleId int) (map[string]interface{}, error) {
	data := map[string]interface{}{
		"email":    email,
		"org_uuid": orgUuid,
		"team_id":  teamId,
		"role_id":  roleId,
	}
	var result map[string]interface{}
	if err := c.doRequest("POST", "/api/invitations", data, &result); err != nil {
		return nil, err
	}
	return result, nil
}

func (c *ButtrBaseClient) ListOrgInvitations(orgUuid string) ([]map[string]interface{}, error) {
	var invitations []map[string]interface{}
	if err := c.doRequest("GET", fmt.Sprintf("/api/invitations/%s", orgUuid), nil, &invitations); err != nil {
		return nil, err
	}
	return invitations, nil
}

func (c *ButtrBaseClient) AcceptInvitation(id int, token string) (map[string]interface{}, error) {
	data := map[string]string{
		"token": token,
	}
	var result map[string]interface{}
	if err := c.doRequest("PUT", fmt.Sprintf("/api/invitations/%d/accept", id), data, &result); err != nil {
		return nil, err
	}
	return result, nil
}

func (c *ButtrBaseClient) DeleteInvitation(id int) (map[string]interface{}, error) {
	var result map[string]interface{}
	if err := c.doRequest("DELETE", fmt.Sprintf("/api/invitations/%d", id), nil, &result); err != nil {
		return nil, err
	}
	return result, nil
}

// ── Wallet ───────────────────────────────────────────────────────

func (c *ButtrBaseClient) GetWallet() (map[string]interface{}, error) {
	var result map[string]interface{}
	if err := c.doRequest("GET", "/api/wallet", nil, &result); err != nil {
		return nil, err
	}
	return result, nil
}

func (c *ButtrBaseClient) SetWalletBudget(budget int) (map[string]interface{}, error) {
	data := map[string]interface{}{
		"budget": budget,
	}
	var result map[string]interface{}
	if err := c.doRequest("POST", "/api/wallet/budget", data, &result); err != nil {
		return nil, err
	}
	return result, nil
}

func (c *ButtrBaseClient) WalletDeposit(amount int, description string) (map[string]interface{}, error) {
	data := map[string]interface{}{
		"amount":      amount,
		"description": description,
	}
	var result map[string]interface{}
	if err := c.doRequest("POST", "/api/wallet/deposit", data, &result); err != nil {
		return nil, err
	}
	return result, nil
}

func (c *ButtrBaseClient) WalletWithdraw(amount int, description string) (map[string]interface{}, error) {
	data := map[string]interface{}{
		"amount":      amount,
		"description": description,
	}
	var result map[string]interface{}
	if err := c.doRequest("POST", "/api/wallet/withdraw", data, &result); err != nil {
		return nil, err
	}
	return result, nil
}

func (c *ButtrBaseClient) ListWalletTransactions() ([]map[string]interface{}, error) {
	var transactions []map[string]interface{}
	if err := c.doRequest("GET", "/api/wallet/transactions", nil, &transactions); err != nil {
		return nil, err
	}
	return transactions, nil
}

func (c *ButtrBaseClient) GetWalletTransaction(id int) (map[string]interface{}, error) {
	var result map[string]interface{}
	if err := c.doRequest("GET", fmt.Sprintf("/api/wallet/transactions/%d", id), nil, &result); err != nil {
		return nil, err
	}
	return result, nil
}

// ── Subscriptions ────────────────────────────────────────────────

func (c *ButtrBaseClient) ListSubscriptions() ([]map[string]interface{}, error) {
	var subscriptions []map[string]interface{}
	if err := c.doRequest("GET", "/api/subscriptions", nil, &subscriptions); err != nil {
		return nil, err
	}
	return subscriptions, nil
}

func (c *ButtrBaseClient) CreateSubscription(data map[string]interface{}) (map[string]interface{}, error) {
	var result map[string]interface{}
	if err := c.doRequest("POST", "/api/subscriptions", data, &result); err != nil {
		return nil, err
	}
	return result, nil
}

func (c *ButtrBaseClient) UpdateSubscription(id int, data map[string]interface{}) (map[string]interface{}, error) {
	var result map[string]interface{}
	if err := c.doRequest("PUT", fmt.Sprintf("/api/subscriptions/%d", id), data, &result); err != nil {
		return nil, err
	}
	return result, nil
}

func (c *ButtrBaseClient) CancelSubscription(id int) (map[string]interface{}, error) {
	var result map[string]interface{}
	if err := c.doRequest("DELETE", fmt.Sprintf("/api/subscriptions/%d", id), nil, &result); err != nil {
		return nil, err
	}
	return result, nil
}

// ── Agent Tokens ─────────────────────────────────────────────────

func (c *ButtrBaseClient) ListAgentTokens(orgId int) ([]map[string]interface{}, error) {
	var tokens []map[string]interface{}
	if err := c.doRequest("GET", fmt.Sprintf("/api/agent-tokens/%d", orgId), nil, &tokens); err != nil {
		return nil, err
	}
	return tokens, nil
}

func (c *ButtrBaseClient) CreateAgentToken(name string, scopes []string, expiresInDays int) (map[string]interface{}, error) {
	data := map[string]interface{}{
		"name":            name,
		"scopes":          scopes,
		"expires_in_days": expiresInDays,
	}
	var result map[string]interface{}
	if err := c.doRequest("POST", "/api/agent-tokens", data, &result); err != nil {
		return nil, err
	}
	return result, nil
}

func (c *ButtrBaseClient) RevokeAgentToken(id string) (map[string]interface{}, error) {
	var result map[string]interface{}
	if err := c.doRequest("DELETE", fmt.Sprintf("/api/agent-tokens/%s", id), nil, &result); err != nil {
		return nil, err
	}
	return result, nil
}

// ── Features ─────────────────────────────────────────────────────

func (c *ButtrBaseClient) ListFeatures() ([]map[string]interface{}, error) {
	var features []map[string]interface{}
	if err := c.doRequest("GET", "/api/features", nil, &features); err != nil {
		return nil, err
	}
	return features, nil
}

func (c *ButtrBaseClient) ListOrgFeatures(orgUuid string) ([]map[string]interface{}, error) {
	var features []map[string]interface{}
	if err := c.doRequest("GET", fmt.Sprintf("/api/organizations/%s/features", orgUuid), nil, &features); err != nil {
		return nil, err
	}
	return features, nil
}

func (c *ButtrBaseClient) CreateFeature(data map[string]interface{}) (map[string]interface{}, error) {
	var result map[string]interface{}
	if err := c.doRequest("POST", "/api/features", data, &result); err != nil {
		return nil, err
	}
	return result, nil
}

func (c *ButtrBaseClient) UpdateFeature(id int, data map[string]interface{}) (map[string]interface{}, error) {
	var result map[string]interface{}
	if err := c.doRequest("PUT", fmt.Sprintf("/api/features/%d", id), data, &result); err != nil {
		return nil, err
	}
	return result, nil
}

func (c *ButtrBaseClient) DeleteFeature(id int) (map[string]interface{}, error) {
	var result map[string]interface{}
	if err := c.doRequest("DELETE", fmt.Sprintf("/api/features/%d", id), nil, &result); err != nil {
		return nil, err
	}
	return result, nil
}

func (c *ButtrBaseClient) ToggleOrgFeature(orgUuid string, featureId int, enabled bool) (map[string]interface{}, error) {
	data := map[string]interface{}{
		"enabled": enabled,
	}
	var result map[string]interface{}
	if err := c.doRequest("PUT", fmt.Sprintf("/api/organizations/%s/features/%d", orgUuid, featureId), data, &result); err != nil {
		return nil, err
	}
	return result, nil
}

// ── Environments ─────────────────────────────────────────────────

func (c *ButtrBaseClient) ListEnvironments() ([]map[string]interface{}, error) {
	var environments []map[string]interface{}
	if err := c.doRequest("GET", "/api/environments", nil, &environments); err != nil {
		return nil, err
	}
	return environments, nil
}

func (c *ButtrBaseClient) CreateEnvironment(data map[string]interface{}) (map[string]interface{}, error) {
	var result map[string]interface{}
	if err := c.doRequest("POST", "/api/environments", data, &result); err != nil {
		return nil, err
	}
	return result, nil
}

func (c *ButtrBaseClient) UpdateEnvironment(id int, data map[string]interface{}) (map[string]interface{}, error) {
	var result map[string]interface{}
	if err := c.doRequest("PUT", fmt.Sprintf("/api/environments/%d", id), data, &result); err != nil {
		return nil, err
	}
	return result, nil
}

func (c *ButtrBaseClient) DeleteEnvironment(id int) (map[string]interface{}, error) {
	var result map[string]interface{}
	if err := c.doRequest("DELETE", fmt.Sprintf("/api/environments/%d", id), nil, &result); err != nil {
		return nil, err
	}
	return result, nil
}

// ── Custom Data ──────────────────────────────────────────────────

func (c *ButtrBaseClient) GetAppCustomData(appUuid string) (map[string]interface{}, error) {
	var result map[string]interface{}
	if err := c.doRequest("GET", fmt.Sprintf("/api/custom-data/app/%s", appUuid), nil, &result); err != nil {
		return nil, err
	}
	return result, nil
}

func (c *ButtrBaseClient) SetAppCustomData(appUuid string, data map[string]interface{}) (map[string]interface{}, error) {
	payload := map[string]interface{}{
		"data": data,
	}
	var result map[string]interface{}
	if err := c.doRequest("POST", fmt.Sprintf("/api/custom-data/app/%s", appUuid), payload, &result); err != nil {
		return nil, err
	}
	return result, nil
}

func (c *ButtrBaseClient) GetOrgCustomData(orgUuid string) (map[string]interface{}, error) {
	var result map[string]interface{}
	if err := c.doRequest("GET", fmt.Sprintf("/api/custom-data/org/%s", orgUuid), nil, &result); err != nil {
		return nil, err
	}
	return result, nil
}

func (c *ButtrBaseClient) SetOrgCustomData(orgUuid string, data map[string]interface{}) (map[string]interface{}, error) {
	payload := map[string]interface{}{
		"data": data,
	}
	var result map[string]interface{}
	if err := c.doRequest("POST", fmt.Sprintf("/api/custom-data/org/%s", orgUuid), payload, &result); err != nil {
		return nil, err
	}
	return result, nil
}

func (c *ButtrBaseClient) GetUserCustomData(userUuid string) (map[string]interface{}, error) {
	var result map[string]interface{}
	if err := c.doRequest("GET", fmt.Sprintf("/api/custom-data/user/%s", userUuid), nil, &result); err != nil {
		return nil, err
	}
	return result, nil
}

func (c *ButtrBaseClient) SetUserCustomData(userUuid string, data map[string]interface{}) (map[string]interface{}, error) {
	payload := map[string]interface{}{
		"data": data,
	}
	var result map[string]interface{}
	if err := c.doRequest("POST", fmt.Sprintf("/api/custom-data/user/%s", userUuid), payload, &result); err != nil {
		return nil, err
	}
	return result, nil
}

// ── Prompts ──────────────────────────────────────────────────────

func (c *ButtrBaseClient) ListPrompts(orgUuid string) ([]map[string]interface{}, error) {
	var prompts []map[string]interface{}
	endpoint := "/api/prompts"
	if orgUuid != "" {
		endpoint += "?org_uuid=" + orgUuid
	}
	if err := c.doRequest("GET", endpoint, nil, &prompts); err != nil {
		return nil, err
	}
	return prompts, nil
}

func (c *ButtrBaseClient) CreatePrompt(data map[string]interface{}) (map[string]interface{}, error) {
	var result map[string]interface{}
	if err := c.doRequest("POST", "/api/prompts", data, &result); err != nil {
		return nil, err
	}
	return result, nil
}

func (c *ButtrBaseClient) UpdatePrompt(id int, data map[string]interface{}) (map[string]interface{}, error) {
	var result map[string]interface{}
	if err := c.doRequest("PUT", fmt.Sprintf("/api/prompts/%d", id), data, &result); err != nil {
		return nil, err
	}
	return result, nil
}

func (c *ButtrBaseClient) DeletePrompt(id int) (map[string]interface{}, error) {
	var result map[string]interface{}
	if err := c.doRequest("DELETE", fmt.Sprintf("/api/prompts/%d", id), nil, &result); err != nil {
		return nil, err
	}
	return result, nil
}

// ── Audit Logs ───────────────────────────────────────────────────

func (c *ButtrBaseClient) ListAuditLogs(params map[string]string) ([]map[string]interface{}, error) {
	var logs []map[string]interface{}
	endpoint := "/api/audit-logs"
	if len(params) > 0 {
		endpoint += "?"
		i := 0
		for k, v := range params {
			if i > 0 {
				endpoint += "&"
			}
			endpoint += k + "=" + v
			i++
		}
	}
	if err := c.doRequest("GET", endpoint, nil, &logs); err != nil {
		return nil, err
	}
	return logs, nil
}

// ── Entitlements ─────────────────────────────────────────────────

func (c *ButtrBaseClient) CheckEntitlement(data map[string]interface{}) (map[string]interface{}, error) {
	var result map[string]interface{}
	if err := c.doRequest("POST", "/api/entitlements/check", data, &result); err != nil {
		return nil, err
	}
	return result, nil
}

func (c *ButtrBaseClient) CheckEntitlementsBatch(data map[string]interface{}) (map[string]interface{}, error) {
	var result map[string]interface{}
	if err := c.doRequest("POST", "/api/entitlements/check/batch", data, &result); err != nil {
		return nil, err
	}
	return result, nil
}

func (c *ButtrBaseClient) GetEffectiveEntitlements() (map[string]interface{}, error) {
	var result map[string]interface{}
	if err := c.doRequest("GET", "/api/entitlements/effective", nil, &result); err != nil {
		return nil, err
	}
	return result, nil
}

// ── Pricing ──────────────────────────────────────────────────────

func (c *ButtrBaseClient) PreviewPricing(data map[string]interface{}) (map[string]interface{}, error) {
	var result map[string]interface{}
	if err := c.doRequest("POST", "/api/pricing/preview", data, &result); err != nil {
		return nil, err
	}
	return result, nil
}

func (c *ButtrBaseClient) GetPricingQuote(data map[string]interface{}) (map[string]interface{}, error) {
	var result map[string]interface{}
	if err := c.doRequest("POST", "/api/pricing/quote", data, &result); err != nil {
		return nil, err
	}
	return result, nil
}

func (c *ButtrBaseClient) CreateCheckoutSession(data map[string]interface{}) (map[string]interface{}, error) {
	var result map[string]interface{}
	if err := c.doRequest("POST", "/api/pricing/checkout-session", data, &result); err != nil {
		return nil, err
	}
	return result, nil
}

// ── Devices (Session Management) ─────────────────────────────────

func (c *ButtrBaseClient) ListDeviceAccounts(deviceUuid string) ([]map[string]interface{}, error) {
	var accounts []map[string]interface{}
	if err := c.doRequest("GET", fmt.Sprintf("/api/devices/%s/accounts", deviceUuid), nil, &accounts); err != nil {
		return nil, err
	}
	return accounts, nil
}

func (c *ButtrBaseClient) AddDeviceAccount(deviceUuid string, data map[string]interface{}) (map[string]interface{}, error) {
	var result map[string]interface{}
	if err := c.doRequest("POST", fmt.Sprintf("/api/devices/%s/accounts", deviceUuid), data, &result); err != nil {
		return nil, err
	}
	return result, nil
}

func (c *ButtrBaseClient) SwitchActiveAccount(deviceUuid, accountUuid string) (map[string]interface{}, error) {
	data := map[string]string{
		"account_uuid": accountUuid,
	}
	var result map[string]interface{}
	if err := c.doRequest("POST", fmt.Sprintf("/api/devices/%s/active-account", deviceUuid), data, &result); err != nil {
		return nil, err
	}
	return result, nil
}

func (c *ButtrBaseClient) GetDeviceSessionInventory(deviceUuid string) (map[string]interface{}, error) {
	var result map[string]interface{}
	if err := c.doRequest("GET", fmt.Sprintf("/api/devices/%s/session-inventory", deviceUuid), nil, &result); err != nil {
		return nil, err
	}
	return result, nil
}

func (c *ButtrBaseClient) RevokeAllDeviceSessions(deviceUuid string) (map[string]interface{}, error) {
	var result map[string]interface{}
	if err := c.doRequest("POST", fmt.Sprintf("/api/devices/%s/revoke-all", deviceUuid), nil, &result); err != nil {
		return nil, err
	}
	return result, nil
}

// ── Seed (Dev/Testing) ───────────────────────────────────────────

func (c *ButtrBaseClient) SeedFull(prefix string) (map[string]interface{}, error) {
	data := map[string]string{
		"prefix": prefix,
	}
	var result map[string]interface{}
	if err := c.doRequest("POST", "/api/seed/full", data, &result); err != nil {
		return nil, err
	}
	return result, nil
}

func (c *ButtrBaseClient) SeedDocs() (map[string]interface{}, error) {
	var result map[string]interface{}
	if err := c.doRequest("GET", "/api/seed/full", nil, &result); err != nil {
		return nil, err
	}
	return result, nil
}
