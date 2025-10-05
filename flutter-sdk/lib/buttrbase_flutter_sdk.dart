import 'dart:convert';
import 'package:http/http.dart' as http;
import 'models.dart';

class ButtrBaseException implements Exception {
  final String message;
  final String? code;

  ButtrBaseException(this.message, [this.code]);

  @override
  String toString() {
    return 'ButtrBaseException: $message (code: ${code ?? 'N/A'})';
  }
}

class ButtrBaseClient {
  final String _baseUrl;
  final http.Client _client;
  String? _token;

  ButtrBaseClient({required String baseUrl, http.Client? client})
      : _baseUrl = baseUrl,
        _client = client ?? http.Client();

  Map<String, String> get _headers {
    final headers = {'Content-Type': 'application/json'};
    if (_token != null) {
      headers['Authorization'] = 'Bearer $_token';
    }
    return headers;
  }

  Future<T> _handleResponse<T>(
      http.Response response, T Function(dynamic) fromJson) async {
    if (response.statusCode >= 200 && response.statusCode < 300) {
      final jsonResponse = json.decode(response.body);
      // API responses are often wrapped in a 'data' object
      return fromJson(jsonResponse['data'] ?? jsonResponse);
    } else {
      final errorJson = json.decode(response.body)['error'];
      throw ButtrBaseException(errorJson['message'], errorJson['code']);
    }
  }

  // --- Authentication ---
  Future<Map<String, dynamic>> getStatus() async {
    final response = await _client.get(
      Uri.parse('$_baseUrl/api/auth/status'),
      headers: _headers,
    );
    return await _handleResponse(response, (json) => json);
  }

  Future<Map<String, dynamic>> sendOtp(String email, String app) async {
    final response = await _client.post(
      Uri.parse('$_baseUrl/api/auth/otp'),
      headers: _headers,
      body: json.encode({'email': email, 'app': app}),
    );
    return await _handleResponse(response, (json) => json);
  }

  Future<Map<String, dynamic>> verifyOtp(String email, String otp, String app) async {
    final response = await _client.post(
      Uri.parse('$_baseUrl/api/auth/otp/verify'),
      headers: _headers,
      body: json.encode({'email': email, 'otp': otp, 'app': app}),
    );
    return await _handleResponse(response, (json) => json);
  }

  Future<Map<String, dynamic>> sendPhoneOtp(String phone, String app) async {
    final response = await _client.post(
      Uri.parse('$_baseUrl/api/auth/phone/otp'),
      headers: _headers,
      body: json.encode({'phone': phone, 'app': app}),
    );
    return await _handleResponse(response, (json) => json);
  }

  Future<Map<String, dynamic>> verifyPhoneOtp(String phone, String otp, String app) async {
    final response = await _client.post(
      Uri.parse('$_baseUrl/api/auth/phone/otp/verify'),
      headers: _headers,
      body: json.encode({'phone': phone, 'otp': otp, 'app': app}),
    );
    return await _handleResponse(response, (json) => json);
  }

  Future<Map<String, dynamic>> verifyEmail(String email) async {
    final response = await _client.post(
      Uri.parse('$_baseUrl/api/auth/verify-email'),
      headers: _headers,
      body: json.encode({'email': email}),
    );
    return await _handleResponse(response, (json) => json);
  }

  Future<Map<String, dynamic>> activateAccount(String token) async {
    final response = await _client.post(
      Uri.parse('$_baseUrl/api/auth/activate'),
      headers: _headers,
      body: json.encode({'token': token}),
    );
    return await _handleResponse(response, (json) => json);
  }

  Future<Map<String, dynamic>> sendMagicLink(String email, String application, String org_name) async {
    final response = await _client.post(
      Uri.parse('$_baseUrl/api/auth/magic-link'),
      headers: _headers,
      body: json.encode({'email': email, 'application': application, 'org_name': org_name}),
    );
    return await _handleResponse(response, (json) => json);
  }

