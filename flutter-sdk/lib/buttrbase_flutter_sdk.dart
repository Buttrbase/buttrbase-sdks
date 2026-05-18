import 'dart:convert';
import 'package:http/http.dart' as http;

// ---------------------------------------------------------------------------
// Exception
// ---------------------------------------------------------------------------

class ButtrBaseException implements Exception {
  final String message;
  final String? code;

  ButtrBaseException(this.message, [this.code]);

  @override
  String toString() =>
      'ButtrBaseException: $message (code: ${code ?? 'N/A'})';
}

// ---------------------------------------------------------------------------
// Main client
// ---------------------------------------------------------------------------

class ButtrBaseClient {
  final String _baseUrl;
  final http.Client _httpClient;
  String? _token;
  String _version;

  ButtrBaseClient({
    required String baseUrl,
    http.Client? httpClient,
    String version = '1.0.0',
  })  : _baseUrl = baseUrl,
        _httpClient = httpClient ?? http.Client(),
        _version = version;

  // ── Token management ────────────────────────────────────────────────

  void setToken(String token) {
    _token = token;
  }

  void clearToken() {
    _token = null;
  }

  void setVersion(String version) {
    _version = version;
  }

  // ── Internal helpers ────────────────────────────────────────────────

  Map<String, String> get _headers {
    final h = <String, String>{
      'Content-Type': 'application/json',
      'x-buttrbase-sdk-version': _version,
    };
    if (_version.startsWith('2.')) {
      h['Accept'] = 'application/json';
    }
    if (_token != null) {
      h['Authorization'] = 'Bearer $_token';
    }
    return h;
  }

  Future<Map<String, dynamic>> _request(
    String method,
    String path, {
    Map<String, dynamic>? body,
    Map<String, String>? queryParams,
  }) async {
    var uri = Uri.parse('$_baseUrl$path');
    if (queryParams != null && queryParams.isNotEmpty) {
      uri = uri.replace(queryParameters: queryParams);
    }

    late http.Response response;
    final encodedBody = body != null ? json.encode(body) : null;

    switch (method) {
      case 'GET':
        response = await _httpClient.get(uri, headers: _headers);
        break;
      case 'POST':
        response =
            await _httpClient.post(uri, headers: _headers, body: encodedBody);
        break;
      case 'PUT':
        response =
            await _httpClient.put(uri, headers: _headers, body: encodedBody);
        break;
      case 'DELETE':
        response = await _httpClient.delete(uri, headers: _headers);
        break;
      default:
        throw ButtrBaseException('Unsupported HTTP method: $method');
    }

    if (response.statusCode >= 200 && response.statusCode < 300) {
      if (response.body.isEmpty) return <String, dynamic>{};
      final decoded = json.decode(response.body);
      if (decoded is Map<String, dynamic>) {
        return decoded;
      }
      // Wrap list or primitive responses so callers always get a Map.
      return <String, dynamic>{'data': decoded};
    }

    // Error handling
    try {
      final errorBody = json.decode(response.body);
      final err = errorBody['error'];
      if (err is Map) {
        throw ButtrBaseException(
          err['message']?.toString() ?? 'Unknown error',
          err['code']?.toString(),
        );
      }
      throw ButtrBaseException(errorBody.toString());
    } catch (e) {
      if (e is ButtrBaseException) rethrow;
      throw ButtrBaseException(
        'HTTP ${response.statusCode}: ${response.body}',
      );
    }
  }

  // ── Namespace getters ───────────────────────────────────────────────

  late final auth = _AuthNamespace(this);
  late final passkeys = _PasskeysNamespace(this);
  late final profile = _ProfileNamespace(this);
  late final users = _UsersNamespace(this);
  late final organizations = _OrganizationsNamespace(this);
  late final apps = _AppsNamespace(this);
  late final teams = _TeamsNamespace(this);
  late final invitations = _InvitationsNamespace(this);
  late final wallet = _WalletNamespace(this);
  late final subscriptions = _SubscriptionsNamespace(this);
  late final billing = _BillingNamespace(this);
  late final agentTokens = _AgentTokensNamespace(this);
  late final features = _FeaturesNamespace(this);
  late final environments = _EnvironmentsNamespace(this);
  late final roles = _RolesNamespace(this);
  late final customData = _CustomDataNamespace(this);
  late final prompts = _PromptsNamespace(this);
  late final auditLogs = _AuditLogsNamespace(this);
  late final help = _HelpNamespace(this);
  late final entitlements = _EntitlementsNamespace(this);
  late final pricing = _PricingNamespace(this);
  late final devices = _DevicesNamespace(this);
  late final seed = _SeedNamespace(this);
}

