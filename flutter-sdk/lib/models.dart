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

class HelpCategory {
  final int id;
  final String name;
  final String slug;
  final String? description;
  final int display_order;
  final String visibility;

  HelpCategory({
    required this.id,
    required this.name,
    required this.slug,
    this.description,
    required this.display_order,
    required this.visibility,
  });

  factory HelpCategory.fromJson(Map<String, dynamic> json) {
    return HelpCategory(
      id: json['id'],
      name: json['name'],
      slug: json['slug'],
      description: json['description'],
      display_order: json['display_order'],
      visibility: json['visibility'],
    );
  }
}

class HelpArticle {
  final int id;
  final int? category_id;
  final String title;
  final String slug;
  final String? summary;
  final String body_markdown;
  final String? body_html;
  final String status;
  final List<String>? tags;
  final int? author_id;
  final int? editor_id;
  final String? published_at;
  final String created_at;
  final String updated_at;
  final HelpCategory? help_category;

  HelpArticle({
    required this.id,
    this.category_id,
    required this.title,
    required this.slug,
    this.summary,
    required this.body_markdown,
    this.body_html,
    required this.status,
    this.tags,
    this.author_id,
    this.editor_id,
    this.published_at,
    required this.created_at,
    required this.updated_at,
    this.help_category,
  });

  factory HelpArticle.fromJson(Map<String, dynamic> json) {
    return HelpArticle(
      id: json['id'],
      category_id: json['category_id'],
      title: json['title'],
      slug: json['slug'],
      summary: json['summary'],
      body_markdown: json['body_markdown'],
      body_html: json['body_html'],
      status: json['status'],
      tags: json['tags']?.cast<String>(),
      author_id: json['author_id'],
      editor_id: json['editor_id'],
      published_at: json['published_at'],
      created_at: json['created_at'],
      updated_at: json['updated_at'],
      help_category: json['help_category'] != null
          ? HelpCategory.fromJson(json['help_category'])
          : null,
    );
  }
}

class Organization {
  final int id;
  final String org_uuid;
  final String name;
  final String org_display_name;
  final String app_uuid;
  final String? icon_url;

  Organization({
    required this.id,
    required this.org_uuid,
    required this.name,
    required this.org_display_name,
    required this.app_uuid,
    this.icon_url,
  });

  factory Organization.fromJson(Map<String, dynamic> json) {
    return Organization(
      id: json['id'],
      org_uuid: json['org_uuid'],
      name: json['name'],
      org_display_name: json['org_display_name'],
      app_uuid: json['app_uuid'],
      icon_url: json['icon_url'],
    );
  }
}

class Team {
  final int id;
  final String team_uuid;
  final String org_uuid;
  final String name;

  Team({
    required this.id,
    required this.team_uuid,
    required this.org_uuid,
    required this.name,
  });

  factory Team.fromJson(Map<String, dynamic> json) {
    return Team(
      id: json['id'],
      team_uuid: json['team_uuid'],
      org_uuid: json['org_uuid'],
      name: json['name'],
    );
  }
}

class ApiKey {
  final int id;
  final String key_uuid;
  final String org_uuid;
  final String name;
  final String access_key;

  ApiKey({
    required this.id,
    required this.key_uuid,
    required this.org_uuid,
    required this.name,
    required this.access_key,
  });

  factory ApiKey.fromJson(Map<String, dynamic> json) {
    return ApiKey(
      id: json['id'],
      key_uuid: json['key_uuid'],
      org_uuid: json['org_uuid'],
      name: json['name'],
      access_key: json['access_key'],
    );
  }
}

class OrgAddress {
  final int id;
  final String org_uuid;
  final String street;
  final String city;
  final String state;
  final String zip;
  final String country;

  OrgAddress({
    required this.id,
    required this.org_uuid,
    required this.street,
    required this.city,
    required this.state,
    required this.zip,
    required this.country,
  });

  factory OrgAddress.fromJson(Map<String, dynamic> json) {
    return OrgAddress(
      id: json['id'],
      org_uuid: json['org_uuid'],
      street: json['street'],
      city: json['city'],
      state: json['state'],
      zip: json['zip'],
      country: json['country'],
    );
  }
}

class Subscription {
  final int id;
  final int user_id;
  final String? user_uuid;
  final int? price_id;
  final String provider;
  final String provider_subscription_id;
  final String status;
  final String created_at;
  final String updated_at;

  Subscription({
    required this.id,
    required this.user_id,
    this.user_uuid,
    this.price_id,
    required this.provider,
    required this.provider_subscription_id,
    required this.status,
    required this.created_at,
    required this.updated_at,
  });

  factory Subscription.fromJson(Map<String, dynamic> json) {
    return Subscription(
      id: json['id'],
      user_id: json['user_id'],
      user_uuid: json['user_uuid'],
      price_id: json['price_id'],
      provider: json['provider'],
      provider_subscription_id: json['provider_subscription_id'],
      status: json['status'],
      created_at: json['created_at'],
      updated_at: json['updated_at'],
    );
  }
}

class UserAccount {
  final int id;
  final String account_uuid;
  final String device_uuid;
  final String email;
  final String org_name;
  final String org_uuid;
  final String? user_uuid;

  UserAccount({
    required this.id,
    required this.account_uuid,
    required this.device_uuid,
    required this.email,
    required this.org_name,
    required this.org_uuid,
    this.user_uuid,
  });

  factory UserAccount.fromJson(Map<String, dynamic> json) {
    return UserAccount(
      id: json['id'],
      account_uuid: json['account_uuid'],
      device_uuid: json['device_uuid'],
      email: json['email'],
      org_name: json['org_name'],
      org_uuid: json['org_uuid'],
      user_uuid: json['user_uuid'],
    );
  }
}