  Future<Map<String, dynamic>> resetPassword(String token, String password) async {
    final response = await _client.post(
      Uri.parse('$_baseUrl/api/auth/reset-password'),
      headers: _headers,
      body: json.encode({'token': token, 'password': password}),
    );
    return await _handleResponse(response, (json) => json);
  }

  Future<Map<String, dynamic>> changePassword(String password, String new_password) async {
    final response = await _client.put(
      Uri.parse('$_baseUrl/api/auth/change-password'),
      headers: _headers,
      body: json.encode({'password': password, 'new_password': new_password}),
    );
    return await _handleResponse(response, (json) => json);
  }

  Future<LoginResponse> login(String email, String password, String org_name) async {
    final response = await _client.post(
      Uri.parse('$_baseUrl/api/auth/login'),
      headers: _headers,
      body: json.encode({
        'email': email,
        'password': password,
        'org_name': org_name,
      }),
    );

    final loginResponse = await _handleResponse(response, (json) => LoginResponse.fromJson(json));
    _token = loginResponse.access_token;
    return loginResponse;
  }

  Future<Map<String, dynamic>> register({
    required String email,
    required String password,
    required String org_name,
    required String username,
    required String first_name,
    required String last_name,
  }) async {
    final response = await _client.post(
      Uri.parse('$_baseUrl/api/auth/register'),
      headers: _headers,
      body: json.encode({
        'email': email,
        'password': password,
        'org_name': org_name,
        'username': username,
        'first_name': first_name,
        'last_name': last_name,
      }),
    );
    return await _handleResponse(response, (json) => json);
  }

  // --- Profile ---
  Future<Profile> getProfile() async {
    final response = await _client.get(
      Uri.parse('$_baseUrl/api/profile'),
      headers: _headers,
    );
    return await _handleResponse(response, (json) => Profile.fromJson(json));
  }

  Future<Profile> updateProfile(Map<String, dynamic> data) async {
    final response = await _client.put(
      Uri.parse('$_baseUrl/api/profile'),
      headers: _headers,
      body: json.encode(data),
    );
    return await _handleResponse(response, (json) => Profile.fromJson(json));
  }

  // --- Users ---
  Future<List<User>> getUsers({Map<String, String>? filters}) async {
    String queryString = '';
    if (filters != null) {
      queryString = Uri(queryParameters: filters).query;
    }
    final response = await _client.get(
      Uri.parse('$_baseUrl/api/users?$queryString'),
      headers: _headers,
    );
    return await _handleResponse(response, (json) => (json as List).map((i) => User.fromJson(i)).toList());
  }

  Future<Map<String, dynamic>> getLevel(String user_uuid) async {
    final response = await _client.get(
      Uri.parse('$_baseUrl/api/users/$user_uuid/level'),
      headers: _headers,
    );
    return await _handleResponse(response, (json) => json);
  }

  Future<Map<String, dynamic>> setLevel(String user_uuid, String type) async {
    final response = await _client.post(
      Uri.parse('$_baseUrl/api/users/$user_uuid/level'),
      headers: _headers,
      body: json.encode({'type': type}),
    );
    return await _handleResponse(response, (json) => json);
  }

  Future<Map<String, dynamic>> getProfilePicture(String user_uuid) async {
    final response = await _client.get(
      Uri.parse('$_baseUrl/api/users/$user_uuid/picture'),
      headers: _headers,
    );
    return await _handleResponse(response, (json) => json);
  }

  Future<Map<String, dynamic>> uploadProfilePicture(String user_uuid, http.MultipartFile picture) async {
    var request = http.MultipartRequest('POST', Uri.parse('$_baseUrl/api/users/$user_uuid/picture'))
      ..files.add(picture);
    request.headers.addAll(_headers);
    final response = await _client.send(request);
    final responseBody = await response.stream.bytesToString();
    if (response.statusCode >= 200 && response.statusCode < 300) {
      return json.decode(responseBody);
    } else {
      final errorJson = json.decode(responseBody)['error'];
      throw ButtrBaseException(errorJson['message'], errorJson['code']);
    }
  }

