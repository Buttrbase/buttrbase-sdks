
<div align="center">
  <img src="https://raw.githubusercontent.com/buttrbase/buttrbase-platform/master/buttrbase-frontend/public/buttrbase-logo-192.webp" width="120" alt="ButtrBase Logo" />
  <h1>ButtrBase</h1>
</div>

# ButtrBase Go SDK

This is the official Go SDK for the ButtrBase API.

## Installation

```bash
go get github.com/buttr-base/buttrbase-platform/sdks/go-sdk
```

## Usage

First, import and initialize the client:

```go
import "github.com/buttr-base/buttrbase-platform/sdks/go-sdk"

client := buttrbasesdk.NewClient("https://api.buttrbase.com")
```

### Authentication

```go
// Login
resp, err := client.Login("user@example.com", "yourpassword", "your-organization-name")
if err != nil {
    log.Fatal(err)
}
fmt.Println("Logged in successfully!", resp["user"])
```
