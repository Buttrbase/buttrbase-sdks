import 'dart:typed_data';
import 'package:flat_buffers/flat_buffers.dart' as fb;
import 'package:http/http.dart' as http;

enum DataFormat {
  json,
  flatbuffers,
}

class BinaryTransport {
  static Map<String, String> getHeaders(DataFormat format) {
    return {
      'Accept': format == DataFormat.flatbuffers 
          ? 'application/x-flatbuffers' 
          : 'application/json',
      'x-buttrbase-sdk-platform': 'flutter',
    };
  }

  static dynamic decode(http.Response response, {Function(fb.BufferContext)? decoder}) {
    if (response.headers['content-type'] == 'application/x-flatbuffers' && decoder != null) {
      final buffer = fb.BufferContext(response.bodyBytes);
      return decoder(buffer);
    }
    // Fallback to JSON
    return response.body;
  }
}