// ---------------------------------------------------------------------------
// Namespace base
// ---------------------------------------------------------------------------

abstract class _Namespace {
  final ButtrBaseClient _client;
  const _Namespace(this._client);

  Future<Map<String, dynamic>> _request(
    String method,
    String path, {
    Map<String, dynamic>? body,
    Map<String, String>? queryParams,
  }) =>
      _client._request(method, path, body: body, queryParams: queryParams);
}

// ---------------------------------------------------------------------------
// auth
// ---------------------------------------------------------------------------

class _AuthNamespace extends _Namespace {
  const _AuthNamespace(ButtrBaseClient client) : super(client);

  Future<Map<String, dynamic>> register({
    required String email,
    required String password,
    required String username,
    required String firstName,
    required String lastName,
    required String orgName,
  }) =>
      _request('POST', '/api/auth/register', body: {
        'email': email,
        'password': password,
        'username': username,
        'first_name': firstName,
        'last_name': lastName,
        'org_name': orgName,
      });

  Future<Map<String, dynamic>> login(
    String email,
    String password, {
    String? orgName,
  }) async {
    final res = await _request('POST', '/api/auth/login', body: {
      'email': email,
      'password': password,
      if (orgName != null) 'org_name': orgName,
    });
    final token = res['access_token'] as String?;
    if (token != null) _client.setToken(token);
    return res;
  }

  Future<Map<String, dynamic>> refresh(String refreshToken) async {
    final res = await _request('POST', '/api/auth/refresh', body: {
      'refresh': refreshToken,
    });
    final token = res['token'] as String?;
    if (token != null) _client.setToken(token);
    return res;
  }

  Future<Map<String, dynamic>> sendOtp(String email) =>
      _request('POST', '/api/auth/otp', body: {'email': email});

  Future<Map<String, dynamic>> verifyOtp(String email, String otp) async {
    final res = await _request('POST', '/api/auth/otp/verify', body: {
      'email': email,
      'otp': otp,
    });
    final token = res['token'] as String?;
    if (token != null) _client.setToken(token);
    return res;
  }

  Future<Map<String, dynamic>> sendPhoneOtp(String phone) =>
      _request('POST', '/api/auth/phone/otp', body: {'phone': phone});

  Future<Map<String, dynamic>> verifyPhoneOtp(
      String phone, String otp) async {
    final res = await _request('POST', '/api/auth/phone/otp/verify', body: {
      'phone': phone,
      'otp': otp,
    });
    final token = res['token'] as String?;
    if (token != null) _client.setToken(token);
    return res;
  }

  Future<Map<String, dynamic>> resetPassword(
          String token, String password) =>
      _request('POST', '/api/auth/reset-password', body: {
        'token': token,
        'password': password,
      });

  Future<Map<String, dynamic>> changePassword(
          String password, String newPassword) =>
      _request('PUT', '/api/auth/change-password', body: {
        'password': password,
        'new_password': newPassword,
      });

  Future<Map<String, dynamic>> lookupOrganizations(String email) =>
      _request('POST', '/api/auth/organizations/lookup', body: {
        'email': email,
      });
}

// ---------------------------------------------------------------------------
// passkeys
// ---------------------------------------------------------------------------

class _PasskeysNamespace extends _Namespace {
  const _PasskeysNamespace(ButtrBaseClient client) : super(client);

  Future<Map<String, dynamic>> registerBegin() =>
      _request('POST', '/api/passkeys/register/begin');

  Future<Map<String, dynamic>> registerComplete(
          String registrationState, Map<String, dynamic> credential) =>
      _request('POST', '/api/passkeys/register/complete', body: {
        'registration_state': registrationState,
        'credential': credential,
      });

  Future<Map<String, dynamic>> authenticateBegin() =>
      _request('POST', '/api/passkeys/authenticate/begin');

  Future<Map<String, dynamic>> authenticateComplete(
          String authState, Map<String, dynamic> credential) =>
      _request('POST', '/api/passkeys/authenticate/complete', body: {
        'auth_state': authState,
        'credential': credential,
      });
}

// ---------------------------------------------------------------------------
// profile
// ---------------------------------------------------------------------------

class _ProfileNamespace extends _Namespace {
  const _ProfileNamespace(ButtrBaseClient client) : super(client);

