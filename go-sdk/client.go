package buttrbasesdk

import (
	"bytes"
	"encoding/json"
	"fmt"
	"net/http"
)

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

func (c *ButtrBaseClient) doRequest(method, endpoint string, data interface{}) (*http.Response, error) {
	var body []byte
	var err error
	if data != nil {
		body, err = json.Marshal(data)
		if err != nil {
			return nil, err
		}
	}

	req, err := http.NewRequest(method, c.BaseURL+endpoint, bytes.NewBuffer(body))
	if err != nil {
		return nil, err
	}

	req.Header.Set("Content-Type", "application/json")
	if c.Token != "" {
		req.Header.Set("Authorization", "Bearer "+c.Token)
	}

	return c.HTTPClient.Do(req)
}

// ============================================================================
// Authentication
// ============================================================================

func (c *ButtrBaseClient) Register(email, password, orgName, username, firstName, lastName string) (map[string]interface{}, error) {
    data := map[string]string{
        "email":      email,
        "password":   password,
        "org_name":   orgName,
        "username":   username,
        "first_name": firstName,
        "last_name":  lastName,
    }
    resp, err := c.doRequest("POST", "/api/users", data)
    if err != nil {
        return nil, err
    }
    defer resp.Body.Close()

    var result map[string]interface{}
    if err := json.NewDecoder(resp.Body).Decode(&result); err != nil {
        return nil, err
    }

    if token, ok := result["access_token"].(string); ok {
        c.Token = token
    }

    return result, nil
}

func (c *ButtrBaseClient) Login(email, password, orgName string) (map[string]interface{}, error) {
	data := map[string]string{
		"email":    email,
		"password": password,
		"org_name": orgName,
	}
	resp, err := c.doRequest("POST", "/api/auth/token", data)
	if err != nil {
		return nil, err
	}
	defer resp.Body.Close()

	var result map[string]interface{}
	if err := json.NewDecoder(resp.Body).Decode(&result); err != nil {
		return nil, err
	}

	if token, ok := result["access_token"].(string); ok {
		c.Token = token
	}

	return result, nil
}

// ============================================================================
// Workspaces
// ============================================================================

func (c *ButtrBaseClient) GetWorkspaces() (map[string]interface{}, error) {
    // ...
    return nil, nil
}

// ... and so on for all the other resources