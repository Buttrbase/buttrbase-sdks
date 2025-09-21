# ButtrBase JavaScript/TypeScript SDK

This is the official JavaScript/TypeScript SDK for the ButtrBase API.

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

```typescript
// Login
const { access_token, user } = await client.auth.login('user@example.com', 'password', 'org-name');

// Register
await client.auth.register({ email, password, username, first_name, last_name, org_name });

// Send OTP
await client.auth.sendOtp({ email: 'user@example.com' });

// Verify OTP
await client.auth.verifyOtp({ email: 'user@example.com', otp: '123456' });
```

### User Management

```typescript
// Get a user by email
const user = await client.users.get('another.user@example.com');

// Update a user's profile
const updatedUser = await client.profile.update('user-uuid', { first_name: 'John' });

// Update a user's role
await client.users.updateRole('user-uuid', 'editor');

// Update a user's status
await client.users.updateStatus('user-uuid', false);
```

### Organization Management

```typescript
// Create an organization
const newOrg = await client.organizations.create({ name: 'new-org', appid: 1 });

// List teams in an organization
const teams = await client.organizations.listTeams('org-uuid');

// Update an organization
const updatedOrg = await client.organizations.update('org-uuid', { name: 'new-name' });
```

### Team Management

```typescript
// Create a team
const newTeam = await client.teams.create({ name: 'new-team', org_uuid: 'org-uuid' });

// List team members
const members = await client.teams.listMembers('team-uuid');

// Add a member to a team
await client.teams.addMember('team-uuid', 'user-uuid');

// Remove a member from a team
await client.teams.removeMember('team-uuid', 'user-uuid');

// Delete a team
await client.teams.delete('team-uuid');
```

### Billing

```typescript
// Get billing history
const invoices = await client.billing.getHistory();

// Get saved cards
const cards = await client.billing.getCards();

// Add a card
await client.billing.addCard('tok_xxxxxxxx');

// Set default card
await client.billing.setDefaultCard('card_xxxxxxxx');
```

### Subscriptions

```typescript
// Create a subscription plan
const newPlan = await client.subscriptions.createPlan({ name: 'Pro', price: 25 });

// List subscription plans
const plans = await client.subscriptions.listPlans();
```