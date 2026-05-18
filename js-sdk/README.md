
<div align="center">
  <img src="https://raw.githubusercontent.com/buttrbase/buttrbase-platform/master/buttrbase-frontend/public/buttrbase-logo-192.webp" width="120" alt="ButtrBase Logo" />
  <h1>ButtrBase</h1>
</div>

# ButtrBase JavaScript/TypeScript SDK

This is the official JavaScript/TypeScript SDK for the ButtrBase API.

[**--> View the full API Documentation here <--**](./docs/index.html)

## Installation

```bash
npm install buttrbase-sdk
```

## Usage

First, import and initialize the client:

```typescript
import { ButtrBaseClient } from 'buttrbase-sdk';

const client = new ButtrBaseClient('https://api.buttrbase.com');
```

### Authentication

Log in to get an access token and user object. The client will automatically store the token for subsequent requests.

```typescript
async function authenticate() {
    try {
        const { access_token, user } = await client.auth.login('user@example.com', 'yourpassword', 'your-organization-name');
        console.log('Logged in successfully!', user);
    } catch (error) {
        console.error('Login failed:', error);
    }
}

authenticate();
```

**Check authentication status:**

```typescript
async function checkStatus() {
    try {
        const status = await client.auth.getStatus();
        console.log('Authentication status:', status);
    } catch (error) {
        console.error('Error checking status:', error);
    }
}
```

**Send an OTP to a user's email:**

```typescript
async function sendOtp() {
    try {
        const response = await client.auth.sendOtp('user@example.com', 'my-app');
        console.log(response.message);
    } catch (error) {
        console.error('Error sending OTP:', error);
    }
}
```

**Verify an email OTP:**

```typescript
async function verifyOtp() {
    try {
        const response = await client.auth.verifyOtp('user@example.com', '123456', 'my-app');
        console.log('OTP verification successful:', response);
    } catch (error) {
        console.error('Error verifying OTP:', error);
    }
}
```

**Send an OTP to a user's phone:**

```typescript
async function sendPhoneOtp() {
    try {
        const response = await client.auth.sendPhoneOtp('+1234567890', 'my-app');
        console.log(response.message);
    } catch (error) {
        console.error('Error sending phone OTP:', error);
    }
}
```

**Verify a phone OTP:**

```typescript
async function verifyPhoneOtp() {
    try {
        const response = await client.auth.verifyPhoneOtp('+1234567890', '123456', 'my-app');
        console.log('Phone OTP verification successful:', response);
    } catch (error) {
        console.error('Error verifying phone OTP:', error);
    }
}
```

**Send a verification email:**

```typescript
async function sendVerificationEmail() {
    try {
        const response = await client.auth.verifyEmail('user@example.com');
        console.log(response.message);
    } catch (error) {
        console.error('Error sending verification email:', error);
    }
}
```

**Activate a user account:**

```typescript
async function activateAccount() {
    try {
        const response = await client.auth.activateAccount('activation-token');
        console.log(response.message);
    } catch (error) {
        console.error('Error activating account:', error);
    }
}
```

**Send a magic link for passwordless login:**

```typescript
async function sendMagicLink() {
    try {
        const response = await client.auth.sendMagicLink('user@example.com', 'my-app', 'my-organization');
        console.log(response.message);
    } catch (error) {
        console.error('Error sending magic link:', error);
    }
}
```

**Reset a user's password:**

```typescript
async function resetPassword() {
    try {
        const response = await client.auth.resetPassword('reset-token', 'new-password');
        console.log(response.message);
    } catch (error) {
        console.error('Error resetting password:', error);
    }
}
```

**Change a user's password:**

```typescript
async function changePassword() {
    try {
        const response = await client.auth.changePassword('old-password', 'new-password');
        console.log(response.message);
    } catch (error) {
        console.error('Error changing password:', error);
    }
}
```

### User Management

**Get a list of users with optional filters:**

```typescript
async function getUsers() {
    try {
        const users = await client.users.get({ email: 'user@example.com', status: 'active' });
        console.log('Found users:', users);
    } catch (error) {
        console.error('Error getting users:', error);
    }
}
```

**Get a user's level:**

```typescript
async function getUserLevel() {
    try {
        const level = await client.users.getLevel('user-uuid-123');
        console.log('User level:', level);
    } catch (error) {
        console.error('Error getting user level:', error);
    }
}
```

**Set a user's level:**

```typescript
async function setUserLevel() {
    try {
        const response = await client.users.setLevel('user-uuid-123', 'premium');
        console.log('User level set:', response);
    } catch (error) {
        console.error('Error setting user level:', error);
    }
}
```

**Get a user's profile picture:**

```typescript
async function getProfilePicture() {
    try {
        const picture = await client.users.getProfilePicture('user-uuid-123');
        console.log('Profile picture:', picture);
    } catch (error) {
        console.error('Error getting profile picture:', error);
    }
}
```

**Upload a user's profile picture:**

```typescript
async function uploadProfilePicture(file) {
    try {
        const response = await client.users.uploadProfilePicture('user-uuid-123', file);
        console.log('Profile picture uploaded:', response);
    } catch (error) {
        console.error('Error uploading profile picture:', error);
    }
}
```

**Update a user's status:**

```typescript
async function updateUserStatus() {
    try {
        const response = await client.users.updateStatus('user-uuid-123', false);
        console.log('User status updated:', response);
    } catch (error) {
        console.error('Error updating user status:', error);
    }
}
```

**Update a user's role:**

```typescript
async function updateUserRole() {
    try {.
        const response = await client.users.updateRole('user-uuid-123', 'editor');
        console.log('User role updated:', response);
    } catch (error) {
        console.error('Error updating user role:', error);
    }
}
```

**Update a user's profile:**

```typescript
async function updateUser() {
    try {
        const updatedUser = await client.profile.update({
            first_name: 'John',
            last_name: 'Doe'
        });
        console.log('Updated user:', updatedUser);
    } catch (error) {
        console.error('Error updating user:', error);
    }
}
```

### Team Management

**List team members:**

```typescript
async function listTeamMembers() {
    try {
        const members = await client.teams.listMembers('team-uuid-123');
        console.log('Team members:', members);
    } catch (error) {
        console.error('Error listing team members:', error);
    }
}
```

**Add a member to a team:**

```typescript
async function addTeamMember() {
    try {
        const result = await client.teams.addMember('team-uuid-123', 'user-uuid-to-add');
        console.log(result.message);
    } catch (error) {
        console.error('Error adding team member:', error);
    }
}
```

### Billing

**Get billing history:**

```typescript
async function getBillingHistory() {
    try {
        const invoices = await client.billing.getHistory();
        console.log('Invoices:', invoices);
    } catch (error) {
        console.error('Error getting billing history:', error);
    }
}
```