  Future<Map<String, dynamic>> updateStatus(String user_uuid, bool active) async {
    final response = await _client.put(
      Uri.parse('$_baseUrl/api/users/$user_uuid/status'),
      headers: _headers,
      body: json.encode({'active': active}),
    );
    return await _handleResponse(response, (json) => json);
  }

  Future<Map<String, dynamic>> updateRole(String user_uuid, String role) async {
    final response = await _client.put(
      Uri.parse('$_baseUrl/api/users/$user_uuid/role'),
      headers: _headers,
      body: json.encode({'role': role}),
    );
    return await _handleResponse(response, (json) => json);
  }

  Future<User> getUser(String email) async {
    final response = await _client.get(
      Uri.parse('$_baseUrl/api/users?email=$email'),
      headers: _headers,
    );
    return await _handleResponse(response, (json) => User.fromJson(json));
  }

  // --- Billing ---
  Future<CheckoutResponse> checkout(String priceId, {String? couponCode, List<String>? addOns}) async {
    final body = {
      'priceId': priceId,
      if (couponCode != null) 'couponCode': couponCode,
      if (addOns != null) 'addOns': addOns,
    };
    final response = await _client.post(
      Uri.parse('$_baseUrl/api/billing/checkout'),
      headers: _headers,
      body: json.encode(body),
    );
    return await _handleResponse(response, (json) => CheckoutResponse.fromJson(json));
  }

  Future<List<Invoice>> getBillingHistory() async {
    final response = await _client.get(
      Uri.parse('$_baseUrl/api/billing/history'),
      headers: _headers,
    );
    return await _handleResponse(response, (json) => (json as List).map((i) => Invoice.fromJson(i)).toList());
  }

  Future<Map<String, dynamic>> getProviderConfig(String provider) async {
    final response = await _client.get(
      Uri.parse('$_baseUrl/api/billing/config/$provider'),
      headers: _headers,
    );
    return await _handleResponse(response, (json) => json);
  }

  Future<Map<String, dynamic>> addAddOn(Map<String, dynamic> addOnData) async {
    final response = await _client.post(
      Uri.parse('$_baseUrl/api/billing/subscriptions/add-on'),
      headers: _headers,
      body: json.encode({'addOn': addOnData}),
    );
    return await _handleResponse(response, (json) => json);
  }

  Future<List<Invoice>> listInvoices() async {
    final response = await _client.get(
      Uri.parse('$_baseUrl/api/billing/invoices'),
      headers: _headers,
    );
    return await _handleResponse(response, (json) => (json as List).map((i) => Invoice.fromJson(i)).toList());
  }

  // --- RBAC: App Administrator ---
  Future<List<Permission>> getProductPermissions(String productId) async {
    final response = await _client.get(
      Uri.parse('$_baseUrl/api/v2/products/$productId/permissions'),
      headers: _headers,
    );
    return await _handleResponse(response, (json) => (json as List).map((p) => Permission.fromJson(p)).toList());
  }

  Future<Role> createProductRole(String productId, CreateRoleRequest roleData) async {
    final response = await _client.post(
      Uri.parse('$_baseUrl/api/v2/products/$productId/roles'),
      headers: _headers,
      body: json.encode(roleData.toJson()),
    );
    return await _handleResponse(response, (json) => Role.fromJson(json));
  }

  // --- RBAC: Org Administrator ---
  Future<List<Role>> getAssignableRoles(String orgUuid, String productId) async {
    final response = await _client.get(
      Uri.parse('$_baseUrl/api/v2/organizations/$orgUuid/products/$productId/roles'),
      headers: _headers,
    );
    return await _handleResponse(response, (json) => (json as List).map((r) => Role.fromJson(r)).toList());
  }

  Future<void> assignRoleToUser(String orgUuid, String userUuid, int roleId) async {
    final response = await _client.put(
      Uri.parse('$_baseUrl/api/v2/organizations/$orgUuid/users/$userUuid/role'),
      headers: _headers,
      body: json.encode({'roleId': roleId}),
    );
    await _handleResponse(response, (json) => null); // No data expected on success
  }
}
