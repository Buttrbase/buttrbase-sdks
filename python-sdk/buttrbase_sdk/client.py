import requests
from requests.exceptions import HTTPError


class ButtrBaseError(Exception):
    """Custom exception for ButtrBase API errors."""
    def __init__(self, message, code=None):
        super().__init__(message)
        self.code = code


class ButtrBaseClient:
    """A client for the ButtrBase API."""

    def __init__(self, base_url, version='1.0.0'):
        """
        Initializes the client.

        :param base_url: The base URL of the ButtrBase API.
        :param version: The version of the SDK to use.
        """
        self.base_url = base_url
        self.version = version
        self.session = requests.Session()
        self.session.headers.update({
            'Content-Type': 'application/json',
            'x-buttrbase-sdk-version': self.version
        })
        if version.startswith('2.'):
            self.session.headers.update({'Accept': 'application/x-flatbuffers, application/json'})
        else:
            self.session.headers.update({'Accept': 'application/json'})

        self.auth = self._Auth(self)
        self.passkeys = self._Passkeys(self)
        self.profile = self._Profile(self)
        self.users = self._Users(self)
        self.organizations = self._Organizations(self)
        self.apps = self._Apps(self)
        self.teams = self._Teams(self)
        self.invitations = self._Invitations(self)
        self.wallet = self._Wallet(self)
        self.subscriptions = self._Subscriptions(self)
        self.billing = self._Billing(self)
        self.agent_tokens = self._AgentTokens(self)
        self.features = self._Features(self)
        self.environments = self._Environments(self)
        self.roles = self._Roles(self)
        self.custom_data = self._CustomData(self)
        self.prompts = self._Prompts(self)
        self.audit_logs = self._AuditLogs(self)
        self.help = self._Help(self)
        self.entitlements = self._Entitlements(self)
        self.pricing = self._Pricing(self)
        self.devices = self._Devices(self)
        self.seed = self._Seed(self)

    def _set_auth_header(self, token):
        self.session.headers.update({'Authorization': f'Bearer {token}'})

    def set_version(self, version):
        """Sets the SDK version and updates headers."""
        self.version = version
        self.session.headers.update({'x-buttrbase-sdk-version': version})
        if version.startswith('2.'):
            self.session.headers.update({'Accept': 'application/x-flatbuffers, application/json'})
        else:
            self.session.headers.update({'Accept': 'application/json'})

    def _request(self, method, endpoint, **kwargs):
        url = self.base_url + endpoint
        try:
            response = self.session.request(method, url, **kwargs)
            response.raise_for_status()
            return response.json()
        except HTTPError as http_err:
            error_json = http_err.response.json()
            if 'error' in error_json:
                error_data = error_json['error']
                raise ButtrBaseError(error_data.get('message'), error_data.get('code')) from http_err
            else:
                raise http_err

    # ── Authentication ───────────────────────────────────────────────

    class _Auth:
        def __init__(self, client):
            self._client = client

        def register(self, email, password, username, first_name, last_name, org_name):
            """Registers a new user account."""
            data = {
                'email': email,
                'password': password,
                'username': username,
                'first_name': first_name,
                'last_name': last_name,
                'org_name': org_name,
            }
            return self._client._request('post', '/api/auth/register', json=data)

        def login(self, email, password, org_name=None):
            """Logs in a user and stores the access token."""
            data = {'email': email, 'password': password, 'org_name': org_name}
            response = self._client._request('post', '/api/auth/login', json=data)
            if 'access_token' in response:
                self._client._set_auth_header(response['access_token'])
            return response

        def refresh(self, refresh_token):
            """Refreshes an access token using a refresh token."""
            data = {'refresh': refresh_token}
            response = self._client._request('post', '/api/auth/refresh', json=data)
            if 'token' in response:
                self._client._set_auth_header(response['token'])
            return response

        def send_otp(self, email):
            """Sends an OTP to the given email."""
            return self._client._request('post', '/api/auth/otp', json={'email': email})

        def verify_otp(self, email, otp):
            """Verifies an OTP and stores the token if returned."""
            data = {'email': email, 'otp': otp}
            response = self._client._request('post', '/api/auth/otp/verify', json=data)
            if 'token' in response:
                self._client._set_auth_header(response['token'])
            return response

        def send_phone_otp(self, phone):
            """Sends an OTP to the given phone number."""
            return self._client._request('post', '/api/auth/phone/otp', json={'phone': phone})

        def verify_phone_otp(self, phone, otp):
            """Verifies a phone OTP and stores the token if returned."""
            data = {'phone': phone, 'otp': otp}
            response = self._client._request('post', '/api/auth/phone/otp/verify', json=data)
            if 'token' in response:
                self._client._set_auth_header(response['token'])
            return response

        def reset_password(self, token, password):
            """Resets a user's password."""
            data = {'token': token, 'password': password}
            return self._client._request('post', '/api/auth/reset-password', json=data)

        def change_password(self, password, new_password):
            """Changes the current user's password."""
            data = {'password': password, 'new_password': new_password}
            return self._client._request('put', '/api/auth/change-password', json=data)

        def lookup_organizations(self, email):
            """Looks up organizations associated with an email."""
            return self._client._request('post', '/api/auth/organizations/lookup', json={'email': email})

    # ── Passkeys (WebAuthn) ──────────────────────────────────────────

    class _Passkeys:
        def __init__(self, client):
            self._client = client

        def register_begin(self):
            """Begins passkey registration."""
            return self._client._request('post', '/api/passkeys/register/begin')

        def register_complete(self, registration_state, credential):
            """Completes passkey registration."""
            data = {'registration_state': registration_state, 'credential': credential}
            return self._client._request('post', '/api/passkeys/register/complete', json=data)

        def authenticate_begin(self):
            """Begins passkey authentication."""
            return self._client._request('post', '/api/passkeys/authenticate/begin')

        def authenticate_complete(self, auth_state, credential):
            """Completes passkey authentication."""
            data = {'auth_state': auth_state, 'credential': credential}
            return self._client._request('post', '/api/passkeys/authenticate/complete', json=data)

    # ── Profile ──────────────────────────────────────────────────────

    class _Profile:
        def __init__(self, client):
            self._client = client

        def get(self):
            """Gets the current user's profile."""
            return self._client._request('get', '/api/profile')

        def update(self, data):
            """Updates the current user's profile."""
            return self._client._request('put', '/api/profile', json=data)

    # ── Users ────────────────────────────────────────────────────────

    class _Users:
        def __init__(self, client):
            self._client = client

        def list(self):
            """Lists all users."""
            return self._client._request('get', '/api/users')

        def get(self, user_uuid):
            """Gets a user by UUID."""
            return self._client._request('get', f'/api/users/{user_uuid}')

        def update(self, user_uuid, data):
            """Updates a user."""
            return self._client._request('put', f'/api/users/{user_uuid}', json=data)

    # ── Organizations ────────────────────────────────────────────────

    class _Organizations:
        def __init__(self, client):
            self._client = client

        def create(self, name, display_name=None):
            """Creates a new organization."""
            data = {'name': name, 'org_display_name': display_name}
            return self._client._request('post', '/api/organizations', json=data)

        def update(self, org_uuid, data):
            """Updates an organization."""
            return self._client._request('put', f'/api/organizations/{org_uuid}', json=data)

        def list_users(self, org_uuid):
            """Lists all users in an organization."""
            return self._client._request('get', f'/api/v2/organizations/{org_uuid}/users')

        def get_address(self, org_uuid):
            """Gets the address for an organization."""
            return self._client._request('get', f'/api/v2/organizations/{org_uuid}/address')

        def update_address(self, org_uuid, data):
            """Updates the address for an organization."""
            return self._client._request('put', f'/api/v2/organizations/{org_uuid}/address', json=data)

    # ── Apps ─────────────────────────────────────────────────────────

    class _Apps:
        def __init__(self, client):
            self._client = client

        def list(self):
            """Lists all apps."""
            return self._client._request('get', '/api/apps')

        def update(self, app_uuid, data):
            """Updates an app."""
            payload = {'app_uuid': app_uuid, **data}
            return self._client._request('put', f'/api/apps/{app_uuid}', json=payload)

        def list_organizations(self, app_uuid):
            """Lists organizations for an app."""
            return self._client._request('get', f'/api/apps/{app_uuid}/organizations')

        def get_client_config(self, app_id):
            """Gets the client configuration for an app."""
            return self._client._request('get', f'/api/apps/{app_id}/client-config')

        def list_users(self, app_uuid, org_uuid):
            """Lists users for an app within an organization."""
            return self._client._request('get', f'/api/apps/{app_uuid}/users', params={'org_uuid': org_uuid})

    # ── Teams ────────────────────────────────────────────────────────

    class _Teams:
        def __init__(self, client):
            self._client = client

        def create(self, name, org_uuid):
            """Creates a new team."""
            data = {'name': name, 'org_uuid': org_uuid}
            return self._client._request('post', '/api/teams', json=data)

        def list_for_org(self, org_uuid):
            """Lists all teams for an organization."""
            return self._client._request('get', f'/api/organizations/{org_uuid}/teams')

        def list_members(self, team_uuid):
            """Lists members of a team."""
            return self._client._request('get', f'/api/teams/{team_uuid}/members')

        def add_member(self, team_uuid, user_uuid):
            """Adds a member to a team."""
            data = {'user_uuid': user_uuid}
            return self._client._request('post', f'/api/teams/{team_uuid}/members', json=data)

        def remove_member(self, team_uuid, user_uuid):
            """Removes a member from a team."""
            return self._client._request('delete', f'/api/teams/{team_uuid}/members/{user_uuid}')

    # ── Invitations ──────────────────────────────────────────────────

    class _Invitations:
        def __init__(self, client):
            self._client = client

        def create(self, email, org_uuid, team_id, role_id):
            """Creates a new invitation."""
            data = {'email': email, 'org_uuid': org_uuid, 'team_id': team_id, 'role_id': role_id}
            return self._client._request('post', '/api/invitations', json=data)

        def list_for_org(self, org_uuid):
            """Lists all invitations for an organization."""
            return self._client._request('get', f'/api/invitations/{org_uuid}')

        def accept(self, invitation_id, token):
            """Accepts an invitation."""
            return self._client._request('put', f'/api/invitations/{invitation_id}/accept', json={'token': token})

        def delete(self, invitation_id):
            """Deletes an invitation."""
            return self._client._request('delete', f'/api/invitations/{invitation_id}')

    # ── Wallet ───────────────────────────────────────────────────────

    class _Wallet:
        def __init__(self, client):
            self._client = client

        def get(self):
            """Gets the current wallet."""
            return self._client._request('get', '/api/wallet')

        def set_budget(self, budget):
            """Sets the wallet budget."""
            return self._client._request('post', '/api/wallet/budget', json={'budget': budget})

        def deposit(self, amount, description=None):
            """Deposits funds into the wallet."""
            data = {'amount': amount}
            if description is not None:
                data['description'] = description
            return self._client._request('post', '/api/wallet/deposit', json=data)

        def withdraw(self, amount, description=None):
            """Withdraws funds from the wallet."""
            data = {'amount': amount}
            if description is not None:
                data['description'] = description
            return self._client._request('post', '/api/wallet/withdraw', json=data)

        def list_transactions(self):
            """Lists all wallet transactions."""
            return self._client._request('get', '/api/wallet/transactions')

        def get_transaction(self, transaction_id):
            """Gets a single wallet transaction."""
            return self._client._request('get', f'/api/wallet/transactions/{transaction_id}')

    # ── Subscriptions ────────────────────────────────────────────────

    class _Subscriptions:
        def __init__(self, client):
            self._client = client

        def list(self):
            """Lists all subscriptions."""
            return self._client._request('get', '/api/subscriptions')

        def create(self, data):
            """Creates a new subscription."""
            return self._client._request('post', '/api/subscriptions', json=data)

        def update(self, subscription_id, data):
            """Updates a subscription."""
            return self._client._request('put', f'/api/subscriptions/{subscription_id}', json=data)

        def cancel(self, subscription_id):
            """Cancels a subscription."""
            return self._client._request('delete', f'/api/subscriptions/{subscription_id}')

    # ── Billing ──────────────────────────────────────────────────────

    class _Billing:
        def __init__(self, client):
            self._client = client

        def get_history(self):
            """Gets the billing history."""
            return self._client._request('get', '/api/billing/history')

        def record_usage(self, payload):
            """Records metered usage."""
            return self._client._request('post', '/api/billing/metering/record', json=payload)

    # ── Agent Tokens ─────────────────────────────────────────────────

    class _AgentTokens:
        def __init__(self, client):
            self._client = client

        def list(self, org_id):
            """Lists all agent tokens for an organization."""
            return self._client._request('get', f'/api/agent-tokens/{org_id}')

        def create(self, name, scopes=None, expires_in_days=None):
            """Creates a new agent token."""
            data = {'name': name}
            if scopes is not None:
                data['scopes'] = scopes
            if expires_in_days is not None:
                data['expires_in_days'] = expires_in_days
            return self._client._request('post', '/api/agent-tokens', json=data)

        def revoke(self, token_id):
            """Revokes an agent token."""
            return self._client._request('delete', f'/api/agent-tokens/{token_id}')

    # ── Features ─────────────────────────────────────────────────────

    class _Features:
        def __init__(self, client):
            self._client = client

        def list(self):
            """Lists all features."""
            return self._client._request('get', '/api/features')

        def list_for_org(self, org_uuid):
            """Lists features for an organization."""
            return self._client._request('get', f'/api/organizations/{org_uuid}/features')

        def create(self, data):
            """Creates a new feature."""
            return self._client._request('post', '/api/features', json=data)

        def update(self, feature_id, data):
            """Updates a feature."""
            return self._client._request('put', f'/api/features/{feature_id}', json=data)

        def delete(self, feature_id):
            """Deletes a feature."""
            return self._client._request('delete', f'/api/features/{feature_id}')

        def toggle(self, org_uuid, feature_id, enabled):
            """Toggles a feature for an organization."""
            return self._client._request('put', f'/api/organizations/{org_uuid}/features/{feature_id}', json={'enabled': enabled})

    # ── Environments ─────────────────────────────────────────────────

    class _Environments:
        def __init__(self, client):
            self._client = client

        def list(self):
            """Lists all environments."""
            return self._client._request('get', '/api/environments')

        def create(self, data):
            """Creates a new environment."""
            return self._client._request('post', '/api/environments', json=data)

        def update(self, environment_id, data):
            """Updates an environment."""
            return self._client._request('put', f'/api/environments/{environment_id}', json=data)

        def delete(self, environment_id):
            """Deletes an environment."""
            return self._client._request('delete', f'/api/environments/{environment_id}')

    # ── RBAC / Roles ─────────────────────────────────────────────────

    class _Roles:
        def __init__(self, client):
            self._client = client

        def list(self):
            """Lists all roles."""
            return self._client._request('get', '/api/roles')

        def list_permissions(self):
            """Lists all available permissions."""
            return self._client._request('get', '/api/roles/permissions')

        def get_role_permissions(self, role_id):
            """Gets permissions assigned to a role."""
            return self._client._request('get', f'/api/roles/{role_id}/permissions')

        def update_role_permissions(self, role_id, permission_ids):
            """Updates the permissions for a role."""
            return self._client._request('put', f'/api/roles/{role_id}/permissions', json={'permissions': permission_ids})

        def create(self, name, product_id=None):
            """Creates a new role."""
            data = {'name': name}
            if product_id is not None:
                data['product_id'] = product_id
            return self._client._request('post', '/api/admin/roles', json=data)

        def assign_permission(self, role_id, permission_id):
            """Assigns a permission to a role."""
            return self._client._request('post', f'/api/admin/roles/{role_id}/permissions', json={'permission_id': permission_id})

    # ── Custom Data ──────────────────────────────────────────────────

    class _CustomData:
        def __init__(self, client):
            self._client = client

        def get_for_app(self, app_uuid):
            """Gets custom data for an app."""
            return self._client._request('get', f'/api/custom-data/app/{app_uuid}')

        def set_for_app(self, app_uuid, data):
            """Sets custom data for an app."""
            return self._client._request('post', f'/api/custom-data/app/{app_uuid}', json={'data': data})

        def get_for_org(self, org_uuid):
            """Gets custom data for an organization."""
            return self._client._request('get', f'/api/custom-data/org/{org_uuid}')

        def set_for_org(self, org_uuid, data):
            """Sets custom data for an organization."""
            return self._client._request('post', f'/api/custom-data/org/{org_uuid}', json={'data': data})

        def get_for_user(self, user_uuid):
            """Gets custom data for a user."""
            return self._client._request('get', f'/api/custom-data/user/{user_uuid}')

        def set_for_user(self, user_uuid, data):
            """Sets custom data for a user."""
            return self._client._request('post', f'/api/custom-data/user/{user_uuid}', json={'data': data})

    # ── Prompts ──────────────────────────────────────────────────────

    class _Prompts:
        def __init__(self, client):
            self._client = client

        def list(self, org_uuid=None):
            """Lists prompts, optionally filtered by organization."""
            params = {}
            if org_uuid is not None:
                params['org_uuid'] = org_uuid
            return self._client._request('get', '/api/prompts', params=params)

        def create(self, data):
            """Creates a new prompt."""
            return self._client._request('post', '/api/prompts', json=data)

        def update(self, prompt_id, data):
            """Updates a prompt."""
            return self._client._request('put', f'/api/prompts/{prompt_id}', json=data)

        def delete(self, prompt_id):
            """Deletes a prompt."""
            return self._client._request('delete', f'/api/prompts/{prompt_id}')

    # ── Audit Logs ───────────────────────────────────────────────────

    class _AuditLogs:
        def __init__(self, client):
            self._client = client

        def list(self, **params):
            """Lists audit logs with optional filters (app_id, org_uuid, user_id)."""
            return self._client._request('get', '/api/audit-logs', params=params)

    # ── Help ─────────────────────────────────────────────────────────

    class _Help:
        def __init__(self, client):
            self._client = client

        def list_categories(self):
            """Lists all help categories."""
            return self._client._request('get', '/api/help')

        def get_category(self, slug):
            """Gets a help category by slug."""
            return self._client._request('get', f'/api/help/categories/{slug}')

        def get_article(self, slug):
            """Gets a help article by slug."""
            return self._client._request('get', f'/api/help/articles/{slug}')

        def search(self, q):
            """Searches help articles."""
            return self._client._request('get', '/api/help/search', params={'q': q})

        def create_article(self, data):
            """Creates a new help article (admin)."""
            return self._client._request('post', '/api/help/admin/articles', json=data)

        def update_article(self, article_id, data):
            """Updates a help article (admin)."""
            return self._client._request('put', f'/api/help/admin/articles/{article_id}', json=data)

        def delete_article(self, article_id):
            """Deletes a help article (admin)."""
            return self._client._request('delete', f'/api/help/admin/articles/{article_id}')

        def create_category(self, data):
            """Creates a new help category (admin)."""
            return self._client._request('post', '/api/help/admin/categories', json=data)

        def update_category(self, category_id, data):
            """Updates a help category (admin)."""
            return self._client._request('put', f'/api/help/admin/categories/{category_id}', json=data)

        def delete_category(self, category_id):
            """Deletes a help category (admin)."""
            return self._client._request('delete', f'/api/help/admin/categories/{category_id}')

    # ── Entitlements ─────────────────────────────────────────────────

    class _Entitlements:
        def __init__(self, client):
            self._client = client

        def check(self, data):
            """Checks a single entitlement."""
            return self._client._request('post', '/api/entitlements/check', json=data)

        def check_batch(self, data):
            """Checks multiple entitlements in a batch."""
            return self._client._request('post', '/api/entitlements/check/batch', json=data)

        def effective(self):
            """Gets effective entitlements for the current context."""
            return self._client._request('get', '/api/entitlements/effective')

    # ── Pricing ──────────────────────────────────────────────────────

    class _Pricing:
        def __init__(self, client):
            self._client = client

        def preview(self, data):
            """Previews pricing."""
            return self._client._request('post', '/api/pricing/preview', json=data)

        def quote(self, data):
            """Gets a pricing quote."""
            return self._client._request('post', '/api/pricing/quote', json=data)

        def checkout_session(self, data):
            """Creates a checkout session."""
            return self._client._request('post', '/api/pricing/checkout-session', json=data)

    # ── Devices (Session Management) ─────────────────────────────────

    class _Devices:
        def __init__(self, client):
            self._client = client

        def list_accounts(self, device_uuid):
            """Lists all accounts for a device."""
            return self._client._request('get', f'/api/devices/{device_uuid}/accounts')

        def add_account(self, device_uuid, data):
            """Adds an account to a device."""
            return self._client._request('post', f'/api/devices/{device_uuid}/accounts', json=data)

        def switch_active_account(self, device_uuid, account_uuid):
            """Switches the active account on a device."""
            data = {'account_uuid': account_uuid}
            return self._client._request('post', f'/api/devices/{device_uuid}/active-account', json=data)

        def session_inventory(self, device_uuid):
            """Gets session inventory for a device."""
            return self._client._request('get', f'/api/devices/{device_uuid}/session-inventory')

        def revoke_all(self, device_uuid):
            """Revokes all sessions on a device."""
            return self._client._request('post', f'/api/devices/{device_uuid}/revoke-all')

    # ── Seed (Dev/Testing) ───────────────────────────────────────────

    class _Seed:
        def __init__(self, client):
            self._client = client

        def full(self, prefix):
            """Runs a full seed with the given prefix."""
            return self._client._request('post', '/api/seed/full', json={'prefix': prefix})

        def docs(self):
            """Seeds documentation."""
            return self._client._request('get', '/api/seed/full')
