// ignore_for_file: non_constant_identifier_names

class User {
  final int id;
  final String user_uuid;
  final String email;
  final String org_uuid;

  User({required this.id, required this.user_uuid, required this.email, required this.org_uuid});

  factory User.fromJson(Map<String, dynamic> json) {
    return User(
      id: json['id'],
      user_uuid: json['user_uuid'],
      email: json['email'],
      org_uuid: json['org_uuid'],
    );
  }
}

class LoginResponse {
  final String access_token;
  final User user;

  LoginResponse({required this.access_token, required this.user});

  factory LoginResponse.fromJson(Map<String, dynamic> json) {
    return LoginResponse(
      access_token: json['access_token'],
      user: User.fromJson(json['user']),
    );
  }
}

class Permission {
  final int id;
  final String name;
  final String description;

  Permission({required this.id, required this.name, required this.description});

  factory Permission.fromJson(Map<String, dynamic> json) {
    return Permission(
      id: json['id'],
      name: json['name'],
      description: json['description'],
    );
  }
}

class Role {
  final int id;
  final String name;
  final int product_id;

  Role({required this.id, required this.name, required this.product_id});

  factory Role.fromJson(Map<String, dynamic> json) {
    return Role(
      id: json['id'],
      name: json['name'],
      product_id: json['product_id'],
    );
  }
}

class CreateRoleRequest {
  final String name;
  final List<Map<String, int>> permissions;

  CreateRoleRequest({required this.name, required this.permissions});

  Map<String, dynamic> toJson() {
    return {
      'name': name,
      'permissions': permissions,
    };
  }
}

class Profile {
  final int id;
  final String user_uuid;
  final String email;
  final String first_name;
  final String last_name;
  final String? phone;

  Profile({
    required this.id,
    required this.user_uuid,
    required this.email,
    required this.first_name,
    required this.last_name,
    this.phone,
  });

  factory Profile.fromJson(Map<String, dynamic> json) {
    return Profile(
      id: json['id'],
      user_uuid: json['user_uuid'],
      email: json['email'],
      first_name: json['first_name'],
      last_name: json['last_name'],
      phone: json['phone'],
    );
  }
}

class CheckoutResponse {
  final String id;
  final String url;

  CheckoutResponse({required this.id, required this.url});

  factory CheckoutResponse.fromJson(Map<String, dynamic> json) {
    return CheckoutResponse(
      id: json['id'],
      url: json['url'],
    );
  }
}

class Invoice {
  final int id;
  final int user_id;
  final String provider;
  final String status;
  final int amount;

  Invoice({
    required this.id,
    required this.user_id,
    required this.provider,
    required this.status,
    required this.amount,
  });

  factory Invoice.fromJson(Map<String, dynamic> json) {
    return Invoice(
      id: json['id'],
      user_id: json['user_id'],
      provider: json['provider'],
      status: json['status'],
      amount: json['amount'],
    );
  }
}
