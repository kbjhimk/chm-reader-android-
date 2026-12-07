(() => {
  // src/db.js
  var DB_NAME = "chm-reader";
  var DB_VER = 1;
  var _db = null;
  function open() {
    if (_db) return Promise.resolve(_db);
    return new Promise((resolve, reject) => {
      const req = indexedDB.open(DB_NAME, DB_VER);
      req.onupgradeneeded = () => {
        const db2 = req.result;
        if (!db2.objectStoreNames.contains("books")) db2.createObjectStore("books", { keyPath: "id" });
        if (!db2.objectStoreNames.contains("edits")) db2.createObjectStore("edits", { keyPath: "id" });
        if (!db2.objectStoreNames.contains("strokes")) db2.createObjectStore("strokes", { keyPath: "id" });
        if (!db2.objectStoreNames.contains("bookmarks")) db2.createObjectStore("bookmarks", { keyPath: "id" });
        if (!db2.objectStoreNames.contains("progress")) db2.createObjectStore("progress", { keyPath: "bookId" });
        if (!db2.objectStoreNames.contains("settings")) db2.createObjectStore("settings", { keyPath: "k" });
      };
      req.onsuccess = () => {
        _db = req.result;
        resolve(_db);
      };
      req.onerror = () => reject(req.error);
    });
  }
  async function tx(store, mode, fn) {
    const db2 = await open();
    return new Promise((resolve, reject) => {
      const t = db2.transaction(store, mode);
      const os = t.objectStore(store);
      let out;
      try {
        out = fn(os);
      } catch (e) {
        reject(e);
        return;
      }
      t.oncomplete = () => resolve(out && out.__req ? out.__req.result : out);
      t.onerror = () => reject(t.error);
      t.onabort = () => reject(t.error);
    });
  }
  var wrap = (r) => ({ __req: r });
  var db = {
    put(store, value) {
      return tx(store, "readwrite", (os) => wrap(os.put(value)));
    },
    get(store, key) {
      return tx(store, "readonly", (os) => wrap(os.get(key)));
    },
    del(store, key) {
      return tx(store, "readwrite", (os) => wrap(os.delete(key)));
    },
    all(store) {
      return tx(store, "readonly", (os) => wrap(os.getAll()));
    },
    clear(store) {
      return tx(store, "readwrite", (os) => os.clear());
    }
  };
  var editsId = (bookId, chapter, index) => `${bookId}|${chapter}|${index}`;
  var strokeId = (bookId, chapter, blockIndex) => `${bookId}|${chapter}|${blockIndex}`;

  // node_modules/chmkit/dist/browser/chunks/chunk-KMNLRCGW.mjs
  var __create = Object.create;
  var __defProp = Object.defineProperty;
  var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
  var __getOwnPropNames = Object.getOwnPropertyNames;
  var __getProtoOf = Object.getPrototypeOf;
  var __hasOwnProp = Object.prototype.hasOwnProperty;
  var __esm = (fn, res) => function __init() {
    return fn && (res = (0, fn[__getOwnPropNames(fn)[0]])(fn = 0)), res;
  };
  var __commonJS = (cb, mod) => function __require() {
    return mod || (0, cb[__getOwnPropNames(cb)[0]])((mod = { exports: {} }).exports, mod), mod.exports;
  };
  var __copyProps = (to, from, except, desc) => {
    if (from && typeof from === "object" || typeof from === "function") {
      for (let key of __getOwnPropNames(from))
        if (!__hasOwnProp.call(to, key) && key !== except)
          __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
    }
    return to;
  };
  var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
    // If the importer is in node compatibility mode or this is not an ESM
    // file that has been converted to a CommonJS file using a Babel-
    // compatible transform (i.e. "__esModule" has not been set), then set
    // "default" to the CommonJS "module.exports" for node compatibility.
    isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
    mod
  ));
  var require_base64_js = __commonJS({
    "node_modules/.pnpm/base64-js@1.5.1/node_modules/base64-js/index.js"(exports) {
      "use strict";
      init_browser_buffer();
      exports.byteLength = byteLength;
      exports.toByteArray = toByteArray;
      exports.fromByteArray = fromByteArray;
      var lookup2 = [];
      var revLookup = [];
      var Arr = typeof Uint8Array !== "undefined" ? Uint8Array : Array;
      var code = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";
      for (i = 0, len = code.length; i < len; ++i) {
        lookup2[i] = code[i];
        revLookup[code.charCodeAt(i)] = i;
      }
      var i;
      var len;
      revLookup["-".charCodeAt(0)] = 62;
      revLookup["_".charCodeAt(0)] = 63;
      function getLens(b64) {
        var len2 = b64.length;
        if (len2 % 4 > 0) {
          throw new Error("Invalid string. Length must be a multiple of 4");
        }
        var validLen = b64.indexOf("=");
        if (validLen === -1) validLen = len2;
        var placeHoldersLen = validLen === len2 ? 0 : 4 - validLen % 4;
        return [validLen, placeHoldersLen];
      }
      function byteLength(b64) {
        var lens = getLens(b64);
        var validLen = lens[0];
        var placeHoldersLen = lens[1];
        return (validLen + placeHoldersLen) * 3 / 4 - placeHoldersLen;
      }
      function _byteLength(b64, validLen, placeHoldersLen) {
        return (validLen + placeHoldersLen) * 3 / 4 - placeHoldersLen;
      }
      function toByteArray(b64) {
        var tmp;
        var lens = getLens(b64);
        var validLen = lens[0];
        var placeHoldersLen = lens[1];
        var arr = new Arr(_byteLength(b64, validLen, placeHoldersLen));
        var curByte = 0;
        var len2 = placeHoldersLen > 0 ? validLen - 4 : validLen;
        var i2;
        for (i2 = 0; i2 < len2; i2 += 4) {
          tmp = revLookup[b64.charCodeAt(i2)] << 18 | revLookup[b64.charCodeAt(i2 + 1)] << 12 | revLookup[b64.charCodeAt(i2 + 2)] << 6 | revLookup[b64.charCodeAt(i2 + 3)];
          arr[curByte++] = tmp >> 16 & 255;
          arr[curByte++] = tmp >> 8 & 255;
          arr[curByte++] = tmp & 255;
        }
        if (placeHoldersLen === 2) {
          tmp = revLookup[b64.charCodeAt(i2)] << 2 | revLookup[b64.charCodeAt(i2 + 1)] >> 4;
          arr[curByte++] = tmp & 255;
        }
        if (placeHoldersLen === 1) {
          tmp = revLookup[b64.charCodeAt(i2)] << 10 | revLookup[b64.charCodeAt(i2 + 1)] << 4 | revLookup[b64.charCodeAt(i2 + 2)] >> 2;
          arr[curByte++] = tmp >> 8 & 255;
          arr[curByte++] = tmp & 255;
        }
        return arr;
      }
      function tripletToBase64(num) {
        return lookup2[num >> 18 & 63] + lookup2[num >> 12 & 63] + lookup2[num >> 6 & 63] + lookup2[num & 63];
      }
      function encodeChunk(uint8, start, end) {
        var tmp;
        var output = [];
        for (var i2 = start; i2 < end; i2 += 3) {
          tmp = (uint8[i2] << 16 & 16711680) + (uint8[i2 + 1] << 8 & 65280) + (uint8[i2 + 2] & 255);
          output.push(tripletToBase64(tmp));
        }
        return output.join("");
      }
      function fromByteArray(uint8) {
        var tmp;
        var len2 = uint8.length;
        var extraBytes = len2 % 3;
        var parts = [];
        var maxChunkLength = 16383;
        for (var i2 = 0, len22 = len2 - extraBytes; i2 < len22; i2 += maxChunkLength) {
          parts.push(encodeChunk(uint8, i2, i2 + maxChunkLength > len22 ? len22 : i2 + maxChunkLength));
        }
        if (extraBytes === 1) {
          tmp = uint8[len2 - 1];
          parts.push(
            lookup2[tmp >> 2] + lookup2[tmp << 4 & 63] + "=="
          );
        } else if (extraBytes === 2) {
          tmp = (uint8[len2 - 2] << 8) + uint8[len2 - 1];
          parts.push(
            lookup2[tmp >> 10] + lookup2[tmp >> 4 & 63] + lookup2[tmp << 2 & 63] + "="
          );
        }
        return parts.join("");
      }
    }
  });
  var require_ieee754 = __commonJS({
    "node_modules/.pnpm/ieee754@1.2.1/node_modules/ieee754/index.js"(exports) {
      init_browser_buffer();
      exports.read = function(buffer, offset, isLE, mLen, nBytes) {
        var e, m;
        var eLen = nBytes * 8 - mLen - 1;
        var eMax = (1 << eLen) - 1;
        var eBias = eMax >> 1;
        var nBits = -7;
        var i = isLE ? nBytes - 1 : 0;
        var d = isLE ? -1 : 1;
        var s = buffer[offset + i];
        i += d;
        e = s & (1 << -nBits) - 1;
        s >>= -nBits;
        nBits += eLen;
        for (; nBits > 0; e = e * 256 + buffer[offset + i], i += d, nBits -= 8) {
        }
        m = e & (1 << -nBits) - 1;
        e >>= -nBits;
        nBits += mLen;
        for (; nBits > 0; m = m * 256 + buffer[offset + i], i += d, nBits -= 8) {
        }
        if (e === 0) {
          e = 1 - eBias;
        } else if (e === eMax) {
          return m ? NaN : (s ? -1 : 1) * Infinity;
        } else {
          m = m + Math.pow(2, mLen);
          e = e - eBias;
        }
        return (s ? -1 : 1) * m * Math.pow(2, e - mLen);
      };
      exports.write = function(buffer, value, offset, isLE, mLen, nBytes) {
        var e, m, c;
        var eLen = nBytes * 8 - mLen - 1;
        var eMax = (1 << eLen) - 1;
        var eBias = eMax >> 1;
        var rt = mLen === 23 ? Math.pow(2, -24) - Math.pow(2, -77) : 0;
        var i = isLE ? 0 : nBytes - 1;
        var d = isLE ? 1 : -1;
        var s = value < 0 || value === 0 && 1 / value < 0 ? 1 : 0;
        value = Math.abs(value);
        if (isNaN(value) || value === Infinity) {
          m = isNaN(value) ? 1 : 0;
          e = eMax;
        } else {
          e = Math.floor(Math.log(value) / Math.LN2);
          if (value * (c = Math.pow(2, -e)) < 1) {
            e--;
            c *= 2;
          }
          if (e + eBias >= 1) {
            value += rt / c;
          } else {
            value += rt * Math.pow(2, 1 - eBias);
          }
          if (value * c >= 2) {
            e++;
            c /= 2;
          }
          if (e + eBias >= eMax) {
            m = 0;
            e = eMax;
          } else if (e + eBias >= 1) {
            m = (value * c - 1) * Math.pow(2, mLen);
            e = e + eBias;
          } else {
            m = value * Math.pow(2, eBias - 1) * Math.pow(2, mLen);
            e = 0;
          }
        }
        for (; mLen >= 8; buffer[offset + i] = m & 255, i += d, m /= 256, mLen -= 8) {
        }
        e = e << mLen | m;
        eLen += mLen;
        for (; eLen > 0; buffer[offset + i] = e & 255, i += d, e /= 256, eLen -= 8) {
        }
        buffer[offset + i - d] |= s * 128;
      };
    }
  });
  var require_buffer = __commonJS({
    "node_modules/.pnpm/buffer@6.0.3/node_modules/buffer/index.js"(exports) {
      "use strict";
      init_browser_buffer();
      var base64 = require_base64_js();
      var ieee754 = require_ieee754();
      var customInspectSymbol = typeof Symbol === "function" && typeof Symbol["for"] === "function" ? Symbol["for"]("nodejs.util.inspect.custom") : null;
      exports.Buffer = Buffer3;
      exports.SlowBuffer = SlowBuffer;
      exports.INSPECT_MAX_BYTES = 50;
      var K_MAX_LENGTH = 2147483647;
      exports.kMaxLength = K_MAX_LENGTH;
      Buffer3.TYPED_ARRAY_SUPPORT = typedArraySupport();
      if (!Buffer3.TYPED_ARRAY_SUPPORT && typeof console !== "undefined" && typeof console.error === "function") {
        console.error(
          "This browser lacks typed array (Uint8Array) support which is required by `buffer` v5.x. Use `buffer` v4.x if you require old browser support."
        );
      }
      function typedArraySupport() {
        try {
          const arr = new Uint8Array(1);
          const proto = { foo: function() {
            return 42;
          } };
          Object.setPrototypeOf(proto, Uint8Array.prototype);
          Object.setPrototypeOf(arr, proto);
          return arr.foo() === 42;
        } catch (e) {
          return false;
        }
      }
      Object.defineProperty(Buffer3.prototype, "parent", {
        enumerable: true,
        get: function() {
          if (!Buffer3.isBuffer(this)) return void 0;
          return this.buffer;
        }
      });
      Object.defineProperty(Buffer3.prototype, "offset", {
        enumerable: true,
        get: function() {
          if (!Buffer3.isBuffer(this)) return void 0;
          return this.byteOffset;
        }
      });
      function createBuffer(length) {
        if (length > K_MAX_LENGTH) {
          throw new RangeError('The value "' + length + '" is invalid for option "size"');
        }
        const buf = new Uint8Array(length);
        Object.setPrototypeOf(buf, Buffer3.prototype);
        return buf;
      }
      function Buffer3(arg, encodingOrOffset, length) {
        if (typeof arg === "number") {
          if (typeof encodingOrOffset === "string") {
            throw new TypeError(
              'The "string" argument must be of type string. Received type number'
            );
          }
          return allocUnsafe(arg);
        }
        return from(arg, encodingOrOffset, length);
      }
      Buffer3.poolSize = 8192;
      function from(value, encodingOrOffset, length) {
        if (typeof value === "string") {
          return fromString(value, encodingOrOffset);
        }
        if (ArrayBuffer.isView(value)) {
          return fromArrayView(value);
        }
        if (value == null) {
          throw new TypeError(
            "The first argument must be one of type string, Buffer, ArrayBuffer, Array, or Array-like Object. Received type " + typeof value
          );
        }
        if (isInstance(value, ArrayBuffer) || value && isInstance(value.buffer, ArrayBuffer)) {
          return fromArrayBuffer(value, encodingOrOffset, length);
        }
        if (typeof SharedArrayBuffer !== "undefined" && (isInstance(value, SharedArrayBuffer) || value && isInstance(value.buffer, SharedArrayBuffer))) {
          return fromArrayBuffer(value, encodingOrOffset, length);
        }
        if (typeof value === "number") {
          throw new TypeError(
            'The "value" argument must not be of type number. Received type number'
          );
        }
        const valueOf = value.valueOf && value.valueOf();
        if (valueOf != null && valueOf !== value) {
          return Buffer3.from(valueOf, encodingOrOffset, length);
        }
        const b = fromObject(value);
        if (b) return b;
        if (typeof Symbol !== "undefined" && Symbol.toPrimitive != null && typeof value[Symbol.toPrimitive] === "function") {
          return Buffer3.from(value[Symbol.toPrimitive]("string"), encodingOrOffset, length);
        }
        throw new TypeError(
          "The first argument must be one of type string, Buffer, ArrayBuffer, Array, or Array-like Object. Received type " + typeof value
        );
      }
      Buffer3.from = function(value, encodingOrOffset, length) {
        return from(value, encodingOrOffset, length);
      };
      Object.setPrototypeOf(Buffer3.prototype, Uint8Array.prototype);
      Object.setPrototypeOf(Buffer3, Uint8Array);
      function assertSize(size) {
        if (typeof size !== "number") {
          throw new TypeError('"size" argument must be of type number');
        } else if (size < 0) {
          throw new RangeError('The value "' + size + '" is invalid for option "size"');
        }
      }
      function alloc(size, fill, encoding) {
        assertSize(size);
        if (size <= 0) {
          return createBuffer(size);
        }
        if (fill !== void 0) {
          return typeof encoding === "string" ? createBuffer(size).fill(fill, encoding) : createBuffer(size).fill(fill);
        }
        return createBuffer(size);
      }
      Buffer3.alloc = function(size, fill, encoding) {
        return alloc(size, fill, encoding);
      };
      function allocUnsafe(size) {
        assertSize(size);
        return createBuffer(size < 0 ? 0 : checked(size) | 0);
      }
      Buffer3.allocUnsafe = function(size) {
        return allocUnsafe(size);
      };
      Buffer3.allocUnsafeSlow = function(size) {
        return allocUnsafe(size);
      };
      function fromString(string, encoding) {
        if (typeof encoding !== "string" || encoding === "") {
          encoding = "utf8";
        }
        if (!Buffer3.isEncoding(encoding)) {
          throw new TypeError("Unknown encoding: " + encoding);
        }
        const length = byteLength(string, encoding) | 0;
        let buf = createBuffer(length);
        const actual = buf.write(string, encoding);
        if (actual !== length) {
          buf = buf.slice(0, actual);
        }
        return buf;
      }
      function fromArrayLike(array) {
        const length = array.length < 0 ? 0 : checked(array.length) | 0;
        const buf = createBuffer(length);
        for (let i = 0; i < length; i += 1) {
          buf[i] = array[i] & 255;
        }
        return buf;
      }
      function fromArrayView(arrayView) {
        if (isInstance(arrayView, Uint8Array)) {
          const copy = new Uint8Array(arrayView);
          return fromArrayBuffer(copy.buffer, copy.byteOffset, copy.byteLength);
        }
        return fromArrayLike(arrayView);
      }
      function fromArrayBuffer(array, byteOffset, length) {
        if (byteOffset < 0 || array.byteLength < byteOffset) {
          throw new RangeError('"offset" is outside of buffer bounds');
        }
        if (array.byteLength < byteOffset + (length || 0)) {
          throw new RangeError('"length" is outside of buffer bounds');
        }
        let buf;
        if (byteOffset === void 0 && length === void 0) {
          buf = new Uint8Array(array);
        } else if (length === void 0) {
          buf = new Uint8Array(array, byteOffset);
        } else {
          buf = new Uint8Array(array, byteOffset, length);
        }
        Object.setPrototypeOf(buf, Buffer3.prototype);
        return buf;
      }
      function fromObject(obj) {
        if (Buffer3.isBuffer(obj)) {
          const len = checked(obj.length) | 0;
          const buf = createBuffer(len);
          if (buf.length === 0) {
            return buf;
          }
          obj.copy(buf, 0, 0, len);
          return buf;
        }
        if (obj.length !== void 0) {
          if (typeof obj.length !== "number" || numberIsNaN(obj.length)) {
            return createBuffer(0);
          }
          return fromArrayLike(obj);
        }
        if (obj.type === "Buffer" && Array.isArray(obj.data)) {
          return fromArrayLike(obj.data);
        }
      }
      function checked(length) {
        if (length >= K_MAX_LENGTH) {
          throw new RangeError("Attempt to allocate Buffer larger than maximum size: 0x" + K_MAX_LENGTH.toString(16) + " bytes");
        }
        return length | 0;
      }
      function SlowBuffer(length) {
        if (+length != length) {
          length = 0;
        }
        return Buffer3.alloc(+length);
      }
      Buffer3.isBuffer = function isBuffer(b) {
        return b != null && b._isBuffer === true && b !== Buffer3.prototype;
      };
      Buffer3.compare = function compare(a, b) {
        if (isInstance(a, Uint8Array)) a = Buffer3.from(a, a.offset, a.byteLength);
        if (isInstance(b, Uint8Array)) b = Buffer3.from(b, b.offset, b.byteLength);
        if (!Buffer3.isBuffer(a) || !Buffer3.isBuffer(b)) {
          throw new TypeError(
            'The "buf1", "buf2" arguments must be one of type Buffer or Uint8Array'
          );
        }
        if (a === b) return 0;
        let x = a.length;
        let y = b.length;
        for (let i = 0, len = Math.min(x, y); i < len; ++i) {
          if (a[i] !== b[i]) {
            x = a[i];
            y = b[i];
            break;
          }
        }
        if (x < y) return -1;
        if (y < x) return 1;
        return 0;
      };
      Buffer3.isEncoding = function isEncoding(encoding) {
        switch (String(encoding).toLowerCase()) {
          case "hex":
          case "utf8":
          case "utf-8":
          case "ascii":
          case "latin1":
          case "binary":
          case "base64":
          case "ucs2":
          case "ucs-2":
          case "utf16le":
          case "utf-16le":
            return true;
          default:
            return false;
        }
      };
      Buffer3.concat = function concat(list, length) {
        if (!Array.isArray(list)) {
          throw new TypeError('"list" argument must be an Array of Buffers');
        }
        if (list.length === 0) {
          return Buffer3.alloc(0);
        }
        let i;
        if (length === void 0) {
          length = 0;
          for (i = 0; i < list.length; ++i) {
            length += list[i].length;
          }
        }
        const buffer = Buffer3.allocUnsafe(length);
        let pos = 0;
        for (i = 0; i < list.length; ++i) {
          let buf = list[i];
          if (isInstance(buf, Uint8Array)) {
            if (pos + buf.length > buffer.length) {
              if (!Buffer3.isBuffer(buf)) buf = Buffer3.from(buf);
              buf.copy(buffer, pos);
            } else {
              Uint8Array.prototype.set.call(
                buffer,
                buf,
                pos
              );
            }
          } else if (!Buffer3.isBuffer(buf)) {
            throw new TypeError('"list" argument must be an Array of Buffers');
          } else {
            buf.copy(buffer, pos);
          }
          pos += buf.length;
        }
        return buffer;
      };
      function byteLength(string, encoding) {
        if (Buffer3.isBuffer(string)) {
          return string.length;
        }
        if (ArrayBuffer.isView(string) || isInstance(string, ArrayBuffer)) {
          return string.byteLength;
        }
        if (typeof string !== "string") {
          throw new TypeError(
            'The "string" argument must be one of type string, Buffer, or ArrayBuffer. Received type ' + typeof string
          );
        }
        const len = string.length;
        const mustMatch = arguments.length > 2 && arguments[2] === true;
        if (!mustMatch && len === 0) return 0;
        let loweredCase = false;
        for (; ; ) {
          switch (encoding) {
            case "ascii":
            case "latin1":
            case "binary":
              return len;
            case "utf8":
            case "utf-8":
              return utf8ToBytes(string).length;
            case "ucs2":
            case "ucs-2":
            case "utf16le":
            case "utf-16le":
              return len * 2;
            case "hex":
              return len >>> 1;
            case "base64":
              return base64ToBytes(string).length;
            default:
              if (loweredCase) {
                return mustMatch ? -1 : utf8ToBytes(string).length;
              }
              encoding = ("" + encoding).toLowerCase();
              loweredCase = true;
          }
        }
      }
      Buffer3.byteLength = byteLength;
      function slowToString(encoding, start, end) {
        let loweredCase = false;
        if (start === void 0 || start < 0) {
          start = 0;
        }
        if (start > this.length) {
          return "";
        }
        if (end === void 0 || end > this.length) {
          end = this.length;
        }
        if (end <= 0) {
          return "";
        }
        end >>>= 0;
        start >>>= 0;
        if (end <= start) {
          return "";
        }
        if (!encoding) encoding = "utf8";
        while (true) {
          switch (encoding) {
            case "hex":
              return hexSlice(this, start, end);
            case "utf8":
            case "utf-8":
              return utf8Slice(this, start, end);
            case "ascii":
              return asciiSlice(this, start, end);
            case "latin1":
            case "binary":
              return latin1Slice(this, start, end);
            case "base64":
              return base64Slice(this, start, end);
            case "ucs2":
            case "ucs-2":
            case "utf16le":
            case "utf-16le":
              return utf16leSlice(this, start, end);
            default:
              if (loweredCase) throw new TypeError("Unknown encoding: " + encoding);
              encoding = (encoding + "").toLowerCase();
              loweredCase = true;
          }
        }
      }
      Buffer3.prototype._isBuffer = true;
      function swap(b, n, m) {
        const i = b[n];
        b[n] = b[m];
        b[m] = i;
      }
      Buffer3.prototype.swap16 = function swap16() {
        const len = this.length;
        if (len % 2 !== 0) {
          throw new RangeError("Buffer size must be a multiple of 16-bits");
        }
        for (let i = 0; i < len; i += 2) {
          swap(this, i, i + 1);
        }
        return this;
      };
      Buffer3.prototype.swap32 = function swap32() {
        const len = this.length;
        if (len % 4 !== 0) {
          throw new RangeError("Buffer size must be a multiple of 32-bits");
        }
        for (let i = 0; i < len; i += 4) {
          swap(this, i, i + 3);
          swap(this, i + 1, i + 2);
        }
        return this;
      };
      Buffer3.prototype.swap64 = function swap64() {
        const len = this.length;
        if (len % 8 !== 0) {
          throw new RangeError("Buffer size must be a multiple of 64-bits");
        }
        for (let i = 0; i < len; i += 8) {
          swap(this, i, i + 7);
          swap(this, i + 1, i + 6);
          swap(this, i + 2, i + 5);
          swap(this, i + 3, i + 4);
        }
        return this;
      };
      Buffer3.prototype.toString = function toString() {
        const length = this.length;
        if (length === 0) return "";
        if (arguments.length === 0) return utf8Slice(this, 0, length);
        return slowToString.apply(this, arguments);
      };
      Buffer3.prototype.toLocaleString = Buffer3.prototype.toString;
      Buffer3.prototype.equals = function equals(b) {
        if (!Buffer3.isBuffer(b)) throw new TypeError("Argument must be a Buffer");
        if (this === b) return true;
        return Buffer3.compare(this, b) === 0;
      };
      Buffer3.prototype.inspect = function inspect() {
        let str = "";
        const max = exports.INSPECT_MAX_BYTES;
        str = this.toString("hex", 0, max).replace(/(.{2})/g, "$1 ").trim();
        if (this.length > max) str += " ... ";
        return "<Buffer " + str + ">";
      };
      if (customInspectSymbol) {
        Buffer3.prototype[customInspectSymbol] = Buffer3.prototype.inspect;
      }
      Buffer3.prototype.compare = function compare(target, start, end, thisStart, thisEnd) {
        if (isInstance(target, Uint8Array)) {
          target = Buffer3.from(target, target.offset, target.byteLength);
        }
        if (!Buffer3.isBuffer(target)) {
          throw new TypeError(
            'The "target" argument must be one of type Buffer or Uint8Array. Received type ' + typeof target
          );
        }
        if (start === void 0) {
          start = 0;
        }
        if (end === void 0) {
          end = target ? target.length : 0;
        }
        if (thisStart === void 0) {
          thisStart = 0;
        }
        if (thisEnd === void 0) {
          thisEnd = this.length;
        }
        if (start < 0 || end > target.length || thisStart < 0 || thisEnd > this.length) {
          throw new RangeError("out of range index");
        }
        if (thisStart >= thisEnd && start >= end) {
          return 0;
        }
        if (thisStart >= thisEnd) {
          return -1;
        }
        if (start >= end) {
          return 1;
        }
        start >>>= 0;
        end >>>= 0;
        thisStart >>>= 0;
        thisEnd >>>= 0;
        if (this === target) return 0;
        let x = thisEnd - thisStart;
        let y = end - start;
        const len = Math.min(x, y);
        const thisCopy = this.slice(thisStart, thisEnd);
        const targetCopy = target.slice(start, end);
        for (let i = 0; i < len; ++i) {
          if (thisCopy[i] !== targetCopy[i]) {
            x = thisCopy[i];
            y = targetCopy[i];
            break;
          }
        }
        if (x < y) return -1;
        if (y < x) return 1;
        return 0;
      };
      function bidirectionalIndexOf(buffer, val, byteOffset, encoding, dir) {
        if (buffer.length === 0) return -1;
        if (typeof byteOffset === "string") {
          encoding = byteOffset;
          byteOffset = 0;
        } else if (byteOffset > 2147483647) {
          byteOffset = 2147483647;
        } else if (byteOffset < -2147483648) {
          byteOffset = -2147483648;
        }
        byteOffset = +byteOffset;
        if (numberIsNaN(byteOffset)) {
          byteOffset = dir ? 0 : buffer.length - 1;
        }
        if (byteOffset < 0) byteOffset = buffer.length + byteOffset;
        if (byteOffset >= buffer.length) {
          if (dir) return -1;
          else byteOffset = buffer.length - 1;
        } else if (byteOffset < 0) {
          if (dir) byteOffset = 0;
          else return -1;
        }
        if (typeof val === "string") {
          val = Buffer3.from(val, encoding);
        }
        if (Buffer3.isBuffer(val)) {
          if (val.length === 0) {
            return -1;
          }
          return arrayIndexOf(buffer, val, byteOffset, encoding, dir);
        } else if (typeof val === "number") {
          val = val & 255;
          if (typeof Uint8Array.prototype.indexOf === "function") {
            if (dir) {
              return Uint8Array.prototype.indexOf.call(buffer, val, byteOffset);
            } else {
              return Uint8Array.prototype.lastIndexOf.call(buffer, val, byteOffset);
            }
          }
          return arrayIndexOf(buffer, [val], byteOffset, encoding, dir);
        }
        throw new TypeError("val must be string, number or Buffer");
      }
      function arrayIndexOf(arr, val, byteOffset, encoding, dir) {
        let indexSize = 1;
        let arrLength = arr.length;
        let valLength = val.length;
        if (encoding !== void 0) {
          encoding = String(encoding).toLowerCase();
          if (encoding === "ucs2" || encoding === "ucs-2" || encoding === "utf16le" || encoding === "utf-16le") {
            if (arr.length < 2 || val.length < 2) {
              return -1;
            }
            indexSize = 2;
            arrLength /= 2;
            valLength /= 2;
            byteOffset /= 2;
          }
        }
        function read(buf, i2) {
          if (indexSize === 1) {
            return buf[i2];
          } else {
            return buf.readUInt16BE(i2 * indexSize);
          }
        }
        let i;
        if (dir) {
          let foundIndex = -1;
          for (i = byteOffset; i < arrLength; i++) {
            if (read(arr, i) === read(val, foundIndex === -1 ? 0 : i - foundIndex)) {
              if (foundIndex === -1) foundIndex = i;
              if (i - foundIndex + 1 === valLength) return foundIndex * indexSize;
            } else {
              if (foundIndex !== -1) i -= i - foundIndex;
              foundIndex = -1;
            }
          }
        } else {
          if (byteOffset + valLength > arrLength) byteOffset = arrLength - valLength;
          for (i = byteOffset; i >= 0; i--) {
            let found = true;
            for (let j = 0; j < valLength; j++) {
              if (read(arr, i + j) !== read(val, j)) {
                found = false;
                break;
              }
            }
            if (found) return i;
          }
        }
        return -1;
      }
      Buffer3.prototype.includes = function includes(val, byteOffset, encoding) {
        return this.indexOf(val, byteOffset, encoding) !== -1;
      };
      Buffer3.prototype.indexOf = function indexOf(val, byteOffset, encoding) {
        return bidirectionalIndexOf(this, val, byteOffset, encoding, true);
      };
      Buffer3.prototype.lastIndexOf = function lastIndexOf(val, byteOffset, encoding) {
        return bidirectionalIndexOf(this, val, byteOffset, encoding, false);
      };
      function hexWrite(buf, string, offset, length) {
        offset = Number(offset) || 0;
        const remaining = buf.length - offset;
        if (!length) {
          length = remaining;
        } else {
          length = Number(length);
          if (length > remaining) {
            length = remaining;
          }
        }
        const strLen = string.length;
        if (length > strLen / 2) {
          length = strLen / 2;
        }
        let i;
        for (i = 0; i < length; ++i) {
          const parsed = parseInt(string.substr(i * 2, 2), 16);
          if (numberIsNaN(parsed)) return i;
          buf[offset + i] = parsed;
        }
        return i;
      }
      function utf8Write(buf, string, offset, length) {
        return blitBuffer(utf8ToBytes(string, buf.length - offset), buf, offset, length);
      }
      function asciiWrite(buf, string, offset, length) {
        return blitBuffer(asciiToBytes(string), buf, offset, length);
      }
      function base64Write(buf, string, offset, length) {
        return blitBuffer(base64ToBytes(string), buf, offset, length);
      }
      function ucs2Write(buf, string, offset, length) {
        return blitBuffer(utf16leToBytes(string, buf.length - offset), buf, offset, length);
      }
      Buffer3.prototype.write = function write(string, offset, length, encoding) {
        if (offset === void 0) {
          encoding = "utf8";
          length = this.length;
          offset = 0;
        } else if (length === void 0 && typeof offset === "string") {
          encoding = offset;
          length = this.length;
          offset = 0;
        } else if (isFinite(offset)) {
          offset = offset >>> 0;
          if (isFinite(length)) {
            length = length >>> 0;
            if (encoding === void 0) encoding = "utf8";
          } else {
            encoding = length;
            length = void 0;
          }
        } else {
          throw new Error(
            "Buffer.write(string, encoding, offset[, length]) is no longer supported"
          );
        }
        const remaining = this.length - offset;
        if (length === void 0 || length > remaining) length = remaining;
        if (string.length > 0 && (length < 0 || offset < 0) || offset > this.length) {
          throw new RangeError("Attempt to write outside buffer bounds");
        }
        if (!encoding) encoding = "utf8";
        let loweredCase = false;
        for (; ; ) {
          switch (encoding) {
            case "hex":
              return hexWrite(this, string, offset, length);
            case "utf8":
            case "utf-8":
              return utf8Write(this, string, offset, length);
            case "ascii":
            case "latin1":
            case "binary":
              return asciiWrite(this, string, offset, length);
            case "base64":
              return base64Write(this, string, offset, length);
            case "ucs2":
            case "ucs-2":
            case "utf16le":
            case "utf-16le":
              return ucs2Write(this, string, offset, length);
            default:
              if (loweredCase) throw new TypeError("Unknown encoding: " + encoding);
              encoding = ("" + encoding).toLowerCase();
              loweredCase = true;
          }
        }
      };
      Buffer3.prototype.toJSON = function toJSON() {
        return {
          type: "Buffer",
          data: Array.prototype.slice.call(this._arr || this, 0)
        };
      };
      function base64Slice(buf, start, end) {
        if (start === 0 && end === buf.length) {
          return base64.fromByteArray(buf);
        } else {
          return base64.fromByteArray(buf.slice(start, end));
        }
      }
      function utf8Slice(buf, start, end) {
        end = Math.min(buf.length, end);
        const res = [];
        let i = start;
        while (i < end) {
          const firstByte = buf[i];
          let codePoint = null;
          let bytesPerSequence = firstByte > 239 ? 4 : firstByte > 223 ? 3 : firstByte > 191 ? 2 : 1;
          if (i + bytesPerSequence <= end) {
            let secondByte, thirdByte, fourthByte, tempCodePoint;
            switch (bytesPerSequence) {
              case 1:
                if (firstByte < 128) {
                  codePoint = firstByte;
                }
                break;
              case 2:
                secondByte = buf[i + 1];
                if ((secondByte & 192) === 128) {
                  tempCodePoint = (firstByte & 31) << 6 | secondByte & 63;
                  if (tempCodePoint > 127) {
                    codePoint = tempCodePoint;
                  }
                }
                break;
              case 3:
                secondByte = buf[i + 1];
                thirdByte = buf[i + 2];
                if ((secondByte & 192) === 128 && (thirdByte & 192) === 128) {
                  tempCodePoint = (firstByte & 15) << 12 | (secondByte & 63) << 6 | thirdByte & 63;
                  if (tempCodePoint > 2047 && (tempCodePoint < 55296 || tempCodePoint > 57343)) {
                    codePoint = tempCodePoint;
                  }
                }
                break;
              case 4:
                secondByte = buf[i + 1];
                thirdByte = buf[i + 2];
                fourthByte = buf[i + 3];
                if ((secondByte & 192) === 128 && (thirdByte & 192) === 128 && (fourthByte & 192) === 128) {
                  tempCodePoint = (firstByte & 15) << 18 | (secondByte & 63) << 12 | (thirdByte & 63) << 6 | fourthByte & 63;
                  if (tempCodePoint > 65535 && tempCodePoint < 1114112) {
                    codePoint = tempCodePoint;
                  }
                }
            }
          }
          if (codePoint === null) {
            codePoint = 65533;
            bytesPerSequence = 1;
          } else if (codePoint > 65535) {
            codePoint -= 65536;
            res.push(codePoint >>> 10 & 1023 | 55296);
            codePoint = 56320 | codePoint & 1023;
          }
          res.push(codePoint);
          i += bytesPerSequence;
        }
        return decodeCodePointsArray(res);
      }
      var MAX_ARGUMENTS_LENGTH = 4096;
      function decodeCodePointsArray(codePoints) {
        const len = codePoints.length;
        if (len <= MAX_ARGUMENTS_LENGTH) {
          return String.fromCharCode.apply(String, codePoints);
        }
        let res = "";
        let i = 0;
        while (i < len) {
          res += String.fromCharCode.apply(
            String,
            codePoints.slice(i, i += MAX_ARGUMENTS_LENGTH)
          );
        }
        return res;
      }
      function asciiSlice(buf, start, end) {
        let ret = "";
        end = Math.min(buf.length, end);
        for (let i = start; i < end; ++i) {
          ret += String.fromCharCode(buf[i] & 127);
        }
        return ret;
      }
      function latin1Slice(buf, start, end) {
        let ret = "";
        end = Math.min(buf.length, end);
        for (let i = start; i < end; ++i) {
          ret += String.fromCharCode(buf[i]);
        }
        return ret;
      }
      function hexSlice(buf, start, end) {
        const len = buf.length;
        if (!start || start < 0) start = 0;
        if (!end || end < 0 || end > len) end = len;
        let out = "";
        for (let i = start; i < end; ++i) {
          out += hexSliceLookupTable[buf[i]];
        }
        return out;
      }
      function utf16leSlice(buf, start, end) {
        const bytes = buf.slice(start, end);
        let res = "";
        for (let i = 0; i < bytes.length - 1; i += 2) {
          res += String.fromCharCode(bytes[i] + bytes[i + 1] * 256);
        }
        return res;
      }
      Buffer3.prototype.slice = function slice(start, end) {
        const len = this.length;
        start = ~~start;
        end = end === void 0 ? len : ~~end;
        if (start < 0) {
          start += len;
          if (start < 0) start = 0;
        } else if (start > len) {
          start = len;
        }
        if (end < 0) {
          end += len;
          if (end < 0) end = 0;
        } else if (end > len) {
          end = len;
        }
        if (end < start) end = start;
        const newBuf = this.subarray(start, end);
        Object.setPrototypeOf(newBuf, Buffer3.prototype);
        return newBuf;
      };
      function checkOffset(offset, ext, length) {
        if (offset % 1 !== 0 || offset < 0) throw new RangeError("offset is not uint");
        if (offset + ext > length) throw new RangeError("Trying to access beyond buffer length");
      }
      Buffer3.prototype.readUintLE = Buffer3.prototype.readUIntLE = function readUIntLE(offset, byteLength2, noAssert) {
        offset = offset >>> 0;
        byteLength2 = byteLength2 >>> 0;
        if (!noAssert) checkOffset(offset, byteLength2, this.length);
        let val = this[offset];
        let mul = 1;
        let i = 0;
        while (++i < byteLength2 && (mul *= 256)) {
          val += this[offset + i] * mul;
        }
        return val;
      };
      Buffer3.prototype.readUintBE = Buffer3.prototype.readUIntBE = function readUIntBE(offset, byteLength2, noAssert) {
        offset = offset >>> 0;
        byteLength2 = byteLength2 >>> 0;
        if (!noAssert) {
          checkOffset(offset, byteLength2, this.length);
        }
        let val = this[offset + --byteLength2];
        let mul = 1;
        while (byteLength2 > 0 && (mul *= 256)) {
          val += this[offset + --byteLength2] * mul;
        }
        return val;
      };
      Buffer3.prototype.readUint8 = Buffer3.prototype.readUInt8 = function readUInt8(offset, noAssert) {
        offset = offset >>> 0;
        if (!noAssert) checkOffset(offset, 1, this.length);
        return this[offset];
      };
      Buffer3.prototype.readUint16LE = Buffer3.prototype.readUInt16LE = function readUInt16LE(offset, noAssert) {
        offset = offset >>> 0;
        if (!noAssert) checkOffset(offset, 2, this.length);
        return this[offset] | this[offset + 1] << 8;
      };
      Buffer3.prototype.readUint16BE = Buffer3.prototype.readUInt16BE = function readUInt16BE(offset, noAssert) {
        offset = offset >>> 0;
        if (!noAssert) checkOffset(offset, 2, this.length);
        return this[offset] << 8 | this[offset + 1];
      };
      Buffer3.prototype.readUint32LE = Buffer3.prototype.readUInt32LE = function readUInt32LE(offset, noAssert) {
        offset = offset >>> 0;
        if (!noAssert) checkOffset(offset, 4, this.length);
        return (this[offset] | this[offset + 1] << 8 | this[offset + 2] << 16) + this[offset + 3] * 16777216;
      };
      Buffer3.prototype.readUint32BE = Buffer3.prototype.readUInt32BE = function readUInt32BE(offset, noAssert) {
        offset = offset >>> 0;
        if (!noAssert) checkOffset(offset, 4, this.length);
        return this[offset] * 16777216 + (this[offset + 1] << 16 | this[offset + 2] << 8 | this[offset + 3]);
      };
      Buffer3.prototype.readBigUInt64LE = defineBigIntMethod(function readBigUInt64LE(offset) {
        offset = offset >>> 0;
        validateNumber(offset, "offset");
        const first = this[offset];
        const last = this[offset + 7];
        if (first === void 0 || last === void 0) {
          boundsError(offset, this.length - 8);
        }
        const lo = first + this[++offset] * 2 ** 8 + this[++offset] * 2 ** 16 + this[++offset] * 2 ** 24;
        const hi = this[++offset] + this[++offset] * 2 ** 8 + this[++offset] * 2 ** 16 + last * 2 ** 24;
        return BigInt(lo) + (BigInt(hi) << BigInt(32));
      });
      Buffer3.prototype.readBigUInt64BE = defineBigIntMethod(function readBigUInt64BE(offset) {
        offset = offset >>> 0;
        validateNumber(offset, "offset");
        const first = this[offset];
        const last = this[offset + 7];
        if (first === void 0 || last === void 0) {
          boundsError(offset, this.length - 8);
        }
        const hi = first * 2 ** 24 + this[++offset] * 2 ** 16 + this[++offset] * 2 ** 8 + this[++offset];
        const lo = this[++offset] * 2 ** 24 + this[++offset] * 2 ** 16 + this[++offset] * 2 ** 8 + last;
        return (BigInt(hi) << BigInt(32)) + BigInt(lo);
      });
      Buffer3.prototype.readIntLE = function readIntLE(offset, byteLength2, noAssert) {
        offset = offset >>> 0;
        byteLength2 = byteLength2 >>> 0;
        if (!noAssert) checkOffset(offset, byteLength2, this.length);
        let val = this[offset];
        let mul = 1;
        let i = 0;
        while (++i < byteLength2 && (mul *= 256)) {
          val += this[offset + i] * mul;
        }
        mul *= 128;
        if (val >= mul) val -= Math.pow(2, 8 * byteLength2);
        return val;
      };
      Buffer3.prototype.readIntBE = function readIntBE(offset, byteLength2, noAssert) {
        offset = offset >>> 0;
        byteLength2 = byteLength2 >>> 0;
        if (!noAssert) checkOffset(offset, byteLength2, this.length);
        let i = byteLength2;
        let mul = 1;
        let val = this[offset + --i];
        while (i > 0 && (mul *= 256)) {
          val += this[offset + --i] * mul;
        }
        mul *= 128;
        if (val >= mul) val -= Math.pow(2, 8 * byteLength2);
        return val;
      };
      Buffer3.prototype.readInt8 = function readInt8(offset, noAssert) {
        offset = offset >>> 0;
        if (!noAssert) checkOffset(offset, 1, this.length);
        if (!(this[offset] & 128)) return this[offset];
        return (255 - this[offset] + 1) * -1;
      };
      Buffer3.prototype.readInt16LE = function readInt16LE(offset, noAssert) {
        offset = offset >>> 0;
        if (!noAssert) checkOffset(offset, 2, this.length);
        const val = this[offset] | this[offset + 1] << 8;
        return val & 32768 ? val | 4294901760 : val;
      };
      Buffer3.prototype.readInt16BE = function readInt16BE(offset, noAssert) {
        offset = offset >>> 0;
        if (!noAssert) checkOffset(offset, 2, this.length);
        const val = this[offset + 1] | this[offset] << 8;
        return val & 32768 ? val | 4294901760 : val;
      };
      Buffer3.prototype.readInt32LE = function readInt32LE(offset, noAssert) {
        offset = offset >>> 0;
        if (!noAssert) checkOffset(offset, 4, this.length);
        return this[offset] | this[offset + 1] << 8 | this[offset + 2] << 16 | this[offset + 3] << 24;
      };
      Buffer3.prototype.readInt32BE = function readInt32BE(offset, noAssert) {
        offset = offset >>> 0;
        if (!noAssert) checkOffset(offset, 4, this.length);
        return this[offset] << 24 | this[offset + 1] << 16 | this[offset + 2] << 8 | this[offset + 3];
      };
      Buffer3.prototype.readBigInt64LE = defineBigIntMethod(function readBigInt64LE(offset) {
        offset = offset >>> 0;
        validateNumber(offset, "offset");
        const first = this[offset];
        const last = this[offset + 7];
        if (first === void 0 || last === void 0) {
          boundsError(offset, this.length - 8);
        }
        const val = this[offset + 4] + this[offset + 5] * 2 ** 8 + this[offset + 6] * 2 ** 16 + (last << 24);
        return (BigInt(val) << BigInt(32)) + BigInt(first + this[++offset] * 2 ** 8 + this[++offset] * 2 ** 16 + this[++offset] * 2 ** 24);
      });
      Buffer3.prototype.readBigInt64BE = defineBigIntMethod(function readBigInt64BE(offset) {
        offset = offset >>> 0;
        validateNumber(offset, "offset");
        const first = this[offset];
        const last = this[offset + 7];
        if (first === void 0 || last === void 0) {
          boundsError(offset, this.length - 8);
        }
        const val = (first << 24) + // Overflow
        this[++offset] * 2 ** 16 + this[++offset] * 2 ** 8 + this[++offset];
        return (BigInt(val) << BigInt(32)) + BigInt(this[++offset] * 2 ** 24 + this[++offset] * 2 ** 16 + this[++offset] * 2 ** 8 + last);
      });
      Buffer3.prototype.readFloatLE = function readFloatLE(offset, noAssert) {
        offset = offset >>> 0;
        if (!noAssert) checkOffset(offset, 4, this.length);
        return ieee754.read(this, offset, true, 23, 4);
      };
      Buffer3.prototype.readFloatBE = function readFloatBE(offset, noAssert) {
        offset = offset >>> 0;
        if (!noAssert) checkOffset(offset, 4, this.length);
        return ieee754.read(this, offset, false, 23, 4);
      };
      Buffer3.prototype.readDoubleLE = function readDoubleLE(offset, noAssert) {
        offset = offset >>> 0;
        if (!noAssert) checkOffset(offset, 8, this.length);
        return ieee754.read(this, offset, true, 52, 8);
      };
      Buffer3.prototype.readDoubleBE = function readDoubleBE(offset, noAssert) {
        offset = offset >>> 0;
        if (!noAssert) checkOffset(offset, 8, this.length);
        return ieee754.read(this, offset, false, 52, 8);
      };
      function checkInt(buf, value, offset, ext, max, min) {
        if (!Buffer3.isBuffer(buf)) throw new TypeError('"buffer" argument must be a Buffer instance');
        if (value > max || value < min) throw new RangeError('"value" argument is out of bounds');
        if (offset + ext > buf.length) throw new RangeError("Index out of range");
      }
      Buffer3.prototype.writeUintLE = Buffer3.prototype.writeUIntLE = function writeUIntLE(value, offset, byteLength2, noAssert) {
        value = +value;
        offset = offset >>> 0;
        byteLength2 = byteLength2 >>> 0;
        if (!noAssert) {
          const maxBytes = Math.pow(2, 8 * byteLength2) - 1;
          checkInt(this, value, offset, byteLength2, maxBytes, 0);
        }
        let mul = 1;
        let i = 0;
        this[offset] = value & 255;
        while (++i < byteLength2 && (mul *= 256)) {
          this[offset + i] = value / mul & 255;
        }
        return offset + byteLength2;
      };
      Buffer3.prototype.writeUintBE = Buffer3.prototype.writeUIntBE = function writeUIntBE(value, offset, byteLength2, noAssert) {
        value = +value;
        offset = offset >>> 0;
        byteLength2 = byteLength2 >>> 0;
        if (!noAssert) {
          const maxBytes = Math.pow(2, 8 * byteLength2) - 1;
          checkInt(this, value, offset, byteLength2, maxBytes, 0);
        }
        let i = byteLength2 - 1;
        let mul = 1;
        this[offset + i] = value & 255;
        while (--i >= 0 && (mul *= 256)) {
          this[offset + i] = value / mul & 255;
        }
        return offset + byteLength2;
      };
      Buffer3.prototype.writeUint8 = Buffer3.prototype.writeUInt8 = function writeUInt8(value, offset, noAssert) {
        value = +value;
        offset = offset >>> 0;
        if (!noAssert) checkInt(this, value, offset, 1, 255, 0);
        this[offset] = value & 255;
        return offset + 1;
      };
      Buffer3.prototype.writeUint16LE = Buffer3.prototype.writeUInt16LE = function writeUInt16LE(value, offset, noAssert) {
        value = +value;
        offset = offset >>> 0;
        if (!noAssert) checkInt(this, value, offset, 2, 65535, 0);
        this[offset] = value & 255;
        this[offset + 1] = value >>> 8;
        return offset + 2;
      };
      Buffer3.prototype.writeUint16BE = Buffer3.prototype.writeUInt16BE = function writeUInt16BE(value, offset, noAssert) {
        value = +value;
        offset = offset >>> 0;
        if (!noAssert) checkInt(this, value, offset, 2, 65535, 0);
        this[offset] = value >>> 8;
        this[offset + 1] = value & 255;
        return offset + 2;
      };
      Buffer3.prototype.writeUint32LE = Buffer3.prototype.writeUInt32LE = function writeUInt32LE(value, offset, noAssert) {
        value = +value;
        offset = offset >>> 0;
        if (!noAssert) checkInt(this, value, offset, 4, 4294967295, 0);
        this[offset + 3] = value >>> 24;
        this[offset + 2] = value >>> 16;
        this[offset + 1] = value >>> 8;
        this[offset] = value & 255;
        return offset + 4;
      };
      Buffer3.prototype.writeUint32BE = Buffer3.prototype.writeUInt32BE = function writeUInt32BE(value, offset, noAssert) {
        value = +value;
        offset = offset >>> 0;
        if (!noAssert) checkInt(this, value, offset, 4, 4294967295, 0);
        this[offset] = value >>> 24;
        this[offset + 1] = value >>> 16;
        this[offset + 2] = value >>> 8;
        this[offset + 3] = value & 255;
        return offset + 4;
      };
      function wrtBigUInt64LE(buf, value, offset, min, max) {
        checkIntBI(value, min, max, buf, offset, 7);
        let lo = Number(value & BigInt(4294967295));
        buf[offset++] = lo;
        lo = lo >> 8;
        buf[offset++] = lo;
        lo = lo >> 8;
        buf[offset++] = lo;
        lo = lo >> 8;
        buf[offset++] = lo;
        let hi = Number(value >> BigInt(32) & BigInt(4294967295));
        buf[offset++] = hi;
        hi = hi >> 8;
        buf[offset++] = hi;
        hi = hi >> 8;
        buf[offset++] = hi;
        hi = hi >> 8;
        buf[offset++] = hi;
        return offset;
      }
      function wrtBigUInt64BE(buf, value, offset, min, max) {
        checkIntBI(value, min, max, buf, offset, 7);
        let lo = Number(value & BigInt(4294967295));
        buf[offset + 7] = lo;
        lo = lo >> 8;
        buf[offset + 6] = lo;
        lo = lo >> 8;
        buf[offset + 5] = lo;
        lo = lo >> 8;
        buf[offset + 4] = lo;
        let hi = Number(value >> BigInt(32) & BigInt(4294967295));
        buf[offset + 3] = hi;
        hi = hi >> 8;
        buf[offset + 2] = hi;
        hi = hi >> 8;
        buf[offset + 1] = hi;
        hi = hi >> 8;
        buf[offset] = hi;
        return offset + 8;
      }
      Buffer3.prototype.writeBigUInt64LE = defineBigIntMethod(function writeBigUInt64LE(value, offset = 0) {
        return wrtBigUInt64LE(this, value, offset, BigInt(0), BigInt("0xffffffffffffffff"));
      });
      Buffer3.prototype.writeBigUInt64BE = defineBigIntMethod(function writeBigUInt64BE(value, offset = 0) {
        return wrtBigUInt64BE(this, value, offset, BigInt(0), BigInt("0xffffffffffffffff"));
      });
      Buffer3.prototype.writeIntLE = function writeIntLE(value, offset, byteLength2, noAssert) {
        value = +value;
        offset = offset >>> 0;
        if (!noAssert) {
          const limit = Math.pow(2, 8 * byteLength2 - 1);
          checkInt(this, value, offset, byteLength2, limit - 1, -limit);
        }
        let i = 0;
        let mul = 1;
        let sub = 0;
        this[offset] = value & 255;
        while (++i < byteLength2 && (mul *= 256)) {
          if (value < 0 && sub === 0 && this[offset + i - 1] !== 0) {
            sub = 1;
          }
          this[offset + i] = (value / mul >> 0) - sub & 255;
        }
        return offset + byteLength2;
      };
      Buffer3.prototype.writeIntBE = function writeIntBE(value, offset, byteLength2, noAssert) {
        value = +value;
        offset = offset >>> 0;
        if (!noAssert) {
          const limit = Math.pow(2, 8 * byteLength2 - 1);
          checkInt(this, value, offset, byteLength2, limit - 1, -limit);
        }
        let i = byteLength2 - 1;
        let mul = 1;
        let sub = 0;
        this[offset + i] = value & 255;
        while (--i >= 0 && (mul *= 256)) {
          if (value < 0 && sub === 0 && this[offset + i + 1] !== 0) {
            sub = 1;
          }
          this[offset + i] = (value / mul >> 0) - sub & 255;
        }
        return offset + byteLength2;
      };
      Buffer3.prototype.writeInt8 = function writeInt8(value, offset, noAssert) {
        value = +value;
        offset = offset >>> 0;
        if (!noAssert) checkInt(this, value, offset, 1, 127, -128);
        if (value < 0) value = 255 + value + 1;
        this[offset] = value & 255;
        return offset + 1;
      };
      Buffer3.prototype.writeInt16LE = function writeInt16LE(value, offset, noAssert) {
        value = +value;
        offset = offset >>> 0;
        if (!noAssert) checkInt(this, value, offset, 2, 32767, -32768);
        this[offset] = value & 255;
        this[offset + 1] = value >>> 8;
        return offset + 2;
      };
      Buffer3.prototype.writeInt16BE = function writeInt16BE(value, offset, noAssert) {
        value = +value;
        offset = offset >>> 0;
        if (!noAssert) checkInt(this, value, offset, 2, 32767, -32768);
        this[offset] = value >>> 8;
        this[offset + 1] = value & 255;
        return offset + 2;
      };
      Buffer3.prototype.writeInt32LE = function writeInt32LE(value, offset, noAssert) {
        value = +value;
        offset = offset >>> 0;
        if (!noAssert) checkInt(this, value, offset, 4, 2147483647, -2147483648);
        this[offset] = value & 255;
        this[offset + 1] = value >>> 8;
        this[offset + 2] = value >>> 16;
        this[offset + 3] = value >>> 24;
        return offset + 4;
      };
      Buffer3.prototype.writeInt32BE = function writeInt32BE(value, offset, noAssert) {
        value = +value;
        offset = offset >>> 0;
        if (!noAssert) checkInt(this, value, offset, 4, 2147483647, -2147483648);
        if (value < 0) value = 4294967295 + value + 1;
        this[offset] = value >>> 24;
        this[offset + 1] = value >>> 16;
        this[offset + 2] = value >>> 8;
        this[offset + 3] = value & 255;
        return offset + 4;
      };
      Buffer3.prototype.writeBigInt64LE = defineBigIntMethod(function writeBigInt64LE(value, offset = 0) {
        return wrtBigUInt64LE(this, value, offset, -BigInt("0x8000000000000000"), BigInt("0x7fffffffffffffff"));
      });
      Buffer3.prototype.writeBigInt64BE = defineBigIntMethod(function writeBigInt64BE(value, offset = 0) {
        return wrtBigUInt64BE(this, value, offset, -BigInt("0x8000000000000000"), BigInt("0x7fffffffffffffff"));
      });
      function checkIEEE754(buf, value, offset, ext, max, min) {
        if (offset + ext > buf.length) throw new RangeError("Index out of range");
        if (offset < 0) throw new RangeError("Index out of range");
      }
      function writeFloat(buf, value, offset, littleEndian, noAssert) {
        value = +value;
        offset = offset >>> 0;
        if (!noAssert) {
          checkIEEE754(buf, value, offset, 4, 34028234663852886e22, -34028234663852886e22);
        }
        ieee754.write(buf, value, offset, littleEndian, 23, 4);
        return offset + 4;
      }
      Buffer3.prototype.writeFloatLE = function writeFloatLE(value, offset, noAssert) {
        return writeFloat(this, value, offset, true, noAssert);
      };
      Buffer3.prototype.writeFloatBE = function writeFloatBE(value, offset, noAssert) {
        return writeFloat(this, value, offset, false, noAssert);
      };
      function writeDouble(buf, value, offset, littleEndian, noAssert) {
        value = +value;
        offset = offset >>> 0;
        if (!noAssert) {
          checkIEEE754(buf, value, offset, 8, 17976931348623157e292, -17976931348623157e292);
        }
        ieee754.write(buf, value, offset, littleEndian, 52, 8);
        return offset + 8;
      }
      Buffer3.prototype.writeDoubleLE = function writeDoubleLE(value, offset, noAssert) {
        return writeDouble(this, value, offset, true, noAssert);
      };
      Buffer3.prototype.writeDoubleBE = function writeDoubleBE(value, offset, noAssert) {
        return writeDouble(this, value, offset, false, noAssert);
      };
      Buffer3.prototype.copy = function copy(target, targetStart, start, end) {
        if (!Buffer3.isBuffer(target)) throw new TypeError("argument should be a Buffer");
        if (!start) start = 0;
        if (!end && end !== 0) end = this.length;
        if (targetStart >= target.length) targetStart = target.length;
        if (!targetStart) targetStart = 0;
        if (end > 0 && end < start) end = start;
        if (end === start) return 0;
        if (target.length === 0 || this.length === 0) return 0;
        if (targetStart < 0) {
          throw new RangeError("targetStart out of bounds");
        }
        if (start < 0 || start >= this.length) throw new RangeError("Index out of range");
        if (end < 0) throw new RangeError("sourceEnd out of bounds");
        if (end > this.length) end = this.length;
        if (target.length - targetStart < end - start) {
          end = target.length - targetStart + start;
        }
        const len = end - start;
        if (this === target && typeof Uint8Array.prototype.copyWithin === "function") {
          this.copyWithin(targetStart, start, end);
        } else {
          Uint8Array.prototype.set.call(
            target,
            this.subarray(start, end),
            targetStart
          );
        }
        return len;
      };
      Buffer3.prototype.fill = function fill(val, start, end, encoding) {
        if (typeof val === "string") {
          if (typeof start === "string") {
            encoding = start;
            start = 0;
            end = this.length;
          } else if (typeof end === "string") {
            encoding = end;
            end = this.length;
          }
          if (encoding !== void 0 && typeof encoding !== "string") {
            throw new TypeError("encoding must be a string");
          }
          if (typeof encoding === "string" && !Buffer3.isEncoding(encoding)) {
            throw new TypeError("Unknown encoding: " + encoding);
          }
          if (val.length === 1) {
            const code = val.charCodeAt(0);
            if (encoding === "utf8" && code < 128 || encoding === "latin1") {
              val = code;
            }
          }
        } else if (typeof val === "number") {
          val = val & 255;
        } else if (typeof val === "boolean") {
          val = Number(val);
        }
        if (start < 0 || this.length < start || this.length < end) {
          throw new RangeError("Out of range index");
        }
        if (end <= start) {
          return this;
        }
        start = start >>> 0;
        end = end === void 0 ? this.length : end >>> 0;
        if (!val) val = 0;
        let i;
        if (typeof val === "number") {
          for (i = start; i < end; ++i) {
            this[i] = val;
          }
        } else {
          const bytes = Buffer3.isBuffer(val) ? val : Buffer3.from(val, encoding);
          const len = bytes.length;
          if (len === 0) {
            throw new TypeError('The value "' + val + '" is invalid for argument "value"');
          }
          for (i = 0; i < end - start; ++i) {
            this[i + start] = bytes[i % len];
          }
        }
        return this;
      };
      var errors = {};
      function E(sym, getMessage, Base) {
        errors[sym] = class NodeError extends Base {
          constructor() {
            super();
            Object.defineProperty(this, "message", {
              value: getMessage.apply(this, arguments),
              writable: true,
              configurable: true
            });
            this.name = `${this.name} [${sym}]`;
            this.stack;
            delete this.name;
          }
          get code() {
            return sym;
          }
          set code(value) {
            Object.defineProperty(this, "code", {
              configurable: true,
              enumerable: true,
              value,
              writable: true
            });
          }
          toString() {
            return `${this.name} [${sym}]: ${this.message}`;
          }
        };
      }
      E(
        "ERR_BUFFER_OUT_OF_BOUNDS",
        function(name) {
          if (name) {
            return `${name} is outside of buffer bounds`;
          }
          return "Attempt to access memory outside buffer bounds";
        },
        RangeError
      );
      E(
        "ERR_INVALID_ARG_TYPE",
        function(name, actual) {
          return `The "${name}" argument must be of type number. Received type ${typeof actual}`;
        },
        TypeError
      );
      E(
        "ERR_OUT_OF_RANGE",
        function(str, range, input) {
          let msg = `The value of "${str}" is out of range.`;
          let received = input;
          if (Number.isInteger(input) && Math.abs(input) > 2 ** 32) {
            received = addNumericalSeparator(String(input));
          } else if (typeof input === "bigint") {
            received = String(input);
            if (input > BigInt(2) ** BigInt(32) || input < -(BigInt(2) ** BigInt(32))) {
              received = addNumericalSeparator(received);
            }
            received += "n";
          }
          msg += ` It must be ${range}. Received ${received}`;
          return msg;
        },
        RangeError
      );
      function addNumericalSeparator(val) {
        let res = "";
        let i = val.length;
        const start = val[0] === "-" ? 1 : 0;
        for (; i >= start + 4; i -= 3) {
          res = `_${val.slice(i - 3, i)}${res}`;
        }
        return `${val.slice(0, i)}${res}`;
      }
      function checkBounds(buf, offset, byteLength2) {
        validateNumber(offset, "offset");
        if (buf[offset] === void 0 || buf[offset + byteLength2] === void 0) {
          boundsError(offset, buf.length - (byteLength2 + 1));
        }
      }
      function checkIntBI(value, min, max, buf, offset, byteLength2) {
        if (value > max || value < min) {
          const n = typeof min === "bigint" ? "n" : "";
          let range;
          if (byteLength2 > 3) {
            if (min === 0 || min === BigInt(0)) {
              range = `>= 0${n} and < 2${n} ** ${(byteLength2 + 1) * 8}${n}`;
            } else {
              range = `>= -(2${n} ** ${(byteLength2 + 1) * 8 - 1}${n}) and < 2 ** ${(byteLength2 + 1) * 8 - 1}${n}`;
            }
          } else {
            range = `>= ${min}${n} and <= ${max}${n}`;
          }
          throw new errors.ERR_OUT_OF_RANGE("value", range, value);
        }
        checkBounds(buf, offset, byteLength2);
      }
      function validateNumber(value, name) {
        if (typeof value !== "number") {
          throw new errors.ERR_INVALID_ARG_TYPE(name, "number", value);
        }
      }
      function boundsError(value, length, type) {
        if (Math.floor(value) !== value) {
          validateNumber(value, type);
          throw new errors.ERR_OUT_OF_RANGE(type || "offset", "an integer", value);
        }
        if (length < 0) {
          throw new errors.ERR_BUFFER_OUT_OF_BOUNDS();
        }
        throw new errors.ERR_OUT_OF_RANGE(
          type || "offset",
          `>= ${type ? 1 : 0} and <= ${length}`,
          value
        );
      }
      var INVALID_BASE64_RE = /[^+/0-9A-Za-z-_]/g;
      function base64clean(str) {
        str = str.split("=")[0];
        str = str.trim().replace(INVALID_BASE64_RE, "");
        if (str.length < 2) return "";
        while (str.length % 4 !== 0) {
          str = str + "=";
        }
        return str;
      }
      function utf8ToBytes(string, units) {
        units = units || Infinity;
        let codePoint;
        const length = string.length;
        let leadSurrogate = null;
        const bytes = [];
        for (let i = 0; i < length; ++i) {
          codePoint = string.charCodeAt(i);
          if (codePoint > 55295 && codePoint < 57344) {
            if (!leadSurrogate) {
              if (codePoint > 56319) {
                if ((units -= 3) > -1) bytes.push(239, 191, 189);
                continue;
              } else if (i + 1 === length) {
                if ((units -= 3) > -1) bytes.push(239, 191, 189);
                continue;
              }
              leadSurrogate = codePoint;
              continue;
            }
            if (codePoint < 56320) {
              if ((units -= 3) > -1) bytes.push(239, 191, 189);
              leadSurrogate = codePoint;
              continue;
            }
            codePoint = (leadSurrogate - 55296 << 10 | codePoint - 56320) + 65536;
          } else if (leadSurrogate) {
            if ((units -= 3) > -1) bytes.push(239, 191, 189);
          }
          leadSurrogate = null;
          if (codePoint < 128) {
            if ((units -= 1) < 0) break;
            bytes.push(codePoint);
          } else if (codePoint < 2048) {
            if ((units -= 2) < 0) break;
            bytes.push(
              codePoint >> 6 | 192,
              codePoint & 63 | 128
            );
          } else if (codePoint < 65536) {
            if ((units -= 3) < 0) break;
            bytes.push(
              codePoint >> 12 | 224,
              codePoint >> 6 & 63 | 128,
              codePoint & 63 | 128
            );
          } else if (codePoint < 1114112) {
            if ((units -= 4) < 0) break;
            bytes.push(
              codePoint >> 18 | 240,
              codePoint >> 12 & 63 | 128,
              codePoint >> 6 & 63 | 128,
              codePoint & 63 | 128
            );
          } else {
            throw new Error("Invalid code point");
          }
        }
        return bytes;
      }
      function asciiToBytes(str) {
        const byteArray = [];
        for (let i = 0; i < str.length; ++i) {
          byteArray.push(str.charCodeAt(i) & 255);
        }
        return byteArray;
      }
      function utf16leToBytes(str, units) {
        let c, hi, lo;
        const byteArray = [];
        for (let i = 0; i < str.length; ++i) {
          if ((units -= 2) < 0) break;
          c = str.charCodeAt(i);
          hi = c >> 8;
          lo = c % 256;
          byteArray.push(lo);
          byteArray.push(hi);
        }
        return byteArray;
      }
      function base64ToBytes(str) {
        return base64.toByteArray(base64clean(str));
      }
      function blitBuffer(src, dst, offset, length) {
        let i;
        for (i = 0; i < length; ++i) {
          if (i + offset >= dst.length || i >= src.length) break;
          dst[i + offset] = src[i];
        }
        return i;
      }
      function isInstance(obj, type) {
        return obj instanceof type || obj != null && obj.constructor != null && obj.constructor.name != null && obj.constructor.name === type.name;
      }
      function numberIsNaN(obj) {
        return obj !== obj;
      }
      var hexSliceLookupTable = (function() {
        const alphabet = "0123456789abcdef";
        const table = new Array(256);
        for (let i = 0; i < 16; ++i) {
          const i16 = i * 16;
          for (let j = 0; j < 16; ++j) {
            table[i16 + j] = alphabet[i] + alphabet[j];
          }
        }
        return table;
      })();
      function defineBigIntMethod(fn) {
        return typeof BigInt === "undefined" ? BufferBigIntNotDefined : fn;
      }
      function BufferBigIntNotDefined() {
        throw new Error("BigInt not supported");
      }
    }
  });
  var import_buffer;
  var init_browser_buffer = __esm({
    "src/browser-buffer.ts"() {
      "use strict";
      import_buffer = __toESM(require_buffer());
    }
  });

  // node_modules/chmkit/dist/browser/chunks/chunk-AEIDCH7W.mjs
  init_browser_buffer();
  init_browser_buffer();
  init_browser_buffer();
  init_browser_buffer();
  var BitReader = class {
    constructor(buffer) {
      this.buffer = buffer;
      this.position = 0;
      this.bitPosition = 0;
    }
    /**
     * 读取指定位数的数据
     * @param bits 要读取的位数
     * @returns 读取的数值
     */
    read(bits) {
      if (!Number.isInteger(bits) || bits <= 0 || bits > 32) {
        throw new Error(
          "Invalid bits count: must be an integer between 1 and 32"
        );
      }
      if (bits > (this.buffer.length - this.position) * 8 - this.bitPosition) {
        throw new Error("End of buffer reached");
      }
      let result = 0;
      let bitsLeft = bits;
      while (bitsLeft > 0) {
        if (this.position >= this.buffer.length) {
          throw new Error("End of buffer reached");
        }
        const currentByte = this.buffer[this.position];
        const availableBits = 8 - this.bitPosition;
        const bitsToRead = Math.min(bitsLeft, availableBits);
        const mask = (1 << bitsToRead) - 1;
        const shift = availableBits - bitsToRead;
        const extractedBits = currentByte >> shift & mask;
        result = result << bitsToRead | extractedBits;
        this.bitPosition += bitsToRead;
        if (this.bitPosition >= 8) {
          this.position++;
          this.bitPosition = 0;
        }
        bitsLeft -= bitsToRead;
      }
      return result >>> 0;
    }
    /**
     * 预览指定位数的数据（不改变位置）
     * @param bits 要预览的位数
     * @returns 预览的数值
     */
    peek(bits) {
      const currentPosition = this.position;
      const currentBitPosition = this.bitPosition;
      try {
        return this.read(bits);
      } finally {
        this.position = currentPosition;
        this.bitPosition = currentBitPosition;
      }
    }
    /**
     * 跳过指定位数
     * @param bits 要跳过的位数
     */
    skip(bits) {
      if (!Number.isSafeInteger(bits) || bits < 0) {
        throw new Error(
          "Invalid bits count: must be a non-negative safe integer"
        );
      }
      if (bits > (this.buffer.length - this.position) * 8 - this.bitPosition) {
        throw new Error("End of buffer reached");
      }
      const totalBits = this.bitPosition + bits;
      this.position += Math.floor(totalBits / 8);
      this.bitPosition = totalBits % 8;
    }
    /**
     * 对齐到字节边界
     */
    align() {
      if (this.bitPosition > 0) {
        this.position++;
        this.bitPosition = 0;
      }
    }
    /**
     * 检查是否还有更多数据
     * @returns 是否还有数据
     */
    hasMore() {
      return this.position < this.buffer.length;
    }
    /**
     * 获取当前位置信息
     * @returns 位置信息
     */
    getPosition() {
      return {
        byte: this.position,
        bit: this.bitPosition
      };
    }
    /**
     * 设置位置
     * @param byte 字节位置
     * @param bit 位位置
     */
    setPosition(byte, bit = 0) {
      if (!Number.isSafeInteger(byte) || byte < 0 || byte > this.buffer.length) {
        throw new Error("Invalid byte position");
      }
      if (!Number.isInteger(bit) || bit < 0 || bit >= 8 || byte === this.buffer.length && bit !== 0) {
        throw new Error("Invalid bit position");
      }
      this.position = byte;
      this.bitPosition = bit;
    }
    /**
     * 获取剩余字节数
     * @returns 剩余字节数
     */
    remainingBytes() {
      return this.buffer.length - this.position;
    }
  };
  init_browser_buffer();
  init_browser_buffer();
  function isUInt(value) {
    return Number.isSafeInteger(value) && value >= 0;
  }
  function checkedEnd(offset, length, label) {
    if (!isUInt(offset) || !isUInt(length) || length > Number.MAX_SAFE_INTEGER - offset) {
      throw new Error(`${label}: invalid or unsafe range`);
    }
    return offset + length;
  }
  function requireRange(buffer, offset, length, label) {
    if (checkedEnd(offset, length, label) > buffer.length) {
      throw new Error(`${label}: truncated or out of bounds`);
    }
  }
  function readBytes(reader, length, label) {
    if (reader.bitPosition !== 0)
      throw new Error(`${label}: expected byte alignment`);
    requireRange(reader.buffer, reader.position, length, label);
    const start = reader.position;
    reader.setPosition(start + length, 0);
    return reader.buffer.subarray(start, start + length);
  }
  function readUInt64LE(buffer, offset, label) {
    requireRange(buffer, offset, 8, label);
    const low = buffer.readUInt32LE(offset);
    const high = buffer.readUInt32LE(offset + 4);
    if (high > 2097151)
      throw new Error(`${label}: uint64 exceeds safe integer range`);
    return high * 4294967296 + low;
  }
  var GUIDS = import_buffer.Buffer.from(
    "10fd017caa7bd0119e0c00a0c922e6ec11fd017caa7bd0119e0c00a0c922e6ec",
    "hex"
  );
  var FPC_V3_GUIDS = import_buffer.Buffer.from(
    "10fd017caa7bd0119e0c00a0c922e6ec10fd017caa7bd0119e0c00a0c922e6ec",
    "hex"
  );
  var ITSFHeaderParser = class {
    static parse(reader) {
      const start = reader.position;
      const prefix = readBytes(reader, 12, "ITSF header");
      const signature = prefix.toString("ascii", 0, 4);
      if (signature !== "ITSF") throw new Error(`\u65E0\u6548\u7684 ITSF \u7B7E\u540D: ${signature}`);
      const version = prefix.readUInt32LE(4);
      if (version !== 2 && version !== 3)
        throw new Error(`\u4E0D\u652F\u6301\u7684 ITSF \u7248\u672C: ${version}`);
      const headerLength = prefix.readUInt32LE(8);
      if (headerLength < (version === 2 ? 88 : 96)) {
        throw new Error(`ITSF \u5934\u90E8\u957F\u5EA6\u65E0\u6548: ${headerLength}`);
      }
      reader.setPosition(start, 0);
      const data = readBytes(reader, headerLength, "ITSF header");
      const guids = data.subarray(24, 56);
      if (!guids.equals(GUIDS) && !(version === 3 && guids.equals(FPC_V3_GUIDS)))
        throw new Error("\u65E0\u6548\u7684 ITSF GUID");
      const result = {
        signature,
        version,
        headerLength,
        unknown1: data.readUInt32LE(12),
        timestamp: data.readUInt32BE(16),
        languageId: data.readUInt32LE(20),
        // These describe auxiliary header section 0, not the content data section.
        unknown2: readUInt64LE(data, 56, "ITSF header section 0 offset"),
        unknown3: readUInt64LE(data, 64, "ITSF header section 0 length"),
        directoryOffset: readUInt64LE(data, 72, "ITSF directory offset"),
        directoryLength: readUInt64LE(data, 80, "ITSF directory length"),
        unknown4: version === 3 ? readUInt64LE(data, 88, "ITSF data offset") : 0
      };
      if (!this.validate(result))
        throw new Error("ITSF \u5934\u90E8\u9A8C\u8BC1\u5931\u8D25: invalid range");
      return result;
    }
    static validate(header) {
      if (header.signature !== "ITSF" || header.version !== 2 && header.version !== 3)
        return false;
      if (!isUInt(header.headerLength) || header.headerLength < (header.version === 2 ? 88 : 96))
        return false;
      if (!isUInt(header.directoryOffset) || header.directoryOffset < header.headerLength || !isUInt(header.directoryLength) || header.directoryLength < 84)
        return false;
      if (![header.unknown2, header.unknown3, header.unknown4].every(isUInt))
        return false;
      try {
        checkedEnd(
          header.directoryOffset,
          header.directoryLength,
          "ITSF directory"
        );
        checkedEnd(header.unknown2, header.unknown3, "ITSF header section 0");
      } catch {
        return false;
      }
      return true;
    }
    static getSummary(header) {
      return [
        `ITSF \u7248\u672C: ${header.version}`,
        `\u5934\u90E8\u957F\u5EA6: ${header.headerLength} \u5B57\u8282`,
        `\u8BED\u8A00 ID: ${header.languageId}`,
        `\u76EE\u5F55\u504F\u79FB: 0x${header.directoryOffset.toString(16)}`,
        `\u76EE\u5F55\u957F\u5EA6: ${header.directoryLength} \u5B57\u8282`
      ].join("\n");
    }
  };
  init_browser_buffer();
  var GUID = import_buffer.Buffer.from("6a92025d2e21d0119df900a0c922e6ec", "hex");
  var ITSPHeaderParser = class {
    static parse(reader) {
      const start = reader.position;
      const prefix = readBytes(reader, 12, "ITSP header");
      const signature = prefix.toString("ascii", 0, 4);
      if (signature !== "ITSP") throw new Error(`\u65E0\u6548\u7684 ITSP \u7B7E\u540D: ${signature}`);
      const version = prefix.readUInt32LE(4);
      if (version !== 1) throw new Error(`\u4E0D\u652F\u6301\u7684 ITSP \u7248\u672C: ${version}`);
      const headerLength = prefix.readUInt32LE(8);
      if (headerLength < 84)
        throw new Error(`ITSP \u5934\u90E8\u957F\u5EA6\u65E0\u6548: ${headerLength}`);
      reader.setPosition(start, 0);
      const data = readBytes(reader, headerLength, "ITSP header");
      if (!data.subarray(52, 68).equals(GUID))
        throw new Error("\u65E0\u6548\u7684 ITSP GUID");
      const header = {
        signature,
        version,
        headerLength,
        unknown1: data.readUInt32LE(12),
        chunkSize: data.readUInt32LE(16),
        density: data.readUInt32LE(20),
        depth: data.readUInt32LE(24),
        rootIndex: data.readInt32LE(28),
        // Retain the public field names: these are actually first/last PMGL.
        firstPMGI: data.readUInt32LE(32),
        lastPMGI: data.readUInt32LE(36),
        unknown2: data.readUInt32LE(40)
      };
      const numChunks = data.readUInt32LE(44);
      if (!this.validate(header) || numChunks === 0 || header.lastPMGI >= numChunks || header.rootIndex >= numChunks || header.depth > numChunks) {
        throw new Error("ITSP \u5934\u90E8\u9A8C\u8BC1\u5931\u8D25: invalid chunk range");
      }
      return header;
    }
    static validate(header) {
      return header.signature === "ITSP" && header.version === 1 && isUInt(header.headerLength) && header.headerLength >= 84 && isUInt(header.chunkSize) && header.chunkSize >= 22 && isUInt(header.density) && header.density <= 31 && isUInt(header.depth) && header.depth >= 1 && Number.isInteger(header.rootIndex) && header.rootIndex >= -1 && header.rootIndex <= 4294967295 && isUInt(header.firstPMGI) && isUInt(header.lastPMGI) && header.firstPMGI <= header.lastPMGI;
    }
    static getSummary(header) {
      return [
        `ITSP \u7248\u672C: ${header.version}`,
        `\u5934\u90E8\u957F\u5EA6: ${header.headerLength} \u5B57\u8282`,
        `\u5757\u5927\u5C0F: ${header.chunkSize} \u5B57\u8282`,
        `\u5BC6\u5EA6: ${header.density}`,
        `\u6DF1\u5EA6: ${header.depth}`,
        `\u6839\u7D22\u5F15: ${header.rootIndex}`,
        `\u9996\u4E2A PMGL: ${header.firstPMGI}`,
        `\u6700\u540E PMGL: ${header.lastPMGI}`
      ].join("\n");
    }
  };
  init_browser_buffer();
  var LZXCHeaderParser = class {
    static parse(reader) {
      const start = reader.position;
      const prefix = readBytes(reader, 12, "LZXC ControlData");
      const words = prefix.readUInt32LE(0);
      const signature = prefix.toString("ascii", 4, 8);
      if (signature !== "LZXC") throw new Error(`\u65E0\u6548\u7684 LZXC \u7B7E\u540D: ${signature}`);
      const version = prefix.readUInt32LE(8);
      if (version !== 1 && version !== 2)
        throw new Error(`\u4E0D\u652F\u6301\u7684 LZXC \u7248\u672C: ${version}`);
      if (words < (version === 1 ? 5 : 6))
        throw new Error("LZXC ControlData \u957F\u5EA6\u524D\u7F00\u65E0\u6548");
      reader.setPosition(start, 0);
      const data = readBytes(reader, 4 + words * 4, "LZXC ControlData");
      const unit = version === 2 ? 32768 : 1;
      const header = {
        signature,
        version,
        resetInterval: data.readUInt32LE(12) * unit,
        windowSize: data.readUInt32LE(16) * unit,
        // This on-disk field is windowsPerReset, not a byte count.
        cacheSize: data.readUInt32LE(20),
        unknown: words >= 6 ? data.readUInt32LE(24) : 0
      };
      if (!this.validate(header)) throw new Error("LZXC \u5934\u90E8\u9A8C\u8BC1\u5931\u8D25");
      return header;
    }
    static validate(header) {
      return header.signature === "LZXC" && (header.version === 1 || header.version === 2) && this.WINDOW_SIZES.includes(header.windowSize) && isUInt(header.resetInterval) && header.resetInterval > 0 && header.resetInterval % 32768 === 0 && isUInt(header.cacheSize) && isUInt(header.unknown);
    }
    static getWindowSizeString(windowSize) {
      if (windowSize >= 1024 * 1024) return `${windowSize / (1024 * 1024)}MB`;
      if (windowSize >= 1024) return `${windowSize / 1024}KB`;
      return `${windowSize}B`;
    }
    static getSummary(header) {
      return [
        `LZXC \u7248\u672C: ${header.version}`,
        `\u91CD\u7F6E\u95F4\u9694: ${header.resetInterval}`,
        `\u7A97\u53E3\u5927\u5C0F: ${this.getWindowSizeString(header.windowSize)}`,
        `\u6BCF\u6B21\u91CD\u7F6E\u7684\u7A97\u53E3\u6570: ${header.cacheSize}`
      ].join("\n");
    }
    static getSupportedWindowSizes() {
      return [...this.WINDOW_SIZES];
    }
  };
  LZXCHeaderParser.WINDOW_SIZES = [
    32768,
    65536,
    131072,
    262144,
    524288,
    1048576,
    2097152
  ];
  init_browser_buffer();
  function requireSourceRange(source, offset, length, label) {
    if (!Number.isSafeInteger(source.size) || source.size < 0 || checkedEnd(offset, length, label) > source.size)
      throw new Error(`${label}: truncated or out of bounds`);
  }
  var MemoryByteSource = class {
    constructor(buffer) {
      this.buffer = buffer;
    }
    get size() {
      return this.buffer.length;
    }
    read(offset, length) {
      requireSourceRange(this, offset, length, "CHM source");
      return this.buffer.subarray(offset, offset + length);
    }
  };
  function asByteSource(input) {
    return "read" in input && "size" in input ? input : new MemoryByteSource(input.buffer);
  }
  init_browser_buffer();
  var DirectoryParser = class {
    static parse(reader, itspHeader, numChunks) {
      if (!ITSPHeaderParser.validate(itspHeader) || !isUInt(numChunks) || numChunks === 0 || itspHeader.lastPMGI >= numChunks) {
        throw new Error("\u65E0\u6548\u7684\u76EE\u5F55\u5757\u8303\u56F4");
      }
      const size = itspHeader.chunkSize;
      requireRange(
        reader.buffer,
        reader.position,
        numChunks * size,
        "Directory chunks"
      );
      const entries = /* @__PURE__ */ new Map();
      const names = /* @__PURE__ */ new Set();
      const blocks = [];
      for (let index = 0; index < numChunks; index++) {
        const data = readBytes(reader, size, `Directory chunk ${index}`);
        const signature = data.toString("ascii", 0, 4);
        if (signature !== "PMGL" && signature !== "PMGI")
          throw new Error(`\u672A\u77E5\u7684\u5757\u7B7E\u540D: ${signature}`);
        const leaf = signature === "PMGL";
        const headerSize = leaf ? 20 : 8;
        const freeSpace = data.readUInt32LE(4);
        if (freeSpace < 2 || freeSpace > size - headerSize)
          throw new Error(`${signature}: invalid free space`);
        const end = size - freeSpace;
        const count = data.readUInt16LE(size - 2);
        const groupSize = 1 + 2 ** itspHeader.density;
        const quickRefs = Math.max(0, Math.ceil(count / groupSize) - 1);
        if (2 + quickRefs * 2 > freeSpace)
          throw new Error(`${signature}: truncated quickref table`);
        const block = {
          leaf,
          previous: leaf ? data.readInt32LE(12) : -1,
          next: leaf ? data.readInt32LE(16) : -1,
          children: [],
          fpcQuickRefs: false
        };
        const indexNames = /* @__PURE__ */ new Set();
        let standardQuickRefs = true;
        let fpcQuickRefs = itspHeader.density === 2;
        let previousEntryOffset = headerSize;
        let offset = headerSize;
        for (let i = 0; i < count; i++) {
          if (i > 0 && i % groupSize === 0) {
            const quickRef = data.readUInt16LE(size - 2 - i / groupSize * 2);
            standardQuickRefs && (standardQuickRefs = quickRef === offset - headerSize);
            fpcQuickRefs && (fpcQuickRefs = quickRef === previousEntryOffset - headerSize);
            if (!standardQuickRefs && !fpcQuickRefs)
              throw new Error(`${signature}: invalid quickref offset`);
          }
          previousEntryOffset = offset;
          const nameLength = this.readEncInt(data, offset, end);
          offset = nameLength.nextOffset;
          if (nameLength.value === 0 || nameLength.value > end - offset)
            throw new Error(`${signature}: invalid name length`);
          const rawName = data.subarray(offset, offset + nameLength.value);
          const name = rawName.toString("utf8");
          if (name.includes("\0") || !import_buffer.Buffer.from(name, "utf8").equals(rawName))
            throw new Error(`${signature}: invalid UTF-8 name`);
          offset += nameLength.value;
          const key = name.toLowerCase();
          if (!leaf) {
            if (indexNames.has(key)) throw new Error(`\u91CD\u590D\u7684 PMGI \u6761\u76EE: ${name}`);
            indexNames.add(key);
            const child = this.readEncInt(data, offset, end);
            offset = child.nextOffset;
            if (child.value >= numChunks || child.value === index || block.children.includes(child.value))
              throw new Error("PMGI: invalid child chunk");
            block.children.push(child.value);
          } else {
            if (names.has(key)) throw new Error(`\u91CD\u590D\u7684\u76EE\u5F55\u6761\u76EE: ${name}`);
            names.add(key);
            const section = this.readEncInt(data, offset, end);
            const entryOffset = this.readEncInt(data, section.nextOffset, end);
            const length = this.readEncInt(data, entryOffset.nextOffset, end);
            offset = length.nextOffset;
            if (section.value > 1)
              throw new Error(`\u65E0\u6548\u7684\u8282\u7F16\u53F7: ${section.value}`);
            checkedEnd(
              entryOffset.value,
              length.value,
              `Directory entry ${name}`
            );
            const compressed = section.value === 1;
            entries.set(name, {
              name,
              isCompressed: compressed,
              offset: entryOffset.value,
              length: length.value,
              ...compressed ? { uncompressedLength: length.value } : {},
              section: section.value
            });
          }
        }
        if (offset !== end)
          throw new Error(`${signature}: entry count/data length mismatch`);
        if (!leaf && count === 0) throw new Error("PMGI: empty index chunk");
        block.fpcQuickRefs = quickRefs > 0 && fpcQuickRefs && !standardQuickRefs;
        if (block.fpcQuickRefs && count % groupSize === 0) {
          const fpcRefs = count / groupSize;
          if (2 + fpcRefs * 2 > freeSpace)
            throw new Error(`${signature}: truncated quickref table`);
          if (data.readUInt16LE(size - 2 - fpcRefs * 2) !== previousEntryOffset - headerSize)
            throw new Error(`${signature}: invalid quickref offset`);
        }
        blocks.push(block);
      }
      this.validateBlocks(blocks, itspHeader);
      return { entries, rootPath: "/" };
    }
    static readEncInt(data, offset, end) {
      let value = 0;
      for (let i = 0; i < 8; i++) {
        if (offset >= end)
          throw new Error("ENCINT: truncated at entry data boundary");
        const byte = data[offset++];
        const digit = byte & 127;
        if (i === 0 && byte === 128)
          throw new Error("ENCINT: non-canonical leading zero");
        if (value > Math.floor((Number.MAX_SAFE_INTEGER - digit) / 128))
          throw new Error("ENCINT: exceeds safe integer range");
        value = value * 128 + digit;
        if ((byte & 128) === 0) return { value, nextOffset: offset };
      }
      throw new Error("ENCINT: too many bytes");
    }
    static validateBlocks(blocks, header) {
      var _a, _b;
      const seen = /* @__PURE__ */ new Set();
      let index = header.firstPMGI;
      if (index === 1 && ((_a = blocks[0]) == null ? void 0 : _a.leaf) && blocks[0].fpcQuickRefs && blocks[0].previous === -1 && blocks[0].next === 1 && ((_b = blocks[1]) == null ? void 0 : _b.previous) === 0)
        index = 0;
      let previous = -1;
      while (index !== -1) {
        const block = blocks[index];
        if (!(block == null ? void 0 : block.leaf) || seen.has(index) || block.previous !== previous)
          throw new Error("PMGL: invalid linked chunk chain");
        seen.add(index);
        previous = index;
        index = block.next;
      }
      if (previous !== header.lastPMGI || seen.size !== blocks.filter((block) => block.leaf).length)
        throw new Error("PMGL: missing or unlinked leaf chunk");
      const root = header.rootIndex === 4294967295 ? -1 : header.rootIndex;
      if (root === -1) {
        if (header.depth !== 1 || blocks.some((block) => !block.leaf))
          throw new Error("PMGI: missing root index");
        return;
      }
      if (!blocks[root]) throw new Error("PMGI: root index out of bounds");
      if (blocks[root].leaf) {
        if (header.depth !== 1 || blocks.some((block) => !block.leaf))
          throw new Error("PMGI: invalid root depth");
        return;
      }
      const visited = /* @__PURE__ */ new Set();
      const pending = [{ index: root, depth: 1 }];
      while (pending.length > 0) {
        const current = pending.pop();
        if (visited.has(current.index))
          throw new Error("PMGI: cycle or duplicate child");
        visited.add(current.index);
        const block = blocks[current.index];
        if (block.leaf) {
          if (current.depth !== header.depth)
            throw new Error("PMGI: leaf depth mismatch");
        } else {
          if (current.depth >= header.depth)
            throw new Error("PMGI: index depth mismatch");
          for (const child of block.children)
            pending.push({ index: child, depth: current.depth + 1 });
        }
      }
      if (visited.size !== blocks.length)
        throw new Error("PMGI: unreachable directory chunk");
    }
    static validate(directory) {
      if (!(directory.entries instanceof Map)) return false;
      const names = /* @__PURE__ */ new Set();
      for (const [name, entry] of directory.entries) {
        const key = name.toLowerCase();
        if (!name || name.includes("\0") || name !== entry.name || names.has(key) || entry.section !== 0 && entry.section !== 1 || entry.isCompressed !== (entry.section === 1))
          return false;
        names.add(key);
        try {
          checkedEnd(entry.offset, entry.length, name);
        } catch {
          return false;
        }
        if (entry.uncompressedLength !== void 0 && entry.uncompressedLength !== entry.length)
          return false;
      }
      return true;
    }
    static getSummary(directory) {
      const totalFiles = directory.entries.size;
      const compressedFiles = Array.from(directory.entries.values()).filter(
        (entry) => entry.isCompressed
      ).length;
      const totalSize = Array.from(directory.entries.values()).reduce(
        (sum, entry) => sum + entry.length,
        0
      );
      return [
        `\u603B\u6587\u4EF6\u6570: ${totalFiles}`,
        `\u538B\u7F29\u6587\u4EF6\u6570: ${compressedFiles}`,
        `\u672A\u538B\u7F29\u6587\u4EF6\u6570: ${totalFiles - compressedFiles}`,
        `\u603B\u5927\u5C0F: ${this.formatBytes(totalSize)}`
      ].join("\n");
    }
    static formatBytes(bytes) {
      if (bytes >= 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
      if (bytes >= 1024) return `${(bytes / 1024).toFixed(2)} KB`;
      return `${bytes} \u5B57\u8282`;
    }
  };
  init_browser_buffer();
  var ResetTableProcessor = class {
    constructor() {
      this.resetTable = null;
    }
    parseResetTable(reader) {
      this.reset();
      const start = reader.position;
      const data = readBytes(reader, 40, "ResetTable header");
      const version = data.readUInt32LE(0);
      const entryCount = data.readUInt32LE(4);
      const entrySize = data.readUInt32LE(8);
      const tableOffset = data.readUInt32LE(12);
      if (version !== 2) throw new Error(`\u4E0D\u652F\u6301\u7684\u91CD\u7F6E\u8868\u7248\u672C: ${version}`);
      if (entrySize !== 8) throw new Error(`\u65E0\u6548\u7684\u6761\u76EE\u5927\u5C0F: ${entrySize}`);
      if (tableOffset < 40) throw new Error(`\u65E0\u6548\u7684\u8868\u504F\u79FB: ${tableOffset}`);
      const uncompressedLength = readUInt64LE(
        data,
        16,
        "ResetTable uncompressed length"
      );
      const compressedLength = readUInt64LE(
        data,
        24,
        "ResetTable compressed length"
      );
      const blockSize = readUInt64LE(data, 32, "ResetTable block size");
      if (blockSize !== 32768) throw new Error(`\u65E0\u6548\u7684\u5757\u5927\u5C0F: ${blockSize}`);
      const blockCount = Math.ceil(uncompressedLength / blockSize);
      const hasTerminal = blockCount > 0 && entryCount === blockCount + 1;
      if (entryCount !== blockCount && !hasTerminal)
        throw new Error(
          "ResetTable: block count does not match uncompressed length"
        );
      requireRange(
        reader.buffer,
        start,
        tableOffset + entryCount * entrySize,
        "ResetTable entries"
      );
      reader.setPosition(start + tableOffset, 0);
      const offsets = readBytes(
        reader,
        entryCount * entrySize,
        "ResetTable entries"
      );
      if (hasTerminal && readUInt64LE(
        offsets,
        blockCount * entrySize,
        "ResetTable terminal compressed offset"
      ) !== compressedLength)
        throw new Error(
          "ResetTable: terminal offset does not match compressed length"
        );
      const entries = [];
      for (let i = 0; i < blockCount; i++) {
        entries.push({
          compressedLength: readUInt64LE(
            offsets,
            i * entrySize,
            "ResetTable compressed offset"
          ),
          uncompressedLength: Math.min(
            blockSize,
            uncompressedLength - i * blockSize
          )
        });
      }
      const table = {
        version,
        blockCount,
        entrySize,
        tableOffset,
        uncompressedLength,
        compressedLength,
        blockSize,
        entries
      };
      if (!this.isValid(table))
        throw new Error("ResetTable: invalid cumulative compressed offsets");
      this.resetTable = table;
      return table;
    }
    getBlockInfo(blockIndex) {
      var _a;
      const entry = Number.isInteger(blockIndex) ? (_a = this.resetTable) == null ? void 0 : _a.entries[blockIndex] : void 0;
      return entry ? { ...entry } : null;
    }
    getBlockCount() {
      var _a;
      return ((_a = this.resetTable) == null ? void 0 : _a.blockCount) ?? 0;
    }
    getBlockSize() {
      var _a;
      return ((_a = this.resetTable) == null ? void 0 : _a.blockSize) ?? 0;
    }
    /** Offset relative to the compressed Content stream, never to ResetTable. */
    calculateBlockOffset(blockIndex) {
      if (!this.resetTable) throw new Error("\u91CD\u7F6E\u8868\u672A\u521D\u59CB\u5316");
      const entry = this.getBlockInfo(blockIndex);
      if (!entry) throw new Error(`\u65E0\u6548\u7684\u5757\u7D22\u5F15: ${blockIndex}`);
      return entry.compressedLength;
    }
    /** Find a frame by its compressed Content-stream offset (end exclusive). */
    findBlockByOffset(offset) {
      const table = this.resetTable;
      if (!table || !isUInt(offset) || offset >= table.compressedLength)
        return -1;
      let low = 0;
      let high = table.entries.length - 1;
      while (low <= high) {
        const middle = Math.floor((low + high) / 2);
        if (table.entries[middle].compressedLength <= offset) low = middle + 1;
        else high = middle - 1;
      }
      return high;
    }
    isValid(table) {
      if (table.version !== 2 || table.entrySize !== 8 || table.tableOffset < 40 || table.blockSize !== 32768 || ![
        table.blockCount,
        table.tableOffset,
        table.compressedLength,
        table.uncompressedLength
      ].every(isUInt) || table.blockCount !== table.entries.length || table.blockCount !== Math.ceil(table.uncompressedLength / table.blockSize))
        return false;
      if (table.blockCount === 0)
        return table.compressedLength === 0 && table.uncompressedLength === 0;
      if (table.entries[0].compressedLength !== 0) return false;
      let previous = -1;
      for (let i = 0; i < table.entries.length; i++) {
        const entry = table.entries[i];
        if (!isUInt(entry.compressedLength) || entry.compressedLength <= previous || entry.compressedLength >= table.compressedLength || entry.uncompressedLength !== Math.min(
          table.blockSize,
          table.uncompressedLength - i * table.blockSize
        ))
          return false;
        previous = entry.compressedLength;
      }
      return true;
    }
    validate() {
      return this.resetTable !== null && this.isValid(this.resetTable);
    }
    getStatistics() {
      if (!this.resetTable) return "\u91CD\u7F6E\u8868\u672A\u521D\u59CB\u5316";
      const table = this.resetTable;
      const ratio = table.uncompressedLength === 0 ? 0 : table.compressedLength / table.uncompressedLength * 100;
      return [
        `\u91CD\u7F6E\u8868\u7248\u672C: ${table.version}`,
        `\u603B\u5757\u6570: ${table.blockCount}`,
        `\u5757\u5927\u5C0F: ${this.formatBytes(table.blockSize)}`,
        `\u603B\u538B\u7F29\u5927\u5C0F: ${this.formatBytes(table.compressedLength)}`,
        `\u603B\u672A\u538B\u7F29\u5927\u5C0F: ${this.formatBytes(table.uncompressedLength)}`,
        `\u538B\u7F29\u7387: ${ratio.toFixed(2)}%`
      ].join("\n");
    }
    formatBytes(bytes) {
      if (bytes >= 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
      if (bytes >= 1024) return `${(bytes / 1024).toFixed(2)} KB`;
      return `${bytes} \u5B57\u8282`;
    }
    reset() {
      this.resetTable = null;
    }
    getResetTable() {
      if (!this.resetTable) return null;
      return {
        ...this.resetTable,
        entries: this.resetTable.entries.map((entry) => ({ ...entry }))
      };
    }
  };
  var STORAGE = "::DataSpace/Storage/MSCompressed/";
  var CONTENT = `${STORAGE}Content`;
  var CONTROL = `${STORAGE}ControlData`;
  var RESET = `${STORAGE}Transform/{7FC28940-9D31-11D0-9B27-00A0C91E9C7C}/InstanceData/ResetTable`;
  var _CHMParser = class _CHMParser2 {
    constructor() {
      this.resetTableProcessor = new ResetTableProcessor();
    }
    parse(reader) {
      reader.setPosition(0, 0);
      const parsed = this.parseSource(new MemoryByteSource(reader.buffer));
      reader.setPosition(
        checkedEnd(
          parsed.header.itsf.directoryOffset,
          parsed.header.itsf.directoryLength,
          "ITSF directory"
        ),
        0
      );
      return parsed;
    }
    /** Reads only structural metadata; validates payload ranges without loading them. */
    parseSource(source) {
      this.reset();
      const parsed = this.parseStructure(source);
      const resetEntry = this.findEntry(parsed.directory, RESET);
      let resetTable = {
        version: 2,
        blockCount: 0,
        entrySize: 8,
        tableOffset: 40,
        uncompressedLength: 0,
        compressedLength: 0,
        blockSize: 32768,
        entries: []
      };
      if (resetEntry) {
        const base = this.dataOffset(parsed);
        resetTable = this.resetTableProcessor.parseResetTable(
          this.entryReader(source, base, resetEntry)
        );
        const content = this.findEntry(parsed.directory, CONTENT);
        if (resetTable.compressedLength !== content.length)
          throw new Error("ResetTable: compressed length does not match Content");
        for (const entry of parsed.directory.entries.values()) {
          if (entry.section === 1 && checkedEnd(entry.offset, entry.length, entry.name) > resetTable.uncompressedLength) {
            throw new Error(
              `Compressed entry outside uncompressed stream: ${entry.name}`
            );
          }
        }
      }
      return { ...parsed, resetTable };
    }
    parseStructure(source) {
      const prefix = this.readMetadata(
        source,
        0,
        Math.min(12, source.size),
        _CHMParser2.MAX_HEADER_BYTES,
        "ITSF header"
      );
      if (prefix.length < 12)
        throw new Error("ITSF header: truncated or out of bounds");
      const version = prefix.readUInt32LE(4);
      if (prefix.toString("ascii", 0, 4) !== "ITSF" || version !== 2 && version !== 3)
        throw new Error("Invalid ITSF signature or version");
      const headerLength = prefix.readUInt32LE(8);
      const itsf = ITSFHeaderParser.parse(
        new BitReader(
          this.readMetadata(
            source,
            0,
            headerLength,
            _CHMParser2.MAX_HEADER_BYTES,
            "ITSF header"
          )
        )
      );
      requireSourceRange(
        source,
        itsf.unknown2,
        itsf.unknown3,
        "ITSF auxiliary header section 0"
      );
      requireSourceRange(
        source,
        itsf.directoryOffset,
        itsf.directoryLength,
        "ITSF directory"
      );
      const directoryEnd = checkedEnd(
        itsf.directoryOffset,
        itsf.directoryLength,
        "ITSF directory"
      );
      const base = itsf.version === 3 ? itsf.unknown4 : directoryEnd;
      requireSourceRange(source, base, 0, "ITSF data section");
      const directoryReader = new BitReader(
        this.readMetadata(
          source,
          itsf.directoryOffset,
          itsf.directoryLength,
          _CHMParser2.MAX_DIRECTORY_BYTES,
          "ITSF directory"
        )
      );
      const itsp = ITSPHeaderParser.parse(directoryReader);
      const chunkBytes = itsf.directoryLength - itsp.headerLength;
      const numChunks = directoryReader.buffer.readUInt32LE(44);
      if (chunkBytes !== numChunks * itsp.chunkSize)
        throw new Error("ITSP chunk count does not match directory length");
      const directory = DirectoryParser.parse(directoryReader, itsp, numChunks);
      if (!DirectoryParser.validate(directory))
        throw new Error("\u76EE\u5F55\u7ED3\u6784\u9A8C\u8BC1\u5931\u8D25");
      for (const entry of directory.entries.values()) {
        if (entry.section === 0) {
          requireSourceRange(
            source,
            checkedEnd(base, entry.offset, entry.name),
            entry.length,
            entry.name
          );
        }
      }
      const control = this.findEntry(directory, CONTROL);
      const content = this.findEntry(directory, CONTENT);
      const reset = this.findEntry(directory, RESET);
      const hasCompression = Boolean(control || content || reset) || Array.from(directory.entries.values()).some((entry) => entry.section === 1);
      let lzxc = {
        signature: "",
        version: 0,
        resetInterval: 0,
        windowSize: 0,
        cacheSize: 0,
        unknown: 0
      };
      if (hasCompression) {
        if (!control || !content || !reset)
          throw new Error(
            "\u7F3A\u5C11\u538B\u7F29\u5143\u6570\u636E: Content, ControlData and ResetTable are required"
          );
        for (const entry of [control, content, reset]) {
          if (entry.section !== 0)
            throw new Error(
              `Compression metadata must be in section 0: ${entry.name}`
            );
        }
        lzxc = LZXCHeaderParser.parse(this.entryReader(source, base, control));
      }
      const contentOffset = content ? checkedEnd(base, content.offset, CONTENT) : base;
      return { header: { itsf, itsp, lzxc }, directory, contentOffset };
    }
    dataOffset(parsed) {
      const itsf = parsed.header.itsf;
      return itsf.version === 3 ? itsf.unknown4 : checkedEnd(
        itsf.directoryOffset,
        itsf.directoryLength,
        "ITSF directory"
      );
    }
    findEntry(directory, name) {
      const lower = name.toLowerCase();
      for (const entry of directory.entries.values())
        if (entry.name.toLowerCase() === lower) return entry;
      return void 0;
    }
    entryReader(source, base, entry) {
      if (entry.section !== 0)
        throw new Error(
          `Compression metadata must be in section 0: ${entry.name}`
        );
      const start = checkedEnd(base, entry.offset, entry.name);
      return new BitReader(
        this.readMetadata(
          source,
          start,
          entry.length,
          _CHMParser2.MAX_METADATA_STREAM_BYTES,
          entry.name
        )
      );
    }
    readMetadata(source, offset, length, maxBytes, label) {
      requireSourceRange(source, offset, length, label);
      if (length > maxBytes)
        throw new RangeError(
          `${label}: metadata budget exceeded (${length} bytes > ${maxBytes} bytes)`
        );
      return source.read(offset, length);
    }
    /** Omit ResetTable from the result, but never hide corrupt compression metadata. */
    quickParse(reader) {
      const { header, directory, contentOffset } = this.parse(reader);
      return { header, directory, contentOffset };
    }
    reset() {
      this.resetTableProcessor.reset();
    }
  };
  _CHMParser.MAX_HEADER_BYTES = 1024 * 1024;
  _CHMParser.MAX_DIRECTORY_BYTES = 64 * 1024 * 1024;
  _CHMParser.MAX_METADATA_STREAM_BYTES = 16 * 1024 * 1024;
  var CHMParser = _CHMParser;
  init_browser_buffer();
  init_browser_buffer();
  init_browser_buffer();
  var SlidingWindow = class {
    constructor(windowSize) {
      this.size = windowSize;
      this.data = import_buffer.Buffer.alloc(windowSize);
      this.position = 0;
    }
    /**
     * 写入数据到窗口
     * @param data 要写入的数据
     */
    write(data) {
      for (let i = 0; i < data.length; i++) {
        this.data[this.position] = data[i];
        this.position = (this.position + 1) % this.size;
      }
    }
    /**
     * 写入单个字节到窗口
     * @param byte 要写入的字节
     */
    writeByte(byte) {
      this.data[this.position] = byte;
      this.position = (this.position + 1) % this.size;
    }
    /**
     * 从指定偏移位置读取数据
     * @param offset 回退偏移量
     * @param length 要读取的长度
     * @returns 读取的数据
     */
    readBack(offset, length) {
      if (offset <= 0 || offset > this.size) {
        throw new Error(`\u65E0\u6548\u7684\u504F\u79FB\u91CF: ${offset}`);
      }
      if (length <= 0) {
        throw new Error(`\u65E0\u6548\u7684\u957F\u5EA6: ${length}`);
      }
      const result = import_buffer.Buffer.alloc(length);
      let readPosition = (this.position - offset + this.size) % this.size;
      for (let i = 0; i < length; i++) {
        result[i] = this.data[readPosition];
        readPosition = (readPosition + 1) % this.size;
      }
      return result;
    }
    /**
     * 从指定偏移位置读取单个字节
     * @param offset 回退偏移量
     * @returns 读取的字节
     */
    readBackByte(offset) {
      if (offset <= 0 || offset > this.size) {
        throw new Error(`\u65E0\u6548\u7684\u504F\u79FB\u91CF: ${offset}`);
      }
      const readPosition = (this.position - offset + this.size) % this.size;
      return this.data[readPosition];
    }
    /**
     * 复制数据（用于 LZ77 匹配）
     * @param offset 回退偏移量
     * @param length 复制长度
     * @returns 复制的数据
     */
    copyData(offset, length) {
      const result = import_buffer.Buffer.alloc(length);
      for (let i = 0; i < length; i++) {
        const byte = this.readBackByte(offset);
        result[i] = byte;
        this.writeByte(byte);
      }
      return result;
    }
    /**
     * 重置窗口
     */
    reset() {
      this.data.fill(0);
      this.position = 0;
    }
    /**
     * 获取当前窗口使用量
     * @returns 使用的字节数
     */
    getUsage() {
      return Math.min(this.position, this.size);
    }
    /**
     * 获取窗口剩余空间
     * @returns 剩余字节数
     */
    getRemainingSpace() {
      return this.size - this.getUsage();
    }
    /**
     * 检查是否可以进行指定长度的回退读取
     * @param offset 回退偏移量
     * @param length 读取长度
     * @returns 是否可以读取
     */
    canReadBack(offset, length) {
      if (offset <= 0 || offset > this.size) {
        return false;
      }
      if (length <= 0) {
        return false;
      }
      const availableData = this.getUsage();
      return offset <= availableData;
    }
    /**
     * 获取窗口状态信息
     * @returns 窗口状态字符串
     */
    getStatus() {
      return [
        `\u7A97\u53E3\u5927\u5C0F: ${this.size} \u5B57\u8282`,
        `\u5F53\u524D\u4F4D\u7F6E: ${this.position}`,
        `\u4F7F\u7528\u91CF: ${this.getUsage()} \u5B57\u8282`,
        `\u5229\u7528\u7387: ${(this.getUsage() / this.size * 100).toFixed(2)}%`
      ].join("\n");
    }
    /**
     * 创建窗口的快照（用于调试）
     * @param start 开始位置
     * @param length 快照长度
     * @returns 快照数据
     */
    snapshot(start = 0, length = Math.min(32, this.size)) {
      const snapshotLength = Math.min(length, this.size - start);
      return this.data.subarray(start, start + snapshotLength);
    }
  };
  init_browser_buffer();
  var LZXBitReader = class {
    constructor(input) {
      this.input = input;
      this.position = 0;
      this.word = 0;
      this.bitsLeft = 0;
    }
    read(bits) {
      if (!Number.isInteger(bits) || bits < 0 || bits > 32) {
        throw new Error("Invalid LZX bit count");
      }
      if (bits > this.bitsLeft + Math.floor(this.remainingBytes / 2) * 16) {
        throw new Error("Truncated LZX input");
      }
      let value = 0;
      while (bits > 0) {
        if (this.bitsLeft === 0) {
          this.requireBytes(2);
          this.word = this.input[this.position] | this.input[this.position + 1] << 8;
          this.position += 2;
          this.bitsLeft = 16;
        }
        const take = Math.min(bits, this.bitsLeft);
        this.bitsLeft -= take;
        value = value * 2 ** take + (this.word >>> this.bitsLeft & 2 ** take - 1);
        bits -= take;
      }
      return value;
    }
    /** A raw block discards 1..16 bits, including a whole word if aligned. */
    alignUncompressed() {
      if (this.bitsLeft === 0) this.read(16);
      this.bitsLeft = 0;
    }
    /** Unlike raw block alignment, frame alignment discards only 0..15 bits. */
    alignFrame() {
      this.bitsLeft = 0;
    }
    readRaw(length) {
      if (this.bitsLeft !== 0) throw new Error("Unaligned LZX raw read");
      this.requireBytes(length);
      const bytes = this.input.subarray(this.position, this.position + length);
      this.position += length;
      return bytes;
    }
    readUInt32LE() {
      const bytes = this.readRaw(4);
      return (bytes[0] | bytes[1] << 8 | bytes[2] << 16 | bytes[3] << 24) >>> 0;
    }
    get remainingBytes() {
      return this.input.length - this.position;
    }
    requireBytes(length) {
      if (!Number.isSafeInteger(length) || length < 0 || length > this.remainingBytes) {
        throw new Error("Truncated LZX input");
      }
    }
  };
  var CanonicalTree = class {
    constructor(lengths, allowEmpty = false) {
      this.counts = new Uint16Array(17);
      this.firstCodes = new Uint32Array(17);
      this.firstSymbols = new Uint16Array(17);
      this.symbols = [];
      this.maxLength = 0;
      for (const length of lengths) {
        if (!Number.isInteger(length) || length < 0 || length > 16) {
          throw new Error("Invalid LZX Huffman code length");
        }
        if (length !== 0) {
          this.counts[length]++;
          this.maxLength = Math.max(this.maxLength, length);
        }
      }
      if (this.maxLength === 0) {
        if (allowEmpty) return;
        throw new Error("Empty LZX Huffman tree");
      }
      let free = 1;
      let code = 0;
      for (let length = 1; length <= 16; length++) {
        free = free * 2 - this.counts[length];
        if (free < 0) throw new Error("Oversubscribed LZX Huffman tree");
        code = (code + (this.counts[length - 1] ?? 0)) * 2;
        this.firstCodes[length] = code;
        this.firstSymbols[length] = this.symbols.length;
        for (let symbol = 0; symbol < lengths.length; symbol++) {
          if (lengths[symbol] === length) this.symbols.push(symbol);
        }
      }
      if (free !== 0) throw new Error("Incomplete LZX Huffman tree");
    }
    decode(reader) {
      let code = 0;
      for (let length = 1; length <= this.maxLength; length++) {
        code = code * 2 + reader.read(1);
        const index = code - this.firstCodes[length];
        if (index >= 0 && index < this.counts[length]) {
          return this.symbols[this.firstSymbols[length] + index];
        }
      }
      throw new Error("Invalid or empty LZX Huffman code");
    }
  };
  var _LZXDecoder = class _LZXDecoder2 {
    constructor(lzxcHeader) {
      this.lengthLengths = new Array(249).fill(0);
      this.positionBases = [];
      this.extraBits = [];
      this.mainTree = null;
      this.lengthTree = null;
      this.alignedTree = null;
      this.recentOffsets = [1, 1, 1];
      this.headerRead = false;
      this.intelFileSize = 0;
      this.intelStarted = false;
      this.blockType = 0;
      this.blockRemaining = 0;
      this.oddRawPadding = false;
      this.historySize = 0;
      this.windowSize = lzxcHeader.windowSize;
      this.resetInterval = lzxcHeader.resetInterval;
      if (!this.validate())
        throw new Error("Invalid LZX window size or reset interval");
      this.window = new SlidingWindow(this.windowSize);
      const slots = [30, 32, 34, 36, 38, 42, 50][Math.log2(this.windowSize) - 15];
      this.mainLengths = new Array(256 + slots * 8).fill(0);
      let base = 0;
      for (let slot = 0; slot < slots; slot++) {
        const extra = slot < 4 ? 0 : Math.min(17, Math.floor(slot / 2) - 1);
        this.positionBases.push(base);
        this.extraBits.push(extra);
        base += 2 ** extra;
      }
    }
    /**
     * Compatibility entry point for a contiguous LZX stream. The existing byte
     * reader must be byte-aligned; its bytes are read in LZX word order here.
     * Each call starts a new stream. Success advances the supplied reader;
     * failure leaves its cursor unchanged and clears the decoder. A partial
     * match at the requested endpoint is allowed, but never across a 32 KiB
     * boundary. For Intel-filtered prefixes use decodeFrames with lastFrameSize.
     */
    decode(reader, size) {
      this.reset();
      this.checkOutputSize(size);
      if (reader.bitPosition !== 0 || !Number.isSafeInteger(reader.position) || reader.position < 0 || reader.position > reader.buffer.length) {
        throw new Error("LZX input reader must be byte-aligned and in bounds");
      }
      const input = new LZXBitReader(reader.buffer.subarray(reader.position));
      const chunks = [];
      try {
        for (let position = 0, frame = 0; position < size; frame++) {
          this.beginFrame(frame);
          const length = Math.min(_LZXDecoder2.FRAME_SIZE, size - position);
          chunks.push(this.readFrame(input, length, frame));
          position += length;
        }
        const output = import_buffer.Buffer.concat(chunks, size);
        reader.position += input.position;
        return output;
      } catch (error) {
        this.reset();
        throw error;
      }
    }
    /**
     * Decode frame buffers from the nearest reset point. startFrame is the
     * absolute 32 KiB frame index, not an index into frames, and must be reset
     * aligned. outputSize is the requested output prefix. For a prefix ending
     * inside a physical frame, supply that frame's actual unpacked length as
     * lastFrameSize (32768 for CHM, including CHM's final padded frame). That
     * whole frame is decoded and Intel-filtered before returning the prefix.
     * Without lastFrameSize, the requested end is treated as the physical end
     * for Intel tail exclusion, retaining support for short CAB frames.
     * State persists within this call, never between calls; errors clear it.
     */
    decodeFrames(frames, outputSize, startFrame = 0, lastFrameSize) {
      this.reset();
      this.checkOutputSize(outputSize);
      const resetFrames = this.resetInterval / _LZXDecoder2.FRAME_SIZE;
      if (!Number.isSafeInteger(startFrame) || startFrame < 0 || startFrame > Math.floor(Number.MAX_SAFE_INTEGER / _LZXDecoder2.FRAME_SIZE) - frames.length || startFrame % resetFrames !== 0) {
        throw new Error(
          "LZX startFrame must be an absolute reset-aligned frame index"
        );
      }
      if (frames.length !== Math.ceil(outputSize / _LZXDecoder2.FRAME_SIZE)) {
        throw new Error("LZX frame count does not match output size");
      }
      const lastRequested = outputSize === 0 ? 0 : outputSize - (frames.length - 1) * _LZXDecoder2.FRAME_SIZE;
      const lastPhysical = lastFrameSize ?? lastRequested;
      if (!Number.isInteger(lastPhysical) || lastPhysical < lastRequested || lastPhysical > _LZXDecoder2.FRAME_SIZE || outputSize === 0 && lastPhysical !== 0) {
        throw new Error("Invalid LZX lastFrameSize");
      }
      const chunks = [];
      let remaining = outputSize;
      try {
        for (let i = 0; i < frames.length; i++) {
          const frame = startFrame + i;
          this.beginFrame(frame);
          const input = new LZXBitReader(frames[i]);
          const length = Math.min(_LZXDecoder2.FRAME_SIZE, remaining);
          const physical = i === frames.length - 1 ? lastPhysical : _LZXDecoder2.FRAME_SIZE;
          const decoded = this.readFrame(
            input,
            physical,
            frame,
            lastFrameSize === void 0
          );
          chunks.push(decoded.subarray(0, length));
          remaining -= length;
        }
        return import_buffer.Buffer.concat(chunks, outputSize);
      } catch (error) {
        this.reset();
        throw error;
      }
    }
    /**
     * Lazily decode a reset-aligned sequence, retaining only the dictionary and
     * current physical frame. Unlike decodeFrames, outputSize is not an aggregate
     * allocation limit. The source must contain exactly ceil(outputSize / 32768)
     * frames; its count and any later errors are checked as iteration advances.
     * Prefix/physical-tail semantics match decodeFrames. Do not interleave other
     * operations on this decoder while iterating. Exhaustion, return() and errors
     * close the source and clear stream state; merely abandoning an iterator does
     * not run its cleanup.
     */
    *iterateFrames(frames, outputSize, startFrame = 0, lastFrameSize) {
      this.reset();
      if (!Number.isSafeInteger(outputSize) || outputSize < 0)
        throw new Error("Invalid LZX output size");
      const count = Math.ceil(outputSize / _LZXDecoder2.FRAME_SIZE);
      const resetFrames = this.resetInterval / _LZXDecoder2.FRAME_SIZE;
      if (!Number.isSafeInteger(startFrame) || startFrame < 0 || startFrame > Math.floor(Number.MAX_SAFE_INTEGER / _LZXDecoder2.FRAME_SIZE) - count || startFrame % resetFrames !== 0)
        throw new Error(
          "LZX startFrame must be an absolute reset-aligned frame index"
        );
      const lastRequested = count === 0 ? 0 : outputSize - (count - 1) * _LZXDecoder2.FRAME_SIZE;
      const lastPhysical = lastFrameSize ?? lastRequested;
      if (!Number.isInteger(lastPhysical) || lastPhysical < lastRequested || lastPhysical > _LZXDecoder2.FRAME_SIZE || count === 0 && lastPhysical !== 0)
        throw new Error("Invalid LZX lastFrameSize");
      let index = 0;
      try {
        for (const bytes of frames) {
          if (index >= count)
            throw new Error("LZX frame count does not match output size");
          const frame = startFrame + index;
          this.beginFrame(frame);
          const requested = index === count - 1 ? lastRequested : _LZXDecoder2.FRAME_SIZE;
          const physical = index === count - 1 ? lastPhysical : _LZXDecoder2.FRAME_SIZE;
          const decoded = this.readFrame(
            new LZXBitReader(bytes),
            physical,
            frame,
            lastFrameSize === void 0
          );
          index++;
          yield decoded.subarray(0, requested);
        }
        if (index !== count)
          throw new Error("LZX frame count does not match output size");
      } finally {
        this.reset();
      }
    }
    /** Clear all stream state, including the dictionary and delta code lengths. */
    reset() {
      this.window.reset();
      this.mainLengths.fill(0);
      this.lengthLengths.fill(0);
      this.mainTree = this.lengthTree = this.alignedTree = null;
      this.recentOffsets = [1, 1, 1];
      this.headerRead = false;
      this.intelFileSize = 0;
      this.intelStarted = false;
      this.blockType = 0;
      this.blockRemaining = 0;
      this.oddRawPadding = false;
      this.historySize = 0;
    }
    validate() {
      return Number.isInteger(this.windowSize) && this.windowSize >= 32768 && this.windowSize <= 2097152 && Number.isInteger(Math.log2(this.windowSize)) && Number.isSafeInteger(this.resetInterval) && this.resetInterval > 0 && this.resetInterval % _LZXDecoder2.FRAME_SIZE === 0;
    }
    getStatus() {
      return [
        `\u7A97\u53E3\u5927\u5C0F: ${this.windowSize} \u5B57\u8282`,
        `\u91CD\u7F6E\u95F4\u9694: ${this.resetInterval} \u5B57\u8282`,
        this.window.getStatus()
      ].join("\n");
    }
    checkOutputSize(size) {
      if (!Number.isSafeInteger(size) || size < 0 || size > _LZXDecoder2.MAX_OUTPUT_SIZE) {
        throw new Error(
          `Invalid LZX output size (maximum ${_LZXDecoder2.MAX_OUTPUT_SIZE} bytes)`
        );
      }
    }
    beginFrame(frame) {
      if (frame % (this.resetInterval / _LZXDecoder2.FRAME_SIZE) === 0) {
        if (this.blockRemaining !== 0)
          throw new Error("LZX block crosses a reset boundary");
        this.reset();
      }
    }
    readFrame(reader, size, frame, allowPrefixMatch = true) {
      if (!this.headerRead) {
        if (reader.read(1)) {
          this.intelFileSize = reader.read(16) * 65536 + reader.read(16) | 0;
        }
        this.headerRead = true;
      }
      const output = import_buffer.Buffer.alloc(size);
      let position = 0;
      while (position < size) {
        if (this.blockRemaining === 0) this.readBlockHeader(reader);
        if (this.blockType === 3) {
          const count = Math.min(this.blockRemaining, size - position);
          const bytes = reader.readRaw(count);
          output.set(bytes, position);
          for (const byte of bytes) this.writeByte(byte);
          position += count;
          this.blockRemaining -= count;
          continue;
        }
        const symbol = this.mainTree.decode(reader);
        if (symbol < 256) {
          output[position++] = symbol;
          this.writeByte(symbol);
          this.blockRemaining--;
        } else {
          const { offset, length } = this.readMatch(reader, symbol);
          const frameLimit = allowPrefixMatch ? _LZXDecoder2.FRAME_SIZE : size;
          if (length > this.blockRemaining || length > frameLimit - position) {
            throw new Error("LZX match exceeds block or frame boundary");
          }
          if (offset <= 0 || offset > this.historySize) {
            throw new Error("LZX match offset exceeds available history");
          }
          for (let i = 0; i < length; i++) {
            const byte = this.window.readBackByte(offset);
            if (position < size) output[position] = byte;
            position++;
            this.writeByte(byte);
          }
          this.blockRemaining -= length;
        }
      }
      reader.alignFrame();
      if (this.blockRemaining === 0 && this.oddRawPadding && reader.remainingBytes > 0) {
        reader.readRaw(1);
        this.oddRawPadding = false;
      }
      this.translateIntel(output, frame);
      return output;
    }
    writeByte(byte) {
      this.window.writeByte(byte);
      this.historySize = Math.min(this.windowSize, this.historySize + 1);
    }
    readBlockHeader(reader) {
      if (this.oddRawPadding) {
        reader.readRaw(1);
        this.oddRawPadding = false;
      }
      this.blockType = reader.read(3);
      this.blockRemaining = reader.read(16) * 256 + reader.read(8);
      if (this.blockRemaining === 0) throw new Error("Zero-length LZX block");
      if (this.blockType === 3) {
        this.intelStarted = true;
        reader.alignUncompressed();
        this.recentOffsets = [
          reader.readUInt32LE(),
          reader.readUInt32LE(),
          reader.readUInt32LE()
        ];
        if (this.recentOffsets.some(
          (offset) => offset === 0 || offset > this.windowSize
        )) {
          throw new Error("Invalid LZX uncompressed repeated offset");
        }
        this.oddRawPadding = (this.blockRemaining & 1) !== 0;
        return;
      }
      if (this.blockType !== 1 && this.blockType !== 2) {
        throw new Error(`Invalid LZX block type: ${this.blockType}`);
      }
      this.alignedTree = this.blockType === 2 ? new CanonicalTree(Array.from({ length: 8 }, () => reader.read(3))) : null;
      this.readLengths(reader, this.mainLengths, 0, 256);
      this.readLengths(reader, this.mainLengths, 256, this.mainLengths.length);
      this.mainTree = new CanonicalTree(this.mainLengths);
      if (this.mainLengths[232] !== 0) this.intelStarted = true;
      this.readLengths(reader, this.lengthLengths, 0, 249);
      this.lengthTree = new CanonicalTree(this.lengthLengths, true);
    }
    readLengths(reader, lengths, first, end) {
      const pretree = new CanonicalTree(
        Array.from({ length: 20 }, () => reader.read(4))
      );
      let position = first;
      while (position < end) {
        const symbol = pretree.decode(reader);
        if (symbol <= 16) {
          lengths[position] = (lengths[position] - symbol + 17) % 17;
          position++;
          continue;
        }
        let count;
        let value = 0;
        if (symbol === 17) {
          count = reader.read(4) + 4;
        } else if (symbol === 18) {
          count = reader.read(5) + 20;
        } else {
          count = reader.read(1) + 4;
          const delta = pretree.decode(reader);
          if (delta > 16)
            throw new Error("Invalid LZX repeated code-length delta");
          value = (lengths[position] - delta + 17) % 17;
        }
        if (count > end - position)
          throw new Error("LZX code-length run exceeds tree range");
        lengths.fill(value, position, position + count);
        position += count;
      }
    }
    readMatch(reader, symbol) {
      const match = symbol - 256;
      const slot = Math.floor(match / 8);
      let length = match & 7;
      if (length === 7) length += this.lengthTree.decode(reader);
      length += 2;
      let offset;
      if (slot < 3) {
        offset = this.recentOffsets[slot];
        if (slot !== 0) {
          this.recentOffsets[slot] = this.recentOffsets[0];
          this.recentOffsets[0] = offset;
        }
      } else {
        const extra = this.extraBits[slot];
        offset = this.positionBases[slot] - 2;
        if (this.blockType === 2 && extra >= 3) {
          offset += reader.read(extra - 3) * 8 + this.alignedTree.decode(reader);
        } else {
          offset += reader.read(extra);
        }
        this.recentOffsets = [
          offset,
          this.recentOffsets[0],
          this.recentOffsets[1]
        ];
      }
      return { offset, length };
    }
    translateIntel(output, frame) {
      const frameInReset = frame % (this.resetInterval / _LZXDecoder2.FRAME_SIZE);
      if (!this.intelStarted || !this.intelFileSize || frameInReset >= 32768 || output.length <= 10)
        return;
      const framePosition = frameInReset * _LZXDecoder2.FRAME_SIZE;
      for (let i = 0; i < output.length - 10; i++) {
        if (output[i] !== 232) continue;
        const position = framePosition + i;
        const absolute = output.readInt32LE(i + 1);
        if (absolute >= -position && absolute < this.intelFileSize) {
          const relative = absolute >= 0 ? absolute - position : absolute + this.intelFileSize;
          output.writeInt32LE(relative | 0, i + 1);
        }
        i += 4;
      }
    }
  };
  _LZXDecoder.FRAME_SIZE = 32768;
  _LZXDecoder.MAX_OUTPUT_SIZE = 256 * 1024 * 1024;
  _LZXDecoder.ALIGNED_NUM_ELEMENTS = 8;
  var LZXDecoder = _LZXDecoder;
  init_browser_buffer();
  init_browser_buffer();
  function filterFiles(files, pattern) {
    const regex = globToRegExp(pattern);
    return files.filter((file) => regex.test(file));
  }
  function globToRegExp(pattern) {
    const rooted = pattern.includes("/");
    const glob = rooted ? pattern.replace(/^\/+/, "") : pattern;
    let source = rooted ? "^/?" : "(?:^|/)";
    for (let i = 0; i < glob.length; i++) {
      const char = glob[i];
      if (char === "*") {
        if (glob[i + 1] === "*") {
          while (glob[i + 1] === "*") i++;
          if (glob[i + 1] === "/") {
            source += "(?:.*/)?";
            i++;
          } else {
            source += ".*";
          }
        } else {
          source += "[^/]*";
        }
      } else if (char === "?") {
        source += "[^/]";
      } else {
        source += /[\\^$.*+?()[\]{}|]/.test(char) ? `\\${char}` : char;
      }
    }
    return new RegExp(`${source}$`, "i");
  }
  var CHMFileManager = class {
    constructor(parsedCHM) {
      this.parsedCHM = parsedCHM;
    }
    /**
     * 检查文件是否存在
     * @param fileName 文件名
     * @returns 是否存在
     */
    fileExists(fileName) {
      return this.findFileEntry(fileName) !== null;
    }
    /**
     * 获取文件信息（不读取内容）
     * @param fileName 文件名
     * @returns 文件信息
     */
    getFileInfo(fileName) {
      return this.findFileEntry(fileName);
    }
    /**
     * 获取所有文件列表
     * @returns 文件名数组
     */
    getFileList() {
      return Array.from(this.parsedCHM.directory.entries.keys());
    }
    /** User-visible files only; keep getFileList available for internal streams. */
    getUserFileList() {
      return this.getFileList().filter((name) => {
        const relative = name.replace(/^\/+/, "");
        return relative.length > 0 && !/[\\/]$/.test(name) && !/^::dataspace(?:\/|$)/i.test(relative) && !/^[#$]/.test(relative);
      });
    }
    /**
     * 按类型过滤文件
     * @param extension 文件扩展名
     * @returns 过滤后的文件名数组
     */
    getFilesByType(extension) {
      const normalizedExt = extension.toLowerCase();
      return this.getFileList().filter(
        (fileName) => fileName.toLowerCase().endsWith(normalizedExt)
      );
    }
    /**
     * 查找文件条目
     * @param fileName 文件名
     * @returns 文件条目
     */
    findFileEntry(fileName) {
      let entry = this.parsedCHM.directory.entries.get(fileName);
      if (entry) {
        return entry;
      }
      const normalizedName = this.normalizePath(fileName);
      entry = this.parsedCHM.directory.entries.get(normalizedName);
      if (entry) {
        return entry;
      }
      for (const [entryName, entryData] of this.parsedCHM.directory.entries) {
        if (this.normalizePath(entryName).toLowerCase() === normalizedName.toLowerCase()) {
          return entryData;
        }
      }
      return null;
    }
    /**
     * 标准化文件路径
     * @param path 原始路径
     * @returns 标准化后的路径
     */
    normalizePath(path) {
      path = path.replace(/\\/g, "/");
      if (!path.startsWith("/")) {
        path = `/${path}`;
      }
      path = path.replace(/\/+/g, "/");
      return path;
    }
    /**
     * 获取文件扩展名
     * @param fileName 文件名
     * @returns 扩展名
     */
    getFileExtension(fileName) {
      const lastDot = fileName.lastIndexOf(".");
      if (lastDot === -1) {
        return "\u65E0\u6269\u5C55\u540D";
      }
      return fileName.substring(lastDot + 1).toLowerCase();
    }
    /**
     * 按模式搜索文件
     * @param pattern 搜索模式（支持通配符 *）
     * @returns 匹配的文件名数组
     */
    searchFiles(pattern) {
      return filterFiles(this.getFileList(), pattern);
    }
    /**
     * 获取目录结构
     * @returns 目录结构映射
     */
    getDirectoryStructure() {
      const structure = /* @__PURE__ */ new Map();
      for (const fileName of this.getFileList()) {
        const dir = fileName.substring(0, fileName.lastIndexOf("/")) || "/";
        const files = structure.get(dir) || [];
        files.push(fileName);
        structure.set(dir, files);
      }
      return structure;
    }
  };
  var FileReconstructor = class {
    constructor(parsedCHM, options = {}) {
      this.parsedCHM = parsedCHM;
      this.cache = /* @__PURE__ */ new Map();
      this.cacheBytes = 0;
      this.hits = 0;
      this.misses = 0;
      this.fileManager = new CHMFileManager(parsedCHM);
      this.maxOutputBytes = options.maxOutputBytes ?? LZXDecoder.MAX_OUTPUT_SIZE;
      if (!Number.isSafeInteger(this.maxOutputBytes) || this.maxOutputBytes < 0)
        throw new Error("maxOutputBytes must be a non-negative safe integer");
      this.maxCacheBytes = 0;
      this.setCacheLimit(options.maxCacheBytes ?? 8 * 1024 * 1024);
    }
    reconstructFile(fileName, reader) {
      const entry = this.requireEntry(fileName);
      const data = this.reconstructRange(fileName, reader);
      return {
        name: entry.name,
        data,
        isCompressed: entry.section === 1,
        originalSize: entry.length,
        compressedSize: entry.section === 1 ? null : entry.length
      };
    }
    reconstructRange(fileName, reader, start = 0, end) {
      var _a, _b;
      (_b = (_a = asByteSource(reader)).validate) == null ? void 0 : _b.call(_a);
      const entry = this.requireEntry(fileName);
      const limit = end ?? entry.length;
      if (!Number.isSafeInteger(start) || !Number.isSafeInteger(limit) || start < 0 || limit < start || limit > entry.length) {
        throw new RangeError(
          `Invalid file range [${start}, ${limit}) for ${entry.name}`
        );
      }
      const length = limit - start;
      if (length > this.maxOutputBytes)
        throw new RangeError(
          "Requested output exceeds maxOutputBytes; use a range or stream"
        );
      if (length === 0) return import_buffer.Buffer.alloc(0);
      if (entry.section === 0) {
        const itsf = this.parsedCHM.header.itsf;
        const base = itsf.version === 3 ? itsf.unknown4 : checkedEnd(
          itsf.directoryOffset,
          itsf.directoryLength,
          "ITSF data base"
        );
        const absolute = checkedEnd(
          checkedEnd(base, entry.offset, entry.name),
          start,
          entry.name
        );
        const source = asByteSource(reader);
        requireSourceRange(source, absolute, length, entry.name);
        return import_buffer.Buffer.from(source.read(absolute, length));
      }
      if (entry.section !== 1)
        throw new Error(`Unsupported CHM section: ${entry.section}`);
      const table = this.parsedCHM.resetTable;
      const frameSize = table.blockSize;
      const resetBytes = this.parsedCHM.header.lzxc.resetInterval;
      if (frameSize !== LZXDecoder.FRAME_SIZE || !Number.isSafeInteger(resetBytes) || resetBytes <= 0 || resetBytes % frameSize !== 0 || resetBytes > LZXDecoder.MAX_OUTPUT_SIZE)
        throw new Error("Invalid or excessively large LZX reset interval");
      const absoluteStart = checkedEnd(entry.offset, start, entry.name);
      const absoluteEnd = checkedEnd(entry.offset, limit, entry.name);
      if (absoluteEnd > table.uncompressedLength)
        throw new Error(`File range exceeds LZX stream: ${entry.name}`);
      const output = import_buffer.Buffer.alloc(length);
      let written = 0;
      for (let group = Math.floor(absoluteStart / resetBytes) * resetBytes; group < absoluteEnd; group += resetBytes) {
        const groupSize = Math.min(resetBytes, table.uncompressedLength - group);
        if (groupSize > this.maxCacheBytes) {
          this.misses++;
          const from2 = Math.max(absoluteStart, group) - entry.offset;
          const to2 = Math.min(absoluteEnd, group + groupSize) - entry.offset;
          for (const chunk of this.iterateFileChunks(
            fileName,
            reader,
            64 * 1024,
            from2,
            to2
          )) {
            chunk.copy(output, written);
            written += chunk.length;
          }
          continue;
        }
        const data = this.readResetGroup(group, reader);
        const from = Math.max(absoluteStart, group) - group;
        const to = Math.min(absoluteEnd, group + data.length) - group;
        if (to <= from)
          throw new Error("LZX reset group does not cover requested bytes");
        data.copy(output, written, from, to);
        written += to - from;
      }
      if (written !== length) throw new Error("Incomplete file reconstruction");
      return output;
    }
    /**
     * Sequential, cache-independent reconstruction of a file-relative [start, end)
     * range (default: the whole file). Each physical frame from the nearest reset
     * before start through the range end is decoded once, including any prefix
     * needed for history and the last frame's physical Intel E8 tail. Returned
     * buffers are owned copies, at most min(chunkSize, maxOutputBytes) bytes.
     * Validation/I/O is lazy; callers must exhaust or return() the generator to
     * release its decoder and source references. The reader cursor is unchanged.
     */
    *iterateFileChunks(fileName, reader, chunkSize, start = 0, end) {
      var _a;
      if (!Number.isSafeInteger(chunkSize) || chunkSize <= 0)
        throw new RangeError("chunkSize must be a positive safe integer");
      const source = asByteSource(reader);
      (_a = source.validate) == null ? void 0 : _a.call(source);
      const entry = this.requireEntry(fileName);
      const until = end ?? entry.length;
      if (!Number.isSafeInteger(start) || !Number.isSafeInteger(until) || start < 0 || until < start || until > entry.length)
        throw new RangeError(
          `Invalid file range [${start}, ${until}) for ${entry.name}`
        );
      const length = until - start;
      if (length === 0) return;
      if (entry.section !== 0 && entry.section !== 1)
        throw new Error(`Unsupported CHM section: ${entry.section}`);
      const absoluteStart = checkedEnd(entry.offset, start, entry.name);
      const absoluteEnd = checkedEnd(entry.offset, until, entry.name);
      if (this.maxOutputBytes === 0)
        throw new RangeError("Requested output exceeds maxOutputBytes");
      const limit = Math.min(chunkSize, this.maxOutputBytes);
      if (entry.section === 0) {
        const itsf = this.parsedCHM.header.itsf;
        const base = itsf.version === 3 ? itsf.unknown4 : checkedEnd(
          itsf.directoryOffset,
          itsf.directoryLength,
          "ITSF data base"
        );
        const absolute = checkedEnd(base, absoluteStart, entry.name);
        const source2 = asByteSource(reader);
        requireSourceRange(source2, absolute, length, entry.name);
        for (let position = 0; position < length; ) {
          const size = Math.min(limit, length - position);
          yield import_buffer.Buffer.from(source2.read(absolute + position, size));
          position += size;
        }
        return;
      }
      const table = this.parsedCHM.resetTable;
      const frameSize = LZXDecoder.FRAME_SIZE;
      const resetBytes = this.parsedCHM.header.lzxc.resetInterval;
      if (table.blockSize !== frameSize || !Number.isSafeInteger(resetBytes) || resetBytes <= 0 || resetBytes % frameSize !== 0)
        throw new Error("Invalid LZX reset interval or frame size");
      if (absoluteEnd > checkedEnd(table.uncompressedLength, 0, "LZX stream"))
        throw new Error(`File range exceeds LZX stream: ${entry.name}`);
      const startFrame = Math.floor(absoluteStart / resetBytes) * resetBytes / frameSize;
      const endFrame = Math.ceil(absoluteEnd / frameSize);
      const compressed = this.iterateCompressedFrames(
        reader,
        startFrame,
        endFrame
      );
      yield* this.iterateDecodedChunks(
        new LZXDecoder(this.parsedCHM.header.lzxc).iterateFrames(
          compressed,
          absoluteEnd - startFrame * frameSize,
          startFrame,
          frameSize
        ),
        source,
        absoluteStart - startFrame * frameSize,
        length,
        limit
      );
    }
    *iterateDecodedChunks(decoded, source, skip, remaining, limit) {
      var _a;
      let chunk;
      let filled = 0;
      const takeChunk = () => {
        const ready = chunk;
        chunk = void 0;
        filled = 0;
        return ready;
      };
      for (const frame of decoded) {
        let position = Math.min(skip, frame.length);
        skip -= position;
        while (position < frame.length) {
          chunk ?? (chunk = import_buffer.Buffer.alloc(Math.min(limit, remaining)));
          const count = Math.min(chunk.length - filled, frame.length - position);
          frame.copy(chunk, filled, position, position + count);
          filled += count;
          position += count;
          remaining -= count;
          if (filled === chunk.length) {
            (_a = source.validate) == null ? void 0 : _a.call(source);
            yield takeChunk();
          }
        }
      }
      if (remaining !== 0) throw new Error("Incomplete file reconstruction");
    }
    *iterateCompressedFrames(reader, start, end) {
      for (let index = start; index < end; index++)
        yield this.readCompressedFrame(index, reader);
    }
    readCompressedFrame(index, reader) {
      var _a, _b;
      const table = this.parsedCHM.resetTable;
      const offset = (_a = table.entries[index]) == null ? void 0 : _a.compressedLength;
      const next = ((_b = table.entries[index + 1]) == null ? void 0 : _b.compressedLength) ?? table.compressedLength;
      if (offset === void 0 || !Number.isSafeInteger(offset) || !Number.isSafeInteger(next) || offset < 0 || next <= offset || next > table.compressedLength)
        throw new Error(`Invalid LZX frame offsets at ${index}`);
      const absolute = checkedEnd(
        this.parsedCHM.contentOffset,
        offset,
        "LZX frame"
      );
      const source = asByteSource(reader);
      requireSourceRange(source, absolute, next - offset, "LZX frame");
      return source.read(absolute, next - offset);
    }
    readResetGroup(group, reader) {
      const cached = this.cache.get(group);
      if (cached) {
        this.hits++;
        this.cache.delete(group);
        this.cache.set(group, cached);
        return cached;
      }
      this.misses++;
      const table = this.parsedCHM.resetTable;
      const size = Math.min(
        this.parsedCHM.header.lzxc.resetInterval,
        table.uncompressedLength - group
      );
      if (size <= 0) throw new Error("LZX reset group is outside the stream");
      const startFrame = group / LZXDecoder.FRAME_SIZE;
      const frameCount = Math.ceil(size / LZXDecoder.FRAME_SIZE);
      const frames = this.iterateCompressedFrames(
        reader,
        startFrame,
        startFrame + frameCount
      );
      const data = import_buffer.Buffer.alloc(size);
      let position = 0;
      for (const frame of new LZXDecoder(
        this.parsedCHM.header.lzxc
      ).iterateFrames(frames, size, startFrame, LZXDecoder.FRAME_SIZE)) {
        frame.copy(data, position);
        position += frame.length;
      }
      if (position !== size) throw new Error("Incomplete LZX reset group");
      if (data.length <= this.maxCacheBytes) {
        this.cache.set(group, data);
        this.cacheBytes += data.length;
        this.evict();
      }
      return data;
    }
    reconstructFiles(fileNames, reader) {
      return new Map(
        fileNames.map((name) => [name, this.reconstructFile(name, reader)])
      );
    }
    reconstructAllFiles(reader) {
      return this.reconstructFiles(this.fileManager.getFileList(), reader);
    }
    validateFile(file) {
      return import_buffer.Buffer.isBuffer(file.data) && file.data.length === file.originalSize;
    }
    clearCache() {
      this.cache.clear();
      this.cacheBytes = 0;
      this.hits = this.misses = 0;
    }
    setCacheLimit(bytes) {
      if (!Number.isSafeInteger(bytes) || bytes < 0)
        throw new RangeError("Cache limit must be a non-negative safe integer");
      this.maxCacheBytes = bytes;
      this.evict();
    }
    getCacheStats() {
      return {
        entries: this.cache.size,
        bytes: this.cacheBytes,
        hits: this.hits,
        misses: this.misses,
        maxBytes: this.maxCacheBytes
      };
    }
    evict() {
      while (this.cacheBytes > this.maxCacheBytes && this.cache.size > 0) {
        const key = this.cache.keys().next().value;
        this.cacheBytes -= this.cache.get(key).length;
        this.cache.delete(key);
      }
    }
    requireEntry(name) {
      const entry = this.fileManager.findFileEntry(name);
      if (!entry) throw new Error(`\u6587\u4EF6\u672A\u627E\u5230: ${name}`);
      return entry;
    }
  };
  init_browser_buffer();
  var CacheStrategy = {
    None: "none",
    LRU: "lru"
  };
  init_browser_buffer();
  var ENTITIES = {
    amp: "&",
    lt: "<",
    gt: ">",
    quot: '"',
    apos: "'",
    nbsp: "\xA0",
    copy: "\xA9",
    reg: "\xAE",
    trade: "\u2122",
    hellip: "\u2026",
    ndash: "\u2013",
    mdash: "\u2014",
    lsquo: "\u2018",
    rsquo: "\u2019",
    ldquo: "\u201C",
    rdquo: "\u201D",
    bull: "\u2022",
    middot: "\xB7",
    laquo: "\xAB",
    raquo: "\xBB",
    ensp: "\u2002",
    emsp: "\u2003"
  };
  var LATIN_ENTITIES = "nbsp iexcl cent pound curren yen brvbar sect uml copy ordf laquo not shy reg macr deg plusmn sup2 sup3 acute micro para middot cedil sup1 ordm raquo frac14 frac12 frac34 iquest Agrave Aacute Acirc Atilde Auml Aring AElig Ccedil Egrave Eacute Ecirc Euml Igrave Iacute Icirc Iuml ETH Ntilde Ograve Oacute Ocirc Otilde Ouml times Oslash Ugrave Uacute Ucirc Uuml Yacute THORN szlig agrave aacute acirc atilde auml aring aelig ccedil egrave eacute ecirc euml igrave iacute icirc iuml eth ntilde ograve oacute ocirc otilde ouml divide oslash ugrave uacute ucirc uuml yacute thorn yuml".split(" ");
  LATIN_ENTITIES.forEach((name, index) => {
    ENTITIES[name] = String.fromCharCode(160 + index);
  });
  function lookup(map, key) {
    return Object.prototype.hasOwnProperty.call(map, key) ? map[key] : void 0;
  }
  function decodeEntities(text) {
    return text.replace(
      /&(#x[\da-f]+|#\d+|[a-z][\da-z]+);/gi,
      (original, entity) => {
        var _a;
        if (!entity.startsWith("#"))
          return lookup(ENTITIES, entity) ?? lookup(ENTITIES, entity.toLowerCase()) ?? original;
        const hex = ((_a = entity[1]) == null ? void 0 : _a.toLowerCase()) === "x";
        const code = Number.parseInt(entity.slice(hex ? 2 : 1), hex ? 16 : 10);
        return code > 0 && code <= 1114111 && !(code >= 55296 && code <= 57343) ? String.fromCodePoint(code) : "\uFFFD";
      }
    );
  }
  function attributes(tag) {
    const result = /* @__PURE__ */ Object.create(null);
    const expression = /([^\s=<>/]+)\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/g;
    for (const match of tag.matchAll(expression)) {
      result[match[1].toLowerCase()] = decodeEntities(
        match[2] ?? match[3] ?? match[4]
      );
    }
    return result;
  }
  function normalizePath(path) {
    if (typeof path !== "string" || path.includes("\0"))
      throw new Error("Invalid CHM path");
    const source = path.replace(/\\/g, "/");
    const internal = source.replace(/^\/+/, "").startsWith("::");
    const parts = [];
    for (const part of source.split("/")) {
      if (!part || part === ".") continue;
      if (part === "..") {
        if (!parts.length)
          throw new Error(`CHM path escapes archive root: ${path}`);
        parts.pop();
      } else parts.push(part);
    }
    const normalized = `${internal ? "" : "/"}${parts.join("/")}`;
    return source.endsWith("/") && parts.length ? `${normalized}/` : normalized;
  }
  function escapeRegExp(text) {
    return text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  }
  function globExpression(pattern) {
    const source = pattern.replace(/\\/g, "/").replace(/^\/+/, "");
    let regex = "";
    let braceDepth = 0;
    for (let i = 0; i < source.length; i++) {
      const character = source[i];
      if (character === "*") {
        if (source[i + 1] === "*") {
          i++;
          if (source[i + 1] === "/") {
            regex += "(?:.*/)?";
            i++;
          } else regex += ".*";
        } else regex += "[^/]*";
      } else if (character === "?") regex += "[^/]";
      else if (character === "[") {
        const end = source.indexOf("]", i + 1);
        const content = source.slice(i + 1, end);
        if (end > i + 1 && !/[\\[]/.test(content)) {
          const body = content.startsWith("!") ? `^${content.slice(1)}` : content;
          regex += `(?!/)[${body}]`;
          i = end;
        } else regex += "\\[";
      } else if (character === "{") {
        regex += "(?:";
        braceDepth++;
      } else if (character === "}" && braceDepth) {
        regex += ")";
        braceDepth--;
      } else if (character === "," && braceDepth) regex += "|";
      else regex += escapeRegExp(character);
    }
    if (braceDepth) throw new Error(`Unclosed brace in glob: ${pattern}`);
    try {
      return new RegExp(`^${regex}$`, "i");
    } catch {
      throw new Error(`Invalid glob: ${pattern}`);
    }
  }
  function encodingLabel(encoding) {
    const lower = encoding.toLowerCase().replace(/[_-]/g, "");
    const aliases = {
      utf8: "utf-8",
      utf16le: "utf-16le",
      ucs2: "utf-16le",
      utf16be: "utf-16be",
      binary: "windows-1252",
      latin1: "windows-1252"
    };
    return lookup(aliases, lower) ?? encoding;
  }
  function languageEncoding(languageId) {
    if ((languageId & 1023) === 4)
      return [1028, 3076, 5124].includes(languageId & 65535) ? "big5" : "gbk";
    if ((languageId & 1023) === 17) return "shift_jis";
    if ((languageId & 1023) === 18) return "euc-kr";
    if ((languageId & 1023) === 25) return "windows-1251";
    return "windows-1252";
  }
  function decodeText(data, encoding, fallback = "windows-1252") {
    let label = encoding;
    if (data[0] === 239 && data[1] === 187 && data[2] === 191) label = "utf-8";
    else if (data[0] === 255 && data[1] === 254) label = "utf-16le";
    else if (data[0] === 254 && data[1] === 255) label = "utf-16be";
    if (!label) {
      try {
        return new TextDecoder("utf-8", { fatal: true }).decode(data);
      } catch {
        label = fallback;
      }
    }
    return new TextDecoder(encodingLabel(label)).decode(data).replace(/^\ufeff/, "");
  }
  function htmlEncoding(data) {
    var _a, _b;
    const head = data.subarray(0, 4096).toString("latin1");
    for (const tag of head.match(/<meta\b[^>]*>/gi) ?? []) {
      const attr = attributes(tag);
      if (attr.charset) return attr.charset.trim();
      const charset = (_b = (_a = attr.content) == null ? void 0 : _a.match(/charset\s*=\s*([^\s;"']+)/i)) == null ? void 0 : _b[1];
      if (charset) return charset;
    }
    return void 0;
  }
  var MIME = {
    html: "text/html",
    htm: "text/html",
    hhc: "text/html",
    hhk: "text/html",
    txt: "text/plain",
    md: "text/markdown",
    css: "text/css",
    js: "text/javascript",
    mjs: "text/javascript",
    json: "application/json",
    xml: "application/xml",
    svg: "image/svg+xml",
    png: "image/png",
    jpg: "image/jpeg",
    jpeg: "image/jpeg",
    gif: "image/gif",
    webp: "image/webp",
    ico: "image/x-icon",
    bmp: "image/bmp",
    pdf: "application/pdf",
    woff: "font/woff",
    woff2: "font/woff2",
    ttf: "font/ttf",
    mp3: "audio/mpeg",
    wav: "audio/wav",
    mp4: "video/mp4",
    zip: "application/zip"
  };
  function mimeType(path) {
    var _a;
    return lookup(MIME, ((_a = /\.([^./]+)$/.exec(path)) == null ? void 0 : _a[1].toLowerCase()) ?? "") ?? "application/octet-stream";
  }
  init_browser_buffer();
  var TAGS = /<!--[\s\S]*?-->|<(?:"[^"]*"|'[^']*'|[^'">])*>/g;
  function parseSitemap(html, resolve) {
    var _a;
    const roots = [];
    const stack = [roots];
    let pending;
    function commit() {
      if (!pending) return;
      if (pending.name || pending.local) {
        stack[stack.length - 1].push({
          name: pending.name ?? pending.local,
          local: pending.local ? resolve(pending.local) : "",
          level: 0
        });
      }
      pending = void 0;
    }
    const source = html.replace(/<(script|style)\b[^>]*>[\s\S]*?<\/\1\s*>/gi, "");
    for (const match of source.matchAll(TAGS)) {
      const tag = match[0];
      if (tag.startsWith("<!--")) continue;
      const name = (_a = /^<\s*(\/?\w+)/.exec(tag)) == null ? void 0 : _a[1].toLowerCase();
      if (name === "object") {
        commit();
        const type = attributes(tag).type;
        if (!type || type.toLowerCase() === "text/sitemap")
          pending = /* @__PURE__ */ Object.create(null);
      } else if (name === "param" && pending) {
        const attr = attributes(tag);
        if (attr.name && attr.value !== void 0)
          pending[attr.name.toLowerCase()] = attr.value;
      } else if (name === "/object" || name === "li" || name === "/li") commit();
      else if (name === "ul") {
        commit();
        const current = stack[stack.length - 1];
        const parent = current[current.length - 1];
        if (parent) {
          parent.children ?? (parent.children = []);
          stack.push(parent.children);
        } else stack.push(current);
      } else if (name === "/ul") {
        commit();
        if (stack.length > 1) stack.pop();
      }
    }
    commit();
    const queue = roots.map((node) => ({ node, level: 0 }));
    for (let i = 0; i < queue.length; i++) {
      const { node, level } = queue[i];
      node.level = level;
      for (const child of node.children ?? [])
        queue.push({ node: child, level: level + 1 });
    }
    return roots;
  }
  function parseLinks(html, resolve) {
    const result = [];
    const source = html.replace(
      /<!--[\s\S]*?-->|<(script|style)\b[^>]*>[\s\S]*?<\/\1\s*>/gi,
      ""
    );
    const expression = /<a\b((?:"[^"]*"|'[^']*'|[^'">])*)>([\s\S]*?)<\/a\s*>|<link\b((?:"[^"]*"|'[^']*'|[^'">])*)>/gi;
    for (const match of source.matchAll(expression)) {
      const attr = attributes(match[1] ?? match[3]);
      if (!attr.href || /^(?:javascript|data|vbscript):/i.test(attr.href.trim()))
        continue;
      result.push({
        name: decodeEntities((match[2] ?? "").replace(/<[^>]*>/g, "")).trim() || attr.title || attr.rel || attr.href,
        href: attr.href,
        local: resolve(attr.href),
        ...attr.rel ? { rel: attr.rel } : {}
      });
    }
    return result;
  }
  var DEFAULT_CACHE_BYTES = 8 * 1024 * 1024;
  var DEFAULT_FILE_SIZE = 256 * 1024 * 1024;
  var STREAM_CHUNK_BYTES = 64 * 1024;
  var MAX_DIRECTORY_DEPTH = 1024;
  var MAX_DIRECTORY_COUNT = 1e5;
  var MAX_DIRECTORY_PATH_CHARS = 8 * 1024 * 1024;
  function isInternalPath(path) {
    const relative = normalizePath(path).replace(/^\/+/, "");
    return /^[#$]/.test(relative) || /^::dataspace(?:\/|$)/i.test(relative);
  }
  function nonnegative(value, name) {
    if (!Number.isSafeInteger(value) || value < 0)
      throw new RangeError(`${name} must be a non-negative safe integer`);
    return value;
  }
  var CHMArchive = class {
    /** A byte source transfers ownership, including close(), even if parsing fails. */
    constructor(input, options = {}) {
      var _a, _b, _c, _d, _e;
      this.activeStreams = /* @__PURE__ */ new Set();
      this.paths = /* @__PURE__ */ new Map();
      this.cache = /* @__PURE__ */ new Map();
      this.cacheBytes = 0;
      this.cacheHits = 0;
      this.cacheMisses = 0;
      this.preloadOrder = [];
      this.preloadIndices = /* @__PURE__ */ new Map();
      this.preloadQueue = [];
      this.preloadPrevious = -1;
      this.preloadTransitions = 0;
      this.source = input instanceof Uint8Array || input instanceof ArrayBuffer ? new MemoryByteSource(
        import_buffer.Buffer.from(
          input instanceof Uint8Array ? input : new Uint8Array(input)
        )
      ) : input;
      try {
        this.maxCacheBytes = nonnegative(
          options.maxCacheBytes ?? DEFAULT_CACHE_BYTES,
          "maxCacheBytes"
        );
        this.maxFileSize = nonnegative(
          options.maxFileSize ?? DEFAULT_FILE_SIZE,
          "maxFileSize"
        );
        this.defaultEncoding = options.defaultEncoding;
        this.strategy = options.cacheStrategy ?? CacheStrategy.LRU;
        this.validateStrategy(this.strategy);
        if (options.readAhead !== void 0 && typeof options.readAhead !== "boolean")
          throw new TypeError("readAhead must be a boolean");
        if (options.adaptivePreload !== void 0) {
          const config = options.adaptivePreload;
          if (!config || typeof config !== "object" || Array.isArray(config))
            throw new TypeError("adaptivePreload must be an options object");
          nonnegative(config.maxFiles, "adaptivePreload.maxFiles");
          nonnegative(config.maxBytes, "adaptivePreload.maxBytes");
          if (config.maxFiles < 1 || config.maxFiles > 32 || config.maxBytes < 1)
            throw new RangeError(
              "adaptivePreload requires maxFiles in [1, 32] and positive maxBytes"
            );
          this.adaptivePreload = {
            maxFiles: config.maxFiles,
            maxBytes: config.maxBytes
          };
        }
        (_b = (_a = this.source.cache) == null ? void 0 : _a.setReadAhead) == null ? void 0 : _b.call(_a, options.readAhead ?? true);
        this.parsed = new CHMParser().parseSource(this.source);
        for (const entry of this.parsed.directory.entries.values()) {
          const key = normalizePath(entry.name).toLowerCase();
          if (this.paths.has(key))
            throw new Error(`Ambiguous case-insensitive CHM path: ${entry.name}`);
          this.paths.set(key, entry);
        }
        this.reconstructor = new FileReconstructor(this.parsed, {
          maxCacheBytes: this.blockCacheLimit(),
          maxOutputBytes: this.maxFileSize
        });
        (_c = this.source.cache) == null ? void 0 : _c.setLimit(this.sourceCacheLimit());
        if (this.adaptivePreload) {
          const ordered = [...this.paths.values()].filter(
            (entry) => !entry.name.endsWith("/") && !isInternalPath(entry.name)
          ).sort((a, b) => a.name < b.name ? -1 : a.name > b.name ? 1 : 0);
          for (const entry of ordered) {
            this.preloadIndices.set(entry.name, this.preloadOrder.length);
            this.preloadOrder.push(entry);
          }
        }
      } catch (error) {
        (_e = (_d = this.source).close) == null ? void 0 : _e.call(_d);
        this.source = void 0;
        throw error;
      }
    }
    isOpen() {
      return this.source !== void 0;
    }
    close() {
      var _a;
      try {
        for (const release of this.activeStreams) release();
        this.clearCache();
      } finally {
        const source = this.source;
        this.paths.clear();
        this.preloadOrder.length = 0;
        this.preloadIndices.clear();
        this.reconstructor = void 0;
        this.parsed = void 0;
        this.source = void 0;
        (_a = source == null ? void 0 : source.close) == null ? void 0 : _a.call(source);
      }
    }
    listFiles(pattern) {
      this.assertOpen();
      const files = [...this.paths.values()].filter((entry) => !entry.name.endsWith("/") && !isInternalPath(entry.name)).map((entry) => entry.name).sort();
      if (pattern === void 0) return files;
      const expression = globExpression(pattern);
      return files.filter((name) => expression.test(name.replace(/^\/+/, "")));
    }
    listDirectories() {
      this.assertOpen();
      const directories = /* @__PURE__ */ new Map();
      let characters = 0;
      for (const entry of this.paths.values()) {
        if (isInternalPath(entry.name)) continue;
        const path = normalizePath(entry.name);
        if (path.split("/").length - 2 > MAX_DIRECTORY_DEPTH)
          throw new RangeError("CHM directory depth exceeds safety limit (1024)");
        for (let index = path.indexOf("/", path.startsWith("/") ? 1 : 0); index !== -1; index = path.indexOf("/", index + 1)) {
          const directoryKey = path.slice(0, index + 1).toLowerCase();
          if (directories.has(directoryKey)) continue;
          if (directories.size >= MAX_DIRECTORY_COUNT || characters + index + 1 > MAX_DIRECTORY_PATH_CHARS)
            throw new RangeError("CHM directory expansion exceeds safety limit");
          characters += index + 1;
          directories.set(directoryKey, path.slice(0, index + 1));
        }
      }
      return [...directories.values()].sort();
    }
    exists(path) {
      this.assertOpen();
      const key = normalizePath(path).toLowerCase();
      const directory = key.endsWith("/") ? key : `${key}/`;
      return key === "/" || this.paths.has(key) || this.paths.has(directory) || [...this.paths.keys()].some((name) => name.startsWith(directory));
    }
    getFileTree() {
      this.assertOpen();
      const root = {
        name: "/",
        path: "/",
        type: "directory",
        size: 0,
        children: []
      };
      const nodes = /* @__PURE__ */ new Map([["/", root]]);
      const addDirectory = (path) => {
        const key = path.toLowerCase();
        const existing = nodes.get(key);
        if (existing) return existing;
        const node = {
          name: path.replace(/\/$/, "").split("/").pop(),
          path,
          type: "directory",
          size: 0,
          children: []
        };
        nodes.set(key, node);
        return node;
      };
      for (const path of this.listDirectories().sort(
        (a, b) => a.length - b.length
      )) {
        const node = addDirectory(path);
        const parentPath = path.slice(0, -1).replace(/[^/]+$/, "");
        const parent = parentPath ? addDirectory(parentPath) : root;
        parent.children.push(node);
      }
      for (const path of this.listFiles()) {
        const entry = this.fileEntry(path);
        const parentPath = path.slice(0, path.lastIndexOf("/") + 1);
        const parent = nodes.get(parentPath.toLowerCase()) ?? root;
        parent.children.push({
          name: path.split("/").pop(),
          path,
          type: "file",
          size: this.entrySize(entry)
        });
      }
      return root;
    }
    glob(pattern) {
      return this.listFiles(pattern);
    }
    readFile(path) {
      const entry = this.fileEntry(path);
      const data = this.readEntry(entry);
      this.observePreloadAccess(entry);
      return data;
    }
    readEntry(entry, copyForCaller = true) {
      const size = this.entrySize(entry);
      this.checkOutputSize(size);
      const key = entry.name;
      const cached = this.cachedFile(key);
      if (cached) return copyForCaller ? import_buffer.Buffer.from(cached) : cached;
      this.cacheMisses++;
      const data = this.reconstruct(entry, 0, size);
      const limit = this.fileCacheLimit();
      if (this.strategy === CacheStrategy.LRU && data.length <= limit && limit > 0) {
        while (this.cacheBytes + data.length > limit) this.evictOldest();
        this.cache.set(key, data);
        this.cacheBytes += data.length;
        return copyForCaller ? import_buffer.Buffer.from(data) : data;
      }
      return data;
    }
    readText(path, encoding) {
      return this.decode(path, this.readFile(path), encoding);
    }
    readHTML(path, encoding) {
      const data = this.readFile(path);
      return this.decode(path, data, encoding ?? htmlEncoding(data));
    }
    readJSON(path, encoding) {
      const text = this.readText(path, encoding);
      try {
        return JSON.parse(text);
      } catch (error) {
        throw new SyntaxError(
          `Invalid JSON in CHM file "${path}": ${error instanceof Error ? error.message : String(error)}`,
          { cause: error }
        );
      }
    }
    readImage(path) {
      return this.readFile(path);
    }
    readCSS(path, encoding) {
      return this.readText(path, encoding);
    }
    readJS(path, encoding) {
      return this.readText(path, encoding);
    }
    /** Strict half-open [start, end); no clamping or negative-index surprises. */
    readRange(path, start = 0, end) {
      const entry = this.fileEntry(path);
      const size = this.entrySize(entry);
      const until = end ?? size;
      nonnegative(start, "range start");
      nonnegative(until, "range end");
      if (start > until || until > size)
        throw new RangeError(
          `Invalid range [${start}, ${until}) for "${entry.name}" (${size} bytes)`
        );
      this.checkOutputSize(until - start);
      const cached = this.cachedFile(entry.name);
      if (cached) return import_buffer.Buffer.from(cached.subarray(start, until));
      return this.reconstruct(entry, start, until);
    }
    /** Backpressured <=64-KiB pulls, reusing LZX state even with caching disabled. */
    createReadStream(path, start = 0, end) {
      const entry = this.fileEntry(path);
      const fileSize = this.entrySize(entry);
      const until = end ?? fileSize;
      nonnegative(start, "range start");
      nonnegative(until, "range end");
      if (start > until || until > fileSize)
        throw new RangeError(
          `Invalid range [${start}, ${until}) for "${entry.name}" (${fileSize} bytes)`
        );
      const size = until - start;
      if (size > 0 && this.maxFileSize === 0) this.checkOutputSize(1);
      const chunkSize = Math.max(
        1,
        Math.min(STREAM_CHUNK_BYTES, this.maxFileSize)
      );
      let iterator;
      let position = 0;
      let cancelled = false;
      const release = () => {
        this.activeStreams.delete(release);
        iterator == null ? void 0 : iterator.return(void 0);
        iterator = void 0;
      };
      return new ReadableStream(
        {
          pull: (controller) => {
            if (cancelled) return;
            try {
              this.assertOpen();
              if (position === size) {
                controller.close();
                return;
              }
              iterator ?? (iterator = this.reconstructor.iterateFileChunks(
                entry.name,
                this.source,
                chunkSize,
                start,
                until
              ));
              this.activeStreams.add(release);
              const next = iterator.next();
              if (next.done || next.value.length === 0)
                throw new Error(
                  `Incomplete CHM stream reconstruction: ${entry.name}`
                );
              position += next.value.length;
              if (position > size)
                throw new Error(`CHM stream exceeds file size: ${entry.name}`);
              controller.enqueue(next.value);
              if (position === size) {
                release();
                controller.close();
              }
            } catch (error) {
              release();
              controller.error(error);
            }
          },
          cancel: () => {
            cancelled = true;
            release();
          }
        },
        { highWaterMark: 0 }
      );
    }
    readMultiple(paths) {
      this.assertOpen();
      const result = /* @__PURE__ */ new Map();
      for (const path of paths) result.set(path, this.readFile(path));
      return result;
    }
    readWithMetadata(path) {
      const metadata = this.getFileInfo(path);
      return { ...metadata, data: this.readFile(path), metadata };
    }
    getFileInfo(path) {
      const entry = this.fileEntry(path);
      const size = this.entrySize(entry);
      const isCompressed = entry.section === 1;
      const compressedSize = isCompressed ? null : size;
      return {
        name: entry.name,
        path: entry.name,
        size,
        originalSize: size,
        isCompressed,
        compressedSize,
        compressedSizeExact: !isCompressed,
        compressionRatio: isCompressed ? null : size === 0 ? 0 : 1,
        ...isCompressed ? {
          compressionNote: "File belongs to a shared LZX stream; exact per-file compressed size and ratio are unavailable."
        } : {},
        mimeType: mimeType(entry.name),
        section: entry.section,
        offset: entry.offset
      };
    }
    getFileSize(path) {
      return this.entrySize(this.fileEntry(path));
    }
    getCompressedSize(path) {
      return this.getFileInfo(path).compressedSize;
    }
    /** compressed/original; null for shared compressed streams, 0 for an empty stored file. */
    getCompressionRatio(path) {
      return this.getFileInfo(path).compressionRatio;
    }
    getMimeType(path) {
      return mimeType(this.fileEntry(path).name);
    }
    getMetadata() {
      this.assertOpen();
      const entry = this.paths.get("/#system");
      if (!entry) return {};
      const data = this.readFile(entry.name);
      if (data.length < 4) throw new Error("Invalid /#SYSTEM: missing version");
      const records = [];
      let languageId = this.parsed.header.itsf.languageId;
      for (let offset = 4; offset < data.length; ) {
        if (offset + 4 > data.length)
          throw new Error("Invalid /#SYSTEM: truncated record header");
        const code = data.readUInt16LE(offset);
        const length = data.readUInt16LE(offset + 2);
        offset += 4;
        if (offset + length > data.length)
          throw new Error(`Invalid /#SYSTEM: truncated record ${code}`);
        const bytes = data.subarray(offset, offset + length);
        records.push({ code, bytes });
        if (code === 4 && length >= 4) languageId = bytes.readUInt32LE(0);
        offset += length;
      }
      const result = {};
      const names = ["toc", "index", "defaultTopic", "title"];
      for (const { code, bytes } of records) {
        if (code <= 3)
          result[names[code]] = decodeText(
            bytes,
            this.defaultEncoding,
            languageEncoding(languageId)
          ).replace(/\0[\s\S]*$/, "");
      }
      return result;
    }
    getTOC() {
      return this.readNavigation("toc", /\.hhc$/i);
    }
    getIndex() {
      return this.readNavigation("index", /\.hhk$/i);
    }
    getDefaultPage() {
      const metadata = this.getMetadata();
      if (metadata.defaultTopic)
        return this.resolveLink(metadata.defaultTopic, "/");
      const files = this.listFiles();
      return files.find((path) => /^\/index\.html?$/i.test(path)) ?? files.find((path) => /\.html?$/i.test(path));
    }
    getHomePage() {
      return this.getDefaultPage();
    }
    getNavigationLinks(path) {
      const entry = this.fileEntry(path);
      return parseLinks(
        this.readHTML(entry.name),
        (local) => this.resolveLink(local, entry.name)
      );
    }
    search(keyword, options = {}) {
      this.assertOpen();
      const limit = nonnegative(options.maxResults ?? 100, "maxResults");
      const matchesLimit = nonnegative(
        options.maxMatchesPerFile ?? 100,
        "maxMatchesPerFile"
      );
      if (!keyword || !limit || !matchesLimit) return [];
      const results = [];
      for (const path of this.listFiles(options.pattern)) {
        const mime = mimeType(path);
        if (!mime.startsWith("text/") && !["application/json", "application/xml", "image/svg+xml"].includes(mime))
          continue;
        const matches = this.searchInFile(path, keyword, {
          ...options,
          maxResults: matchesLimit
        });
        if (matches.length) results.push({ path, fileName: path, matches });
        if (results.length === limit) break;
      }
      return results;
    }
    searchInFile(path, keyword, options = {}) {
      this.fileEntry(path);
      const limit = nonnegative(options.maxResults ?? 100, "maxResults");
      const contextLength = nonnegative(
        options.contextLength ?? 80,
        "contextLength"
      );
      if (!keyword || !limit) return [];
      const text = /\.hh[ctk]$|\.html?$/i.test(path) ? this.readHTML(path, options.encoding) : this.readText(path, options.encoding);
      const escaped = escapeRegExp(keyword);
      const wordCharacters = "\\p{L}\\p{N}\\p{M}_";
      const expression = new RegExp(
        options.wholeWord ? `(?<![${wordCharacters}])${escaped}(?![${wordCharacters}])` : escaped,
        options.caseSensitive ? "gu" : "giu"
      );
      const matches = [];
      let line = 1;
      let lineStart = 0;
      let scanned = 0;
      for (const match of text.matchAll(expression)) {
        const index = match.index;
        for (; scanned < index; scanned++)
          if (text[scanned] === "\n") {
            line++;
            lineStart = scanned + 1;
          }
        matches.push({
          index,
          length: match[0].length,
          match: match[0],
          line,
          column: index - lineStart + 1,
          context: text.slice(
            Math.max(0, index - contextLength),
            index + match[0].length + contextLength
          )
        });
        if (matches.length === limit) break;
      }
      return matches;
    }
    /** Globs when wildcards are present; otherwise a case-insensitive path substring. */
    findFiles(pattern) {
      return /[*?{[]/.test(pattern) ? this.glob(pattern) : this.listFiles().filter(
        (path) => path.toLowerCase().includes(pattern.toLowerCase())
      );
    }
    /** Deterministic filename subsequence matching, not an AI/full-text index. */
    fuzzySearch(query, options = {}) {
      this.assertOpen();
      const limit = nonnegative(options.maxResults ?? 100, "maxResults");
      if (!query || !limit) return [];
      const needle = Array.from(
        options.caseSensitive ? query : query.toLowerCase()
      );
      const results = [];
      for (const path of this.listFiles(options.pattern)) {
        const haystack = options.caseSensitive ? path : path.toLowerCase();
        let position = 0;
        for (const character of haystack)
          if (character === needle[position]) position++;
        if (position === needle.length)
          results.push({
            path,
            fileName: path,
            matches: [],
            score: needle.length / Array.from(haystack).length
          });
      }
      return results.sort((a, b) => b.score - a.score || a.path.localeCompare(b.path)).slice(0, limit);
    }
    /** Preloads only the paths explicitly requested, subject to normal LRU eviction. */
    preload(paths) {
      this.assertOpen();
      for (const path of paths) this.readEntry(this.fileEntry(path), false);
    }
    /** A background failure closes the archive and is also rethrown by the next data operation. */
    getPreloadError() {
      return this.preloadFailure;
    }
    clearCache() {
      var _a, _b, _c;
      this.cancelAdaptivePreload(true);
      this.cache.clear();
      this.cacheBytes = 0;
      this.cacheHits = 0;
      this.cacheMisses = 0;
      (_a = this.reconstructor) == null ? void 0 : _a.clearCache();
      (_c = (_b = this.source) == null ? void 0 : _b.cache) == null ? void 0 : _c.clear();
    }
    getCacheStats() {
      var _a, _b, _c;
      const files = {
        entries: this.cache.size,
        bytes: this.cacheBytes,
        hits: this.cacheHits,
        misses: this.cacheMisses,
        maxBytes: this.fileCacheLimit()
      };
      const blocks = ((_a = this.reconstructor) == null ? void 0 : _a.getCacheStats()) ?? {
        entries: 0,
        bytes: 0,
        hits: 0,
        misses: 0,
        maxBytes: this.blockCacheLimit()
      };
      const source = ((_c = (_b = this.source) == null ? void 0 : _b.cache) == null ? void 0 : _c.getStats()) ?? {
        entries: 0,
        bytes: 0,
        hits: 0,
        misses: 0,
        maxBytes: this.sourceCacheLimit()
      };
      return {
        entries: files.entries + blocks.entries + source.entries,
        bytes: files.bytes + blocks.bytes + source.bytes,
        hits: files.hits + blocks.hits + source.hits,
        misses: files.misses + blocks.misses + source.misses,
        maxBytes: this.maxCacheBytes,
        strategy: this.strategy,
        files,
        blocks,
        source
      };
    }
    setCacheStrategy(strategy) {
      var _a, _b;
      this.assertOpen();
      this.validateStrategy(strategy);
      this.strategy = strategy;
      this.clearCache();
      this.reconstructor.setCacheLimit(this.blockCacheLimit());
      (_b = (_a = this.source) == null ? void 0 : _a.cache) == null ? void 0 : _b.setLimit(this.sourceCacheLimit());
    }
    assertOpen() {
      var _a, _b;
      if (this.preloadFailure) throw this.preloadFailure;
      if (!this.source) throw new Error("CHM archive is closed");
      try {
        (_b = (_a = this.source).validate) == null ? void 0 : _b.call(_a);
      } catch (error) {
        this.close();
        throw error;
      }
    }
    fileEntry(path) {
      this.assertOpen();
      const normalized = normalizePath(path);
      const entry = this.paths.get(normalized.toLowerCase());
      if (!entry) throw new Error(`CHM file not found: ${path}`);
      if (entry.name.endsWith("/"))
        throw new Error(`CHM path is a directory: ${path}`);
      return entry;
    }
    entrySize(entry) {
      return entry.uncompressedLength ?? entry.length;
    }
    checkOutputSize(size) {
      if (size > this.maxFileSize)
        throw new RangeError(
          `Requested output (${size} bytes) exceeds maxFileSize (${this.maxFileSize} bytes); use readRange or createReadStream`
        );
    }
    reconstruct(entry, start, end) {
      if (start === end) return import_buffer.Buffer.alloc(0);
      const data = this.reconstructor.reconstructRange(
        entry.name,
        this.source,
        start,
        end
      );
      if (data.length !== end - start)
        throw new Error(`Incomplete CHM range reconstruction: ${entry.name}`);
      return data;
    }
    cancelAdaptivePreload(reset) {
      if (this.preloadTimer !== void 0) clearTimeout(this.preloadTimer);
      this.preloadTimer = void 0;
      this.preloadQueue = [];
      if (reset) {
        this.preloadPrevious = -1;
        this.preloadTransitions = 0;
      }
    }
    observePreloadAccess(entry) {
      if (!this.adaptivePreload || this.strategy === CacheStrategy.None) return;
      const index = this.preloadIndices.get(entry.name);
      if (index === void 0) return;
      this.cancelAdaptivePreload(false);
      this.preloadTransitions = index === this.preloadPrevious + 1 && this.preloadPrevious >= 0 ? this.preloadTransitions + 1 : 0;
      this.preloadPrevious = index;
      if (this.preloadTransitions < 2) return;
      let remaining = Math.min(
        this.adaptivePreload.maxBytes,
        this.fileCacheLimit() - this.cacheBytes
      );
      const end = Math.min(
        this.preloadOrder.length,
        index + 1 + this.adaptivePreload.maxFiles
      );
      for (let next = index + 1; next < end; next++) {
        const candidate = this.preloadOrder[next];
        if (this.cache.has(candidate.name)) continue;
        const size = this.entrySize(candidate);
        if (size === 0 || size > this.maxFileSize) continue;
        const cost = this.preloadCost(candidate);
        if (cost > remaining) continue;
        remaining -= cost;
        this.preloadQueue.push(candidate);
      }
      if (this.preloadQueue.length)
        this.preloadTimer = setTimeout(() => this.runAdaptivePreload(), 0);
    }
    /** Conservative decode/input span: a tiny compressed file may need a large prefix. */
    preloadCost(entry) {
      var _a, _b;
      const size = this.entrySize(entry);
      if (entry.section === 0) return size;
      if (entry.section !== 1 || size === 0) return Infinity;
      const table = this.parsed.resetTable;
      const reset = this.parsed.header.lzxc.resetInterval;
      const frame = table.blockSize;
      if (!reset || !frame) return Infinity;
      const start = Math.floor(entry.offset / reset) * reset;
      const end = entry.offset + size;
      const lastGroup = Math.floor((end - 1) / reset) * reset;
      const groupSize = Math.min(reset, table.uncompressedLength - lastGroup);
      const decodedEnd = groupSize <= this.blockCacheLimit() ? lastGroup + groupSize : Math.min(table.uncompressedLength, Math.ceil(end / frame) * frame);
      const first = (_a = table.entries[start / frame]) == null ? void 0 : _a.compressedLength;
      const last = ((_b = table.entries[Math.ceil(decodedEnd / frame)]) == null ? void 0 : _b.compressedLength) ?? table.compressedLength;
      if (first === void 0 || last < first) return Infinity;
      return Math.max(size, decodedEnd - start, last - first);
    }
    runAdaptivePreload() {
      this.preloadTimer = void 0;
      const entry = this.preloadQueue.shift();
      if (!entry) return;
      try {
        this.assertOpen();
        if (this.strategy === CacheStrategy.LRU && !this.cache.has(entry.name) && this.entrySize(entry) <= this.fileCacheLimit() - this.cacheBytes)
          this.readEntry(entry, false);
        if (this.preloadQueue.length)
          this.preloadTimer = setTimeout(() => this.runAdaptivePreload(), 0);
      } catch (error) {
        let message = error instanceof Error ? error.message : String(error);
        try {
          this.close();
        } catch (closeError) {
          message += `; close failed: ${String(closeError)}`;
        }
        this.preloadFailure = new Error(
          `Adaptive preload failed for ${JSON.stringify(entry.name)}: ${message}`
        );
      }
    }
    cachedFile(key) {
      const data = this.cache.get(key);
      if (data) {
        this.cache.delete(key);
        this.cache.set(key, data);
        this.cacheHits++;
      }
      return data;
    }
    evictOldest() {
      const key = this.cache.keys().next().value;
      this.cacheBytes -= this.cache.get(key).length;
      this.cache.delete(key);
    }
    // Charge every retained layer. Pure section-0 archives need no LZX budget;
    // compressed archives favor reusable reset groups over duplicate file bytes.
    sourceCacheLimit() {
      var _a;
      return this.strategy === CacheStrategy.None || !((_a = this.source) == null ? void 0 : _a.cache) ? 0 : Math.min(256 * 1024, Math.floor(this.maxCacheBytes / 8));
    }
    fileCacheLimit() {
      var _a;
      if (this.strategy === CacheStrategy.None) return 0;
      const available = this.maxCacheBytes - this.sourceCacheLimit();
      if (!((_a = this.parsed) == null ? void 0 : _a.header.lzxc.signature)) return available;
      const resetSize = Math.min(
        this.parsed.header.lzxc.resetInterval,
        this.parsed.resetTable.uncompressedLength
      );
      const blocks = Math.max(
        Math.ceil(available / 2),
        resetSize <= available ? resetSize : 0
      );
      return available - blocks;
    }
    blockCacheLimit() {
      var _a;
      return this.strategy === CacheStrategy.None || !((_a = this.parsed) == null ? void 0 : _a.header.lzxc.signature) ? 0 : this.maxCacheBytes - this.sourceCacheLimit() - this.fileCacheLimit();
    }
    validateStrategy(strategy) {
      if (strategy !== CacheStrategy.None && strategy !== CacheStrategy.LRU)
        throw new Error(`Unsupported cache strategy: ${strategy}`);
    }
    decode(path, data, encoding) {
      try {
        return decodeText(
          data,
          encoding ?? this.defaultEncoding,
          languageEncoding(this.parsed.header.itsf.languageId)
        );
      } catch (error) {
        throw new Error(
          `Cannot decode CHM file "${path}" (${encoding ?? this.defaultEncoding ?? "auto"}): ${error instanceof Error ? error.message : String(error)}`,
          { cause: error }
        );
      }
    }
    readNavigation(field, extension) {
      const name = this.getMetadata()[field];
      const canonical = name ? this.resolveLink(name, "/") : void 0;
      const path = canonical && this.exists(canonical) ? canonical : this.listFiles().find((file) => extension.test(file));
      if (!path) return [];
      return parseSitemap(
        this.readHTML(path),
        (local) => this.resolveLink(local, path, true)
      );
    }
    resolveLink(local, from, rootFallback = false) {
      var _a, _b;
      if (/^(?:[a-z][\w+.-]*:|\/\/)/i.test(local)) return local;
      const suffixStart = local.search(/[?#]/);
      const suffix = suffixStart < 0 ? "" : local.slice(suffixStart);
      let path = suffixStart < 0 ? local : local.slice(0, suffixStart);
      try {
        path = decodeURIComponent(path);
      } catch {
      }
      const base = from.slice(0, from.lastIndexOf("/") + 1);
      const resolved = normalizePath(
        path ? /^[\\/]/.test(path) ? path : base + path : from
      );
      let canonical = (_a = this.paths.get(resolved.toLowerCase())) == null ? void 0 : _a.name;
      if (!canonical && rootFallback && path && !/^[.\\/]/.test(path)) {
        canonical = (_b = this.paths.get(normalizePath(path).toLowerCase())) == null ? void 0 : _b.name;
      }
      return (canonical ?? resolved) + suffix;
    }
  };
  init_browser_buffer();
  init_browser_buffer();
  init_browser_buffer();
  var HEADER_GUIDS = import_buffer.Buffer.from(
    "10fd017caa7bd0119e0c00a0c922e6ec11fd017caa7bd0119e0c00a0c922e6ec",
    "hex"
  );
  var DIRECTORY_GUID = import_buffer.Buffer.from("6a92025d2e21d0119df900a0c922e6ec", "hex");
  init_browser_buffer();
  init_browser_buffer();
  var CanonicalHuffman = class _CanonicalHuffman {
    constructor(lengths) {
      this.lengths = new Uint8Array(lengths);
      this.codes = new Uint16Array(lengths.length);
      const counts = new Uint32Array(17);
      for (const length of lengths) {
        if (length > 16) throw new Error("Huffman length exceeds 16 bits");
        if (length) counts[length]++;
      }
      let free = 1;
      const next = new Uint32Array(17);
      for (let bits = 1; bits <= 16; bits++) {
        free = free * 2 - counts[bits];
        next[bits] = (next[bits - 1] + counts[bits - 1]) * 2;
        if (free < 0) throw new Error("Oversubscribed Huffman tree");
      }
      if (free !== 0) throw new Error("Incomplete Huffman tree");
      for (let symbol = 0; symbol < lengths.length; symbol++) {
        const bits = lengths[symbol];
        if (bits) this.codes[symbol] = next[bits]++;
      }
    }
    static fixed(count) {
      if (!Number.isSafeInteger(count) || count < 2 || count > 65536)
        throw new Error("Huffman alphabet must contain 2..65536 symbols");
      const bits = Math.floor(Math.log2(count));
      const shortCount = 2 ** (bits + 1) - count;
      const lengths = new Uint8Array(count).fill(bits + 1);
      lengths.fill(bits, 0, shortCount);
      return new _CanonicalHuffman(lengths);
    }
    static fromFrequencies(frequencies, maxBits = 16) {
      if (!Number.isInteger(maxBits) || maxBits < 1 || maxBits > 16)
        throw new Error("Invalid Huffman length limit");
      if (frequencies.length < 2 || frequencies.length > 65536)
        throw new Error("Huffman alphabet must contain 2..65536 symbols");
      const leaves = [];
      let total = 0;
      for (let symbol = 0; symbol < frequencies.length; symbol++) {
        const weight = frequencies[symbol];
        total += weight;
        if (!Number.isSafeInteger(weight) || weight < 0 || !Number.isSafeInteger(total))
          throw new Error(
            "Invalid Huffman frequency: counts and their sum must be non-negative safe integers"
          );
        if (weight) leaves.push({ weight, order: symbol, symbol });
      }
      for (let symbol = 0; leaves.length < 2; symbol++) {
        if (!frequencies[symbol])
          leaves.push({ weight: 0, order: symbol, symbol });
      }
      if (leaves.length > 2 ** maxBits)
        throw new Error("Too many symbols for Huffman length limit");
      const compare = (a, b) => a.weight - b.weight || a.order - b.order;
      leaves.sort(compare);
      let list = leaves;
      let order = frequencies.length;
      for (let depth = 1; depth < maxBits; depth++) {
        const packages = [];
        for (let index = 0; index + 1 < list.length; index += 2) {
          const left = list[index];
          const right = list[index + 1];
          packages.push({
            weight: left.weight + right.weight,
            order: order++,
            children: [left, right]
          });
        }
        list = [...leaves, ...packages].sort(compare);
      }
      const lengths = new Uint8Array(frequencies.length);
      const pending = list.slice(0, leaves.length * 2 - 2);
      while (pending.length) {
        const item = pending.pop();
        if (item.children) pending.push(...item.children);
        else lengths[item.symbol]++;
      }
      return new _CanonicalHuffman(lengths);
    }
    write(writer, symbol) {
      const bits = this.lengths[symbol];
      if (!bits) throw new Error(`Missing Huffman symbol: ${symbol}`);
      writer.write(this.codes[symbol], bits);
    }
  };
  var LENGTH_TREE = CanonicalHuffman.fixed(249);
  var CHMReader = class _CHMReader {
    constructor(input, options) {
      if (!(input instanceof Uint8Array) && !(input instanceof ArrayBuffer)) {
        throw new TypeError(
          "CHMReader expects Uint8Array or ArrayBuffer; use open() for Blob sources"
        );
      }
      this.archive = new CHMArchive(input, options);
    }
    static async open(source, options) {
      if (source instanceof Uint8Array || source instanceof ArrayBuffer)
        return new _CHMReader(source, options);
      if (typeof Blob !== "undefined" && source instanceof Blob)
        return new _CHMReader(await source.arrayBuffer(), options);
      throw new TypeError(
        "CHM source must be Uint8Array, ArrayBuffer or Blob, not a filesystem path or URL"
      );
    }
    isOpen() {
      return this.archive.isOpen();
    }
    close() {
      this.archive.close();
    }
    listFiles(pattern) {
      return this.archive.listFiles(pattern);
    }
    listDirectories() {
      return this.archive.listDirectories();
    }
    exists(path) {
      return this.archive.exists(path);
    }
    getFileTree() {
      return this.archive.getFileTree();
    }
    glob(pattern) {
      return this.archive.glob(pattern);
    }
    readFile(path) {
      return Uint8Array.from(this.archive.readFile(path));
    }
    readText(path, encoding) {
      return this.archive.readText(path, encoding);
    }
    readHTML(path, encoding) {
      return this.archive.readHTML(path, encoding);
    }
    readJSON(path, encoding) {
      return this.archive.readJSON(path, encoding);
    }
    readImage(path) {
      return Uint8Array.from(this.archive.readImage(path));
    }
    readCSS(path, encoding) {
      return this.archive.readCSS(path, encoding);
    }
    readJS(path, encoding) {
      return this.archive.readJS(path, encoding);
    }
    readRange(path, start = 0, end) {
      return Uint8Array.from(this.archive.readRange(path, start, end));
    }
    createReadStream(path, start = 0, end) {
      const source = this.archive.createReadStream(path, start, end).getReader();
      return new ReadableStream(
        {
          async pull(controller) {
            try {
              const { done, value } = await source.read();
              if (done) {
                source.releaseLock();
                controller.close();
              } else {
                controller.enqueue(Uint8Array.from(value));
              }
            } catch (error) {
              source.releaseLock();
              controller.error(error);
            }
          },
          async cancel(reason) {
            try {
              await source.cancel(reason);
            } finally {
              source.releaseLock();
            }
          }
        },
        { highWaterMark: 0 }
      );
    }
    readMultiple(paths) {
      const result = /* @__PURE__ */ new Map();
      for (const [path, data] of this.archive.readMultiple(paths))
        result.set(path, Uint8Array.from(data));
      return result;
    }
    readWithMetadata(path) {
      const file = this.archive.readWithMetadata(path);
      return { ...file, data: Uint8Array.from(file.data) };
    }
    getFileInfo(path) {
      return this.archive.getFileInfo(path);
    }
    getFileSize(path) {
      return this.archive.getFileSize(path);
    }
    getCompressedSize(path) {
      return this.archive.getCompressedSize(path);
    }
    getCompressionRatio(path) {
      return this.archive.getCompressionRatio(path);
    }
    getMimeType(path) {
      return this.archive.getMimeType(path);
    }
    getMetadata() {
      return this.archive.getMetadata();
    }
    getTOC() {
      return this.archive.getTOC();
    }
    getIndex() {
      return this.archive.getIndex();
    }
    getDefaultPage() {
      return this.archive.getDefaultPage();
    }
    getHomePage() {
      return this.archive.getHomePage();
    }
    getNavigationLinks(path) {
      return this.archive.getNavigationLinks(path);
    }
    search(keyword, options) {
      return this.archive.search(keyword, options);
    }
    searchInFile(path, keyword, options) {
      return this.archive.searchInFile(path, keyword, options);
    }
    findFiles(pattern) {
      return this.archive.findFiles(pattern);
    }
    fuzzySearch(query, options) {
      return this.archive.fuzzySearch(query, options);
    }
    preload(paths) {
      this.archive.preload(paths);
    }
    getPreloadError() {
      return this.archive.getPreloadError();
    }
    clearCache() {
      this.archive.clearCache();
    }
    getCacheStats() {
      return this.archive.getCacheStats();
    }
    setCacheStrategy(strategy) {
      this.archive.setCacheStrategy(strategy);
    }
  };

  // src/chm.js
  var CHM_MAGIC = [73, 84, 83, 70];
  function isChm(bytes) {
    if (!bytes || bytes.length < 4) return false;
    return CHM_MAGIC.every((b, i) => bytes[i] === b);
  }
  async function openReader(bytes) {
    const src = bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes);
    return CHMReader.open(src, {
      maxFileSize: 96 * 1024 * 1024,
      maxCacheBytes: 32 * 1024 * 1024,
      defaultEncoding: "utf-8"
    });
  }
  var encCache = /* @__PURE__ */ new Map();
  function decodeFile(reader, path) {
    if (encCache.has(path)) return encCache.get(path);
    let text = "";
    let bytes = null;
    try {
      bytes = reader.readFile(path);
    } catch {
      bytes = null;
    }
    if (!bytes) return "";
    const head = new TextDecoder("latin1").decode(bytes.subarray(0, 4e3)).toLowerCase();
    let enc = null;
    const m = head.match(/charset\s*=\s*["']?([a-z0-9_-]+)/);
    if (m) enc = m[1];
    if (!enc) {
      try {
        text = new TextDecoder("utf-8", { fatal: true }).decode(bytes);
      } catch {
        enc = "gbk";
      }
    }
    if (!text) {
      try {
        text = new TextDecoder(enc === "gb2312" ? "gbk" : enc).decode(bytes);
      } catch {
        text = new TextDecoder("utf-8").decode(bytes);
      }
    }
    encCache.set(path, text);
    return text;
  }
  function fixName(s) {
    if (!s) return s;
    let high = 0;
    for (let i = 0; i < s.length; i++) {
      const c = s.charCodeAt(i);
      if (c > 255) return s;
      if (c >= 128) high++;
    }
    if (!high) return s;
    try {
      const bytes = Uint8Array.from(s, (ch) => ch.charCodeAt(0) & 255);
      const out = new TextDecoder("gbk").decode(bytes);
      return /[\u4e00-\u9fff]/.test(out) ? out : s;
    } catch {
      return s;
    }
  }
  function normalizePath2(p) {
    if (!p) return "";
    let s = String(p).trim();
    s = s.replace(/^ms-its:[^:]*::/i, "");
    s = s.replace(/^ms-help:\/\//i, "/");
    const hash = s.indexOf("#");
    if (hash >= 0) s = s.slice(0, hash);
    s = s.replace(/\\/g, "/");
    if (!s.startsWith("/")) {
      s = "/" + s;
    }
    s = s.replace(/\/{2,}/g, "/");
    return s;
  }
  function resolvePath(base, href) {
    if (!href) return "";
    if (/^(https?:|mailto:|data:|javascript:)/i.test(href)) return href;
    const clean = href.split("#")[0];
    let p = clean.replace(/\\/g, "/");
    if (p.startsWith("/")) return normalizePath2(p);
    const baseDir = base.slice(0, base.lastIndexOf("/") + 1);
    const parts = (baseDir + p).split("/");
    const stack = [];
    for (const part of parts) {
      if (part === "." || part === "") continue;
      if (part === "..") stack.pop();
      else stack.push(part);
    }
    return "/" + stack.join("/");
  }
  var resCache = /* @__PURE__ */ new Map();
  function resourceUrl(reader, path) {
    if (!path) return "";
    if (resCache.has(path)) return resCache.get(path);
    let url = "";
    try {
      const bytes = reader.readFile(path);
      let mime = "application/octet-stream";
      try {
        mime = reader.getMimeType(path) || mime;
      } catch {
      }
      if (!/^image|^font|^text\/css/.test(mime)) mime = guessMime(path) || mime;
      url = URL.createObjectURL(new Blob([bytes], { type: mime }));
    } catch {
      url = "";
    }
    resCache.set(path, url);
    return url;
  }
  function clearResourceCache() {
    for (const url of resCache.values()) {
      try {
        URL.revokeObjectURL(url);
      } catch {
      }
    }
    resCache.clear();
    encCache.clear();
  }
  function guessMime(path) {
    const ext = (path.split(".").pop() || "").toLowerCase();
    const map = {
      png: "image/png",
      jpg: "image/jpeg",
      jpeg: "image/jpeg",
      gif: "image/gif",
      bmp: "image/bmp",
      svg: "image/svg+xml",
      webp: "image/webp",
      ico: "image/x-icon",
      woff: "font/woff",
      woff2: "font/woff2",
      ttf: "font/ttf",
      css: "text/css"
    };
    return map[ext] || "";
  }
  function flattenToc(entries, out = [], level = 0) {
    for (const e of entries || []) {
      const path = normalizePath2(e.local || "");
      out.push({ name: fixName(e.name) || "(\u672A\u547D\u540D)", path, level });
      if (e.children && e.children.length) flattenToc(e.children, out, level + 1);
    }
    return out;
  }
  function htmlFiles(reader) {
    try {
      return reader.listFiles("**/*.htm*").filter((p) => /\.html?$/i.test(p));
    } catch {
      return [];
    }
  }
  function fallbackToc(reader) {
    const files = htmlFiles(reader);
    return files.map((p) => {
      let name = p.split("/").pop().replace(/\.html?$/i, "");
      try {
        const t = decodeFile(reader, p);
        const m = t.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
        if (m && m[1].trim()) name = m[1].replace(/\s+/g, " ").trim();
      } catch {
      }
      return { name: fixName(name), path: p, level: 0 };
    });
  }
  function buildToc(reader) {
    let toc = [];
    let meta = {};
    try {
      meta = reader.getMetadata() || {};
    } catch {
      meta = {};
    }
    let hhc = meta.toc ? resolveInArchive(reader, meta.toc) : "";
    if (!hhc) hhc = safeList(reader).find((p) => /\.hhc$/i.test(String(p))) || "";
    if (hhc) {
      const text = decodeFile(reader, hhc);
      if (text && /<param/i.test(text)) {
        try {
          toc = parseHhc(text);
        } catch {
          toc = [];
        }
      }
    }
    if (!toc.length) {
      try {
        toc = reader.getTOC() || [];
      } catch {
        toc = [];
      }
    }
    let flat = flattenToc(toc).filter((e) => e.path);
    if (flat.length < 2) {
      const fb = fallbackToc(reader);
      if (fb.length > flat.length) flat = fb;
    }
    return flat;
  }
  var decodeEnt = (v) => String(v).replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&#(\d+);/g, (m, d) => String.fromCharCode(Number(d))).replace(/&amp;/g, "&");
  function resolveInArchive(reader, p) {
    if (!p) return "";
    const list = safeList(reader);
    const lower = new Map(list.map((x) => [String(x).toLowerCase(), x]));
    const n = normalizePath2(p);
    return lower.get(n.toLowerCase()) || lower.get(n.toLowerCase().replace(/^\//, "")) || "";
  }
  function safeList(reader) {
    try {
      return reader.listFiles() || [];
    } catch {
      return [];
    }
  }
  function parseHhc(text) {
    const root = [];
    const levels = [];
    let level = -1;
    let cur = null;
    const re = /<\s*ul\b[^>]*>|<\s*\/\s*ul\s*>|<\s*param\b[^>]*>/gi;
    let m;
    while (m = re.exec(text)) {
      const tok = m[0];
      if (/^<\s*ul/i.test(tok)) {
        level += 1;
        continue;
      }
      if (/^<\s*\/\s*ul/i.test(tok)) {
        level = Math.max(-1, level - 1);
        cur = null;
        continue;
      }
      const nm = tok.match(/name\s*=\s*"([^"]*)"/i);
      const vm = tok.match(/value\s*=\s*"([^"]*)"/i);
      if (!nm || !vm) continue;
      const key = nm[1].trim().toLowerCase();
      const val = decodeEnt(vm[1]);
      if (key === "name") {
        cur = { name: fixName(val.trim()), local: "", children: [] };
        const parent = levels[level - 1];
        if (parent) parent.children.push(cur);
        else root.push(cur);
        levels[level] = cur;
        levels.length = Math.max(0, level + 1);
      } else if (key === "local" && cur) {
        cur.local = val.trim();
      }
    }
    const tidy2 = (arr) => arr.filter((e) => e.name || e.local).map((e) => {
      const o = { name: e.name || "(\u672A\u547D\u540D)", local: e.local || "" };
      if (e.children && e.children.length) o.children = tidy2(e.children);
      return o;
    });
    return tidy2(root);
  }

  // src/extract.js
  var DROP = /* @__PURE__ */ new Set([
    "script",
    "style",
    "noscript",
    "iframe",
    "object",
    "embed",
    "applet",
    "link",
    "meta",
    "title",
    "head",
    "input",
    "button",
    "select",
    "textarea",
    "svg",
    "canvas",
    "audio",
    "video",
    "map",
    "area",
    "frameset",
    "frame",
    "noframes"
  ]);
  var BLOCKISH = /* @__PURE__ */ new Set([
    "p",
    "div",
    "section",
    "article",
    "main",
    "header",
    "footer",
    "aside",
    "nav",
    "blockquote",
    "pre",
    "ul",
    "ol",
    "li",
    "dl",
    "dt",
    "dd",
    "table",
    "tr",
    "td",
    "th",
    "h1",
    "h2",
    "h3",
    "h4",
    "h5",
    "h6",
    "center",
    "form",
    "fieldset",
    "address",
    "figure",
    "figcaption",
    "hr",
    "tbody",
    "thead",
    "caption"
  ]);
  var INLINE_OK = /* @__PURE__ */ new Set([
    "a",
    "b",
    "strong",
    "i",
    "em",
    "u",
    "s",
    "del",
    "ins",
    "code",
    "kbd",
    "var",
    "samp",
    "sub",
    "sup",
    "span",
    "br",
    "small",
    "mark",
    "abbr",
    "cite",
    "q",
    "font"
  ]);
  var esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  var escAttr = (s) => esc(s).replace(/"/g, "&quot;");
  var norm = (s) => String(s).replace(/\u00a0/g, " ").replace(/\s+/g, " ");
  function textOf(html) {
    return norm(String(html).replace(/<[^>]*>/g, "")).trim();
  }
  function inline(node, ctx) {
    let out = "";
    for (const n of node.childNodes) {
      if (n.nodeType === 3) {
        out += esc(norm(n.nodeValue));
        continue;
      }
      if (n.nodeType !== 1) continue;
      const tag = n.tagName.toLowerCase();
      if (DROP.has(tag)) continue;
      if (tag === "img") {
        const src = n.getAttribute("src") || n.getAttribute("data-src") || "";
        if (!src || /^data:/i.test(src)) continue;
        if (/display\s*:\s*none/i.test(n.getAttribute("style") || "")) continue;
        const iw = parseInt(n.getAttribute("width") || "0", 10);
        const ih = parseInt(n.getAttribute("height") || "0", 10);
        if (iw && ih && iw < 24 && ih < 24) continue;
        const p = ctx.resolvePath(src);
        const url = ctx.resource(p);
        if (url) out += '<img src="' + escAttr(url) + '" alt="">';
        continue;
      }
      if (tag === "br") {
        out += " ";
        continue;
      }
      if (tag === "a") {
        const href = n.getAttribute("href") || "";
        const p = ctx.resolvePath(href);
        out += '<a data-href="' + escAttr(p || "#") + '">' + inline(n, ctx) + "</a>";
        continue;
      }
      if (INLINE_OK.has(tag)) {
        const t = tag === "font" ? "span" : tag;
        out += "<" + t + ">" + inline(n, ctx) + "</" + t + ">";
        continue;
      }
      out += inline(n, ctx);
    }
    return out;
  }
  function tidy(html) {
    return html.replace(/\s+/g, " ").replace(/<(\w+)><\/\1>/g, "").replace(/^[\s,;:。、]+/, "").trim();
  }
  function hasBlockChild(el2) {
    for (const c of el2.children) {
      const t = c.tagName.toLowerCase();
      if (BLOCKISH.has(t) || DROP.has(t)) return true;
    }
    return false;
  }
  function tableHtml(el2, ctx) {
    const rows = [];
    for (const tr of el2.querySelectorAll("tr")) {
      const cells = [...tr.children].filter((c) => /^(td|th)$/i.test(c.tagName)).map((c) => tidy(inline(c, ctx)));
      if (cells.length && cells.join("")) rows.push("<tr>" + cells.map((c) => "<td>" + c + "</td>").join("") + "</tr>");
    }
    return rows.length ? rows.join("") : "";
  }
  function walk(el2, ctx, out, listCtx) {
    let pending = "";
    const flush = () => {
      const h = tidy(pending);
      pending = "";
      if (h && (textOf(h) || /<img/i.test(h))) out.push({ tag: "p", html: h });
    };
    for (const n of el2.childNodes) {
      if (n.nodeType === 3) {
        pending += esc(norm(n.nodeValue));
        continue;
      }
      if (n.nodeType !== 1) continue;
      const tag = n.tagName.toLowerCase();
      if (DROP.has(tag)) continue;
      if (/^h[1-6]$/.test(tag)) {
        flush();
        const html = tidy(inline(n, ctx));
        if (textOf(html)) out.push({ tag, html });
        continue;
      }
      if (tag === "ul" || tag === "ol") {
        flush();
        walk(n, ctx, out, { type: tag, i: 0 });
        continue;
      }
      if (tag === "li") {
        flush();
        const ord = listCtx && listCtx.type === "ol" ? ++listCtx.i : null;
        const blockTag = /^h[1-6]$/.test(n.firstElementChild && n.firstElementChild.tagName || "") ? null : "li";
        const html = tidy(inline(n, ctx));
        if (textOf(html)) out.push({ tag: blockTag || "li", ord, html });
        for (const c of n.children) {
          const ct = c.tagName.toLowerCase();
          if (ct === "ul" || ct === "ol") walk(c, ctx, out, { type: ct, i: 0 });
        }
        continue;
      }
      if (tag === "pre") {
        flush();
        const raw = n.textContent.replace(/^\n+|\s+$/g, "");
        if (raw.trim()) out.push({ tag: "pre", html: esc(raw) });
        continue;
      }
      if (tag === "table") {
        flush();
        const html = tableHtml(n, ctx);
        if (html) out.push({ tag: "table", html });
        continue;
      }
      if (tag === "hr") {
        flush();
        out.push({ tag: "hr", html: "" });
        continue;
      }
      if (tag === "img" || INLINE_OK.has(tag)) {
        pending += inline(n, ctx);
        continue;
      }
      if (hasBlockChild(n)) {
        flush();
        walk(n, ctx, out, null);
      } else {
        const html = tidy(inline(n, ctx));
        if (html && (textOf(html) || /<img/i.test(html))) {
          flush();
          out.push({ tag: "p", html });
        }
      }
    }
    flush();
  }
  function findRoot(doc) {
    let root = doc.body;
    if (!root) return null;
    for (let guard = 0; guard < 8; guard++) {
      const kids = [...root.children].filter((c) => !DROP.has(c.tagName.toLowerCase()));
      if (kids.length !== 1) break;
      const only = kids[0];
      if (!hasBlockChild(only)) break;
      const outer = textOf(root.innerHTML).length;
      const inner = textOf(only.innerHTML).length;
      if (outer && inner / outer < 0.9) break;
      root = only;
    }
    return root;
  }
  var NOISE_SEL = [
    "#header",
    "#footer",
    "#topTable",
    "#footerTable",
    ".header",
    ".footer",
    ".toolbar",
    ".breadcrumb",
    '[id$="Header"]',
    '[id$="Footer"]',
    '[class$="header"]',
    '[class$="footer"]',
    '[class*="CollapseAll"]',
    '[class*="ExpandAll"]'
  ].join(",");
  function extractBlocks(html, ctx) {
    const doc = new DOMParser().parseFromString(html, "text/html");
    doc.querySelectorAll([...DROP].join(",")).forEach((n) => n.remove());
    doc.querySelectorAll(NOISE_SEL).forEach((n) => n.remove());
    const root = findRoot(doc);
    if (!root) return { blocks: [], title: "" };
    const blocks = [];
    walk(root, ctx, blocks, null);
    const cleaned = [];
    const NAV_RE = /^(全部展开|全部折叠|展开全部|折叠全部|(?i:collapse all|expand all|previous topic|next topic)|\s*[·|]+\s*)$/;
    for (const b of blocks) {
      if (NAV_RE.test(textOf(b.html))) continue;
      if (b.tag === "p" && textOf(b.html).length === 1 && /[·|<>]/.test(textOf(b.html))) continue;
      const prev = cleaned[cleaned.length - 1];
      if (prev && prev.tag === b.tag && prev.html === b.html && b.tag !== "li") continue;
      cleaned.push(b);
    }
    const titleEl = doc.querySelector("title");
    return { blocks: cleaned, title: titleEl ? norm(titleEl.textContent).trim() : "" };
  }

  // src/main.js
  var S = {
    book: null,
    reader: null,
    fileMap: /* @__PURE__ */ new Map(),
    toc: [],
    tocMap: /* @__PURE__ */ new Map(),
    chapter: "",
    chapterName: "",
    blocks: [],
    patches: /* @__PURE__ */ new Map(),
    page: 0,
    pages: 1,
    pageW: 0,
    padL: 0,
    font: 18,
    lh: 1.75,
    theme: "light",
    penOn: false,
    penColor: "#e0533d",
    penWidth: 5,
    eraser: false,
    editOn: false,
    drawings: [],
    hl: "",
    notesCache: []
  };
  var $ = (id) => document.getElementById(id);
  var el = {
    shelf: $("shelf"),
    reader: $("reader"),
    shelfList: $("shelf-list"),
    flow: $("flow"),
    viewport: $("viewport"),
    pen: $("pen"),
    pageno: $("pageno"),
    pagetotal: $("pagetotal"),
    bar: $("bar"),
    rdTitle: $("rd-title"),
    rdChapter: $("rd-chapter"),
    scrim: $("scrim"),
    tocDrawer: $("toc-drawer"),
    tocList: $("toc-list"),
    toast: $("toast"),
    loading: $("loading"),
    loadingText: $("loading-text"),
    editbar: $("editbar"),
    fileInput: $("file-input")
  };
  var pagebox = document.getElementById("pagebox");
  var penCtx = el.pen.getContext("2d");
  var uid = () => crypto.randomUUID ? crypto.randomUUID() : "b" + Date.now() + Math.random().toString(16).slice(2);
  var kwRe = (s) => String(s).replace(/[.*+?^${}()|[\]\\]/g, "\\const safe = (fn, fb) =>");
  var safe = (fn, fb) => {
    try {
      return fn();
    } catch {
      return fb;
    }
  };
  var toastTimer = null;
  function toast(msg, ms = 2200) {
    el.toast.textContent = msg;
    el.toast.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.toast.classList.remove("show"), ms);
  }
  function loading(on, text) {
    el.loading.classList.toggle("hidden", !on);
    if (text) el.loadingText.textContent = text;
  }
  function showScreen(name) {
    el.shelf.classList.toggle("hidden", name !== "shelf");
    el.reader.classList.toggle("hidden", name !== "reader");
    if (name === "reader") requestAnimationFrame(() => layout(firstVisibleBlock()));
  }
  function openSheet(id) {
    el.scrim.classList.add("show");
    $(id).classList.add("show");
  }
  function closeSheets() {
    el.scrim.classList.remove("show");
    document.querySelectorAll(".sheet.show").forEach((n) => n.classList.remove("show"));
    el.tocDrawer.classList.remove("show");
  }
  async function loadSettings() {
    const s = await db.get("settings", "ui") || {};
    S.font = s.font || 18;
    S.lh = s.lh || 1.75;
    S.theme = s.theme || "light";
    S.penColor = s.penColor || "#e0533d";
    S.penWidth = s.penWidth || 5;
    applySettings();
  }
  var saveSettingsTimer = null;
  function persistSettings() {
    clearTimeout(saveSettingsTimer);
    saveSettingsTimer = setTimeout(() => {
      db.put("settings", { k: "ui", font: S.font, lh: S.lh, theme: S.theme, penColor: S.penColor, penWidth: S.penWidth });
    }, 250);
  }
  function applySettings() {
    document.documentElement.dataset.theme = S.theme;
    document.documentElement.style.setProperty("--fs", S.font + "px");
    document.documentElement.style.setProperty("--lh", String(S.lh));
    const meta = document.querySelector('meta[name="theme-color"]');
    const colors = { light: "#fdfbf7", sepia: "#f4e8d3", dark: "#14140f" };
    if (meta) meta.setAttribute("content", colors[S.theme] || "#fdfbf7");
    $("fs-val").textContent = S.font + " px";
    document.querySelectorAll("#seg-lh button").forEach((b) => b.classList.toggle("on", Math.abs(Number(b.dataset.v) - S.lh) < 0.01));
    document.querySelectorAll("#seg-theme button").forEach((b) => b.classList.toggle("on", b.dataset.v === S.theme));
    $("tg-pen").classList.toggle("on", S.penOn);
    $("tg-edit").classList.toggle("on", S.editOn);
    $("pen-width").value = String(S.penWidth);
    $("pen-width-val").textContent = String(S.penWidth);
    document.querySelectorAll("#swatches .swatch").forEach((b) => b.classList.toggle("on", b.dataset.c === S.penColor));
    el.pen.classList.toggle("active", S.penOn);
    if (S.penOn) el.viewport.classList.remove("paged-hint");
  }
  async function renderShelf() {
    const books = (await db.all("books")).sort((a, b) => b.addedAt - a.addedAt);
    const progs = await db.all("progress");
    const progMap = new Map(progs.map((p) => [p.bookId, p]));
    if (!books.length) {
      el.shelfList.innerHTML = '<div class="empty"><b>\u4E66\u67B6\u8FD8\u662F\u7A7A\u7684</b>\u70B9\u53F3\u4E0A\u89D2\u300C\u5BFC\u5165 CHM\u300D\u9009\u62E9\u624B\u673A\u91CC\u7684 .chm \u6587\u4EF6<br>\u6240\u6709\u89E3\u6790\u90FD\u5728\u672C\u673A\u5B8C\u6210\uFF0C\u4E0D\u4F1A\u4E0A\u4F20</div>';
      return;
    }
    el.shelfList.innerHTML = books.map((b) => {
      const p = progMap.get(b.id);
      const pct = p && p.pages > 1 ? Math.min(99, Math.round((p.page + 1) / p.pages * 100)) : 0;
      const sub = p && p.chapterName ? p.chapterName : b.toc && b.toc.length ? b.toc.length + " \u4E2A\u7AE0\u8282" : "\u2014";
      return `<div class="bookcard" data-id="${b.id}">
      <div class="cover" style="background:${coverColor(b.title || b.name)}">${esc2((b.title || b.name || "?").slice(0, 2))}</div>
      <div class="bt">${esc2(b.title || b.name)}</div>
      <div class="meta"><span>${esc2(String(sub).slice(0, 16))}</span><span>${pct ? pct + "%" : fmtSize(b.size)}</span></div>
      <button class="del" data-del="${b.id}" title="\u5220\u9664">\u2715</button>
    </div>`;
    }).join("");
  }
  var esc2 = (s) => String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  var fmtSize = (n) => n > 1048576 ? (n / 1048576).toFixed(1) + " MB" : Math.max(1, Math.round(n / 1024)) + " KB";
  var COVER_PALETTE = [
    [176, 82, 44],
    [92, 108, 74],
    [72, 88, 132],
    [46, 108, 110],
    [126, 74, 96],
    [154, 112, 52],
    [78, 96, 122],
    [120, 96, 60]
  ];
  function coverColor(seed) {
    let h = 0;
    for (let i = 0; i < seed.length; i++) h = h * 31 + seed.charCodeAt(i) >>> 0;
    const c = COVER_PALETTE[h % COVER_PALETTE.length];
    const light = c.map((v) => Math.min(255, Math.round(v * 1.22))).join(",");
    const dark = c.map((v) => Math.round(v * 0.78)).join(",");
    return `linear-gradient(135deg, rgb(${light}), rgb(${dark}))`;
  }
  async function importBytes(bytes, name) {
    loading(true, "\u6B63\u5728\u89E3\u6790 CHM\u2026");
    await new Promise((r) => setTimeout(r, 30));
    try {
      if (!isChm(new Uint8Array(bytes.slice(0, 8)))) throw new Error("\u8FD9\u4E0D\u662F\u6709\u6548\u7684 CHM \u6587\u4EF6\uFF08\u7F3A\u5C11 ITSF \u5934\uFF09");
      const reader = await openReader(bytes);
      const meta = safe(() => reader.getMetadata(), {}) || {};
      const toc = buildToc(reader);
      const files = safe(() => reader.listFiles(), []) || [];
      const base = (name || "").replace(/\.chm$/i, "");
      const cleanMetaTitle = meta.title && !meta.title.includes("\uFFFD") ? meta.title.trim() : "";
      const book = {
        id: uid(),
        name: name || "book.chm",
        title: cleanMetaTitle || toc[0] && toc[0].name || base || "\u672A\u547D\u540D",
        size: bytes.byteLength,
        addedAt: Date.now(),
        bytes,
        toc,
        defaultTopic: normalizePath2(meta.defaultTopic || ""),
        fileCount: files.length
      };
      safe(() => reader.close());
      await db.put("books", book);
      await renderShelf();
      loading(false);
      await openBook(book);
      toast(`\u5DF2\u5BFC\u5165\uFF1A\u300A${book.title}\u300B`);
    } catch (e) {
      loading(false);
      console.error(e);
      toast("\u5BFC\u5165\u5931\u8D25\uFF1A" + (e && e.message ? e.message : "\u672A\u77E5\u9519\u8BEF"), 3200);
    }
  }
  async function handleFile(file) {
    if (!file) return;
    if (file.size > 80 * 1024 * 1024) {
      toast("\u6587\u4EF6\u8D85\u8FC7 80MB\uFF0C\u624B\u673A\u7AEF\u53EF\u80FD\u5185\u5B58\u4E0D\u8DB3", 3e3);
    }
    const bytes = await file.arrayBuffer();
    await importBytes(bytes, file.name);
  }
  function findExisting(path) {
    if (!path) return "";
    const p = normalizePath2(path);
    if (safe(() => S.reader.exists(p), false)) return p;
    const hit = S.fileMap.get(p.toLowerCase()) || S.fileMap.get(p.toLowerCase().replace(/^\//, ""));
    return hit || "";
  }
  async function openBook(book) {
    loading(true, "\u6B63\u5728\u6253\u5F00\u2026");
    try {
      if (S.reader) {
        safe(() => S.reader.close());
        S.reader = null;
      }
      clearResourceCache();
      S.book = book;
      S.reader = await openReader(book.bytes);
      S.fileMap = /* @__PURE__ */ new Map();
      (safe(() => S.reader.listFiles(), []) || []).forEach((p) => {
        S.fileMap.set(String(p).toLowerCase(), p);
        S.fileMap.set(String(p).toLowerCase().replace(/^\//, ""), p);
      });
      S.toc = book.toc && book.toc.length ? book.toc : buildToc(S.reader);
      S.tocMap = new Map(S.toc.filter((e) => e.path).map((e) => [normalizePath2(e.path).toLowerCase(), e]));
      el.rdTitle.textContent = book.title || book.name;
      $("book-info").innerHTML = `\u300A${esc2(book.title)}\u300B\xB7 ${fmtSize(book.size)} \xB7 ${S.toc.length} \u4E2A\u7AE0\u8282 \xB7 ${book.fileCount || "\u2014"} \u4E2A\u6587\u4EF6<br>\u6240\u6709\u6570\u636E\u90FD\u4FDD\u5B58\u5728\u672C\u673A\uFF08IndexedDB\uFF09`;
      const prog = await db.get("progress", book.id);
      const startPath = findExisting(prog && prog.chapter) || findExisting(book.defaultTopic) || S.toc[0] && findExisting(S.toc[0].path) || findExisting((safe(() => S.reader.listFiles("**/*.htm*"), []) || [])[0] || "");
      showScreen("reader");
      await loadChapter(startPath, { page: prog && prog.chapter === startPath ? prog.page : 0, block: prog && prog.chapter === startPath ? prog.block : void 0 });
      loading(false);
    } catch (e) {
      loading(false);
      console.error(e);
      toast("\u6253\u5F00\u5931\u8D25\uFF1A" + (e && e.message ? e.message : "\u672A\u77E5\u9519\u8BEF"), 3e3);
      showScreen("shelf");
    }
  }
  async function loadChapter(path, opts = {}) {
    const target = findExisting(path);
    if (!target) {
      toast("\u627E\u4E0D\u5230\u8BE5\u7AE0\u8282");
      return;
    }
    S.chapter = target;
    S.hl = opts.highlight || "";
    const entry = S.tocMap.get(target.toLowerCase());
    S.chapterName = entry ? entry.name : target.split("/").pop() || "";
    el.rdChapter.textContent = S.chapterName;
    const html = decodeFile(S.reader, target);
    const ctx = {
      resolvePath: (href) => resolvePath(target, href),
      resource: (p) => p && !/^https?:/i.test(p) ? resourceUrl(S.reader, findExisting(p) || p) : ""
    };
    const { blocks } = extractBlocks(html, ctx);
    S.patches = /* @__PURE__ */ new Map();
    const allEdits = await db.all("edits");
    for (const e of allEdits) {
      if (e.bookId === S.book.id && e.chapter === target) S.patches.set(e.index, e);
    }
    S.drawings = [];
    const allStrokes = await db.all("strokes");
    for (const st of allStrokes) {
      if (st.bookId === S.book.id && st.chapter === target) {
        for (const s of st.strokes) S.drawings.push({ blockIndex: st.blockIndex, ...s });
      }
    }
    renderBlocks(blocks);
    layout(void 0, opts.block, opts.page);
    el.viewport.scrollTop = 0;
    markTocCurrent();
    if (!opts.keepProgress) saveProgress();
  }
  function renderBlocks(blocks) {
    el.flow.innerHTML = "";
    S.blocks = [];
    const frag = document.createDocumentFragment();
    blocks.forEach((b, i) => {
      const tagName = b.tag === "table" ? "div" : b.tag;
      const node = document.createElement(tagName);
      node.className = "blk " + b.tag;
      node.dataset.i = String(i);
      let html = b.html;
      const patch = S.patches.get(i);
      if (patch && patch.orig === textOf(b.html)) {
        html = patch.html;
        node.classList.add("patched");
      }
      if (b.tag === "table") node.innerHTML = "<table>" + html + "</table>";
      else if (b.tag === "hr") node.innerHTML = "";
      else node.innerHTML = html;
      if (b.tag === "li") node.dataset.mark = b.ord ? b.ord + "." : "\xB7";
      if (S.hl) highlightIn(node, S.hl);
      S.blocks.push({ ...b, el: node });
      frag.appendChild(node);
    });
    el.flow.appendChild(frag);
  }
  function highlightIn(root, kw) {
    if (!kw) return;
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    const targets = [];
    let n;
    while (n = walker.nextNode()) if (n.nodeValue.toLowerCase().includes(kw.toLowerCase())) targets.push(n);
    for (const t of targets) {
      const parts = t.nodeValue.split(new RegExp(`(${kw.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")})`, "ig"));
      const span = document.createElement("span");
      parts.forEach((p) => {
        if (p.toLowerCase() === kw.toLowerCase()) {
          const m = document.createElement("mark");
          m.className = "hit";
          m.textContent = p;
          span.appendChild(m);
        } else span.appendChild(document.createTextNode(p));
      });
      t.parentNode.replaceChild(span, t);
    }
  }
  function contentBox() {
    const r = pagebox.getBoundingClientRect();
    return { left: r.left, top: r.top, w: r.width, h: r.height };
  }
  function layout(anchorIndex, atBlock, atPage) {
    const box = contentBox();
    if (box.w <= 0 || box.h <= 0) return;
    S.padL = box.left;
    el.flow.classList.add("instant");
    el.flow.style.transform = "translateX(0)";
    S.page = 0;
    el.flow.style.width = box.w + "px";
    el.flow.style.height = box.h + "px";
    el.flow.style.columnWidth = box.w + "px";
    S.pageW = box.w;
    const total = el.flow.scrollWidth;
    S.pages = Math.max(1, Math.round(total / box.w) || 1);
    resizePen(box);
    let page = 0;
    if (typeof atBlock === "number" && S.blocks[atBlock]) {
      page = pageOfBlock(atBlock);
    } else if (typeof atPage === "number") {
      page = atPage;
    } else if (typeof anchorIndex === "number" && S.blocks[anchorIndex]) {
      page = pageOfBlock(anchorIndex);
    }
    setPage(Math.max(0, Math.min(page, S.pages - 1)), true);
    updatePager();
  }
  function blockX(i) {
    const b = S.blocks[i];
    if (!b) return 0;
    const r = b.el.getBoundingClientRect();
    return r.left - contentBox().left + S.page * S.pageW;
  }
  function pageOfBlock(i) {
    const x = blockX(i);
    return Math.max(0, Math.floor(x / Math.max(1, S.pageW) + 0.02));
  }
  function firstVisibleBlock() {
    if (!S.blocks.length) return 0;
    const box = contentBox();
    for (let i = 0; i < S.blocks.length; i++) {
      const r = S.blocks[i].el.getBoundingClientRect();
      if (r.right > box.left + 1 && r.left < box.left + box.w * 0.6) return i;
    }
    return 0;
  }
  var penFadeTimer = null;
  function revealPen() {
    el.pen.style.opacity = "1";
    drawPen();
  }
  function setPage(p, instant) {
    S.page = Math.max(0, Math.min(p, S.pages - 1));
    const animate = !instant && !S.penOn;
    if (animate) {
      el.pen.style.opacity = "0";
      clearTimeout(penFadeTimer);
      penFadeTimer = setTimeout(revealPen, 360);
      el.flow.classList.remove("instant");
    } else {
      el.flow.classList.add("instant");
      requestAnimationFrame(() => el.flow.classList.remove("instant"));
    }
    el.flow.style.transform = `translateX(${-S.page * S.pageW}px)`;
    updatePager();
    if (!animate) revealPen();
    saveProgressSoon();
  }
  function updatePager() {
    el.pageno.textContent = String(S.page + 1);
    el.pagetotal.textContent = String(S.pages);
    el.bar.style.width = (S.page + 1) / S.pages * 100 + "%";
  }
  function turn(delta) {
    if (delta > 0 && S.page >= S.pages - 1) {
      const next = nextChapterPath(1);
      if (next) {
        loadChapter(next, { autoplay: true });
        return;
      }
      toast("\u5DF2\u7ECF\u662F\u5168\u4E66\u7684\u6700\u540E\u4E00\u8282\u4E86");
      return;
    }
    if (delta < 0 && S.page <= 0) {
      const prev = nextChapterPath(-1);
      if (prev) {
        loadChapter(prev, { page: Number.MAX_SAFE_INTEGER });
        return;
      }
      toast("\u5DF2\u7ECF\u662F\u5168\u4E66\u7684\u7B2C\u4E00\u8282\u4E86");
      return;
    }
    setPage(S.page + delta, false);
  }
  function nextChapterPath(dir) {
    const cur = normalizePath2(S.chapter).toLowerCase();
    const entries = S.toc.filter((e) => e.path);
    const idx = entries.findIndex((e) => normalizePath2(e.path).toLowerCase() === cur);
    if (idx < 0) return "";
    for (let i = idx + dir; i >= 0 && i < entries.length; i += dir) {
      if (normalizePath2(entries[i].path).toLowerCase() === cur) continue;
      const p = findExisting(entries[i].path);
      if (p) return p;
    }
    return "";
  }
  var progTimer = null;
  function saveProgressSoon() {
    clearTimeout(progTimer);
    progTimer = setTimeout(saveProgress, 600);
  }
  async function saveProgress() {
    if (!S.book || !S.chapter) return;
    try {
      await db.put("progress", {
        bookId: S.book.id,
        chapter: S.chapter,
        chapterName: S.chapterName,
        page: S.page,
        pages: S.pages,
        block: firstVisibleBlock(),
        ts: Date.now()
      });
    } catch {
    }
  }
  var dpr = () => Math.min(3, window.devicePixelRatio || 1);
  function resizePen(box) {
    el.pen.width = Math.round(box.w * dpr());
    el.pen.height = Math.round(box.h * dpr());
    const vr = el.viewport.getBoundingClientRect();
    el.pen.style.left = box.left - vr.left + "px";
    el.pen.style.top = box.top - vr.top + "px";
    el.pen.style.width = box.w + "px";
    el.pen.style.height = box.h + "px";
    penCtx.setTransform(dpr(), 0, 0, dpr(), 0, 0);
    drawPen();
  }
  function visibleRect(i) {
    const b = S.blocks[i];
    if (!b) return null;
    const box = contentBox();
    const r = b.el.getBoundingClientRect();
    if (r.right < box.left - 1 || r.left > box.left + box.w + 1) return null;
    return r;
  }
  function drawPen() {
    const box = contentBox();
    penCtx.setTransform(dpr(), 0, 0, dpr(), 0, 0);
    penCtx.clearRect(0, 0, box.w, box.h);
    const vr = el.viewport.getBoundingClientRect();
    for (const s of S.drawings) {
      const r = visibleRect(s.blockIndex);
      if (!r || !r.width || !r.height) continue;
      const ox = r.left - box.left;
      const oy = r.top - box.top;
      penCtx.strokeStyle = s.c;
      penCtx.lineWidth = s.w;
      penCtx.lineCap = "round";
      penCtx.lineJoin = "round";
      penCtx.globalAlpha = s.a || 1;
      penCtx.beginPath();
      s.pts.forEach(([nx, ny], idx) => {
        const x = ox + nx * r.width;
        const y = oy + ny * r.height;
        if (idx === 0) penCtx.moveTo(x, y);
        else penCtx.lineTo(x, y);
      });
      penCtx.stroke();
    }
    penCtx.globalAlpha = 1;
  }
  var drawing = null;
  function localPoint(e) {
    const box = contentBox();
    return { x: e.clientX - box.left, y: e.clientY - box.top };
  }
  function blockAtPoint(x, y) {
    const box = contentBox();
    const stack = document.elementsFromPoint(box.left + x, box.top + y) || [];
    for (const node of stack) {
      if (node.id === "pen") continue;
      const blk = node.closest ? node.closest(".blk") : null;
      if (!blk || blk.dataset.i == null) continue;
      const r = blk.getBoundingClientRect();
      if (!r.width || !r.height) continue;
      return { i: Number(blk.dataset.i), rect: r };
    }
    return null;
  }
  el.pen.addEventListener("pointerdown", (e) => {
    if (!S.penOn) return;
    el.pen.setPointerCapture(e.pointerId);
    const p = localPoint(e);
    const hit = blockAtPoint(p.x, p.y);
    if (!hit) return;
    if (S.eraser) {
      const box = contentBox();
      const vr = el.viewport.getBoundingClientRect();
      const idx = S.drawings.findIndex((s) => {
        if (s.blockIndex !== hit.i) return false;
        const r = visibleRect(s.blockIndex);
        if (!r) return false;
        const ox = r.left - box.left;
        const oy = r.top - box.top;
        return s.pts.some(([nx, ny]) => Math.hypot(ox + nx * r.width - p.x, oy + ny * r.height - p.y) < 16);
      });
      if (idx >= 0) {
        const [removed] = S.drawings.splice(idx, 1);
        persistStrokes(removed.blockIndex);
        drawPen();
      }
      return;
    }
    drawing = {
      blockIndex: hit.i,
      rect: hit.rect,
      c: S.penColor,
      w: S.penWidth,
      a: S.penColor === "#f2c94c" ? 0.45 : 1,
      pts: []
    };
    addPoint(p);
  });
  function addPoint(p) {
    if (!drawing) return;
    const { rect } = drawing;
    const nx = (p.x + contentBox().left - rect.left) / rect.width;
    const ny = (p.y + contentBox().top - rect.top) / rect.height;
    drawing.pts.push([nx, ny]);
    const vr = el.viewport.getBoundingClientRect();
    const box = contentBox();
    penCtx.strokeStyle = drawing.c;
    penCtx.lineWidth = drawing.w;
    penCtx.lineCap = "round";
    penCtx.lineJoin = "round";
    penCtx.globalAlpha = drawing.a;
    const x = rect.left - box.left + nx * rect.width;
    const y = rect.top - box.top + ny * rect.height;
    if (drawing.pts.length === 1) {
      penCtx.beginPath();
      penCtx.arc(x, y, drawing.w / 2, 0, Math.PI * 2);
      penCtx.fillStyle = drawing.c;
      penCtx.fill();
    } else {
      const prev = drawing.pts[drawing.pts.length - 2];
      const px = rect.left - box.left + prev[0] * rect.width;
      const py = rect.top - box.top + prev[1] * rect.height;
      penCtx.beginPath();
      penCtx.moveTo(px, py);
      penCtx.lineTo(x, y);
      penCtx.stroke();
    }
    penCtx.globalAlpha = 1;
  }
  el.pen.addEventListener("pointermove", (e) => {
    if (!drawing) return;
    addPoint(localPoint(e));
  });
  el.pen.addEventListener("pointerup", () => {
    if (!drawing) return;
    if (drawing.pts.length > 1) {
      const { blockIndex, c, w, a, pts } = drawing;
      S.drawings.push({ blockIndex, c, w, a, pts });
      persistStrokes(blockIndex);
    }
    drawing = null;
    drawPen();
  });
  el.pen.addEventListener("pointercancel", () => {
    drawing = null;
    drawPen();
  });
  async function persistStrokes(blockIndex) {
    if (!S.book) return;
    const strokes = S.drawings.filter((s) => s.blockIndex === blockIndex).map((s) => ({ c: s.c, w: s.w, a: s.a, pts: s.pts.map(([x, y]) => [+x.toFixed(4), +y.toFixed(4)]) }));
    try {
      await db.put("strokes", {
        id: strokeId(S.book.id, S.chapter, blockIndex),
        bookId: S.book.id,
        chapter: S.chapter,
        blockIndex,
        strokes
      });
    } catch (e) {
      console.warn(e);
    }
  }
  function undoStroke() {
    if (!S.drawings.length) return toast("\u672C\u9875\u6CA1\u6709\u53EF\u64A4\u9500\u7684\u7B14\u8FF9");
    const pageBlocks = new Set(S.blocks.map((b, i) => visibleRect(i) ? i : -1).filter((i) => i >= 0));
    for (let i = S.drawings.length - 1; i >= 0; i--) {
      if (pageBlocks.has(S.drawings[i].blockIndex)) {
        const [r] = S.drawings.splice(i, 1);
        persistStrokes(r.blockIndex);
        drawPen();
        return;
      }
    }
    toast("\u672C\u9875\u6CA1\u6709\u53EF\u64A4\u9500\u7684\u7B14\u8FF9");
  }
  function clearPageStrokes() {
    const pageBlocks = new Set(S.blocks.map((b, i) => visibleRect(i) ? i : -1).filter((i) => i >= 0));
    const keep = [];
    const touched = /* @__PURE__ */ new Set();
    for (const s of S.drawings) {
      if (pageBlocks.has(s.blockIndex)) touched.add(s.blockIndex);
      else keep.push(s);
    }
    if (!touched.size) return toast("\u672C\u9875\u6CA1\u6709\u7B14\u8FF9");
    S.drawings = keep;
    touched.forEach((i) => persistStrokes(i));
    drawPen();
    toast("\u5DF2\u6E05\u9664\u672C\u9875\u7B14\u8FF9");
  }
  function bindReaderGestures() {
    let gesture = null;
    let longTimer = null;
    const SWIPE_MIN = 40;
    const cancelLong = () => {
      clearTimeout(longTimer);
      longTimer = null;
    };
    function begin(x, y) {
      if (S.penOn) return;
      gesture = { x, y, t: Date.now(), moved: false };
      const hit = document.elementFromPoint(x, y);
      const blk = hit && hit.closest ? hit.closest(".blk") : null;
      cancelLong();
      if (blk) {
        longTimer = setTimeout(() => {
          if (!gesture || gesture.moved || S.penOn) return;
          openEditor(Number(blk.dataset.i));
        }, 550);
      }
    }
    function move(x, y) {
      if (!gesture) return;
      if (Math.abs(x - gesture.x) > 8 || Math.abs(y - gesture.y) > 8) {
        gesture.moved = true;
        cancelLong();
      }
    }
    function end(x, y) {
      cancelLong();
      if (!gesture) return;
      const g = gesture;
      gesture = null;
      if (S.penOn) return;
      const dx = x - g.x;
      const dy = y - g.y;
      const dt = Date.now() - g.t;
      if (Math.abs(dx) >= SWIPE_MIN && Math.abs(dx) > Math.abs(dy) * 1.1) {
        turn(dx < 0 ? 1 : -1);
        return;
      }
      if (g.moved || dt > 520) return;
      const hit = document.elementFromPoint(x, y);
      const link = hit && hit.closest ? hit.closest("a[data-href]") : null;
      if (link) {
        const href = link.getAttribute("data-href");
        if (href && href !== "#") {
          handleLink(href);
          return;
        }
      }
      const blk = hit && hit.closest ? hit.closest(".blk") : null;
      if (S.editOn && blk) {
        openEditor(Number(blk.dataset.i));
        return;
      }
      const rect = el.viewport.getBoundingClientRect();
      const rel = (x - rect.left) / Math.max(1, rect.width);
      if (rel < 0.3) turn(-1);
      else if (rel > 0.7) turn(1);
    }
    el.viewport.addEventListener("touchstart", (e) => {
      if (e.touches.length !== 1) {
        cancelLong();
        gesture = null;
        return;
      }
      const t = e.touches[0];
      begin(t.clientX, t.clientY);
    }, { passive: true });
    el.viewport.addEventListener("touchmove", (e) => {
      if (e.touches.length !== 1) return;
      const t = e.touches[0];
      move(t.clientX, t.clientY);
    }, { passive: true });
    el.viewport.addEventListener("touchend", (e) => {
      const t = e.changedTouches && e.changedTouches[0];
      if (!t) {
        cancelLong();
        gesture = null;
        return;
      }
      end(t.clientX, t.clientY);
    }, { passive: true });
    el.viewport.addEventListener("touchcancel", () => {
      cancelLong();
      gesture = null;
    });
    el.viewport.addEventListener("pointerdown", (e) => {
      if (e.pointerType === "touch") return;
      begin(e.clientX, e.clientY);
    });
    el.viewport.addEventListener("pointermove", (e) => {
      if (e.pointerType === "touch") return;
      move(e.clientX, e.clientY);
    });
    el.viewport.addEventListener("pointerup", (e) => {
      if (e.pointerType === "touch") return;
      end(e.clientX, e.clientY);
    });
    el.viewport.addEventListener("pointercancel", () => {
      cancelLong();
      gesture = null;
    });
  }
  function handleLink(href, e) {
    if (/^https?:/i.test(href)) {
      if (e && e.preventDefault) e.preventDefault();
      window.open(href, "_blank", "noopener");
      return;
    }
    const p = findExisting(href);
    if (p) loadChapter(p, {});
    else toast("\u94FE\u63A5\u6307\u5411\u7684\u9875\u9762\u4E0D\u5728\u672C\u4E66\u4E2D");
  }
  var editingIndex = -1;
  function ensureEditorModal() {
    let m = $("edit-modal");
    if (m) return m;
    m = document.createElement("div");
    m.id = "edit-modal";
    m.className = "sheet";
    m.style.zIndex = "30";
    m.innerHTML = `
    <div class="handle"></div>
    <div class="shead"><span class="grow">\u4FEE\u6539\u6BB5\u843D</span><button class="icon-btn" id="em-close">\u2715</button></div>
    <div class="sbody">
      <textarea id="em-text" style="width:100%;min-height:150px;font-size:15px;line-height:1.7;padding:12px;border-radius:12px;border:1px solid var(--line);background:var(--panel-2);color:var(--ink);font-family:inherit;resize:vertical"></textarea>
      <div class="hint" style="margin:8px 0 4px">\u4FEE\u6539\u4FDD\u5B58\u5728\u672C\u673A\uFF0C\u4E0D\u5F71\u54CD\u539F\u59CB .chm\uFF1B\u53EF\u5728\u8BBE\u7F6E\u91CC\u5BFC\u51FA\u6539\u8FC7\u7684\u5168\u4E66\u3002</div>
      <div style="display:flex;gap:10px;justify-content:flex-end;padding:6px 0 10px">
        <button class="btn ghost" id="em-cancel">\u53D6\u6D88</button>
        <button class="btn" id="em-save">\u4FDD\u5B58</button>
      </div>
    </div>`;
    el.reader.appendChild(m);
    m.querySelector("#em-close").onclick = () => closeEditorModal();
    m.querySelector("#em-cancel").onclick = () => closeEditorModal();
    m.querySelector("#em-save").onclick = () => commitEdit();
    return m;
  }
  function openEditor(i) {
    const b = S.blocks[i];
    if (!b) return;
    editingIndex = i;
    const m = ensureEditorModal();
    const ta = m.querySelector("#em-text");
    ta.value = textOf(b.el.innerHTML).replace(/\s+/g, " ").trim();
    m.classList.add("show");
    setTimeout(() => {
      ta.focus();
      ta.setSelectionRange(ta.value.length, ta.value.length);
    }, 60);
  }
  function closeEditorModal() {
    const m = $("edit-modal");
    if (m) m.classList.remove("show");
    editingIndex = -1;
  }
  async function commitEdit() {
    const m = $("edit-modal");
    const i = editingIndex;
    if (!m || i < 0) return;
    const text = m.querySelector("#em-text").value.trim();
    const orig = textOf(S.blocks[i].html);
    if (!text) {
      toast("\u5185\u5BB9\u4E0D\u80FD\u4E3A\u7A7A");
      return;
    }
    await db.put("edits", {
      id: editsId(S.book.id, S.chapter, i),
      bookId: S.book.id,
      chapter: S.chapter,
      index: i,
      orig,
      html: esc2(text).replace(/\n/g, "<br>"),
      ts: Date.now()
    });
    S.patches.set(i, { orig, html: esc2(text).replace(/\n/g, "<br>") });
    const node = S.blocks[i].el;
    node.innerHTML = esc2(text).replace(/\n/g, "<br>");
    node.classList.add("patched");
    if (S.hl) highlightIn(node, S.hl);
    closeEditorModal();
    layout(i);
    toast("\u5DF2\u4FDD\u5B58\u4FEE\u6539");
  }
  async function addBookmark() {
    if (!S.book) return;
    const i = firstVisibleBlock();
    const text = S.blocks[i] ? textOf(S.blocks[i].el.innerHTML).slice(0, 60) : S.chapterName;
    await db.put("bookmarks", {
      id: uid(),
      bookId: S.book.id,
      chapter: S.chapter,
      chapterName: S.chapterName,
      page: S.page,
      block: i,
      excerpt: text,
      ts: Date.now()
    });
    await renderMarks();
    toast("\u5DF2\u52A0\u4E66\u7B7E");
  }
  async function renderMarks() {
    if (!S.book) return;
    const all = await db.all("bookmarks");
    const list = all.filter((m) => m.bookId === S.book.id).sort((a, b) => b.ts - a.ts);
    const box = $("marks-list");
    if (!list.length) {
      box.innerHTML = '<div class="empty" style="padding:34px 10px">\u8FD8\u6CA1\u6709\u4E66\u7B7E<br>\u5728\u9605\u8BFB\u65F6\u70B9\u300C\uFF0B \u5F53\u524D\u4F4D\u7F6E\u300D</div>';
      return;
    }
    box.innerHTML = list.map((m) => `
    <div class="mark-item" data-id="${m.id}">
      <div class="mi-main" data-open="${m.id}">
        <div class="mi-t">${esc2(m.chapterName)} \xB7 \u7B2C ${m.page + 1} \u9875</div>
        <div class="mi-s">${esc2(m.excerpt || "")}</div>
        <div class="mi-s" style="opacity:.7">${new Date(m.ts).toLocaleString("zh-CN", { month: "numeric", day: "numeric", hour: "2-digit", minute: "2-digit" })}</div>
      </div>
      <button class="del" data-delmark="${m.id}">\u2715</button>
    </div>`).join("");
  }
  async function doSearch() {
    const kw = $("search-input").value.trim();
    if (!kw || !S.reader) return;
    const box = $("search-results");
    box.innerHTML = '<div class="hint" style="padding:10px 0">\u641C\u7D22\u4E2D\u2026</div>';
    await new Promise((r) => setTimeout(r, 20));
    let results = [];
    try {
      results = (S.reader.search(kw, { maxResults: 80, maxMatchesPerFile: 3 }) || []).filter((r) => /\.html?$/i.test(r.path)).slice(0, 40);
    } catch (e) {
      box.innerHTML = '<div class="hint">\u641C\u7D22\u51FA\u9519\uFF1A' + esc2(e.message || "") + "</div>";
      return;
    }
    if (!results.length) {
      box.innerHTML = '<div class="hint" style="padding:10px 0">\u6CA1\u6709\u627E\u5230\u300C' + esc2(kw) + "\u300D</div>";
      return;
    }
    box.innerHTML = results.map((r) => {
      const entry = S.tocMap.get(normalizePath2(r.path).toLowerCase());
      const name = entry ? entry.name : r.fileName || r.path;
      const m = r.matches[0];
      const plain = (m ? m.context : "").replace(/<[^>]*>/g, " ").replace(/&nbsp;/g, " ").replace(/\s+/g, " ").trim().replace(/^[^\u4e00-\u9fa5A-Za-z0-9\(\[]+/, "").slice(0, 120);
      const ctx = esc2(plain).replace(new RegExp(`(${kwRe(kw)})`, "ig"), "<em>$1</em>");
      return `<div class="hit-item" data-path="${esc2(r.path)}" data-kw="${esc2(kw)}">
      <div class="ht">${esc2(fixName(name))} <span style="color:var(--ink-2);font-weight:400">(${r.matches.length})</span></div>
      <div class="hc">${ctx || "\uFF08\u547D\u4E2D\u5728\u6B63\u6587\u4E2D\uFF09"}</div>
    </div>`;
    }).join("");
  }
  async function exportBook() {
    if (!S.book) return;
    const all = await db.all("edits");
    const mine = all.filter((e) => e.bookId === S.book.id);
    if (!mine.length) {
      toast("\u8FD8\u6CA1\u6709\u4FEE\u6539\u5185\u5BB9\uFF0C\u5148\u5F00\u542F\u300C\u6539\u6587\u6863\u300D\u8BD5\u8BD5");
      return;
    }
    const chapters = [...new Set(mine.map((e) => e.chapter))];
    let htmlOut = `<!DOCTYPE html><html lang="zh-CN"><head><meta charset="utf-8"><title>${esc2(S.book.title)}\uFF08\u4FEE\u8BA2\u7248\uFF09</title>
<style>body{font-family:serif;line-height:1.8;max-width:760px;margin:40px auto;padding:0 20px;color:#26221d}
h1{font-family:system-ui;font-size:24px}hr{border:0;border-top:1px solid #ddd;margin:28px 0}.blk{margin:0 0 .8em}</style></head><body>`;
    htmlOut += `<h1>${esc2(S.book.title)}</h1><p style="color:#888">\u5BFC\u51FA\u65F6\u95F4\uFF1A${(/* @__PURE__ */ new Date()).toLocaleString("zh-CN")} \xB7 \u5171\u4FEE\u6539 ${mine.length} \u6BB5</p>`;
    for (const ch of chapters) {
      const entry = S.tocMap.get(ch.toLowerCase());
      htmlOut += `<hr><h2 style="font-family:system-ui">${esc2(entry ? entry.name : ch)}</h2>`;
      const edits = mine.filter((e) => e.chapter === ch).sort((a, b) => a.index - b.index);
      htmlOut += edits.map((e) => `<div class="blk">${e.html}</div>`).join("");
    }
    htmlOut += "</body></html>";
    download(`${safeName(S.book.title)}-\u4FEE\u8BA2\u7248.html`, htmlOut, "text/html;charset=utf-8");
    toast(`\u5DF2\u5BFC\u51FA ${chapters.length} \u4E2A\u7AE0\u8282\u7684\u4FEE\u6539`);
  }
  var safeName = (s) => String(s || "book").replace(/[\\/:*?"<>|]/g, "_").slice(0, 40);
  function download(name, content, mime) {
    const blob = new Blob([content], { type: mime });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = name;
    document.body.appendChild(a);
    a.click();
    setTimeout(() => {
      URL.revokeObjectURL(a.href);
      a.remove();
    }, 1500);
  }
  function renderToc() {
    $("toc-count").textContent = S.toc.length + " \u9879";
    el.tocList.innerHTML = S.toc.map((e, i) => {
      const lvl = Math.min(3, e.level || 0);
      const cur = e.path && normalizePath2(e.path).toLowerCase() === S.chapter.toLowerCase();
      return `<button class="toc-item l${lvl}${cur ? " cur" : ""}" data-i="${i}">${esc2(fixName(e.name))}</button>`;
    }).join("");
    markTocCurrent();
  }
  function markTocCurrent() {
    document.querySelectorAll("#toc-list .toc-item").forEach((n) => {
      const e = S.toc[Number(n.dataset.i)];
      n.classList.toggle("cur", !!e && e.path && normalizePath2(e.path).toLowerCase() === S.chapter.toLowerCase());
    });
  }
  function bindEvents() {
    $("btn-import").onclick = () => el.fileInput.click();
    el.fileInput.onchange = async (e) => {
      const f = e.target.files && e.target.files[0];
      e.target.value = "";
      if (f) await handleFile(f);
    };
    $("btn-demo").onclick = async () => {
      const books = await db.all("books");
      const found = books.find((b) => b.name === "demo.chm");
      if (found) {
        await openBook(found);
        return;
      }
      loading(true, "\u6B63\u5728\u52A0\u8F7D\u793A\u4F8B\u2026");
      try {
        const resp = await fetch("demo.chm");
        if (!resp.ok) throw new Error("\u793A\u4F8B\u6587\u4EF6\u7F3A\u5931");
        const buf = await resp.arrayBuffer();
        await importBytes(buf, "demo.chm");
      } catch (e) {
        loading(false);
        toast("\u793A\u4F8B\u52A0\u8F7D\u5931\u8D25\uFF1A" + (e.message || ""), 3e3);
      }
    };
    el.shelfList.addEventListener("click", async (e) => {
      const delBtn = e.target.closest("[data-del]");
      if (delBtn) {
        e.stopPropagation();
        const id = delBtn.dataset.del;
        const books = await db.all("books");
        const b = books.find((x) => x.id === id);
        if (!b) return;
        if (!confirm(`\u5220\u9664\u300A${b.title}\u300B\uFF1F\u672C\u673A\u7684\u6807\u6CE8\u548C\u4E66\u7B7E\u4E5F\u4F1A\u4E00\u8D77\u5220\u9664\u3002`)) return;
        await db.del("books", id);
        await db.del("progress", id);
        const marks = await db.all("bookmarks");
        for (const m of marks.filter((x) => x.bookId === id)) await db.del("bookmarks", m.id);
        const strokes = await db.all("strokes");
        for (const s of strokes.filter((x) => x.bookId === id)) await db.del("strokes", s.id);
        const edits = await db.all("edits");
        for (const s of edits.filter((x) => x.bookId === id)) await db.del("edits", s.id);
        await renderShelf();
        toast("\u5DF2\u5220\u9664");
        return;
      }
      const card = e.target.closest(".bookcard");
      if (card) {
        const books = await db.all("books");
        const b = books.find((x) => x.id === card.dataset.id);
        if (b) await openBook(b);
      }
    });
    $("btn-back").onclick = () => {
      saveProgress();
      showScreen("shelf");
      renderShelf();
    };
    $("prev").onclick = () => turn(-1);
    $("next").onclick = () => turn(1);
    $("btn-toc").onclick = () => {
      renderToc();
      openSheet("toc-drawer");
    };
    $("toc-close").onclick = closeSheets;
    el.scrim.onclick = closeSheets;
    el.tocList.addEventListener("click", (e) => {
      const b = e.target.closest("[data-i]");
      if (!b) return;
      const entry = S.toc[Number(b.dataset.i)];
      closeSheets();
      if (entry && findExisting(entry.path)) loadChapter(entry.path, {});
    });
    $("btn-settings").onclick = () => openSheet("sheet-settings");
    $("fs-up").onclick = () => changeFont(1);
    $("fs-down").onclick = () => changeFont(-1);
    document.querySelectorAll("#seg-lh button").forEach((b) => {
      b.onclick = () => {
        S.lh = Number(b.dataset.v);
        applySettings();
        persistSettings();
        layout(firstVisibleBlock());
      };
    });
    document.querySelectorAll("#seg-theme button").forEach((b) => {
      b.onclick = () => {
        S.theme = b.dataset.v;
        applySettings();
        persistSettings();
      };
    });
    $("tg-pen").onclick = () => {
      S.penOn = !S.penOn;
      S.editOn = S.penOn ? false : S.editOn;
      applySettings();
      if (S.penOn) toast("\u753B\u7B14\u5DF2\u5F00\u542F\uFF1A\u76F4\u63A5\u5728\u9875\u9762\u4E0A\u5199\u753B\uFF08\u7FFB\u9875\u8BF7\u7528\u5E95\u90E8\u7BAD\u5934\uFF09");
    };
    $("tg-edit").onclick = () => {
      S.editOn = !S.editOn;
      if (S.editOn) S.penOn = false;
      applySettings();
      if (S.editOn) toast("\u5DF2\u5F00\u542F\u6539\u5199\uFF1A\u70B9\u51FB\u6BB5\u843D\u5373\u53EF\u4FEE\u6539\u6587\u5B57");
    };
    $("pen-undo").onclick = undoStroke;
    $("pen-clear").onclick = clearPageStrokes;
    $("pen-width").oninput = (e) => {
      S.penWidth = Number(e.target.value);
      $("pen-width-val").textContent = String(S.penWidth);
      persistSettings();
    };
    $("btn-export").onclick = exportBook;
    $("edit-save").onclick = () => commitEdit();
    $("edit-cancel").onclick = () => closeEditorModal();
    $("btn-marks").onclick = async () => {
      await renderMarks();
      openSheet("sheet-marks");
    };
    $("mark-add").onclick = addBookmark;
    $("marks-list").addEventListener("click", async (e) => {
      const delBtn = e.target.closest("[data-delmark]");
      if (delBtn) {
        await db.del("bookmarks", delBtn.dataset.delmark);
        await renderMarks();
        return;
      }
      const open2 = e.target.closest("[data-open]");
      if (!open2) return;
      const all = await db.all("bookmarks");
      const m = all.find((x) => x.id === open2.dataset.open);
      if (!m) return;
      closeSheets();
      if (findExisting(m.chapter)) await loadChapter(m.chapter, { block: m.block });
    });
    $("btn-search").onclick = () => openSheet("sheet-search");
    $("search-go").onclick = doSearch;
    $("search-input").addEventListener("keydown", (e) => {
      if (e.key === "Enter") doSearch();
    });
    $("search-results").addEventListener("click", async (e) => {
      const item = e.target.closest("[data-path]");
      if (!item) return;
      closeSheets();
      await loadChapter(item.dataset.path, { highlight: item.dataset.kw });
      const kw = item.dataset.kw.toLowerCase();
      const idx = S.blocks.findIndex((b) => textOf(b.el.innerHTML).toLowerCase().includes(kw));
      if (idx >= 0) setPage(pageOfBlock(idx), false);
    });
    document.querySelectorAll("[data-close]").forEach((b) => {
      b.onclick = closeSheets;
    });
    window.addEventListener("keydown", (e) => {
      if (el.reader.classList.contains("hidden")) return;
      if (e.key === "ArrowRight") turn(1);
      if (e.key === "ArrowLeft") turn(-1);
    });
    el.flow.addEventListener("transitionend", (e) => {
      if (e.propertyName === "transform") revealPen();
    });
    let rzTimer = null;
    const onResize = () => {
      clearTimeout(rzTimer);
      rzTimer = setTimeout(() => {
        if (el.reader.classList.contains("hidden")) return;
        layout(firstVisibleBlock());
      }, 160);
    };
    window.addEventListener("resize", onResize);
    window.addEventListener("orientationchange", onResize);
    document.addEventListener("dragover", (e) => e.preventDefault());
    document.addEventListener("drop", async (e) => {
      e.preventDefault();
      const f = e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0];
      if (f) await handleFile(f);
    });
    const colors = ["#e0533d", "#f2c94c", "#2f6fdd", "#1f1f1f"];
    $("swatches").innerHTML = colors.map((c) => `<button class="swatch${c === S.penColor ? " on" : ""}" data-c="${c}" style="background:${c}"></button>`).join("");
    $("swatches").addEventListener("click", (e) => {
      const b = e.target.closest("[data-c]");
      if (!b) return;
      S.penColor = b.dataset.c;
      S.eraser = false;
      applySettings();
      persistSettings();
    });
  }
  function changeFont(delta) {
    const anchor = firstVisibleBlock();
    S.font = Math.max(13, Math.min(32, S.font + delta));
    applySettings();
    persistSettings();
    layout(anchor);
    if (S.penOn) revealPen();
  }
  async function boot() {
    bindEvents();
    bindReaderGestures();
    await loadSettings();
    await renderShelf();
    const isNativeShell = location.host === "chmreader.local";
    if ("serviceWorker" in navigator && location.protocol.startsWith("http") && !isNativeShell) {
      navigator.serviceWorker.register("sw.js").catch(() => {
      });
    }
  }
  boot();
})();
