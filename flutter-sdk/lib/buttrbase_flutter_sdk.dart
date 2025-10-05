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