  Future<Map<String, dynamic>> get() => _request('GET', '/api/profile');

  Future<Map<String, dynamic>> update(Map<String, dynamic> data) =>
      _request('PUT', '/api/profile', body: data);
}

// ---------------------------------------------------------------------------
// users
// ---------------------------------------------------------------------------

class _UsersNamespace extends _Namespace {
  const _UsersNamespace(ButtrBaseClient client) : super(client);

  Future<Map<String, dynamic>> list() => _request('GET', '/api/users');

  Future<Map<String, dynamic>> get(String userUuid) =>
      _request('GET', '/api/users/$userUuid');

  Future<Map<String, dynamic>> update(
          String userUuid, Map<String, dynamic> data) =>
      _request('PUT', '/api/users/$userUuid', body: data);
}

// ---------------------------------------------------------------------------
// organizations
// ---------------------------------------------------------------------------

class _OrganizationsNamespace extends _Namespace {
  const _OrganizationsNamespace(ButtrBaseClient client) : super(client);

  Future<Map<String, dynamic>> create(String name, {String? displayName}) =>
      _request('POST', '/api/organizations', body: {
        'name': name,
        if (displayName != null) 'org_display_name': displayName,
      });

  Future<Map<String, dynamic>> update(
          String orgUuid, Map<String, dynamic> data) =>
      _request('PUT', '/api/organizations/$orgUuid', body: data);

  Future<Map<String, dynamic>> listUsers(String orgUuid) =>
      _request('GET', '/api/v2/organizations/$orgUuid/users');

  Future<Map<String, dynamic>> getAddress(String orgUuid) =>
      _request('GET', '/api/v2/organizations/$orgUuid/address');

  Future<Map<String, dynamic>> updateAddress(
          String orgUuid, Map<String, dynamic> data) =>
      _request('PUT', '/api/v2/organizations/$orgUuid/address', body: data);
}

// ---------------------------------------------------------------------------
// apps
// ---------------------------------------------------------------------------

class _AppsNamespace extends _Namespace {
  const _AppsNamespace(ButtrBaseClient client) : super(client);

  Future<Map<String, dynamic>> list() => _request('GET', '/api/apps');

  Future<Map<String, dynamic>> update(
          String appUuid, Map<String, dynamic> data) =>
      _request('PUT', '/api/apps/$appUuid', body: {
        'app_uuid': appUuid,
        ...data,
      });

  Future<Map<String, dynamic>> listOrganizations(String appUuid) =>
      _request('GET', '/api/apps/$appUuid/organizations');

  Future<Map<String, dynamic>> getClientConfig(String appId) =>
      _request('GET', '/api/apps/$appId/client-config');

  Future<Map<String, dynamic>> listUsers(String appUuid, String orgUuid) =>
      _request('GET', '/api/apps/$appUuid/users',
          queryParams: {'org_uuid': orgUuid});
}

// ---------------------------------------------------------------------------
// teams
// ---------------------------------------------------------------------------

class _TeamsNamespace extends _Namespace {
  const _TeamsNamespace(ButtrBaseClient client) : super(client);

  Future<Map<String, dynamic>> create(String name, String orgUuid) =>
      _request('POST', '/api/teams', body: {
        'name': name,
        'org_uuid': orgUuid,
      });

  Future<Map<String, dynamic>> listForOrg(String orgUuid) =>
      _request('GET', '/api/organizations/$orgUuid/teams');

  Future<Map<String, dynamic>> listMembers(String teamUuid) =>
      _request('GET', '/api/teams/$teamUuid/members');

  Future<Map<String, dynamic>> addMember(String teamUuid, String userUuid) =>
      _request('POST', '/api/teams/$teamUuid/members', body: {
        'user_uuid': userUuid,
      });

  Future<Map<String, dynamic>> removeMember(
          String teamUuid, String userUuid) =>
      _request('DELETE', '/api/teams/$teamUuid/members/$userUuid');
}

// ---------------------------------------------------------------------------
// invitations
// ---------------------------------------------------------------------------

class _InvitationsNamespace extends _Namespace {
  const _InvitationsNamespace(ButtrBaseClient client) : super(client);

  Future<Map<String, dynamic>> create({
    required String email,
    required String orgUuid,
    required int teamId,
    required int roleId,
  }) =>
      _request('POST', '/api/invitations', body: {
        'email': email,
        'org_uuid': orgUuid,
        'team_id': teamId,
        'role_id': roleId,
      });

