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
}

func NewClient(baseURL string) *ButtrBaseClient {
	return &ButtrBaseClient{
		BaseURL:    baseURL,
		HTTPClient: &http.Client{},
	}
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
