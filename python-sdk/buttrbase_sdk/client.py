import requests
from requests.exceptions import HTTPError

class ButtrBaseError(Exception):
    """Custom exception for ButtrBase API errors."""
    def __init__(self, message, code=None):
        super().__init__(message)
        self.code = code

class ButtrBaseClient:
    """A client for the ButtrBase API."""

    def __init__(self, base_url):
        """
        Initializes the client.

        :param base_url: The base URL of the ButtrBase API.
        """
        self.base_url = base_url
        self.session = requests.Session()
        self.session.headers.update({'Content-Type': 'application/json'})
        self.auth = self._Auth(self)
        self.profile = self._Profile(self)
        self.billing = self._Billing(self)
        self.rbac = self._Rbac(self)
        self.help = self._Help(self)
        self.organizations = self._Organizations(self)
        self.subscriptions = self._Subscriptions(self)
        self.devices = self._Devices(self)
        self.users = self._Users(self)

    def _set_auth_header(self, token):
        self.session.headers.update({'Authorization': f'Bearer {token}'})

    class _Users:
        def __init__(self, client):
            self._client = client

        def get(self, **filters):
            """Gets a list of users, with optional filters."""
            return self._client._request('get', '/api/users', params=filters)

        def get_level(self, user_uuid):
            """Gets a user's level."""
            return self._client._request('get', f'/api/users/{user_uuid}/level')

        def set_level(self, user_uuid, type):
            """Sets a user's level."""
            data = {'type': type}
            return self._client._request('post', f'/api/users/{user_uuid}/level', json=data)

        def get_profile_picture(self, user_uuid):
            """Gets a user's profile picture."""
            return self._client._request('get', f'/api/users/{user_uuid}/picture')

        def upload_profile_picture(self, user_uuid, picture):
            """Uploads a user's profile picture."""
            files = {'picture': picture}
            return self._client._request('post', f'/api/users/{user_uuid}/picture', files=files)

        def update_status(self, user_uuid, active):
            """Updates a user's status."""
            data = {'active': active}
            return self._client._request('put', f'/api/users/{user_uuid}/status', json=data)

        def update_role(self, user_uuid, role):
            """Updates a user's role."""
            data = {'role': role}
            return self._client._request('put', f'/api/users/{user_uuid}/role', json=data)


    class _Auth:
        def __init__(self, client):
            self._client = client

        def get_status(self):
            """Gets the current authentication status."""
            return self._client._request('get', '/api/auth/status')

        def send_otp(self, email, app):
            """Sends an OTP to the given email."""
            data = {'email': email, 'app': app}
            return self._client._request('post', '/api/auth/otp', json=data)

        def verify_otp(self, email, otp, app):
            """Verifies an OTP."""
            data = {'email': email, 'otp': otp, 'app': app}
            return self._client._request('post', '/api/auth/otp/verify', json=data)

        def send_phone_otp(self, phone, app):
            """Sends an OTP to the given phone number."""
            data = {'phone': phone, 'app': app}
            return self._client._request('post', '/api/auth/phone/otp', json=data)

        def verify_phone_otp(self, phone, otp, app):
            """Verifies a phone OTP."""
            data = {'phone': phone, 'otp': otp, 'app': app}
            return self._client._request('post', '/api/auth/phone/otp/verify', json=data)

        def verify_email(self, email):
            """Sends a verification email."""
            data = {'email': email}
            return self._client._request('post', '/api/auth/verify-email', json=data)

        def activate_account(self, token):
            """Activates a user account."""
            data = {'token': token}
            return self._client._request('post', '/api/auth/activate', json=data)

        def send_magic_link(self, email, application, org_name):
            """Sends a magic link for passwordless login."""
            data = {'email': email, 'application': application, 'org_name': org_name}
            return self._client._request('post', '/api/auth/magic-link', json=data)

        def reset_password(self, token, password):
            """Resets a user's password."""
            data = {'token': token, 'password': password}
            return self._client._request('post', '/api/auth/reset-password', json=data)

        def change_password(self, password, new_password):
            """Changes the current user's password."""
            data = {'password': password, 'new_password': new_password}
            return self._client._request('put', '/api/auth/change-password', json=data)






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

    def login(self, email, password, org_name):
        """
        Logs in a user.

        :param email: The user's email.
        :param password: The user's password.
        :param org_name: The user's organization name.
        :return: The login response.
        """
        data = {'email': email, 'password': password, 'org_name': org_name}
        response = self._request('post', '/api/auth/login', json=data)
        if 'access_token' in response:
            self._set_auth_header(response['access_token'])
        return response

    class _Profile:
        def __init__(self, client):
            self._client = client

        def get(self):
            """Gets the current user's profile."""
            return self._client._request('get', '/api/profile')

        def update(self, data):
            """
            Updates the current user's profile.

            :param data: A dictionary with the fields to update.
            :return: The updated profile.
            """
            return self._client._request('put', '/api/profile', json=data)

    class _Billing:
        def __init__(self, client):
            self._client = client

        def checkout(self, price_id, coupon_code=None, add_ons=None):
            """
            Creates a new checkout session.

            :param price_id: The ID of the price.
            :param coupon_code: An optional coupon code.
            :param add_ons: A list of optional add-ons.
            :return: The checkout session object.
            """
            data = {'priceId': price_id}
            if coupon_code:
                data['couponCode'] = coupon_code
            if add_ons:
                data['addOns'] = add_ons
            return self._client._request('post', '/api/billing/checkout', json=data)

        def get_history(self):
            """
            Gets the billing history for the user.

            :return: A list of invoices.
            """
            return self._client._request('get', '/api/billing/history')

        def get_provider_config(self, provider):
            """
            Gets the configuration for a payment provider.

            :param provider: The name of the provider (e.g., 'stripe').
            :return: The provider configuration.
            """
            return self._client._request('get', f'/api/billing/config/{provider}')

        def add_add_on(self, add_on):
            """
            Adds an add-on to a subscription.

            :param add_on: The add-on to add.
            :return: The response from the API.
            """
            return self._client._request('post', '/api/billing/subscriptions/add-on', json={'addOn': add_on})

        def list_invoices(self):
            """
            Lists all invoices (for admins).

            :return: A list of invoices.
            """
            return self._client._request('get', '/api/billing/invoices')

    class _Rbac:
        def __init__(self, client):
            self._client = client

        # App Administrator methods
        def get_product_permissions(self, product_id):
            """
            Gets the 'palette' of permissions available for a product.

            :param product_id: The ID of the product.
            :return: A list of permission objects.
            """
            return self._client._request('get', f'/api/v2/products/{product_id}/permissions')

        def create_product_role(self, product_id, name, permissions):
            """
            Creates a new role for a product.

            :param product_id: The ID of the product.
            :param name: The name of the new role.
            :param permissions: A list of permission dictionaries, e.g., [{'id': 1}, {'id': 2}].
            :return: The newly created role object.
            """
            data = {'name': name, 'permissions': permissions}
            return self._client._request('post', f'/api/v2/products/{product_id}/roles', json=data)

        # Org Administrator methods
        def get_assignable_roles(self, org_uuid, product_id):
            """
            Gets the list of roles an Org Admin can assign to their users.

            :param org_uuid: The UUID of the organization.
            :param product_id: The ID of the product.
            :return: A list of role objects.
            """
            return self._client._request('get', f'/api/v2/organizations/{org_uuid}/products/{product_id}/roles')

        def assign_role_to_user(self, org_uuid, user_uuid, role_id):
            """
            Assigns a role to a user within an organization.

            :param org_uuid: The UUID of the organization.
            :param user_uuid: The UUID of the user.
            :param role_id: The ID of the role to assign.
            :return: The response from the API.
            """
            data = {'roleId': role_id}
            return self._client._request('put', f'/api/v2/organizations/{org_uuid}/users/{user_uuid}/role', json=data)

        def list_user_roles(self, org_uuid, user_uuid):
            """
            Lists roles for a user.

            :param org_uuid: The UUID of the organization.
            :param user_uuid: The UUID of the user.
            :return: A list of role names.
            """
            return self._client._request('get', f'/api/v2/organizations/{org_uuid}/users/{user_uuid}/roles')

        def remove_user_role(self, org_uuid, user_uuid, role_name):
            """
            Removes a role from a user.

            :param org_uuid: The UUID of the organization.
            :param user_uuid: The UUID of the user.
            :param role_name: The name of the role to remove.
            """
            return self._client._request('delete', f'/api/v2/organizations/{org_uuid}/users/{user_uuid}/roles/{role_name}')

    class _Help:
        def __init__(self, client):
            self._client = client
            self.admin = self._Admin(client)

        def get_overview(self):
            """Gets an overview of the help center."""
            return self._client._request('get', '/api/help')

        def search(self, query):
            """Searches for help articles."""
            return self._client._request('get', f'/api/help/search?q={query}')

        def get_category(self, slug):
            """Gets a category by its slug."""
            return self._client._request('get', f'/api/help/categories/{slug}')

        def get_article(self, slug):
            """Gets an article by its slug."""
            return self._client._request('get', f'/api/help/articles/{slug}')

        def track_view(self, slug, context_key=None):
            """Tracks a view for an article."""
            data = {'context_key': context_key} if context_key else {}
            return self._client._request('post', f'/api/help/articles/{slug}/view', json=data)

        def submit_feedback(self, slug, rating, comment=None):
            """Submits feedback for an article."""
            data = {'rating': rating}
            if comment:
                data['comment'] = comment
            return self._client._request('post', f'/api/help/articles/{slug}/feedback', json=data)

        class _Admin:
            def __init__(self, client):
                self._client = client

            def list_articles(self, status=None, category_id=None):
                """Lists all articles."""
                params = {}
                if status:
                    params['status'] = status
                if category_id:
                    params['category_id'] = category_id
                return self._client._request('get', '/api/help/admin/articles', params=params)

            def upsert_article(self, article):
                """Creates or updates an article."""
                return self._client._request('post', '/api/help/admin/articles', json=article)

            def delete_article(self, article_id):
                """Deletes an article."""
                return self._client._request('delete', f'/api/help/admin/articles/{article_id}')

            def list_categories(self):
                """Lists all categories."""
                return self._client._request('get', '/api/help/admin/categories')

            def upsert_category(self, category):
                """Creates or updates a category."""
                return self._client._request('post', '/api/help/admin/categories', json=category)

            def delete_category(self, category_id):
                """Deletes a category."""
                return self._client._request('delete', f'/api/help/admin/categories/{category_id}')

    class _Organizations:
        def __init__(self, client):
            self._client = client

        def create(self, name, display_name):
            """Creates a new organization."""
            data = {'name': name, 'org_display_name': display_name}
            return self._client._request('post', '/api/v2/organizations', json=data)

        def list(self):
            """Lists all organizations."""
            return self._client._request('get', '/api/v2/organizations')

        def list_users(self, org_uuid):
            """Lists all users in an organization."""
            return self._client._request('get', f'/api/v2/organizations/{org_uuid}/users')

        def update(self, org_uuid, data):
            """Updates an organization."""
            return self._client._request('put', f'/api/v2/organizations/{org_uuid}', json=data)

        def upload_icon(self, org_uuid, icon):
            """Uploads an organization icon."""
            files = {'icon': icon}
            return self._client._request('post', f'/api/v2/organizations/{org_uuid}/icon', files=files)

        def delete(self, org_uuid):
            """Deletes an organization."""
            return self._client._request('delete', f'/api/v2/organizations/{org_uuid}')

        def list_api_keys(self, org_uuid):
            """Lists all API keys for an organization."""
            return self._client._request('get', f'/api/v2/organizations/{org_uuid}/api-keys')

        def create_api_key(self, org_uuid, name):
            """Creates a new API key for an organization."""
            data = {'name': name}
            return self._client._request('post', f'/api/v2/organizations/{org_uuid}/api-keys', json=data)

        def delete_api_key(self, org_uuid, key_uuid):
            """Deletes an API key."""
            return self._client._request('delete', f'/api/v2/organizations/{org_uuid}/api-keys/{key_uuid}')

        def get_address(self, org_uuid):
            """Gets the address for an organization."""
            return self._client._request('get', f'/api/v2/organizations/{org_uuid}/address')

        def update_address(self, org_uuid, data):
            """Updates the address for an organization."""
            return self._client._request('post', f'/api/v2/organizations/{org_uuid}/address', json=data)

        def list_teams(self, org_uuid):
            """Lists all teams in an organization."""
            return self._client._request('get', f'/api/v2/organizations/{org_uuid}/teams')

        def get_product_id(self, org_uuid):
            """Gets the product ID for an organization."""
            return self._client._request('get', f'/api/v2/organizations/{org_uuid}/product')

    class _Subscriptions:
        def __init__(self, client):
            self._client = client

        def create(self, data):
            """Creates a new subscription."""
            return self._client._request('post', '/api/subscriptions', json=data)

        def list(self):
            """Lists all subscriptions for the current user."""
            return self._client._request('get', '/api/subscriptions')

        def update(self, subscription_id, data):
            """Updates a subscription."""
            return self._client._request('put', f'/api/subscriptions/{subscription_id}', json=data)

        def delete(self, subscription_id):
            """Deletes a subscription."""
            return self._client._request('delete', f'/api/subscriptions/{subscription_id}')

    class _Devices:
        def __init__(self, client):
            self._client = client

        def get_accounts(self, device_uuid):
            """Gets all accounts for a device."""
            return self._client._request('get', f'/api/devices/{device_uuid}/accounts')

        def add_account(self, device_uuid, data):
            """Adds an account to a device."""
            return self._client._request('post', f'/api/devices/{device_uuid}/accounts', json=data)

        def switch_active_account(self, device_uuid, account_uuid):
            """Switches the active account on a device."""
            data = {'account_uuid': account_uuid}
            return self._client._request('post', f'/api/devices/{device_uuid}/active-account', json=data)

        def add_accounts_bulk(self, device_uuid, data):
            """Adds multiple accounts to a device."""
            return self._client._request('post', f'/api/devices/{device_uuid}/accounts/bulk', json=data)

        def delete_account(self, device_uuid, account_uuid):
            """Deletes an account from a device."""
            return self._client._request('delete', f'/api/devices/{device_uuid}/accounts/{account_uuid}')

        def delete_all_accounts(self, device_uuid):
            """Deletes all accounts from a device."""
            return self._client._request('delete', f'/api/devices/{device_uuid}/accounts')