  Future<Map<String, dynamic>> listForOrg(String orgUuid) =>
      _request('GET', '/api/invitations/$orgUuid');

  Future<Map<String, dynamic>> accept(int id, String token) =>
      _request('PUT', '/api/invitations/$id/accept', body: {'token': token});

  Future<Map<String, dynamic>> delete(int id) =>
      _request('DELETE', '/api/invitations/$id');
}

// ---------------------------------------------------------------------------
// wallet
// ---------------------------------------------------------------------------

class _WalletNamespace extends _Namespace {
  const _WalletNamespace(ButtrBaseClient client) : super(client);

  Future<Map<String, dynamic>> get() => _request('GET', '/api/wallet');

  Future<Map<String, dynamic>> setBudget(num budget) =>
      _request('POST', '/api/wallet/budget', body: {'budget': budget});

  Future<Map<String, dynamic>> deposit(num amount, {String? description}) =>
      _request('POST', '/api/wallet/deposit', body: {
        'amount': amount,
        if (description != null) 'description': description,
      });

  Future<Map<String, dynamic>> withdraw(num amount, {String? description}) =>
      _request('POST', '/api/wallet/withdraw', body: {
        'amount': amount,
        if (description != null) 'description': description,
      });

  Future<Map<String, dynamic>> listTransactions() =>
      _request('GET', '/api/wallet/transactions');

  Future<Map<String, dynamic>> getTransaction(int id) =>
      _request('GET', '/api/wallet/transactions/$id');
}

// ---------------------------------------------------------------------------
// subscriptions
// ---------------------------------------------------------------------------

class _SubscriptionsNamespace extends _Namespace {
  const _SubscriptionsNamespace(ButtrBaseClient client) : super(client);

  Future<Map<String, dynamic>> list() =>
      _request('GET', '/api/subscriptions');

  Future<Map<String, dynamic>> create(Map<String, dynamic> data) =>
      _request('POST', '/api/subscriptions', body: data);

  Future<Map<String, dynamic>> update(int id, Map<String, dynamic> data) =>
      _request('PUT', '/api/subscriptions/$id', body: data);

  Future<Map<String, dynamic>> cancel(int id) =>
      _request('DELETE', '/api/subscriptions/$id');
}

// ---------------------------------------------------------------------------
// billing
// ---------------------------------------------------------------------------

class _BillingNamespace extends _Namespace {
  const _BillingNamespace(ButtrBaseClient client) : super(client);

  Future<Map<String, dynamic>> getHistory() =>
      _request('GET', '/api/billing/history');
}

// ---------------------------------------------------------------------------
// agentTokens
// ---------------------------------------------------------------------------

class _AgentTokensNamespace extends _Namespace {
  const _AgentTokensNamespace(ButtrBaseClient client) : super(client);

  Future<Map<String, dynamic>> list(int orgId) =>
      _request('GET', '/api/agent-tokens/$orgId');

  Future<Map<String, dynamic>> create(
    String name, {
    List<String>? scopes,
    int? expiresInDays,
  }) =>
      _request('POST', '/api/agent-tokens', body: {
        'name': name,
        if (scopes != null) 'scopes': scopes,
        if (expiresInDays != null) 'expires_in_days': expiresInDays,
      });

  Future<Map<String, dynamic>> revoke(String id) =>
      _request('DELETE', '/api/agent-tokens/$id');
}

// ---------------------------------------------------------------------------
// features
// ---------------------------------------------------------------------------

class _FeaturesNamespace extends _Namespace {
  const _FeaturesNamespace(ButtrBaseClient client) : super(client);

  Future<Map<String, dynamic>> list() => _request('GET', '/api/features');

  Future<Map<String, dynamic>> listForOrg(String orgUuid) =>
      _request('GET', '/api/organizations/$orgUuid/features');

  Future<Map<String, dynamic>> create(Map<String, dynamic> data) =>
      _request('POST', '/api/features', body: data);

  Future<Map<String, dynamic>> update(int id, Map<String, dynamic> data) =>
      _request('PUT', '/api/features/$id', body: data);

  Future<Map<String, dynamic>> delete(int id) =>
      _request('DELETE', '/api/features/$id');

  Future<Map<String, dynamic>> toggle(
          String orgUuid, int featureId, bool enabled) =>
      _request(
        'PUT',
        '/api/organizations/$orgUuid/features/$featureId',
        body: {'enabled': enabled},
      );
}

// ---------------------------------------------------------------------------
// environments
// ---------------------------------------------------------------------------

