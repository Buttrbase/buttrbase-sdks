import requests

class ButtrBaseClient:
    def __init__(self, base_url):
        self.base_url = base_url
        self.session = requests.Session()
        self.session.headers.update({'Content-Type': 'application/json'})

    def _set_auth_header(self, token):
        self.session.headers.update({'Authorization': f'Bearer {token}'})

    def _request(self, method, endpoint, **kwargs):
        url = self.base_url + endpoint
        response = self.session.request(method, url, **kwargs)
        response.raise_for_status()  # Raise an exception for bad status codes
        return response.json()

    # Authentication
    def login(self, email, password, org_name):
        data = {'email': email, 'password': password, 'org_name': org_name}
        response = self._request('post', '/api/auth/login', json=data)
        if 'access_token' in response:
            self._set_auth_header(response['access_token'])
        return response

    def register(self, data):
        return self._request('post', '/api/auth/register', json=data)

    # ... (and so on for all the other endpoints)

    # Users
    def get_user(self, email):
        return self._request('get', f'/api/users?email={email}')

    def update_profile(self, user_uuid, data):
        return self._request('put', '/api/profile', json={'user_uuid': user_uuid, **data})

    # Teams
    def list_team_members(self, team_id):
        return self._request('get', f'/api/teams/{team_id}/members')

    def add_team_member(self, team_id, user_uuid):
        return self._request('post', f'/api/teams/{team_id}/members', json={'user_uuid': user_uuid})

    # ... etc.
