import { ByteBuffer } from 'flatbuffers';

export enum DataFormat {
  JSON = 'application/json',
  FLATBUFFERS = 'application/x-flatbuffers',
}

export class BinaryNegotiator {
  static getHeaders(format: DataFormat) {
    return {
      'Accept': format,
      'x-buttrbase-sdk-version': '2.0.0-binary',
    };
  }

  static async decode<T>(response: Response, decoder?: (buffer: ByteBuffer) => T): Promise<T | any> {
    const contentType = response.headers.get('content-type');

    if (contentType === DataFormat.FLATBUFFERS && decoder) {
      const arrayBuffer = await response.arrayBuffer();
      const buffer = new ByteBuffer(new Uint8Array(arrayBuffer));
      return decoder(buffer);
    }

    return response.json();
  }
}