class _EnvironmentsNamespace extends _Namespace {
  const _EnvironmentsNamespace(ButtrBaseClient client) : super(client);

  Future<Map<String, dynamic>> list() =>
      _request('GET', '/api/environments');

  Future<Map<String, dynamic>> create(Map<String, dynamic> data) =>
      _request('POST', '/api/environments', body: data);

  Future<Map<String, dynamic>> update(int id, Map<String, dynamic> data) =>
      _request('PUT', '/api/environments/$id', body: data);

  Future<Map<String, dynamic>> delete(int id) =>
      _request('DELETE', '/api/environments/$id');
}

// ---------------------------------------------------------------------------
// roles
// ---------------------------------------------------------------------------

class _RolesNamespace extends _Namespace {
  const _RolesNamespace(ButtrBaseClient client) : super(client);

  Future<Map<String, dynamic>> list() => _request('GET', '/api/roles');

  Future<Map<String, dynamic>> listPermissions() =>
      _request('GET', '/api/roles/permissions');

  Future<Map<String, dynamic>> getRolePermissions(int roleId) =>
      _request('GET', '/api/roles/$roleId/permissions');

  Future<Map<String, dynamic>> updateRolePermissions(
          int roleId, List<int> permissionIds) =>
      _request('PUT', '/api/roles/$roleId/permissions', body: {
        'permissions': permissionIds,
      });

  Future<Map<String, dynamic>> create(String name, {int? productId}) =>
      _request('POST', '/api/admin/roles', body: {
        'name': name,
        if (productId != null) 'product_id': productId,
      });

  Future<Map<String, dynamic>> assignPermission(
          int roleId, int permissionId) =>
      _request('POST', '/api/admin/roles/$roleId/permissions', body: {
        'permission_id': permissionId,
      });
}

// ---------------------------------------------------------------------------
// customData
// ---------------------------------------------------------------------------

class _CustomDataNamespace extends _Namespace {
  const _CustomDataNamespace(ButtrBaseClient client) : super(client);

  Future<Map<String, dynamic>> getForApp(String appUuid) =>
      _request('GET', '/api/custom-data/app/$appUuid');

  Future<Map<String, dynamic>> setForApp(
          String appUuid, Map<String, dynamic> data) =>
      _request('POST', '/api/custom-data/app/$appUuid', body: {
        'data': data,
      });

  Future<Map<String, dynamic>> getForOrg(String orgUuid) =>
      _request('GET', '/api/custom-data/org/$orgUuid');

  Future<Map<String, dynamic>> setForOrg(
          String orgUuid, Map<String, dynamic> data) =>
      _request('POST', '/api/custom-data/org/$orgUuid', body: {
        'data': data,
      });

  Future<Map<String, dynamic>> getForUser(String userUuid) =>
      _request('GET', '/api/custom-data/user/$userUuid');

  Future<Map<String, dynamic>> setForUser(
          String userUuid, Map<String, dynamic> data) =>
      _request('POST', '/api/custom-data/user/$userUuid', body: {
        'data': data,
      });
}

// ---------------------------------------------------------------------------
// prompts
// ---------------------------------------------------------------------------

class _PromptsNamespace extends _Namespace {
  const _PromptsNamespace(ButtrBaseClient client) : super(client);

  Future<Map<String, dynamic>> list({String? orgUuid}) => _request(
        'GET',
        '/api/prompts',
        queryParams: orgUuid != null ? {'org_uuid': orgUuid} : null,
      );

  Future<Map<String, dynamic>> create(Map<String, dynamic> data) =>
      _request('POST', '/api/prompts', body: data);

  Future<Map<String, dynamic>> update(int id, Map<String, dynamic> data) =>
      _request('PUT', '/api/prompts/$id', body: data);

  Future<Map<String, dynamic>> delete(int id) =>
      _request('DELETE', '/api/prompts/$id');
}

// ---------------------------------------------------------------------------
// auditLogs
// ---------------------------------------------------------------------------

class _AuditLogsNamespace extends _Namespace {
  const _AuditLogsNamespace(ButtrBaseClient client) : super(client);

  Future<Map<String, dynamic>> list({
    String? appId,
    String? orgUuid,
    int? userId,
  }) =>
      _request(
        'GET',
        '/api/audit-logs',
        queryParams: {
          if (appId != null) 'app_id': appId,
          if (orgUuid != null) 'org_uuid': orgUuid,
          if (userId != null) 'user_id': userId.toString(),
        },
      );
}

