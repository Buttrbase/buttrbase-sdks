import requests

class HuggingPlaceClient:
    def __init__(self, base_url):
        self.base_url = base_url
        self.session = requests.Session()
        self.session.headers.update({'Content-Type': 'application/json'})

    def _set_auth_header(self, token):
        self.session.headers.update({'Authorization': f'Bearer {token}'})

    def _request(self, method, endpoint, **kwargs):
        url = self.base_url + endpoint
        response = self.session.request(method, url, **kwargs)
        response.raise_for_status()
        return response.json()

    # ============================================================================
    # Authentication
    # ============================================================================

    def register(self, email, password, org_name, username, first_name, last_name):
        data = {
            'email': email,
            'password': password,
            'org_name': org_name,
            'username': username,
            'first_name': first_name,
            'last_name': last_name,
        }
        response = self._request('post', '/api/users', json=data)
        if 'access_token' in response:
            self._set_auth_header(response['access_token'])
        return response

    def login(self, email, password, org_name):
        data = {'email': email, 'password': password, 'org_name': org_name}
        response = self._request('post', '/api/auth/token', json=data)
        if 'access_token' in response:
            self._set_auth_header(response['access_token'])
        return response

    # ============================================================================
    # Workspaces
    # ============================================================================

    def list_workspaces(self):
        return self._request('get', '/api/workspaces')

    def create_workspace(self, data):
        return self._request('post', '/api/workspaces', json=data)

    # ... and so on for all the other resources