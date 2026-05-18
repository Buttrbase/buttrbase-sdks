
<div align="center">
  <img src="https://raw.githubusercontent.com/buttrbase/buttrbase-platform/master/buttrbase-frontend/public/buttrbase-logo-192.webp" width="120" alt="ButtrBase Logo" />
  <h1>ButtrBase</h1>
</div>

# ButtrBase Python SDK

This is the official Python SDK for the ButtrBase API.

[**--> View the full API Documentation here <--**](./docs/_build/index.html)

## Installation

```bash
pip install git+https://github.com/buttr-base/buttrbase-platform.git#subdirectory=sdks/python-sdk
```

## Usage

First, import and initialize the client:

```python
from buttrbase_sdk import ButtrBaseClient

client = ButtrBaseClient('https://api.buttrbase.com')
```

### Authentication

```python
# Login
response = client.login('user@example.com', 'yourpassword', 'your-organization-name')
print('Logged in successfully!', response['user'])

# Register
client.register({
    'email': 'new@example.com',
    'password': 'password',
    # ... other fields
})
```

### User Management

```python
# Get a user by email
user = client.get_user('another.user@example.com')
print('Found user:', user)

# Update a user's profile
updated_user = client.update_profile('user-uuid', {'first_name': 'John'})
print('Updated user:', updated_user)
```

### Team Management

```python
# List team members
members = client.list_team_members('team-uuid')
print('Team members:', members)

# Add a member to a team
client.add_team_member('team-uuid', 'user-uuid')
```