// ---------------------------------------------------------------------------
// help
// ---------------------------------------------------------------------------

class _HelpNamespace extends _Namespace {
  const _HelpNamespace(ButtrBaseClient client) : super(client);

  // Public endpoints
  Future<Map<String, dynamic>> listCategories() =>
      _request('GET', '/api/help');

  Future<Map<String, dynamic>> getCategory(String slug) =>
      _request('GET', '/api/help/categories/$slug');

  Future<Map<String, dynamic>> getArticle(String slug) =>
      _request('GET', '/api/help/articles/$slug');

  Future<Map<String, dynamic>> search(String query) =>
      _request('GET', '/api/help/search',
          queryParams: {'q': query});

  // Admin CRUD -- articles
  Future<Map<String, dynamic>> createArticle(Map<String, dynamic> data) =>
      _request('POST', '/api/help/admin/articles', body: data);

  Future<Map<String, dynamic>> updateArticle(
          int id, Map<String, dynamic> data) =>
      _request('PUT', '/api/help/admin/articles/$id', body: data);

  Future<Map<String, dynamic>> deleteArticle(int id) =>
      _request('DELETE', '/api/help/admin/articles/$id');

  // Admin CRUD -- categories
  Future<Map<String, dynamic>> createCategory(Map<String, dynamic> data) =>
      _request('POST', '/api/help/admin/categories', body: data);

  Future<Map<String, dynamic>> updateCategory(
          int id, Map<String, dynamic> data) =>
      _request('PUT', '/api/help/admin/categories/$id', body: data);

  Future<Map<String, dynamic>> deleteCategory(int id) =>
      _request('DELETE', '/api/help/admin/categories/$id');
}

// ---------------------------------------------------------------------------
// entitlements
// ---------------------------------------------------------------------------

class _EntitlementsNamespace extends _Namespace {
  const _EntitlementsNamespace(ButtrBaseClient client) : super(client);

  Future<Map<String, dynamic>> check(Map<String, dynamic> data) =>
      _request('POST', '/api/entitlements/check', body: data);

  Future<Map<String, dynamic>> checkBatch(Map<String, dynamic> data) =>
      _request('POST', '/api/entitlements/check/batch', body: data);

  Future<Map<String, dynamic>> effective() =>
      _request('GET', '/api/entitlements/effective');
}

// ---------------------------------------------------------------------------
// pricing
// ---------------------------------------------------------------------------

class _PricingNamespace extends _Namespace {
  const _PricingNamespace(ButtrBaseClient client) : super(client);

  Future<Map<String, dynamic>> preview(Map<String, dynamic> data) =>
      _request('POST', '/api/pricing/preview', body: data);

  Future<Map<String, dynamic>> quote(Map<String, dynamic> data) =>
      _request('POST', '/api/pricing/quote', body: data);

  Future<Map<String, dynamic>> checkoutSession(Map<String, dynamic> data) =>
      _request('POST', '/api/pricing/checkout-session', body: data);
}

// ---------------------------------------------------------------------------
// devices
// ---------------------------------------------------------------------------

class _DevicesNamespace extends _Namespace {
  const _DevicesNamespace(ButtrBaseClient client) : super(client);

  Future<Map<String, dynamic>> listAccounts(String deviceUuid) =>
      _request('GET', '/api/devices/$deviceUuid/accounts');

  Future<Map<String, dynamic>> addAccount(
          String deviceUuid, Map<String, dynamic> data) =>
      _request('POST', '/api/devices/$deviceUuid/accounts', body: data);

  Future<Map<String, dynamic>> switchActiveAccount(
          String deviceUuid, String accountUuid) =>
      _request('POST', '/api/devices/$deviceUuid/active-account', body: {
        'account_uuid': accountUuid,
      });

  Future<Map<String, dynamic>> sessionInventory(String deviceUuid) =>
      _request('GET', '/api/devices/$deviceUuid/session-inventory');

  Future<Map<String, dynamic>> revokeAll(String deviceUuid) =>
      _request('POST', '/api/devices/$deviceUuid/revoke-all');
}

// ---------------------------------------------------------------------------
// seed
// ---------------------------------------------------------------------------

class _SeedNamespace extends _Namespace {
  const _SeedNamespace(ButtrBaseClient client) : super(client);

  Future<Map<String, dynamic>> full(String prefix) =>
      _request('POST', '/api/seed/full', body: {'prefix': prefix});

  Future<Map<String, dynamic>> docs() => _request('GET', '/api/seed/full');
}
