import { createRequire as makeRequire } from "node:module";
const require = makeRequire(import.meta.url);
var __create = Object.create;
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __getProtoOf = Object.getPrototypeOf;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __require = ((x) => typeof require !== "undefined" ? require : typeof Proxy !== "undefined" ? new Proxy(x, { get: (a, b) => (typeof require !== "undefined" ? require : a)[b] }) : x)(function(x) {
  if (typeof require !== "undefined") return require.apply(this, arguments);
  throw Error('Dynamic require of "' + x + '" is not supported');
});
var __commonJS = (cb, mod) => function __require2() {
  try {
    return mod || (0, cb[__getOwnPropNames(cb)[0]])((mod = { exports: {} }).exports, mod), mod.exports;
  } catch (e) {
    throw mod = 0, e;
  }
};
var __export = (target, all) => {
  for (var name in all) __defProp(target, name, { get: all[name], enumerable: true });
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from)) if (!__hasOwnProp.call(to, key) && key !== except) __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target, mod));
var require_constants = __commonJS({ "node_modules/.pnpm/ws@8.23.1/node_modules/ws/lib/constants.js"(exports, module) {
  "use strict";
  var BINARY_TYPES = ["nodebuffer", "arraybuffer", "fragments"];
  var hasBlob = typeof Blob !== "undefined";
  if (hasBlob) BINARY_TYPES.push("blob");
  module.exports = { BINARY_TYPES, CLOSE_TIMEOUT: 3e4, EMPTY_BUFFER: Buffer.alloc(0), GUID: "258EAFA5-E914-47DA-95CA-C5AB0DC85B11", hasBlob, kForOnEventAttribute: /* @__PURE__ */ Symbol("kIsForOnEventAttribute"), kListener: /* @__PURE__ */ Symbol("kListener"), kStatusCode: /* @__PURE__ */ Symbol("status-code"), kWebSocket: /* @__PURE__ */ Symbol("websocket"), NOOP: () => {
  } };
} });
var require_buffer_util = __commonJS({ "node_modules/.pnpm/ws@8.23.1/node_modules/ws/lib/buffer-util.js"(exports, module) {
  "use strict";
  var { websocketMask, websocketUnmask } = __require("http");
  var { types: { isAnyArrayBuffer } } = __require("util");
  var { EMPTY_BUFFER } = require_constants();
  var FastBuffer = Buffer[Symbol.species];
  function concat(list, totalLength) {
    if (list.length === 0) return EMPTY_BUFFER;
    if (list.length === 1) return list[0];
    const target = Buffer.allocUnsafe(totalLength);
    let offset = 0;
    for (let i = 0; i < list.length; i++) {
      const buf = list[i];
      target.set(buf, offset);
      offset += buf.length;
    }
    if (offset < totalLength) {
      return new FastBuffer(target.buffer, target.byteOffset, offset);
    }
    return target;
  }
  function _mask(source, mask, output, offset, length) {
    for (let i = 0; i < length; i++) {
      output[offset + i] = source[i] ^ mask[i & 3];
    }
  }
  function _unmask(buffer, mask) {
    for (let i = 0; i < buffer.length; i++) {
      buffer[i] ^= mask[i & 3];
    }
  }
  function toArrayBuffer(buf) {
    if (buf.length === buf.buffer.byteLength) {
      return buf.buffer;
    }
    return buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.length);
  }
  function toBuffer(data) {
    toBuffer.readOnly = true;
    if (Buffer.isBuffer(data)) return data;
    let buf;
    if (isAnyArrayBuffer(data)) {
      buf = new FastBuffer(data);
    } else if (ArrayBuffer.isView(data)) {
      buf = new FastBuffer(data.buffer, data.byteOffset, data.byteLength);
    } else {
      buf = Buffer.from(data);
      toBuffer.readOnly = false;
    }
    return buf;
  }
  module.exports = { concat, mask: _mask, toArrayBuffer, toBuffer, unmask: _unmask };
  if (websocketMask) {
    module.exports.mask = function(source, mask, output, offset, length) {
      if (length < 24) _mask(source, mask, output, offset, length);
      else websocketMask(source, mask, output, offset, length);
    };
    module.exports.unmask = function(buffer, mask) {
      if (buffer.length < 24) _unmask(buffer, mask);
      else websocketUnmask(buffer, mask);
    };
  } else if (!process.env.WS_NO_BUFFER_UTIL) {
    try {
      const bufferUtil = __require("bufferutil");
      module.exports.mask = function(source, mask, output, offset, length) {
        if (length < 48) _mask(source, mask, output, offset, length);
        else bufferUtil.mask(source, mask, output, offset, length);
      };
      module.exports.unmask = function(buffer, mask) {
        if (buffer.length < 32) _unmask(buffer, mask);
        else bufferUtil.unmask(buffer, mask);
      };
    } catch (e) {
    }
  }
} });
var require_limiter = __commonJS({ "node_modules/.pnpm/ws@8.23.1/node_modules/ws/lib/limiter.js"(exports, module) {
  "use strict";
  var kDone = /* @__PURE__ */ Symbol("kDone");
  var kRun = /* @__PURE__ */ Symbol("kRun");
  var Limiter = class {
    constructor(concurrency) {
      this[kDone] = () => {
        this.pending--;
        this[kRun]();
      };
      this.concurrency = concurrency || Infinity;
      this.jobs = [];
      this.pending = 0;
    }
    add(job) {
      this.jobs.push(job);
      this[kRun]();
    }
    [kRun]() {
      if (this.pending === this.concurrency) return;
      if (this.jobs.length) {
        const job = this.jobs.shift();
        this.pending++;
        job(this[kDone]);
      }
    }
  };
  module.exports = Limiter;
} });
var require_permessage_deflate = __commonJS({ "node_modules/.pnpm/ws@8.23.1/node_modules/ws/lib/permessage-deflate.js"(exports, module) {
  "use strict";
  var zlib = __require("zlib");
  var bufferUtil = require_buffer_util();
  var Limiter = require_limiter();
  var { kStatusCode } = require_constants();
  var FastBuffer = Buffer[Symbol.species];
  var TRAILER = Buffer.from([0, 0, 255, 255]);
  var kPerMessageDeflate = /* @__PURE__ */ Symbol("permessage-deflate");
  var kTotalLength = /* @__PURE__ */ Symbol("total-length");
  var kCallback = /* @__PURE__ */ Symbol("callback");
  var kBuffers = /* @__PURE__ */ Symbol("buffers");
  var kError = /* @__PURE__ */ Symbol("error");
  var windowBitsRegex = /^(?:[89]|1[0-5])$/;
  var zlibLimiter;
  var PerMessageDeflate2 = class {
    constructor(options) {
      this._options = options || {};
      this._threshold = this._options.threshold !== void 0 ? this._options.threshold : 1024;
      this._maxPayload = this._options.maxPayload | 0;
      this._isServer = !!this._options.isServer;
      this._deflate = null;
      this._inflate = null;
      this.params = null;
      if (!zlibLimiter) {
        const concurrency = this._options.concurrencyLimit !== void 0 ? this._options.concurrencyLimit : 10;
        zlibLimiter = new Limiter(concurrency);
      }
    }
    static get extensionName() {
      return "permessage-deflate";
    }
    offer() {
      const params = {};
      if (this._options.serverNoContextTakeover) {
        params.server_no_context_takeover = true;
      }
      if (this._options.clientNoContextTakeover) {
        params.client_no_context_takeover = true;
      }
      if (this._options.serverMaxWindowBits) {
        params.server_max_window_bits = this._options.serverMaxWindowBits;
      }
      if (this._options.clientMaxWindowBits) {
        params.client_max_window_bits = this._options.clientMaxWindowBits;
      } else if (this._options.clientMaxWindowBits == null) {
        params.client_max_window_bits = true;
      }
      return params;
    }
    accept(configurations) {
      configurations = this.normalizeParams(configurations);
      this.params = this._isServer ? this.acceptAsServer(configurations) : this.acceptAsClient(configurations);
      return this.params;
    }
    cleanup() {
      if (this._inflate) {
        this._inflate.close();
        this._inflate = null;
      }
      if (this._deflate) {
        const callback = this._deflate[kCallback];
        this._deflate.close();
        this._deflate = null;
        if (callback) {
          callback(new Error("The deflate stream was closed while data was being processed"));
        }
      }
    }
    acceptAsServer(offers) {
      const opts = this._options;
      const accepted = offers.find((params) => {
        if (opts.serverNoContextTakeover === false && params.server_no_context_takeover || params.server_max_window_bits && (opts.serverMaxWindowBits === false || typeof opts.serverMaxWindowBits === "number" && opts.serverMaxWindowBits > params.server_max_window_bits) || typeof opts.clientMaxWindowBits === "number" && (typeof params.client_max_window_bits === "number" ? opts.clientMaxWindowBits > params.client_max_window_bits : !params.client_max_window_bits)) {
          return false;
        }
        return true;
      });
      if (!accepted) {
        throw new Error("None of the extension offers can be accepted");
      }
      if (opts.serverNoContextTakeover) {
        accepted.server_no_context_takeover = true;
      }
      if (opts.clientNoContextTakeover) {
        accepted.client_no_context_takeover = true;
      }
      if (typeof opts.serverMaxWindowBits === "number") {
        accepted.server_max_window_bits = opts.serverMaxWindowBits;
      }
      if (typeof opts.clientMaxWindowBits === "number") {
        accepted.client_max_window_bits = opts.clientMaxWindowBits;
      } else if (accepted.client_max_window_bits === true || opts.clientMaxWindowBits === false) {
        delete accepted.client_max_window_bits;
      }
      return accepted;
    }
    acceptAsClient(response) {
      const params = response[0];
      if (this._options.clientNoContextTakeover === false && params.client_no_context_takeover) {
        throw new Error('Unexpected parameter "client_no_context_takeover"');
      }
      if (!params.client_max_window_bits) {
        if (typeof this._options.clientMaxWindowBits === "number") {
          params.client_max_window_bits = this._options.clientMaxWindowBits;
        }
      } else if (this._options.clientMaxWindowBits === false || typeof this._options.clientMaxWindowBits === "number" && params.client_max_window_bits > this._options.clientMaxWindowBits) {
        throw new Error('Unexpected or invalid parameter "client_max_window_bits"');
      }
      return params;
    }
    normalizeParams(configurations) {
      configurations.forEach((params) => {
        Object.keys(params).forEach((key) => {
          let value = params[key];
          if (value.length > 1) {
            throw new Error(`Parameter "${key}" must have only a single value`);
          }
          value = value[0];
          if (key === "client_max_window_bits") {
            if (value !== true) {
              if (!windowBitsRegex.test(value)) {
                throw new TypeError(`Invalid value for parameter "${key}": ${value}`);
              }
              value = +value;
            } else if (!this._isServer) {
              throw new TypeError(`Invalid value for parameter "${key}": ${value}`);
            }
          } else if (key === "server_max_window_bits") {
            if (!windowBitsRegex.test(value)) {
              throw new TypeError(`Invalid value for parameter "${key}": ${value}`);
            }
            value = +value;
          } else if (key === "client_no_context_takeover" || key === "server_no_context_takeover") {
            if (value !== true) {
              throw new TypeError(`Invalid value for parameter "${key}": ${value}`);
            }
          } else {
            throw new Error(`Unknown parameter "${key}"`);
          }
          params[key] = value;
        });
      });
      return configurations;
    }
    decompress(data, fin, callback) {
      zlibLimiter.add((done) => {
        this._decompress(data, fin, (err, result) => {
          done();
          callback(err, result);
        });
      });
    }
    compress(data, fin, callback) {
      zlibLimiter.add((done) => {
        this._compress(data, fin, (err, result) => {
          done();
          callback(err, result);
        });
      });
    }
    _decompress(data, fin, callback) {
      const endpoint = this._isServer ? "client" : "server";
      if (!this._inflate) {
        const key = `${endpoint}_max_window_bits`;
        const windowBits = typeof this.params[key] !== "number" ? zlib.Z_DEFAULT_WINDOWBITS : this.params[key];
        this._inflate = zlib.createInflateRaw({ ...this._options.zlibInflateOptions, windowBits });
        this._inflate[kPerMessageDeflate] = this;
        this._inflate[kTotalLength] = 0;
        this._inflate[kBuffers] = [];
        this._inflate.on("error", inflateOnError);
        this._inflate.on("data", inflateOnData);
      }
      this._inflate[kCallback] = callback;
      this._inflate.write(data);
      if (fin) this._inflate.write(TRAILER);
      this._inflate.flush(() => {
        const err = this._inflate[kError];
        if (err) {
          this._inflate.close();
          this._inflate = null;
          callback(err);
          return;
        }
        const data2 = bufferUtil.concat(this._inflate[kBuffers], this._inflate[kTotalLength]);
        if (this._inflate._readableState.endEmitted) {
          this._inflate.close();
          this._inflate = null;
        } else {
          this._inflate[kTotalLength] = 0;
          this._inflate[kBuffers] = [];
          if (fin && this.params[`${endpoint}_no_context_takeover`]) {
            this._inflate.reset();
          }
        }
        callback(null, data2);
      });
    }
    _compress(data, fin, callback) {
      const endpoint = this._isServer ? "server" : "client";
      if (!this._deflate) {
        const key = `${endpoint}_max_window_bits`;
        const windowBits = typeof this.params[key] !== "number" ? zlib.Z_DEFAULT_WINDOWBITS : this.params[key];
        this._deflate = zlib.createDeflateRaw({ ...this._options.zlibDeflateOptions, windowBits });
        this._deflate[kTotalLength] = 0;
        this._deflate[kBuffers] = [];
        this._deflate.on("data", deflateOnData);
      }
      this._deflate[kCallback] = callback;
      this._deflate.write(data);
      this._deflate.flush(zlib.Z_SYNC_FLUSH, () => {
        if (!this._deflate) {
          return;
        }
        let data2 = bufferUtil.concat(this._deflate[kBuffers], this._deflate[kTotalLength]);
        if (fin) {
          data2 = new FastBuffer(data2.buffer, data2.byteOffset, data2.length - 4);
        }
        this._deflate[kCallback] = null;
        this._deflate[kTotalLength] = 0;
        this._deflate[kBuffers] = [];
        if (fin && this.params[`${endpoint}_no_context_takeover`]) {
          this._deflate.reset();
        }
        callback(null, data2);
      });
    }
  };
  module.exports = PerMessageDeflate2;
  function deflateOnData(chunk) {
    this[kBuffers].push(chunk);
    this[kTotalLength] += chunk.length;
  }
  function inflateOnData(chunk) {
    this[kTotalLength] += chunk.length;
    if (this[kPerMessageDeflate]._maxPayload < 1 || this[kTotalLength] <= this[kPerMessageDeflate]._maxPayload) {
      this[kBuffers].push(chunk);
      return;
    }
    this[kError] = new RangeError("Max payload size exceeded");
    this[kError].code = "WS_ERR_UNSUPPORTED_MESSAGE_LENGTH";
    this[kError][kStatusCode] = 1009;
    this.removeListener("data", inflateOnData);
    this.reset();
  }
  function inflateOnError(err) {
    this[kPerMessageDeflate]._inflate = null;
    if (this[kError]) {
      this[kCallback](this[kError]);
      return;
    }
    err[kStatusCode] = 1007;
    this[kCallback](err);
  }
} });
var require_validation = __commonJS({ "node_modules/.pnpm/ws@8.23.1/node_modules/ws/lib/validation.js"(exports, module) {
  "use strict";
  var { isUtf8 } = __require("buffer");
  var { hasBlob } = require_constants();
  var tokenChars = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 1, 1, 1, 1, 1, 0, 0, 1, 1, 0, 1, 1, 0, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 0, 0, 0, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 0, 1, 0, 1, 0];
  function isValidStatusCode(code) {
    return code >= 1e3 && code <= 1014 && code !== 1004 && code !== 1005 && code !== 1006 || code >= 3e3 && code <= 4999;
  }
  function _isValidUTF8(buf) {
    const len = buf.length;
    let i = 0;
    while (i < len) {
      if ((buf[i] & 128) === 0) {
        i++;
      } else if ((buf[i] & 224) === 192) {
        if (i + 1 === len || (buf[i + 1] & 192) !== 128 || (buf[i] & 254) === 192) {
          return false;
        }
        i += 2;
      } else if ((buf[i] & 240) === 224) {
        if (i + 2 >= len || (buf[i + 1] & 192) !== 128 || (buf[i + 2] & 192) !== 128 || buf[i] === 224 && (buf[i + 1] & 224) === 128 || buf[i] === 237 && (buf[i + 1] & 224) === 160) {
          return false;
        }
        i += 3;
      } else if ((buf[i] & 248) === 240) {
        if (i + 3 >= len || (buf[i + 1] & 192) !== 128 || (buf[i + 2] & 192) !== 128 || (buf[i + 3] & 192) !== 128 || buf[i] === 240 && (buf[i + 1] & 240) === 128 || buf[i] === 244 && buf[i + 1] > 143 || buf[i] > 244) {
          return false;
        }
        i += 4;
      } else {
        return false;
      }
    }
    return true;
  }
  function isBlob(value) {
    return hasBlob && typeof value === "object" && typeof value.arrayBuffer === "function" && typeof value.type === "string" && typeof value.stream === "function" && (value[Symbol.toStringTag] === "Blob" || value[Symbol.toStringTag] === "File");
  }
  module.exports = { isBlob, isValidStatusCode, isValidUTF8: _isValidUTF8, tokenChars };
  if (isUtf8) {
    module.exports.isValidUTF8 = function(buf) {
      return buf.length < 24 ? _isValidUTF8(buf) : isUtf8(buf);
    };
  } else if (!process.env.WS_NO_UTF_8_VALIDATE) {
    try {
      const isValidUTF8 = __require("utf-8-validate");
      module.exports.isValidUTF8 = function(buf) {
        return buf.length < 32 ? _isValidUTF8(buf) : isValidUTF8(buf);
      };
    } catch (e) {
    }
  }
} });
var require_receiver = __commonJS({ "node_modules/.pnpm/ws@8.23.1/node_modules/ws/lib/receiver.js"(exports, module) {
  "use strict";
  var { Writable } = __require("stream");
  var PerMessageDeflate2 = require_permessage_deflate();
  var { BINARY_TYPES, EMPTY_BUFFER, kStatusCode, kWebSocket } = require_constants();
  var { concat, toArrayBuffer, unmask } = require_buffer_util();
  var { isValidStatusCode, isValidUTF8 } = require_validation();
  var FastBuffer = Buffer[Symbol.species];
  var GET_INFO = 0;
  var GET_PAYLOAD_LENGTH_16 = 1;
  var GET_PAYLOAD_LENGTH_64 = 2;
  var GET_MASK = 3;
  var GET_DATA = 4;
  var INFLATING = 5;
  var DEFER_EVENT = 6;
  var Receiver2 = class extends Writable {
    constructor(options = {}) {
      super();
      this._allowSynchronousEvents = options.allowSynchronousEvents !== void 0 ? options.allowSynchronousEvents : true;
      this._binaryType = options.binaryType || BINARY_TYPES[0];
      this._extensions = options.extensions || {};
      this._isServer = !!options.isServer;
      this._maxBufferedChunks = options.maxBufferedChunks | 0;
      this._maxFragments = options.maxFragments | 0;
      this._maxPayload = options.maxPayload | 0;
      this._skipUTF8Validation = !!options.skipUTF8Validation;
      this[kWebSocket] = void 0;
      this._bufferedBytes = 0;
      this._buffers = [];
      this._compressed = false;
      this._payloadLength = 0;
      this._mask = void 0;
      this._fragmented = 0;
      this._masked = false;
      this._fin = false;
      this._opcode = 0;
      this._totalPayloadLength = 0;
      this._messageLength = 0;
      this._numFragments = 0;
      this._fragments = [];
      this._errored = false;
      this._loop = false;
      this._state = GET_INFO;
    }
    _write(chunk, encoding, cb) {
      if (this._opcode === 8 && this._state == GET_INFO) return cb();
      if (this._maxBufferedChunks > 0 && this._buffers.length >= this._maxBufferedChunks) {
        cb(this.createError(RangeError, "Too many buffered chunks", false, 1008, "WS_ERR_TOO_MANY_BUFFERED_PARTS"));
        return;
      }
      this._bufferedBytes += chunk.length;
      this._buffers.push(chunk);
      this.startLoop(cb);
    }
    consume(n) {
      this._bufferedBytes -= n;
      if (n === this._buffers[0].length) return this._buffers.shift();
      if (n < this._buffers[0].length) {
        const buf = this._buffers[0];
        this._buffers[0] = new FastBuffer(buf.buffer, buf.byteOffset + n, buf.length - n);
        return new FastBuffer(buf.buffer, buf.byteOffset, n);
      }
      const dst = Buffer.allocUnsafe(n);
      do {
        const buf = this._buffers[0];
        const offset = dst.length - n;
        if (n >= buf.length) {
          dst.set(this._buffers.shift(), offset);
        } else {
          dst.set(new Uint8Array(buf.buffer, buf.byteOffset, n), offset);
          this._buffers[0] = new FastBuffer(buf.buffer, buf.byteOffset + n, buf.length - n);
        }
        n -= buf.length;
      } while (n > 0);
      return dst;
    }
    startLoop(cb) {
      this._loop = true;
      do {
        switch (this._state) {
          case GET_INFO:
            this.getInfo(cb);
            break;
          case GET_PAYLOAD_LENGTH_16:
            this.getPayloadLength16(cb);
            break;
          case GET_PAYLOAD_LENGTH_64:
            this.getPayloadLength64(cb);
            break;
          case GET_MASK:
            this.getMask();
            break;
          case GET_DATA:
            this.getData(cb);
            break;
          case INFLATING:
          case DEFER_EVENT:
            this._loop = false;
            return;
        }
      } while (this._loop);
      if (!this._errored) cb();
    }
    getInfo(cb) {
      if (this._bufferedBytes < 2) {
        this._loop = false;
        return;
      }
      let buf = this._buffers[0];
      if (buf.length > 2) {
        this._bufferedBytes -= 2;
        this._buffers[0] = new FastBuffer(buf.buffer, buf.byteOffset + 2, buf.length - 2);
      } else {
        buf = this.consume(2);
      }
      if ((buf[0] & 48) !== 0) {
        const error2 = this.createError(RangeError, "RSV2 and RSV3 must be clear", true, 1002, "WS_ERR_UNEXPECTED_RSV_2_3");
        cb(error2);
        return;
      }
      const compressed = (buf[0] & 64) === 64;
      if (compressed && !this._extensions[PerMessageDeflate2.extensionName]) {
        const error2 = this.createError(RangeError, "RSV1 must be clear", true, 1002, "WS_ERR_UNEXPECTED_RSV_1");
        cb(error2);
        return;
      }
      this._fin = (buf[0] & 128) === 128;
      this._opcode = buf[0] & 15;
      this._payloadLength = buf[1] & 127;
      if (this._opcode === 0) {
        if (compressed) {
          const error2 = this.createError(RangeError, "RSV1 must be clear", true, 1002, "WS_ERR_UNEXPECTED_RSV_1");
          cb(error2);
          return;
        }
        if (!this._fragmented) {
          const error2 = this.createError(RangeError, "invalid opcode 0", true, 1002, "WS_ERR_INVALID_OPCODE");
          cb(error2);
          return;
        }
        this._opcode = this._fragmented;
      } else if (this._opcode === 1 || this._opcode === 2) {
        if (this._fragmented) {
          const error2 = this.createError(RangeError, `invalid opcode ${this._opcode}`, true, 1002, "WS_ERR_INVALID_OPCODE");
          cb(error2);
          return;
        }
        this._compressed = compressed;
      } else if (this._opcode > 7 && this._opcode < 11) {
        if (!this._fin) {
          const error2 = this.createError(RangeError, "FIN must be set", true, 1002, "WS_ERR_EXPECTED_FIN");
          cb(error2);
          return;
        }
        if (compressed) {
          const error2 = this.createError(RangeError, "RSV1 must be clear", true, 1002, "WS_ERR_UNEXPECTED_RSV_1");
          cb(error2);
          return;
        }
        if (this._payloadLength > 125 || this._opcode === 8 && this._payloadLength === 1) {
          const error2 = this.createError(RangeError, `invalid payload length ${this._payloadLength}`, true, 1002, "WS_ERR_INVALID_CONTROL_PAYLOAD_LENGTH");
          cb(error2);
          return;
        }
      } else {
        const error2 = this.createError(RangeError, `invalid opcode ${this._opcode}`, true, 1002, "WS_ERR_INVALID_OPCODE");
        cb(error2);
        return;
      }
      if (!this._fin && !this._fragmented) this._fragmented = this._opcode;
      this._masked = (buf[1] & 128) === 128;
      if (this._isServer) {
        if (!this._masked) {
          const error2 = this.createError(RangeError, "MASK must be set", true, 1002, "WS_ERR_EXPECTED_MASK");
          cb(error2);
          return;
        }
      } else if (this._masked) {
        const error2 = this.createError(RangeError, "MASK must be clear", true, 1002, "WS_ERR_UNEXPECTED_MASK");
        cb(error2);
        return;
      }
      if (this._payloadLength === 126) this._state = GET_PAYLOAD_LENGTH_16;
      else if (this._payloadLength === 127) this._state = GET_PAYLOAD_LENGTH_64;
      else this.haveLength(cb);
    }
    getPayloadLength16(cb) {
      if (this._bufferedBytes < 2) {
        this._loop = false;
        return;
      }
      this._payloadLength = this.consume(2).readUInt16BE(0);
      this.haveLength(cb);
    }
    getPayloadLength64(cb) {
      if (this._bufferedBytes < 8) {
        this._loop = false;
        return;
      }
      const buf = this.consume(8);
      const num = buf.readUInt32BE(0);
      if (num > Math.pow(2, 53 - 32) - 1) {
        const error2 = this.createError(RangeError, "Unsupported WebSocket frame: payload length > 2^53 - 1", false, 1009, "WS_ERR_UNSUPPORTED_DATA_PAYLOAD_LENGTH");
        cb(error2);
        return;
      }
      this._payloadLength = num * Math.pow(2, 32) + buf.readUInt32BE(4);
      this.haveLength(cb);
    }
    haveLength(cb) {
      if (this._payloadLength && this._opcode < 8) {
        this._totalPayloadLength += this._payloadLength;
        if (this._totalPayloadLength > this._maxPayload && this._maxPayload > 0) {
          const error2 = this.createError(RangeError, "Max payload size exceeded", false, 1009, "WS_ERR_UNSUPPORTED_MESSAGE_LENGTH");
          cb(error2);
          return;
        }
      }
      if (this._masked) this._state = GET_MASK;
      else this._state = GET_DATA;
    }
    getMask() {
      if (this._bufferedBytes < 4) {
        this._loop = false;
        return;
      }
      this._mask = this.consume(4);
      this._state = GET_DATA;
    }
    getData(cb) {
      let data = EMPTY_BUFFER;
      if (this._payloadLength) {
        if (this._bufferedBytes < this._payloadLength) {
          this._loop = false;
          return;
        }
        data = this.consume(this._payloadLength);
        if (this._masked && (this._mask[0] | this._mask[1] | this._mask[2] | this._mask[3]) !== 0) {
          unmask(data, this._mask);
        }
      }
      this._mask = void 0;
      if (this._opcode > 7) {
        this.controlMessage(data, cb);
        return;
      }
      if (this._maxFragments > 0 && ++this._numFragments > this._maxFragments) {
        const error2 = this.createError(RangeError, "Too many message fragments", false, 1008, "WS_ERR_TOO_MANY_BUFFERED_PARTS");
        cb(error2);
        return;
      }
      if (this._compressed) {
        this._state = INFLATING;
        this.decompress(data, cb);
        return;
      }
      if (data.length) {
        this._messageLength = this._totalPayloadLength;
        this._fragments.push(data);
      }
      this.dataMessage(cb);
    }
    decompress(data, cb) {
      const perMessageDeflate = this._extensions[PerMessageDeflate2.extensionName];
      perMessageDeflate.decompress(data, this._fin, (err, buf) => {
        if (err) return cb(err);
        if (buf.length) {
          this._messageLength += buf.length;
          if (this._messageLength > this._maxPayload && this._maxPayload > 0) {
            const error2 = this.createError(RangeError, "Max payload size exceeded", false, 1009, "WS_ERR_UNSUPPORTED_MESSAGE_LENGTH");
            cb(error2);
            return;
          }
          this._fragments.push(buf);
        }
        this.dataMessage(cb);
        if (this._state === GET_INFO) this.startLoop(cb);
      });
    }
    dataMessage(cb) {
      if (!this._fin) {
        this._state = GET_INFO;
        return;
      }
      const messageLength = this._messageLength;
      const fragments = this._fragments;
      this._totalPayloadLength = 0;
      this._messageLength = 0;
      this._fragmented = 0;
      this._numFragments = 0;
      this._fragments = [];
      if (this._opcode === 2) {
        let data;
        if (this._binaryType === "nodebuffer") {
          data = concat(fragments, messageLength);
        } else if (this._binaryType === "arraybuffer") {
          data = toArrayBuffer(concat(fragments, messageLength));
        } else if (this._binaryType === "blob") {
          data = new Blob(fragments);
        } else {
          data = fragments;
        }
        if (this._allowSynchronousEvents) {
          this.emit("message", data, true);
          this._state = GET_INFO;
        } else {
          this._state = DEFER_EVENT;
          setImmediate(() => {
            this.emit("message", data, true);
            this._state = GET_INFO;
            this.startLoop(cb);
          });
        }
      } else {
        const buf = concat(fragments, messageLength);
        if (!this._skipUTF8Validation && !isValidUTF8(buf)) {
          const error2 = this.createError(Error, "invalid UTF-8 sequence", true, 1007, "WS_ERR_INVALID_UTF8");
          cb(error2);
          return;
        }
        if (this._state === INFLATING || this._allowSynchronousEvents) {
          this.emit("message", buf, false);
          this._state = GET_INFO;
        } else {
          this._state = DEFER_EVENT;
          setImmediate(() => {
            this.emit("message", buf, false);
            this._state = GET_INFO;
            this.startLoop(cb);
          });
        }
      }
    }
    controlMessage(data, cb) {
      if (this._opcode === 8) {
        if (data.length === 0) {
          this._loop = false;
          this.emit("conclude", 1005, EMPTY_BUFFER);
          this.end();
        } else {
          const code = data.readUInt16BE(0);
          if (!isValidStatusCode(code)) {
            const error2 = this.createError(RangeError, `invalid status code ${code}`, true, 1002, "WS_ERR_INVALID_CLOSE_CODE");
            cb(error2);
            return;
          }
          const buf = new FastBuffer(data.buffer, data.byteOffset + 2, data.length - 2);
          if (!this._skipUTF8Validation && !isValidUTF8(buf)) {
            const error2 = this.createError(Error, "invalid UTF-8 sequence", true, 1007, "WS_ERR_INVALID_UTF8");
            cb(error2);
            return;
          }
          this._loop = false;
          this.emit("conclude", code, buf);
          this.end();
        }
        this._state = GET_INFO;
        return;
      }
      if (this._allowSynchronousEvents) {
        this.emit(this._opcode === 9 ? "ping" : "pong", data);
        this._state = GET_INFO;
      } else {
        this._state = DEFER_EVENT;
        setImmediate(() => {
          this.emit(this._opcode === 9 ? "ping" : "pong", data);
          this._state = GET_INFO;
          this.startLoop(cb);
        });
      }
    }
    createError(ErrorCtor, message, prefix, statusCode, errorCode) {
      this._loop = false;
      this._errored = true;
      const err = new ErrorCtor(prefix ? `Invalid WebSocket frame: ${message}` : message);
      Error.captureStackTrace(err, this.createError);
      err.code = errorCode;
      err[kStatusCode] = statusCode;
      return err;
    }
  };
  module.exports = Receiver2;
} });
var require_sender = __commonJS({ "node_modules/.pnpm/ws@8.23.1/node_modules/ws/lib/sender.js"(exports, module) {
  "use strict";
  var { Duplex } = __require("stream");
  var { randomFillSync } = __require("crypto");
  var { types: { isUint8Array } } = __require("util");
  var PerMessageDeflate2 = require_permessage_deflate();
  var { EMPTY_BUFFER, kWebSocket, NOOP } = require_constants();
  var { isBlob, isValidStatusCode } = require_validation();
  var { mask: applyMask, toBuffer } = require_buffer_util();
  var kByteLength = /* @__PURE__ */ Symbol("kByteLength");
  var maskBuffer = Buffer.alloc(4);
  var RANDOM_POOL_SIZE = 8 * 1024;
  var randomPool;
  var randomPoolPointer = RANDOM_POOL_SIZE;
  var DEFAULT = 0;
  var DEFLATING = 1;
  var GET_BLOB_DATA = 2;
  var Sender2 = class _Sender {
    constructor(socket, extensions, generateMask) {
      this._extensions = extensions || {};
      if (generateMask) {
        this._generateMask = generateMask;
        this._maskBuffer = Buffer.alloc(4);
      }
      this._socket = socket;
      this._firstFragment = true;
      this._compress = false;
      this._bufferedBytes = 0;
      this._queue = [];
      this._state = DEFAULT;
      this.onerror = NOOP;
      this[kWebSocket] = void 0;
    }
    static frame(data, options) {
      let mask;
      let merge2 = false;
      let offset = 2;
      let skipMasking = false;
      if (options.mask) {
        mask = options.maskBuffer || maskBuffer;
        if (options.generateMask) {
          options.generateMask(mask);
        } else {
          if (randomPoolPointer === RANDOM_POOL_SIZE) {
            if (randomPool === void 0) {
              randomPool = Buffer.alloc(RANDOM_POOL_SIZE);
            }
            randomFillSync(randomPool, 0, RANDOM_POOL_SIZE);
            randomPoolPointer = 0;
          }
          mask[0] = randomPool[randomPoolPointer++];
          mask[1] = randomPool[randomPoolPointer++];
          mask[2] = randomPool[randomPoolPointer++];
          mask[3] = randomPool[randomPoolPointer++];
        }
        skipMasking = (mask[0] | mask[1] | mask[2] | mask[3]) === 0;
        offset = 6;
      }
      let dataLength;
      if (typeof data === "string") {
        if ((!options.mask || skipMasking) && options[kByteLength] !== void 0) {
          dataLength = options[kByteLength];
        } else {
          data = Buffer.from(data);
          dataLength = data.length;
        }
      } else {
        dataLength = data.length;
        merge2 = options.mask && options.readOnly && !skipMasking;
      }
      let payloadLength = dataLength;
      if (dataLength >= 65536) {
        offset += 8;
        payloadLength = 127;
      } else if (dataLength > 125) {
        offset += 2;
        payloadLength = 126;
      }
      const target = Buffer.allocUnsafe(merge2 ? dataLength + offset : offset);
      target[0] = options.fin ? options.opcode | 128 : options.opcode;
      if (options.rsv1) target[0] |= 64;
      target[1] = payloadLength;
      if (payloadLength === 126) {
        target.writeUInt16BE(dataLength, 2);
      } else if (payloadLength === 127) {
        target[2] = target[3] = 0;
        target.writeUIntBE(dataLength, 4, 6);
      }
      if (!options.mask) {
        return dataLength ? [target, data] : [target];
      }
      target[1] |= 128;
      target[offset - 4] = mask[0];
      target[offset - 3] = mask[1];
      target[offset - 2] = mask[2];
      target[offset - 1] = mask[3];
      if (!dataLength) return [target];
      if (skipMasking) return [target, data];
      if (merge2) {
        applyMask(data, mask, target, offset, dataLength);
        return [target];
      }
      applyMask(data, mask, data, 0, dataLength);
      return [target, data];
    }
    close(code, data, mask, cb) {
      let buf;
      if (code === void 0) {
        buf = EMPTY_BUFFER;
      } else if (typeof code !== "number" || !isValidStatusCode(code)) {
        throw new TypeError("First argument must be a valid error code number");
      } else if (data === void 0 || !data.length) {
        buf = Buffer.allocUnsafe(2);
        buf.writeUInt16BE(code, 0);
      } else {
        const length = Buffer.byteLength(data);
        if (length > 123) {
          throw new RangeError("The message must not be greater than 123 bytes");
        }
        buf = Buffer.allocUnsafe(2 + length);
        buf.writeUInt16BE(code, 0);
        if (typeof data === "string") {
          buf.write(data, 2);
        } else if (isUint8Array(data)) {
          buf.set(data, 2);
        } else {
          throw new TypeError("Second argument must be a string or a Uint8Array");
        }
      }
      const options = { [kByteLength]: buf.length, fin: true, generateMask: this._generateMask, mask, maskBuffer: this._maskBuffer, opcode: 8, readOnly: false, rsv1: false };
      if (this._state !== DEFAULT) {
        this.enqueue([this.dispatch, buf, false, options, cb]);
      } else {
        this.sendFrame(_Sender.frame(buf, options), cb);
      }
    }
    ping(data, mask, cb) {
      let byteLength;
      let readOnly;
      if (typeof data === "string") {
        byteLength = Buffer.byteLength(data);
        readOnly = false;
      } else if (isBlob(data)) {
        byteLength = data.size;
        readOnly = false;
      } else {
        data = toBuffer(data);
        byteLength = data.length;
        readOnly = toBuffer.readOnly;
      }
      if (byteLength > 125) {
        throw new RangeError("The data size must not be greater than 125 bytes");
      }
      const options = { [kByteLength]: byteLength, fin: true, generateMask: this._generateMask, mask, maskBuffer: this._maskBuffer, opcode: 9, readOnly, rsv1: false };
      if (isBlob(data)) {
        if (this._state !== DEFAULT) {
          this.enqueue([this.getBlobData, data, false, options, cb]);
        } else {
          this.getBlobData(data, false, options, cb);
        }
      } else if (this._state !== DEFAULT) {
        this.enqueue([this.dispatch, data, false, options, cb]);
      } else {
        this.sendFrame(_Sender.frame(data, options), cb);
      }
    }
    pong(data, mask, cb) {
      let byteLength;
      let readOnly;
      if (typeof data === "string") {
        byteLength = Buffer.byteLength(data);
        readOnly = false;
      } else if (isBlob(data)) {
        byteLength = data.size;
        readOnly = false;
      } else {
        data = toBuffer(data);
        byteLength = data.length;
        readOnly = toBuffer.readOnly;
      }
      if (byteLength > 125) {
        throw new RangeError("The data size must not be greater than 125 bytes");
      }
      const options = { [kByteLength]: byteLength, fin: true, generateMask: this._generateMask, mask, maskBuffer: this._maskBuffer, opcode: 10, readOnly, rsv1: false };
      if (isBlob(data)) {
        if (this._state !== DEFAULT) {
          this.enqueue([this.getBlobData, data, false, options, cb]);
        } else {
          this.getBlobData(data, false, options, cb);
        }
      } else if (this._state !== DEFAULT) {
        this.enqueue([this.dispatch, data, false, options, cb]);
      } else {
        this.sendFrame(_Sender.frame(data, options), cb);
      }
    }
    send(data, options, cb) {
      const perMessageDeflate = this._extensions[PerMessageDeflate2.extensionName];
      let opcode = options.binary ? 2 : 1;
      let rsv1 = options.compress;
      let byteLength;
      let readOnly;
      if (typeof data === "string") {
        byteLength = Buffer.byteLength(data);
        readOnly = false;
      } else if (isBlob(data)) {
        byteLength = data.size;
        readOnly = false;
      } else {
        data = toBuffer(data);
        byteLength = data.length;
        readOnly = toBuffer.readOnly;
      }
      if (this._firstFragment) {
        this._firstFragment = false;
        if (rsv1 && perMessageDeflate && perMessageDeflate.params[perMessageDeflate._isServer ? "server_no_context_takeover" : "client_no_context_takeover"]) {
          rsv1 = byteLength >= perMessageDeflate._threshold;
        }
        this._compress = rsv1;
      } else {
        rsv1 = false;
        opcode = 0;
      }
      if (options.fin) this._firstFragment = true;
      const opts = { [kByteLength]: byteLength, fin: options.fin, generateMask: this._generateMask, mask: options.mask, maskBuffer: this._maskBuffer, opcode, readOnly, rsv1 };
      if (isBlob(data)) {
        if (this._state !== DEFAULT) {
          this.enqueue([this.getBlobData, data, this._compress, opts, cb]);
        } else {
          this.getBlobData(data, this._compress, opts, cb);
        }
      } else if (this._state !== DEFAULT) {
        this.enqueue([this.dispatch, data, this._compress, opts, cb]);
      } else {
        this.dispatch(data, this._compress, opts, cb);
      }
    }
    getBlobData(blob, compress, options, cb) {
      this._bufferedBytes += options[kByteLength];
      this._state = GET_BLOB_DATA;
      blob.arrayBuffer().then((arrayBuffer) => {
        if (this._socket.destroyed) {
          const err = new Error("The socket was closed while the blob was being read");
          process.nextTick(callCallbacks, this, err, cb);
          return;
        }
        this._bufferedBytes -= options[kByteLength];
        const data = toBuffer(arrayBuffer);
        if (!compress) {
          this._state = DEFAULT;
          this.sendFrame(_Sender.frame(data, options), cb);
          this.dequeue();
        } else {
          this.dispatch(data, compress, options, cb);
        }
      }).catch((err) => {
        process.nextTick(onError, this, err, cb);
      });
    }
    dispatch(data, compress, options, cb) {
      if (!compress) {
        this.sendFrame(_Sender.frame(data, options), cb);
        return;
      }
      const perMessageDeflate = this._extensions[PerMessageDeflate2.extensionName];
      this._bufferedBytes += options[kByteLength];
      this._state = DEFLATING;
      perMessageDeflate.compress(data, options.fin, (_, buf) => {
        if (this._socket.destroyed) {
          const err = new Error("The socket was closed while data was being compressed");
          callCallbacks(this, err, cb);
          return;
        }
        this._bufferedBytes -= options[kByteLength];
        this._state = DEFAULT;
        options.readOnly = false;
        this.sendFrame(_Sender.frame(buf, options), cb);
        this.dequeue();
      });
    }
    dequeue() {
      while (this._state === DEFAULT && this._queue.length) {
        const params = this._queue.shift();
        this._bufferedBytes -= params[3][kByteLength];
        Reflect.apply(params[0], this, params.slice(1));
      }
    }
    enqueue(params) {
      this._bufferedBytes += params[3][kByteLength];
      this._queue.push(params);
    }
    sendFrame(list, cb) {
      if (list.length === 2) {
        this._socket.cork();
        this._socket.write(list[0]);
        this._socket.write(list[1], cb);
        this._socket.uncork();
      } else {
        this._socket.write(list[0], cb);
      }
    }
  };
  module.exports = Sender2;
  function callCallbacks(sender, err, cb) {
    if (typeof cb === "function") cb(err);
    for (let i = 0; i < sender._queue.length; i++) {
      const params = sender._queue[i];
      const callback = params[params.length - 1];
      if (typeof callback === "function") callback(err);
    }
  }
  function onError(sender, err, cb) {
    callCallbacks(sender, err, cb);
    sender.onerror(err);
  }
} });
var require_event_target = __commonJS({ "node_modules/.pnpm/ws@8.23.1/node_modules/ws/lib/event-target.js"(exports, module) {
  "use strict";
  var { kForOnEventAttribute, kListener } = require_constants();
  var kCode = /* @__PURE__ */ Symbol("kCode");
  var kData = /* @__PURE__ */ Symbol("kData");
  var kError = /* @__PURE__ */ Symbol("kError");
  var kMessage = /* @__PURE__ */ Symbol("kMessage");
  var kReason = /* @__PURE__ */ Symbol("kReason");
  var kTarget = /* @__PURE__ */ Symbol("kTarget");
  var kType = /* @__PURE__ */ Symbol("kType");
  var kWasClean = /* @__PURE__ */ Symbol("kWasClean");
  var Event = class {
    constructor(type) {
      this[kTarget] = null;
      this[kType] = type;
    }
    get target() {
      return this[kTarget];
    }
    get type() {
      return this[kType];
    }
  };
  Object.defineProperty(Event.prototype, "target", { enumerable: true });
  Object.defineProperty(Event.prototype, "type", { enumerable: true });
  var CloseEvent = class extends Event {
    constructor(type, options = {}) {
      super(type);
      this[kCode] = options.code === void 0 ? 0 : options.code;
      this[kReason] = options.reason === void 0 ? "" : options.reason;
      this[kWasClean] = options.wasClean === void 0 ? false : options.wasClean;
    }
    get code() {
      return this[kCode];
    }
    get reason() {
      return this[kReason];
    }
    get wasClean() {
      return this[kWasClean];
    }
  };
  Object.defineProperty(CloseEvent.prototype, "code", { enumerable: true });
  Object.defineProperty(CloseEvent.prototype, "reason", { enumerable: true });
  Object.defineProperty(CloseEvent.prototype, "wasClean", { enumerable: true });
  var ErrorEvent = class extends Event {
    constructor(type, options = {}) {
      super(type);
      this[kError] = options.error === void 0 ? null : options.error;
      this[kMessage] = options.message === void 0 ? "" : options.message;
    }
    get error() {
      return this[kError];
    }
    get message() {
      return this[kMessage];
    }
  };
  Object.defineProperty(ErrorEvent.prototype, "error", { enumerable: true });
  Object.defineProperty(ErrorEvent.prototype, "message", { enumerable: true });
  var MessageEvent = class extends Event {
    constructor(type, options = {}) {
      super(type);
      this[kData] = options.data === void 0 ? null : options.data;
    }
    get data() {
      return this[kData];
    }
  };
  Object.defineProperty(MessageEvent.prototype, "data", { enumerable: true });
  var EventTarget = { addEventListener(type, handler, options = {}) {
    for (const listener of this.listeners(type)) {
      if (!options[kForOnEventAttribute] && listener[kListener] === handler && !listener[kForOnEventAttribute]) {
        return;
      }
    }
    let wrapper;
    if (type === "message") {
      wrapper = function onMessage(data, isBinary) {
        const event = new MessageEvent("message", { data: isBinary ? data : data.toString() });
        event[kTarget] = this;
        callListener(handler, this, event);
      };
    } else if (type === "close") {
      wrapper = function onClose(code, message) {
        const event = new CloseEvent("close", { code, reason: message.toString(), wasClean: this._closeFrameReceived && this._closeFrameSent });
        event[kTarget] = this;
        callListener(handler, this, event);
      };
    } else if (type === "error") {
      wrapper = function onError(error2) {
        const event = new ErrorEvent("error", { error: error2, message: error2.message });
        event[kTarget] = this;
        callListener(handler, this, event);
      };
    } else if (type === "open") {
      wrapper = function onOpen() {
        const event = new Event("open");
        event[kTarget] = this;
        callListener(handler, this, event);
      };
    } else {
      return;
    }
    wrapper[kForOnEventAttribute] = !!options[kForOnEventAttribute];
    wrapper[kListener] = handler;
    if (options.once) {
      this.once(type, wrapper);
    } else {
      this.on(type, wrapper);
    }
  }, removeEventListener(type, handler) {
    for (const listener of this.listeners(type)) {
      if (listener[kListener] === handler && !listener[kForOnEventAttribute]) {
        this.removeListener(type, listener);
        break;
      }
    }
  } };
  module.exports = { CloseEvent, ErrorEvent, Event, EventTarget, MessageEvent };
  function callListener(listener, thisArg, event) {
    if (typeof listener === "object" && listener.handleEvent) {
      listener.handleEvent.call(listener, event);
    } else {
      listener.call(thisArg, event);
    }
  }
} });
var require_extension = __commonJS({ "node_modules/.pnpm/ws@8.23.1/node_modules/ws/lib/extension.js"(exports, module) {
  "use strict";
  var { tokenChars } = require_validation();
  function push(dest, name, elem) {
    if (dest[name] === void 0) dest[name] = [elem];
    else dest[name].push(elem);
  }
  function parse2(header) {
    const offers = /* @__PURE__ */ Object.create(null);
    let params = /* @__PURE__ */ Object.create(null);
    let mustUnescape = false;
    let isEscaping = false;
    let inQuotes = false;
    let extensionName;
    let paramName;
    let start = -1;
    let code = -1;
    let end = -1;
    let i = 0;
    for (; i < header.length; i++) {
      code = header.charCodeAt(i);
      if (extensionName === void 0) {
        if (end === -1 && tokenChars[code] === 1) {
          if (start === -1) start = i;
        } else if (i !== 0 && (code === 32 || code === 9)) {
          if (end === -1 && start !== -1) end = i;
        } else if (code === 59 || code === 44) {
          if (start === -1) {
            throw new SyntaxError(`Unexpected character at index ${i}`);
          }
          if (end === -1) end = i;
          const name = header.slice(start, end);
          if (code === 44) {
            push(offers, name, params);
            params = /* @__PURE__ */ Object.create(null);
          } else {
            extensionName = name;
          }
          start = end = -1;
        } else {
          throw new SyntaxError(`Unexpected character at index ${i}`);
        }
      } else if (paramName === void 0) {
        if (end === -1 && tokenChars[code] === 1) {
          if (start === -1) start = i;
        } else if (code === 32 || code === 9) {
          if (end === -1 && start !== -1) end = i;
        } else if (code === 59 || code === 44) {
          if (start === -1) {
            throw new SyntaxError(`Unexpected character at index ${i}`);
          }
          if (end === -1) end = i;
          push(params, header.slice(start, end), true);
          if (code === 44) {
            push(offers, extensionName, params);
            params = /* @__PURE__ */ Object.create(null);
            extensionName = void 0;
          }
          start = end = -1;
        } else if (code === 61 && start !== -1 && end === -1) {
          paramName = header.slice(start, i);
          start = end = -1;
        } else {
          throw new SyntaxError(`Unexpected character at index ${i}`);
        }
      } else {
        if (isEscaping) {
          if (tokenChars[code] !== 1) {
            throw new SyntaxError(`Unexpected character at index ${i}`);
          }
          if (start === -1) start = i;
          else if (!mustUnescape) mustUnescape = true;
          isEscaping = false;
        } else if (inQuotes) {
          if (tokenChars[code] === 1) {
            if (start === -1) start = i;
          } else if (code === 34 && start !== -1) {
            inQuotes = false;
            end = i;
          } else if (code === 92) {
            isEscaping = true;
          } else {
            throw new SyntaxError(`Unexpected character at index ${i}`);
          }
        } else if (code === 34 && header.charCodeAt(i - 1) === 61) {
          inQuotes = true;
        } else if (end === -1 && tokenChars[code] === 1) {
          if (start === -1) start = i;
        } else if (start !== -1 && (code === 32 || code === 9)) {
          if (end === -1) end = i;
        } else if (code === 59 || code === 44) {
          if (start === -1) {
            throw new SyntaxError(`Unexpected character at index ${i}`);
          }
          if (end === -1) end = i;
          let value = header.slice(start, end);
          if (mustUnescape) {
            value = value.replace(/\\/g, "");
            mustUnescape = false;
          }
          push(params, paramName, value);
          if (code === 44) {
            push(offers, extensionName, params);
            params = /* @__PURE__ */ Object.create(null);
            extensionName = void 0;
          }
          paramName = void 0;
          start = end = -1;
        } else {
          throw new SyntaxError(`Unexpected character at index ${i}`);
        }
      }
    }
    if (start === -1 || inQuotes || code === 32 || code === 9) {
      throw new SyntaxError("Unexpected end of input");
    }
    if (end === -1) end = i;
    const token = header.slice(start, end);
    if (extensionName === void 0) {
      push(offers, token, params);
    } else {
      if (paramName === void 0) {
        push(params, token, true);
      } else if (mustUnescape) {
        push(params, paramName, token.replace(/\\/g, ""));
      } else {
        push(params, paramName, token);
      }
      push(offers, extensionName, params);
    }
    return offers;
  }
  function format(extensions) {
    return Object.keys(extensions).map((extension2) => {
      let configurations = extensions[extension2];
      if (!Array.isArray(configurations)) configurations = [configurations];
      return configurations.map((params) => {
        return [extension2].concat(Object.keys(params).map((k) => {
          let values = params[k];
          if (!Array.isArray(values)) values = [values];
          return values.map((v) => v === true ? k : `${k}=${v}`).join("; ");
        })).join("; ");
      }).join(", ");
    }).join(", ");
  }
  module.exports = { format, parse: parse2 };
} });
var require_websocket = __commonJS({ "node_modules/.pnpm/ws@8.23.1/node_modules/ws/lib/websocket.js"(exports, module) {
  "use strict";
  var EventEmitter = __require("events");
  var https = __require("https");
  var http = __require("http");
  var net = __require("net");
  var querystring = __require("querystring");
  var tls = __require("tls");
  var { randomBytes: randomBytes3, createHash: createHash5 } = __require("crypto");
  var { Duplex, Readable } = __require("stream");
  var { URL: URL2 } = __require("url");
  var PerMessageDeflate2 = require_permessage_deflate();
  var Receiver2 = require_receiver();
  var Sender2 = require_sender();
  var { isBlob } = require_validation();
  var { BINARY_TYPES, CLOSE_TIMEOUT, EMPTY_BUFFER, GUID, kForOnEventAttribute, kListener, kStatusCode, kWebSocket, NOOP } = require_constants();
  var { EventTarget: { addEventListener, removeEventListener } } = require_event_target();
  var { format, parse: parse2 } = require_extension();
  var { toBuffer } = require_buffer_util();
  var kAborted = /* @__PURE__ */ Symbol("kAborted");
  var protocolVersions = [8, 13];
  var readyStates = ["CONNECTING", "OPEN", "CLOSING", "CLOSED"];
  var subprotocolRegex = /^[!#$%&'*+\-.0-9A-Z^_`|a-z~]+$/;
  var WebSocket2 = class _WebSocket extends EventEmitter {
    constructor(address, protocols, options) {
      super();
      this._binaryType = BINARY_TYPES[0];
      this._closeCode = 1006;
      this._closeFrameReceived = false;
      this._closeFrameSent = false;
      this._closeMessage = EMPTY_BUFFER;
      this._closeTimer = null;
      this._errorEmitted = false;
      this._extensions = {};
      this._paused = false;
      this._protocol = "";
      this._readyState = _WebSocket.CONNECTING;
      this._receiver = null;
      this._sender = null;
      this._socket = null;
      if (address !== null) {
        this._bufferedAmount = 0;
        this._isServer = false;
        this._redirects = 0;
        if (protocols === void 0) {
          if (!options || options.protocols === void 0) {
            protocols = [];
          } else if (Array.isArray(options.protocols)) {
            protocols = options.protocols;
          } else {
            protocols = [options.protocols];
          }
        } else if (!Array.isArray(protocols)) {
          if (typeof protocols === "object" && protocols !== null) {
            options = protocols;
            if (options.protocols === void 0) {
              protocols = [];
            } else if (Array.isArray(options.protocols)) {
              protocols = options.protocols;
            } else {
              protocols = [options.protocols];
            }
          } else {
            protocols = [protocols];
          }
        }
        options = initAsClient(this, address, protocols, options);
      } else {
        this._isServer = true;
      }
      if (options.autoPong) {
        this._autoPong = true;
        this._autoPongComplete = () => autoPongComplete(this);
        this._pendingAutoPongs = 0;
        this._maxPendingAutoPongs = options.maxPendingAutoPongs | 0;
      }
      this._closeTimeout = options.closeTimeout;
    }
    get binaryType() {
      return this._binaryType;
    }
    set binaryType(type) {
      if (!BINARY_TYPES.includes(type)) return;
      this._binaryType = type;
      if (this._receiver) this._receiver._binaryType = type;
    }
    get bufferedAmount() {
      if (!this._socket) return this._bufferedAmount;
      return this._socket._writableState.length + this._sender._bufferedBytes;
    }
    get extensions() {
      return Object.keys(this._extensions).join();
    }
    get isPaused() {
      return this._paused;
    }
    get onclose() {
      return null;
    }
    get onerror() {
      return null;
    }
    get onopen() {
      return null;
    }
    get onmessage() {
      return null;
    }
    get protocol() {
      return this._protocol;
    }
    get readyState() {
      return this._readyState;
    }
    get url() {
      return this._url;
    }
    setSocket(socket, head, options) {
      const receiver = new Receiver2({ allowSynchronousEvents: options.allowSynchronousEvents, binaryType: this.binaryType, extensions: this._extensions, isServer: this._isServer, maxBufferedChunks: options.maxBufferedChunks, maxFragments: options.maxFragments, maxPayload: options.maxPayload, skipUTF8Validation: options.skipUTF8Validation });
      const sender = new Sender2(socket, this._extensions, options.generateMask);
      this._receiver = receiver;
      this._sender = sender;
      this._socket = socket;
      receiver[kWebSocket] = this;
      sender[kWebSocket] = this;
      socket[kWebSocket] = this;
      receiver.on("conclude", receiverOnConclude);
      receiver.on("drain", receiverOnDrain);
      receiver.on("error", receiverOnError);
      receiver.on("message", receiverOnMessage);
      receiver.on("ping", receiverOnPing);
      receiver.on("pong", receiverOnPong);
      sender.onerror = senderOnError;
      if (socket.setTimeout) socket.setTimeout(0);
      if (socket.setNoDelay) socket.setNoDelay();
      if (head.length > 0) socket.unshift(head);
      socket.on("close", socketOnClose);
      socket.on("data", socketOnData);
      socket.on("end", socketOnEnd);
      socket.on("error", socketOnError);
      this._readyState = _WebSocket.OPEN;
      this.emit("open");
    }
    emitClose() {
      if (!this._socket) {
        this._readyState = _WebSocket.CLOSED;
        this.emit("close", this._closeCode, this._closeMessage);
        return;
      }
      if (this._extensions[PerMessageDeflate2.extensionName]) {
        this._extensions[PerMessageDeflate2.extensionName].cleanup();
      }
      this._receiver.removeAllListeners();
      this._readyState = _WebSocket.CLOSED;
      this.emit("close", this._closeCode, this._closeMessage);
    }
    close(code, data) {
      if (this.readyState === _WebSocket.CLOSED) return;
      if (this.readyState === _WebSocket.CONNECTING) {
        const msg = "WebSocket was closed before the connection was established";
        abortHandshake(this, this._req, msg);
        return;
      }
      if (this.readyState === _WebSocket.CLOSING) {
        if (this._closeFrameSent && (this._closeFrameReceived || this._receiver._writableState.errorEmitted)) {
          this._socket.end();
        }
        return;
      }
      this._sender.close(code, data, !this._isServer, (err) => {
        if (err) return;
        this._closeFrameSent = true;
        if (this._closeFrameReceived || this._receiver._writableState.errorEmitted) {
          this._socket.end();
        }
      });
      this._readyState = _WebSocket.CLOSING;
      setCloseTimer(this);
    }
    pause() {
      if (this.readyState === _WebSocket.CONNECTING || this.readyState === _WebSocket.CLOSED) {
        return;
      }
      this._paused = true;
      this._socket.pause();
    }
    ping(data, mask, cb) {
      if (this.readyState === _WebSocket.CONNECTING) {
        throw new Error("WebSocket is not open: readyState 0 (CONNECTING)");
      }
      if (typeof data === "function") {
        cb = data;
        data = mask = void 0;
      } else if (typeof mask === "function") {
        cb = mask;
        mask = void 0;
      }
      if (typeof data === "number") data = data.toString();
      if (this.readyState !== _WebSocket.OPEN) {
        sendAfterClose(this, data, cb);
        return;
      }
      if (mask === void 0) mask = !this._isServer;
      this._sender.ping(data || EMPTY_BUFFER, mask, cb);
    }
    pong(data, mask, cb) {
      if (this.readyState === _WebSocket.CONNECTING) {
        throw new Error("WebSocket is not open: readyState 0 (CONNECTING)");
      }
      if (typeof data === "function") {
        cb = data;
        data = mask = void 0;
      } else if (typeof mask === "function") {
        cb = mask;
        mask = void 0;
      }
      if (typeof data === "number") data = data.toString();
      if (this.readyState !== _WebSocket.OPEN) {
        sendAfterClose(this, data, cb);
        return;
      }
      if (mask === void 0) mask = !this._isServer;
      this._sender.pong(data || EMPTY_BUFFER, mask, cb);
    }
    resume() {
      if (this.readyState === _WebSocket.CONNECTING || this.readyState === _WebSocket.CLOSED) {
        return;
      }
      this._paused = false;
      if (!this._receiver._writableState.needDrain) this._socket.resume();
    }
    send(data, options, cb) {
      if (this.readyState === _WebSocket.CONNECTING) {
        throw new Error("WebSocket is not open: readyState 0 (CONNECTING)");
      }
      if (typeof options === "function") {
        cb = options;
        options = {};
      }
      if (typeof data === "number") data = data.toString();
      if (this.readyState !== _WebSocket.OPEN) {
        sendAfterClose(this, data, cb);
        return;
      }
      const opts = { binary: typeof data !== "string", mask: !this._isServer, compress: true, fin: true, ...options };
      if (!this._extensions[PerMessageDeflate2.extensionName]) {
        opts.compress = false;
      }
      this._sender.send(data || EMPTY_BUFFER, opts, cb);
    }
    terminate() {
      if (this.readyState === _WebSocket.CLOSED) return;
      if (this.readyState === _WebSocket.CONNECTING) {
        const msg = "WebSocket was closed before the connection was established";
        abortHandshake(this, this._req, msg);
        return;
      }
      if (this._socket) {
        this._readyState = _WebSocket.CLOSING;
        this._socket.destroy();
      }
    }
  };
  Object.defineProperty(WebSocket2, "CONNECTING", { enumerable: true, value: readyStates.indexOf("CONNECTING") });
  Object.defineProperty(WebSocket2.prototype, "CONNECTING", { enumerable: true, value: readyStates.indexOf("CONNECTING") });
  Object.defineProperty(WebSocket2, "OPEN", { enumerable: true, value: readyStates.indexOf("OPEN") });
  Object.defineProperty(WebSocket2.prototype, "OPEN", { enumerable: true, value: readyStates.indexOf("OPEN") });
  Object.defineProperty(WebSocket2, "CLOSING", { enumerable: true, value: readyStates.indexOf("CLOSING") });
  Object.defineProperty(WebSocket2.prototype, "CLOSING", { enumerable: true, value: readyStates.indexOf("CLOSING") });
  Object.defineProperty(WebSocket2, "CLOSED", { enumerable: true, value: readyStates.indexOf("CLOSED") });
  Object.defineProperty(WebSocket2.prototype, "CLOSED", { enumerable: true, value: readyStates.indexOf("CLOSED") });
  ["binaryType", "bufferedAmount", "extensions", "isPaused", "protocol", "readyState", "url"].forEach((property) => {
    Object.defineProperty(WebSocket2.prototype, property, { enumerable: true });
  });
  ["open", "error", "close", "message"].forEach((method) => {
    Object.defineProperty(WebSocket2.prototype, `on${method}`, { enumerable: true, get() {
      for (const listener of this.listeners(method)) {
        if (listener[kForOnEventAttribute]) return listener[kListener];
      }
      return null;
    }, set(handler) {
      for (const listener of this.listeners(method)) {
        if (listener[kForOnEventAttribute]) {
          this.removeListener(method, listener);
          break;
        }
      }
      if (typeof handler !== "function") return;
      this.addEventListener(method, handler, { [kForOnEventAttribute]: true });
    } });
  });
  WebSocket2.prototype.addEventListener = addEventListener;
  WebSocket2.prototype.removeEventListener = removeEventListener;
  module.exports = WebSocket2;
  function initAsClient(websocket, address, protocols, options) {
    const opts = { allowSynchronousEvents: true, autoPong: true, closeTimeout: CLOSE_TIMEOUT, protocolVersion: protocolVersions[1], maxBufferedChunks: 256 * 1024, maxFragments: 16 * 1024, maxPayload: 100 * 1024 * 1024, maxPendingAutoPongs: 60, skipUTF8Validation: false, perMessageDeflate: true, followRedirects: false, maxRedirects: 10, ...options, socketPath: void 0, hostname: void 0, protocol: void 0, protocols: void 0, timeout: void 0, method: "GET", host: void 0, path: void 0, port: void 0 };
    if (!protocolVersions.includes(opts.protocolVersion)) {
      throw new RangeError(`Unsupported protocol version: ${opts.protocolVersion} (supported versions: ${protocolVersions.join(", ")})`);
    }
    let parsedUrl;
    if (address instanceof URL2) {
      parsedUrl = address;
    } else {
      try {
        parsedUrl = new URL2(address);
      } catch {
        throw new SyntaxError(`Invalid URL: ${address}`);
      }
    }
    if (parsedUrl.protocol === "http:" || parsedUrl.protocol === "https:") {
      parsedUrl = new URL2(parsedUrl);
      parsedUrl.protocol = parsedUrl.protocol === "http:" ? "ws:" : "wss:";
    }
    websocket._url = parsedUrl.href;
    const isSecure = parsedUrl.protocol === "wss:";
    const isIpcUrl = parsedUrl.protocol === "ws+unix:";
    let invalidUrlMessage;
    if (parsedUrl.protocol !== "ws:" && !isSecure && !isIpcUrl) {
      invalidUrlMessage = `The URL's protocol must be one of "ws:", "wss:", "http:", "https:", or "ws+unix:"`;
    } else if (isIpcUrl && !parsedUrl.pathname) {
      invalidUrlMessage = "The URL's pathname is empty";
    } else if (parsedUrl.hash) {
      invalidUrlMessage = "The URL contains a fragment identifier";
    }
    if (invalidUrlMessage) {
      const err = new SyntaxError(invalidUrlMessage);
      if (websocket._redirects === 0) {
        throw err;
      } else {
        emitErrorAndClose(websocket, err);
        return;
      }
    }
    const defaultPort = isSecure ? 443 : 80;
    const key = randomBytes3(16).toString("base64");
    const request = isSecure ? https.request : http.request;
    const protocolSet = /* @__PURE__ */ new Set();
    let perMessageDeflate;
    opts.createConnection = opts.createConnection || (isSecure ? tlsConnect : netConnect);
    opts.defaultPort = opts.defaultPort || defaultPort;
    opts.port = parsedUrl.port || defaultPort;
    opts.host = parsedUrl.hostname.startsWith("[") ? parsedUrl.hostname.slice(1, -1) : parsedUrl.hostname;
    opts.headers = { ...opts.headers, "Sec-WebSocket-Version": opts.protocolVersion, "Sec-WebSocket-Key": key, Connection: "Upgrade", Upgrade: "websocket" };
    opts.path = parsedUrl.pathname + parsedUrl.search;
    opts.timeout = opts.handshakeTimeout;
    if (opts.perMessageDeflate) {
      perMessageDeflate = new PerMessageDeflate2({ ...opts.perMessageDeflate, isServer: false, maxPayload: opts.maxPayload });
      opts.headers["Sec-WebSocket-Extensions"] = format({ [PerMessageDeflate2.extensionName]: perMessageDeflate.offer() });
    }
    if (protocols.length) {
      for (const protocol of protocols) {
        if (typeof protocol !== "string" || !subprotocolRegex.test(protocol) || protocolSet.has(protocol)) {
          throw new SyntaxError("An invalid or duplicated subprotocol was specified");
        }
        protocolSet.add(protocol);
      }
      opts.headers["Sec-WebSocket-Protocol"] = protocols.join(",");
    }
    if (opts.origin) {
      if (opts.protocolVersion < 13) {
        opts.headers["Sec-WebSocket-Origin"] = opts.origin;
      } else {
        opts.headers.Origin = opts.origin;
      }
    }
    if (parsedUrl.username || parsedUrl.password) {
      const username = querystring.unescape(parsedUrl.username);
      const password = querystring.unescape(parsedUrl.password);
      opts.auth = `${username}:${password}`;
    }
    if (isIpcUrl) {
      const i = opts.path.indexOf(":");
      if (i === -1) {
        opts.socketPath = opts.path;
        opts.path = "";
      } else {
        opts.socketPath = opts.path.slice(0, i);
        opts.path = opts.path.slice(i + 1);
      }
    }
    let req;
    if (opts.followRedirects) {
      if (websocket._redirects === 0) {
        websocket._originalIpc = isIpcUrl;
        websocket._originalSecure = isSecure;
        websocket._originalHostOrSocketPath = isIpcUrl ? opts.socketPath : parsedUrl.host;
        const headers = options && options.headers;
        options = { ...options, headers: {} };
        if (headers) {
          for (const [key2, value] of Object.entries(headers)) {
            options.headers[key2.toLowerCase()] = value;
          }
        }
      } else if (websocket.listenerCount("redirect") === 0) {
        const isSameHost = isIpcUrl ? websocket._originalIpc ? opts.socketPath === websocket._originalHostOrSocketPath : false : websocket._originalIpc ? false : parsedUrl.host === websocket._originalHostOrSocketPath;
        if (!isSameHost || websocket._originalSecure && !isSecure) {
          delete opts.headers.authorization;
          delete opts.headers.cookie;
          if (!isSameHost) delete opts.headers.host;
          opts.auth = void 0;
        }
      }
      if (opts.auth && !options.headers.authorization) {
        options.headers.authorization = "Basic " + Buffer.from(opts.auth).toString("base64");
      }
      try {
        req = websocket._req = request(opts);
      } catch (err) {
        if (websocket._redirects === 0) throw err;
        emitErrorAndClose(websocket, err);
        return;
      }
      if (websocket._redirects) {
        websocket.emit("redirect", websocket.url, req);
      }
    } else {
      req = websocket._req = request(opts);
    }
    if (opts.timeout) {
      req.on("timeout", () => {
        abortHandshake(websocket, req, "Opening handshake has timed out");
      });
    }
    req.on("error", (err) => {
      if (req === null || req[kAborted]) return;
      req = websocket._req = null;
      emitErrorAndClose(websocket, err);
    });
    req.on("response", (res) => {
      const location = res.headers.location;
      const statusCode = res.statusCode;
      if (location && opts.followRedirects && statusCode >= 300 && statusCode < 400) {
        if (++websocket._redirects > opts.maxRedirects) {
          abortHandshake(websocket, req, "Maximum redirects exceeded");
          return;
        }
        req.abort();
        let addr;
        try {
          addr = new URL2(location, address);
        } catch (e) {
          const err = new SyntaxError(`Invalid URL: ${location}`);
          emitErrorAndClose(websocket, err);
          return;
        }
        initAsClient(websocket, addr, protocols, options);
      } else if (!websocket.emit("unexpected-response", req, res)) {
        abortHandshake(websocket, req, `Unexpected server response: ${res.statusCode}`);
      }
    });
    req.on("upgrade", (res, socket, head) => {
      websocket.emit("upgrade", res);
      if (websocket.readyState !== WebSocket2.CONNECTING) return;
      req = websocket._req = null;
      const upgrade = res.headers.upgrade;
      if (upgrade === void 0 || upgrade.toLowerCase() !== "websocket") {
        abortHandshake(websocket, socket, "Invalid Upgrade header");
        return;
      }
      const digest = createHash5("sha1").update(key + GUID).digest("base64");
      if (res.headers["sec-websocket-accept"] !== digest) {
        abortHandshake(websocket, socket, "Invalid Sec-WebSocket-Accept header");
        return;
      }
      const serverProt = res.headers["sec-websocket-protocol"];
      let protError;
      if (serverProt !== void 0) {
        if (!protocolSet.size) {
          protError = "Server sent a subprotocol but none was requested";
        } else if (!protocolSet.has(serverProt)) {
          protError = "Server sent an invalid subprotocol";
        }
      } else if (protocolSet.size) {
        protError = "Server sent no subprotocol";
      }
      if (protError) {
        abortHandshake(websocket, socket, protError);
        return;
      }
      if (serverProt) websocket._protocol = serverProt;
      const secWebSocketExtensions = res.headers["sec-websocket-extensions"];
      if (secWebSocketExtensions !== void 0) {
        if (!perMessageDeflate) {
          const message = "Server sent a Sec-WebSocket-Extensions header but no extension was requested";
          abortHandshake(websocket, socket, message);
          return;
        }
        let extensions;
        try {
          extensions = parse2(secWebSocketExtensions);
        } catch (err) {
          const message = "Invalid Sec-WebSocket-Extensions header";
          abortHandshake(websocket, socket, message);
          return;
        }
        const extensionNames = Object.keys(extensions);
        if (extensionNames.length !== 1 || extensionNames[0] !== PerMessageDeflate2.extensionName) {
          const message = "Server indicated an extension that was not requested";
          abortHandshake(websocket, socket, message);
          return;
        }
        try {
          perMessageDeflate.accept(extensions[PerMessageDeflate2.extensionName]);
        } catch (err) {
          const message = "Invalid Sec-WebSocket-Extensions header";
          abortHandshake(websocket, socket, message);
          return;
        }
        websocket._extensions[PerMessageDeflate2.extensionName] = perMessageDeflate;
      }
      websocket.setSocket(socket, head, { allowSynchronousEvents: opts.allowSynchronousEvents, generateMask: opts.generateMask, maxBufferedChunks: opts.maxBufferedChunks, maxFragments: opts.maxFragments, maxPayload: opts.maxPayload, skipUTF8Validation: opts.skipUTF8Validation });
    });
    if (opts.finishRequest) {
      opts.finishRequest(req, websocket);
    } else {
      req.end();
    }
    return opts;
  }
  function emitErrorAndClose(websocket, err) {
    websocket._readyState = WebSocket2.CLOSING;
    websocket._errorEmitted = true;
    websocket.emit("error", err);
    websocket.emitClose();
  }
  function netConnect(options) {
    options.path = options.socketPath;
    return net.connect(options);
  }
  function tlsConnect(options) {
    options.path = void 0;
    if (!options.servername && options.servername !== "") {
      options.servername = net.isIP(options.host) ? "" : options.host;
    }
    return tls.connect(options);
  }
  function abortHandshake(websocket, stream, message) {
    websocket._readyState = WebSocket2.CLOSING;
    const err = new Error(message);
    Error.captureStackTrace(err, abortHandshake);
    if (stream.setHeader) {
      stream[kAborted] = true;
      stream.abort();
      if (stream.socket && !stream.socket.destroyed) {
        stream.socket.destroy();
      }
      process.nextTick(emitErrorAndClose, websocket, err);
    } else {
      stream.destroy(err);
      stream.once("error", websocket.emit.bind(websocket, "error"));
      stream.once("close", websocket.emitClose.bind(websocket));
    }
  }
  function sendAfterClose(websocket, data, cb) {
    if (data) {
      const length = isBlob(data) ? data.size : toBuffer(data).length;
      if (websocket._socket) websocket._sender._bufferedBytes += length;
      else websocket._bufferedAmount += length;
    }
    if (cb) {
      const err = new Error(`WebSocket is not open: readyState ${websocket.readyState} (${readyStates[websocket.readyState]})`);
      process.nextTick(cb, err);
    }
  }
  function receiverOnConclude(code, reason) {
    const websocket = this[kWebSocket];
    websocket._closeFrameReceived = true;
    websocket._closeCode = code;
    if (reason.length === 0) {
      websocket._closeMessage = EMPTY_BUFFER;
    } else {
      websocket._closeMessage = Buffer.allocUnsafeSlow(reason.length);
      websocket._closeMessage.set(reason);
    }
    if (websocket._socket[kWebSocket] === void 0) return;
    websocket._socket.removeListener("data", socketOnData);
    process.nextTick(resume, websocket._socket);
    if (code === 1005) websocket.close();
    else websocket.close(code, reason);
  }
  function receiverOnDrain() {
    const websocket = this[kWebSocket];
    if (!websocket.isPaused) websocket._socket.resume();
  }
  function receiverOnError(err) {
    const websocket = this[kWebSocket];
    if (websocket._socket[kWebSocket] !== void 0) {
      websocket._socket.removeListener("data", socketOnData);
      process.nextTick(resume, websocket._socket);
      websocket.close(err[kStatusCode]);
    }
    if (!websocket._errorEmitted) {
      websocket._errorEmitted = true;
      websocket.emit("error", err);
    }
  }
  function receiverOnFinish() {
    this[kWebSocket].emitClose();
  }
  function receiverOnMessage(data, isBinary) {
    this[kWebSocket].emit("message", data, isBinary);
  }
  function receiverOnPing(data) {
    const websocket = this[kWebSocket];
    if (websocket._autoPong && websocket.readyState === WebSocket2.OPEN) {
      if (websocket._maxPendingAutoPongs > 0 && websocket._pendingAutoPongs >= websocket._maxPendingAutoPongs) {
        websocket.terminate();
      } else {
        websocket._pendingAutoPongs++;
        websocket.pong(data, !this._isServer, websocket._autoPongComplete);
      }
    }
    websocket.emit("ping", data);
  }
  function autoPongComplete(websocket) {
    websocket._pendingAutoPongs--;
  }
  function receiverOnPong(data) {
    this[kWebSocket].emit("pong", data);
  }
  function resume(stream) {
    stream.resume();
  }
  function senderOnError(err) {
    const websocket = this[kWebSocket];
    if (websocket.readyState === WebSocket2.CLOSED) return;
    if (websocket.readyState === WebSocket2.OPEN) {
      websocket._readyState = WebSocket2.CLOSING;
      setCloseTimer(websocket);
    }
    this._socket.end();
    if (!websocket._errorEmitted) {
      websocket._errorEmitted = true;
      websocket.emit("error", err);
    }
  }
  function setCloseTimer(websocket) {
    websocket._closeTimer = setTimeout(websocket._socket.destroy.bind(websocket._socket), websocket._closeTimeout);
  }
  function socketOnClose() {
    const websocket = this[kWebSocket];
    this.removeListener("close", socketOnClose);
    this.removeListener("data", socketOnData);
    this.removeListener("end", socketOnEnd);
    websocket._readyState = WebSocket2.CLOSING;
    if (!this._readableState.endEmitted && !websocket._closeFrameReceived && !websocket._receiver._writableState.errorEmitted && this._readableState.length !== 0) {
      const chunk = this.read(this._readableState.length);
      websocket._receiver.write(chunk);
    }
    websocket._receiver.end();
    this[kWebSocket] = void 0;
    clearTimeout(websocket._closeTimer);
    if (websocket._receiver._writableState.finished || websocket._receiver._writableState.errorEmitted) {
      websocket.emitClose();
    } else {
      websocket._receiver.on("error", receiverOnFinish);
      websocket._receiver.on("finish", receiverOnFinish);
    }
  }
  function socketOnData(chunk) {
    if (!this[kWebSocket]._receiver.write(chunk)) {
      this.pause();
    }
  }
  function socketOnEnd() {
    const websocket = this[kWebSocket];
    websocket._readyState = WebSocket2.CLOSING;
    websocket._receiver.end();
    this.end();
  }
  function socketOnError() {
    const websocket = this[kWebSocket];
    this.removeListener("error", socketOnError);
    this.on("error", NOOP);
    if (websocket) {
      websocket._readyState = WebSocket2.CLOSING;
      this.destroy();
    }
  }
} });
var require_stream = __commonJS({ "node_modules/.pnpm/ws@8.23.1/node_modules/ws/lib/stream.js"(exports, module) {
  "use strict";
  var WebSocket2 = require_websocket();
  var { Duplex } = __require("stream");
  function emitClose(stream) {
    stream.emit("close");
  }
  function duplexOnEnd() {
    if (!this.destroyed && this._writableState.finished) {
      this.destroy();
    }
  }
  function duplexOnError(err) {
    this.removeListener("error", duplexOnError);
    this.destroy();
    if (this.listenerCount("error") === 0) {
      this.emit("error", err);
    }
  }
  function createWebSocketStream2(ws, options) {
    let terminateOnDestroy = true;
    const duplex = new Duplex({ ...options, autoDestroy: false, emitClose: false, objectMode: false, writableObjectMode: false });
    ws.on("message", function message(msg, isBinary) {
      const data = !isBinary && duplex._readableState.objectMode ? msg.toString() : msg;
      if (!duplex.push(data)) ws.pause();
    });
    ws.once("error", function error2(err) {
      if (duplex.destroyed) return;
      terminateOnDestroy = false;
      duplex.destroy(err);
    });
    ws.once("close", function close() {
      if (duplex.destroyed) return;
      duplex.push(null);
    });
    duplex._destroy = function(err, callback) {
      if (ws.readyState === ws.CLOSED) {
        callback(err);
        process.nextTick(emitClose, duplex);
        return;
      }
      let called = false;
      ws.once("error", function error2(err2) {
        called = true;
        callback(err2);
      });
      ws.once("close", function close() {
        if (!called) callback(err);
        process.nextTick(emitClose, duplex);
      });
      if (terminateOnDestroy) ws.terminate();
    };
    duplex._final = function(callback) {
      if (ws.readyState === ws.CONNECTING) {
        ws.once("open", function open2() {
          duplex._final(callback);
        });
        return;
      }
      if (ws._socket === null) return;
      if (ws._socket._writableState.finished) {
        callback();
        if (duplex._readableState.endEmitted) duplex.destroy();
      } else {
        ws._socket.once("finish", function finish() {
          callback();
        });
        ws.close();
      }
    };
    duplex._read = function() {
      if (ws.isPaused) ws.resume();
    };
    duplex._write = function(chunk, encoding, callback) {
      if (ws.readyState === ws.CONNECTING) {
        ws.once("open", function open2() {
          duplex._write(chunk, encoding, callback);
        });
        return;
      }
      ws.send(chunk, callback);
    };
    duplex.on("end", duplexOnEnd);
    duplex.on("error", duplexOnError);
    return duplex;
  }
  module.exports = createWebSocketStream2;
} });
var require_subprotocol = __commonJS({ "node_modules/.pnpm/ws@8.23.1/node_modules/ws/lib/subprotocol.js"(exports, module) {
  "use strict";
  var { tokenChars } = require_validation();
  function parse2(header) {
    const protocols = /* @__PURE__ */ new Set();
    let start = -1;
    let end = -1;
    let i = 0;
    for (i; i < header.length; i++) {
      const code = header.charCodeAt(i);
      if (end === -1 && tokenChars[code] === 1) {
        if (start === -1) start = i;
      } else if (i !== 0 && (code === 32 || code === 9)) {
        if (end === -1 && start !== -1) end = i;
      } else if (code === 44) {
        if (start === -1) {
          throw new SyntaxError(`Unexpected character at index ${i}`);
        }
        if (end === -1) end = i;
        const protocol2 = header.slice(start, end);
        if (protocols.has(protocol2)) {
          throw new SyntaxError(`The "${protocol2}" subprotocol is duplicated`);
        }
        protocols.add(protocol2);
        start = end = -1;
      } else {
        throw new SyntaxError(`Unexpected character at index ${i}`);
      }
    }
    if (start === -1 || end !== -1) {
      throw new SyntaxError("Unexpected end of input");
    }
    const protocol = header.slice(start, i);
    if (protocols.has(protocol)) {
      throw new SyntaxError(`The "${protocol}" subprotocol is duplicated`);
    }
    protocols.add(protocol);
    return protocols;
  }
  module.exports = { parse: parse2 };
} });
var require_websocket_server = __commonJS({ "node_modules/.pnpm/ws@8.23.1/node_modules/ws/lib/websocket-server.js"(exports, module) {
  "use strict";
  var EventEmitter = __require("events");
  var http = __require("http");
  var { Duplex } = __require("stream");
  var { createHash: createHash5 } = __require("crypto");
  var extension2 = require_extension();
  var PerMessageDeflate2 = require_permessage_deflate();
  var subprotocol2 = require_subprotocol();
  var WebSocket2 = require_websocket();
  var { CLOSE_TIMEOUT, GUID, kWebSocket } = require_constants();
  var keyRegex = /^[+/0-9A-Za-z]{22}==$/;
  var RUNNING = 0;
  var CLOSING = 1;
  var CLOSED = 2;
  var WebSocketServer2 = class extends EventEmitter {
    constructor(options, callback) {
      super();
      options = { allowSynchronousEvents: true, autoPong: true, maxBufferedChunks: 256 * 1024, maxFragments: 16 * 1024, maxPayload: 100 * 1024 * 1024, maxPendingAutoPongs: 60, skipUTF8Validation: false, perMessageDeflate: false, handleProtocols: null, clientTracking: true, closeTimeout: CLOSE_TIMEOUT, verifyClient: null, noServer: false, backlog: null, server: null, host: null, path: null, port: null, WebSocket: WebSocket2, ...options };
      if (options.port == null && !options.server && !options.noServer || options.port != null && (options.server || options.noServer) || options.server && options.noServer) {
        throw new TypeError('One and only one of the "port", "server", or "noServer" options must be specified');
      }
      if (options.port != null) {
        this._server = http.createServer((req, res) => {
          const body = http.STATUS_CODES[426];
          res.writeHead(426, { "Content-Length": body.length, "Content-Type": "text/plain" });
          res.end(body);
        });
        this._server.listen(options.port, options.host, options.backlog, callback);
      } else if (options.server) {
        this._server = options.server;
      }
      if (this._server) {
        const emitConnection = this.emit.bind(this, "connection");
        this._removeListeners = addListeners(this._server, { listening: this.emit.bind(this, "listening"), error: this.emit.bind(this, "error"), upgrade: (req, socket, head) => {
          this.handleUpgrade(req, socket, head, emitConnection);
        } });
      }
      if (options.perMessageDeflate === true) options.perMessageDeflate = {};
      if (options.clientTracking) {
        this.clients = /* @__PURE__ */ new Set();
        this._shouldEmitClose = false;
      }
      this.options = options;
      this._state = RUNNING;
    }
    address() {
      if (this.options.noServer) {
        throw new Error('The server is operating in "noServer" mode');
      }
      if (!this._server) return null;
      return this._server.address();
    }
    close(cb) {
      if (this._state === CLOSED) {
        if (cb) {
          this.once("close", () => {
            cb(new Error("The server is not running"));
          });
        }
        process.nextTick(emitClose, this);
        return;
      }
      if (cb) this.once("close", cb);
      if (this._state === CLOSING) return;
      this._state = CLOSING;
      if (this.options.noServer || this.options.server) {
        if (this._server) {
          this._removeListeners();
          this._removeListeners = this._server = null;
        }
        if (this.clients) {
          if (!this.clients.size) {
            process.nextTick(emitClose, this);
          } else {
            this._shouldEmitClose = true;
          }
        } else {
          process.nextTick(emitClose, this);
        }
      } else {
        const server = this._server;
        this._removeListeners();
        this._removeListeners = this._server = null;
        server.close(() => {
          emitClose(this);
        });
      }
    }
    shouldHandle(req) {
      if (this.options.path) {
        const index = req.url.indexOf("?");
        const pathname = index !== -1 ? req.url.slice(0, index) : req.url;
        if (pathname !== this.options.path) return false;
      }
      return true;
    }
    handleUpgrade(req, socket, head, cb) {
      socket.on("error", socketOnError);
      const key = req.headers["sec-websocket-key"];
      const upgrade = req.headers.upgrade;
      const version2 = req.headers["sec-websocket-version"];
      if (req.method !== "GET") {
        const message = "Invalid HTTP method";
        abortHandshakeOrEmitwsClientError(this, req, socket, 405, message);
        return;
      }
      if (upgrade === void 0 || upgrade.toLowerCase() !== "websocket") {
        const message = "Invalid Upgrade header";
        abortHandshakeOrEmitwsClientError(this, req, socket, 400, message);
        return;
      }
      if (key === void 0 || !keyRegex.test(key)) {
        const message = "Missing or invalid Sec-WebSocket-Key header";
        abortHandshakeOrEmitwsClientError(this, req, socket, 400, message);
        return;
      }
      if (version2 !== "13" && version2 !== "8") {
        const message = "Missing or invalid Sec-WebSocket-Version header";
        abortHandshakeOrEmitwsClientError(this, req, socket, 400, message, { "Sec-WebSocket-Version": "13, 8" });
        return;
      }
      if (!this.shouldHandle(req)) {
        abortHandshake(socket, 400);
        return;
      }
      const secWebSocketProtocol = req.headers["sec-websocket-protocol"];
      let protocols = /* @__PURE__ */ new Set();
      if (secWebSocketProtocol !== void 0) {
        try {
          protocols = subprotocol2.parse(secWebSocketProtocol);
        } catch (err) {
          const message = "Invalid Sec-WebSocket-Protocol header";
          abortHandshakeOrEmitwsClientError(this, req, socket, 400, message);
          return;
        }
      }
      const secWebSocketExtensions = req.headers["sec-websocket-extensions"];
      const extensions = {};
      if (this.options.perMessageDeflate && secWebSocketExtensions !== void 0) {
        const perMessageDeflate = new PerMessageDeflate2({ ...this.options.perMessageDeflate, isServer: true, maxPayload: this.options.maxPayload });
        try {
          const offers = extension2.parse(secWebSocketExtensions);
          if (offers[PerMessageDeflate2.extensionName]) {
            perMessageDeflate.accept(offers[PerMessageDeflate2.extensionName]);
            extensions[PerMessageDeflate2.extensionName] = perMessageDeflate;
          }
        } catch (err) {
          const message = "Invalid or unacceptable Sec-WebSocket-Extensions header";
          abortHandshakeOrEmitwsClientError(this, req, socket, 400, message);
          return;
        }
      }
      if (this.options.verifyClient) {
        const info = { origin: req.headers[`${version2 === "8" ? "sec-websocket-origin" : "origin"}`], secure: !!(req.socket.authorized || req.socket.encrypted), req };
        if (this.options.verifyClient.length === 2) {
          this.options.verifyClient(info, (verified, code, message, headers) => {
            if (!verified) {
              return abortHandshake(socket, code || 401, message, headers);
            }
            this.completeUpgrade(extensions, key, protocols, req, socket, head, cb);
          });
          return;
        }
        if (!this.options.verifyClient(info)) return abortHandshake(socket, 401);
      }
      this.completeUpgrade(extensions, key, protocols, req, socket, head, cb);
    }
    completeUpgrade(extensions, key, protocols, req, socket, head, cb) {
      if (!socket.readable || !socket.writable) return socket.destroy();
      if (socket[kWebSocket]) {
        throw new Error("server.handleUpgrade() was called more than once with the same socket, possibly due to a misconfiguration");
      }
      if (this._state > RUNNING) return abortHandshake(socket, 503);
      const digest = createHash5("sha1").update(key + GUID).digest("base64");
      const headers = ["HTTP/1.1 101 Switching Protocols", "Upgrade: websocket", "Connection: Upgrade", `Sec-WebSocket-Accept: ${digest}`];
      const ws = new this.options.WebSocket(null, void 0, this.options);
      if (protocols.size) {
        const protocol = this.options.handleProtocols ? this.options.handleProtocols(protocols, req) : protocols.values().next().value;
        if (protocol) {
          headers.push(`Sec-WebSocket-Protocol: ${protocol}`);
          ws._protocol = protocol;
        }
      }
      if (extensions[PerMessageDeflate2.extensionName]) {
        const params = extensions[PerMessageDeflate2.extensionName].params;
        const value = extension2.format({ [PerMessageDeflate2.extensionName]: [params] });
        headers.push(`Sec-WebSocket-Extensions: ${value}`);
        ws._extensions = extensions;
      }
      this.emit("headers", headers, req);
      socket.write(headers.concat("\r\n").join("\r\n"));
      socket.removeListener("error", socketOnError);
      ws.setSocket(socket, head, { allowSynchronousEvents: this.options.allowSynchronousEvents, maxBufferedChunks: this.options.maxBufferedChunks, maxFragments: this.options.maxFragments, maxPayload: this.options.maxPayload, skipUTF8Validation: this.options.skipUTF8Validation });
      if (this.clients) {
        this.clients.add(ws);
        ws.on("close", () => {
          this.clients.delete(ws);
          if (this._shouldEmitClose && !this.clients.size) {
            process.nextTick(emitClose, this);
          }
        });
      }
      cb(ws, req);
    }
  };
  module.exports = WebSocketServer2;
  function addListeners(server, map) {
    for (const event of Object.keys(map)) server.on(event, map[event]);
    return function removeListeners() {
      for (const event of Object.keys(map)) {
        server.removeListener(event, map[event]);
      }
    };
  }
  function emitClose(server) {
    server._state = CLOSED;
    server.emit("close");
  }
  function socketOnError() {
    this.destroy();
  }
  function abortHandshake(socket, code, message, headers) {
    message = message || http.STATUS_CODES[code];
    headers = { Connection: "close", "Content-Type": "text/html", "Content-Length": Buffer.byteLength(message), ...headers };
    socket.once("finish", socket.destroy);
    socket.end(`HTTP/1.1 ${code} ${http.STATUS_CODES[code]}\r
` + Object.keys(headers).map((h) => `${h}: ${headers[h]}`).join("\r\n") + "\r\n\r\n" + message);
  }
  function abortHandshakeOrEmitwsClientError(server, req, socket, code, message, headers) {
    if (server.listenerCount("wsClientError")) {
      const err = new Error(message);
      Error.captureStackTrace(err, abortHandshakeOrEmitwsClientError);
      server.emit("wsClientError", err, socket, req);
    } else {
      abortHandshake(socket, code, message, headers);
    }
  }
} });
var EXIT_CODES = { OK: 0, INVALID_OR_POLICY_DENIED: 10, AUTH_OR_CONFIG_MISSING: 20, TRANSIENT_UPSTREAM_ERROR: 30, PERMANENT_BUSINESS_ERROR: 40 };
var FeishuConnectorError = class extends Error {
  exitCode;
  code;
  retryable;
  feishuCode;
  constructor(message, options) {
    super(message, options.cause !== void 0 ? { cause: options.cause } : void 0);
    this.name = "FeishuConnectorError";
    this.exitCode = options.exitCode;
    this.code = options.code;
    this.retryable = options.retryable ?? options.exitCode === EXIT_CODES.TRANSIENT_UPSTREAM_ERROR;
    this.feishuCode = options.feishuCode;
  }
};
var FEISHU_CHAT_ID_RE = /^oc_[A-Za-z0-9]+$/;
var FEISHU_MESSAGE_ID_RE = /^om_[A-Za-z0-9]+$/;
var FEISHU_OPEN_ID_RE = /^ou_[A-Za-z0-9]+$/;
var SAFE_SEGMENT_RE = /^[A-Za-z0-9_.-]+$/;
function parseFeishuRef(raw) {
  const trimmed = raw.trim();
  if (!trimmed.startsWith("feishu:")) {
    return null;
  }
  const parts = trimmed.split(":");
  if (parts.length < 3 || parts.length > 5) {
    return null;
  }
  const [, appId, chatId, rootId, messageId] = parts;
  if (!appId || !chatId || !SAFE_SEGMENT_RE.test(appId) || !SAFE_SEGMENT_RE.test(chatId)) {
    return null;
  }
  if (rootId !== void 0 && !SAFE_SEGMENT_RE.test(rootId)) {
    return null;
  }
  if (messageId !== void 0 && !SAFE_SEGMENT_RE.test(messageId)) {
    return null;
  }
  return { source: "feishu", appId, chatId, ...rootId !== void 0 ? { rootId } : {}, ...messageId !== void 0 ? { messageId } : {} };
}
function safeDecode(value) {
  try {
    return decodeURIComponent(value);
  } catch {
    return value;
  }
}
function queryParamCaseInsensitive(url, name) {
  const match = new RegExp(`[?&]${name}=([^&#]+)`, "i").exec(url);
  return match?.[1] ? safeDecode(match[1]) : void 0;
}
function parseFeishuAppLink(raw) {
  const url = raw.trim();
  if (!/^(?:https:\/\/applink\.(?:feishu\.cn|larksuite\.com)|feishu:\/\/applink|lark:\/\/applink)\//i.test(url)) {
    return null;
  }
  const scheme = /^feishu:\/\//i.test(url) ? "feishu" : /^lark:\/\//i.test(url) ? "lark" : "https";
  const brand = /(?:larksuite\.com|^lark:\/\/)/i.test(url) ? "lark" : "feishu";
  const chatId = queryParamCaseInsensitive(url, "open_chat_id") ?? queryParamCaseInsensitive(url, "openchatid") ?? queryParamCaseInsensitive(url, "chat_id");
  const threadId = queryParamCaseInsensitive(url, "open_thread_id") ?? queryParamCaseInsensitive(url, "openthreadid") ?? queryParamCaseInsensitive(url, "thread_id");
  const messageId = queryParamCaseInsensitive(url, "open_message_id") ?? queryParamCaseInsensitive(url, "openmessageid") ?? queryParamCaseInsensitive(url, "message_id");
  let kind = "unknown";
  if (/\/client\/thread\/open/i.test(url)) {
    kind = "thread";
  } else if (/\/client\/message\/open/i.test(url)) {
    kind = "message";
  } else if (/\/client\/chat\/open/i.test(url)) {
    kind = "chat";
  }
  return { scheme, brand, kind, ...chatId !== void 0 ? { chatId } : {}, ...threadId !== void 0 ? { threadId } : {}, ...messageId !== void 0 ? { messageId } : {}, url };
}
function browserLink(url) {
  let parsed;
  try {
    parsed = new URL(url);
  } catch {
    return url;
  }
  if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
    return url;
  }
  for (const name of ["lk_jump_to_browser", "lk_mobile_jump_to_browser"]) {
    if (!parsed.searchParams.has(name)) {
      parsed.searchParams.append(name, "true");
    }
  }
  return parsed.href;
}
function parseFeishuPlace(raw) {
  const trimmed = raw.trim();
  if (!trimmed) {
    return null;
  }
  const ref = parseFeishuRef(trimmed);
  if (ref) {
    return { kind: "ref", appId: ref.appId, chatId: ref.chatId, ...ref.rootId !== void 0 ? { rootId: ref.rootId } : {}, ...ref.messageId !== void 0 ? { messageId: ref.messageId } : {} };
  }
  const appLink = parseFeishuAppLink(trimmed);
  if (appLink) {
    return { kind: "applink", brand: appLink.brand, ...appLink.chatId !== void 0 ? { chatId: appLink.chatId } : {}, ...appLink.threadId !== void 0 ? { threadId: appLink.threadId } : {}, ...appLink.messageId !== void 0 ? { messageId: appLink.messageId } : {} };
  }
  if (FEISHU_CHAT_ID_RE.test(trimmed)) {
    return { kind: "chat_id", chatId: trimmed };
  }
  if (FEISHU_MESSAGE_ID_RE.test(trimmed)) {
    return { kind: "message_id", messageId: trimmed };
  }
  if (FEISHU_OPEN_ID_RE.test(trimmed)) {
    return { kind: "open_id", openId: trimmed };
  }
  return null;
}
var util_exports = {};
__export(util_exports, { BIGINT_FORMAT_RANGES: () => BIGINT_FORMAT_RANGES, CONSTANT_CATCH: () => CONSTANT_CATCH, Class: () => Class, NUMBER_FORMAT_RANGES: () => NUMBER_FORMAT_RANGES, aborted: () => aborted, allowsEval: () => allowsEval, assert: () => assert, assertEqual: () => assertEqual, assertIs: () => assertIs, assertNever: () => assertNever, assertNotEqual: () => assertNotEqual, assignProp: () => assignProp, attachSchema: () => attachSchema, base64ToUint8Array: () => base64ToUint8Array, base64urlToUint8Array: () => base64urlToUint8Array, cached: () => cached, captureStackTrace: () => captureStackTrace, cleanEnum: () => cleanEnum, cleanRegex: () => cleanRegex, clone: () => clone, cloneDef: () => cloneDef, codePointLength: () => codePointLength, constantCatch: () => constantCatch, createTransparentProxy: () => createTransparentProxy, defineLazy: () => defineLazy, defineLazyInternal: () => defineLazyInternal, derived: () => derived, esc: () => esc, escapeRegex: () => escapeRegex, explicitlyAborted: () => explicitlyAborted, extend: () => extend, finalizeIssue: () => finalizeIssue, floatSafeRemainder: () => floatSafeRemainder, getElementAtPath: () => getElementAtPath, getEnumValues: () => getEnumValues, getLengthableOrigin: () => getLengthableOrigin, getParsedType: () => getParsedType, getSizableOrigin: () => getSizableOrigin, hexToUint8Array: () => hexToUint8Array, hide: () => hide, installLazyProp: () => installLazyProp, isObject: () => isObject, isPlainObject: () => isPlainObject, issue: () => issue, joinValues: () => joinValues, jsonStringifyReplacer: () => jsonStringifyReplacer, members: () => members, merge: () => merge, mergeDefs: () => mergeDefs, normalizeParams: () => normalizeParams, nullish: () => nullish, numKeys: () => numKeys, objectClone: () => objectClone, omit: () => omit, optionalKeys: () => optionalKeys, own: () => own, parsedType: () => parsedType, partial: () => partial, pick: () => pick, prefixIssues: () => prefixIssues, primitiveTypes: () => primitiveTypes, promiseAllObject: () => promiseAllObject, propertyKeyTypes: () => propertyKeyTypes, randomString: () => randomString, rawShape: () => rawShape, required: () => required, safeExtend: () => safeExtend, shallowClone: () => shallowClone, sizeCaps: () => sizeCaps, slugify: () => slugify, stringifyPrimitive: () => stringifyPrimitive, toZod: () => toZod, uint8ArrayToBase64: () => uint8ArrayToBase64, uint8ArrayToBase64url: () => uint8ArrayToBase64url, uint8ArrayToHex: () => uint8ArrayToHex, unwrapMessage: () => unwrapMessage });
function assertEqual(val) {
  return val;
}
function assertNotEqual(val) {
  return val;
}
function toZod() {
  return (schema) => schema;
}
function assertIs(_arg) {
}
function assertNever(_x) {
  throw new Error("Unexpected value in exhaustive check");
}
function assert(_) {
}
function getEnumValues(entries) {
  const numericValues = Object.values(entries).filter((v) => typeof v === "number");
  const values = Object.entries(entries).filter(([k, _]) => numericValues.indexOf(+k) === -1).map(([_, v]) => v);
  return values;
}
function joinValues(array2, separator = "|") {
  return array2.map((val) => stringifyPrimitive(val)).join(separator);
}
function jsonStringifyReplacer(_, value) {
  if (typeof value === "bigint") return value.toString();
  return value;
}
var Cached = class {
  constructor(getter) {
    this._getter = getter;
    this._value = void 0;
  }
  get value() {
    const getter = this._getter;
    if (getter !== void 0) {
      this._value = getter();
      this._getter = void 0;
    }
    return this._value;
  }
};
function cached(getter) {
  return new Cached(getter);
}
function nullish(input) {
  return input === null || input === void 0;
}
function cleanRegex(source) {
  const start = source.startsWith("^") ? 1 : 0;
  const end = source.endsWith("$") ? source.length - 1 : source.length;
  return source.slice(start, end);
}
function floatSafeRemainder(val, step) {
  const ratio = val / step;
  const roundedRatio = Math.round(ratio);
  const tolerance = 4 * Number.EPSILON * Math.max(Math.abs(ratio), 1);
  if (Math.abs(ratio - roundedRatio) < tolerance) return 0;
  return ratio - roundedRatio;
}
var EVALUATING = /* @__PURE__ */ Symbol("evaluating");
function defineLazy(object2, key, getter) {
  let value = void 0;
  Object.defineProperty(object2, key, { get() {
    if (value === EVALUATING) {
      return void 0;
    }
    if (value === void 0) {
      value = EVALUATING;
      value = getter();
    }
    return value;
  }, set(v) {
    Object.defineProperty(object2, key, { value: v });
  }, configurable: true });
}
function objectClone(obj) {
  return Object.create(Object.getPrototypeOf(obj), Object.getOwnPropertyDescriptors(obj));
}
function assignProp(target, prop, value) {
  Object.defineProperty(target, prop, { value, writable: true, enumerable: true, configurable: true });
}
function rawShape(def) {
  const desc = Object.getOwnPropertyDescriptor(def, "shape");
  return desc?.get ? desc.get.raw : desc?.value;
}
function sourceShape(schema) {
  return rawShape(schema._zod.def) ?? schema._zod.def.shape;
}
function deferProp(target, key, getter) {
  Object.defineProperty(target, key, { get() {
    const value = getter();
    assignProp(this, key, value);
    return value;
  }, enumerable: true, configurable: true });
}
function putProp(target, key, value) {
  if (key in target) assignProp(target, key, value);
  else target[key] = value;
}
function mirrorShape(target, source, keys, wrap) {
  const raw = sourceShape(source);
  for (const key of keys) {
    const desc = Object.getOwnPropertyDescriptor(raw, key);
    if (!desc.enumerable) continue;
    if (desc.get) {
      deferProp(target, key, () => {
        const value = source._zod.def.shape[key];
        return wrap ? wrap(value, key) : value;
      });
    } else putProp(target, key, wrap ? wrap(desc.value, key) : desc.value);
  }
}
function mirrorProps(target, source) {
  for (const key of Reflect.ownKeys(source)) {
    const desc = Object.getOwnPropertyDescriptor(source, key);
    if (!desc.enumerable) continue;
    if (desc.get) deferProp(target, key, () => source[key]);
    else putProp(target, key, desc.value);
  }
}
function mergeDefs(...defs) {
  const mergedDescriptors = {};
  for (const def of defs) {
    const descriptors = Object.getOwnPropertyDescriptors(def);
    Object.assign(mergedDescriptors, descriptors);
  }
  return Object.defineProperties({}, mergedDescriptors);
}
function cloneDef(schema) {
  return mergeDefs(schema._zod.def);
}
function getElementAtPath(obj, path3) {
  if (!path3) return obj;
  return path3.reduce((acc, key) => acc?.[key], obj);
}
function promiseAllObject(promisesObj) {
  const keys = Object.keys(promisesObj);
  const promises = keys.map((key) => promisesObj[key]);
  return Promise.all(promises).then((results) => {
    const resolvedObj = {};
    for (let i = 0; i < keys.length; i++) {
      resolvedObj[keys[i]] = results[i];
    }
    return resolvedObj;
  });
}
function randomString(length = 10) {
  const chars = "abcdefghijklmnopqrstuvwxyz";
  let str = "";
  for (let i = 0; i < length; i++) {
    str += chars[Math.floor(Math.random() * chars.length)];
  }
  return str;
}
function esc(str) {
  return JSON.stringify(str);
}
function slugify(input) {
  return input.toLowerCase().trim().replace(/[^\w\s-]/g, "").replace(/[\s_-]+/g, "-").replace(/^-+|-+$/g, "");
}
var captureStackTrace = "captureStackTrace" in Error ? Error.captureStackTrace : (..._args) => {
};
function isObject(data) {
  return typeof data === "object" && data !== null && !Array.isArray(data);
}
var allowsEval = cached(() => {
  if (globalConfig.jitless) {
    return false;
  }
  if (typeof navigator !== "undefined" && navigator?.userAgent?.includes("Cloudflare")) {
    return false;
  }
  try {
    const F = Function;
    new F("");
    return true;
  } catch (_) {
    return false;
  }
});
function isPlainObject(o) {
  if (isObject(o) === false) return false;
  const ctor = o.constructor;
  if (ctor === void 0) return true;
  if (typeof ctor !== "function") return true;
  const prot = ctor.prototype;
  if (isObject(prot) === false) return false;
  if (Object.prototype.hasOwnProperty.call(prot, "isPrototypeOf") === false) {
    return false;
  }
  return true;
}
function shallowClone(o) {
  if (isPlainObject(o)) return { ...o };
  if (Array.isArray(o)) return [...o];
  if (o instanceof Map) return new Map(o);
  if (o instanceof Set) return new Set(o);
  return o;
}
function numKeys(data) {
  let keyCount = 0;
  for (const key in data) {
    if (Object.prototype.hasOwnProperty.call(data, key)) {
      keyCount++;
    }
  }
  return keyCount;
}
var getParsedType = (data) => {
  const t = typeof data;
  switch (t) {
    case "undefined":
      return "undefined";
    case "string":
      return "string";
    case "number":
      return Number.isNaN(data) ? "nan" : "number";
    case "boolean":
      return "boolean";
    case "function":
      return "function";
    case "bigint":
      return "bigint";
    case "symbol":
      return "symbol";
    case "object":
      if (Array.isArray(data)) {
        return "array";
      }
      if (data === null) {
        return "null";
      }
      if (data.then && typeof data.then === "function" && data.catch && typeof data.catch === "function") {
        return "promise";
      }
      if (typeof Map !== "undefined" && data instanceof Map) {
        return "map";
      }
      if (typeof Set !== "undefined" && data instanceof Set) {
        return "set";
      }
      if (typeof Date !== "undefined" && data instanceof Date) {
        return "date";
      }
      if (typeof File !== "undefined" && data instanceof File) {
        return "file";
      }
      return "object";
    default:
      throw new Error(`Unknown data type: ${t}`);
  }
};
var propertyKeyTypes = /* @__PURE__ */ new Set(["string", "number", "symbol"]);
var primitiveTypes = /* @__PURE__ */ new Set(["string", "number", "bigint", "boolean", "symbol", "undefined"]);
function escapeRegex(str) {
  return str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}
function clone(inst, def, params) {
  const cl = new inst._zod.constr(def ?? inst._zod.def);
  if (!def || params?.parent) cl._zod.parent = inst;
  return cl;
}
function normalizeParams(_params) {
  const params = _params;
  if (!params) return {};
  if (typeof params === "string") return { error: () => params };
  if (params?.message !== void 0) {
    if (params?.error !== void 0) throw new Error("Cannot specify both `message` and `error` params");
    params.error = params.message;
  }
  delete params.message;
  if (typeof params.error === "string") return { ...params, error: () => params.error };
  return params;
}
function createTransparentProxy(getter) {
  let target;
  return new Proxy({}, { get(_, prop, receiver) {
    target ?? (target = getter());
    return Reflect.get(target, prop, receiver);
  }, set(_, prop, value, receiver) {
    target ?? (target = getter());
    return Reflect.set(target, prop, value, receiver);
  }, has(_, prop) {
    target ?? (target = getter());
    return Reflect.has(target, prop);
  }, deleteProperty(_, prop) {
    target ?? (target = getter());
    return Reflect.deleteProperty(target, prop);
  }, ownKeys(_) {
    target ?? (target = getter());
    return Reflect.ownKeys(target);
  }, getOwnPropertyDescriptor(_, prop) {
    target ?? (target = getter());
    return Reflect.getOwnPropertyDescriptor(target, prop);
  }, defineProperty(_, prop, descriptor) {
    target ?? (target = getter());
    return Reflect.defineProperty(target, prop, descriptor);
  } });
}
function stringifyPrimitive(value) {
  if (typeof value === "bigint") return value.toString() + "n";
  if (typeof value === "string") return `"${value}"`;
  return `${value}`;
}
function optionalKeys(shape) {
  return Object.keys(shape).filter((k) => {
    return shape[k]._zod.optin !== void 0 && shape[k]._zod.optout === "optional";
  });
}
var NUMBER_FORMAT_RANGES = (() => ({ safeint: [Number.MIN_SAFE_INTEGER, Number.MAX_SAFE_INTEGER], int32: [-2147483648, 2147483647], uint32: [0, 4294967295], float32: [-34028234663852886e22, 34028234663852886e22], float64: [-Number.MAX_VALUE, Number.MAX_VALUE] }))();
var BIGINT_FORMAT_RANGES = { int64: [BigInt("-9223372036854775808"), BigInt("9223372036854775807")], uint64: [BigInt(0), BigInt("18446744073709551615")] };
function pick(schema, mask) {
  const currDef = schema._zod.def;
  const checks = currDef.checks;
  const hasChecks = checks && checks.length > 0;
  if (hasChecks) {
    throw new Error(".pick() cannot be used on object schemas containing refinements");
  }
  const newShape = {};
  mirrorShape(newShape, schema, maskedKeys(schema, mask));
  return clone(schema, mergeDefs(currDef, { shape: newShape, checks: [] }));
}
function maskedKeys(schema, mask) {
  const raw = sourceShape(schema);
  const keys = [];
  for (const key of Reflect.ownKeys(mask)) {
    if (!Object.getOwnPropertyDescriptor(raw, key)?.enumerable) {
      throw new Error(`Unrecognized key: "${String(key)}"`);
    }
    if (mask[key]) keys.push(key);
  }
  return keys;
}
function omit(schema, mask) {
  const currDef = schema._zod.def;
  const checks = currDef.checks;
  const hasChecks = checks && checks.length > 0;
  if (hasChecks) {
    throw new Error(".omit() cannot be used on object schemas containing refinements");
  }
  const omitted = new Set(maskedKeys(schema, mask));
  const newShape = {};
  mirrorShape(newShape, schema, Reflect.ownKeys(sourceShape(schema)).filter((key) => !omitted.has(key)));
  return clone(schema, mergeDefs(currDef, { shape: newShape, checks: [] }));
}
function extend(schema, shape) {
  if (!isPlainObject(shape)) {
    throw new Error("Invalid input to extend: expected a plain object");
  }
  const checks = schema._zod.def.checks;
  const hasChecks = checks && checks.length > 0;
  if (hasChecks) {
    const existingShape = sourceShape(schema);
    for (const key of Reflect.ownKeys(shape)) {
      if (Object.getOwnPropertyDescriptor(existingShape, key) !== void 0) {
        throw new Error("Cannot overwrite keys on object schemas containing refinements. Use `.safeExtend()` instead.");
      }
    }
  }
  return clone(schema, mergeDefs(schema._zod.def, { shape: extended(schema, shape) }));
}
function extended(schema, shape) {
  const newShape = {};
  mirrorShape(newShape, schema, Reflect.ownKeys(sourceShape(schema)));
  mirrorProps(newShape, shape);
  return newShape;
}
function safeExtend(schema, shape) {
  if (!isPlainObject(shape)) {
    throw new Error("Invalid input to safeExtend: expected a plain object");
  }
  return clone(schema, mergeDefs(schema._zod.def, { shape: extended(schema, shape) }));
}
function merge(a, b) {
  if (!b?._zod?.def) {
    throw new Error("Invalid input to merge: expected an object schema. To merge a plain shape, use `.extend()`.");
  }
  if (a._zod.def.checks?.length) {
    throw new Error(".merge() cannot be used on object schemas containing refinements. Use .safeExtend() instead.");
  }
  const newShape = {};
  mirrorShape(newShape, a, Reflect.ownKeys(sourceShape(a)));
  mirrorShape(newShape, b, Reflect.ownKeys(sourceShape(b)));
  const def = mergeDefs(a._zod.def, { shape: newShape, get catchall() {
    return b._zod.def.catchall;
  }, checks: b._zod.def.checks ?? [] });
  return clone(a, def);
}
function partial(Class2, schema, mask, name = "partial") {
  const currDef = schema._zod.def;
  const checks = currDef.checks;
  const hasChecks = checks && checks.length > 0;
  if (hasChecks) {
    throw new Error(`.${name}() cannot be used on object schemas containing refinements`);
  }
  const selected = mask ? new Set(maskedKeys(schema, mask)) : void 0;
  const newShape = {};
  mirrorShape(newShape, schema, Reflect.ownKeys(sourceShape(schema)), Class2 && ((value, key) => selected && !selected.has(key) ? value : new Class2({ type: "optional", innerType: value })));
  return clone(schema, mergeDefs(schema._zod.def, { shape: newShape, checks: [] }));
}
function required(Class2, schema, mask) {
  const selected = mask ? new Set(maskedKeys(schema, mask)) : void 0;
  const newShape = {};
  mirrorShape(newShape, schema, Reflect.ownKeys(sourceShape(schema)), (value, key) => selected && !selected.has(key) ? value : new Class2({ type: "nonoptional", innerType: value }));
  return clone(schema, mergeDefs(schema._zod.def, { shape: newShape }));
}
function aborted(x, startIndex = 0) {
  if (x.aborted === true) return true;
  for (let i = startIndex; i < x.issues.length; i++) {
    if (x.issues[i]?.continue !== true) {
      return true;
    }
  }
  return false;
}
function explicitlyAborted(x, startIndex = 0) {
  if (x.aborted === true) return true;
  for (let i = startIndex; i < x.issues.length; i++) {
    if (x.issues[i]?.continue === false) {
      return true;
    }
  }
  return false;
}
function prefixIssues(path3, issues) {
  return issues.map((iss) => {
    var _a3;
    (_a3 = iss).path ?? (_a3.path = []);
    iss.path.unshift(path3);
    return iss;
  });
}
function unwrapMessage(message) {
  return typeof message === "string" ? message : message?.message;
}
function sizeCaps(defChecks) {
  const caps = [];
  for (const ch of defChecks ?? []) {
    const d = ch._zod.def;
    if (!/_(length|size)$|_equals$/.test(d.check)) break;
    const max = d.maximum ?? d.length ?? d.size;
    if (max >= 0) caps.push([max, ch]);
  }
  return caps;
}
function attachSchema(issues, start, inst) {
  var _a3;
  for (let i = start; i < issues.length; i++) {
    (_a3 = issues[i]).schema ?? (_a3.schema = inst);
  }
}
function finalizeIssue(iss, ctx, config2) {
  var _a3;
  const traits = iss.inst?._zod?.traits;
  if (traits?.has("$ZodType")) {
    if (traits.has("$ZodCheck")) (_a3 = iss).schema ?? (_a3.schema = iss.inst);
    else iss.schema = iss.inst;
  }
  const schemaError = iss.schema !== iss.inst ? iss.schema?._zod.def?.error : void 0;
  const message = iss.message ? iss.message : unwrapMessage(iss.inst?._zod.def?.error?.(iss)) ?? unwrapMessage(schemaError?.(iss)) ?? unwrapMessage(ctx?.error?.(iss)) ?? unwrapMessage(config2.customError?.(iss)) ?? unwrapMessage(config2.localeError?.(iss)) ?? "Invalid input";
  const full = {};
  for (const k of Object.keys(iss)) {
    if (k === "inst" || k === "schema" || k === "continue" || k === "input" || k === "__proto__") continue;
    full[k] = iss[k];
  }
  full.path ?? (full.path = []);
  full.message = message;
  if (ctx?.reportInput) {
    full.input = iss.input;
  }
  return full;
}
function getSizableOrigin(input) {
  if (input instanceof Set) return "set";
  if (input instanceof Map) return "map";
  if (input instanceof File) return "file";
  return "unknown";
}
var highSurrogate = /[\uD800-\uDBFF]/;
function codePointLength(str) {
  const units = str.length;
  if (!highSurrogate.test(str)) return units;
  let count = units;
  for (let i = 0; i < units - 1; i++) {
    if ((str.charCodeAt(i) & 64512) === 55296 && (str.charCodeAt(i + 1) & 64512) === 56320) {
      count--;
      i++;
    }
  }
  return count;
}
function getLengthableOrigin(input) {
  if (Array.isArray(input)) return "array";
  if (typeof input === "string") return "string";
  return "unknown";
}
function parsedType(data) {
  const t = typeof data;
  switch (t) {
    case "number": {
      return Number.isNaN(data) ? "nan" : "number";
    }
    case "object": {
      if (data === null) {
        return "null";
      }
      if (Array.isArray(data)) {
        return "array";
      }
      const obj = data;
      if (obj && Object.getPrototypeOf(obj) !== Object.prototype && "constructor" in obj && obj.constructor) {
        return obj.constructor.name;
      }
    }
  }
  return t;
}
function issue(...args) {
  const [iss, input, inst] = args;
  if (typeof iss === "string") {
    return { message: iss, code: "custom", input, inst };
  }
  return { ...iss };
}
function cleanEnum(obj) {
  return Object.entries(obj).filter(([k, _]) => {
    return Number.isNaN(Number.parseInt(k, 10));
  }).map((el) => el[1]);
}
function base64ToUint8Array(base642) {
  const binaryString = atob(base642);
  const bytes = new Uint8Array(binaryString.length);
  for (let i = 0; i < binaryString.length; i++) {
    bytes[i] = binaryString.charCodeAt(i);
  }
  return bytes;
}
function uint8ArrayToBase64(bytes) {
  let binaryString = "";
  for (let i = 0; i < bytes.length; i++) {
    binaryString += String.fromCharCode(bytes[i]);
  }
  return btoa(binaryString);
}
function base64urlToUint8Array(base64url2) {
  const base642 = base64url2.replace(/-/g, "+").replace(/_/g, "/");
  const padding = "=".repeat((4 - base642.length % 4) % 4);
  return base64ToUint8Array(base642 + padding);
}
function uint8ArrayToBase64url(bytes) {
  return uint8ArrayToBase64(bytes).replace(/\+/g, "-").replace(/\//g, "_").replace(/=/g, "");
}
function hexToUint8Array(hex) {
  const cleanHex = hex.replace(/^0x/, "");
  if (cleanHex.length % 2 !== 0) {
    throw new Error("Invalid hex string length");
  }
  const bytes = new Uint8Array(cleanHex.length / 2);
  for (let i = 0; i < cleanHex.length; i += 2) {
    bytes[i / 2] = Number.parseInt(cleanHex.slice(i, i + 2), 16);
  }
  return bytes;
}
function uint8ArrayToHex(bytes) {
  return Array.from(bytes).map((b) => b.toString(16).padStart(2, "0")).join("");
}
var Class = class {
  constructor(..._args) {
  }
};
function members(proto, table) {
  for (const key in table) {
    const desc = Object.getOwnPropertyDescriptor(table, key);
    if (desc.get) Object.defineProperty(proto, key, { ...desc, enumerable: false });
    else defineBound(proto, key, desc.value);
  }
}
function own(inst, key, value, enumerable = true) {
  Object.defineProperty(inst, key, { configurable: true, writable: true, enumerable, value });
  return value;
}
function hide(inst, key, value) {
  return own(inst, key, value, false);
}
function derived(computes, table) {
  for (const key in computes) {
    const compute = computes[key];
    Object.defineProperty(table, key, { configurable: true, enumerable: true, get() {
      return own(this, key, compute(this));
    }, set(value) {
      own(this, key, value);
    } });
  }
  return table;
}
function defineBound(proto, key, fn) {
  Object.defineProperty(proto, key, { configurable: true, get() {
    return this == null ? fn : own(this, key, fn.bind(this));
  }, set(value) {
    own(this, key, value);
  } });
}
function claim(inst, sentinel) {
  const proto = Object.getPrototypeOf(inst);
  return sentinel in proto ? void 0 : proto;
}
var installing;
var broke = false;
var breaker = { configurable: true, get() {
  broke = true;
  return void 0;
} };
function defineLazyInternal(inst, key, compute) {
  const proto = Object.getPrototypeOf(inst._zod);
  if (key in proto && installing !== inst._zod) {
    installing = void 0;
    return;
  }
  installing = inst._zod;
  Object.defineProperty(proto, key, { configurable: true, get() {
    Object.defineProperty(this, key, breaker);
    const outer = broke;
    broke = false;
    try {
      const value = compute(this);
      if (broke) delete this[key];
      else Object.defineProperty(this, key, { configurable: true, writable: true, value });
      broke = broke || outer;
      return value;
    } catch (err) {
      delete this[key];
      broke = broke || outer;
      throw err;
    }
  }, set(value) {
    Object.defineProperty(this, key, { configurable: true, writable: true, value });
  } });
}
function installLazyProp(inst, key, make, enumerable) {
  const proto = claim(inst, key);
  if (!proto) return;
  Object.defineProperty(proto, key, { configurable: true, get() {
    const desc = { configurable: true, writable: true, enumerable, value: void 0 };
    Object.defineProperty(this, key, desc);
    desc.value = make(this);
    Object.defineProperty(this, key, desc);
    return desc.value;
  }, set(value) {
    Object.defineProperty(this, key, { configurable: true, writable: true, enumerable, value });
  } });
}
var CONSTANT_CATCH = "~constantCatch";
function constantCatch(value) {
  const fn = () => value;
  fn[CONSTANT_CATCH] = true;
  return fn;
}
var _a;
var _zodDesc = { value: void 0, enumerable: false };
var _E = "captureStackTrace" in Error ? Error : null;
function newError(Definition) {
  const E = _E;
  if (E) {
    const saved = E.stackTraceLimit;
    if (typeof saved === "number") {
      try {
        E.stackTraceLimit = 0;
      } catch {
        _E = null;
        return new Definition();
      }
      try {
        return new Definition();
      } finally {
        E.stackTraceLimit = saved;
      }
    }
  }
  return new Definition();
}
function $constructor(name, initializer3, proto, params) {
  const zodProto = {};
  function Internals(def) {
    this.def = def;
    this.constr = _;
    this.traits = /* @__PURE__ */ new Set();
  }
  Internals.prototype = zodProto;
  const protoMembers = proto;
  const initialized = protoMembers && /* @__PURE__ */ new WeakSet();
  function init(inst, def) {
    if (!inst._zod) {
      _zodDesc.value = new Internals(def);
      try {
        Object.defineProperty(inst, "_zod", _zodDesc);
      } finally {
        _zodDesc.value = void 0;
      }
    } else if (inst._zod.traits.has(name)) {
      return;
    }
    inst._zod.traits.add(name);
    initializer3(inst, def);
    if (initialized) {
      const own2 = Object.getPrototypeOf(inst);
      const ctorProto = inst._zod.constr.prototype;
      let up = own2;
      while (up && up !== ctorProto) up = Object.getPrototypeOf(up);
      const target = up ?? own2;
      if (!initialized.has(target)) {
        initialized.add(target);
        members(target, protoMembers);
      }
    }
    const proto2 = _.prototype;
    for (const k in proto2) {
      if (!Object.prototype.hasOwnProperty.call(proto2, k)) continue;
      if (!(k in inst)) {
        inst[k] = proto2[k].bind(inst);
      }
    }
  }
  const Parent = params?.Parent ?? Object;
  class Definition extends Parent {
  }
  Object.defineProperty(Definition, "name", { value: name });
  function _(def) {
    const inst = params?.Parent ? newError(Definition) : this;
    init(inst, def);
    const deferred = inst._zod.deferred;
    if (deferred) {
      for (const fn of deferred) {
        fn();
      }
      inst._zod.deferred = void 0;
    }
    const pp = globalThis.__zod_globalConfig?.postProcessor;
    if (pp) pp(inst);
    return inst;
  }
  Object.defineProperty(_, "init", { value: init });
  Object.defineProperty(_, Symbol.hasInstance, { value: (inst) => {
    if (params?.Parent && inst instanceof params.Parent) return true;
    return inst?._zod?.traits?.has(name);
  } });
  Object.defineProperty(_, "name", { value: name });
  return _;
}
var $ZodAsyncError = class extends Error {
  constructor() {
    super(`Encountered Promise during synchronous parse. Use .parseAsync() instead.`);
  }
};
var $ZodEncodeError = class extends Error {
  constructor(name) {
    super(`Encountered unidirectional transform during encode: ${name}`);
    this.name = "ZodEncodeError";
  }
};
(_a = globalThis).__zod_globalConfig ?? (_a.__zod_globalConfig = {});
var globalConfig = globalThis.__zod_globalConfig;
function config(newConfig) {
  if (newConfig) Object.assign(globalConfig, newConfig);
  return globalConfig;
}
function _getMessage() {
  const internals = this._zod;
  internals.message ?? (internals.message = JSON.stringify(internals.def, jsonStringifyReplacer, 2));
  return internals.message;
}
function _setMessage(value) {
  this._zod.message = value;
}
var _messageDesc = { get: _getMessage, set: _setMessage, enumerable: true, configurable: true };
var _issuesDesc = { value: void 0, enumerable: false };
var _installedToString = new WeakSet([Object.prototype, Error.prototype]);
var initializer = (inst, def) => {
  inst.name = "$ZodError";
  _issuesDesc.value = def;
  Object.defineProperty(inst, "issues", _issuesDesc);
  _issuesDesc.value = void 0;
  Object.defineProperty(inst, "message", _messageDesc);
  const proto = Object.getPrototypeOf(inst);
  if (!_installedToString.has(proto)) {
    _installedToString.add(proto);
    Object.defineProperty(proto, "toString", { configurable: true, enumerable: false, get() {
      const value = () => this.message;
      Object.defineProperty(this, "toString", { value, configurable: true, writable: true });
      return value;
    }, set(value) {
      Object.defineProperty(this, "toString", { value, configurable: true, writable: true });
    } });
  }
};
var $ZodError = $constructor("$ZodError", initializer);
var $ZodRealError = $constructor("$ZodError", initializer, void 0, { Parent: Error });
function node(obj, key, make) {
  if (!Object.prototype.hasOwnProperty.call(obj, key)) {
    if (key === "__proto__") {
      Object.defineProperty(obj, key, { value: make(), writable: true, enumerable: true, configurable: true });
    } else {
      obj[key] = make();
    }
  }
  return obj[key];
}
function flattenError(error2, mapper = (issue2) => issue2.message) {
  const fieldErrors = {};
  const formErrors = [];
  for (const sub of error2.issues) {
    if (sub.path.length > 0) {
      node(fieldErrors, sub.path[0], () => []).push(mapper(sub));
    } else {
      formErrors.push(mapper(sub));
    }
  }
  return { formErrors, fieldErrors };
}
function formatError(error2, mapper = (issue2) => issue2.message) {
  const fieldErrors = { _errors: [] };
  const processError = (error3, path3 = []) => {
    for (const issue2 of error3.issues) {
      if (issue2.code === "invalid_union" && issue2.errors.length) {
        issue2.errors.map((issues) => processError({ issues }, [...path3, ...issue2.path]));
      } else if (issue2.code === "invalid_key") {
        processError({ issues: issue2.issues }, [...path3, ...issue2.path]);
      } else if (issue2.code === "invalid_element") {
        processError({ issues: issue2.issues }, [...path3, ...issue2.path]);
      } else {
        const fullpath = [...path3, ...issue2.path];
        if (fullpath.length === 0) {
          fieldErrors._errors.push(mapper(issue2));
        } else {
          let curr = fieldErrors;
          let i = 0;
          while (i < fullpath.length) {
            const el = fullpath[i];
            const terminal = i === fullpath.length - 1;
            if (el === "_errors") {
              if (terminal) curr._errors.push(mapper(issue2));
              i++;
              continue;
            }
            if (!Object.prototype.hasOwnProperty.call(curr, el)) {
              Object.defineProperty(curr, el, { value: { _errors: [] }, enumerable: true, writable: true, configurable: true });
            }
            const node2 = curr[el];
            if (terminal) {
              node2._errors.push(mapper(issue2));
            }
            curr = node2;
            i++;
          }
        }
      }
    }
  };
  processError(error2);
  return fieldErrors;
}
function finalizeParams(callee, params) {
  return { callee: params?.callee ?? callee, Err: params?.Err };
}
var _parse = (_Err) => {
  const fn = (schema, value, _ctx, _params) => {
    const ctx = _ctx ? { ..._ctx, async: false } : { async: false };
    const result = schema._zod.run({ value, issues: [] }, ctx);
    if (result instanceof Promise) {
      throw new $ZodAsyncError();
    }
    if (result.issues.length) {
      const e = new (_params?.Err ?? _Err)(result.issues.map((iss) => finalizeIssue(iss, ctx, config())));
      captureStackTrace(e, _params?.callee ?? fn);
      throw e;
    }
    return result.value;
  };
  return fn;
};
var _parseAsync = (_Err) => {
  const fn = async (schema, value, _ctx, params) => {
    const ctx = _ctx ? { ..._ctx, async: true } : { async: true };
    let result = schema._zod.run({ value, issues: [] }, ctx);
    if (result instanceof Promise) result = await result;
    if (result.issues.length) {
      const e = new (params?.Err ?? _Err)(result.issues.map((iss) => finalizeIssue(iss, ctx, config())));
      captureStackTrace(e, params?.callee ?? fn);
      throw e;
    }
    return result.value;
  };
  return fn;
};
var _safeParse = (_Err) => (schema, value, _ctx) => {
  const ctx = _ctx ? { ..._ctx, async: false } : { async: false };
  const result = schema._zod.run({ value, issues: [] }, ctx);
  if (result instanceof Promise) {
    throw new $ZodAsyncError();
  }
  return result.issues.length ? failure(_Err, result.issues, ctx) : { success: true, data: result.value };
};
var safeParse = _safeParse($ZodRealError);
function failure(Err, issues, ctx) {
  let error2;
  return { success: false, get error() {
    if (!error2) {
      error2 = new Err(issues.map((iss) => finalizeIssue(iss, ctx, config())));
      issues = void 0;
      ctx = void 0;
    }
    return error2;
  }, set error(e) {
    error2 = e;
    issues = void 0;
    ctx = void 0;
  } };
}
var _safeParseAsync = (_Err) => async (schema, value, _ctx) => {
  const ctx = _ctx ? { ..._ctx, async: true } : { async: true };
  let result = schema._zod.run({ value, issues: [] }, ctx);
  if (result instanceof Promise) result = await result;
  return result.issues.length ? failure(_Err, result.issues, ctx) : { success: true, data: result.value };
};
var COMPILE_INVALID = /* @__PURE__ */ Symbol.for("zod.compile.invalid");
var COMPILE_FALLBACK = /* @__PURE__ */ Symbol.for("zod.compile.fallback");
var validate = ((schema, value, _ctx) => {
  const validator = schema._zod.bag.validator;
  if (validator !== void 0) {
    if (validator(value) !== COMPILE_INVALID) return true;
    if (validator.definite === true && _ctx === void 0) return false;
  }
  return validateFallback(schema, value, _ctx);
});
function validateFallback(schema, value, _ctx) {
  const ctx = _ctx ? { ..._ctx, async: false, abortEarly: true } : { async: false, abortEarly: true };
  const fallbackRun = schema._zod.bag.fallbackRun;
  let result;
  if (fallbackRun) {
    ctx[COMPILE_FALLBACK] = true;
    result = fallbackRun({ value, issues: [] }, ctx);
  } else {
    result = schema._zod.run({ value, issues: [] }, ctx);
  }
  if (result instanceof Promise) {
    throw new $ZodAsyncError();
  }
  return result.issues.length === 0;
}
var validateAsync = async (schema, value, _ctx) => {
  const ctx = _ctx ? { ..._ctx, async: true, abortEarly: true } : { async: true, abortEarly: true };
  let result = schema._zod.run({ value, issues: [] }, ctx);
  if (result instanceof Promise) result = await result;
  return result.issues.length === 0;
};
var _encode = (_Err) => {
  const parse2 = _parse(_Err);
  const fn = (schema, value, _ctx, _params) => {
    const ctx = _ctx ? { ..._ctx, direction: "backward" } : { direction: "backward" };
    return parse2(schema, value, ctx, finalizeParams(fn, _params));
  };
  return fn;
};
var _decode = (_Err) => {
  const parse2 = _parse(_Err);
  const fn = (schema, value, _ctx, _params) => {
    return parse2(schema, value, _ctx, finalizeParams(fn, _params));
  };
  return fn;
};
var _encodeAsync = (_Err) => {
  const parseAsync2 = _parseAsync(_Err);
  const fn = async (schema, value, _ctx, _params) => {
    const ctx = _ctx ? { ..._ctx, direction: "backward" } : { direction: "backward" };
    return await parseAsync2(schema, value, ctx, finalizeParams(fn, _params));
  };
  return fn;
};
var _decodeAsync = (_Err) => {
  const parseAsync2 = _parseAsync(_Err);
  const fn = async (schema, value, _ctx, _params) => {
    return await parseAsync2(schema, value, _ctx, finalizeParams(fn, _params));
  };
  return fn;
};
var _safeEncode = (_Err) => (schema, value, _ctx) => {
  const ctx = _ctx ? { ..._ctx, direction: "backward" } : { direction: "backward" };
  return _safeParse(_Err)(schema, value, ctx);
};
var _safeDecode = (_Err) => (schema, value, _ctx) => {
  return _safeParse(_Err)(schema, value, _ctx);
};
var _safeEncodeAsync = (_Err) => async (schema, value, _ctx) => {
  const ctx = _ctx ? { ..._ctx, direction: "backward" } : { direction: "backward" };
  return _safeParseAsync(_Err)(schema, value, ctx);
};
var _safeDecodeAsync = (_Err) => async (schema, value, _ctx) => {
  return _safeParseAsync(_Err)(schema, value, _ctx);
};
var cuid = /^[cC][0-9a-z]{6,}$/;
var cuid2 = /^[0-9a-z]+$/;
var ulid = /^[0-7][0-9A-HJKMNP-TV-Za-hjkmnp-tv-z]{25}$/;
var xid = /^[0-9a-vA-V]{20}$/;
var ksuid = /^[A-Za-z0-9]{27}$/;
var nanoid = /^[a-zA-Z0-9_-]{21}$/;
function nanoidOfLength(length) {
  return new RegExp(`^[a-zA-Z0-9_-]{${length}}$`);
}
var duration = /^P(?:(\d+W)|(?!.*W)(?=\d|T\d)(\d+Y)?(\d+M)?(\d+D)?(T(?=\d)(\d+H)?(\d+M)?(\d+([.,]\d+)?S)?)?)$/;
var guid = /^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12})$/;
var uuid = (version2) => {
  if (!version2) return /^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$/;
  return new RegExp(`^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-${version2}[0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12})$`);
};
var email = /^(?:[A-Za-z0-9_'+\-]+\.)*[A-Za-z0-9_'+\-]*[A-Za-z0-9_+-]@(?:[A-Za-z0-9][A-Za-z0-9\-]*\.)+[A-Za-z]{2,}$/;
var _emoji = `^(?=[\\s\\S]*[\\p{Extended_Pictographic}\\p{Regional_Indicator}\\u20E3])[\\p{Extended_Pictographic}\\p{Emoji_Component}]+$`;
function emoji() {
  return new RegExp(_emoji, "u");
}
var ipv4 = /^(?:(?:25[0-5]|2[0-4][0-9]|1[0-9][0-9]|[1-9][0-9]|[0-9])\.){3}(?:25[0-5]|2[0-4][0-9]|1[0-9][0-9]|[1-9][0-9]|[0-9])$/;
var ipv6 = /^(([0-9a-fA-F]{1,4}:){7}[0-9a-fA-F]{1,4}|([0-9a-fA-F]{1,4}:){1,7}:|([0-9a-fA-F]{1,4}:){1,6}:[0-9a-fA-F]{1,4}|([0-9a-fA-F]{1,4}:){1,5}(:[0-9a-fA-F]{1,4}){1,2}|([0-9a-fA-F]{1,4}:){1,4}(:[0-9a-fA-F]{1,4}){1,3}|([0-9a-fA-F]{1,4}:){1,3}(:[0-9a-fA-F]{1,4}){1,4}|([0-9a-fA-F]{1,4}:){1,2}(:[0-9a-fA-F]{1,4}){1,5}|[0-9a-fA-F]{1,4}:((:[0-9a-fA-F]{1,4}){1,6})|:((:[0-9a-fA-F]{1,4}){1,7}|:))$/;
var cidrv4 = /^((25[0-5]|2[0-4][0-9]|1[0-9][0-9]|[1-9][0-9]|[0-9])\.){3}(25[0-5]|2[0-4][0-9]|1[0-9][0-9]|[1-9][0-9]|[0-9])\/([0-9]|[1-2][0-9]|3[0-2])$/;
var cidrv6 = /^(([0-9a-fA-F]{1,4}:){7}[0-9a-fA-F]{1,4}|([0-9a-fA-F]{1,4}:){1,7}:|([0-9a-fA-F]{1,4}:){1,6}:[0-9a-fA-F]{1,4}|([0-9a-fA-F]{1,4}:){1,5}(:[0-9a-fA-F]{1,4}){1,2}|([0-9a-fA-F]{1,4}:){1,4}(:[0-9a-fA-F]{1,4}){1,3}|([0-9a-fA-F]{1,4}:){1,3}(:[0-9a-fA-F]{1,4}){1,4}|([0-9a-fA-F]{1,4}:){1,2}(:[0-9a-fA-F]{1,4}){1,5}|[0-9a-fA-F]{1,4}:((:[0-9a-fA-F]{1,4}){1,6})|:((:[0-9a-fA-F]{1,4}){1,7}|:))\/(12[0-8]|1[01][0-9]|[1-9]?[0-9])$/;
var base64 = /^$|^(?:[0-9a-zA-Z+/]{4})*(?:(?:[0-9a-zA-Z+/]{2}==)|(?:[0-9a-zA-Z+/]{3}=))?$/;
var base64url = /^(?:[A-Za-z0-9_-]{4})*(?:[A-Za-z0-9_-]{2,3})?$/;
var httpProtocol = /^https?$/;
var e164 = /^\+[1-9]\d{6,14}$/;
var dateSource = `(?:(?:\\d\\d[2468][048]|\\d\\d[13579][26]|\\d\\d0[48]|[02468][048]00|[13579][26]00)-02-29|\\d{4}-(?:(?:0[13578]|1[02])-(?:0[1-9]|[12]\\d|3[01])|(?:0[469]|11)-(?:0[1-9]|[12]\\d|30)|(?:02)-(?:0[1-9]|1\\d|2[0-8])))`;
function anchor(source) {
  return new RegExp(`^${source}$`);
}
var date = anchor(dateSource);
function timeSource(args) {
  const hhmm = `(?:[01]\\d|2[0-3]):[0-5]\\d`;
  const regex = typeof args.precision === "number" ? args.precision === -1 ? `${hhmm}` : args.precision === 0 ? `${hhmm}:[0-5]\\d` : `${hhmm}:[0-5]\\d\\.\\d{${args.precision}}` : args.seconds ? `${hhmm}:[0-5]\\d(?:\\.\\d+)?` : `${hhmm}(?::[0-5]\\d(?:\\.\\d+)?)?`;
  return regex;
}
function time(args) {
  return new RegExp(`^${timeSource(args)}$`);
}
function datetime(args) {
  const opts = ["Z"];
  if (args.offset) opts.push(`([+-](?:[01]\\d|2[0-3]):[0-5]\\d)`);
  const qualified = `${timeSource({ precision: args.precision, seconds: true })}(?:${opts.join("|")})`;
  const timeRegex = args.local ? `${qualified}|${timeSource({ precision: args.precision })}` : qualified;
  return new RegExp(`^${dateSource}T(?:${timeRegex})$`);
}
var anyString = /^[\s\S]{0,}$/;
var integer = /^-?\d+$/;
var number = /^-?\d+(?:\.\d+)?$/;
var boolean = /^(?:true|false)$/i;
var _null = /^null$/i;
var lowercase = /^[^A-Z]*$/;
var uppercase = /^[^a-z]*$/;
var $ZodCheck = $constructor("$ZodCheck", (inst, def) => {
  var _a3;
  inst._zod ?? (inst._zod = {});
  inst._zod.def = def;
  (_a3 = inst._zod).onattach ?? (_a3.onattach = []);
});
var _whenHasLength = (payload) => {
  const val = payload.value;
  return !nullish(val) && val.length !== void 0;
};
var numericOriginMap = { number: "number", bigint: "bigint", object: "date" };
var $ZodCheckLessThan = $constructor("$ZodCheckLessThan", (inst, def) => {
  $ZodCheck.init(inst, def);
  const origin = numericOriginMap[typeof def.value];
  inst._zod.check = (payload) => {
    if (def.inclusive ? payload.value <= def.value : payload.value < def.value) {
      return;
    }
    payload.issues.push({ origin: numericOriginMap[typeof payload.value] ?? origin, code: "too_big", maximum: typeof def.value === "object" ? def.value.getTime() : def.value, input: payload.value, inclusive: def.inclusive, inst, continue: !def.abort });
  };
});
var $ZodCheckGreaterThan = $constructor("$ZodCheckGreaterThan", (inst, def) => {
  $ZodCheck.init(inst, def);
  const origin = numericOriginMap[typeof def.value];
  inst._zod.check = (payload) => {
    if (def.inclusive ? payload.value >= def.value : payload.value > def.value) {
      return;
    }
    payload.issues.push({ origin: numericOriginMap[typeof payload.value] ?? origin, code: "too_small", minimum: typeof def.value === "object" ? def.value.getTime() : def.value, input: payload.value, inclusive: def.inclusive, inst, continue: !def.abort });
  };
});
var $ZodCheckMultipleOf = $constructor("$ZodCheckMultipleOf", (inst, def) => {
  $ZodCheck.init(inst, def);
  inst._zod.check = (payload) => {
    if (typeof payload.value !== typeof def.value) throw new Error("Cannot mix number and bigint in multiple_of check.");
    const isMultiple = typeof payload.value === "bigint" ? def.value !== BigInt(0) && payload.value % def.value === BigInt(0) : floatSafeRemainder(payload.value, def.value) === 0;
    if (isMultiple) return;
    payload.issues.push({ origin: typeof payload.value, code: "not_multiple_of", divisor: def.value, input: payload.value, inst, continue: !def.abort });
  };
});
var $ZodCheckNumberFormat = $constructor("$ZodCheckNumberFormat", (inst, def) => {
  $ZodCheck.init(inst, def);
  def.format = def.format || "float64";
  const isInt = def.format?.includes("int");
  const origin = isInt ? "int" : "number";
  const [minimum, maximum] = NUMBER_FORMAT_RANGES[def.format];
  inst._zod.check = (payload) => {
    const input = payload.value;
    if (isInt) {
      if (!Number.isInteger(input)) {
        payload.issues.push({ expected: origin, format: def.format, code: "invalid_type", continue: false, input, inst });
        return;
      }
      if (!Number.isSafeInteger(input)) {
        if (input > 0) {
          payload.issues.push({ input, code: "too_big", maximum: Number.MAX_SAFE_INTEGER, note: "Integers must be within the safe integer range.", inst, origin, inclusive: true, continue: !def.abort });
        } else {
          payload.issues.push({ input, code: "too_small", minimum: Number.MIN_SAFE_INTEGER, note: "Integers must be within the safe integer range.", inst, origin, inclusive: true, continue: !def.abort });
        }
        return;
      }
    }
    if (input < minimum) {
      payload.issues.push({ origin: "number", input, code: "too_small", minimum, inclusive: true, inst, continue: !def.abort });
    }
    if (input > maximum) {
      payload.issues.push({ origin: "number", input, code: "too_big", maximum, inclusive: true, inst, continue: !def.abort });
    }
  };
});
var $ZodCheckMaxLength = $constructor("$ZodCheckMaxLength", (inst, def) => {
  var _a3;
  $ZodCheck.init(inst, def);
  (_a3 = inst._zod.def).when ?? (_a3.when = _whenHasLength);
  inst._zod.check = (payload) => {
    const input = payload.value;
    const units = input.length;
    const length = typeof input === "string" && units > def.maximum ? codePointLength(input) : units;
    if (length <= def.maximum) return;
    const origin = getLengthableOrigin(input);
    payload.issues.push({ origin, code: "too_big", maximum: def.maximum, inclusive: true, input, inst, continue: !def.abort });
  };
});
var $ZodCheckMinLength = $constructor("$ZodCheckMinLength", (inst, def) => {
  var _a3;
  $ZodCheck.init(inst, def);
  (_a3 = inst._zod.def).when ?? (_a3.when = _whenHasLength);
  inst._zod.check = (payload) => {
    const input = payload.value;
    const units = input.length;
    const length = typeof input === "string" && units >= def.minimum && units < def.minimum * 2 ? codePointLength(input) : units;
    if (length >= def.minimum) return;
    const origin = getLengthableOrigin(input);
    payload.issues.push({ origin, code: "too_small", minimum: def.minimum, inclusive: true, input, inst, continue: !def.abort });
  };
});
var $ZodCheckLengthEquals = $constructor("$ZodCheckLengthEquals", (inst, def) => {
  var _a3;
  $ZodCheck.init(inst, def);
  (_a3 = inst._zod.def).when ?? (_a3.when = _whenHasLength);
  inst._zod.check = (payload) => {
    const input = payload.value;
    const units = input.length;
    const length = typeof input === "string" && units >= def.length && units <= def.length * 2 ? codePointLength(input) : units;
    if (length === def.length) return;
    const origin = getLengthableOrigin(input);
    const tooBig = length > def.length;
    payload.issues.push({ origin, ...tooBig ? { code: "too_big", maximum: def.length } : { code: "too_small", minimum: def.length }, inclusive: true, exact: true, input: payload.value, inst, continue: !def.abort });
  };
});
var $ZodCheckStringFormat = $constructor("$ZodCheckStringFormat", (inst, def) => {
  var _a3, _b;
  $ZodCheck.init(inst, def);
  if (def.pattern) (_a3 = inst._zod).check ?? (_a3.check = (payload) => {
    def.pattern.lastIndex = 0;
    if (def.pattern.test(payload.value)) return;
    payload.issues.push({ origin: "string", code: "invalid_format", format: def.format, input: payload.value, ...def.pattern ? { pattern: def.pattern.toString() } : {}, inst, continue: !def.abort });
  });
  else (_b = inst._zod).check ?? (_b.check = () => {
  });
});
var $ZodCheckRegex = $constructor("$ZodCheckRegex", (inst, def) => {
  $ZodCheckStringFormat.init(inst, def);
  inst._zod.check = (payload) => {
    def.pattern.lastIndex = 0;
    if (def.pattern.test(payload.value)) return;
    payload.issues.push({ origin: "string", code: "invalid_format", format: "regex", input: payload.value, pattern: def.pattern.toString(), inst, continue: !def.abort });
  };
});
var $ZodCheckLowerCase = $constructor("$ZodCheckLowerCase", (inst, def) => {
  def.pattern ?? (def.pattern = lowercase);
  $ZodCheckStringFormat.init(inst, def);
});
var $ZodCheckUpperCase = $constructor("$ZodCheckUpperCase", (inst, def) => {
  def.pattern ?? (def.pattern = uppercase);
  $ZodCheckStringFormat.init(inst, def);
});
var $ZodCheckIncludes = $constructor("$ZodCheckIncludes", (inst, def) => {
  $ZodCheck.init(inst, def);
  const escapedRegex = escapeRegex(def.includes);
  const pattern = new RegExp(typeof def.position === "number" ? `^.{${def.position},}${escapedRegex}` : escapedRegex);
  def.pattern = pattern;
  inst._zod.check = (payload) => {
    if (payload.value.includes(def.includes, def.position)) return;
    payload.issues.push({ origin: "string", code: "invalid_format", format: "includes", includes: def.includes, input: payload.value, inst, continue: !def.abort });
  };
});
var $ZodCheckStartsWith = $constructor("$ZodCheckStartsWith", (inst, def) => {
  $ZodCheck.init(inst, def);
  const pattern = new RegExp(`^${escapeRegex(def.prefix)}.*`);
  def.pattern ?? (def.pattern = pattern);
  inst._zod.check = (payload) => {
    if (payload.value.startsWith(def.prefix)) return;
    payload.issues.push({ origin: "string", code: "invalid_format", format: "starts_with", prefix: def.prefix, input: payload.value, inst, continue: !def.abort });
  };
});
var $ZodCheckEndsWith = $constructor("$ZodCheckEndsWith", (inst, def) => {
  $ZodCheck.init(inst, def);
  const pattern = new RegExp(`.*${escapeRegex(def.suffix)}$`);
  def.pattern ?? (def.pattern = pattern);
  inst._zod.check = (payload) => {
    if (payload.value.endsWith(def.suffix)) return;
    payload.issues.push({ origin: "string", code: "invalid_format", format: "ends_with", suffix: def.suffix, input: payload.value, inst, continue: !def.abort });
  };
});
var $ZodCheckOverwrite = $constructor("$ZodCheckOverwrite", (inst, def) => {
  $ZodCheck.init(inst, def);
  inst._zod.check = (payload) => {
    payload.value = def.tx(payload.value);
  };
});
var Doc = class {
  constructor(args = [], closed = {}) {
    this.content = [];
    this.indent = 0;
    this.args = args;
    this.closed = closed;
  }
  indented(fn) {
    this.indent += 1;
    try {
      fn(this);
    } finally {
      this.indent -= 1;
    }
  }
  write(arg) {
    if (typeof arg === "function") {
      arg(this, { execution: "sync" });
      arg(this, { execution: "async" });
      return;
    }
    const content = arg;
    const lines = content.split("\n").filter((x) => x);
    const minIndent = Math.min(...lines.map((x) => x.length - x.trimStart().length));
    const dedented = lines.map((x) => x.slice(minIndent)).map((x) => " ".repeat(this.indent * 2) + x);
    for (const line of dedented) {
      this.content.push(line);
    }
  }
  compile() {
    const F = Function;
    const content = this?.content ?? [``];
    const factory = new F(...Object.keys(this.closed), `return function (${this.args.join(", ")}) {
${content.join("\n")}
};`);
    return factory(...Object.values(this.closed));
  }
};
var version = { major: 4, minor: 6, patch: 7 };
var $ZodType = $constructor("$ZodType", (inst, def) => {
  var _a3;
  inst ?? (inst = {});
  inst._zod.def = def;
  inst._zod.bag = inst._zod.bag || {};
  inst._zod.version = version;
  const defChecks = inst._zod.def.checks;
  const checks = inst._zod.traits.has("$ZodCheck") ? [inst, ...defChecks ?? []] : defChecks?.length ? [...defChecks] : [];
  for (const ch of checks) {
    for (const fn of ch._zod.onattach) {
      fn(inst);
    }
  }
  if (checks.length === 0) {
    (_a3 = inst._zod).deferred ?? (_a3.deferred = []);
    inst._zod.deferred?.push(() => {
      inst._zod.run = inst._zod.parse;
    });
  } else {
    const runChecks = (payload, checks2, ctx) => {
      if (payload.memo) return payload;
      let isAborted = aborted(payload);
      let asyncResult;
      for (const ch of checks2) {
        if (ch._zod.def.when) {
          if (explicitlyAborted(payload)) continue;
          const shouldRun = ch._zod.def.when(payload);
          if (!shouldRun) continue;
        } else if (isAborted) {
          continue;
        }
        const currLen = payload.issues.length;
        const _ = ch._zod.check(payload);
        if (_ instanceof Promise && ctx?.async === false) {
          throw new $ZodAsyncError();
        }
        if (asyncResult || _ instanceof Promise) {
          asyncResult = (asyncResult ?? Promise.resolve()).then(async () => {
            await _;
            const nextLen = payload.issues.length;
            if (nextLen === currLen) return;
            attachSchema(payload.issues, currLen, inst);
            if (!isAborted) isAborted = aborted(payload, currLen);
          });
        } else {
          const nextLen = payload.issues.length;
          if (nextLen === currLen) continue;
          attachSchema(payload.issues, currLen, inst);
          if (!isAborted) isAborted = aborted(payload, currLen);
        }
      }
      if (asyncResult) {
        return asyncResult.then(() => {
          return payload;
        });
      }
      return payload;
    };
    const handleCanaryResult = (canary, payload, ctx) => {
      if (aborted(canary)) {
        canary.aborted = true;
        return canary;
      }
      const checkResult = runChecks(payload, checks, ctx);
      if (checkResult instanceof Promise) {
        if (ctx.async === false) throw new $ZodAsyncError();
        return checkResult.then((checkResult2) => inst._zod.parse(checkResult2, ctx));
      }
      return inst._zod.parse(checkResult, ctx);
    };
    inst._zod.run = (payload, ctx) => {
      if (ctx.skipChecks) {
        return inst._zod.parse(payload, ctx);
      }
      if (ctx.direction === "backward") {
        const canary = inst._zod.parse({ value: payload.value, issues: [] }, { ...ctx, skipChecks: true });
        if (canary instanceof Promise) {
          return canary.then((canary2) => {
            return handleCanaryResult(canary2, payload, ctx);
          });
        }
        return handleCanaryResult(canary, payload, ctx);
      }
      const result = inst._zod.parse(payload, ctx);
      if (result instanceof Promise) {
        if (ctx.async === false) throw new $ZodAsyncError();
        return result.then((result2) => runChecks(result2, checks, ctx));
      }
      return runChecks(result, checks, ctx);
    };
  }
}, { get "~standard"() {
  return hide(this, "~standard", standardProps(this));
}, set "~standard"(value) {
  own(this, "~standard", value);
} });
var toStandardResult = (r, ctx) => r.issues.length ? { issues: r.issues.map((iss) => finalizeIssue(iss, ctx, config())) } : { value: r.value };
async function validateAsync2(inst, value) {
  const ctx = { async: true };
  return toStandardResult(await inst._zod.run({ value, issues: [] }, ctx), ctx);
}
function standardProps(inst) {
  return { validate: (value) => {
    const ctx = { async: false };
    try {
      const r = inst._zod.run({ value, issues: [] }, ctx);
      if (!(r instanceof Promise)) return toStandardResult(r, ctx);
    } catch (_) {
    }
    return validateAsync2(inst, value);
  }, vendor: "zod", version: 1 };
}
var $ZodString = $constructor("$ZodString", (inst, def) => {
  $ZodType.init(inst, def);
  inst._zod.pattern = def.pattern ?? anyString;
  inst._zod.parse = (payload, _) => {
    if (def.coerce) try {
      payload.value = String(payload.value);
    } catch (_2) {
    }
    if (typeof payload.value === "string") return payload;
    payload.issues.push({ expected: "string", code: "invalid_type", input: payload.value, inst });
    return payload;
  };
});
var $ZodStringFormat = $constructor("$ZodStringFormat", (inst, def) => {
  $ZodCheckStringFormat.init(inst, def);
  $ZodString.init(inst, def);
});
var $ZodGUID = $constructor("$ZodGUID", (inst, def) => {
  def.pattern ?? (def.pattern = guid);
  $ZodStringFormat.init(inst, def);
});
var $ZodUUID = $constructor("$ZodUUID", (inst, def) => {
  if (def.version) {
    const versionMap = { v1: 1, v2: 2, v3: 3, v4: 4, v5: 5, v6: 6, v7: 7, v8: 8 };
    const v = versionMap[def.version];
    if (v === void 0) throw new Error(`Invalid UUID version: "${def.version}"`);
    def.pattern ?? (def.pattern = uuid(v));
  } else def.pattern ?? (def.pattern = uuid());
  $ZodStringFormat.init(inst, def);
});
var $ZodEmail = $constructor("$ZodEmail", (inst, def) => {
  def.pattern ?? (def.pattern = email);
  $ZodStringFormat.init(inst, def);
});
var URL_BAD_FORMAT = 1;
var URL_UNPARSEABLE = 2;
function canParseURL(input) {
  try {
    if (typeof URL !== "undefined" && typeof URL.canParse === "function") return URL.canParse(input);
    new URL(input);
    return true;
  } catch {
    return false;
  }
}
function validateURL(trimmed, def) {
  if (!("normalize" in def) && !("hostname" in def) && !("protocol" in def)) {
    return canParseURL(trimmed) || URL_UNPARSEABLE;
  }
  return parseURLObject(trimmed, def);
}
function parseURLObject(trimmed, def) {
  if (!def.normalize && def.protocol?.source === httpProtocol.source && !/^https?:\/\//i.test(trimmed)) {
    return URL_BAD_FORMAT;
  }
  try {
    if (typeof URL !== "undefined") {
      const URLStatic = URL;
      if (typeof URLStatic.parse === "function") return URLStatic.parse(trimmed) ?? URL_UNPARSEABLE;
    }
    return new URL(trimmed);
  } catch {
    return URL_UNPARSEABLE;
  }
}
var asciiTabOrNewline = /[\t\n\r]/g;
function stripTabAndNewline(value) {
  return value.replace(asciiTabOrNewline, "");
}
function urlHostnameOk(url, hostname2) {
  hostname2.lastIndex = 0;
  return hostname2.test(url.hostname);
}
function urlProtocolOk(url, protocol) {
  protocol.lastIndex = 0;
  return protocol.test(url.protocol.endsWith(":") ? url.protocol.slice(0, -1) : url.protocol);
}
var $ZodURL = $constructor("$ZodURL", (inst, def) => {
  $ZodStringFormat.init(inst, def);
  inst._zod.check = (payload) => {
    try {
      const trimmed = payload.value.trim();
      const url = validateURL(trimmed, def);
      if (url === URL_BAD_FORMAT) {
        payload.issues.push({ code: "invalid_format", format: "url", note: "Invalid URL format", input: payload.value, inst, continue: !def.abort });
        return;
      }
      if (url === URL_UNPARSEABLE) {
        payload.issues.push({ code: "invalid_format", format: "url", input: payload.value, inst, continue: !def.abort });
        return;
      }
      if (url === true) {
        payload.value = stripTabAndNewline(trimmed);
        return;
      }
      if (def.hostname && !urlHostnameOk(url, def.hostname)) {
        payload.issues.push({ code: "invalid_format", format: "url", note: "Invalid hostname", pattern: def.hostname.source, input: payload.value, inst, continue: !def.abort });
      }
      if (def.protocol && !urlProtocolOk(url, def.protocol)) {
        payload.issues.push({ code: "invalid_format", format: "url", note: "Invalid protocol", pattern: def.protocol.source, input: payload.value, inst, continue: !def.abort });
      }
      payload.value = def.normalize ? url.href : stripTabAndNewline(trimmed);
      return;
    } catch (_) {
      payload.issues.push({ code: "invalid_format", format: "url", input: payload.value, inst, continue: !def.abort });
    }
  };
});
var $ZodEmoji = $constructor("$ZodEmoji", (inst, def) => {
  def.pattern ?? (def.pattern = emoji());
  $ZodStringFormat.init(inst, def);
});
var $ZodNanoID = $constructor("$ZodNanoID", (inst, def) => {
  if (def.length !== void 0 && (!Number.isInteger(def.length) || def.length < 1)) throw new Error(`Invalid nanoid length: ${def.length}`);
  def.pattern ?? (def.pattern = def.length === void 0 ? nanoid : nanoidOfLength(def.length));
  $ZodStringFormat.init(inst, def);
});
var $ZodCUID = $constructor("$ZodCUID", (inst, def) => {
  def.pattern ?? (def.pattern = cuid);
  $ZodStringFormat.init(inst, def);
});
var $ZodCUID2 = $constructor("$ZodCUID2", (inst, def) => {
  def.pattern ?? (def.pattern = cuid2);
  $ZodStringFormat.init(inst, def);
});
var $ZodULID = $constructor("$ZodULID", (inst, def) => {
  def.pattern ?? (def.pattern = ulid);
  $ZodStringFormat.init(inst, def);
});
var $ZodXID = $constructor("$ZodXID", (inst, def) => {
  def.pattern ?? (def.pattern = xid);
  $ZodStringFormat.init(inst, def);
});
var $ZodKSUID = $constructor("$ZodKSUID", (inst, def) => {
  def.pattern ?? (def.pattern = ksuid);
  $ZodStringFormat.init(inst, def);
});
var $ZodISODateTime = $constructor("$ZodISODateTime", (inst, def) => {
  def.pattern ?? (def.pattern = datetime(def));
  $ZodStringFormat.init(inst, def);
});
var $ZodISODate = $constructor("$ZodISODate", (inst, def) => {
  def.pattern ?? (def.pattern = date);
  $ZodStringFormat.init(inst, def);
});
var $ZodISOTime = $constructor("$ZodISOTime", (inst, def) => {
  def.pattern ?? (def.pattern = time(def));
  $ZodStringFormat.init(inst, def);
});
var $ZodISODuration = $constructor("$ZodISODuration", (inst, def) => {
  def.pattern ?? (def.pattern = duration);
  $ZodStringFormat.init(inst, def);
});
var $ZodIPv4 = $constructor("$ZodIPv4", (inst, def) => {
  def.pattern ?? (def.pattern = ipv4);
  $ZodStringFormat.init(inst, def);
});
var ipv6Alphabet = /^[0-9a-fA-F:.]+$/;
function isValidIPv6(value) {
  if (!ipv6Alphabet.test(value)) return false;
  return canParseURL(`http://[${value}]`);
}
var $ZodIPv6 = $constructor("$ZodIPv6", (inst, def) => {
  def.pattern ?? (def.pattern = ipv6);
  $ZodStringFormat.init(inst, def);
  inst._zod.check = (payload) => {
    if (!isValidIPv6(payload.value)) {
      payload.issues.push({ code: "invalid_format", format: "ipv6", input: payload.value, inst, continue: !def.abort });
    }
  };
});
var $ZodCIDRv4 = $constructor("$ZodCIDRv4", (inst, def) => {
  def.pattern ?? (def.pattern = cidrv4);
  $ZodStringFormat.init(inst, def);
});
function isValidCIDRv6(value) {
  const parts = value.split("/");
  if (parts.length !== 2) return false;
  const [address, prefix] = parts;
  if (!prefix) return false;
  const prefixNum = Number(prefix);
  if (`${prefixNum}` !== prefix) return false;
  if (prefixNum < 0 || prefixNum > 128) return false;
  return isValidIPv6(address);
}
var $ZodCIDRv6 = $constructor("$ZodCIDRv6", (inst, def) => {
  def.pattern ?? (def.pattern = cidrv6);
  $ZodStringFormat.init(inst, def);
  inst._zod.check = (payload) => {
    if (!isValidCIDRv6(payload.value)) {
      payload.issues.push({ code: "invalid_format", format: "cidrv6", input: payload.value, inst, continue: !def.abort });
    }
  };
});
function isValidBase64(data) {
  if (data === "") return true;
  if (/\s/.test(data)) return false;
  if (data.length % 4 !== 0) return false;
  try {
    atob(data);
    return true;
  } catch {
    return false;
  }
}
var base64Charset = /^[0-9a-zA-Z+/]*={0,2}$/;
var $ZodBase64 = $constructor("$ZodBase64", (inst, def) => {
  def.pattern ?? (def.pattern = base64Charset);
  $ZodStringFormat.init(inst, def);
  inst._zod.check = (payload) => {
    if (isValidBase64(payload.value)) return;
    payload.issues.push({ code: "invalid_format", format: "base64", input: payload.value, inst, continue: !def.abort });
  };
});
var base64urlCharset = /^[A-Za-z0-9_-]*$/;
function isValidBase64URL(data) {
  if (!base64urlCharset.test(data)) return false;
  const base642 = data.replace(/[-_]/g, (c) => c === "-" ? "+" : "/");
  const padded = base642.padEnd(Math.ceil(base642.length / 4) * 4, "=");
  return isValidBase64(padded);
}
var $ZodBase64URL = $constructor("$ZodBase64URL", (inst, def) => {
  def.pattern ?? (def.pattern = base64urlCharset);
  $ZodStringFormat.init(inst, def);
  inst._zod.check = (payload) => {
    if (isValidBase64URL(payload.value)) return;
    payload.issues.push({ code: "invalid_format", format: "base64url", input: payload.value, inst, continue: !def.abort });
  };
});
var $ZodE164 = $constructor("$ZodE164", (inst, def) => {
  def.pattern ?? (def.pattern = e164);
  $ZodStringFormat.init(inst, def);
});
function isValidJWT(token, algorithm = null) {
  try {
    const tokensParts = token.split(".");
    if (tokensParts.length !== 3) return false;
    const [header] = tokensParts;
    if (!header) return false;
    const parsedHeader = JSON.parse(atob(header));
    if ("typ" in parsedHeader && parsedHeader?.typ !== "JWT") return false;
    if (!parsedHeader.alg) return false;
    if (algorithm && (!("alg" in parsedHeader) || parsedHeader.alg !== algorithm)) return false;
    return true;
  } catch {
    return false;
  }
}
var $ZodJWT = $constructor("$ZodJWT", (inst, def) => {
  $ZodStringFormat.init(inst, def);
  inst._zod.check = (payload) => {
    if (isValidJWT(payload.value, def.alg)) return;
    payload.issues.push({ code: "invalid_format", format: "jwt", input: payload.value, inst, continue: !def.abort });
  };
});
var $ZodNumber = $constructor("$ZodNumber", (inst, def) => {
  $ZodType.init(inst, def);
  inst._zod.pattern = number;
  inst._zod.parse = (payload, _ctx) => {
    if (def.coerce) try {
      payload.value = Number(payload.value);
    } catch (_) {
    }
    const input = payload.value;
    if (typeof input === "number" && !Number.isNaN(input) && Number.isFinite(input)) {
      return payload;
    }
    const received = typeof input === "number" ? Number.isNaN(input) ? "NaN" : !Number.isFinite(input) ? String(input) : void 0 : void 0;
    payload.issues.push({ expected: "number", code: "invalid_type", input, inst, ...received ? { received } : {} });
    return payload;
  };
});
var $ZodNumberFormat = $constructor("$ZodNumberFormat", (inst, def) => {
  $ZodCheckNumberFormat.init(inst, def);
  $ZodNumber.init(inst, def);
});
var $ZodBoolean = $constructor("$ZodBoolean", (inst, def) => {
  $ZodType.init(inst, def);
  inst._zod.pattern = boolean;
  inst._zod.parse = (payload, _ctx) => {
    if (def.coerce) try {
      payload.value = Boolean(payload.value);
    } catch (_) {
    }
    const input = payload.value;
    if (typeof input === "boolean") return payload;
    payload.issues.push({ expected: "boolean", code: "invalid_type", input, inst });
    return payload;
  };
});
var $ZodNull = $constructor("$ZodNull", (inst, def) => {
  $ZodType.init(inst, def);
  inst._zod.pattern = _null;
  inst._zod.values = /* @__PURE__ */ new Set([null]);
  inst._zod.parse = (payload, _ctx) => {
    const input = payload.value;
    if (input === null) return payload;
    payload.issues.push({ expected: "null", code: "invalid_type", input, inst });
    return payload;
  };
});
var $ZodUnknown = $constructor("$ZodUnknown", (inst, def) => {
  $ZodType.init(inst, def);
  inst._zod.parse = (payload) => payload;
});
var $ZodNever = $constructor("$ZodNever", (inst, def) => {
  $ZodType.init(inst, def);
  inst._zod.parse = (payload, _ctx) => {
    payload.issues.push({ expected: "never", code: "invalid_type", input: payload.value, inst });
    return payload;
  };
});
function capSize(inst, size) {
  const caps = sizeCaps(inst._zod.def.checks);
  if (!caps.length) return;
  const cap = Math.min(...caps.map((c) => c[0]));
  const parse2 = inst._zod.parse;
  inst._zod.parse = (payload, ctx) => {
    const n = size(payload.value);
    if (n > cap && !ctx?.skipChecks && ctx?.direction !== "backward") {
      for (const [max, ch] of sizeCaps(inst._zod.def.checks)) {
        if (n > max && ch._zod.def.when(payload)) {
          const start = payload.issues.length;
          ch._zod.check(payload);
          payload.issues[start].continue = false;
          attachSchema(payload.issues, start, inst);
          return payload;
        }
      }
    }
    return parse2(payload, ctx);
  };
}
var arraySize = (input) => Array.isArray(input) ? input.length : -1;
function handleArrayResult(result, final, index) {
  if (result.issues.length) {
    final.issues.push(...prefixIssues(index, result.issues));
  }
  final.value[index] = result.value;
}
var $ZodArray = $constructor("$ZodArray", (inst, def) => {
  $ZodType.init(inst, def);
  const memo2 = globalConfig.memoizer;
  memo2?.attach(inst);
  inst._zod.parse = (payload, ctx) => {
    const input = payload.value;
    if (!Array.isArray(input)) {
      payload.issues.push({ expected: "array", code: "invalid_type", input, inst });
      return payload;
    }
    payload.value = memo2 ? memo2.alloc(inst, payload, Array(input.length), ctx) : Array(input.length);
    const proms = [];
    const abortEarly = ctx?.abortEarly;
    for (let i = 0; i < input.length; i++) {
      const item = input[i];
      const result = def.element._zod.run({ value: item, issues: [] }, ctx);
      if (result instanceof Promise) {
        proms.push(result.then((result2) => handleArrayResult(result2, payload, i)));
      } else {
        handleArrayResult(result, payload, i);
        if (abortEarly && result.issues.length !== 0 && aborted(result)) break;
      }
    }
    if (proms.length) {
      return Promise.all(proms).then(() => payload);
    }
    return payload;
  };
  capSize(inst, arraySize);
});
function handlePropertyResult(result, final, key, input, optin, optout) {
  const isPresent = key in input;
  const isOptionalOut = optout === "optional";
  if (!isPresent && isOptionalOut && optin === "optional") {
    return;
  }
  if (result.issues.length) {
    if (optin !== void 0 && isOptionalOut && !isPresent) {
      return;
    }
    final.issues.push(...prefixIssues(key, result.issues));
  }
  if (!isPresent && optin === void 0) {
    if (!result.issues.length) {
      final.issues.push({ code: "invalid_type", expected: "nonoptional", input: void 0, path: [key] });
    }
    return;
  }
  if (result.value === void 0) {
    if (isPresent || optin === "defaulted" && !isOptionalOut) {
      final.value[key] = void 0;
    }
  } else {
    final.value[key] = result.value;
  }
}
var NO_SYMBOL_KEYS = [];
function normalizeDef(def) {
  const keys = Object.keys(def.shape);
  const ownSymbols = Object.getOwnPropertySymbols(def.shape);
  const symbolKeys = ownSymbols.length ? ownSymbols : NO_SYMBOL_KEYS;
  const allKeys = symbolKeys.length ? [...keys, ...symbolKeys] : keys;
  for (const k of allKeys) {
    if (!def.shape?.[k]?._zod?.traits?.has("$ZodType")) {
      throw new Error(`Invalid element at key "${String(k)}": expected a Zod schema`);
    }
  }
  const okeys = optionalKeys(def.shape);
  return { ...def, allKeys, symbolKeys, keySet: new Set(keys), numKeys: keys.length, optionalKeys: new Set(okeys) };
}
function handleCatchall(proms, input, payload, ctx, def, inst, abortEarly) {
  const unrecognized = [];
  const keySet = def.keySet;
  const _catchall = def.catchall._zod;
  const t = _catchall.def.type;
  const optin = _catchall.optin;
  const optout = _catchall.optout;
  let seen = 0;
  for (const key in input) {
    if (abortEarly && payload.issues.length !== seen) {
      if (aborted(payload, seen)) break;
      seen = payload.issues.length;
    }
    if (keySet.has(key)) continue;
    if (key === "__proto__") {
      if (t === "never") unrecognized.push(key);
      continue;
    }
    if (t === "never") {
      unrecognized.push(key);
      continue;
    }
    const r = _catchall.run({ value: input[key], issues: [] }, ctx);
    if (r instanceof Promise) {
      proms.push(r.then((r2) => handlePropertyResult(r2, payload, key, input, optin, optout)));
    } else {
      handlePropertyResult(r, payload, key, input, optin, optout);
    }
  }
  if (unrecognized.length) {
    payload.issues.push({ code: "unrecognized_keys", keys: unrecognized, input, inst, continue: true });
  }
  if (!proms.length) return payload;
  return Promise.all(proms).then(() => {
    return payload;
  });
}
var $ZodObject = $constructor("$ZodObject", (inst, def) => {
  $ZodType.init(inst, def);
  const desc = Object.getOwnPropertyDescriptor(def, "shape");
  const sh = desc?.get ? desc.get.raw : def.shape ?? {};
  if (sh) {
    const get = () => {
      const newSh = { ...sh };
      Object.defineProperty(def, "shape", { value: newSh });
      get.raw = newSh;
      return newSh;
    };
    get.raw = sh;
    Object.defineProperty(def, "shape", { get });
  }
  const _normalized = cached(() => normalizeDef(def));
  defineLazyInternal(inst, "propValues", (zod) => {
    const shape = zod.def.shape;
    const propValues = {};
    for (const key in shape) {
      const field = shape[key]._zod;
      if (field.values) {
        if (!Object.prototype.hasOwnProperty.call(propValues, key)) {
          assignProp(propValues, key, /* @__PURE__ */ new Set());
        }
        for (const v of field.values) propValues[key].add(v);
        if (field.optin !== void 0) propValues[key].add(void 0);
      }
    }
    return propValues;
  });
  const isObject2 = isObject;
  const catchall = def.catchall;
  let value;
  const memo2 = globalConfig.memoizer;
  memo2?.attach(inst);
  inst._zod.parse = (payload, ctx) => {
    value ?? (value = _normalized.value);
    const input = payload.value;
    if (!isObject2(input)) {
      payload.issues.push({ expected: "object", code: "invalid_type", input, inst });
      return payload;
    }
    payload.value = memo2 ? memo2.alloc(inst, payload, {}, ctx) : {};
    const proms = [];
    const shape = value.shape;
    const abortEarly = ctx?.abortEarly;
    let seen = payload.issues.length;
    for (const key of value.allKeys) {
      if (abortEarly && payload.issues.length !== seen) {
        if (aborted(payload, seen)) break;
        seen = payload.issues.length;
      }
      if (key === "__proto__") continue;
      const el = shape[key];
      const optin = el._zod.optin;
      const optout = el._zod.optout;
      const r = el._zod.run({ value: input[key], issues: [] }, ctx);
      if (r instanceof Promise) {
        proms.push(r.then((r2) => handlePropertyResult(r2, payload, key, input, optin, optout)));
      } else {
        handlePropertyResult(r, payload, key, input, optin, optout);
      }
    }
    if (!catchall) {
      return proms.length ? Promise.all(proms).then(() => payload) : payload;
    }
    return handleCatchall(proms, input, payload, ctx, _normalized.value, inst, abortEarly === true);
  };
});
var $ZodObjectJIT = $constructor("$ZodObjectJIT", (inst, def) => {
  $ZodObject.init(inst, def);
  const superParse = inst._zod.parse;
  const _normalized = cached(() => normalizeDef(def));
  const memo2 = globalConfig.memoizer;
  const generateFastpass = (shape) => {
    const normalized = _normalized.value;
    const syms = normalized.symbolKeys;
    const doc = new Doc(["payload", "ctx"], { shape, inst, memo: memo2, syms });
    const parseStr = (k) => `shape[${k}]._zod.run({ value: input[${k}], issues: [] }, ctx)`;
    const prefixStr = (id, k) => `
          let ${id}_ab = false;
          for (let i = 0; i < ${id}.issues.length; i++) {
            const iss = ${id}.issues[i];
            iss.path = iss.path ? [${k}, ...iss.path] : [${k}];
            payload.issues.push(iss);
            if (iss.continue !== true) ${id}_ab = true;
          }
          if (${id}_ab && ctx && ctx.abortEarly) {
            payload.value = newResult;
            return payload;
          }`;
    doc.write(`const input = payload.value;`);
    const ids = /* @__PURE__ */ Object.create(null);
    let counter = 0;
    for (const key of normalized.allKeys) {
      ids[key] = `key_${counter++}`;
    }
    doc.write(memo2 ? `const newResult = memo.alloc(inst, payload, {}, ctx);` : `const newResult = {};`);
    for (const key of normalized.allKeys) {
      if (key === "__proto__") continue;
      const id = ids[key];
      const k = typeof key === "symbol" ? `syms[${syms.indexOf(key)}]` : esc(key);
      const isPresent = `${k} in input`;
      const schema = shape[key];
      const optin = schema?._zod?.optin;
      const isOptionalIn = optin !== void 0;
      const isOptionalOut = schema?._zod?.optout === "optional";
      doc.write(`const ${id} = ${parseStr(k)};`);
      if (isOptionalIn && isOptionalOut) {
        const assign = optin === "optional" ? `${id}_present` : `${id}.value !== undefined || ${id}_present`;
        doc.write(`
        const ${id}_present = ${isPresent};
        if (!${id}.issues.length || ${id}_present) {
          if (${id}.issues.length) {${prefixStr(id, k)}
          }

          if (${assign}) {
            newResult[${k}] = ${id}.value;
          }
        }

      `);
      } else if (!isOptionalIn) {
        doc.write(`
        const ${id}_present = ${isPresent};
        if (${id}.issues.length) {${prefixStr(id, k)}
        }
        if (!${id}_present && !${id}.issues.length) {
          payload.issues.push({
            code: "invalid_type",
            expected: "nonoptional",
            input: undefined,
            path: [${k}]
          });
          if (ctx && ctx.abortEarly) {
            payload.value = newResult;
            return payload;
          }
        }

        if (${id}_present) {
          newResult[${k}] = ${id}.value;
        }

      `);
      } else {
        doc.write(`
        if (${id}.issues.length) {${prefixStr(id, k)}
        }
      `);
        if (optin === "defaulted") {
          doc.write(`newResult[${k}] = ${id}.value;`);
        } else {
          doc.write(`
        if (${id}.value !== undefined || ${isPresent}) {
          newResult[${k}] = ${id}.value;
        }
      `);
        }
      }
    }
    doc.write(`payload.value = newResult;`);
    doc.write(`return payload;`);
    return doc.compile();
  };
  let fastpass;
  const isObject2 = isObject;
  const jit = !globalConfig.jitless;
  const allowsEval2 = allowsEval;
  const fastEnabled = jit && allowsEval2.value;
  const catchall = def.catchall;
  let value;
  inst._zod.parse = (payload, ctx) => {
    value ?? (value = _normalized.value);
    const input = payload.value;
    if (!isObject2(input)) {
      payload.issues.push({ expected: "object", code: "invalid_type", input, inst });
      return payload;
    }
    if (jit && fastEnabled && ctx?.async === false && ctx.jitless !== true) {
      if (!fastpass) fastpass = generateFastpass(def.shape);
      payload = fastpass(payload, ctx);
      if (!catchall) return payload;
      return handleCatchall([], input, payload, ctx, value, inst, ctx?.abortEarly === true);
    }
    return superParse(payload, ctx);
  };
});
function handleUnionResults(results, final, inst, ctx) {
  for (const result of results) {
    if (result.issues.length === 0) {
      final.value = result.value;
      return final;
    }
  }
  const nonaborted = results.filter((r) => !aborted(r));
  if (nonaborted.length === 1) {
    final.value = nonaborted[0].value;
    return nonaborted[0];
  }
  final.issues.push({ code: "invalid_union", input: final.value, inst, errors: results.map((result) => result.issues.map((iss) => finalizeIssue(iss, ctx, config()))) });
  return final;
}
var $ZodUnion = $constructor("$ZodUnion", (inst, def) => {
  $ZodType.init(inst, def);
  defineLazyInternal(inst, "optin", (zod) => zod.def.options.some((o) => o._zod.optin === "defaulted") ? "defaulted" : zod.def.options.some((o) => o._zod.optin !== void 0) ? "optional" : void 0);
  defineLazyInternal(inst, "optout", (zod) => zod.def.options.some((o) => o._zod.optout === "optional") ? "optional" : void 0);
  defineLazyInternal(inst, "values", (zod) => {
    if (zod.def.options.every((o) => o._zod.values)) {
      return new Set(zod.def.options.flatMap((option) => Array.from(option._zod.values)));
    }
    return void 0;
  });
  defineLazyInternal(inst, "pattern", (zod) => {
    if (zod.def.options.every((o) => o._zod.pattern)) {
      const patterns = zod.def.options.map((o) => o._zod.pattern);
      return new RegExp(`^(${patterns.map((p) => cleanRegex(p.source)).join("|")})$`);
    }
    return void 0;
  });
  const first = def.options.length === 1 ? def.options[0]._zod.run : null;
  inst._zod.parse = (payload, ctx) => {
    if (first) {
      return first(payload, ctx);
    }
    let async = false;
    const results = [];
    for (const option of def.options) {
      const result = option._zod.run({ value: payload.value, issues: [] }, ctx);
      if (result instanceof Promise) {
        results.push(result);
        async = true;
      } else {
        if (result.issues.length === 0) return result;
        results.push(result);
      }
    }
    if (!async) return handleUnionResults(results, payload, inst, ctx);
    return Promise.all(results).then((results2) => {
      return handleUnionResults(results2, payload, inst, ctx);
    });
  };
});
function discriminatorMap(def) {
  const map = /* @__PURE__ */ new Map();
  for (const option of def.options) {
    const values = option._zod.propValues?.[def.discriminator];
    if (!values || values.size === 0) throw new Error(`Invalid discriminated union option at index "${def.options.indexOf(option)}"`);
    for (const value of values) {
      if (map.has(value)) {
        if (value !== void 0) throw new Error(`Duplicate discriminator value "${String(value)}"`);
        map.set(value, null);
      } else {
        map.set(value, option);
      }
    }
  }
  return map;
}
var $ZodDiscriminatedUnion = $constructor("$ZodDiscriminatedUnion", (inst, def) => {
  def.inclusive = false;
  $ZodUnion.init(inst, def);
  const _super = inst._zod.parse;
  defineLazyInternal(inst, "propValues", (zod) => {
    const propValues = {};
    let undefinedCount = 0;
    for (const option of zod.def.options) {
      const pv = option._zod.propValues;
      if (!pv || Object.keys(pv).length === 0) throw new Error(`Invalid discriminated union option at index "${zod.def.options.indexOf(option)}"`);
      if (pv[zod.def.discriminator]?.has(void 0)) undefinedCount++;
      for (const [k, v] of Object.entries(pv)) {
        if (!Object.prototype.hasOwnProperty.call(propValues, k)) {
          assignProp(propValues, k, /* @__PURE__ */ new Set());
        }
        for (const val of v) {
          propValues[k].add(val);
        }
      }
    }
    if (!zod.def.unionFallback && undefinedCount > 1) propValues[zod.def.discriminator]?.delete(void 0);
    return propValues;
  });
  def.options.forEach((option, i) => {
    const propShape = rawShape(option._zod.def);
    if (propShape && !Object.prototype.hasOwnProperty.call(propShape, def.discriminator)) {
      throw new Error(`Invalid discriminated union option at index "${i}"`);
    }
  });
  const disc = cached(() => discriminatorMap(def));
  inst._zod.parse = (payload, ctx) => {
    const input = payload.value;
    if (!isObject(input)) {
      payload.issues.push({ code: "invalid_type", expected: "object", input, inst });
      return payload;
    }
    const value = input?.[def.discriminator];
    const opt = disc.value.get(value);
    if (opt && (value !== void 0 || ctx.direction !== "backward")) {
      return opt._zod.run(payload, ctx);
    }
    if (def.unionFallback || ctx.direction === "backward") {
      return _super(payload, ctx);
    }
    payload.issues.push({ code: "invalid_union", errors: [], note: "No matching discriminator", discriminator: def.discriminator, options: Array.from(disc.value.keys()).filter((value2) => disc.value.get(value2) !== null), input, path: [def.discriminator], inst });
    return payload;
  };
});
var $ZodIntersection = $constructor("$ZodIntersection", (inst, def) => {
  $ZodType.init(inst, def);
  inst._zod.parse = (payload, ctx) => {
    const input = payload.value;
    const left = def.left._zod.run({ value: input, issues: [] }, ctx);
    const right = def.right._zod.run({ value: input, issues: [] }, ctx);
    const async = left instanceof Promise || right instanceof Promise;
    if (async) {
      return Promise.all([left, right]).then(([left2, right2]) => {
        return handleIntersectionResults(payload, left2, right2);
      });
    }
    return handleIntersectionResults(payload, left, right);
  };
});
function mergeValues(a, b) {
  if (a === b) {
    return { valid: true, data: a };
  }
  if (a instanceof Date && b instanceof Date && +a === +b) {
    return { valid: true, data: a };
  }
  if (isPlainObject(a) && isPlainObject(b)) {
    const bKeys = Object.keys(b);
    const sharedKeys = Object.keys(a).filter((key) => bKeys.indexOf(key) !== -1);
    const newObj = { ...a, ...b };
    if (Object.prototype.hasOwnProperty.call(newObj, "__proto__")) delete newObj.__proto__;
    for (const key of sharedKeys) {
      if (key === "__proto__") continue;
      const sharedValue = mergeValues(a[key], b[key]);
      if (!sharedValue.valid) {
        return { valid: false, mergeErrorPath: [key, ...sharedValue.mergeErrorPath] };
      }
      newObj[key] = sharedValue.data;
    }
    return { valid: true, data: newObj };
  }
  if (Array.isArray(a) && Array.isArray(b)) {
    if (a.length !== b.length) {
      return { valid: false, mergeErrorPath: [] };
    }
    const newArray = [];
    for (let index = 0; index < a.length; index++) {
      const itemA = a[index];
      const itemB = b[index];
      const sharedValue = mergeValues(itemA, itemB);
      if (!sharedValue.valid) {
        return { valid: false, mergeErrorPath: [index, ...sharedValue.mergeErrorPath] };
      }
      newArray.push(sharedValue.data);
    }
    return { valid: true, data: newArray };
  }
  return { valid: false, mergeErrorPath: [] };
}
function handleIntersectionResults(result, left, right) {
  const unrecKeys = /* @__PURE__ */ new Map();
  let unrecIssue;
  const keyIssues = /* @__PURE__ */ new Map();
  const collect = (iss, side) => {
    let keys;
    if (iss.code === "unrecognized_keys" && !iss.path?.length) {
      unrecIssue ?? (unrecIssue = iss);
      keys = iss.keys;
    } else if (iss.code === "invalid_key" && iss.origin === "record" && iss.path?.length === 1) {
      const k = String(iss.path[0]);
      if (!keyIssues.has(k)) keyIssues.set(k, iss);
      keys = [k];
    } else {
      return false;
    }
    for (const k of keys) {
      if (!unrecKeys.has(k)) unrecKeys.set(k, {});
      unrecKeys.get(k)[side] = true;
    }
    return true;
  };
  for (const iss of left.issues) {
    if (!collect(iss, "l")) result.issues.push(iss);
  }
  for (const iss of right.issues) {
    if (!collect(iss, "r")) result.issues.push(iss);
  }
  const bothKeys = [...unrecKeys].filter(([, f]) => f.l && f.r).map(([k]) => k);
  if (bothKeys.length) {
    const aggregated = unrecIssue ? bothKeys.filter((k) => unrecIssue.keys.includes(k)) : [];
    if (aggregated.length) result.issues.push({ ...unrecIssue, keys: aggregated });
    for (const k of bothKeys) {
      if (!aggregated.includes(k) && keyIssues.has(k)) result.issues.push(keyIssues.get(k));
    }
  }
  const merged = mergeValues(left.value, right.value);
  if (!merged.valid) {
    if (aborted(result)) return result;
    throw new Error(`Unmergable intersection. Error path: ${JSON.stringify(merged.mergeErrorPath)}`);
  }
  result.value = merged.data;
  return result;
}
var $ZodRecord = $constructor("$ZodRecord", (inst, def) => {
  $ZodType.init(inst, def);
  const memo2 = globalConfig.memoizer;
  memo2?.attach(inst);
  inst._zod.parse = (payload, ctx) => {
    const input = payload.value;
    if (!isPlainObject(input)) {
      payload.issues.push({ expected: "record", code: "invalid_type", input, inst });
      return payload;
    }
    const proms = [];
    const values = def.keyType._zod.values;
    if (values && !def.partial) {
      payload.value = memo2 ? memo2.alloc(inst, payload, {}, ctx) : {};
      const recordKeys = /* @__PURE__ */ new Set();
      for (const key of values) {
        if (typeof key === "string" || typeof key === "number" || typeof key === "symbol") {
          recordKeys.add(typeof key === "number" ? key.toString() : key);
          if (key === "__proto__") continue;
          const keyResult = def.keyType._zod.run({ value: key, issues: [] }, ctx);
          if (keyResult instanceof Promise) {
            throw new Error("Async schemas not supported in object keys currently");
          }
          if (keyResult.issues.length) {
            payload.issues.push({ code: "invalid_key", origin: "record", issues: keyResult.issues.map((iss) => finalizeIssue(iss, ctx, config())), input: key, path: [key], inst });
            continue;
          }
          const outKey = keyResult.value;
          if (outKey === "__proto__") continue;
          const result = def.valueType._zod.run({ value: input[key], issues: [] }, ctx);
          if (result instanceof Promise) {
            proms.push(result.then((result2) => {
              if (result2.issues.length) {
                payload.issues.push(...prefixIssues(key, result2.issues));
              }
              payload.value[outKey] = result2.value;
            }));
          } else {
            if (result.issues.length) {
              payload.issues.push(...prefixIssues(key, result.issues));
            }
            payload.value[outKey] = result.value;
          }
        }
      }
      let unrecognized;
      for (const key in input) {
        if (!recordKeys.has(key)) {
          if (def.mode === "loose") {
            if (key === "__proto__") continue;
            payload.value[key] = input[key];
          } else {
            unrecognized = unrecognized ?? [];
            unrecognized.push(key);
          }
        }
      }
      if (unrecognized && unrecognized.length > 0) {
        payload.issues.push({ code: "unrecognized_keys", input, inst, keys: unrecognized, continue: true });
      }
    } else {
      payload.value = memo2 ? memo2.alloc(inst, payload, {}, ctx) : {};
      let unrecognized;
      for (const key of Reflect.ownKeys(input)) {
        if (key === "__proto__") continue;
        if (!Object.prototype.propertyIsEnumerable.call(input, key)) continue;
        let keyResult = def.keyType._zod.run({ value: key, issues: [] }, ctx);
        if (keyResult instanceof Promise) {
          throw new Error("Async schemas not supported in object keys currently");
        }
        const checkNumericKey = typeof key === "string" && number.test(key) && keyResult.issues.length;
        if (checkNumericKey) {
          const retryResult = def.keyType._zod.run({ value: Number(key), issues: [] }, ctx);
          if (retryResult instanceof Promise) {
            throw new Error("Async schemas not supported in object keys currently");
          }
          if (retryResult.issues.length === 0) {
            keyResult = retryResult;
          }
        }
        if (keyResult.issues.length) {
          if (def.mode === "loose") {
            payload.value[key] = input[key];
          } else if (values) {
            unrecognized = unrecognized ?? [];
            unrecognized.push(key);
          } else {
            payload.issues.push({ code: "invalid_key", origin: "record", issues: keyResult.issues.map((iss) => finalizeIssue(iss, ctx, config())), input: key, path: [key], inst });
          }
          continue;
        }
        const outKey = keyResult.value;
        if (outKey === "__proto__") continue;
        const result = def.valueType._zod.run({ value: input[key], issues: [] }, ctx);
        if (result instanceof Promise) {
          proms.push(result.then((result2) => {
            if (result2.issues.length) {
              payload.issues.push(...prefixIssues(key, result2.issues));
            }
            payload.value[outKey] = result2.value;
          }));
        } else {
          if (result.issues.length) {
            payload.issues.push(...prefixIssues(key, result.issues));
          }
          payload.value[outKey] = result.value;
        }
      }
      if (unrecognized && unrecognized.length > 0) {
        payload.issues.push({ code: "unrecognized_keys", input, inst, keys: unrecognized, continue: true });
      }
    }
    if (proms.length) {
      return Promise.all(proms).then(() => payload);
    }
    return payload;
  };
});
var $ZodEnum = $constructor("$ZodEnum", (inst, def) => {
  $ZodType.init(inst, def);
  const values = getEnumValues(def.entries);
  const valuesSet = new Set(values);
  inst._zod.values = valuesSet;
  defineLazyInternal(inst, "pattern", (zod) => {
    const patternValues = getEnumValues(zod.def.entries).filter((k) => propertyKeyTypes.has(typeof k));
    return new RegExp(patternValues.length ? `^(${patternValues.map((o) => escapeRegex(o.toString())).join("|")})$` : "^[^\\s\\S]$");
  });
  inst._zod.parse = (payload, _ctx) => {
    const input = payload.value;
    if (valuesSet.has(input)) {
      return payload;
    }
    payload.issues.push({ code: "invalid_value", values, input, inst });
    return payload;
  };
});
var $ZodLiteral = $constructor("$ZodLiteral", (inst, def) => {
  $ZodType.init(inst, def);
  const values = new Set(def.values);
  inst._zod.values = values;
  defineLazyInternal(inst, "pattern", (zod) => {
    const vals = zod.def.values;
    return new RegExp(vals.length ? `^(${vals.map((o) => typeof o === "string" ? escapeRegex(o) : o ? escapeRegex(o.toString()) : String(o)).join("|")})$` : "^[^\\s\\S]$");
  });
  inst._zod.parse = (payload, _ctx) => {
    const input = payload.value;
    if (values.has(input)) {
      return payload;
    }
    payload.issues.push({ code: "invalid_value", values: def.values, input, inst });
    return payload;
  };
});
var $ZodTransform = $constructor("$ZodTransform", (inst, def) => {
  $ZodType.init(inst, def);
  inst._zod.optin = "optional";
  globalConfig.memoizer?.guard(inst);
  inst._zod.parse = (payload, ctx) => {
    if (ctx.direction === "backward") {
      throw new $ZodEncodeError(inst.constructor.name);
    }
    const _out = def.transform(payload.value, payload);
    if (ctx.async) {
      const output = _out instanceof Promise ? _out : Promise.resolve(_out);
      return output.then((output2) => {
        payload.value = output2;
        return payload;
      });
    }
    if (_out instanceof Promise) {
      throw new $ZodAsyncError();
    }
    payload.value = _out;
    return payload;
  };
});
function handleOptionalResult(payload, result) {
  payload.value = result.issues.length ? void 0 : result.value;
  return payload;
}
var $ZodOptional = $constructor("$ZodOptional", (inst, def) => {
  $ZodType.init(inst, def);
  defineLazyInternal(inst, "optin", (zod) => zod.def.innerType._zod.optin === "defaulted" ? "defaulted" : "optional");
  inst._zod.optout = "optional";
  defineLazyInternal(inst, "values", (zod) => {
    const values = zod.def.innerType._zod.values;
    return values ? /* @__PURE__ */ new Set([...values, void 0]) : void 0;
  });
  defineLazyInternal(inst, "pattern", (zod) => {
    const pattern = zod.def.innerType._zod.pattern;
    return pattern ? new RegExp(`^(${cleanRegex(pattern.source)})?$`) : void 0;
  });
  inst._zod.parse = (payload, ctx) => {
    if (payload.value === void 0) {
      if (def.innerType._zod.optin !== "defaulted") return payload;
      const result = def.innerType._zod.run({ value: payload.value, issues: [] }, ctx);
      if (result instanceof Promise) return result.then((result2) => handleOptionalResult(payload, result2));
      return handleOptionalResult(payload, result);
    }
    return def.innerType._zod.run(payload, ctx);
  };
});
var $ZodExactOptional = $constructor("$ZodExactOptional", (inst, def) => {
  $ZodOptional.init(inst, def);
  defineLazyInternal(inst, "values", (zod) => zod.def.innerType._zod.values);
  defineLazyInternal(inst, "pattern", (zod) => zod.def.innerType._zod.pattern);
  inst._zod.parse = (payload, ctx) => {
    return def.innerType._zod.run(payload, ctx);
  };
});
var $ZodNullable = $constructor("$ZodNullable", (inst, def) => {
  $ZodType.init(inst, def);
  defineLazyInternal(inst, "optin", (zod) => zod.def.innerType._zod.optin);
  defineLazyInternal(inst, "optout", (zod) => zod.def.innerType._zod.optout);
  defineLazyInternal(inst, "pattern", (zod) => {
    const pattern = zod.def.innerType._zod.pattern;
    return pattern ? new RegExp(`^(${cleanRegex(pattern.source)}|null)$`) : void 0;
  });
  defineLazyInternal(inst, "values", (zod) => {
    return zod.def.innerType._zod.values ? /* @__PURE__ */ new Set([...zod.def.innerType._zod.values, null]) : void 0;
  });
  inst._zod.parse = (payload, ctx) => {
    if (payload.value === null) return payload;
    return def.innerType._zod.run(payload, ctx);
  };
});
var $ZodDefault = $constructor("$ZodDefault", (inst, def) => {
  $ZodType.init(inst, def);
  inst._zod.optin = "defaulted";
  defineLazyInternal(inst, "values", (zod) => zod.def.innerType._zod.values);
  inst._zod.parse = (payload, ctx) => {
    if (ctx.direction === "backward") {
      return def.innerType._zod.run(payload, ctx);
    }
    if (payload.value === void 0) {
      payload.value = def.defaultValue;
      return payload;
    }
    const result = def.innerType._zod.run(payload, ctx);
    if (result instanceof Promise) {
      return result.then((result2) => handleDefaultResult(result2, def));
    }
    return handleDefaultResult(result, def);
  };
});
function handleDefaultResult(payload, def) {
  if (payload.value === void 0) {
    payload.value = def.defaultValue;
  }
  return payload;
}
var $ZodPrefault = $constructor("$ZodPrefault", (inst, def) => {
  $ZodType.init(inst, def);
  inst._zod.optin = "defaulted";
  defineLazyInternal(inst, "values", (zod) => zod.def.innerType._zod.values);
  inst._zod.parse = (payload, ctx) => {
    if (ctx.direction === "backward") {
      return def.innerType._zod.run(payload, ctx);
    }
    if (payload.value === void 0) {
      payload.value = def.defaultValue;
    }
    return def.innerType._zod.run(payload, ctx);
  };
});
var $ZodNonOptional = $constructor("$ZodNonOptional", (inst, def) => {
  $ZodType.init(inst, def);
  defineLazyInternal(inst, "values", (zod) => {
    const v = zod.def.innerType._zod.values;
    return v ? new Set([...v].filter((x) => x !== void 0)) : void 0;
  });
  inst._zod.parse = (payload, ctx) => {
    const result = def.innerType._zod.run(payload, ctx);
    if (result instanceof Promise) {
      return result.then((result2) => handleNonOptionalResult(result2, inst));
    }
    return handleNonOptionalResult(result, inst);
  };
});
function handleNonOptionalResult(payload, inst) {
  if (!payload.issues.length && payload.value === void 0) {
    payload.issues.push({ code: "invalid_type", expected: "nonoptional", input: payload.value, inst });
  }
  return payload;
}
function handleCatchResult(payload, result, def, ctx) {
  if (!result.issues.length) {
    payload.value = result.value;
    if (result.memo) payload.memo = true;
    return payload;
  }
  payload.value = def.catchValue({ ...result, value: payload.value, error: { issues: result.issues.map((iss) => finalizeIssue(iss, ctx, config())) }, input: payload.value });
  return payload;
}
var $ZodCatch = $constructor("$ZodCatch", (inst, def) => {
  $ZodType.init(inst, def);
  defineLazyInternal(inst, "optin", (zod) => zod.def.innerType._zod.optin === "defaulted" ? "defaulted" : "optional");
  defineLazyInternal(inst, "optout", (zod) => zod.def.innerType._zod.optout);
  defineLazyInternal(inst, "values", (zod) => zod.def.innerType._zod.values);
  inst._zod.parse = (payload, ctx) => {
    if (ctx.direction === "backward") {
      return def.innerType._zod.run(payload, ctx);
    }
    const result = def.innerType._zod.run({ value: payload.value, issues: [] }, ctx);
    if (result instanceof Promise) {
      return result.then((result2) => handleCatchResult(payload, result2, def, ctx));
    }
    return handleCatchResult(payload, result, def, ctx);
  };
});
var $ZodPipe = $constructor("$ZodPipe", (inst, def) => {
  $ZodType.init(inst, def);
  defineLazyInternal(inst, "values", (zod) => zod.def.in._zod.values);
  defineLazyInternal(inst, "optin", (zod) => zod.def.in._zod.optin);
  defineLazyInternal(inst, "optout", (zod) => zod.def.out._zod.optout);
  defineLazyInternal(inst, "propValues", (zod) => zod.def.in._zod.propValues);
  inst._zod.parse = (payload, ctx) => {
    if (ctx.direction === "backward") {
      const right = def.out._zod.run(payload, ctx);
      if (right instanceof Promise) {
        return right.then((right2) => handlePipeResult(right2, def.in, ctx));
      }
      return handlePipeResult(right, def.in, ctx);
    }
    const left = def.in._zod.run(payload, ctx);
    if (left instanceof Promise) {
      return left.then((left2) => handlePipeResult(left2, def.out, ctx));
    }
    return handlePipeResult(left, def.out, ctx);
  };
});
function handlePipeResult(left, next, ctx) {
  if (left.issues.some((iss) => iss.code !== "unrecognized_keys")) {
    left.aborted = true;
    return left;
  }
  return next._zod.run({ value: left.value, issues: left.issues }, ctx);
}
var $ZodPreprocess = $constructor("$ZodPreprocess", (inst, def) => {
  $ZodPipe.init(inst, def);
});
var $ZodReadonly = $constructor("$ZodReadonly", (inst, def) => {
  $ZodType.init(inst, def);
  defineLazyInternal(inst, "propValues", (zod) => zod.def.innerType._zod.propValues);
  defineLazyInternal(inst, "values", (zod) => zod.def.innerType._zod.values);
  defineLazyInternal(inst, "optin", (zod) => zod.def.innerType?._zod?.optin);
  defineLazyInternal(inst, "optout", (zod) => zod.def.innerType?._zod?.optout);
  inst._zod.parse = (payload, ctx) => {
    if (ctx.direction === "backward") {
      return def.innerType._zod.run(payload, ctx);
    }
    const result = def.innerType._zod.run(payload, ctx);
    if (result instanceof Promise) {
      return result.then(handleReadonlyResult);
    }
    return handleReadonlyResult(result);
  };
});
function handleReadonlyResult(payload) {
  if (!payload.memo) payload.value = Object.freeze(payload.value);
  return payload;
}
var $ZodCustom = $constructor("$ZodCustom", (inst, def) => {
  $ZodCheck.init(inst, def);
  $ZodType.init(inst, def);
  inst._zod.parse = (payload, _) => {
    return payload;
  };
  inst._zod.check = (payload) => {
    const input = payload.value;
    const r = def.fn(input);
    if (r instanceof Promise) {
      return r.then((r2) => handleRefineResult(r2, payload, input, inst));
    }
    handleRefineResult(r, payload, input, inst);
    return;
  };
});
function handleRefineResult(result, payload, input, inst) {
  if (!result) {
    const _iss = { code: "custom", input, inst, path: [...inst._zod.def.path ?? []], continue: !inst._zod.def.abort };
    if (inst._zod.def.params) _iss.params = inst._zod.def.params;
    payload.issues.push(issue(_iss));
  }
}
var $ZodCyclicError = class extends Error {
  constructor() {
    super(`Cannot parse a reference cycle that closes through a transform`);
    this.name = "ZodCyclicError";
  }
};
var STATE = "~memo";
var NO_ISSUES = [];
function isRef(value) {
  return value !== null && typeof value === "object";
}
function cloneIssues(issues) {
  return issues.map((iss) => iss.path ? { ...iss, path: iss.path.slice() } : { ...iss });
}
var recursive = /* @__PURE__ */ new WeakMap();
var NONE = 0;
var ASSUMED = 1;
var PROVEN = 2;
function isRecursive(inst, stack, resolve2) {
  const cached2 = recursive.get(inst);
  if (cached2 !== void 0) return cached2 ? PROVEN : NONE;
  if (stack.has(inst)) return PROVEN;
  stack.add(inst);
  let result = NONE;
  const check = (child) => {
    if (result !== PROVEN && child?._zod) {
      const answer = isRecursive(child, stack, resolve2);
      if (answer > result) result = answer;
    }
  };
  const shape = (sh, spread) => {
    let answer = NONE;
    for (const key of Reflect.ownKeys(sh)) {
      const desc = Object.getOwnPropertyDescriptor(sh, key);
      if (spread && !desc.enumerable) continue;
      const child = desc.get ? ASSUMED : desc.value?._zod ? isRecursive(desc.value, stack, resolve2) : NONE;
      if (child > answer) answer = child;
    }
    return answer;
  };
  const merge2 = (answer) => {
    if (answer > result) result = answer;
  };
  const def = inst._zod.def;
  const kind = def.type;
  switch (kind) {
    case "object": {
      const raw = rawShape(def);
      merge2(raw ? shape(raw, true) : ASSUMED);
      check(def.catchall);
      break;
    }
    case "array":
      check(def.element);
      break;
    case "tuple":
      for (const el of def.items) check(el);
      check(def.rest);
      break;
    case "record":
    case "map":
      check(def.keyType);
      check(def.valueType);
      break;
    case "set":
      check(def.valueType);
      break;
    case "union":
      for (const el of def.options) check(el);
      break;
    case "intersection":
      check(def.left);
      check(def.right);
      break;
    case "optional":
    case "nullable":
    case "default":
    case "prefault":
    case "catch":
    case "readonly":
    case "nonoptional":
    case "promise":
    case "success":
      check(def.innerType);
      break;
    case "pipe":
      check(def.in);
      check(def.out);
      break;
    case "function":
      check(def.input);
      check(def.output);
      break;
    case "lazy": {
      const inner = def._cachedInner ?? (resolve2 ? inst._zod.innerType : void 0);
      merge2(inner ? isRecursive(inner, stack, false) : ASSUMED);
      break;
    }
    case "template_literal":
    case "string":
    case "number":
    case "int":
    case "boolean":
    case "bigint":
    case "symbol":
    case "undefined":
    case "null":
    case "void":
    case "never":
    case "any":
    case "unknown":
    case "date":
    case "nan":
    case "enum":
    case "literal":
    case "file":
    case "transform":
    case "custom":
      break;
    default: {
      kind;
      for (const key in def) {
        const desc = Object.getOwnPropertyDescriptor(def, key);
        if (!desc || desc.get) continue;
        const value = desc.value;
        if (!value || typeof value !== "object") continue;
        if (value._zod) check(value);
        else if (Array.isArray(value)) for (const el of value) check(el);
      }
    }
  }
  stack.delete(inst);
  return settle(inst, result);
}
function settle(inst, answer) {
  if (answer !== ASSUMED) recursive.set(inst, answer === PROVEN);
  return answer;
}
function bucketFor(state, inst) {
  let bucket = state.buckets.get(inst);
  if (!bucket) {
    bucket = /* @__PURE__ */ new WeakMap();
    state.buckets.set(inst, bucket);
  }
  return bucket;
}
var handoff;
var open = [];
var memo = { alloc(_inst, payload, empty) {
  const bucket = handoff;
  if (!bucket) return empty;
  handoff = void 0;
  const entry = { value: empty, issues: null };
  bucket.set(payload.value, entry);
  open.push(entry);
  return empty;
}, guard(inst) {
  var _a3;
  (_a3 = inst._zod).deferred ?? (_a3.deferred = []);
  inst._zod.deferred.push(() => {
    const base = inst._zod.parse;
    const wrapped = (payload, ctx) => {
      if (ctx.direction !== "backward" && isBackEdge(ctx, payload.value)) throw new $ZodCyclicError();
      return base(payload, ctx);
    };
    inst._zod.parse = wrapped;
    if (inst._zod.run === base) inst._zod.run = wrapped;
  });
}, attach(inst) {
  var _a3;
  let isRecursiveInst;
  let rechecked = false;
  let lastCtx;
  let lastBucket;
  (_a3 = inst._zod).deferred ?? (_a3.deferred = []);
  inst._zod.deferred.push(() => {
    const base = inst._zod.parse;
    const wrapped = (payload, ctx) => {
      if (isRecursiveInst === void 0) {
        const walked = isRecursive(inst, /* @__PURE__ */ new Set(), false);
        if (walked === NONE) {
          inst._zod.parse = base;
          if (inst._zod.run === wrapped) inst._zod.run = base;
          return base(payload, ctx);
        }
        if (walked === PROVEN || rechecked) isRecursiveInst = true;
        else rechecked = true;
      }
      const input = payload.value;
      if (!isRef(input)) return base(payload, ctx);
      let state = ctx[STATE];
      if (!state) {
        state = { buckets: /* @__PURE__ */ new WeakMap(), backEdges: void 0 };
        ctx[STATE] = state;
      }
      let bucket;
      if (lastCtx === ctx) {
        bucket = lastBucket;
      } else {
        bucket = bucketFor(state, inst);
        lastCtx = ctx;
        lastBucket = bucket;
      }
      const hit = bucket.get(input);
      if (hit) {
        payload.value = hit.value;
        if (hit.issues) {
          if (hit.issues.length) payload.issues.push(...cloneIssues(hit.issues));
        } else {
          payload.memo = true;
          state.backEdges ?? (state.backEdges = /* @__PURE__ */ new WeakSet());
          state.backEdges.add(hit.value);
        }
        return payload;
      }
      handoff = bucket;
      const depth = open.length;
      const result = base(payload, ctx);
      handoff = void 0;
      const entry = open.length > depth ? open.pop() : void 0;
      if (result instanceof Promise) {
        return result.then((r) => {
          if (entry) entry.issues = r.issues.length ? cloneIssues(r.issues) : NO_ISSUES;
          return r;
        });
      }
      if (entry) entry.issues = result.issues.length ? cloneIssues(result.issues) : NO_ISSUES;
      return result;
    };
    inst._zod.parse = wrapped;
    if (inst._zod.run === base) inst._zod.run = wrapped;
  });
} };
function memoizer() {
  return memo;
}
function isBackEdge(ctx, value) {
  const backEdges = ctx[STATE]?.backEdges;
  return backEdges !== void 0 && isRef(value) && backEdges.has(value);
}
var error = () => {
  const Sizable = { string: { unit: "characters", verb: "to have" }, file: { unit: "bytes", verb: "to have" }, array: { unit: "items", verb: "to have" }, set: { unit: "items", verb: "to have" }, map: { unit: "entries", verb: "to have" } };
  function getSizing(origin) {
    return Sizable[origin] ?? null;
  }
  const FormatDictionary = { regex: "input", email: "email address", url: "URL", emoji: "emoji", uuid: "UUID", uuidv4: "UUIDv4", uuidv6: "UUIDv6", nanoid: "nanoid", guid: "GUID", cuid: "cuid", cuid2: "cuid2", ulid: "ULID", xid: "XID", ksuid: "KSUID", datetime: "ISO datetime", date: "ISO date", time: "ISO time", duration: "ISO duration", ipv4: "IPv4 address", ipv6: "IPv6 address", mac: "MAC address", cidrv4: "IPv4 range", cidrv6: "IPv6 range", base64: "base64-encoded string", base64url: "base64url-encoded string", json_string: "JSON string", e164: "E.164 number", currency_code: "currency code", credit_card: "credit card number", iban: "IBAN", jwt: "JWT", template_literal: "input" };
  const TypeDictionary = { nan: "NaN" };
  function getTypeName(type, input) {
    if (type === "number" && typeof input === "number" && !Number.isFinite(input)) {
      return String(input);
    }
    return TypeDictionary[type] ?? type;
  }
  return (issue2) => {
    switch (issue2.code) {
      case "invalid_type": {
        const expected = getTypeName(issue2.expected);
        const receivedType = parsedType(issue2.input);
        const received = getTypeName(receivedType, issue2.input);
        return `Invalid input: expected ${expected}, received ${received}`;
      }
      case "invalid_value":
        if (issue2.values.length === 1) return `Invalid input: expected ${stringifyPrimitive(issue2.values[0])}`;
        return `Invalid option: expected one of ${joinValues(issue2.values, "|")}`;
      case "too_big": {
        const adj = issue2.exact ? "exactly " : issue2.inclusive ? "<=" : "<";
        const sizing = getSizing(issue2.origin);
        if (sizing) return `Too big: expected ${issue2.origin ?? "value"} to have ${adj}${issue2.maximum.toString()} ${sizing.unit ?? "elements"}`;
        return `Too big: expected ${issue2.origin ?? "value"} to be ${adj}${issue2.maximum.toString()}`;
      }
      case "too_small": {
        const adj = issue2.exact ? "exactly " : issue2.inclusive ? ">=" : ">";
        const sizing = getSizing(issue2.origin);
        if (sizing) {
          return `Too small: expected ${issue2.origin} to have ${adj}${issue2.minimum.toString()} ${sizing.unit}`;
        }
        return `Too small: expected ${issue2.origin} to be ${adj}${issue2.minimum.toString()}`;
      }
      case "invalid_format": {
        const _issue = issue2;
        if (_issue.format === "starts_with") {
          return `Invalid string: must start with "${_issue.prefix}"`;
        }
        if (_issue.format === "ends_with") return `Invalid string: must end with "${_issue.suffix}"`;
        if (_issue.format === "includes") return `Invalid string: must include "${_issue.includes}"`;
        if (_issue.format === "regex") return `Invalid string: must match pattern ${_issue.pattern}`;
        return `Invalid ${FormatDictionary[_issue.format] ?? issue2.format}`;
      }
      case "not_multiple_of":
        return `Invalid number: must be a multiple of ${issue2.divisor}`;
      case "unrecognized_keys":
        return `Unrecognized key${issue2.keys.length > 1 ? "s" : ""}: ${joinValues(issue2.keys, ", ")}`;
      case "invalid_key":
        return `Invalid key in ${issue2.origin}`;
      case "invalid_union":
        if (issue2.options && Array.isArray(issue2.options) && issue2.options.length > 0) {
          const opts = issue2.options.map((o) => `'${o}'`).join(" | ");
          return `Invalid discriminator value. Expected ${opts}`;
        }
        if (issue2.inclusive === false) {
          return "Invalid input: more than one option matched";
        }
        return "Invalid input";
      case "invalid_element":
        return `Invalid value in ${issue2.origin}`;
      default:
        return `Invalid input`;
    }
  };
};
function en_default() {
  return { localeError: error() };
}
var _a2;
var $ZodRegistry = class {
  constructor() {
    this._map = /* @__PURE__ */ new WeakMap();
    this._idmap = /* @__PURE__ */ new Map();
  }
  add(schema, ..._meta) {
    const meta2 = _meta[0];
    this._map.set(schema, meta2);
    if (meta2 && typeof meta2 === "object" && "id" in meta2) {
      this._idmap.set(meta2.id, schema);
    }
    return this;
  }
  clear() {
    this._map = /* @__PURE__ */ new WeakMap();
    this._idmap = /* @__PURE__ */ new Map();
    return this;
  }
  remove(schema) {
    const meta2 = this._map.get(schema);
    if (meta2 && typeof meta2 === "object" && "id" in meta2) {
      this._idmap.delete(meta2.id);
    }
    this._map.delete(schema);
    return this;
  }
  get(schema) {
    const p = schema._zod.parent;
    if (p) {
      const pm = { ...this.get(p) ?? {} };
      delete pm.id;
      const f = { ...pm, ...this._map.get(schema) };
      return Object.keys(f).length ? f : void 0;
    }
    return this._map.get(schema);
  }
  has(schema) {
    return this._map.has(schema);
  }
};
function registry() {
  return new $ZodRegistry();
}
(_a2 = globalThis).__zod_globalRegistry ?? (_a2.__zod_globalRegistry = registry());
var globalRegistry = globalThis.__zod_globalRegistry;
function snapshotChecks(def) {
  if (def.checks) def.checks = [...def.checks];
  return def;
}
function _string(Class2, params) {
  return new Class2(snapshotChecks({ type: "string", ...normalizeParams(params) }));
}
function _email(Class2, params) {
  return new Class2({ type: "string", format: "email", check: "string_format", abort: false, ...normalizeParams(params) });
}
function _guid(Class2, params) {
  return new Class2({ type: "string", format: "guid", check: "string_format", abort: false, ...normalizeParams(params) });
}
function _uuid(Class2, params) {
  return new Class2({ type: "string", format: "uuid", check: "string_format", abort: false, ...normalizeParams(params) });
}
function _uuidv4(Class2, params) {
  return new Class2({ type: "string", format: "uuid", check: "string_format", abort: false, version: "v4", ...normalizeParams(params) });
}
function _uuidv6(Class2, params) {
  return new Class2({ type: "string", format: "uuid", check: "string_format", abort: false, version: "v6", ...normalizeParams(params) });
}
function _uuidv7(Class2, params) {
  return new Class2({ type: "string", format: "uuid", check: "string_format", abort: false, version: "v7", ...normalizeParams(params) });
}
function _url(Class2, params) {
  return new Class2({ type: "string", format: "url", check: "string_format", abort: false, ...normalizeParams(params) });
}
function _emoji2(Class2, params) {
  return new Class2({ type: "string", format: "emoji", check: "string_format", abort: false, ...normalizeParams(params) });
}
function _nanoid(Class2, params) {
  return new Class2({ type: "string", format: "nanoid", check: "string_format", abort: false, ...normalizeParams(params) });
}
function _cuid(Class2, params) {
  return new Class2({ type: "string", format: "cuid", check: "string_format", abort: false, ...normalizeParams(params) });
}
function _cuid2(Class2, params) {
  return new Class2({ type: "string", format: "cuid2", check: "string_format", abort: false, ...normalizeParams(params) });
}
function _ulid(Class2, params) {
  return new Class2({ type: "string", format: "ulid", check: "string_format", abort: false, ...normalizeParams(params) });
}
function _xid(Class2, params) {
  return new Class2({ type: "string", format: "xid", check: "string_format", abort: false, ...normalizeParams(params) });
}
function _ksuid(Class2, params) {
  return new Class2({ type: "string", format: "ksuid", check: "string_format", abort: false, ...normalizeParams(params) });
}
function _ipv4(Class2, params) {
  return new Class2({ type: "string", format: "ipv4", check: "string_format", abort: false, ...normalizeParams(params) });
}
function _ipv6(Class2, params) {
  return new Class2({ type: "string", format: "ipv6", check: "string_format", abort: false, ...normalizeParams(params) });
}
function _cidrv4(Class2, params) {
  return new Class2({ type: "string", format: "cidrv4", check: "string_format", abort: false, ...normalizeParams(params) });
}
function _cidrv6(Class2, params) {
  return new Class2({ type: "string", format: "cidrv6", check: "string_format", abort: false, ...normalizeParams(params) });
}
function _base64(Class2, params) {
  return new Class2({ type: "string", format: "base64", check: "string_format", abort: false, ...normalizeParams(params) });
}
function _base64url(Class2, params) {
  return new Class2({ type: "string", format: "base64url", check: "string_format", abort: false, ...normalizeParams(params) });
}
function _e164(Class2, params) {
  return new Class2({ type: "string", format: "e164", check: "string_format", abort: false, ...normalizeParams(params) });
}
function _jwt(Class2, params) {
  return new Class2({ type: "string", format: "jwt", check: "string_format", abort: false, ...normalizeParams(params) });
}
function _isoDateTime(Class2, params) {
  return new Class2({ type: "string", format: "datetime", check: "string_format", offset: false, local: false, precision: null, ...normalizeParams(params) });
}
function _isoDate(Class2, params) {
  return new Class2({ type: "string", format: "date", check: "string_format", ...normalizeParams(params) });
}
function _isoTime(Class2, params) {
  return new Class2({ type: "string", format: "time", check: "string_format", precision: null, ...normalizeParams(params) });
}
function _isoDuration(Class2, params) {
  return new Class2({ type: "string", format: "duration", check: "string_format", ...normalizeParams(params) });
}
function _number(Class2, params) {
  return new Class2(snapshotChecks({ type: "number", checks: [], ...normalizeParams(params) }));
}
function _int(Class2, params) {
  return new Class2({ type: "number", check: "number_format", abort: false, format: "safeint", ...normalizeParams(params) });
}
function _boolean(Class2, params) {
  return new Class2({ type: "boolean", ...normalizeParams(params) });
}
function _null2(Class2, params) {
  return new Class2({ type: "null", ...normalizeParams(params) });
}
function _unknown(Class2) {
  return new Class2({ type: "unknown" });
}
function _never(Class2, params) {
  return new Class2({ type: "never", ...normalizeParams(params) });
}
function _lt(value, params) {
  return new $ZodCheckLessThan({ check: "less_than", ...normalizeParams(params), value, inclusive: false });
}
function _lte(value, params) {
  return new $ZodCheckLessThan({ check: "less_than", ...normalizeParams(params), value, inclusive: true });
}
function _gt(value, params) {
  return new $ZodCheckGreaterThan({ check: "greater_than", ...normalizeParams(params), value, inclusive: false });
}
function _gte(value, params) {
  return new $ZodCheckGreaterThan({ check: "greater_than", ...normalizeParams(params), value, inclusive: true });
}
function _multipleOf(value, params) {
  return new $ZodCheckMultipleOf({ check: "multiple_of", ...normalizeParams(params), value });
}
function _maxLength(maximum, params) {
  const ch = new $ZodCheckMaxLength({ check: "max_length", ...normalizeParams(params), maximum });
  return ch;
}
function _minLength(minimum, params) {
  return new $ZodCheckMinLength({ check: "min_length", ...normalizeParams(params), minimum });
}
function _length(length, params) {
  return new $ZodCheckLengthEquals({ check: "length_equals", ...normalizeParams(params), length });
}
function _regex(pattern, params) {
  return new $ZodCheckRegex({ check: "string_format", format: "regex", ...normalizeParams(params), pattern });
}
function _lowercase(params) {
  return new $ZodCheckLowerCase({ check: "string_format", format: "lowercase", ...normalizeParams(params) });
}
function _uppercase(params) {
  return new $ZodCheckUpperCase({ check: "string_format", format: "uppercase", ...normalizeParams(params) });
}
function _includes(includes, params) {
  return new $ZodCheckIncludes({ check: "string_format", format: "includes", ...normalizeParams(params), includes });
}
function _startsWith(prefix, params) {
  return new $ZodCheckStartsWith({ check: "string_format", format: "starts_with", ...normalizeParams(params), prefix });
}
function _endsWith(suffix, params) {
  return new $ZodCheckEndsWith({ check: "string_format", format: "ends_with", ...normalizeParams(params), suffix });
}
function _overwrite(tx) {
  return new $ZodCheckOverwrite({ check: "overwrite", tx });
}
function _normalize(form) {
  return _overwrite((input) => input.normalize(form));
}
function _trim() {
  return _overwrite((input) => input.trim());
}
function _toLowerCase() {
  return _overwrite((input) => input.toLowerCase());
}
function _toUpperCase() {
  return _overwrite((input) => input.toUpperCase());
}
function _slugify() {
  return _overwrite((input) => slugify(input));
}
function _array(Class2, element, params) {
  return new Class2({ type: "array", element, ...normalizeParams(params) });
}
function _custom(Class2, fn, _params) {
  const norm = normalizeParams(_params);
  norm.abort ?? (norm.abort = true);
  const schema = new Class2({ type: "custom", check: "custom", fn, ...norm });
  return schema;
}
function _refine(Class2, fn, _params) {
  const schema = new Class2({ type: "custom", check: "custom", fn, ...normalizeParams(_params) });
  return schema;
}
function _superRefine(fn, params) {
  const ch = _check((payload) => {
    payload.addIssue = (issue2) => {
      if (typeof issue2 === "string") {
        payload.issues.push(issue(issue2, payload.value, ch._zod.def));
      } else {
        const _issue = issue2;
        if (_issue.fatal) _issue.continue = false;
        _issue.code ?? (_issue.code = "custom");
        if (!("input" in _issue)) _issue.input = payload.value;
        _issue.inst ?? (_issue.inst = ch);
        _issue.continue ?? (_issue.continue = !ch._zod.def.abort);
        payload.issues.push(issue(_issue));
      }
    };
    return fn(payload.value, payload);
  }, params);
  return ch;
}
function _check(fn, params) {
  const ch = new $ZodCheck({ check: "custom", ...normalizeParams(params) });
  ch._zod.check = fn;
  return ch;
}
function assignProps(target, ...sources) {
  for (const source of sources) {
    for (const key of Reflect.ownKeys(source)) {
      if (Object.prototype.propertyIsEnumerable.call(source, key)) {
        assignProp(target, key, source[key]);
      }
    }
  }
  return target;
}
function initializeContext(params) {
  let target = params?.target ?? "draft-2020-12";
  if (target === "draft-4") target = "draft-04";
  if (target === "draft-7") target = "draft-07";
  return { processors: params.processors ?? {}, metadataRegistry: params?.metadata ?? globalRegistry, target, unrepresentable: params?.unrepresentable ?? "throw", override: params?.override ?? (() => {
  }), io: params?.io ?? "output", counter: 0, seen: /* @__PURE__ */ new Map(), sharedDefsExtractedFor: void 0, sharedEmitDoneFor: void 0, cycles: params?.cycles ?? "ref", reused: params?.reused ?? "inline", intersections: [], deferred: [], external: params?.external ?? void 0 };
}
function handleUnrepresentable(schema, ctx, json, params, message) {
  const result = typeof ctx.unrepresentable === "function" ? ctx.unrepresentable({ zodSchema: schema, path: params.path, message }) : ctx.unrepresentable;
  if (result === "any") return false;
  if (result === void 0 || result === "throw") throw new Error(message);
  Object.assign(json, result);
  return true;
}
function processSchema(schema, ctx, _params = { path: [], schemaPath: [] }) {
  var _a3;
  const def = schema._zod.def;
  const seen = ctx.seen.get(schema);
  if (seen) {
    seen.count++;
    const isCycle = _params.schemaPath.includes(schema);
    if (isCycle) {
      seen.cycle = _params.path;
    }
    return seen.schema;
  }
  const result = { schema: {}, count: 1, cycle: void 0, path: _params.path };
  ctx.seen.set(schema, result);
  ctx.sharedDefsExtractedFor = void 0;
  ctx.sharedEmitDoneFor = void 0;
  const overrideSchema = schema._zod.toJSONSchema?.();
  if (overrideSchema) {
    result.schema = overrideSchema;
  } else {
    const params = { ..._params, schemaPath: [..._params.schemaPath, schema], path: _params.path };
    if (schema._zod.processJSONSchema) {
      schema._zod.processJSONSchema(ctx, result.schema, params);
    } else {
      const _json = result.schema;
      const processor = ctx.processors[def.type];
      if (!processor) {
        throw new Error(`[toJSONSchema]: Non-representable type encountered: ${def.type}`);
      }
      processor(schema, ctx, _json, params);
    }
    const parent = schema._zod.parent;
    if (parent) {
      if (!result.ref) result.ref = parent;
      processSchema(parent, ctx, params);
      ctx.seen.get(parent).isParent = true;
    }
  }
  const meta2 = ctx.metadataRegistry.get(schema);
  if (meta2) assignProps(result.schema, meta2);
  if (ctx.io === "input" && isTransforming(schema)) {
    delete result.schema.examples;
    delete result.schema.default;
  }
  if (ctx.io === "input" && "_prefault" in result.schema) (_a3 = result.schema).default ?? (_a3.default = result.schema._prefault);
  delete result.schema._prefault;
  const _result = ctx.seen.get(schema);
  return _result.schema;
}
function encodeJSONPointerSegment(segment) {
  return segment.replace(/~/g, "~0").replace(/\//g, "~1");
}
function extractDefs(ctx, schema) {
  const root = ctx.seen.get(schema);
  if (!root) throw new Error("Unprocessed schema. This is a bug in Zod.");
  if (ctx.external && ctx.sharedDefsExtractedFor === ctx.external) return;
  const idToSchema = /* @__PURE__ */ new Map();
  for (const entry of ctx.seen.entries()) {
    const id = ctx.metadataRegistry.get(entry[0])?.id;
    if (id) {
      const existing = idToSchema.get(id);
      if (existing && existing !== entry[0]) {
        throw new Error(`Duplicate schema id "${id}" detected during JSON Schema conversion. Two different schemas cannot share the same id when converted together.`);
      }
      idToSchema.set(id, entry[0]);
    }
  }
  const makeURI = (entry) => {
    const defsSegment = ctx.target === "draft-2020-12" ? "$defs" : "definitions";
    if (ctx.external) {
      const externalId = ctx.external.registry.get(entry[0])?.id;
      const uriGenerator = ctx.external.uri ?? ((id2) => id2);
      if (externalId) {
        return { ref: uriGenerator(externalId) };
      }
      const id = entry[1].defId ?? entry[1].schema.id ?? `schema${ctx.counter++}`;
      entry[1].defId = id;
      return { defId: id, ref: `${uriGenerator("__shared")}#/${defsSegment}/${encodeJSONPointerSegment(id)}` };
    }
    const uriPrefix = `#`;
    const defUriPrefix = `${uriPrefix}/${defsSegment}/`;
    if (entry[1] === root && !entry[1].schema.id) {
      return { ref: uriPrefix };
    }
    const defId = entry[1].schema.id ?? `__schema${ctx.counter++}`;
    return { defId, ref: defUriPrefix + encodeJSONPointerSegment(defId) };
  };
  const extractToDef = (entry) => {
    if (entry[1].schema.$ref) {
      return;
    }
    const seen = entry[1];
    const { ref, defId } = makeURI(entry);
    seen.def = { ...seen.schema };
    if (defId) seen.defId = defId;
    const schema2 = seen.schema;
    for (const key in schema2) {
      delete schema2[key];
    }
    schema2.$ref = ref;
  };
  if (ctx.cycles === "throw") {
    for (const entry of ctx.seen.entries()) {
      const seen = entry[1];
      if (seen.cycle) {
        throw new Error(`Cycle detected: #/${seen.cycle?.join("/")}/<root>

Set the \`cycles\` parameter to \`"ref"\` to resolve cyclical schemas with defs.`);
      }
    }
  }
  for (const entry of ctx.seen.entries()) {
    const seen = entry[1];
    if (schema === entry[0]) {
      extractToDef(entry);
      continue;
    }
    if (ctx.external) {
      const ext = ctx.external.registry.get(entry[0])?.id;
      if (schema !== entry[0] && ext) {
        extractToDef(entry);
        continue;
      }
    }
    const id = ctx.metadataRegistry.get(entry[0])?.id;
    if (id) {
      extractToDef(entry);
      continue;
    }
    if (seen.cycle) {
      extractToDef(entry);
      continue;
    }
    if (seen.count > 1) {
      if (ctx.reused === "ref") {
        extractToDef(entry);
      }
    }
  }
  if (ctx.external) ctx.sharedDefsExtractedFor = ctx.external;
}
function compactTypeUnion(schema) {
  const options = schema.anyOf;
  if (!Array.isArray(options) || options.length === 0 || schema.type !== void 0) return;
  const types = [];
  for (const option of options) {
    if (!option || typeof option !== "object") return;
    compactTypeUnion(option);
    const keys = Object.keys(option);
    if (keys.length !== 1 || keys[0] !== "type") return;
    const type = option.type;
    for (const member of Array.isArray(type) ? type : [type]) {
      if (typeof member !== "string") return;
      if (!types.includes(member)) types.push(member);
    }
  }
  delete schema.anyOf;
  schema.type = types.length === 1 ? types[0] : types;
}
var FOLDABLE_KEYS = /* @__PURE__ */ new Set(["type", "properties", "required", "additionalProperties"]);
var UNION_KEYS = ["oneOf", "anyOf"];
function undeclaredConstraint(member) {
  const extra = member.additionalProperties;
  if (extra === void 0 || extra === false || typeof extra !== "object" || extra === null) return null;
  return Object.keys(extra).length ? extra : null;
}
function foldObjects(members2) {
  const objects = [];
  for (const member of members2) {
    if (typeof member !== "object" || member.type !== "object") return null;
    for (const key in member) {
      if (!FOLDABLE_KEYS.has(key)) return null;
    }
    objects.push(member);
  }
  const properties = {};
  const required2 = /* @__PURE__ */ new Set();
  for (const object2 of objects) {
    for (const key in object2.properties) {
      if (Object.prototype.hasOwnProperty.call(properties, key)) continue;
      const parts = [];
      for (const other of objects) {
        const part = other.properties?.[key] ?? undeclaredConstraint(other);
        if (part === null || part === void 0) continue;
        if (!parts.some((seen) => JSON.stringify(seen) === JSON.stringify(part))) parts.push(part);
      }
      const merged = parts.length === 1 ? parts[0] : foldObjects(parts) ?? { allOf: parts };
      assignProp(properties, key, merged);
    }
    for (const key of object2.required ?? []) required2.add(key);
  }
  const folded = { type: "object", properties };
  if (required2.size) folded.required = [...required2];
  if (objects.every((object2) => object2.additionalProperties === false)) {
    folded.additionalProperties = false;
  } else {
    const constraints = [];
    for (const object2 of objects) {
      const constraint = undeclaredConstraint(object2);
      if (constraint && !constraints.some((seen) => JSON.stringify(seen) === JSON.stringify(constraint))) constraints.push(constraint);
    }
    if (constraints.length === 1) folded.additionalProperties = constraints[0];
    else if (constraints.length > 1) folded.additionalProperties = { allOf: constraints };
  }
  return folded;
}
function foldIntersection(json) {
  const allOf = json.allOf;
  if (!Array.isArray(allOf) || allOf.length < 2) return;
  for (const key of FOLDABLE_KEYS) if (key in json) return;
  const unions = allOf.filter((m) => UNION_KEYS.some((k) => Array.isArray(m[k])));
  let folded = null;
  if (!unions.length) {
    folded = foldObjects(allOf);
  } else {
    const union2 = unions[0];
    const keyword = UNION_KEYS.find((k) => Array.isArray(union2[k]));
    if (Object.keys(union2).length !== 1) return;
    const rest = allOf.filter((m) => m !== union2);
    const branches = union2[keyword].map((branch) => foldObjects([...rest, branch]));
    if (branches.some((b) => !b)) return;
    folded = { [keyword]: branches };
  }
  if (!folded) return;
  delete json.allOf;
  assignProps(json, folded);
}
function finalize(ctx, schema) {
  const root = ctx.seen.get(schema);
  if (!root) throw new Error("Unprocessed schema. This is a bug in Zod.");
  const flattenRef = (zodSchema) => {
    const seen = ctx.seen.get(zodSchema);
    if (seen.ref === null) return;
    const schema2 = seen.def ?? seen.schema;
    const _cached = { ...schema2 };
    const ref = seen.ref;
    seen.ref = null;
    if (ref) {
      flattenRef(ref);
      const refSeen = ctx.seen.get(ref);
      const refSchema = refSeen.schema;
      if (refSchema.$ref && (ctx.target === "draft-07" || ctx.target === "draft-04" || ctx.target === "openapi-3.0")) {
        schema2.allOf = schema2.allOf ?? [];
        schema2.allOf.push(refSchema);
      } else {
        assignProps(schema2, refSchema);
      }
      assignProps(schema2, _cached);
      const isParentRef = zodSchema._zod.parent === ref;
      if (isParentRef) {
        for (const key in schema2) {
          if (key === "$ref" || key === "allOf") continue;
          if (!(key in _cached)) {
            delete schema2[key];
          }
        }
      }
      if (refSchema.$ref && refSeen.def) {
        for (const key in schema2) {
          if (key === "$ref" || key === "allOf") continue;
          if (key in refSeen.def && JSON.stringify(schema2[key]) === JSON.stringify(refSeen.def[key])) {
            delete schema2[key];
          }
        }
      }
    }
    const parent = zodSchema._zod.parent;
    if (parent && parent !== ref) {
      flattenRef(parent);
      const parentSeen = ctx.seen.get(parent);
      if (parentSeen?.schema.$ref) {
        schema2.$ref = parentSeen.schema.$ref;
        if (parentSeen.def) {
          for (const key in schema2) {
            if (key === "$ref" || key === "allOf") continue;
            if (key in parentSeen.def && JSON.stringify(schema2[key]) === JSON.stringify(parentSeen.def[key])) {
              delete schema2[key];
            }
          }
        }
      }
    }
    ctx.override({ zodSchema, jsonSchema: schema2, path: seen.path ?? [] });
  };
  if (!ctx.external || ctx.sharedEmitDoneFor !== ctx.external) {
    for (const entry of [...ctx.seen.entries()].reverse()) {
      flattenRef(entry[0]);
    }
    if (ctx.target !== "openapi-3.0") {
      for (const entry of ctx.seen.entries()) {
        compactTypeUnion(entry[1].def ?? entry[1].schema);
      }
    }
    for (const rewrite of ctx.deferred) rewrite();
    if (ctx.intersections.length) {
      const carriers = /* @__PURE__ */ new Map();
      for (const seen of ctx.seen.values()) {
        for (const json of [seen.schema, seen.def]) {
          const allOf = json?.allOf;
          if (!Array.isArray(allOf)) continue;
          const existing = carriers.get(allOf);
          if (existing) existing.push(json);
          else carriers.set(allOf, [json]);
        }
      }
      for (const allOf of ctx.intersections) {
        for (const json of carriers.get(allOf) ?? []) foldIntersection(json);
      }
    }
  }
  const result = {};
  if (ctx.target === "draft-2020-12") {
    result.$schema = "https://json-schema.org/draft/2020-12/schema";
  } else if (ctx.target === "draft-07") {
    result.$schema = "http://json-schema.org/draft-07/schema#";
  } else if (ctx.target === "draft-04") {
    result.$schema = "http://json-schema.org/draft-04/schema#";
  } else if (ctx.target === "openapi-3.0") {
  } else {
  }
  if (ctx.external?.uri) {
    const id = ctx.external.registry.get(schema)?.id;
    if (!id) throw new Error("Schema is missing an `id` property");
    result.$id = ctx.external.uri(id);
  }
  assignProps(result, root.defId ? root.schema : root.def ?? root.schema);
  const rootMetaId = ctx.metadataRegistry.get(schema)?.id;
  if (rootMetaId !== void 0 && result.id === rootMetaId) delete result.id;
  const defs = ctx.external?.defs ?? {};
  if (!ctx.external || ctx.sharedEmitDoneFor !== ctx.external) {
    for (const entry of ctx.seen.entries()) {
      const seen = entry[1];
      if (seen.def && seen.defId) {
        if (seen.def.id === seen.defId) delete seen.def.id;
        assignProp(defs, seen.defId, seen.def);
      }
    }
  }
  if (ctx.external) ctx.sharedEmitDoneFor = ctx.external;
  if (ctx.external) {
  } else {
    if (Object.keys(defs).length > 0) {
      if (ctx.target === "draft-2020-12") {
        result.$defs = defs;
      } else {
        result.definitions = defs;
      }
    }
  }
  try {
    const finalized = JSON.parse(JSON.stringify(result));
    Object.defineProperty(finalized, "~standard", { value: { ...schema["~standard"], jsonSchema: { input: createStandardJSONSchemaMethod(schema, "input", ctx.processors), output: createStandardJSONSchemaMethod(schema, "output", ctx.processors) } }, enumerable: false, writable: false });
    return finalized;
  } catch (_err) {
    throw new Error("Error converting schema to JSON.");
  }
}
function isTransforming(_schema, _ctx) {
  const ctx = _ctx ?? { seen: /* @__PURE__ */ new Set() };
  if (ctx.seen.has(_schema)) return false;
  ctx.seen.add(_schema);
  const def = _schema._zod.def;
  if (def.type === "transform") return true;
  if (def.type === "array") return isTransforming(def.element, ctx);
  if (def.type === "set") return isTransforming(def.valueType, ctx);
  if (def.type === "lazy") return isTransforming(def.getter(), ctx);
  if (def.type === "promise" || def.type === "optional" || def.type === "nonoptional" || def.type === "nullable" || def.type === "readonly" || def.type === "default" || def.type === "prefault" || def.type === "catch") {
    return isTransforming(def.innerType, ctx);
  }
  if (def.type === "intersection") {
    return isTransforming(def.left, ctx) || isTransforming(def.right, ctx);
  }
  if (def.type === "record" || def.type === "map") {
    return isTransforming(def.keyType, ctx) || isTransforming(def.valueType, ctx);
  }
  if (def.type === "pipe") {
    if (_schema._zod.traits.has("$ZodCodec")) return true;
    return isTransforming(def.in, ctx) || isTransforming(def.out, ctx);
  }
  if (def.type === "object") {
    for (const key in def.shape) {
      if (isTransforming(def.shape[key], ctx)) return true;
    }
    return false;
  }
  if (def.type === "union") {
    for (const option of def.options) {
      if (isTransforming(option, ctx)) return true;
    }
    return false;
  }
  if (def.type === "tuple") {
    for (const item of def.items) {
      if (isTransforming(item, ctx)) return true;
    }
    if (def.rest && isTransforming(def.rest, ctx)) return true;
    return false;
  }
  return false;
}
var createToJSONSchemaMethod = (schema, processors = {}) => (params) => {
  const ctx = initializeContext({ ...params, processors });
  processSchema(schema, ctx);
  extractDefs(ctx, schema);
  return finalize(ctx, schema);
};
var createStandardJSONSchemaMethod = (schema, io, processors = {}) => (params) => {
  const { libraryOptions, target } = params ?? {};
  const ctx = initializeContext({ ...libraryOptions ?? {}, target, io, processors });
  processSchema(schema, ctx);
  extractDefs(ctx, schema);
  return finalize(ctx, schema);
};
var narrowMin = (agg, key, value) => {
  if (agg[key] === void 0 || value > agg[key]) agg[key] = value;
};
var narrowMax = (agg, key, value) => {
  if (agg[key] === void 0 || value < agg[key]) agg[key] = value;
};
var narrowBoth = (agg, value) => {
  narrowMin(agg, "minimum", value);
  narrowMax(agg, "maximum", value);
};
var addDivisor = (agg, value) => {
  agg.multipleOf ?? (agg.multipleOf = []);
  if (!agg.multipleOf.includes(value)) agg.multipleOf.push(value);
};
var addPattern = (agg, pattern) => {
  agg.patterns ?? (agg.patterns = /* @__PURE__ */ new Set());
  agg.patterns.add(pattern);
};
var intersectMime = (agg, mime) => {
  agg.mime = agg.mime ? agg.mime.filter((m) => mime.includes(m)) : [...mime];
};
var setFormat = (agg, format) => {
  agg.format = format;
  if (format.includes("int")) agg.isInt = true;
};
var minContributor = (agg, def) => narrowMin(agg, "minimum", def.minimum);
var maxContributor = (agg, def) => narrowMax(agg, "maximum", def.maximum);
var formatContributor = (ranges) => (agg, def) => {
  setFormat(agg, def.format);
  const [minimum, maximum] = ranges[def.format];
  narrowMin(agg, "minimum", minimum);
  narrowMax(agg, "maximum", maximum);
};
var contributors = { greater_than: (agg, def) => narrowMin(agg, def.inclusive ? "minimum" : "exclusiveMinimum", def.value), less_than: (agg, def) => narrowMax(agg, def.inclusive ? "maximum" : "exclusiveMaximum", def.value), multiple_of: (agg, def) => addDivisor(agg, def.value), number_format: formatContributor(NUMBER_FORMAT_RANGES), bigint_format: formatContributor(BIGINT_FORMAT_RANGES), min_length: minContributor, max_length: maxContributor, length_equals: (agg, def) => narrowBoth(agg, def.length), min_size: minContributor, max_size: maxContributor, size_equals: (agg, def) => narrowBoth(agg, def.size), string_format: (agg, def) => {
  setFormat(agg, def.format);
  if (def.pattern) addPattern(agg, def.pattern);
  if (def.format === "base64" || def.format === "base64url") agg.contentEncoding = def.format;
  if (def.local || def.precision === -1) agg.laxFormat = true;
}, mime_type: (agg, def) => intersectMime(agg, def.mime) };
function aggregateChecks(schema) {
  const agg = {};
  const def = schema._zod.def;
  const list = schema._zod.traits.has("$ZodCheck") ? [schema, ...def.checks ?? []] : def.checks ?? [];
  for (const ch of list) contributors[ch._zod.def.check]?.(agg, ch._zod.def);
  const bag = schema._zod.bag;
  if (bag.minimum !== void 0) narrowMin(agg, "minimum", bag.minimum);
  if (bag.exclusiveMinimum !== void 0) narrowMin(agg, "exclusiveMinimum", bag.exclusiveMinimum);
  if (bag.maximum !== void 0) narrowMax(agg, "maximum", bag.maximum);
  if (bag.exclusiveMaximum !== void 0) narrowMax(agg, "exclusiveMaximum", bag.exclusiveMaximum);
  if (bag.multipleOf !== void 0) addDivisor(agg, bag.multipleOf);
  if (bag.format !== void 0) {
    agg.format ?? (agg.format = bag.format);
    if (bag.format.includes("int")) agg.isInt = true;
  }
  if (bag.mime) intersectMime(agg, bag.mime);
  for (const pattern of bag.patterns ?? []) addPattern(agg, pattern);
  return agg;
}
var formatMap = { guid: "uuid", url: "uri", datetime: "date-time", json_string: "json-string", regex: "" };
var exactPatterns = /* @__PURE__ */ new Map([[base64Charset, base64], [base64urlCharset, base64url]]);
var exactPattern = (p) => exactPatterns.get(p) ?? p;
var stringProcessor = (schema, ctx, _json, _params) => {
  const json = _json;
  json.type = "string";
  const { minimum, maximum, format, patterns, contentEncoding, laxFormat } = aggregateChecks(schema);
  if (typeof minimum === "number") json.minLength = minimum;
  if (typeof maximum === "number") json.maxLength = maximum;
  if (format) {
    json.format = formatMap[format] ?? format;
    if (json.format === "") delete json.format;
    if (format === "time" || laxFormat) {
      delete json.format;
    }
  }
  if (contentEncoding) json.contentEncoding = contentEncoding;
  if (patterns && patterns.size > 0) {
    const patternList = [...patterns].map(exactPattern);
    if (patternList.length === 1) json.pattern = patternList[0].source;
    else if (patternList.length > 1) {
      json.allOf = [...patternList.map((regex) => ({ ...ctx.target === "draft-07" || ctx.target === "draft-04" || ctx.target === "openapi-3.0" ? { type: "string" } : {}, pattern: regex.source }))];
    }
  }
};
var numberProcessor = (schema, ctx, _json, params) => {
  const json = _json;
  const { minimum, maximum, multipleOf, exclusiveMaximum, exclusiveMinimum, isInt } = aggregateChecks(schema);
  json.type = isInt ? "integer" : "number";
  const exMin = typeof exclusiveMinimum === "number" && exclusiveMinimum >= (minimum ?? Number.NEGATIVE_INFINITY);
  const exMax = typeof exclusiveMaximum === "number" && exclusiveMaximum <= (maximum ?? Number.POSITIVE_INFINITY);
  const legacy = ctx.target === "draft-04" || ctx.target === "openapi-3.0";
  if (exMin) {
    if (legacy) {
      json.minimum = exclusiveMinimum;
      json.exclusiveMinimum = true;
    } else {
      json.exclusiveMinimum = exclusiveMinimum;
    }
  } else if (typeof minimum === "number") {
    json.minimum = minimum;
  }
  if (exMax) {
    if (legacy) {
      json.maximum = exclusiveMaximum;
      json.exclusiveMaximum = true;
    } else {
      json.exclusiveMaximum = exclusiveMaximum;
    }
  } else if (typeof maximum === "number") {
    json.maximum = maximum;
  }
  if (multipleOf) {
    const divisors = /* @__PURE__ */ new Set();
    for (const divisor of multipleOf) {
      if (Number.isFinite(divisor) && divisor !== 0) divisors.add(Math.abs(divisor));
      else handleUnrepresentable(schema, ctx, json, params, `A multipleOf divisor of ${divisor} cannot be represented in JSON Schema`);
    }
    const [first, ...rest] = divisors;
    if (first !== void 0) json.multipleOf = first;
    if (rest.length) json.allOf = [...json.allOf ?? [], ...rest.map((m) => ({ multipleOf: m }))];
  }
};
var booleanProcessor = (_schema, _ctx, json, _params) => {
  json.type = "boolean";
};
var nullProcessor = (_schema, ctx, json, _params) => {
  if (ctx.target === "openapi-3.0") {
    json.type = "string";
    json.nullable = true;
    json.enum = [null];
  } else {
    json.type = "null";
  }
};
var neverProcessor = (_schema, _ctx, json, _params) => {
  json.not = {};
};
var unknownProcessor = (_schema, _ctx, _json, _params) => {
};
var enumProcessor = (schema, _ctx, json, _params) => {
  const def = schema._zod.def;
  const values = getEnumValues(def.entries);
  if (values.length === 0) {
    json.not = {};
    return;
  }
  if (values.every((v) => typeof v === "number")) json.type = "number";
  if (values.every((v) => typeof v === "string")) json.type = "string";
  json.enum = values;
};
var literalProcessor = (schema, ctx, json, params) => {
  const def = schema._zod.def;
  if (def.values.length === 0) {
    json.not = {};
    return;
  }
  const vals = [];
  for (const val of def.values) {
    if (val === void 0) {
      if (handleUnrepresentable(schema, ctx, json, params, "Literal `undefined` cannot be represented in JSON Schema")) return;
    } else if (typeof val === "bigint") {
      if (handleUnrepresentable(schema, ctx, json, params, "BigInt literals cannot be represented in JSON Schema")) return;
      vals.push(Number(val));
    } else {
      vals.push(val);
    }
  }
  if (vals.length === 0) {
  } else if (vals.length === 1) {
    const val = vals[0];
    json.type = val === null ? "null" : typeof val;
    if (ctx.target === "draft-04" || ctx.target === "openapi-3.0") {
      json.enum = [val];
    } else {
      json.const = val;
    }
  } else {
    if (vals.every((v) => typeof v === "number")) json.type = "number";
    if (vals.every((v) => typeof v === "string")) json.type = "string";
    if (vals.every((v) => typeof v === "boolean")) json.type = "boolean";
    if (vals.every((v) => v === null)) json.type = "null";
    json.enum = vals;
  }
};
var customProcessor = (schema, ctx, json, params) => {
  handleUnrepresentable(schema, ctx, json, params, "Custom types cannot be represented in JSON Schema");
};
var transformProcessor = (schema, ctx, json, params) => {
  handleUnrepresentable(schema, ctx, json, params, "Transforms cannot be represented in JSON Schema");
};
var arrayProcessor = (schema, ctx, _json, params) => {
  const json = _json;
  const def = schema._zod.def;
  const { minimum, maximum } = aggregateChecks(schema);
  if (typeof minimum === "number") json.minItems = minimum;
  if (typeof maximum === "number") json.maxItems = maximum;
  json.type = "array";
  json.items = processSchema(def.element, ctx, { ...params, path: [...params.path, "items"] });
};
function inputOptin(schema) {
  const def = schema._zod.def;
  if (def.type === "pipe" && def.in._zod.traits.has("$ZodTransform")) {
    return inputOptin(def.out);
  }
  if (def.type === "catch") {
    return inputOptin(def.innerType);
  }
  return schema._zod.optin;
}
var objectProcessor = (schema, ctx, _json, params) => {
  const json = _json;
  const def = schema._zod.def;
  const shape = def.shape;
  const symbolKeys = Object.getOwnPropertySymbols(shape);
  if (symbolKeys.length && handleUnrepresentable(schema, ctx, json, params, "Symbol keys cannot be represented in JSON Schema")) {
    return;
  }
  json.type = "object";
  json.properties = {};
  for (const key in shape) {
    assignProp(json.properties, key, processSchema(shape[key], ctx, { ...params, path: [...params.path, "properties", key] }));
  }
  const requiredKeys = [];
  for (const key of Object.keys(shape)) {
    const field = def.shape[key];
    if (ctx.io === "input" ? inputOptin(field) === void 0 : field._zod.optout === void 0) {
      requiredKeys.push(key);
    }
  }
  if (requiredKeys.length > 0) {
    json.required = requiredKeys;
  }
  if (def.catchall?._zod.def.type === "never") {
    json.additionalProperties = false;
  } else if (!def.catchall) {
    if (ctx.io === "output") json.additionalProperties = false;
  } else if (def.catchall) {
    json.additionalProperties = processSchema(def.catchall, ctx, { ...params, path: [...params.path, "additionalProperties"] });
  }
};
var unionProcessor = (schema, ctx, json, params) => {
  const def = schema._zod.def;
  const isExclusive = def.inclusive === false;
  const options = def.options.map((x, i) => processSchema(x, ctx, { ...params, path: [...params.path, isExclusive ? "oneOf" : "anyOf", i] }));
  if (isExclusive) {
    json.oneOf = options;
  } else {
    json.anyOf = options;
  }
};
var intersectionProcessor = (schema, ctx, json, params) => {
  const def = schema._zod.def;
  const a = processSchema(def.left, ctx, { ...params, path: [...params.path, "allOf", 0] });
  const b = processSchema(def.right, ctx, { ...params, path: [...params.path, "allOf", 1] });
  const isSimpleIntersection = (val) => "allOf" in val && Object.keys(val).length === 1;
  const allOf = [...isSimpleIntersection(a) ? a.allOf : [a], ...isSimpleIntersection(b) ? b.allOf : [b]];
  json.allOf = allOf;
  ctx.intersections.push(allOf);
};
function stringifyKeyNames(bySchema, json, visited) {
  if (json.$ref) {
    if (visited.has(json)) return json;
    visited.add(json);
    const def = bySchema.get(json)?.def;
    if (!def) return json;
    const inlined = stringifyKeyNames(bySchema, def, visited);
    return inlined === def ? json : inlined;
  }
  for (const keyword of ["anyOf", "oneOf"]) {
    const branches = json[keyword];
    if (!Array.isArray(branches)) continue;
    const mapped = branches.map((branch) => stringifyKeyNames(bySchema, branch, visited));
    if (mapped.some((branch, i) => branch !== branches[i])) json = { ...json, [keyword]: mapped };
  }
  const types = Array.isArray(json.type) ? json.type : [json.type];
  const numericType = !types.includes("string") && types.some((t) => t === "number" || t === "integer");
  const values = json.enum ?? (json.const !== void 0 ? [json.const] : void 0);
  if (!numericType && !values?.some((v) => typeof v === "number")) return json;
  const { minimum, maximum, exclusiveMinimum, exclusiveMaximum, multipleOf, format, id, ...rest } = json;
  if (rest.enum) rest.enum = rest.enum.map((v) => typeof v === "number" ? String(v) : v);
  else if (typeof rest.const === "number") rest.const = String(rest.const);
  if (!numericType) return rest;
  rest.type = "string";
  if (!values) rest.pattern = (types.includes("number") ? number : integer).source;
  return rest;
}
var pendingRecords = /* @__PURE__ */ new WeakMap();
function rewriteKeyNames(ctx) {
  const bySchema = /* @__PURE__ */ new Map();
  for (const entry of ctx.seen.values()) {
    if (entry.def && !bySchema.has(entry.schema)) bySchema.set(entry.schema, entry);
  }
  const rewrites = /* @__PURE__ */ new Map();
  for (const record2 of pendingRecords.get(ctx) ?? []) {
    const seen = ctx.seen.get(record2);
    const names = (seen?.def ?? seen?.schema)?.propertyNames;
    if (!names || names === true || rewrites.has(names)) continue;
    const rewritten = stringifyKeyNames(bySchema, names, /* @__PURE__ */ new Set());
    if (rewritten !== names) rewrites.set(names, rewritten);
  }
  if (!rewrites.size) return;
  for (const entry of ctx.seen.values()) {
    for (const carrier of [entry.schema, entry.def]) {
      const rewritten = carrier && rewrites.get(carrier.propertyNames);
      if (rewritten) carrier.propertyNames = rewritten;
    }
  }
}
var recordProcessor = (schema, ctx, _json, params) => {
  const json = _json;
  const def = schema._zod.def;
  json.type = "object";
  const keyType = def.keyType;
  const patterns = aggregateChecks(keyType).patterns;
  if (def.mode === "loose" && patterns && patterns.size > 0) {
    const valueSchema = processSchema(def.valueType, ctx, { ...params, path: [...params.path, "patternProperties", "*"] });
    json.patternProperties = {};
    for (const pattern of patterns) {
      assignProp(json.patternProperties, exactPattern(pattern).source, valueSchema);
    }
  } else {
    if (ctx.target === "draft-07" || ctx.target === "draft-2020-12") {
      json.propertyNames = processSchema(def.keyType, ctx, { ...params, path: [...params.path, "propertyNames"] });
      let pending = pendingRecords.get(ctx);
      if (!pending) {
        pending = [];
        pendingRecords.set(ctx, pending);
        ctx.deferred.push(() => rewriteKeyNames(ctx));
      }
      pending.push(schema);
    }
    json.additionalProperties = processSchema(def.valueType, ctx, { ...params, path: [...params.path, "additionalProperties"] });
  }
  const keyValues = keyType._zod.values;
  const omittableOnInput = ctx.io === "input" && inputOptin(def.valueType) !== void 0;
  if (keyValues && !def.partial && !omittableOnInput) {
    const validKeyValues = [...keyValues].filter((v) => typeof v === "string" || typeof v === "number");
    if (validKeyValues.length > 0) {
      json.required = validKeyValues.map(String);
    }
  }
};
var nullableProcessor = (schema, ctx, json, params) => {
  const def = schema._zod.def;
  const inner = processSchema(def.innerType, ctx, params);
  const seen = ctx.seen.get(schema);
  if (ctx.target === "openapi-3.0") {
    seen.ref = def.innerType;
    json.nullable = true;
  } else {
    json.anyOf = [inner, { type: "null" }];
  }
};
var nonoptionalProcessor = (schema, ctx, _json, params) => {
  const def = schema._zod.def;
  processSchema(def.innerType, ctx, params);
  const seen = ctx.seen.get(schema);
  seen.ref = def.innerType;
};
var UNREPRESENTABLE_DEFAULT = /* @__PURE__ */ Symbol();
function serializeDefaultValue(value, schema, ctx, json, params) {
  let unrepresentable = false;
  const serialized = JSON.stringify(value, (_, val) => {
    if (typeof val !== "bigint") return val;
    unrepresentable = true;
    return null;
  });
  if (!unrepresentable) return JSON.parse(serialized);
  handleUnrepresentable(schema, ctx, json, params, "BigInt defaults cannot be represented in JSON Schema");
  return UNREPRESENTABLE_DEFAULT;
}
var defaultProcessor = (schema, ctx, json, params) => {
  const def = schema._zod.def;
  processSchema(def.innerType, ctx, params);
  const seen = ctx.seen.get(schema);
  seen.ref = def.innerType;
  const value = serializeDefaultValue(def.defaultValue, schema, ctx, json, params);
  if (value !== UNREPRESENTABLE_DEFAULT) json.default = value;
};
var prefaultProcessor = (schema, ctx, json, params) => {
  const def = schema._zod.def;
  processSchema(def.innerType, ctx, params);
  const seen = ctx.seen.get(schema);
  seen.ref = def.innerType;
  if (ctx.io !== "input") return;
  const value = serializeDefaultValue(def.defaultValue, schema, ctx, json, params);
  if (value !== UNREPRESENTABLE_DEFAULT) json._prefault = value;
};
var catchProcessor = (schema, ctx, json, params) => {
  const def = schema._zod.def;
  processSchema(def.innerType, ctx, params);
  const seen = ctx.seen.get(schema);
  seen.ref = def.innerType;
  let catchValue;
  try {
    catchValue = def.catchValue(void 0);
  } catch {
    handleUnrepresentable(schema, ctx, json, params, "Dynamic catch values are not supported in JSON Schema");
    return;
  }
  json.default = catchValue;
};
var pipeProcessor = (schema, ctx, _json, params) => {
  const def = schema._zod.def;
  const inIsTransform = def.in._zod.traits.has("$ZodTransform");
  const innerType = ctx.io === "input" ? inIsTransform ? def.out : def.in : def.out;
  processSchema(innerType, ctx, params);
  const seen = ctx.seen.get(schema);
  seen.ref = innerType;
};
var readonlyProcessor = (schema, ctx, json, params) => {
  const def = schema._zod.def;
  processSchema(def.innerType, ctx, params);
  const seen = ctx.seen.get(schema);
  seen.ref = def.innerType;
  json.readOnly = true;
};
var optionalProcessor = (schema, ctx, _json, params) => {
  const def = schema._zod.def;
  processSchema(def.innerType, ctx, params);
  const seen = ctx.seen.get(schema);
  seen.ref = def.innerType;
};
var _installedErrorProtos = new WeakSet([Object.prototype, Error.prototype]);
function _lazyMethod(proto, key, make) {
  Object.defineProperty(proto, key, { configurable: true, enumerable: false, get() {
    const value = make(this);
    Object.defineProperty(this, key, { value, configurable: true, writable: true });
    return value;
  }, set(value) {
    Object.defineProperty(this, key, { value, configurable: true, writable: true });
  } });
}
var initializer2 = (inst, issues) => {
  $ZodError.init(inst, issues);
  inst.name = "ZodError";
  const proto = Object.getPrototypeOf(inst);
  if (_installedErrorProtos.has(proto)) return;
  _installedErrorProtos.add(proto);
  _lazyMethod(proto, "format", (self) => (mapper) => formatError(self, mapper));
  _lazyMethod(proto, "flatten", (self) => (mapper) => flattenError(self, mapper));
  _lazyMethod(proto, "addIssue", (self) => (issue2) => {
    self.issues.push(issue2);
    self.message = JSON.stringify(self.issues, jsonStringifyReplacer, 2);
  });
  _lazyMethod(proto, "addIssues", (self) => (issues2) => {
    self.issues.push(...issues2);
    self.message = JSON.stringify(self.issues, jsonStringifyReplacer, 2);
  });
  Object.defineProperty(proto, "isEmpty", { configurable: true, enumerable: false, get() {
    return this.issues.length === 0;
  } });
};
var ZodRealError = $constructor("ZodError", initializer2, void 0, { Parent: Error });
var parse = _parse(ZodRealError);
var parseAsync = _parseAsync(ZodRealError);
var safeParse2 = _safeParse(ZodRealError);
var safeParseAsync = _safeParseAsync(ZodRealError);
var encode = _encode(ZodRealError);
var decode = _decode(ZodRealError);
var encodeAsync = _encodeAsync(ZodRealError);
var decodeAsync = _decodeAsync(ZodRealError);
var safeEncode = _safeEncode(ZodRealError);
var safeDecode2 = _safeDecode(ZodRealError);
var safeEncodeAsync = _safeEncodeAsync(ZodRealError);
var safeDecodeAsync = _safeDecodeAsync(ZodRealError);
function _ensureDefaultLocale() {
  if (!globalConfig.localeError) config(en_default());
}
function _ensureDefaultMemoizer() {
  if (!globalConfig.memoizer) config({ memoizer: memoizer() });
}
var ZodType = $constructor("ZodType", (inst, def) => {
  _ensureDefaultLocale();
  $ZodType.init(inst, def);
  inst.def = def;
  inst.type = def.type;
  return inst;
}, { check(...chks) {
  const def = this.def;
  return this.clone(util_exports.mergeDefs(def, { checks: [...def.checks ?? [], ...chks.map((ch) => typeof ch === "function" ? { _zod: { check: ch, def: { check: "custom" }, onattach: [] } } : ch)] }), { parent: true });
}, with(...chks) {
  return this.check(...chks);
}, clone(def, params) {
  return clone(this, def, params);
}, brand() {
  return this;
}, register(reg, meta2) {
  reg.add(this, meta2);
  return this;
}, refine(check, params) {
  return this.check(refine(check, params));
}, superRefine(refinement, params) {
  return this.check(superRefine(refinement, params));
}, overwrite(fn) {
  return this.check(_overwrite(fn));
}, optional() {
  return optional(this);
}, exactOptional() {
  return exactOptional(this);
}, nullable() {
  return nullable(this);
}, nullish() {
  return optional(nullable(this));
}, nonoptional(params) {
  return nonoptional(this, params);
}, array() {
  return array(this);
}, or(arg) {
  return union([this, arg]);
}, and(arg) {
  return intersection(this, arg);
}, transform(tx) {
  return pipe(this, transform(tx));
}, default(d) {
  return _default(this, d);
}, prefault(d) {
  return prefault(this, d);
}, catch(params) {
  return _catch(this, params);
}, pipe(target) {
  return pipe(this, target);
}, readonly() {
  return readonly(this);
}, describe(description) {
  const cl = this.clone();
  globalRegistry.add(cl, { description });
  return cl;
}, meta(...args) {
  if (args.length === 0) return globalRegistry.get(this);
  const cl = this.clone();
  globalRegistry.add(cl, args[0]);
  return cl;
}, isOptional() {
  return this.safeParse(void 0).success;
}, isNullable() {
  return this.safeParse(null).success;
}, apply(fn, ...args) {
  return args.length === 0 ? fn(this) : fn(this, ...args);
}, get "~standard"() {
  return util_exports.hide(this, "~standard", { ...standardProps(this), jsonSchema: { input: createStandardJSONSchemaMethod(this, "input"), output: createStandardJSONSchemaMethod(this, "output") } });
}, set "~standard"(value) {
  util_exports.own(this, "~standard", value);
}, parse: function _parse2(data, params) {
  return parse(this, data, params, { callee: _parse2 });
}, parseAsync: async function _parseAsync2(data, params) {
  return await parseAsync(this, data, params, { callee: _parseAsync2 });
}, safeParse(data, params) {
  return safeParse2(this, data, params);
}, async safeParseAsync(data, params) {
  return safeParseAsync(this, data, params);
}, get spa() {
  return this?.safeParseAsync;
}, set spa(value) {
  util_exports.own(this, "spa", value);
}, validate(data, params) {
  return validate(this, data, params);
}, validateAsync(data, params) {
  return validateAsync(this, data, params);
}, encode: function _encode2(data, params) {
  return encode(this, data, params, { callee: _encode2 });
}, decode: function _decode2(data, params) {
  return decode(this, data, params, { callee: _decode2 });
}, encodeAsync: async function _encodeAsync2(data, params) {
  return await encodeAsync(this, data, params, { callee: _encodeAsync2 });
}, decodeAsync: async function _decodeAsync2(data, params) {
  return await decodeAsync(this, data, params, { callee: _decodeAsync2 });
}, safeEncode(data, params) {
  return safeEncode(this, data, params);
}, safeDecode(data, params) {
  return safeDecode2(this, data, params);
}, async safeEncodeAsync(data, params) {
  return safeEncodeAsync(this, data, params);
}, async safeDecodeAsync(data, params) {
  return safeDecodeAsync(this, data, params);
}, toJSONSchema(params) {
  return createToJSONSchemaMethod(this, {})(params);
}, get description() {
  return globalRegistry.get(this)?.description;
}, get _def() {
  return this._zod.def;
} });
var _ZodString = $constructor("_ZodString", (inst, def) => {
  $ZodString.init(inst, def);
  ZodType.init(inst, def);
  inst._zod.processJSONSchema = (ctx, json, params) => stringProcessor(inst, ctx, json, params);
}, util_exports.derived({ format: (inst) => aggregateChecks(inst).format ?? null, minLength: (inst) => aggregateChecks(inst).minimum ?? null, maxLength: (inst) => aggregateChecks(inst).maximum ?? null }, { regex(...args) {
  return this.check(_regex(...args));
}, includes(...args) {
  return this.check(_includes(...args));
}, startsWith(...args) {
  return this.check(_startsWith(...args));
}, endsWith(...args) {
  return this.check(_endsWith(...args));
}, min(...args) {
  return this.check(_minLength(...args));
}, max(...args) {
  return this.check(_maxLength(...args));
}, length(...args) {
  return this.check(_length(...args));
}, nonempty(...args) {
  return this.check(_minLength(1, ...args));
}, lowercase(params) {
  return this.check(_lowercase(params));
}, uppercase(params) {
  return this.check(_uppercase(params));
}, trim() {
  return this.check(_trim());
}, normalize(...args) {
  return this.check(_normalize(...args));
}, toLowerCase() {
  return this.check(_toLowerCase());
}, toUpperCase() {
  return this.check(_toUpperCase());
}, slugify() {
  return this.check(_slugify());
} }));
var ZodString = $constructor("ZodString", (inst, def) => {
  $ZodString.init(inst, def);
  _ZodString.init(inst, def);
}, { email(params) {
  return this.check(_email(ZodEmail, params));
}, url(params) {
  return this.check(_url(ZodURL, params));
}, jwt(params) {
  return this.check(_jwt(ZodJWT, params));
}, emoji(params) {
  return this.check(_emoji2(ZodEmoji, params));
}, guid(params) {
  return this.check(_guid(ZodGUID, params));
}, uuid(params) {
  return this.check(_uuid(ZodUUID, params));
}, uuidv4(params) {
  return this.check(_uuidv4(ZodUUID, params));
}, uuidv6(params) {
  return this.check(_uuidv6(ZodUUID, params));
}, uuidv7(params) {
  return this.check(_uuidv7(ZodUUID, params));
}, nanoid(params) {
  return this.check(_nanoid(ZodNanoID, params));
}, cuid(params) {
  return this.check(_cuid(ZodCUID, params));
}, cuid2(params) {
  return this.check(_cuid2(ZodCUID2, params));
}, ulid(params) {
  return this.check(_ulid(ZodULID, params));
}, base64(params) {
  return this.check(_base64(ZodBase64, params));
}, base64url(params) {
  return this.check(_base64url(ZodBase64URL, params));
}, xid(params) {
  return this.check(_xid(ZodXID, params));
}, ksuid(params) {
  return this.check(_ksuid(ZodKSUID, params));
}, ipv4(params) {
  return this.check(_ipv4(ZodIPv4, params));
}, ipv6(params) {
  return this.check(_ipv6(ZodIPv6, params));
}, cidrv4(params) {
  return this.check(_cidrv4(ZodCIDRv4, params));
}, cidrv6(params) {
  return this.check(_cidrv6(ZodCIDRv6, params));
}, e164(params) {
  return this.check(_e164(ZodE164, params));
}, datetime(params) {
  return this.check(_isoDateTime(ZodISODateTime, params));
}, date(params) {
  return this.check(_isoDate(ZodISODate, params));
}, time(params) {
  return this.check(_isoTime(ZodISOTime, params));
}, duration(params) {
  return this.check(_isoDuration(ZodISODuration, params));
} });
function string2(params) {
  return _string(ZodString, params);
}
var ZodStringFormat = $constructor("ZodStringFormat", (inst, def) => {
  $ZodStringFormat.init(inst, def);
  _ZodString.init(inst, def);
});
var ZodISODateTime = $constructor("ZodISODateTime", (inst, def) => {
  $ZodISODateTime.init(inst, def);
  ZodStringFormat.init(inst, def);
});
var ZodISODate = $constructor("ZodISODate", (inst, def) => {
  $ZodISODate.init(inst, def);
  ZodStringFormat.init(inst, def);
});
var ZodISOTime = $constructor("ZodISOTime", (inst, def) => {
  $ZodISOTime.init(inst, def);
  ZodStringFormat.init(inst, def);
});
var ZodISODuration = $constructor("ZodISODuration", (inst, def) => {
  $ZodISODuration.init(inst, def);
  ZodStringFormat.init(inst, def);
});
var ZodEmail = $constructor("ZodEmail", (inst, def) => {
  $ZodEmail.init(inst, def);
  ZodStringFormat.init(inst, def);
});
var ZodGUID = $constructor("ZodGUID", (inst, def) => {
  $ZodGUID.init(inst, def);
  ZodStringFormat.init(inst, def);
});
var ZodUUID = $constructor("ZodUUID", (inst, def) => {
  $ZodUUID.init(inst, def);
  ZodStringFormat.init(inst, def);
});
var ZodURL = $constructor("ZodURL", (inst, def) => {
  $ZodURL.init(inst, def);
  ZodStringFormat.init(inst, def);
});
var ZodEmoji = $constructor("ZodEmoji", (inst, def) => {
  $ZodEmoji.init(inst, def);
  ZodStringFormat.init(inst, def);
});
var ZodNanoID = $constructor("ZodNanoID", (inst, def) => {
  $ZodNanoID.init(inst, def);
  ZodStringFormat.init(inst, def);
});
var ZodCUID = $constructor("ZodCUID", (inst, def) => {
  $ZodCUID.init(inst, def);
  ZodStringFormat.init(inst, def);
});
var ZodCUID2 = $constructor("ZodCUID2", (inst, def) => {
  $ZodCUID2.init(inst, def);
  ZodStringFormat.init(inst, def);
});
var ZodULID = $constructor("ZodULID", (inst, def) => {
  $ZodULID.init(inst, def);
  ZodStringFormat.init(inst, def);
});
var ZodXID = $constructor("ZodXID", (inst, def) => {
  $ZodXID.init(inst, def);
  ZodStringFormat.init(inst, def);
});
var ZodKSUID = $constructor("ZodKSUID", (inst, def) => {
  $ZodKSUID.init(inst, def);
  ZodStringFormat.init(inst, def);
});
var ZodIPv4 = $constructor("ZodIPv4", (inst, def) => {
  $ZodIPv4.init(inst, def);
  ZodStringFormat.init(inst, def);
});
var ZodIPv6 = $constructor("ZodIPv6", (inst, def) => {
  $ZodIPv6.init(inst, def);
  ZodStringFormat.init(inst, def);
});
var ZodCIDRv4 = $constructor("ZodCIDRv4", (inst, def) => {
  $ZodCIDRv4.init(inst, def);
  ZodStringFormat.init(inst, def);
});
var ZodCIDRv6 = $constructor("ZodCIDRv6", (inst, def) => {
  $ZodCIDRv6.init(inst, def);
  ZodStringFormat.init(inst, def);
});
var ZodBase64 = $constructor("ZodBase64", (inst, def) => {
  $ZodBase64.init(inst, def);
  ZodStringFormat.init(inst, def);
});
var ZodBase64URL = $constructor("ZodBase64URL", (inst, def) => {
  $ZodBase64URL.init(inst, def);
  ZodStringFormat.init(inst, def);
});
var ZodE164 = $constructor("ZodE164", (inst, def) => {
  $ZodE164.init(inst, def);
  ZodStringFormat.init(inst, def);
});
var ZodJWT = $constructor("ZodJWT", (inst, def) => {
  $ZodJWT.init(inst, def);
  ZodStringFormat.init(inst, def);
});
var ZodNumber = $constructor("ZodNumber", (inst, def) => {
  $ZodNumber.init(inst, def);
  ZodType.init(inst, def);
  inst._zod.processJSONSchema = (ctx, json, params) => numberProcessor(inst, ctx, json, params);
  inst.isFinite = true;
}, util_exports.derived({ minValue: (inst) => {
  const { minimum, exclusiveMinimum } = aggregateChecks(inst);
  return Math.max(minimum ?? Number.NEGATIVE_INFINITY, exclusiveMinimum ?? Number.NEGATIVE_INFINITY);
}, maxValue: (inst) => {
  const { maximum, exclusiveMaximum } = aggregateChecks(inst);
  return Math.min(maximum ?? Number.POSITIVE_INFINITY, exclusiveMaximum ?? Number.POSITIVE_INFINITY);
}, isInt: (inst) => {
  const { isInt, multipleOf } = aggregateChecks(inst);
  return !!isInt || !!multipleOf?.some(Number.isSafeInteger);
}, format: (inst) => aggregateChecks(inst).format ?? null }, { gt(value, params) {
  return this.check(_gt(value, params));
}, gte(value, params) {
  return this.check(_gte(value, params));
}, min(value, params) {
  return this.check(_gte(value, params));
}, lt(value, params) {
  return this.check(_lt(value, params));
}, lte(value, params) {
  return this.check(_lte(value, params));
}, max(value, params) {
  return this.check(_lte(value, params));
}, int(params) {
  return this.check(int(params));
}, safe(params) {
  return this.check(int(params));
}, positive(params) {
  return this.check(_gt(0, params));
}, nonnegative(params) {
  return this.check(_gte(0, params));
}, negative(params) {
  return this.check(_lt(0, params));
}, nonpositive(params) {
  return this.check(_lte(0, params));
}, multipleOf(value, params) {
  return this.check(_multipleOf(value, params));
}, step(value, params) {
  return this.check(_multipleOf(value, params));
}, finite() {
  return this;
} }));
function number2(params) {
  return _number(ZodNumber, params);
}
var ZodNumberFormat = $constructor("ZodNumberFormat", (inst, def) => {
  $ZodNumberFormat.init(inst, def);
  ZodNumber.init(inst, def);
});
function int(params) {
  return _int(ZodNumberFormat, params);
}
var ZodBoolean = $constructor("ZodBoolean", (inst, def) => {
  $ZodBoolean.init(inst, def);
  ZodType.init(inst, def);
  inst._zod.processJSONSchema = (ctx, json, params) => booleanProcessor(inst, ctx, json, params);
});
function boolean2(params) {
  return _boolean(ZodBoolean, params);
}
var ZodNull = $constructor("ZodNull", (inst, def) => {
  $ZodNull.init(inst, def);
  ZodType.init(inst, def);
  inst._zod.processJSONSchema = (ctx, json, params) => nullProcessor(inst, ctx, json, params);
});
function _null3(params) {
  return _null2(ZodNull, params);
}
var ZodUnknown = $constructor("ZodUnknown", (inst, def) => {
  $ZodUnknown.init(inst, def);
  ZodType.init(inst, def);
  inst._zod.processJSONSchema = (ctx, json, params) => unknownProcessor(inst, ctx, json, params);
});
function unknown() {
  return _unknown(ZodUnknown);
}
var ZodNever = $constructor("ZodNever", (inst, def) => {
  $ZodNever.init(inst, def);
  ZodType.init(inst, def);
  inst._zod.processJSONSchema = (ctx, json, params) => neverProcessor(inst, ctx, json, params);
});
function never(params) {
  return _never(ZodNever, params);
}
var ZodArray = $constructor("ZodArray", (inst, def) => {
  _ensureDefaultMemoizer();
  $ZodArray.init(inst, def);
  ZodType.init(inst, def);
  inst._zod.processJSONSchema = (ctx, json, params) => arrayProcessor(inst, ctx, json, params);
  inst.element = def.element;
}, { min(n, params) {
  return this.check(_minLength(n, params));
}, nonempty(params) {
  return this.check(_minLength(1, params));
}, max(n, params) {
  return this.check(_maxLength(n, params));
}, length(n, params) {
  return this.check(_length(n, params));
}, unwrap() {
  return this.element;
} });
function array(element, params) {
  return _array(ZodArray, element, params);
}
var ZodObject = $constructor("ZodObject", (inst, def) => {
  _ensureDefaultMemoizer();
  $ZodObjectJIT.init(inst, def);
  ZodType.init(inst, def);
  inst._zod.processJSONSchema = (ctx, json, params) => objectProcessor(inst, ctx, json, params);
  util_exports.installLazyProp(inst, "shape", (self) => self._zod.def.shape, false);
}, { keyof() {
  return _enum(Object.keys(this._zod.def.shape));
}, catchall(catchall) {
  return this.clone(util_exports.mergeDefs(this._zod.def, { catchall }));
}, passthrough() {
  return this.clone(util_exports.mergeDefs(this._zod.def, { catchall: unknown() }));
}, loose() {
  return this.clone(util_exports.mergeDefs(this._zod.def, { catchall: unknown() }));
}, strict() {
  return this.clone(util_exports.mergeDefs(this._zod.def, { catchall: never() }));
}, strip() {
  return this.clone(util_exports.mergeDefs(this._zod.def, { catchall: void 0 }));
}, extend(incoming) {
  return util_exports.extend(this, incoming);
}, safeExtend(incoming) {
  return util_exports.safeExtend(this, incoming);
}, merge(other) {
  return util_exports.merge(this, other);
}, pick(mask) {
  return util_exports.pick(this, mask);
}, omit(mask) {
  return util_exports.omit(this, mask);
}, partial(...args) {
  return util_exports.partial(ZodOptional, this, args[0]);
}, exactPartial(...args) {
  return util_exports.partial(ZodExactOptional, this, args[0], "exactPartial");
}, required(...args) {
  return util_exports.required(ZodNonOptional, this, args[0]);
} });
function object(shape, params) {
  const def = { type: "object", shape: shape ?? {}, ...util_exports.normalizeParams(params) };
  return new ZodObject(def);
}
function looseObject(shape, params) {
  return new ZodObject({ type: "object", shape, catchall: unknown(), ...util_exports.normalizeParams(params) });
}
var ZodUnion = $constructor("ZodUnion", (inst, def) => {
  $ZodUnion.init(inst, def);
  ZodType.init(inst, def);
  inst._zod.processJSONSchema = (ctx, json, params) => unionProcessor(inst, ctx, json, params);
  inst.options = def.options;
});
function union(options, params) {
  return new ZodUnion({ type: "union", options, ...util_exports.normalizeParams(params) });
}
var ZodDiscriminatedUnion = $constructor("ZodDiscriminatedUnion", (inst, def) => {
  ZodUnion.init(inst, def);
  $ZodDiscriminatedUnion.init(inst, def);
});
function discriminatedUnion(discriminator, options, params) {
  return new ZodDiscriminatedUnion({ type: "union", options, discriminator, ...util_exports.normalizeParams(params) });
}
var ZodIntersection = $constructor("ZodIntersection", (inst, def) => {
  $ZodIntersection.init(inst, def);
  ZodType.init(inst, def);
  inst._zod.processJSONSchema = (ctx, json, params) => intersectionProcessor(inst, ctx, json, params);
});
function intersection(left, right) {
  return new ZodIntersection({ type: "intersection", left, right });
}
var ZodRecord = $constructor("ZodRecord", (inst, def) => {
  _ensureDefaultMemoizer();
  $ZodRecord.init(inst, def);
  ZodType.init(inst, def);
  inst._zod.processJSONSchema = (ctx, json, params) => recordProcessor(inst, ctx, json, params);
  inst.keyType = def.keyType;
  inst.valueType = def.valueType;
});
function record(keyType, valueType, params) {
  if (!valueType || !valueType._zod) {
    return new ZodRecord({ type: "record", keyType: string2(), valueType: keyType, ...util_exports.normalizeParams(valueType) });
  }
  return new ZodRecord({ type: "record", keyType, valueType, ...util_exports.normalizeParams(params) });
}
var ZodEnum = $constructor("ZodEnum", (inst, def) => {
  $ZodEnum.init(inst, def);
  ZodType.init(inst, def);
  inst._zod.processJSONSchema = (ctx, json, params) => enumProcessor(inst, ctx, json, params);
  inst.enum = def.entries;
  inst.options = [...inst._zod.values];
  const keys = new Set(Object.keys(def.entries));
  inst.extract = (values, params) => {
    const newEntries = {};
    for (const value of values) {
      if (keys.has(value)) {
        newEntries[value] = def.entries[value];
      } else throw new Error(`Key ${value} not found in enum`);
    }
    return new ZodEnum({ ...def, checks: [], ...util_exports.normalizeParams(params), entries: newEntries });
  };
  inst.exclude = (values, params) => {
    const newEntries = { ...def.entries };
    for (const value of values) {
      if (keys.has(value)) {
        delete newEntries[value];
      } else throw new Error(`Key ${value} not found in enum`);
    }
    return new ZodEnum({ ...def, checks: [], ...util_exports.normalizeParams(params), entries: newEntries });
  };
});
function _enum(values, params) {
  const entries = Array.isArray(values) ? Object.fromEntries(values.map((v) => [v, v])) : values;
  return new ZodEnum({ type: "enum", entries, ...util_exports.normalizeParams(params) });
}
var ZodLiteral = $constructor("ZodLiteral", (inst, def) => {
  $ZodLiteral.init(inst, def);
  ZodType.init(inst, def);
  inst._zod.processJSONSchema = (ctx, json, params) => literalProcessor(inst, ctx, json, params);
  inst.values = new Set(def.values);
  Object.defineProperty(inst, "value", { get() {
    if (def.values.length > 1) {
      throw new Error("This schema contains multiple valid literal values. Use `.values` instead.");
    }
    return def.values[0];
  } });
});
function literal(value, params) {
  return new ZodLiteral({ type: "literal", values: Array.isArray(value) ? value : [value], ...util_exports.normalizeParams(params) });
}
var ZodTransform = $constructor("ZodTransform", (inst, def) => {
  _ensureDefaultMemoizer();
  $ZodTransform.init(inst, def);
  ZodType.init(inst, def);
  inst._zod.processJSONSchema = (ctx, json, params) => transformProcessor(inst, ctx, json, params);
  inst._zod.parse = (payload, _ctx) => {
    if (_ctx.direction === "backward") {
      throw new $ZodEncodeError(inst.constructor.name);
    }
    payload.addIssue = (issue2) => {
      if (typeof issue2 === "string") {
        payload.issues.push(util_exports.issue(issue2, payload.value, def));
      } else {
        const _issue = issue2;
        if (_issue.fatal) _issue.continue = false;
        _issue.code ?? (_issue.code = "custom");
        if (!("input" in _issue)) _issue.input = payload.value;
        _issue.inst ?? (_issue.inst = inst);
        payload.issues.push(util_exports.issue(_issue));
      }
    };
    const output = def.transform(payload.value, payload);
    if (output instanceof Promise) {
      return output.then((output2) => {
        payload.value = output2;
        return payload;
      });
    }
    payload.value = output;
    return payload;
  };
});
function transform(fn) {
  return new ZodTransform({ type: "transform", transform: fn });
}
var ZodOptional = $constructor("ZodOptional", (inst, def) => {
  $ZodOptional.init(inst, def);
  ZodType.init(inst, def);
  inst._zod.processJSONSchema = (ctx, json, params) => optionalProcessor(inst, ctx, json, params);
  inst.unwrap = () => inst._zod.def.innerType;
});
function optional(innerType) {
  return new ZodOptional({ type: "optional", innerType });
}
var ZodExactOptional = $constructor("ZodExactOptional", (inst, def) => {
  $ZodExactOptional.init(inst, def);
  ZodType.init(inst, def);
  inst._zod.processJSONSchema = (ctx, json, params) => optionalProcessor(inst, ctx, json, params);
  inst.unwrap = () => inst._zod.def.innerType;
});
function exactOptional(innerType) {
  return new ZodExactOptional({ type: "optional", innerType });
}
var ZodNullable = $constructor("ZodNullable", (inst, def) => {
  $ZodNullable.init(inst, def);
  ZodType.init(inst, def);
  inst._zod.processJSONSchema = (ctx, json, params) => nullableProcessor(inst, ctx, json, params);
  inst.unwrap = () => inst._zod.def.innerType;
});
function nullable(innerType) {
  return new ZodNullable({ type: "nullable", innerType });
}
var ZodDefault = $constructor("ZodDefault", (inst, def) => {
  $ZodDefault.init(inst, def);
  ZodType.init(inst, def);
  inst._zod.processJSONSchema = (ctx, json, params) => defaultProcessor(inst, ctx, json, params);
  inst.unwrap = () => inst._zod.def.innerType;
  inst.removeDefault = inst.unwrap;
});
function _default(innerType, defaultValue) {
  return new ZodDefault({ type: "default", innerType, get defaultValue() {
    return typeof defaultValue === "function" ? defaultValue() : util_exports.shallowClone(defaultValue);
  } });
}
var ZodPrefault = $constructor("ZodPrefault", (inst, def) => {
  $ZodPrefault.init(inst, def);
  ZodType.init(inst, def);
  inst._zod.processJSONSchema = (ctx, json, params) => prefaultProcessor(inst, ctx, json, params);
  inst.unwrap = () => inst._zod.def.innerType;
});
function prefault(innerType, defaultValue) {
  return new ZodPrefault({ type: "prefault", innerType, get defaultValue() {
    return typeof defaultValue === "function" ? defaultValue() : util_exports.shallowClone(defaultValue);
  } });
}
var ZodNonOptional = $constructor("ZodNonOptional", (inst, def) => {
  $ZodNonOptional.init(inst, def);
  ZodType.init(inst, def);
  inst._zod.processJSONSchema = (ctx, json, params) => nonoptionalProcessor(inst, ctx, json, params);
  inst.unwrap = () => inst._zod.def.innerType;
});
function nonoptional(innerType, params) {
  return new ZodNonOptional({ type: "nonoptional", innerType, ...util_exports.normalizeParams(params) });
}
var ZodCatch = $constructor("ZodCatch", (inst, def) => {
  $ZodCatch.init(inst, def);
  ZodType.init(inst, def);
  inst._zod.processJSONSchema = (ctx, json, params) => catchProcessor(inst, ctx, json, params);
  inst.unwrap = () => inst._zod.def.innerType;
  inst.removeCatch = inst.unwrap;
});
function _catch(innerType, catchValue) {
  return new ZodCatch({ type: "catch", innerType, catchValue: typeof catchValue === "function" ? catchValue : util_exports.constantCatch(catchValue) });
}
var ZodPipe = $constructor("ZodPipe", (inst, def) => {
  $ZodPipe.init(inst, def);
  ZodType.init(inst, def);
  inst._zod.processJSONSchema = (ctx, json, params) => pipeProcessor(inst, ctx, json, params);
  inst.in = def.in;
  inst.out = def.out;
});
function pipe(in_, out) {
  return new ZodPipe({ type: "pipe", in: in_, out });
}
var ZodPreprocess = $constructor("ZodPreprocess", (inst, def) => {
  ZodPipe.init(inst, def);
  $ZodPreprocess.init(inst, def);
});
var ZodReadonly = $constructor("ZodReadonly", (inst, def) => {
  $ZodReadonly.init(inst, def);
  ZodType.init(inst, def);
  inst._zod.processJSONSchema = (ctx, json, params) => readonlyProcessor(inst, ctx, json, params);
  inst.unwrap = () => inst._zod.def.innerType;
});
function readonly(innerType) {
  return new ZodReadonly({ type: "readonly", innerType });
}
var ZodCustom = $constructor("ZodCustom", (inst, def) => {
  $ZodCustom.init(inst, def);
  ZodType.init(inst, def);
  inst._zod.processJSONSchema = (ctx, json, params) => customProcessor(inst, ctx, json, params);
});
function custom(fn, _params) {
  return _custom(ZodCustom, fn ?? (() => true), _params);
}
function refine(fn, _params = {}) {
  return _refine(ZodCustom, fn, _params);
}
function superRefine(fn, params) {
  return _superRefine(fn, params);
}
function preprocess(fn, schema) {
  return new ZodPreprocess({ type: "pipe", in: transform(fn), out: schema });
}
var FeishuBrandSchema = _enum(["feishu", "lark"]);
var FeishuChatListenModeSchema = _enum(["mentions", "all"]);
var FeishuOtherChatsPolicySchema = _enum(["none", "mentions", "all"]);
var FeishuItemTopicNewThreadModeSchema = _enum(["route_and_reuse", "create_item"]);
var FEISHU_BRANDS = ["feishu", "lark"];
var FEISHU_CHAT_LISTEN_MODES = ["mentions", "all"];
var FEISHU_OTHER_CHATS_POLICIES = ["none", "mentions", "all"];
var FEISHU_ITEM_TOPIC_NEW_THREAD_MODES = ["route_and_reuse", "create_item"];
var FEISHU_ACK_EMOJI_PRESETS = ["OnIt", "Typing", "THINKING", "DONE", "SMILE", "none"];
var BOT_FEISHU_MAX_CHATS = 200;
var BOT_FEISHU_MAX_OPEN_IDS = 100;
var FeishuChatRuleSchema = object({ chatId: string2().trim().min(1).max(128), name: string2().trim().min(1).max(200).optional(), listen: FeishuChatListenModeSchema.default("mentions"), allowProactiveWrites: boolean2().optional() }).strict();
var FeishuItemTopicsConfigSchema = object({ enabled: boolean2().default(false), chatId: string2().trim().min(1).max(128).optional(), chatName: string2().trim().min(1).max(200).optional(), newTopicMode: FeishuItemTopicNewThreadModeSchema.default("route_and_reuse") }).strict();
var BotFeishuConfigSchema = object({ appId: string2().trim().min(1).max(128), brand: FeishuBrandSchema.default("feishu"), enabled: boolean2().default(false), directMessages: boolean2().default(true), chats: array(FeishuChatRuleSchema).max(BOT_FEISHU_MAX_CHATS).default([]), otherChats: FeishuOtherChatsPolicySchema.default("none"), activeTopicHours: number2().min(0).max(720).default(24), allowProactiveWrites: boolean2().default(false), readOnlyMode: boolean2().default(false), ownerOpenIds: array(string2().trim().min(1).max(128)).max(BOT_FEISHU_MAX_OPEN_IDS).default([]), allowedBotIds: array(string2().trim().min(1).max(128)).max(BOT_FEISHU_MAX_OPEN_IDS).default([]), botOpenId: string2().trim().min(1).max(128).optional(), botName: string2().trim().min(1).max(200).optional(), ackEmoji: string2().trim().min(1).max(64).default("OnIt"), defaultInboundLaneId: string2().trim().min(1).max(128).optional(), itemTopics: FeishuItemTopicsConfigSchema.optional() }).strict();
var BOT_FEISHU_MAX_RECENT_SENDERS = 20;
var FEISHU_CARD_MAX_BYTES = 256 * 1024;
function isRecord(value) {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}
function isFeishuNativeCard(value) {
  return isRecord(value) && value.schema === "2.0";
}
var FEISHU_CARD_CALLBACK_KINDS = ["prompt", "choice", "custom_action", "custom_form", "item_ask"];
var VALID_CALLBACK_KINDS = new Set(FEISHU_CARD_CALLBACK_KINDS);
function validateCallbackValuesRecursive(node2, path3, issues) {
  if (issues.length >= 10 || node2 === null || node2 === void 0 || typeof node2 !== "object") {
    return;
  }
  if (Array.isArray(node2)) {
    for (let index = 0; index < node2.length; index += 1) {
      validateCallbackValuesRecursive(node2[index], `${path3}[${index}]`, issues);
    }
    return;
  }
  if (!isRecord(node2)) {
    return;
  }
  if (node2.type === "callback" && "value" in node2) {
    const val = node2.value;
    if (!isRecord(val)) {
      issues.push(`${path3}.value: callback value must be a JSON object`);
    } else {
      if (val.v !== void 0 && val.v !== 1) {
        issues.push(`${path3}.value.v: callback contract version must be 1`);
      }
      if (val.kind !== void 0 && (typeof val.kind !== "string" || !VALID_CALLBACK_KINDS.has(val.kind))) {
        issues.push(`${path3}.value.kind: unsupported callback kind "${String(val.kind)}" (allowed: ${FEISHU_CARD_CALLBACK_KINDS.join(", ")})`);
      }
    }
  }
  for (const [key, child] of Object.entries(node2)) {
    if (child && typeof child === "object") {
      validateCallbackValuesRecursive(child, `${path3}.${key}`, issues);
    }
  }
}
function validateFeishuNativeCard(input) {
  if (!isRecord(input)) {
    return { ok: false, issues: ["card: expected a JSON object"] };
  }
  const issues = [];
  if (input.schema !== "2.0") {
    issues.push('card.schema: must be "2.0" for native Feishu Card 2.0 payloads');
  }
  if (input.body !== void 0 && !isRecord(input.body)) {
    issues.push("card.body: must be an object when present");
  }
  if (isRecord(input.body) && input.body.elements !== void 0 && !Array.isArray(input.body.elements)) {
    issues.push("card.body.elements: must be an array");
  }
  if (input.header !== void 0 && !isRecord(input.header)) {
    issues.push("card.header: must be an object when present");
  }
  let serialized = "";
  try {
    serialized = JSON.stringify(input);
  } catch {
    return { ok: false, issues: ["card: could not serialize card payload to JSON"] };
  }
  const bytes = new TextEncoder().encode(serialized).byteLength;
  if (bytes > FEISHU_CARD_MAX_BYTES) {
    issues.push(`card: serialized size (${bytes} bytes) exceeds 256 KiB (${FEISHU_CARD_MAX_BYTES} bytes)`);
  }
  validateCallbackValuesRecursive(input, "card", issues);
  if (issues.length > 0) {
    return { ok: false, issues };
  }
  if (!isFeishuNativeCard(input)) {
    return { ok: false, issues: ['card.schema: must be "2.0" for native Feishu card payloads'] };
  }
  return { ok: true, card: input, bytes };
}
var FeishuItemAskCallbackValueSchema = object({ v: literal(1).default(1), kind: literal("item_ask"), itemUid: string2().min(1), questionId: string2().min(1), optionId: string2().min(1).optional(), text: string2().min(1).max(4e3).optional(), chatId: string2().min(1).optional() }).strict();
var FeishuRateLimitConfigSchema = object({ maxPerMinute: number2().int().min(1).max(600).default(12), maxPerHour: number2().int().min(1).max(1e4).default(120) }).strict();
var FeishuMentionBudgetConfigSchema = object({ maxPerTopic: number2().int().min(0).max(100).default(6), minIntervalMs: number2().int().min(0).max(864e5).default(6e5) }).strict();
var FeishuMultiBotRoutingSchema = object({ mode: _enum(["single", "handle"]).default("single"), defaultBotId: string2().trim().min(1).optional(), handles: record(string2().trim().min(1), string2().trim().min(1)).default({}) }).strict();
var FeishuAppConfigSchema = object({ appId: string2().trim().min(1), brand: FeishuBrandSchema.default("feishu"), enabled: boolean2().default(false), botId: string2().trim().min(1).optional(), botOpenId: string2().trim().min(1).optional(), botName: string2().trim().min(1).optional(), multiBotRouting: FeishuMultiBotRoutingSchema.optional(), allowProactiveWrites: boolean2().default(false), readOnlyMode: boolean2().default(false), directMessages: boolean2().default(true), chats: array(FeishuChatRuleSchema).default([]), otherChats: FeishuOtherChatsPolicySchema.default("none"), activeTopicHours: number2().min(0).max(720).default(24), ownerOpenIds: array(string2().trim().min(1)).default([]), allowedUsers: array(string2().trim().min(1)).default([]), allowedBots: array(string2().trim().min(1)).default([]), ackEmoji: string2().trim().min(1).default("OnIt"), defaultInboundLaneId: string2().trim().min(1).optional(), itemTopics: FeishuItemTopicsConfigSchema.optional(), rateLimit: FeishuRateLimitConfigSchema.default({ maxPerMinute: 12, maxPerHour: 120 }), mentionBudget: FeishuMentionBudgetConfigSchema.default({ maxPerTopic: 6, minIntervalMs: 6e5 }) }).strict();
var FeishuAppRegistryEntrySchema = FeishuAppConfigSchema.loose();
var FeishuAppsRegistrySchema = object({ version: literal(1).default(1), defaultAppId: string2().trim().min(1).optional(), apps: record(string2(), FeishuAppRegistryEntrySchema).default({}) }).loose();
function createDefaultAppConfig(input) {
  return FeishuAppConfigSchema.parse({ appId: input.appId, ...input.brand !== void 0 ? { brand: input.brand } : {}, ...input.botId !== void 0 ? { botId: input.botId } : {} });
}
var SLACK_CARD_LIMITS = { maxBlocks: 50, maxTitleChars: 150, maxSubtitleChars: 3e3, maxTextChars: 3e3, maxFields: 10, maxFieldFormattedChars: 2e3, maxTables: 1, maxTableCaptionChars: 150, maxTableColumns: 20, maxTableRows: 100, maxTableChars: 1e4, maxCharts: 2, maxChartTitleChars: 50, maxChartLabelChars: 20, maxChartAxisLabelChars: 50, maxChartPieSegments: 12, maxChartPoints: 20, maxChartSeries: 12, maxImageUrlChars: 3e3, maxImageAltChars: 2e3, maxLinks: 25, maxLinkLabelChars: 75, maxLinkUrlChars: 3e3, maxFallbackTextChars: 39e3, maxIssues: 20 };
var SLACK_CARD_SERIES_CHART_KINDS = ["bar", "line", "area"];
var FEISHU_CARD2_MAX_BYTES = 256 * 1024;
var codePointLength2 = (value) => Array.from(value).length;
function trimmedString(maxChars, label = "value") {
  return string2().transform((value) => value.trim()).superRefine((value, ctx) => {
    const length = codePointLength2(value);
    if (length === 0) {
      ctx.addIssue({ code: "custom", message: `${label} cannot be empty` });
      return;
    }
    if (length > maxChars) {
      ctx.addIssue({ code: "custom", message: `at most ${maxChars} characters (it has ${length})` });
    }
  });
}
function validUrl(protocols, maxChars, protocolHint) {
  return string2().transform((value) => value.trim()).superRefine((value, ctx) => {
    const length = codePointLength2(value);
    if (length === 0) {
      ctx.addIssue({ code: "custom", message: "URL cannot be empty" });
      return;
    }
    if (length > maxChars) {
      ctx.addIssue({ code: "custom", message: `at most ${maxChars} characters (it has ${length})` });
      return;
    }
    let parsed;
    try {
      parsed = new URL(value);
    } catch {
      ctx.addIssue({ code: "custom", message: protocolHint });
      return;
    }
    if (!protocols.includes(parsed.protocol) || parsed.hostname.length === 0) {
      ctx.addIssue({ code: "custom", message: protocolHint });
    }
  });
}
function checkUnique(values, ctx, pathOf, messageOf) {
  const seen = /* @__PURE__ */ new Set();
  for (let i = 0; i < values.length; i++) {
    const value = values[i];
    if (seen.has(value)) {
      ctx.addIssue({ code: "custom", path: pathOf(i), message: messageOf(value) });
    } else {
      seen.add(value);
    }
  }
}
var finiteNumber = number2().refine((value) => Number.isFinite(value), { message: "must be a finite number" });
var fieldSchema = object({ label: trimmedString(SLACK_CARD_LIMITS.maxFieldFormattedChars, "label"), value: trimmedString(SLACK_CARD_LIMITS.maxFieldFormattedChars, "value") }).strict().superRefine((field, ctx) => {
  const formatted = codePointLength2(field.label) + codePointLength2(field.value) + 3;
  if (formatted > SLACK_CARD_LIMITS.maxFieldFormattedChars) {
    ctx.addIssue({ code: "custom", message: `formatted field must be at most ${SLACK_CARD_LIMITS.maxFieldFormattedChars} characters` });
  }
});
var textBlockSchema = object({ type: literal("text"), text: trimmedString(SLACK_CARD_LIMITS.maxTextChars, "text"), muted: literal(true).optional() }).strict();
var fieldsBlockSchema = object({ type: literal("fields"), fields: array(fieldSchema).min(1).max(SLACK_CARD_LIMITS.maxFields) }).strict();
var tableCellSchema = union([string2().transform((value) => value.trim()), finiteNumber]);
var tableBlockSchema = object({ type: literal("table"), caption: trimmedString(SLACK_CARD_LIMITS.maxTableCaptionChars, "caption"), columns: array(trimmedString(SLACK_CARD_LIMITS.maxTableChars, "column header")).min(1).max(SLACK_CARD_LIMITS.maxTableColumns), rows: array(array(tableCellSchema).max(SLACK_CARD_LIMITS.maxTableColumns)).min(1).max(SLACK_CARD_LIMITS.maxTableRows) }).strict().superRefine((table, ctx) => {
  let totalChars = 0;
  for (const column of table.columns) {
    totalChars += codePointLength2(column);
  }
  for (let r = 0; r < table.rows.length; r++) {
    const row = table.rows[r];
    if (row.length !== table.columns.length) {
      ctx.addIssue({ code: "custom", path: ["rows", r], message: `${row.length} cells for ${table.columns.length} columns` });
    }
    for (const cell of row) {
      totalChars += codePointLength2(String(cell));
    }
  }
  if (totalChars > SLACK_CARD_LIMITS.maxTableChars) {
    ctx.addIssue({ code: "custom", message: `table headers and cells must be at most ${SLACK_CARD_LIMITS.maxTableChars} characters total` });
  }
});
var pieSegmentSchema = object({ label: trimmedString(SLACK_CARD_LIMITS.maxChartLabelChars, "label"), value: finiteNumber.refine((value) => value > 0, { message: "must be greater than 0" }) }).strict();
var pieChartSchema = object({ kind: literal("pie"), segments: array(pieSegmentSchema).min(1).max(SLACK_CARD_LIMITS.maxChartPieSegments) }).strict().superRefine((chart, ctx) => {
  checkUnique(chart.segments.map((s) => s.label), ctx, (i) => ["segments", i, "label"], (label) => `duplicate segment label "${label}"`);
});
var seriesSchema = object({ name: trimmedString(SLACK_CARD_LIMITS.maxChartLabelChars, "series name"), values: array(finiteNumber).min(1).max(SLACK_CARD_LIMITS.maxChartPoints) }).strict();
var seriesChartSchema = object({ kind: _enum(SLACK_CARD_SERIES_CHART_KINDS), categories: array(trimmedString(SLACK_CARD_LIMITS.maxChartLabelChars, "category")).min(1).max(SLACK_CARD_LIMITS.maxChartPoints), series: array(seriesSchema).min(1).max(SLACK_CARD_LIMITS.maxChartSeries), xLabel: trimmedString(SLACK_CARD_LIMITS.maxChartAxisLabelChars, "xLabel").optional(), yLabel: trimmedString(SLACK_CARD_LIMITS.maxChartAxisLabelChars, "yLabel").optional() }).strict().superRefine((chart, ctx) => {
  checkUnique(chart.categories, ctx, (i) => ["categories", i], (cat) => `duplicate category "${cat}"`);
  checkUnique(chart.series.map((s) => s.name), ctx, (i) => ["series", i, "name"], (name) => `duplicate series name "${name}"`);
  for (let i = 0; i < chart.series.length; i++) {
    const series = chart.series[i];
    if (series.values.length !== chart.categories.length) {
      ctx.addIssue({ code: "custom", path: ["series", i, "values"], message: `${series.values.length} values for ${chart.categories.length} categories` });
    }
  }
});
var chartBlockSchema = object({ type: literal("chart"), title: trimmedString(SLACK_CARD_LIMITS.maxChartTitleChars, "title"), chart: discriminatedUnion("kind", [pieChartSchema, seriesChartSchema]) }).strict();
var imageBlockSchema = object({ type: literal("image"), url: validUrl(["https:"], SLACK_CARD_LIMITS.maxImageUrlChars, "must start with https://"), alt: trimmedString(SLACK_CARD_LIMITS.maxImageAltChars, "alt") }).strict();
var dividerBlockSchema = object({ type: literal("divider") }).strict();
var linkItemSchema = object({ label: trimmedString(SLACK_CARD_LIMITS.maxLinkLabelChars, "label"), url: validUrl(["https:", "http:"], SLACK_CARD_LIMITS.maxLinkUrlChars, "must be a valid http:// or https:// URL") }).strict();
var linksBlockSchema = object({ type: literal("links"), links: array(linkItemSchema).min(1).max(SLACK_CARD_LIMITS.maxLinks) }).strict();
var SlackCardBlockSchema = discriminatedUnion("type", [textBlockSchema, fieldsBlockSchema, tableBlockSchema, chartBlockSchema, imageBlockSchema, dividerBlockSchema, linksBlockSchema]);
var SlackCardSchema = object({ title: trimmedString(SLACK_CARD_LIMITS.maxTitleChars, "title"), subtitle: trimmedString(SLACK_CARD_LIMITS.maxSubtitleChars, "subtitle").optional(), blocks: array(SlackCardBlockSchema).min(1).max(SLACK_CARD_LIMITS.maxBlocks - 1) }).strict().superRefine((card, ctx) => {
  const compiledBlocks = 1 + (card.subtitle !== void 0 ? 1 : 0) + card.blocks.length;
  if (compiledBlocks > SLACK_CARD_LIMITS.maxBlocks) {
    ctx.addIssue({ code: "custom", path: ["blocks"], message: `card compiles to ${compiledBlocks} blocks; at most ${SLACK_CARD_LIMITS.maxBlocks}` });
  }
  let tables = 0;
  let charts = 0;
  for (let i = 0; i < card.blocks.length; i++) {
    const block = card.blocks[i];
    if (block.type === "table" && ++tables > SLACK_CARD_LIMITS.maxTables) {
      ctx.addIssue({ code: "custom", path: ["blocks", i], message: `at most ${SLACK_CARD_LIMITS.maxTables} table per card` });
    } else if (block.type === "chart" && ++charts > SLACK_CARD_LIMITS.maxCharts) {
      ctx.addIssue({ code: "custom", path: ["blocks", i], message: `at most ${SLACK_CARD_LIMITS.maxCharts} charts per card` });
    }
  }
});
function validateSlackCard(input) {
  const parsed = SlackCardSchema.safeParse(input);
  if (parsed.success) {
    return { ok: true, card: parsed.data };
  }
  const issues = parsed.error.issues.slice(0, SLACK_CARD_LIMITS.maxIssues).map((issue2) => {
    const path3 = issue2.path.join(".") || "card";
    if (issue2.code === "invalid_union" && issue2.path[0] === "blocks" && typeof issue2.path[1] === "number" && typeof input === "object" && input !== null && "blocks" in input && Array.isArray(input.blocks)) {
      const rawBlock = input.blocks[issue2.path[1]];
      if (typeof rawBlock === "object" && rawBlock !== null && "type" in rawBlock && rawBlock.type === "button") {
        return `${path3}: 'button' isn't a SlackCard block; use links, --choice, or native Card 2.0`;
      }
    }
    return `${path3}: ${issue2.message}`;
  });
  return { ok: false, issues };
}
var FeishuCardCallbackValueSchema = object({ v: literal(1), kind: _enum(["choice", "prompt", "custom_action", "custom_form"]), botId: string2().min(1).optional(), convKey: string2().min(1).optional(), promptId: string2().min(1).optional(), optionId: string2().min(1).optional(), choiceId: string2().min(1).optional(), actionId: string2().min(1).optional(), label: string2().min(1).optional(), meta: record(string2(), unknown()).optional() }).strict();
var FeishuCard2HeaderSchema = object({ title: record(string2(), unknown()), subtitle: record(string2(), unknown()).optional(), template: string2().optional(), ud_icon: record(string2(), unknown()).optional(), text_tag_list: array(record(string2(), unknown())).optional() }).passthrough();
var FeishuCard2ConfigSchema = object({ update_multi: boolean2().optional(), width_mode: _enum(["default", "compact", "fill"]).optional(), summary: object({ content: string2() }).passthrough().optional() }).passthrough();
var FeishuCard2BodySchema = object({ direction: _enum(["vertical", "horizontal"]).optional(), padding: string2().optional(), vertical_spacing: string2().optional(), elements: array(record(string2(), unknown())).min(1) }).passthrough();
function inspectCallbackBehaviors(node2, path3, issues) {
  if (!node2 || typeof node2 !== "object") {
    return;
  }
  if (Array.isArray(node2)) {
    for (let i = 0; i < node2.length; i++) {
      inspectCallbackBehaviors(node2[i], `${path3}[${i}]`, issues);
    }
    return;
  }
  const record2 = node2;
  if (Array.isArray(record2.behaviors)) {
    for (let i = 0; i < record2.behaviors.length; i++) {
      const behavior = record2.behaviors[i];
      if (behavior && typeof behavior === "object" && behavior.type === "callback") {
        const value = behavior.value;
        if (value === void 0 || typeof value !== "object" || value === null) {
          issues.push(`${path3}.behaviors[${i}].value: callback behavior must carry an object value`);
        } else if ("v" in value || "kind" in value) {
          const parsed = FeishuCardCallbackValueSchema.safeParse(value);
          if (!parsed.success) {
            issues.push(`${path3}.behaviors[${i}].value: ${parsed.error.issues.map((e) => e.message).join("; ")}`);
          }
        }
      }
    }
  }
  for (const [key, val] of Object.entries(record2)) {
    if (key !== "behaviors") {
      inspectCallbackBehaviors(val, path3 ? `${path3}.${key}` : key, issues);
    }
  }
}
var FeishuCard2Schema = object({ schema: literal("2.0"), config: FeishuCard2ConfigSchema.optional(), header: FeishuCard2HeaderSchema.optional(), body: FeishuCard2BodySchema }).passthrough().superRefine((card, ctx) => {
  const byteLength = Buffer.byteLength(JSON.stringify(card), "utf8");
  if (byteLength > FEISHU_CARD2_MAX_BYTES) {
    ctx.addIssue({ code: "custom", message: `Feishu Card 2.0 JSON exceeds 256 KiB limit (${byteLength} bytes > ${FEISHU_CARD2_MAX_BYTES} bytes)` });
  }
  const callbackIssues = [];
  inspectCallbackBehaviors(card.body, "body", callbackIssues);
  for (const message of callbackIssues.slice(0, 10)) {
    ctx.addIssue({ code: "custom", message });
  }
});
function validateFeishuCard2(input) {
  const parsed = FeishuCard2Schema.safeParse(input);
  if (parsed.success) {
    return { ok: true, card: parsed.data, byteLength: Buffer.byteLength(JSON.stringify(parsed.data), "utf8") };
  }
  return { ok: false, issues: parsed.error.issues.map((issue2) => {
    const p = issue2.path.join(".") || "card";
    return `${p}: ${issue2.message}`;
  }) };
}
var ChoiceOptionSchema = object({ id: string2().trim().min(1).optional(), label: string2().trim().min(1).max(80), description: string2().trim().min(1).max(200).optional(), style: _enum(["primary", "default", "danger"]).optional(), confirmTitle: string2().trim().min(1).max(80).optional(), confirmText: string2().trim().min(1).max(200).optional() }).strict();
var ChoiceCardInputSchema = object({ title: string2().trim().min(1).max(120), subtitle: string2().trim().min(1).max(160).optional(), body: string2().trim().min(1).max(4e3), template: string2().trim().min(1).default("blue"), choices: array(ChoiceOptionSchema).min(1).max(12), convKey: string2().trim().min(1).optional(), botId: string2().trim().min(1).optional(), mentionIds: array(string2().trim().min(1)).default([]), footerLines: array(string2().trim().min(1)).default([]) }).strict();
var PromptOptionSchema = object({ id: string2().trim().min(1), label: string2().trim().min(1).max(80), description: string2().trim().min(1).max(200).optional(), destructive: boolean2().default(false) }).strict();
var PromptCardInputSchema = object({ promptId: string2().trim().min(1), title: string2().trim().min(1).max(120), question: string2().trim().min(1).max(4e3), options: array(PromptOptionSchema).min(1).max(12), convKey: string2().trim().min(1), botId: string2().trim().min(1).optional(), audience: _enum(["thread", "private_dm"]).default("thread"), maskedForPublicChat: boolean2().default(false), allowFreeText: boolean2().default(false), mentionIds: array(string2().trim().min(1)).default([]), footerLines: array(string2().trim().min(1)).default([]) }).strict();
function detectCardDocument(input) {
  if (!input || typeof input !== "object" || Array.isArray(input)) {
    return "invalid";
  }
  if (input.schema === "2.0") {
    return validateFeishuCard2(input).ok ? "feishu_card_2" : "invalid";
  }
  if ("title" in input && "blocks" in input) {
    return validateSlackCard(input).ok ? "slack_card" : "invalid";
  }
  return "invalid";
}
var FeishuChatTypeSchema = _enum(["p2p", "group", "topic_group", "unknown"]);
var FeishuSenderTypeSchema = _enum(["user", "app", "anonymous", "unknown"]);
var FeishuMentionSchema = object({ key: string2(), openId: string2().optional(), unionId: string2().optional(), userId: string2().optional(), name: string2().optional(), tenantKey: string2().optional() }).strict();
var FeishuMessageEventSchema = object({ kind: literal("message"), eventId: string2().min(1), appId: string2().min(1), messageId: string2().min(1), rootId: string2().min(1).optional(), parentId: string2().min(1).optional(), threadId: string2().min(1).optional(), chatId: string2().min(1), chatType: FeishuChatTypeSchema, isDirect: boolean2(), senderId: string2().min(1), senderType: FeishuSenderTypeSchema, messageType: string2().min(1), text: string2(), rawContent: string2(), mentions: array(FeishuMentionSchema).default([]), imageKeys: array(string2().min(1)).default([]), fileKeys: array(string2().min(1)).default([]), createTimeMs: number2().int().nonnegative(), addressed: boolean2().default(false), bareMention: boolean2().default(false), source: _enum(["ws", "backfill", "thread_poll"]).default("ws") }).strict().superRefine((event, ctx) => {
  const expectedDirect = event.chatType === "p2p";
  if (event.isDirect !== expectedDirect) {
    ctx.addIssue({ code: "custom", path: ["isDirect"], message: `isDirect (${String(event.isDirect)}) must match chatType === 'p2p' (${String(expectedDirect)})` });
  }
});
var FeishuReactionEventSchema = object({ kind: literal("reaction"), action: _enum(["created", "deleted"]).default("created"), eventId: string2().min(1), appId: string2().min(1), messageId: string2().min(1), chatId: string2().min(1).optional(), emojiType: string2().min(1), operatorId: string2().min(1), operatorType: FeishuSenderTypeSchema, actionTimeMs: number2().int().nonnegative() }).strict();
var FeishuCardActionEventSchema = object({ kind: literal("card_action"), eventId: string2().min(1), appId: string2().min(1), token: string2().min(1), operatorId: string2().min(1), operatorType: FeishuSenderTypeSchema.default("user"), messageId: string2().min(1), chatId: string2().min(1).optional(), tag: string2().optional(), actionName: string2().optional(), actionValue: record(string2(), unknown()).default({}), formValue: record(string2(), unknown()).optional(), triggerTimeMs: number2().int().nonnegative() }).strict();
var FeishuNormalizedEventSchema = discriminatedUnion("kind", [FeishuMessageEventSchema, FeishuReactionEventSchema, FeishuCardActionEventSchema]);
var CONNECTOR_REPLY_MAX_FILES = 10;
var CONNECTOR_REPLY_MAX_CHOICES = 10;
var CONNECTOR_REPLY_CHOICE_MAX_CHARS = 75;
var ConnectorUpload = object({ name: string2().min(1).max(255), size: number2().int().nonnegative().max(Number.MAX_SAFE_INTEGER) }).strict();
var SEARCH_NAME = string2().trim().min(1).max(100);
var ConnectorSearch = object({ text: string2().trim().min(1).max(200).optional(), state: SEARCH_NAME.optional(), assignee: SEARCH_NAME.optional(), label: SEARCH_NAME.optional() }).strict();
var CONNECTOR_PRIORITIES = ["none", "urgent", "high", "medium", "low"];
var ConnectorFields = object({ state: SEARCH_NAME.optional(), assignee: SEARCH_NAME.nullable().optional(), delegate: SEARCH_NAME.nullable().optional(), priority: _enum(CONNECTOR_PRIORITIES).optional(), addLabels: array(SEARCH_NAME).min(1).max(10).optional(), removeLabels: array(SEARCH_NAME).min(1).max(10).optional(), estimate: number2().int().min(0).max(1e3).nullable().optional() }).strict();
var NativeCardPayload = object({ format: string2().trim().min(1).max(64), payload: record(string2(), unknown()) }).strict();
var ConnectorActionArgs = object({ emoji: string2().min(1).max(100).optional(), remove: literal(true).optional(), limit: number2().int().min(1).max(100).optional(), before: string2().min(1).max(2048).optional(), text: string2().min(1).max(4e4).optional(), join: literal(true).optional(), postId: string2().min(1).max(128).optional(), postAt: number2().int().positive().optional(), items: array(string2().trim().min(1).max(500)).min(1).max(50).optional(), cancel: string2().min(1).max(64).optional(), download: string2().min(1).max(64).optional(), upload: ConnectorUpload.optional(), stage: literal(true).optional(), files: array(string2().min(1).max(128)).min(1).max(CONNECTOR_REPLY_MAX_FILES).optional(), choices: array(string2().trim().min(1).max(CONNECTOR_REPLY_CHOICE_MAX_CHARS)).min(1).max(CONNECTOR_REPLY_MAX_CHOICES).optional(), card: SlackCardSchema.optional(), nativeCard: NativeCardPayload.optional(), feishuCard: record(string2(), unknown()).optional(), resourceType: _enum(["image", "file"]).optional(), callbackToken: string2().min(1).max(512).optional(), channelArgs: record(string2(), unknown()).optional(), stream: literal(true).optional(), of: _enum(["place", "subject", "project"]).optional(), workspace: string2().min(1).max(2048).optional(), search: ConnectorSearch.optional(), fields: ConnectorFields.optional(), title: string2().trim().min(1).max(255).optional(), parent: string2().min(1).max(2048).optional() }).strict();
var ConnectorActionResponse = discriminatedUnion("ok", [object({ ok: literal(true), result: looseObject({}) }), object({ ok: literal(false), refusal: string2().min(1), message: string2(), reason: string2().optional(), scope: string2().optional() })]);
import { spawn } from "node:child_process";
import { createCipheriv, createDecipheriv, createHash, randomBytes } from "node:crypto";
import { chmod, mkdir, readFile, rm, stat, writeFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
var REDACTED = "[REDACTED]";
function redactSecrets(input, knownSecrets = []) {
  let out = input;
  for (const secret of knownSecrets) {
    if (secret && secret.length >= 4) {
      out = out.split(secret).join(REDACTED);
    }
  }
  out = out.replace(/(Authorization\s*:\s*Bearer\s+)[^\s"',}]+/gi, `$1${REDACTED}`).replace(/("(?:appSecret|app_secret|tenant_access_token|user_access_token|access_token|secret)"\s*:\s*")[^"]+(")/gi, `$1${REDACTED}$2`).replace(/((?:app_secret|appSecret|tenant_access_token|user_access_token)\s*[=:]\s*)[^\s"',;{}]+/gi, `$1${REDACTED}`).replace(/\b(t|u|c)-[A-Za-z0-9._-]{8,}\b/g, `$1-${REDACTED}`).replace(/(cli_[A-Za-z0-9]+\s*[:/]\s*)[A-Za-z0-9_-]{10,}/g, `$1${REDACTED}`);
  return out;
}
function runPowerShellWithStdin(script, stdinText) {
  return new Promise((resolve2, reject) => {
    const child = spawn("powershell.exe", ["-NoProfile", "-NonInteractive", "-Command", script], { stdio: ["pipe", "pipe", "pipe"], windowsHide: true });
    let stdout = "";
    let stderr = "";
    child.stdout.setEncoding("utf8");
    child.stderr.setEncoding("utf8");
    child.stdout.on("data", (chunk) => {
      stdout += chunk;
    });
    child.stderr.on("data", (chunk) => {
      stderr += chunk;
    });
    child.on("error", (error2) => reject(error2));
    child.on("close", (code) => {
      if (code === 0) {
        resolve2(stdout.trim());
      } else {
        reject(new Error(`DPAPI PowerShell failed (exit ${String(code)}): ${redactSecrets(stderr.trim())}`));
      }
    });
    child.stdin.end(stdinText, "utf8");
  });
}
function createWindowsDpapiCipher() {
  const protectScript = ['$ErrorActionPreference = "Stop"', "Add-Type -AssemblyName System.Security", "$b64 = [Console]::In.ReadToEnd().Trim()", "$plain = [Convert]::FromBase64String($b64)", "$enc = [System.Security.Cryptography.ProtectedData]::Protect($plain, $null, [System.Security.Cryptography.DataProtectionScope]::CurrentUser)", "[Console]::Out.Write([Convert]::ToBase64String($enc))"].join("; ");
  const unprotectScript = ['$ErrorActionPreference = "Stop"', "Add-Type -AssemblyName System.Security", "$b64 = [Console]::In.ReadToEnd().Trim()", "$enc = [Convert]::FromBase64String($b64)", "$plain = [System.Security.Cryptography.ProtectedData]::Unprotect($enc, $null, [System.Security.Cryptography.DataProtectionScope]::CurrentUser)", "[Console]::Out.Write([Convert]::ToBase64String($plain))"].join("; ");
  return { scheme: "win-dpapi-v1", async encrypt(plaintext) {
    const b64In = Buffer.from(plaintext, "utf8").toString("base64");
    const b64Out = await runPowerShellWithStdin(protectScript, b64In);
    return Buffer.from(b64Out, "base64");
  }, async decrypt(ciphertext) {
    const b64Out = await runPowerShellWithStdin(unprotectScript, ciphertext.toString("base64"));
    return Buffer.from(b64Out, "base64").toString("utf8");
  } };
}
function createAesGcmCipher(keyMaterial) {
  const material = keyMaterial ?? `orca-feishu:${os.hostname()}:${os.userInfo().username}:${os.homedir()}`;
  const key = createHash("sha256").update(material).digest();
  return { scheme: "aes-256-gcm-v1", async encrypt(plaintext) {
    const iv = randomBytes(12);
    const cipher = createCipheriv("aes-256-gcm", key, iv);
    const encrypted = Buffer.concat([cipher.update(plaintext, "utf8"), cipher.final()]);
    const tag = cipher.getAuthTag();
    return Buffer.concat([iv, tag, encrypted]);
  }, async decrypt(ciphertext) {
    if (ciphertext.length < 28) {
      throw new Error("Corrupted encrypted credential payload");
    }
    const iv = ciphertext.subarray(0, 12);
    const tag = ciphertext.subarray(12, 28);
    const encrypted = ciphertext.subarray(28);
    const decipher = createDecipheriv("aes-256-gcm", key, iv);
    decipher.setAuthTag(tag);
    return Buffer.concat([decipher.update(encrypted), decipher.final()]).toString("utf8");
  } };
}
function defaultSecretCipher() {
  return process.platform === "win32" ? createWindowsDpapiCipher() : createAesGcmCipher();
}
function defaultFeishuConfigDir() {
  const override = process.env.ORCA_FEISHU_CONFIG_DIR?.trim();
  if (override) {
    return path.resolve(override);
  }
  return path.join(os.homedir(), ".orca", "feishu");
}
async function tightenPermissions(filePath) {
  if (process.platform === "win32") {
    const { USERDOMAIN, USERNAME } = process.env;
    const user = USERDOMAIN && USERNAME ? `${USERDOMAIN}\\${USERNAME}` : USERNAME;
    if (!user) {
      return;
    }
    await new Promise((resolve2) => {
      const child = spawn("icacls.exe", [filePath, "/inheritance:r", "/grant:r", `${user}:(F)`], { stdio: "ignore", windowsHide: true });
      child.on("error", () => resolve2());
      child.on("close", () => resolve2());
    });
    return;
  }
  await chmod(filePath, 384).catch(() => void 0);
}
function secretFileNameForApp(appId) {
  const encoded = Buffer.from(appId, "utf8").toString("base64url");
  return `${encoded}.enc`;
}
var FeishuCredentialStore = class {
  baseDir;
  appsFilePath;
  secretsDir;
  cipher;
  tightenAcl;
  constructor(options = {}) {
    this.baseDir = path.resolve(options.baseDir ?? defaultFeishuConfigDir());
    this.appsFilePath = path.join(this.baseDir, "apps.json");
    this.secretsDir = path.join(this.baseDir, "secrets");
    this.cipher = options.cipher ?? defaultSecretCipher();
    this.tightenAcl = options.tightenAcl ?? true;
  }
  secretPathFor(appId) {
    return path.join(this.secretsDir, secretFileNameForApp(appId));
  }
  async ensureDirectories() {
    await mkdir(this.baseDir, { recursive: true, mode: 448 });
    await mkdir(this.secretsDir, { recursive: true, mode: 448 });
  }
  async readRegistry() {
    try {
      const raw = await readFile(this.appsFilePath, "utf8");
      return FeishuAppsRegistrySchema.parse(JSON.parse(raw));
    } catch (error2) {
      if (error2?.code === "ENOENT") {
        return FeishuAppsRegistrySchema.parse({ version: 1, apps: {} });
      }
      throw new FeishuConnectorError(`Failed to parse Feishu registry at ${this.appsFilePath}: ${redactSecrets(error2 instanceof Error ? error2.message : String(error2))}`, { exitCode: EXIT_CODES.AUTH_OR_CONFIG_MISSING, code: "CONFIG_CORRUPTED", cause: error2 });
    }
  }
  async writeRegistry(registry2) {
    const validated = FeishuAppsRegistrySchema.parse(registry2);
    await this.ensureDirectories();
    await writeFile(this.appsFilePath, `${JSON.stringify(validated, null, 2)}
`, { encoding: "utf8", mode: 384 });
    if (this.tightenAcl) {
      await tightenPermissions(this.appsFilePath);
    }
  }
  async listApps() {
    const registry2 = await this.readRegistry();
    return Object.values(registry2.apps);
  }
  async getApp(appId) {
    const registry2 = await this.readRegistry();
    const targetId = appId ?? registry2.defaultAppId ?? Object.keys(registry2.apps)[0];
    if (!targetId) {
      return null;
    }
    return registry2.apps[targetId] ?? null;
  }
  async upsertApp(config2, options = {}) {
    const parsed = FeishuAppConfigSchema.parse(config2);
    const registry2 = await this.readRegistry();
    const nextApps = { ...registry2.apps, [parsed.appId]: parsed };
    const defaultAppId = options.setDefault || !registry2.defaultAppId ? parsed.appId : registry2.defaultAppId;
    await this.writeRegistry({ version: 1, defaultAppId, apps: nextApps });
    return parsed;
  }
  async removeApp(appId, options = {}) {
    const registry2 = await this.readRegistry();
    if (!(appId in registry2.apps)) {
      return false;
    }
    const nextApps = { ...registry2.apps };
    delete nextApps[appId];
    const remainingIds = Object.keys(nextApps);
    const nextDefault = registry2.defaultAppId === appId ? remainingIds[0] : registry2.defaultAppId;
    await this.writeRegistry({ version: 1, ...nextDefault !== void 0 ? { defaultAppId: nextDefault } : {}, apps: nextApps });
    if (options.deleteSecret ?? true) {
      await this.deleteSecret(appId);
    }
    return true;
  }
  async saveSecret(appId, appSecret) {
    const trimmed = appSecret.trim();
    if (!trimmed) {
      throw new FeishuConnectorError("App Secret cannot be empty", { exitCode: EXIT_CODES.INVALID_OR_POLICY_DENIED, code: "EMPTY_SECRET" });
    }
    await this.ensureDirectories();
    const payload = JSON.stringify({ appSecret: trimmed });
    const encrypted = await this.cipher.encrypt(payload);
    const envelope = { v: 1, scheme: this.cipher.scheme, data: encrypted.toString("base64") };
    const target = this.secretPathFor(appId);
    await writeFile(target, `${JSON.stringify(envelope)}
`, { encoding: "utf8", mode: 384 });
    if (this.tightenAcl) {
      await tightenPermissions(target);
    }
    return target;
  }
  async hasSecret(appId) {
    try {
      const s = await stat(this.secretPathFor(appId));
      return s.isFile() && s.size > 0;
    } catch {
      return false;
    }
  }
  async readSecret(appId) {
    const target = this.secretPathFor(appId);
    let raw;
    try {
      raw = await readFile(target, "utf8");
    } catch (error2) {
      if (error2?.code === "ENOENT") {
        return null;
      }
      throw error2;
    }
    let envelope;
    try {
      envelope = JSON.parse(raw);
    } catch (error2) {
      throw new FeishuConnectorError(`Corrupted secret envelope for ${appId}`, { exitCode: EXIT_CODES.AUTH_OR_CONFIG_MISSING, code: "SECRET_CORRUPTED", cause: error2 });
    }
    if (envelope.v !== 1 || typeof envelope.data !== "string") {
      throw new FeishuConnectorError(`Unsupported secret envelope version for ${appId}`, { exitCode: EXIT_CODES.AUTH_OR_CONFIG_MISSING, code: "SECRET_UNSUPPORTED" });
    }
    if (envelope.scheme !== this.cipher.scheme) {
      throw new FeishuConnectorError(`Secret for ${appId} was encrypted with scheme "${envelope.scheme}", expected "${this.cipher.scheme}"`, { exitCode: EXIT_CODES.AUTH_OR_CONFIG_MISSING, code: "SECRET_SCHEME_MISMATCH" });
    }
    const plaintext = await this.cipher.decrypt(Buffer.from(envelope.data, "base64"));
    const parsed = JSON.parse(plaintext);
    if (typeof parsed.appSecret !== "string" || !parsed.appSecret.trim()) {
      throw new FeishuConnectorError(`Decrypted secret payload for ${appId} is invalid`, { exitCode: EXIT_CODES.AUTH_OR_CONFIG_MISSING, code: "SECRET_INVALID" });
    }
    return parsed.appSecret;
  }
  async deleteSecret(appId) {
    await rm(this.secretPathFor(appId), { force: true });
  }
  async getRedactedSummaries() {
    const registry2 = await this.readRegistry();
    const apps = [];
    for (const cfg of Object.values(registry2.apps)) {
      const hasSecret = await this.hasSecret(cfg.appId);
      apps.push({ appId: cfg.appId, brand: cfg.brand, ...cfg.botId !== void 0 ? { botId: cfg.botId } : {}, ...cfg.botOpenId !== void 0 ? { botOpenId: cfg.botOpenId } : {}, ...cfg.botName !== void 0 ? { botName: cfg.botName } : {}, hasSecret, allowProactiveWrites: cfg.allowProactiveWrites, readOnlyMode: cfg.readOnlyMode, directMessages: cfg.directMessages, whitelistedChats: cfg.chats.length, otherChats: cfg.otherChats, activeTopicHours: cfg.activeTopicHours, ownerCount: cfg.ownerOpenIds.length, allowedUsersCount: cfg.allowedUsers.length, allowedBotsCount: cfg.allowedBots.length, isDefault: registry2.defaultAppId === cfg.appId });
    }
    return { baseDir: this.baseDir, ...registry2.defaultAppId !== void 0 ? { defaultAppId: registry2.defaultAppId } : {}, apps };
  }
};
import { mkdir as mkdir3, readFile as readFile3, rename, writeFile as writeFile3 } from "node:fs/promises";
import { createHash as createHash2, createDecipheriv as createDecipheriv2 } from "node:crypto";
import { mkdir as mkdir2, readFile as readFile2, stat as stat2, unlink, writeFile as writeFile2 } from "node:fs/promises";
import { homedir, hostname, userInfo } from "node:os";
import { join, resolve } from "node:path";
var REDACTED2 = "[REDACTED]";
function redactFeishuSecrets(input, knownSecrets = []) {
  let out = input;
  for (const secret of knownSecrets) {
    if (secret && secret.length >= 4) {
      out = out.split(secret).join(REDACTED2);
    }
  }
  return out.replace(/(Authorization\s*:\s*Bearer\s+)[^\s"',}]+/gi, `$1${REDACTED2}`).replace(/("(?:appSecret|app_secret|tenant_access_token|user_access_token|access_token|secret)"\s*:\s*")[^"]+(")/gi, `$1${REDACTED2}$2`).replace(/((?:app_secret|appSecret|tenant_access_token|user_access_token)\s*[=:]\s*)[^\s"',;{}]+/gi, `$1${REDACTED2}`).replace(/\b(t|u|c)-[A-Za-z0-9._-]{8,}\b/g, `$1-${REDACTED2}`).replace(/(cli_[A-Za-z0-9]+\s*[:/]\s*)[A-Za-z0-9_-]{10,}/g, `$1${REDACTED2}`);
}
function getFeishuConfigDir(overrideDir) {
  const fromArg = overrideDir?.trim();
  if (fromArg) {
    return resolve(fromArg);
  }
  return defaultFeishuConfigDir();
}
function getFeishuSecretsDir(overrideDir) {
  return join(getFeishuConfigDir(overrideDir), "secrets");
}
function getFeishuAppsFilePath(overrideDir) {
  return join(getFeishuConfigDir(overrideDir), "apps.json");
}
function feishuSecretFilePath(appId, overrideDir) {
  return join(getFeishuSecretsDir(overrideDir), secretFileNameForApp(appId));
}
var fileQueues = /* @__PURE__ */ new Map();
function inCredentialFileOrder(key, run) {
  const previous = fileQueues.get(key) ?? Promise.resolve();
  const next = previous.catch(() => void 0).then(run);
  fileQueues.set(key, next.catch(() => void 0));
  return next;
}
async function restrictCredentialFileToOwner(target) {
  try {
    const { chmod: chmod2 } = await import("node:fs/promises");
    await chmod2(target, 384);
  } catch {
  }
}
var Phase0SecretEnvelopeSchema = object({ v: literal(1), scheme: _enum(["win-dpapi-v1", "aes-256-gcm-v1"]), data: string2().min(1) });
var SecretPayloadSchema = object({ appSecret: string2().trim().min(1) });
function parsePhase0Envelope(raw) {
  const text = raw.toString("utf8").trim();
  if (!text.startsWith("{")) {
    return null;
  }
  try {
    const parsed = Phase0SecretEnvelopeSchema.safeParse(JSON.parse(text));
    return parsed.success ? parsed.data : null;
  } catch {
    return null;
  }
}
function parseSecretPayload(plaintext) {
  const trimmed = plaintext.trim();
  if (!trimmed) {
    return null;
  }
  if (trimmed.startsWith("{")) {
    try {
      const parsed = SecretPayloadSchema.safeParse(JSON.parse(trimmed));
      return parsed.success ? parsed.data.appSecret : null;
    } catch {
      return null;
    }
  }
  return trimmed;
}
function decryptPhase0AesGcm(ciphertext, keyMaterial) {
  if (ciphertext.length < 28) {
    throw new FeishuCredentialDiagnosisError("corrupted", "the AES-GCM payload is shorter than its nonce and tag");
  }
  const material = keyMaterial ?? `orca-feishu:${hostname()}:${userInfo().username}:${homedir()}`;
  const key = createHash2("sha256").update(material).digest();
  const iv = ciphertext.subarray(0, 12);
  const tag = ciphertext.subarray(12, 28);
  const encrypted = ciphertext.subarray(28);
  const decipher = createDecipheriv2("aes-256-gcm", key, iv);
  decipher.setAuthTag(tag);
  return Buffer.concat([decipher.update(encrypted), decipher.final()]).toString("utf8");
}
function classifyFeishuSecretBytes(raw) {
  if (raw.length === 0) {
    return { kind: "empty" };
  }
  const envelope = parsePhase0Envelope(raw);
  if (envelope) {
    return { kind: "enveloped", scheme: envelope.scheme };
  }
  const head = raw.subarray(0, 3).toString("latin1");
  if ((head === "v10" || head === "v11") && raw.length >= 32) {
    return { kind: "electron-safe-storage" };
  }
  const text = raw.toString("utf8");
  const printable = /^[\x20-\x7E\r\n\t]+$/.test(text);
  if (printable && text.trim().length > 0) {
    return { kind: "plaintext" };
  }
  return { kind: "unknown-sealed" };
}
var FeishuCredentialDiagnosisError = class extends FeishuConnectorError {
  diagnosis;
  constructor(kind, detail, diagnosis) {
    const base = diagnosis ?? { appId: "", path: "", kind, readable: false };
    super(describeCredentialProblem(base.kind, base.path, detail), { exitCode: EXIT_CODES.AUTH_OR_CONFIG_MISSING, code: base.kind === "electron-safe-storage" || base.kind === "unknown-sealed" ? "SECRET_ELECTRON_SAFE_STORAGE" : base.kind === "plaintext" ? "SECRET_UNSEALED" : "SECRET_CORRUPTED" });
    this.name = "FeishuCredentialDiagnosisError";
    this.diagnosis = base;
  }
};
function describeCredentialProblem(kind, path3, detail) {
  switch (kind) {
    case "electron-safe-storage":
      return `Feishu App Secret at ${path3} is Electron safeStorage (Chromium OSCrypt) ciphertext. A plain Node process (feishu-mcp, feishu-conn, a plugin worker) cannot decrypt it because the key lives in Electron Local State; re-save the secret with \`feishu-conn config init\` (or from Orca once it writes the portable win-dpapi-v1 envelope) to make it readable here.` + (detail ? ` (${detail})` : "");
    case "unknown-sealed":
      return `Feishu App Secret at ${path3} is sealed with an unknown scheme; this connector reads \`win-dpapi-v1\` / \`aes-256-gcm-v1\` JSON envelopes. Re-save it with \`feishu-conn config init\`.` + (detail ? ` (${detail})` : "");
    case "plaintext":
      return `Feishu App Secret at ${path3} is stored unsealed; re-save it with \`feishu-conn config init\` so it is encrypted at rest.` + (detail ? ` (${detail})` : "");
    case "empty":
    case "corrupted":
    default:
      return `Feishu App Secret at ${path3} is unreadable (${kind}). Re-save it with \`feishu-conn config init\`.` + (detail ? ` (${detail})` : "");
  }
}
async function readSecretBytes(appId, baseDir) {
  try {
    return await readFile2(feishuSecretFilePath(appId, baseDir));
  } catch (error2) {
    if (error2 instanceof Error && "code" in error2 && error2.code === "ENOENT") {
      return null;
    }
    throw error2;
  }
}
async function diagnoseFeishuSecret(appId, options = {}) {
  const path3 = feishuSecretFilePath(appId, options.baseDir);
  const raw = await readSecretBytes(appId, options.baseDir);
  if (raw === null) {
    return { appId, path: path3, kind: "empty", readable: false };
  }
  const atRest = classifyFeishuSecretBytes(raw);
  if (atRest.kind === "enveloped") {
    const scheme = atRest.scheme === "aes-256-gcm-v1" && options.aesKeyMaterial ? "aes-256-gcm-v1" : atRest.scheme;
    return { appId, path: path3, kind: "enveloped", ...scheme ? { scheme } : {}, readable: true };
  }
  if (atRest.kind === "plaintext") {
    return { appId, path: path3, kind: "plaintext", readable: true, hint: "Re-save the secret with `feishu-conn config init` to encrypt it at rest." };
  }
  return { appId, path: path3, kind: atRest.kind, readable: false, hint: atRest.kind === "electron-safe-storage" ? "Electron safeStorage ciphertext: re-save with `feishu-conn config init` from this machine, or let Orca rewrite it as a win-dpapi-v1 envelope." : "Unknown sealed bytes: re-save with `feishu-conn config init`." };
}
async function readFeishuSecret(appId, options = {}) {
  const path3 = feishuSecretFilePath(appId, options.baseDir);
  return inCredentialFileOrder(`${path3}.mutation`, async () => {
    const raw = await readSecretBytes(appId, options.baseDir);
    if (raw === null || raw.length === 0) {
      return null;
    }
    const atRest = classifyFeishuSecretBytes(raw);
    if (atRest.kind === "enveloped") {
      const envelope = parsePhase0Envelope(raw);
      if (!envelope) {
        throw new FeishuCredentialDiagnosisError("corrupted");
      }
      if (envelope.scheme === "win-dpapi-v1") {
        const unprotect = options.dpapiUnprotect ?? (async (blobBase64) => createWindowsDpapiCipher().decrypt(Buffer.from(blobBase64, "base64")));
        const decrypted = await unprotect(envelope.data);
        if (!decrypted) {
          throw new FeishuCredentialDiagnosisError("corrupted", "Windows DPAPI refused the blob", { appId, path: path3, kind: "corrupted", readable: false });
        }
        return parseSecretPayload(decrypted.toString("utf8"));
      }
      try {
        return parseSecretPayload(decryptPhase0AesGcm(Buffer.from(envelope.data, "base64"), options.aesKeyMaterial));
      } catch (error2) {
        if (error2 instanceof FeishuCredentialDiagnosisError) {
          throw error2;
        }
        throw new FeishuCredentialDiagnosisError("corrupted", "AES-GCM authentication failed", { appId, path: path3, kind: "corrupted", readable: false });
      }
    }
    if (atRest.kind === "plaintext") {
      return parseSecretPayload(raw.toString("utf8"));
    }
    throw new FeishuCredentialDiagnosisError(atRest.kind, void 0, { appId, path: path3, kind: atRest.kind, readable: false });
  });
}
async function tryReadFeishuSecret(appId, options = {}, onDiagnosis) {
  try {
    return await readFeishuSecret(appId, options);
  } catch (error2) {
    if (error2 instanceof FeishuCredentialDiagnosisError) {
      onDiagnosis?.(error2.diagnosis);
      return null;
    }
    throw error2;
  }
}
async function saveFeishuSecret(appId, appSecret, options = {}) {
  const trimmed = appSecret.trim();
  if (!trimmed) {
    throw new FeishuConnectorError("Feishu App Secret cannot be empty.", { exitCode: EXIT_CODES.INVALID_OR_POLICY_DENIED, code: "EMPTY_SECRET" });
  }
  const target = feishuSecretFilePath(appId, options.baseDir);
  return inCredentialFileOrder(`${target}.mutation`, async () => {
    await mkdir2(getFeishuSecretsDir(options.baseDir), { recursive: true, mode: 448 });
    const cipher = options.cipher ?? (process.platform === "win32" ? createWindowsDpapiCipher() : createAesGcmCipher());
    const encrypted = await cipher.encrypt(JSON.stringify({ appSecret: trimmed }));
    const envelope = { v: 1, scheme: cipher.scheme === "aes-256-gcm-v1" ? "aes-256-gcm-v1" : "win-dpapi-v1", data: encrypted.toString("base64") };
    const temp = `${target}.tmp-${process.pid}`;
    await writeFile2(temp, `${JSON.stringify(envelope)}
`, { encoding: "utf8", mode: 384 });
    await restrictCredentialFileToOwner(temp);
    const { rename: rename3 } = await import("node:fs/promises");
    await rename3(temp, target);
    return target;
  });
}
async function hasFeishuSecret(appId, baseDir) {
  const target = feishuSecretFilePath(appId, baseDir);
  return inCredentialFileOrder(`${target}.mutation`, async () => {
    try {
      const s = await stat2(target);
      return s.isFile() && s.size > 0;
    } catch {
      return false;
    }
  });
}
async function isFeishuSecretEncrypted(appId, baseDir) {
  const raw = await readSecretBytes(appId, baseDir);
  if (raw === null || raw.length === 0) {
    return false;
  }
  const kind = classifyFeishuSecretBytes(raw).kind;
  return kind === "enveloped" || kind === "electron-safe-storage" || kind === "unknown-sealed";
}
async function deleteFeishuSecret(appId, baseDir) {
  const target = feishuSecretFilePath(appId, baseDir);
  return inCredentialFileOrder(`${target}.mutation`, async () => {
    await unlink(target).catch(() => void 0);
  });
}
async function upsertFeishuAppMetadata(meta2, baseDir) {
  const appsPath = getFeishuAppsFilePath(baseDir);
  return inCredentialFileOrder(`${appsPath}.mutation`, async () => {
    await mkdir3(getFeishuConfigDir(baseDir), { recursive: true, mode: 448 });
    let registry2 = { version: 1, apps: {} };
    try {
      const parsed = FeishuAppsRegistrySchema.safeParse(JSON.parse(await readFile3(appsPath, "utf8")));
      if (parsed.success) {
        registry2 = { version: 1, ...parsed.data.defaultAppId ? { defaultAppId: parsed.data.defaultAppId } : {}, apps: { ...parsed.data.apps } };
      }
    } catch {
    }
    const existing = registry2.apps[meta2.appId] ?? {};
    const nextEntry = { ...existing, appId: meta2.appId, brand: meta2.brand, ...meta2.botId !== void 0 ? { botId: meta2.botId } : {}, ...meta2.botOpenId !== void 0 ? { botOpenId: meta2.botOpenId } : {}, ...meta2.botName !== void 0 ? { botName: meta2.botName } : {}, ...meta2.enabled !== void 0 ? { enabled: meta2.enabled } : {}, ...meta2.directMessages !== void 0 ? { directMessages: meta2.directMessages } : {}, ...meta2.otherChats !== void 0 ? { otherChats: meta2.otherChats } : {}, ...meta2.activeTopicHours !== void 0 ? { activeTopicHours: meta2.activeTopicHours } : {}, ...meta2.allowProactiveWrites !== void 0 ? { allowProactiveWrites: meta2.allowProactiveWrites } : {}, ...meta2.readOnlyMode !== void 0 ? { readOnlyMode: meta2.readOnlyMode } : {}, ...meta2.ownerOpenIds !== void 0 ? { ownerOpenIds: meta2.ownerOpenIds } : {}, ...meta2.allowedBots !== void 0 ? { allowedBots: meta2.allowedBots } : {}, ...meta2.defaultInboundLaneId !== void 0 ? { defaultInboundLaneId: meta2.defaultInboundLaneId } : {}, ...meta2.itemTopics !== void 0 ? { itemTopics: meta2.itemTopics } : {} };
    delete nextEntry.appSecret;
    delete nextEntry.app_secret;
    registry2.apps[meta2.appId] = nextEntry;
    if (!registry2.defaultAppId) {
      registry2.defaultAppId = meta2.appId;
    }
    const temp = `${appsPath}.tmp-${process.pid}`;
    await writeFile3(temp, `${JSON.stringify(registry2, null, 2)}
`, { encoding: "utf8", mode: 384 });
    await rename(temp, appsPath);
  });
}
import { createHash as createHash3 } from "node:crypto";
var FEISHU_CARD_TEXT_MAX_CHARS = 4e3;
var FEISHU_INTERACTIVE_FALLBACK = "[interactive]";
function asRecord(value) {
  if (typeof value !== "object" || value === null || Array.isArray(value)) {
    return null;
  }
  return value;
}
function asText(value) {
  if (typeof value === "string") {
    return value.trim();
  }
  const rec = asRecord(value);
  return rec && typeof rec.content === "string" ? rec.content.trim() : "";
}
function asArray(value) {
  return Array.isArray(value) ? value : [];
}
function urlOf(node2) {
  const direct = typeof node2.url === "string" ? node2.url.trim() : "";
  if (direct) {
    return direct;
  }
  const multi = asRecord(node2.multi_url);
  const multiUrl = (multi && [multi.url, multi.pc_url, multi.ios_url, multi.android_url].find((entry) => typeof entry === "string" && entry.trim())) ?? null;
  if (typeof multiUrl === "string") {
    return multiUrl.trim();
  }
  for (const behavior of asArray(node2.behaviors)) {
    const rec = asRecord(behavior);
    const defaultUrl = rec && typeof rec.default_url === "string" ? rec.default_url.trim() : "";
    if (defaultUrl) {
      return defaultUrl;
    }
  }
  return "";
}
function linkLine(label, url) {
  if (!label) {
    return url;
  }
  return url ? `[${label}](${url})` : label;
}
function renderTable(columns, rows) {
  const headers = asArray(columns).map((column) => {
    const rec = asRecord(column);
    const key = typeof rec?.name === "string" ? rec.name : "";
    return { key, label: asText(rec?.display_name) || key };
  });
  const body = asArray(rows).map((row) => {
    const cells = asRecord(row) ?? {};
    const values = headers.map((header) => asText(cells[header.key]));
    return `| ${values.join(" | ")} |`;
  });
  const labels = headers.map((header) => header.label).filter(Boolean);
  if (body.length === 0) {
    return [];
  }
  if (labels.length === 0) {
    return body;
  }
  return [`| ${labels.join(" | ")} |`, `| ${labels.map(() => "---").join(" | ")} |`, ...body];
}
var URL_ONLY_TAGS = /* @__PURE__ */ new Set(["button", "a"]);
function renderElement(raw, out) {
  if (typeof raw === "string") {
    const text = raw.trim();
    if (text) {
      out.push(text);
    }
    return;
  }
  const node2 = asRecord(raw);
  if (!node2) {
    return;
  }
  const tag = typeof node2.tag === "string" ? node2.tag : "";
  if (URL_ONLY_TAGS.has(tag)) {
    const line = linkLine(asText(node2.text) || asText(node2.content), urlOf(node2));
    if (line) {
      out.push(line);
    }
    return;
  }
  switch (tag) {
    case "markdown":
    case "plain_text":
    case "lark_md": {
      const text = asText(node2.content) || asText(node2.text);
      if (text) {
        out.push(text);
      }
      return;
    }
    case "hr":
      out.push("---");
      return;
    case "at": {
      const name = typeof node2.user_name === "string" ? node2.user_name : String(node2.user_id ?? "");
      if (name) {
        out.push(`@${name}`);
      }
      return;
    }
    case "image":
    case "img":
      out.push("[image]");
      return;
    case "table": {
      out.push(...renderTable(node2.columns, node2.rows));
      return;
    }
    case "collapsible_panel": {
      const header = asRecord(node2.header);
      const title = asText(header?.title);
      if (title) {
        out.push(`**${title}**`);
      }
      renderAll(asArray(node2.elements), out);
      return;
    }
    case "column_set":
      for (const column of asArray(node2.columns)) {
        renderAll(asArray(asRecord(column)?.elements ?? asRecord(column)?.items), out);
      }
      return;
    case "action":
      renderAll(asArray(node2.actions).length > 0 ? node2.actions : node2.elements, out);
      return;
    case "fields":
      for (const field of asArray(node2.fields)) {
        renderElement(asRecord(field)?.text ?? field, out);
      }
      return;
    case "note":
      renderAll(node2.elements, out);
      return;
    default: {
      const text = asText(node2.content) || asText(node2.text);
      if (text) {
        out.push(tag === "div" ? text : linkLine(text, urlOf(node2)));
      }
      renderAll(asArray(node2.elements), out);
    }
  }
}
function renderAll(elements, out) {
  for (const element of asArray(elements)) {
    renderElement(element, out);
  }
}
function cardHeaderLines(card) {
  const header = asRecord(card.header);
  if (!header) {
    return [];
  }
  const title = asText(header.title);
  const subtitle = asText(header.subtitle);
  return [...title ? [`**${title}**`] : [], ...subtitle ? [`_${subtitle}_`] : []];
}
function cardElements(card) {
  const body = asRecord(card.body);
  return asArray(body?.elements ?? card.elements);
}
function clip(lines) {
  const joined = lines.join("\n").trim();
  return joined.length > FEISHU_CARD_TEXT_MAX_CHARS ? `${joined.slice(0, FEISHU_CARD_TEXT_MAX_CHARS)}
…（卡片内容过长，已截断）` : joined;
}
function extractFeishuCardText(raw) {
  const card = typeof raw === "string" ? parseCard(raw) : raw;
  if (!card) {
    return "";
  }
  const lines = [...cardHeaderLines(card), ...collectElements(cardElements(card))];
  return clip(lines);
}
function parseCard(raw) {
  try {
    return asRecord(JSON.parse(raw));
  } catch {
    return null;
  }
}
function collectElements(elements) {
  const out = [];
  renderAll(elements, out);
  return out;
}
function formatFeishuInteractiveMessage(raw) {
  return extractFeishuCardText(raw) || FEISHU_INTERACTIVE_FALLBACK;
}
function encodeVarint(value) {
  const bytes = [];
  let v = value < 0n ? BigInt.asUintN(64, value) : value;
  while (v >= 0x80n) {
    bytes.push(Number(v & 0x7fn | 0x80n));
    v >>= 7n;
  }
  bytes.push(Number(v));
  return bytes;
}
function pushLengthDelimited(out, fieldNumber, bytes) {
  out.push(...encodeVarint(BigInt(fieldNumber << 3 | 2)));
  out.push(...encodeVarint(BigInt(bytes.byteLength)));
  for (let i = 0; i < bytes.byteLength; i += 1) {
    out.push(bytes[i]);
  }
}
function encodeHeader(header) {
  const out = [];
  pushLengthDelimited(out, 1, Buffer.from(header.key, "utf8"));
  pushLengthDelimited(out, 2, Buffer.from(header.value, "utf8"));
  return Uint8Array.from(out);
}
function encodeFeishuWsFrame(frame) {
  const out = [];
  out.push(...encodeVarint(8n), ...encodeVarint(frame.seqId));
  out.push(...encodeVarint(16n), ...encodeVarint(frame.logId));
  out.push(...encodeVarint(24n), ...encodeVarint(BigInt(frame.service)));
  out.push(...encodeVarint(32n), ...encodeVarint(BigInt(frame.method)));
  for (const header of frame.headers) {
    pushLengthDelimited(out, 5, encodeHeader(header));
  }
  if (frame.payloadEncoding !== void 0) {
    pushLengthDelimited(out, 6, Buffer.from(frame.payloadEncoding, "utf8"));
  }
  if (frame.payloadType !== void 0) {
    pushLengthDelimited(out, 7, Buffer.from(frame.payloadType, "utf8"));
  }
  if (frame.payload !== void 0) {
    pushLengthDelimited(out, 8, frame.payload);
  }
  if (frame.logIdNew !== void 0) {
    pushLengthDelimited(out, 9, Buffer.from(frame.logIdNew, "utf8"));
  }
  return Uint8Array.from(out);
}
function readVarint(buf, offset) {
  let result = 0n;
  let shift = 0n;
  let pos = offset;
  while (pos < buf.byteLength) {
    const byte = buf[pos++];
    result |= BigInt(byte & 127) << shift;
    if ((byte & 128) === 0) {
      return { value: result, next: pos };
    }
    shift += 7n;
    if (shift > 63n) {
      throw new Error("Malformed protobuf varint");
    }
  }
  throw new Error("Unexpected EOF reading protobuf varint");
}
function skipWireField(buf, offset, wireType) {
  if (wireType === 0) {
    return readVarint(buf, offset).next;
  }
  if (wireType === 1) {
    return offset + 8;
  }
  if (wireType === 2) {
    const { value, next } = readVarint(buf, offset);
    return next + Number(value);
  }
  if (wireType === 5) {
    return offset + 4;
  }
  throw new Error(`Unsupported protobuf wireType: ${wireType}`);
}
function decodeHeader(buf) {
  let key = "";
  let value = "";
  let pos = 0;
  while (pos < buf.byteLength) {
    const tag = readVarint(buf, pos);
    pos = tag.next;
    const field = Number(tag.value >> 3n);
    const wire = Number(tag.value & 7n);
    if ((field === 1 || field === 2) && wire === 2) {
      const len = readVarint(buf, pos);
      const end = len.next + Number(len.value);
      const text = Buffer.from(buf.subarray(len.next, end)).toString("utf8");
      if (field === 1) {
        key = text;
      } else {
        value = text;
      }
      pos = end;
    } else {
      pos = skipWireField(buf, pos, wire);
    }
  }
  return { key, value };
}
function decodeFeishuWsFrame(buf) {
  const frame = { seqId: 0n, logId: 0n, service: 0, method: 0, headers: [] };
  let pos = 0;
  while (pos < buf.byteLength) {
    const tag = readVarint(buf, pos);
    pos = tag.next;
    const field = Number(tag.value >> 3n);
    const wire = Number(tag.value & 7n);
    if (field === 1 && wire === 0) {
      const v = readVarint(buf, pos);
      frame.seqId = v.value;
      pos = v.next;
    } else if (field === 2 && wire === 0) {
      const v = readVarint(buf, pos);
      frame.logId = v.value;
      pos = v.next;
    } else if (field === 3 && wire === 0) {
      const v = readVarint(buf, pos);
      frame.service = Number(BigInt.asIntN(32, v.value));
      pos = v.next;
    } else if (field === 4 && wire === 0) {
      const v = readVarint(buf, pos);
      frame.method = Number(BigInt.asIntN(32, v.value));
      pos = v.next;
    } else if (wire === 2 && (field === 5 || field === 6 || field === 7 || field === 8 || field === 9)) {
      const len = readVarint(buf, pos);
      const end = len.next + Number(len.value);
      const slice = buf.subarray(len.next, end);
      if (field === 5) {
        frame.headers.push(decodeHeader(slice));
      } else if (field === 6) {
        frame.payloadEncoding = Buffer.from(slice).toString("utf8");
      } else if (field === 7) {
        frame.payloadType = Buffer.from(slice).toString("utf8");
      } else if (field === 8) {
        frame.payload = Uint8Array.from(slice);
      } else if (field === 9) {
        frame.logIdNew = Buffer.from(slice).toString("utf8");
      }
      pos = end;
    } else {
      pos = skipWireField(buf, pos, wire);
    }
  }
  return frame;
}
var FEISHU_OPEN_ID_RE2 = /^ou_[A-Za-z0-9]+$/;
var SAFE_SEGMENT_RE2 = /^[A-Za-z0-9_.-]+$/;
function isPlainRecord(value) {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}
function toRecord(value) {
  return isPlainRecord(value) ? value : {};
}
function feishuBaseUrl(brand) {
  return brand === "lark" ? "https://open.larksuite.com" : "https://open.feishu.cn";
}
function feishuAppLinkUrl(brand, chatId, threadId) {
  const host = brand === "lark" ? "applink.larksuite.com" : "applink.feishu.cn";
  const encChat = encodeURIComponent(chatId);
  if (threadId) {
    const encThread = encodeURIComponent(threadId);
    return `https://${host}/client/thread/open?open_chat_id=${encChat}&open_thread_id=${encThread}&openchatid=${encChat}&openthreadid=${encThread}&thread_position=-1`;
  }
  return `https://${host}/client/chat/open?openChatId=${encChat}`;
}
function formatFeishuRef(input) {
  const parts = ["feishu", input.appId, input.chatId];
  if (input.rootId) {
    parts.push(input.rootId);
    if (input.messageId) {
      parts.push(input.messageId);
    }
  } else if (input.messageId) {
    parts.push(input.messageId, input.messageId);
  }
  return parts.join(":");
}
function parseFeishuRef2(raw) {
  const trimmed = raw.trim();
  if (!trimmed.startsWith("feishu:")) {
    return null;
  }
  const parts = trimmed.split(":");
  if (parts.length < 3 || parts.length > 5) {
    return null;
  }
  const [, appId, chatId, rootId, messageId] = parts;
  if (!appId || !chatId || !SAFE_SEGMENT_RE2.test(appId) || !SAFE_SEGMENT_RE2.test(chatId)) {
    return null;
  }
  if (rootId !== void 0 && !SAFE_SEGMENT_RE2.test(rootId)) {
    return null;
  }
  if (messageId !== void 0 && !SAFE_SEGMENT_RE2.test(messageId)) {
    return null;
  }
  return { source: "feishu", appId, chatId, ...rootId !== void 0 ? { rootId } : {}, ...messageId !== void 0 ? { messageId } : {} };
}
function buildFeishuExternalId(input) {
  if (input.isDirect && !input.rootId) {
    return `${input.appId}:${input.chatId}:dm`;
  }
  const topicRoot = input.rootId ?? input.messageId;
  return topicRoot ? `${input.appId}:${input.chatId}:${topicRoot}` : `${input.appId}:${input.chatId}`;
}
function parseFeishuExternalId(externalId) {
  const [appId, chatId, topicKey] = externalId.split(":");
  if (!appId || !chatId || !topicKey) {
    return null;
  }
  return { appId, chatId, topicKey, isDmHome: topicKey === "dm" };
}
function isFeishuThreadExternalId(externalId) {
  const parsed = parseFeishuExternalId(externalId);
  return parsed !== null && !parsed.isDmHome;
}
function buildFeishuIdempotencyKey(seed) {
  const hex = createHash3("sha256").update(seed).digest("hex");
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-5${hex.slice(13, 16)}-a${hex.slice(17, 20)}-${hex.slice(20, 32)}`;
}
function feishuTextSafe(text) {
  return text.replace(/</g, "＜").replace(/>/g, "＞");
}
function markdownToFeishuPost(text, mentionIds = []) {
  const uniqueMentions = [...new Set(mentionIds.filter((id) => FEISHU_OPEN_ID_RE2.test(id)))];
  const atNodes = uniqueMentions.map((user_id) => ({ tag: "at", user_id }));
  return JSON.stringify({ zh_cn: { content: [[...atNodes, { tag: "md", text: feishuTextSafe(text) }]] } });
}
function extractFeishuCode(error2) {
  if (typeof error2 !== "object" || error2 === null) {
    return void 0;
  }
  if ("feishuCode" in error2 && typeof error2.feishuCode === "number") {
    return error2.feishuCode;
  }
  if ("code" in error2 && typeof error2.code === "number") {
    return error2.code;
  }
  return void 0;
}
function classifyFeishuApiError(error2, knownSecrets = []) {
  const message = redactFeishuSecrets(error2 instanceof Error ? error2.message : String(error2), knownSecrets);
  const feishuCode = extractFeishuCode(error2);
  if (feishuCode === 230011 || feishuCode === 99992354 || /\b230011\b/.test(message) || /\b99992354\b/.test(message) || /withdrawn/i.test(message) || /not a valid \{open_message_id\}/i.test(message)) {
    return { kind: "gone", ...feishuCode !== void 0 ? { feishuCode } : {}, message, permanent: true };
  }
  if (feishuCode === 232011 || /\b232011\b/.test(message)) {
    return { kind: "bot_not_in_chat", feishuCode: 232011, message: `${message} (Add the Feishu bot to the group chat first.)`, permanent: true };
  }
  if (feishuCode === 99991663 || feishuCode === 99991664 || feishuCode === 10003 || feishuCode === 10014) {
    return { kind: "auth", feishuCode, message, permanent: true };
  }
  return { kind: "transient", ...feishuCode !== void 0 ? { feishuCode } : {}, message, permanent: false };
}
function parseFeishuMessageContent(messageType, rawContent) {
  const imageKeys = /* @__PURE__ */ new Set();
  const fileKeys = /* @__PURE__ */ new Set();
  let parsed = {};
  try {
    parsed = toRecord(JSON.parse(rawContent));
  } catch {
    return { text: rawContent.trim(), imageKeys: [], fileKeys: [] };
  }
  if (messageType === "text") {
    return { text: typeof parsed.text === "string" ? parsed.text : "", imageKeys: [], fileKeys: [] };
  }
  if (messageType === "image") {
    if (typeof parsed.image_key === "string" && parsed.image_key) {
      imageKeys.add(parsed.image_key);
    }
    return { text: "[image]", imageKeys: [...imageKeys], fileKeys: [] };
  }
  if (messageType === "file" || messageType === "media" || messageType === "audio") {
    if (typeof parsed.file_key === "string" && parsed.file_key) {
      fileKeys.add(parsed.file_key);
    }
    if (typeof parsed.image_key === "string" && parsed.image_key) {
      imageKeys.add(parsed.image_key);
    }
    const name = typeof parsed.file_name === "string" ? parsed.file_name : messageType;
    return { text: `[${messageType}: ${name}]`, imageKeys: [...imageKeys], fileKeys: [...fileKeys] };
  }
  if (messageType === "post") {
    return parseFeishuPostContent(parsed, imageKeys, fileKeys);
  }
  if (messageType === "interactive") {
    return { text: formatFeishuInteractiveMessage(rawContent), imageKeys: [], fileKeys: [] };
  }
  return { text: typeof parsed.text === "string" ? parsed.text : `[${messageType}]`, imageKeys: [...imageKeys], fileKeys: [...fileKeys] };
}
function parseFeishuPostContent(parsed, imageKeys, fileKeys) {
  const locale = toRecord(parsed.zh_cn ?? parsed.en_us ?? parsed);
  const lines = [];
  if (typeof locale.title === "string" && locale.title.trim()) {
    lines.push(locale.title.trim());
  }
  const rows = Array.isArray(locale.content) ? locale.content : [];
  for (const row of rows) {
    if (!Array.isArray(row)) {
      continue;
    }
    const parts = [];
    for (const nodeRaw of row) {
      const node2 = toRecord(nodeRaw);
      if ((node2.tag === "text" || node2.tag === "md") && typeof node2.text === "string") {
        parts.push(node2.text);
      } else if (node2.tag === "a") {
        const label = typeof node2.text === "string" ? node2.text : "";
        const href = typeof node2.href === "string" ? node2.href : "";
        parts.push(href ? `[${label || href}](${href})` : label);
      } else if (node2.tag === "at") {
        const name = typeof node2.user_name === "string" ? node2.user_name : String(node2.user_id ?? "");
        parts.push(`@${name}`);
      } else if (node2.tag === "img" && typeof node2.image_key === "string" && node2.image_key) {
        imageKeys.add(node2.image_key);
        parts.push("[image]");
      } else if (node2.tag === "media" && typeof node2.file_key === "string" && node2.file_key) {
        fileKeys.add(node2.file_key);
        if (typeof node2.image_key === "string" && node2.image_key) {
          imageKeys.add(node2.image_key);
        }
        parts.push("[media]");
      }
    }
    if (parts.length > 0) {
      lines.push(parts.join(""));
    }
  }
  return { text: lines.join("\n").trim(), imageKeys: [...imageKeys], fileKeys: [...fileKeys] };
}
function book(holder) {
  holder.recentSenders ??= /* @__PURE__ */ new Map();
  return holder.recentSenders;
}
function recordFeishuRecentSender(holder, input) {
  const openId = input.openId.trim();
  if (!openId || openId === input.selfOpenId) {
    return;
  }
  if (input.senderType === "app" || input.senderType === "bot") {
    return;
  }
  const senders = book(holder);
  senders.delete(openId);
  senders.set(openId, { openId, ...input.name ? { name: input.name } : {}, chatType: input.chatType, lastSeenAt: input.at });
  while (senders.size > BOT_FEISHU_MAX_RECENT_SENDERS) {
    const oldest = senders.keys().next().value;
    if (oldest === void 0) {
      break;
    }
    senders.delete(oldest);
  }
}
function listFeishuRecentSenders(holder) {
  return [...holder?.recentSenders?.values() ?? []].toSorted((a, b) => b.lastSeenAt - a.lastSeenAt);
}
function feishuSenderNameLookup(bot, holder) {
  const members2 = new Map(bot.members.filter((member) => member.source === "feishu" && member.name.trim()).map((member) => [member.id, member.name.trim()]));
  return (openId) => {
    const id = openId.trim();
    return id ? members2.get(id) ?? holder?.recentSenders?.get(id)?.name : void 0;
  };
}
var FeishuApiError = class extends Error {
  feishuCode;
  httpStatus;
  constructor(message, options = {}) {
    super(message);
    this.name = "FeishuApiError";
    if (options.feishuCode !== void 0) {
      this.feishuCode = options.feishuCode;
    }
    if (options.httpStatus !== void 0) {
      this.httpStatus = options.httpStatus;
    }
  }
};
function parseFeishuApiResponse(raw, context, knownSecrets, httpStatus) {
  const rec = toRecord(raw);
  const code = typeof rec.code === "number" ? rec.code : 0;
  if (code !== 0) {
    const msg = typeof rec.msg === "string" ? rec.msg : "Feishu OpenAPI error";
    throw new FeishuApiError(`${context}: [${code}] ${redactFeishuSecrets(msg, knownSecrets)}`, { feishuCode: code, ...httpStatus !== void 0 ? { httpStatus } : {} });
  }
  return rec;
}
async function feishuDownloadMessageResource(deps, params) {
  const token = await deps.tenantAccessToken(params.signal);
  const url = `${deps.baseUrl}/open-apis/im/v1/messages/${encodeURIComponent(params.messageId)}/resources/${encodeURIComponent(params.fileKey)}?type=${encodeURIComponent(params.type)}`;
  const response = await deps.fetchImpl(url, { method: "GET", headers: { authorization: `Bearer ${token}` }, ...params.signal ? { signal: params.signal } : {} });
  if (!response.ok) {
    throw new FeishuApiError(`GET messageResource failed: HTTP ${response.status}`, { httpStatus: response.status });
  }
  const contentType = response.headers.get("content-type") ?? void 0;
  return { buffer: Buffer.from(await response.arrayBuffer()), ...contentType ? { mimeType: contentType } : {} };
}
async function feishuUploadImage(deps, buffer, fileName) {
  const token = await deps.tenantAccessToken();
  const form = new FormData();
  form.set("image_type", "message");
  form.set("image", new Blob([new Uint8Array(buffer)]), fileName);
  const response = await deps.fetchImpl(`${deps.baseUrl}/open-apis/im/v1/images`, { method: "POST", headers: { authorization: `Bearer ${token}` }, body: form });
  const rec = parseFeishuApiResponse(await response.json().catch(() => ({})), "im.v1.image.create", [deps.appSecret, token], response.status);
  const imageKey = String(toRecord(rec.data).image_key ?? rec.image_key ?? "");
  if (!imageKey) {
    throw new FeishuApiError("im.v1.image.create returned empty image_key");
  }
  return { imageKey };
}
async function feishuUploadFile(deps, buffer, fileName, fileType) {
  const token = await deps.tenantAccessToken();
  const form = new FormData();
  form.set("file_type", fileType);
  form.set("file_name", fileName);
  form.set("file", new Blob([new Uint8Array(buffer)]), fileName);
  const response = await deps.fetchImpl(`${deps.baseUrl}/open-apis/im/v1/files`, { method: "POST", headers: { authorization: `Bearer ${token}` }, body: form });
  const rec = parseFeishuApiResponse(await response.json().catch(() => ({})), "im.v1.file.create", [deps.appSecret, token], response.status);
  const fileKey = String(toRecord(rec.data).file_key ?? rec.file_key ?? "");
  if (!fileKey) {
    throw new FeishuApiError("im.v1.file.create returned empty file_key");
  }
  return { fileKey };
}
async function feishuAddReaction(requestJson, messageId, emojiType) {
  const rec = await requestJson("POST", `/open-apis/im/v1/messages/${encodeURIComponent(messageId)}/reactions`, { reaction_type: { emoji_type: emojiType } });
  return { reactionId: String(toRecord(rec.data).reaction_id ?? "") };
}
async function feishuDeleteReaction(requestJson, messageId, reactionId) {
  await requestJson("DELETE", `/open-apis/im/v1/messages/${encodeURIComponent(messageId)}/reactions/${encodeURIComponent(reactionId)}`);
}
async function feishuListReactions(requestJson, messageId, emojiType) {
  const query = emojiType ? `?reaction_type=${encodeURIComponent(emojiType)}` : "";
  const rec = await requestJson("GET", `/open-apis/im/v1/messages/${encodeURIComponent(messageId)}/reactions${query}`);
  const rawItems = toRecord(rec.data).items;
  const items = Array.isArray(rawItems) ? rawItems : [];
  return items.map((raw) => {
    const item = toRecord(raw);
    const operator = toRecord(item.operator);
    const reactionType = toRecord(item.reaction_type);
    return { reactionId: String(item.reaction_id ?? ""), emojiType: String(reactionType.emoji_type ?? ""), operatorId: String(operator.operator_id ?? ""), operatorType: String(operator.operator_type ?? "") };
  });
}
function parseListedMessage(raw) {
  const item = toRecord(raw);
  const sender = toRecord(item.sender);
  const body = toRecord(item.body);
  return { messageId: String(item.message_id ?? ""), ...typeof item.root_id === "string" && item.root_id ? { rootId: item.root_id } : {}, ...typeof item.parent_id === "string" && item.parent_id ? { parentId: item.parent_id } : {}, ...typeof item.upper_message_id === "string" && item.upper_message_id ? { upperMessageId: item.upper_message_id } : {}, ...typeof item.thread_id === "string" && item.thread_id ? { threadId: item.thread_id } : {}, ...typeof item.chat_id === "string" && item.chat_id ? { chatId: item.chat_id } : {}, msgType: String(item.msg_type ?? "text"), content: typeof body.content === "string" ? body.content : String(item.content ?? ""), ...typeof item.create_time === "string" ? { createTime: item.create_time } : {}, ...typeof sender.id === "string" && sender.id ? { senderId: sender.id } : {}, ...typeof sender.sender_type === "string" && sender.sender_type ? { senderType: sender.sender_type } : {}, ...typeof sender.sender_name === "string" && sender.sender_name.trim() ? { senderName: sender.sender_name.trim() } : {}, ...typeof item.deleted === "boolean" ? { deleted: item.deleted } : {} };
}
async function feishuGetChat(requestJson, chatId) {
  const rec = await requestJson("GET", `/open-apis/im/v1/chats/${encodeURIComponent(chatId)}`);
  const data = toRecord(rec.data);
  return { chatId: String(data.chat_id ?? chatId), name: String(data.name ?? ""), ...typeof data.description === "string" && data.description ? { description: data.description } : {}, ...typeof data.chat_mode === "string" ? { chatMode: data.chat_mode } : {}, ...typeof data.owner_id === "string" ? { ownerId: data.owner_id } : {} };
}
async function feishuListChatMembers(requestJson, chatId, params = {}) {
  const search = new URLSearchParams({ member_id_type: "open_id", page_size: String(params.pageSize ?? 100) });
  if (params.pageToken) {
    search.set("page_token", params.pageToken);
  }
  const rec = await requestJson("GET", `/open-apis/im/v1/chats/${encodeURIComponent(chatId)}/members?${search.toString()}`);
  const data = toRecord(rec.data);
  const rawItems = Array.isArray(data.items) ? data.items : [];
  const items = rawItems.map((raw) => {
    const item = toRecord(raw);
    return { openId: String(item.member_id ?? ""), name: String(item.name ?? ""), ...typeof item.member_id_type === "string" ? { memberIdType: item.member_id_type } : {} };
  }).filter((entry) => entry.openId.length > 0);
  return { items, hasMore: Boolean(data.has_more), ...typeof data.page_token === "string" && data.page_token ? { pageToken: data.page_token } : {} };
}
async function feishuListMessages(requestJson, params) {
  const search = new URLSearchParams({ container_id_type: params.containerIdType ?? "chat", container_id: params.containerId, page_size: String(params.pageSize ?? 20), sort_type: "ByCreateTimeDesc" });
  if (params.pageToken) {
    search.set("page_token", params.pageToken);
  }
  const rec = await requestJson("GET", `/open-apis/im/v1/messages?${search.toString()}`);
  const data = toRecord(rec.data);
  const rawItems = Array.isArray(data.items) ? data.items : [];
  return { items: rawItems.map(parseListedMessage), hasMore: Boolean(data.has_more), ...typeof data.page_token === "string" && data.page_token ? { pageToken: data.page_token } : {} };
}
async function feishuGetMessage(requestJson, messageId) {
  const rec = await requestJson("GET", `/open-apis/im/v1/messages/${encodeURIComponent(messageId)}`);
  const data = toRecord(rec.data);
  const rawItems = Array.isArray(data.items) ? data.items : [];
  return parseListedMessage(rawItems[0] ?? data);
}
async function feishuGetMessageTree(requestJson, messageId) {
  const rec = await requestJson("GET", `/open-apis/im/v1/messages/${encodeURIComponent(messageId)}?user_id_type=open_id`);
  const rawItems = toRecord(rec.data).items;
  return (Array.isArray(rawItems) ? rawItems : []).map(parseListedMessage);
}
async function feishuDeleteMessage(requestJson, messageId) {
  await requestJson("DELETE", `/open-apis/im/v1/messages/${encodeURIComponent(messageId)}`);
}
async function feishuPinMessage(requestJson, messageId) {
  await requestJson("POST", "/open-apis/im/v1/pins", { message_id: messageId });
}
async function feishuUnpinMessage(requestJson, messageId) {
  await requestJson("DELETE", `/open-apis/im/v1/pins/${encodeURIComponent(messageId)}`);
}
async function feishuPatchCard(requestJson, messageId, card) {
  await requestJson("PATCH", `/open-apis/im/v1/messages/${encodeURIComponent(messageId)}`, { content: JSON.stringify(card) });
}
async function feishuUpdateCardByToken(requestJson, token, card) {
  await requestJson("POST", "/open-apis/interactive/v1/card/update", { token, card });
}
async function feishuCreateCardEntity(requestJson, card) {
  const rec = await requestJson("POST", "/open-apis/cardkit/v1/cards", { type: "card_json", data: JSON.stringify(card) });
  const cardId = String(toRecord(rec.data).card_id ?? "");
  if (!cardId) {
    throw new Error("cardkit create returned no card_id");
  }
  return { cardId };
}
async function feishuUpdateCardEntity(requestJson, cardId, card, sequence) {
  await requestJson("PUT", `/open-apis/cardkit/v1/cards/${encodeURIComponent(cardId)}`, { card: { type: "card_json", data: JSON.stringify(card) }, sequence });
}
var HttpFeishuApiTransport = class {
  appId;
  appSecret;
  baseUrl;
  fetchImpl;
  cachedToken = null;
  constructor(options) {
    this.appId = options.appId;
    this.appSecret = options.appSecret;
    this.baseUrl = feishuBaseUrl(options.brand);
    this.fetchImpl = options.fetchImpl ?? fetch;
  }
  async tenantAccessToken(signal) {
    const now = Date.now();
    if (this.cachedToken && this.cachedToken.expiresAt - now > 12e4) {
      return this.cachedToken.value;
    }
    const response = await this.fetchImpl(`${this.baseUrl}/open-apis/auth/v3/tenant_access_token/internal`, { method: "POST", headers: { "content-type": "application/json; charset=utf-8" }, body: JSON.stringify({ app_id: this.appId, app_secret: this.appSecret }), ...signal ? { signal } : {} });
    const body = parseFeishuApiResponse(await response.json().catch(() => ({})), "tenant_access_token", [this.appSecret], response.status);
    const token = typeof body.tenant_access_token === "string" ? body.tenant_access_token : "";
    const expireSec = typeof body.expire === "number" ? body.expire : 7200;
    if (!token) {
      throw new FeishuApiError("tenant_access_token response missing token", { httpStatus: response.status });
    }
    this.cachedToken = { value: token, expiresAt: now + expireSec * 1e3 };
    return token;
  }
  async requestJson(method, path3, body, signal) {
    const token = await this.tenantAccessToken(signal);
    const response = await this.fetchImpl(`${this.baseUrl}${path3}`, { method, headers: { authorization: `Bearer ${token}`, ...body !== void 0 ? { "content-type": "application/json; charset=utf-8" } : {} }, ...body !== void 0 ? { body: JSON.stringify(body) } : {}, ...signal ? { signal } : {} });
    const json = await response.json().catch(() => ({}));
    if (!response.ok && typeof toRecord(json).code !== "number") {
      throw new FeishuApiError(`${method} ${path3}: HTTP ${response.status}`, { httpStatus: response.status });
    }
    return parseFeishuApiResponse(json, `${method} ${path3}`, [this.appSecret, token], response.status);
  }
  async getBotInfo() {
    const rec = await this.requestJson("GET", "/open-apis/bot/v3/info");
    const bot = toRecord(rec.bot ?? toRecord(rec.data).bot);
    const botOpenId = String(bot.open_id ?? "");
    const appName = String(bot.app_name ?? "");
    if (!botOpenId) {
      throw new FeishuApiError("bot/v3/info succeeded without bot.open_id");
    }
    return { botOpenId, appName, ...typeof bot.activate_status === "number" ? { activateStatus: bot.activate_status } : {} };
  }
  async sendMessage(params) {
    const rec = await this.requestJson("POST", `/open-apis/im/v1/messages?receive_id_type=${encodeURIComponent(params.receiveIdType)}`, { receive_id: params.receiveId, msg_type: params.msgType, content: params.content, uuid: params.uuid });
    const data = toRecord(rec.data);
    return { messageId: String(data.message_id ?? ""), ...typeof data.root_id === "string" && data.root_id ? { rootId: data.root_id } : {}, ...typeof data.thread_id === "string" && data.thread_id ? { threadId: data.thread_id } : {} };
  }
  async replyMessage(params) {
    const rec = await this.requestJson("POST", `/open-apis/im/v1/messages/${encodeURIComponent(params.messageId)}/reply`, { msg_type: params.msgType, content: params.content, ...params.replyInThread !== void 0 ? { reply_in_thread: params.replyInThread } : {}, uuid: params.uuid });
    const data = toRecord(rec.data);
    return { messageId: String(data.message_id ?? ""), ...typeof data.root_id === "string" && data.root_id ? { rootId: data.root_id } : {}, ...typeof data.thread_id === "string" && data.thread_id ? { threadId: data.thread_id } : {} };
  }
  addReaction(messageId, emojiType) {
    return feishuAddReaction(this.requestJson, messageId, emojiType);
  }
  deleteReaction(messageId, reactionId) {
    return feishuDeleteReaction(this.requestJson, messageId, reactionId);
  }
  listReactions(messageId, emojiType) {
    return feishuListReactions(this.requestJson, messageId, emojiType);
  }
  async listChats(params = {}) {
    const search = new URLSearchParams({ page_size: String(params.pageSize ?? 50) });
    if (params.pageToken) {
      search.set("page_token", params.pageToken);
    }
    const rec = await this.requestJson("GET", `/open-apis/im/v1/chats?${search.toString()}`);
    const data = toRecord(rec.data);
    const rawItems = Array.isArray(data.items) ? data.items : [];
    const items = rawItems.map((raw) => {
      const item = toRecord(raw);
      return { chatId: String(item.chat_id ?? ""), name: String(item.name ?? ""), ...typeof item.description === "string" && item.description ? { description: item.description } : {}, ...typeof item.chat_mode === "string" ? { chatMode: item.chat_mode } : {}, ...typeof item.owner_id === "string" ? { ownerId: item.owner_id } : {} };
    });
    return { items, hasMore: Boolean(data.has_more), ...typeof data.page_token === "string" && data.page_token ? { pageToken: data.page_token } : {} };
  }
  getChat(chatId) {
    return feishuGetChat((m, p, b, s) => this.requestJson(m, p, b, s), chatId);
  }
  listChatMembers(chatId, params) {
    return feishuListChatMembers((m, p, b, s) => this.requestJson(m, p, b, s), chatId, params);
  }
  listMessages(params) {
    return feishuListMessages((m, p, b, s) => this.requestJson(m, p, b, s), params);
  }
  getMessage(messageId) {
    return feishuGetMessage((m, p, b, s) => this.requestJson(m, p, b, s), messageId);
  }
  getMessageTree(messageId) {
    return feishuGetMessageTree((m, p, b, s) => this.requestJson(m, p, b, s), messageId);
  }
  deleteMessage(messageId) {
    return feishuDeleteMessage((m, p, b, s) => this.requestJson(m, p, b, s), messageId);
  }
  pinMessage(messageId) {
    return feishuPinMessage((m, p, b, s) => this.requestJson(m, p, b, s), messageId);
  }
  unpinMessage(messageId) {
    return feishuUnpinMessage((m, p, b, s) => this.requestJson(m, p, b, s), messageId);
  }
  patchCard(messageId, card) {
    return feishuPatchCard((m, p, b, s) => this.requestJson(m, p, b, s), messageId, card);
  }
  createCardEntity(card) {
    return feishuCreateCardEntity((m, p, b, s) => this.requestJson(m, p, b, s), card);
  }
  updateCardEntity(cardId, card, sequence) {
    return feishuUpdateCardEntity((m, p, b, s) => this.requestJson(m, p, b, s), cardId, card, sequence);
  }
  updateCardByToken(token, card) {
    return feishuUpdateCardByToken((m, p, b, s) => this.requestJson(m, p, b, s), token, card);
  }
  mediaDeps() {
    return { baseUrl: this.baseUrl, appSecret: this.appSecret, fetchImpl: this.fetchImpl, tenantAccessToken: (signal) => this.tenantAccessToken(signal) };
  }
  downloadMessageResource(params) {
    return feishuDownloadMessageResource(this.mediaDeps(), params);
  }
  uploadImage(buffer, fileName) {
    return feishuUploadImage(this.mediaDeps(), buffer, fileName);
  }
  uploadFile(buffer, fileName, fileType) {
    return feishuUploadFile(this.mediaDeps(), buffer, fileName, fileType);
  }
};
var import_stream = __toESM(require_stream(), 1);
var import_extension = __toESM(require_extension(), 1);
var import_permessage_deflate = __toESM(require_permessage_deflate(), 1);
var import_receiver = __toESM(require_receiver(), 1);
var import_sender = __toESM(require_sender(), 1);
var import_subprotocol = __toESM(require_subprotocol(), 1);
var import_websocket = __toESM(require_websocket(), 1);
var import_websocket_server = __toESM(require_websocket_server(), 1);
var wrapper_default = import_websocket.default;
var FRAME_TYPE_CONTROL = 0;
var FRAME_TYPE_DATA = 1;
var NativeFeishuWsTransport = class {
  appId;
  appSecret;
  baseUrl;
  fetchImpl;
  socket = null;
  pingTimer = null;
  reconnectTimer = null;
  handler = null;
  serviceId = 0;
  pingIntervalMs = 12e4;
  reconnectIntervalMs = 1e4;
  closed = false;
  fragments = /* @__PURE__ */ new Map();
  constructor(options) {
    this.appId = options.appId;
    this.appSecret = options.appSecret;
    this.baseUrl = feishuBaseUrl(options.brand);
    this.fetchImpl = options.fetchImpl ?? fetch;
  }
  async connect(handler) {
    this.closed = false;
    this.handler = handler;
    const config2 = await this.pullEndpointConfig();
    this.serviceId = config2.serviceId;
    this.pingIntervalMs = config2.pingIntervalMs;
    this.reconnectIntervalMs = config2.reconnectIntervalMs;
    await this.openSocket(config2.connectUrl);
  }
  async close() {
    this.closed = true;
    this.clearTimers();
    this.fragments.clear();
    const socket = this.socket;
    this.socket = null;
    if (socket) {
      socket.removeAllListeners();
      socket.on("error", () => void 0);
      try {
        socket.terminate();
      } catch {
      }
    }
  }
  clearTimers() {
    if (this.pingTimer) {
      clearTimeout(this.pingTimer);
      this.pingTimer = null;
    }
    if (this.reconnectTimer) {
      clearTimeout(this.reconnectTimer);
      this.reconnectTimer = null;
    }
  }
  async pullEndpointConfig() {
    const response = await this.fetchImpl(`${this.baseUrl}/callback/ws/endpoint`, { method: "POST", headers: { "content-type": "application/json; charset=utf-8", locale: "zh" }, body: JSON.stringify({ AppID: this.appId, AppSecret: this.appSecret }) });
    const rec = parseFeishuApiResponse(await response.json().catch(() => ({})), "callback/ws/endpoint", [this.appSecret], response.status);
    const data = toRecord(rec.data);
    const connectUrl = typeof data.URL === "string" ? data.URL : "";
    if (!connectUrl) {
      throw new FeishuApiError("callback/ws/endpoint returned no URL");
    }
    const parsedUrl = new URL(connectUrl);
    const clientConfig = toRecord(data.ClientConfig);
    const pingSec = typeof clientConfig.PingInterval === "number" ? clientConfig.PingInterval : 120;
    const reconnectSec = typeof clientConfig.ReconnectInterval === "number" ? clientConfig.ReconnectInterval : 30;
    return { connectUrl, serviceId: Number(parsedUrl.searchParams.get("service_id") ?? "0") || 0, pingIntervalMs: Math.max(5e3, pingSec * 1e3), reconnectIntervalMs: Math.max(2e3, reconnectSec * 1e3) };
  }
  openSocket(connectUrl) {
    return new Promise((resolve2, reject) => {
      const ws = new wrapper_default(connectUrl);
      let settled = false;
      const done = (error2) => {
        if (settled) {
          return;
        }
        settled = true;
        if (error2) {
          reject(error2);
        } else {
          resolve2();
        }
      };
      ws.on("open", () => {
        if (this.closed) {
          ws.terminate();
          done(new Error("Feishu WS closed during handshake"));
          return;
        }
        this.socket = ws;
        this.schedulePing();
        done();
      });
      ws.on("message", (raw) => {
        const bytes = raw instanceof Uint8Array ? raw : Array.isArray(raw) ? Buffer.concat(raw) : Buffer.from(raw);
        void this.handleBinaryFrame(bytes);
      });
      ws.on("error", (error2) => {
        if (!settled) {
          done(new Error(redactFeishuSecrets(error2.message, [this.appSecret])));
        }
      });
      ws.on("close", () => {
        if (this.socket === ws) {
          this.socket = null;
        }
        if (!this.closed) {
          this.scheduleReconnect();
        }
      });
    });
  }
  schedulePing() {
    if (this.pingTimer) {
      clearTimeout(this.pingTimer);
    }
    this.pingTimer = setTimeout(() => {
      if (this.closed || !this.socket || this.socket.readyState !== wrapper_default.OPEN) {
        return;
      }
      this.sendFrame({ seqId: 0n, logId: 0n, service: this.serviceId, method: FRAME_TYPE_CONTROL, headers: [{ key: "type", value: "ping" }] });
      this.schedulePing();
    }, this.pingIntervalMs);
    this.pingTimer.unref?.();
  }
  scheduleReconnect() {
    if (this.closed || this.reconnectTimer) {
      return;
    }
    this.reconnectTimer = setTimeout(() => {
      this.reconnectTimer = null;
      if (this.closed || !this.handler) {
        return;
      }
      void this.connect(this.handler).catch(() => {
        if (!this.closed) {
          this.scheduleReconnect();
        }
      });
    }, this.reconnectIntervalMs);
    this.reconnectTimer.unref?.();
  }
  sendFrame(frame) {
    if (this.socket?.readyState === wrapper_default.OPEN) {
      this.socket.send(encodeFeishuWsFrame(frame));
    }
  }
  async handleBinaryFrame(bytes) {
    let frame;
    try {
      frame = decodeFeishuWsFrame(bytes);
    } catch {
      return;
    }
    const headers = Object.fromEntries(frame.headers.map((h) => [h.key, h.value]));
    if (frame.method === FRAME_TYPE_CONTROL) {
      if (headers.type === "pong" && frame.payload) {
        try {
          const pong = toRecord(JSON.parse(Buffer.from(frame.payload).toString("utf8")));
          if (typeof pong.PingInterval === "number" && pong.PingInterval > 0) {
            this.pingIntervalMs = pong.PingInterval * 1e3;
          }
        } catch {
        }
      }
      return;
    }
    if (frame.method !== FRAME_TYPE_DATA) {
      return;
    }
    const payloadBytes = this.mergeFragment(headers, frame.payload ?? new Uint8Array());
    if (!payloadBytes) {
      return;
    }
    const startedAt = Date.now();
    const ack = { code: 200 };
    try {
      const parsed = toRecord(JSON.parse(Buffer.from(payloadBytes).toString("utf8")));
      const header = toRecord(parsed.header);
      const eventType = String(header.event_type ?? parsed.type ?? "");
      if (this.handler && (eventType === "im.message.receive_v1" || eventType === "im.message.reaction.created_v1" || eventType === "im.message.reaction.deleted_v1" || eventType === "card.action.trigger")) {
        const result = await this.handler(eventType, parsed);
        if (result !== void 0) {
          ack.data = Buffer.from(JSON.stringify(result), "utf8").toString("base64");
        }
      }
    } catch {
      ack.code = 500;
    }
    this.sendFrame({ ...frame, headers: [...frame.headers, { key: "biz_rt", value: String(Date.now() - startedAt) }], payload: Buffer.from(JSON.stringify(ack), "utf8") });
  }
  mergeFragment(headers, payload) {
    const sum = Number(headers.sum ?? "1");
    const seq = Number(headers.seq ?? "0");
    const messageId = headers.message_id ?? "";
    if (!Number.isInteger(sum) || sum <= 1 || !messageId) {
      return payload;
    }
    if (!Number.isInteger(seq) || seq < 0 || seq >= sum) {
      return null;
    }
    const now = Date.now();
    for (const [id, entry2] of this.fragments) {
      if (now - entry2.at > 15e3) {
        this.fragments.delete(id);
      }
    }
    const entry = this.fragments.get(messageId) ?? { parts: Array.from({ length: sum }), at: now };
    if (entry.parts.length !== sum) {
      this.fragments.delete(messageId);
      return null;
    }
    entry.parts[seq] = payload;
    this.fragments.set(messageId, entry);
    if (!entry.parts.every((part) => part !== void 0)) {
      return null;
    }
    this.fragments.delete(messageId);
    return Buffer.concat(entry.parts);
  }
};
function feishuOutboxAccount(appId) {
  return `feishu:${appId}`;
}
function defaultFeishuTransports(params) {
  return { api: new HttpFeishuApiTransport(params), ws: new NativeFeishuWsTransport(params) };
}
async function attachFeishuAckReaction(session, externalId, messageId, emoji2, itemUid) {
  await session.receipts.takeReceipt({ messageId, emoji: emoji2, externalId, ...itemUid ? { itemUid } : {} });
}
async function releaseFeishuPendingAcks(session, externalId) {
  await session.receipts.releaseByConversation(externalId);
}
async function releaseFeishuItemAcks(session, itemUid) {
  await session.receipts.releaseByItem(itemUid);
}
async function buildBotFeishuStatus(bot, session, baseDir) {
  const config2 = bot.feishu;
  if (!config2) {
    return { configured: false, enabled: false, connected: false, wsConnected: false, state: "disconnected", hasSecret: false, encryptedStorage: false, whitelistedChats: 0, chats: [], directMessages: true, otherChats: "none", activeTopicHours: 24, allowProactiveWrites: false, readOnlyMode: false, ownerOpenIds: [], recentSenders: [] };
  }
  const [secretPresent, encrypted] = await Promise.all([hasFeishuSecret(config2.appId, baseDir), isFeishuSecretEncrypted(config2.appId, baseDir)]);
  const state = session?.state ?? "disconnected";
  const connected = state === "connected" || state === "ready";
  const botOpenId = session?.botOpenId ?? config2.botOpenId;
  const botName = session?.botName ?? config2.botName;
  return { configured: true, enabled: config2.enabled, connected, wsConnected: session?.wsConnected ?? false, state, appId: config2.appId, brand: config2.brand, ...botOpenId ? { botOpenId } : {}, ...botName ? { botName } : {}, hasSecret: secretPresent, encryptedStorage: encrypted, whitelistedChats: config2.chats.length, chats: config2.chats.map((chat) => ({ chatId: chat.chatId, ...chat.name ? { name: chat.name } : {}, listen: chat.listen, ...chat.allowProactiveWrites !== void 0 ? { allowProactiveWrites: chat.allowProactiveWrites } : {} })), directMessages: config2.directMessages, otherChats: config2.otherChats, activeTopicHours: config2.activeTopicHours, allowProactiveWrites: config2.allowProactiveWrites, readOnlyMode: config2.readOnlyMode, ackEmoji: config2.ackEmoji, ownerOpenIds: config2.ownerOpenIds, ...config2.defaultInboundLaneId ? { defaultInboundLaneId: config2.defaultInboundLaneId } : {}, recentSenders: listFeishuRecentSenders(session), ...config2.itemTopics ? { itemTopics: config2.itemTopics } : {}, ...session?.lastEventAt !== void 0 ? { lastEventAt: session.lastEventAt } : {}, ...session?.lastError ? { lastError: session.lastError } : {} };
}
function toLocalFeishuStatus(detail, fallbackAppId) {
  return { source: "feishu", appId: detail.appId ?? fallbackAppId, state: detail.state, connected: detail.connected, wsConnected: detail.wsConnected, ...detail.botOpenId ? { botOpenId: detail.botOpenId } : {}, ...detail.botName ? { botName: detail.botName } : {}, whitelistedChats: detail.whitelistedChats, hasSecret: detail.hasSecret, encryptedStorage: detail.encryptedStorage, readOnlyMode: detail.readOnlyMode, allowProactiveWrites: detail.allowProactiveWrites, ...detail.lastEventAt !== void 0 ? { lastEventAt: detail.lastEventAt } : {}, ...detail.lastError ? { lastError: detail.lastError } : {} };
}
async function probeFeishuCredentials(input) {
  const secret = input.appSecret?.trim() || await readFeishuSecret(input.appId, input.credentialOptions).catch(() => null);
  if (!secret) {
    return { ok: false, appId: input.appId, brand: input.brand, error: "No Feishu App Secret stored for this App ID." };
  }
  const factory = input.createTransports ?? defaultFeishuTransports;
  const { api } = factory({ appId: input.appId, appSecret: secret, brand: input.brand });
  try {
    const info = await api.getBotInfo();
    const chats = await api.listChats({ pageSize: 50 }).catch(() => null);
    return { ok: true, appId: input.appId, brand: input.brand, botOpenId: info.botOpenId, botName: info.appName, ...chats ? { chatCount: chats.items.length } : {} };
  } catch (error2) {
    return { ok: false, appId: input.appId, brand: input.brand, error: redactFeishuSecrets(error2 instanceof Error ? error2.message : String(error2), [secret]) };
  }
}
var installed = null;
function installLeaveLines(next) {
  installed = next;
}
function installedLeaveLines() {
  return installed;
}
function buildFeishuCardEnvelope(params) {
  const textTags = (params.textTagList ?? []).filter((entry) => entry.text.trim().length > 0).slice(0, 3).map((entry) => ({ tag: "text_tag", text: { tag: "plain_text", content: feishuTextSafe(entry.text.trim()) }, color: entry.color ?? "neutral" }));
  return { schema: "2.0", config: { update_multi: true, summary: { content: feishuTextSafe(params.summary).slice(0, 200) } }, header: { title: { tag: "plain_text", content: feishuTextSafe(params.title) }, ...params.subtitle ? { subtitle: { tag: "plain_text", content: feishuTextSafe(params.subtitle) } } : {}, ...textTags.length > 0 ? { text_tag_list: textTags } : {}, template: params.template ?? "blue" }, body: { elements: params.elements } };
}
function buildAdaptiveButtonElements(buttons) {
  if (buttons.length === 0) {
    return [];
  }
  const canInlineRow = buttons.length >= 2 && buttons.length <= 3 && buttons.every((btn) => !btn.description && [...btn.label].length <= 10);
  if (canInlineRow) {
    return [{ tag: "column_set", flex_mode: "bisect", horizontal_spacing: "8px", columns: buttons.map((btn) => ({ tag: "column", width: "weighted", weight: 1, elements: [{ tag: "button", type: btn.type ?? "default", width: "fill", text: { tag: "plain_text", content: feishuTextSafe(btn.label) }, behaviors: [{ type: "callback", value: btn.value }] }] })) }];
  }
  const elements = [];
  for (const btn of buttons) {
    if (btn.description) {
      elements.push({ tag: "markdown", content: `**${feishuTextSafe(btn.label)}** — ${feishuTextSafe(btn.description)}` });
    }
    elements.push({ tag: "button", type: btn.type ?? "default", width: "fill", text: { tag: "plain_text", content: feishuTextSafe(btn.label) }, behaviors: [{ type: "callback", value: btn.value }] });
  }
  return elements;
}
function buildChoiceCard(input) {
  const buttons = input.choices.map((label, index) => ({ label, type: index === 0 ? "primary" : "default", value: { v: 1, kind: "choice", botId: input.botId, convKey: input.convKey, choiceId: String(index), label } }));
  const elements = [{ tag: "markdown", content: feishuTextSafe(input.text) }, ...buildAdaptiveButtonElements(buttons)];
  const fallbackText = [input.text.trim(), input.choices.map((label, index) => `${index + 1}. ${label}`).join("\n")].filter(Boolean).join("\n\n");
  return { card: buildFeishuCardEnvelope({ title: "请选择", summary: input.text.trim() || "请选择一个选项", template: "blue", elements }), fallbackText };
}
function buildPromptCard(input) {
  const { prompt, botId, convKey, isPublicGroup } = input;
  const masked = isPublicGroup && prompt.raisedBy === "orca";
  if (masked) {
    const notice = prompt.wokenBy ? `由 ${prompt.wokenBy} 在 Orca 触发的任务需要确认。为保护隐私，详情已隐藏，请返回 Orca 查看并处理。` : "Orca 内部任务需要确认。为保护隐私，详情已隐藏，请返回 Orca 查看并处理。";
    return { card: buildFeishuCardEnvelope({ title: "需要在 Orca 中确认", summary: "需要在 Orca 中确认", template: "orange", elements: [{ tag: "markdown", content: feishuTextSafe(notice) }] }), fallbackText: notice };
  }
  if (prompt.kind === "unsupported") {
    const text = prompt.text?.trim() || "当前请求需要在 Orca 客户端内回复或确认。";
    return { card: buildFeishuCardEnvelope({ title: "需要进一步处理", summary: text, template: "orange", elements: [{ tag: "markdown", content: feishuTextSafe(text) }] }), fallbackText: text };
  }
  const title = prompt.kind === "approval" ? `需要授权：${prompt.tool}` : prompt.header?.trim() || "需要你的选择";
  const detail = prompt.kind === "approval" ? prompt.summary?.trim() || `Agent 请求执行工具 \`${prompt.tool}\`` : prompt.question.trim();
  const buttons = prompt.options.map((opt, index) => ({ label: opt.label, ...opt.description ? { description: opt.description } : {}, type: index === 0 ? "primary" : "default", value: { v: 1, kind: "prompt", botId, convKey, promptId: prompt.promptId, optionId: opt.id, label: opt.label } }));
  const fallbackText = [`**${title}**`, detail, prompt.options.map((opt, idx) => `${idx + 1}. ${opt.label}`).join("\n")].filter(Boolean).join("\n\n");
  return { card: buildFeishuCardEnvelope({ title, summary: `${title} - ${detail}`, template: prompt.kind === "approval" ? "orange" : "blue", elements: [{ tag: "markdown", content: feishuTextSafe(detail) }, ...buildAdaptiveButtonElements(buttons)] }), fallbackText };
}
function buildResolvedStatusCard(input) {
  return buildFeishuCardEnvelope({ title: input.title, summary: input.title, template: input.tone, elements: [{ tag: "markdown", content: feishuTextSafe(input.detail) }] });
}
function compileFieldsBlock(fields) {
  const elements = [];
  for (let index = 0; index < fields.length; index += 2) {
    const pair = fields.slice(index, index + 2);
    elements.push({ tag: "column_set", flex_mode: "bisect", horizontal_spacing: "12px", columns: pair.map((field) => ({ tag: "column", width: "weighted", weight: 1, elements: [{ tag: "markdown", content: `**${feishuTextSafe(field.label)}**
${feishuTextSafe(field.value)}` }] })) });
  }
  return elements;
}
function compileTableBlock(block) {
  const columns = block.columns.map((header, idx) => ({ name: `c${idx}`, display_name: feishuTextSafe(header), data_type: "text", width: "auto" }));
  const rows = block.rows.map((row) => {
    const rec = {};
    for (let idx = 0; idx < block.columns.length; idx += 1) {
      rec[`c${idx}`] = feishuTextSafe(String(row[idx] ?? ""));
    }
    return rec;
  });
  const elements = [];
  if (block.caption.trim()) {
    elements.push({ tag: "markdown", content: `**${feishuTextSafe(block.caption)}**` });
  }
  elements.push({ tag: "table", page_size: Math.min(Math.max(rows.length, 1), 10), row_height: "low", header_style: { bold: true, background_style: "grey" }, columns, rows });
  const headerLine = block.columns.join(" | ");
  const rowLines = block.rows.map((row) => row.map((cell) => String(cell ?? "")).join(" | "));
  return { elements, fallback: [`**${block.caption}**`, headerLine, ...rowLines].join("\n") };
}
function compileChartBlock(block) {
  const lines = [`**${feishuTextSafe(block.title)}**`];
  if (block.chart.kind === "pie") {
    const total = block.chart.segments.reduce((sum, seg) => sum + seg.value, 0) || 1;
    for (const seg of block.chart.segments) {
      const pct = Math.round(seg.value / total * 100);
      lines.push(`- ${feishuTextSafe(seg.label)}: ${seg.value} (${pct}%)`);
    }
  } else {
    for (const series of block.chart.series) {
      const pairs = block.chart.categories.map((category, idx) => `${feishuTextSafe(category)}=${series.values[idx] ?? 0}`);
      lines.push(`- **${feishuTextSafe(series.name)}**: ${pairs.join(", ")}`);
    }
  }
  const content = lines.join("\n");
  return { element: { tag: "markdown", content }, fallback: content };
}
async function compileSlackCardToFeishuCard2(card, options = {}) {
  const elements = [];
  const fallbackLines = [`**${card.title}**`];
  if (card.subtitle) {
    fallbackLines.push(card.subtitle);
  }
  for (const block of card.blocks) {
    switch (block.type) {
      case "text": {
        const safe = feishuTextSafe(block.text);
        elements.push({ tag: "markdown", content: block.muted ? `*${safe}*` : safe });
        fallbackLines.push(block.text);
        break;
      }
      case "fields": {
        elements.push(...compileFieldsBlock(block.fields));
        fallbackLines.push(block.fields.map((f) => `- **${f.label}**: ${f.value}`).join("\n"));
        break;
      }
      case "table": {
        const compiled = compileTableBlock(block);
        elements.push(...compiled.elements);
        fallbackLines.push(compiled.fallback);
        break;
      }
      case "chart": {
        const compiled = compileChartBlock(block);
        elements.push(compiled.element);
        fallbackLines.push(compiled.fallback);
        break;
      }
      case "image": {
        const imageKey = options.uploadImageUrl ? await options.uploadImageUrl(block.url, block.alt).catch(() => null) : null;
        if (imageKey) {
          elements.push({ tag: "img", img_key: imageKey, alt: { tag: "plain_text", content: feishuTextSafe(block.alt) } });
        } else {
          elements.push({ tag: "markdown", content: `[${feishuTextSafe(block.alt)}](${block.url})` });
        }
        fallbackLines.push(`[${block.alt}](${block.url})`);
        break;
      }
      case "divider": {
        elements.push({ tag: "hr" });
        fallbackLines.push("---");
        break;
      }
      case "links": {
        elements.push({ tag: "column_set", flex_mode: "none", horizontal_spacing: "8px", columns: block.links.map((link) => ({ tag: "column", width: "auto", elements: [{ tag: "button", type: "default", text: { tag: "plain_text", content: feishuTextSafe(link.label) }, behaviors: [{ type: "open_url", default_url: link.url }] }] })) });
        fallbackLines.push(block.links.map((link) => `[${link.label}](${link.url})`).join(" · "));
        break;
      }
    }
  }
  return { card: buildFeishuCardEnvelope({ title: card.title, ...card.subtitle ? { subtitle: card.subtitle } : {}, summary: card.subtitle ? `${card.title} - ${card.subtitle}` : card.title, elements }), fallbackText: fallbackLines.filter(Boolean).join("\n\n") };
}
function validateNativeFeishuCard2(input) {
  return validateFeishuNativeCard(input);
}
function asRecord2(value) {
  return value && typeof value === "object" && !Array.isArray(value) ? Object.fromEntries(Object.entries(value)) : null;
}
function renderNativeCardFallbackText(card) {
  const lines = [];
  const header = asRecord2(card.header);
  const headerTitle = asRecord2(header?.title)?.content;
  if (typeof headerTitle === "string" && headerTitle.trim()) {
    lines.push(`**${headerTitle.trim()}**`);
  }
  const config2 = asRecord2(card.config);
  const summary = asRecord2(config2?.summary)?.content;
  if (typeof summary === "string" && summary.trim() && summary.trim() !== headerTitle) {
    lines.push(summary.trim());
  }
  const elements = asRecord2(card.body)?.elements;
  if (Array.isArray(elements)) {
    for (const el of elements) {
      const rec = asRecord2(el);
      if (rec?.tag === "markdown" && typeof rec.content === "string" && rec.content.trim()) {
        lines.push(rec.content.trim());
      }
    }
  }
  return lines.join("\n\n") || "[Feishu Card]";
}
function lazyZodSchema(factory) {
  return factory();
}
var OPEN = String.fromCharCode(1);
var CLOSE = String.fromCharCode(2);
var PLACEHOLDER = new RegExp(`${OPEN}(\\d+)${CLOSE}`, "g");
var DELIMITERS = new RegExp(`[${OPEN}${CLOSE}]`, "g");
function markdownPlainLine(line) {
  const spans = [];
  return line.replace(DELIMITERS, "").replace(/`([^`]*)`/g, (_, code) => `${OPEN}${spans.push(code) - 1}${CLOSE}`).trim().replace(/^(#{1,6}|>|[-*+]|\d+[.)])(?:\s+|$)/, "").replace(/!?\[([^\]]*)\]\([^)]*\)/g, "$1").replace(/(\*\*|__)(.+?)\1/g, "$2").replace(/(^|[^\w*])[*_]([^*_\s][^*_]*?)[*_](?=[^\w*]|$)/g, "$1$2").replace(PLACEHOLDER, (_, index) => spans[Number(index)] ?? "").trim();
}
var BOT_ITEM_OPEN_STATUSES = ["planned", "working", "waiting", "needs_you"];
function isOpenBotItemStatus(status) {
  return BOT_ITEM_OPEN_STATUSES.includes(status);
}
var BOT_ITEM_LIMITS = { title: 200, description: 2e4, doneMeans: 2e3, text: 8e3, wait: 200, links: 1e3, listPage: 50, listPageMax: 100, eventsPage: 50 };
function botItemEventId(id) {
  return `e${id}`;
}
function parseBotItemEventId(value) {
  const match = /^e?(\d+)$/.exec(value.trim());
  return match ? Number(match[1]) : null;
}
var DAY_MS = 24 * 60 * 6e4;
var BOT_ITEM_ASK_LIMITS = { questions: 5, options: 8, prompt: 500, label: 150, detail: 500 };
var L = BOT_ITEM_ASK_LIMITS;
function distinct(values) {
  return new Set(values).size === values.length;
}
var OptionSchema = lazyZodSchema(() => object({ label: string2().trim().min(1, "An option needs its label.").max(L.label), detail: string2().trim().max(L.detail).optional() }));
var QuestionSchema = lazyZodSchema(() => object({ prompt: string2().trim().min(1, "A decision needs its question.").max(L.prompt), options: array(OptionSchema).max(L.options, `A decision takes up to ${L.options} options.`), recommended: number2().int().min(0).optional(), multi: boolean2().optional() }).refine((question) => question.recommended === void 0 || question.recommended < question.options.length, "The recommended option is not one of its options.").refine((question) => distinct(question.options.map((option) => option.label)), "Each option of a decision needs its own label."));
var BotItemAskSchema = lazyZodSchema(() => object({ context: string2().trim().max(BOT_ITEM_LIMITS.text).optional(), questions: array(QuestionSchema).min(1).max(L.questions, `An ask takes up to ${L.questions} decisions.`).refine((questions) => distinct(questions.map((question) => question.prompt)), "Each decision needs its own question.") }));
function botItemQuestionLine(text) {
  for (const line of text.split("\n")) {
    const plain = markdownPlainLine(line);
    if (plain) {
      return plain;
    }
  }
  return "";
}
function botItemAskOf(data) {
  const parsed = BotItemAskSchema.safeParse(data.ask);
  return parsed.success ? parsed.data : null;
}
function botItemQuestionShape(data) {
  const ask = botItemAskOf(data);
  if (!ask) {
    return { body: typeof data.text === "string" ? data.text : "", decisions: [] };
  }
  return { body: ask.context ?? "", decisions: ask.questions.map((question) => ({ question: question.prompt, replies: question.options.map((option, index) => ({ label: option.label, ...option.detail ? { detail: option.detail } : {}, recommended: question.recommended === index })), ...question.multi ? { multi: true } : {} })) };
}
function botItemQuickReplyText(shape, decision, reply) {
  return shape.decisions.length > 1 ? `${botItemQuestionLine(decision.question)} → ${reply.label}` : reply.label;
}
function botItemPicksText(replies, checked, other) {
  const parts = replies.filter((reply) => checked.has(reply.label)).map((reply) => reply.label);
  const extra = other?.trim();
  if (extra) {
    parts.push(extra);
  }
  return parts.join(", ");
}
var BotItemError = class extends Error {
  code;
  data;
  constructor(code, message, data) {
    super(message);
    this.name = "BotItemError";
    this.code = code;
    this.data = data;
  }
};
var STATUS_PRESENTATION = { needs_you: { label: "待你决定", glyph: "●", glyphColor: "orange", template: "grey", tagColor: "orange" }, working: { label: "进行中", glyph: "◑", glyphColor: "yellow", template: "grey", tagColor: "yellow" }, waiting: { label: "等待中", glyph: "◒", glyphColor: "neutral", template: "grey", tagColor: "wathet" }, planned: { label: "计划中", glyph: "◌", glyphColor: "neutral", template: "grey", tagColor: "neutral" }, done: { label: "已完成", glyph: "✔", glyphColor: "green", template: "grey", tagColor: "green" }, canceled: { label: "已取消", glyph: "⊘", glyphColor: "neutral", template: "grey", tagColor: "neutral" } };
function itemStatusPillText(status) {
  const meta2 = STATUS_PRESENTATION[status];
  return `${meta2.glyph} ${meta2.label}`;
}
function itemStatusLabel(status) {
  return STATUS_PRESENTATION[status].label;
}
function itemStatusGlyph(status) {
  return STATUS_PRESENTATION[status].glyph;
}
function itemStatusTagColor(status) {
  return STATUS_PRESENTATION[status].tagColor;
}
function itemStatusCardTemplate(status) {
  return STATUS_PRESENTATION[status].template;
}
function itemStatusGlyphMarkdown(status) {
  const meta2 = STATUS_PRESENTATION[status];
  return `<font color='${meta2.glyphColor}'>${meta2.glyph}</font>`;
}
function formatItemTopicLaneLabel(laneName) {
  const trimmed = laneName?.trim();
  return trimmed ? trimmed : "Home";
}
var OWNER_MENTION_OPEN_ID_RE = /^ou_[A-Za-z0-9_-]+$/;
function buildOwnerMentionMarkdown(ownerOpenIds) {
  const ids = [...new Set((ownerOpenIds ?? []).map((id) => id.trim()).filter((id) => OWNER_MENTION_OPEN_ID_RE.test(id)))];
  if (ids.length === 0) {
    return null;
  }
  return `${ids.map((id) => `<at id=${id}></at>`).join(" ")} 请你决策：`;
}
function buildItemNeedsYouCard(input) {
  const laneLabel = formatItemTopicLaneLabel(input.laneName);
  const title = `[${laneLabel}] #${input.item.number} 待你决定`;
  const elements = [];
  const fallbackLines = [title, `事项：#${input.item.number} ${input.item.title}`];
  const ask = input.ask;
  const ownerMention = buildOwnerMentionMarkdown(input.ownerOpenIds);
  if (ownerMention) {
    elements.push({ tag: "markdown", content: ownerMention });
  }
  const isSingleChoice = ask !== null && ask.questions.length === 1 && !ask.questions[0].multi && ask.questions[0].options.length > 0;
  if (isSingleChoice) {
    const question = ask.questions[0];
    const introParts = [];
    if (ask.context?.trim()) {
      introParts.push(ask.context.trim());
      fallbackLines.push(ask.context.trim());
    }
    introParts.push(`**${question.prompt}**`);
    fallbackLines.push(question.prompt);
    elements.push({ tag: "markdown", content: feishuTextSafe(introParts.join("\n\n")) });
    const buttons = question.options.map((opt, index) => {
      fallbackLines.push(`${index + 1}. ${opt.label}${question.recommended === index ? " (推荐)" : ""}${opt.detail ? ` — ${opt.detail}` : ""}`);
      const type = question.recommended === index ? "primary" : "default";
      return { label: question.recommended === index ? `${opt.label} (推荐)` : opt.label, ...opt.detail ? { description: opt.detail } : {}, type, value: { v: 1, kind: "item_ask", itemUid: input.item.uid, itemNumber: input.item.number, questionEventId: input.questionEventId, questionIndex: 0, optionLabel: opt.label, ...input.item.laneId ? { laneId: input.item.laneId } : {} } };
    });
    elements.push(...buildAdaptiveButtonElements(buttons));
  } else if (ask && ask.questions.length > 0) {
    if (ask.context?.trim()) {
      elements.push({ tag: "markdown", content: feishuTextSafe(ask.context.trim()) });
      fallbackLines.push(ask.context.trim());
    }
    const formElements = [];
    ask.questions.forEach((question, qIndex) => {
      const heading = ask.questions.length > 1 ? `**${qIndex + 1}. ${question.prompt}**` : `**${question.prompt}**`;
      const detailLines = question.options.filter((opt) => Boolean(opt.detail?.trim())).map((opt) => `- **${opt.label}**：${opt.detail.trim()}`);
      formElements.push({ tag: "markdown", content: feishuTextSafe([heading, ...detailLines].join("\n")) });
      fallbackLines.push(question.prompt);
      if (question.options.length > 0) {
        const options = question.options.map((opt, optIndex) => {
          fallbackLines.push(`  - ${opt.label}${question.recommended === optIndex ? " (推荐)" : ""}`);
          return { text: { tag: "plain_text", content: feishuTextSafe(question.recommended === optIndex ? `${opt.label} (推荐)` : opt.label) }, value: opt.label };
        });
        if (question.multi) {
          formElements.push({ tag: "multi_select_static", name: `q_${qIndex}`, width: "fill", placeholder: { tag: "plain_text", content: "可多选..." }, options });
        } else {
          const recOpt = question.recommended !== void 0 ? question.options[question.recommended] : void 0;
          formElements.push({ tag: "select_static", name: `q_${qIndex}`, width: "fill", placeholder: { tag: "plain_text", content: "请选择..." }, ...recOpt ? { initial_option: recOpt.label } : {}, options });
        }
      } else {
        formElements.push({ tag: "input", name: `q_${qIndex}`, width: "fill", placeholder: { tag: "plain_text", content: "请输入回答..." } });
      }
    });
    formElements.push({ tag: "input", name: "extra_note", width: "fill", placeholder: { tag: "plain_text", content: "补充说明（可选）" } });
    formElements.push({ tag: "button", name: "submit_item_ask", action_type: "form_submit", type: "primary", width: "fill", text: { tag: "plain_text", content: "提交回答" }, behaviors: [{ type: "callback", value: { v: 1, kind: "item_ask", mode: "form", itemUid: input.item.uid, itemNumber: input.item.number, questionEventId: input.questionEventId, questionCount: ask.questions.length, ...input.item.laneId ? { laneId: input.item.laneId } : {} } }] });
    elements.push({ tag: "form", name: "item_ask_form", elements: formElements });
  } else {
    const bodyText = input.text.trim() || "需要你的确认或补充信息。";
    elements.push({ tag: "markdown", content: feishuTextSafe(bodyText) });
    fallbackLines.push(bodyText);
  }
  const freeReplyHint = "也可以直接在本话题回复文字或图片自由回答。";
  elements.push({ tag: "hr" }, { tag: "markdown", content: freeReplyHint });
  fallbackLines.push(freeReplyHint);
  return { card: buildFeishuCardEnvelope({ title, subtitle: input.item.title, textTagList: [{ text: itemStatusPillText("needs_you"), color: itemStatusTagColor("needs_you") }, { text: `🏷️ ${laneLabel.slice(0, 18)}`, color: "neutral" }], summary: `${title} - ${input.item.title}`, template: "grey", elements }), fallbackText: fallbackLines.join("\n") };
}
function assembleItemAskFormAnswer(shape, formValue) {
  const lines = [];
  shape.decisions.forEach((decision, index) => {
    const raw = formValue[`q_${index}`];
    if (decision.multi) {
      const pickedValues = Array.isArray(raw) ? raw.filter((entry) => typeof entry === "string" && entry.trim().length > 0) : typeof raw === "string" && raw.trim() ? [raw.trim()] : [];
      const checked = new Set(pickedValues);
      const extras = pickedValues.filter((val) => !decision.replies.some((reply) => reply.label === val));
      const picked = botItemPicksText(decision.replies, checked, extras.join(", "));
      if (picked) {
        lines.push(shape.decisions.length > 1 ? `${botItemQuestionLine(decision.question)} → ${picked}` : picked);
      }
      return;
    }
    const chosen = typeof raw === "string" ? raw.trim() : "";
    if (!chosen) {
      return;
    }
    const matchedReply = decision.replies.find((reply) => reply.label === chosen);
    if (matchedReply) {
      lines.push(botItemQuickReplyText(shape, decision, matchedReply));
    } else {
      lines.push(shape.decisions.length > 1 ? `${botItemQuestionLine(decision.question)} → ${chosen}` : chosen);
    }
  });
  const extra = typeof formValue.extra_note === "string" ? formValue.extra_note.trim() : "";
  if (extra) {
    lines.push(extra);
  }
  return lines.join("\n").trim();
}
function buildItemAskResolvedCard(input) {
  return buildFeishuCardEnvelope({ title: input.title, summary: input.title, template: input.tone, elements: [{ tag: "markdown", content: feishuTextSafe(input.detail) }] });
}
var MAX_DISPLAYED_LINKS = 3;
function formatItemTopicTitle(laneName, itemNumber, title) {
  return `[${formatItemTopicLaneLabel(laneName)}] #${itemNumber} ${title}`;
}
function collapseInline(raw) {
  return raw.replace(/\s+/g, " ").replace(/^(?:#{1,6}\s+|[-*+]\s+)/, "").trim();
}
function truncateChars(text, maxChars) {
  const chars = [...text];
  return chars.length <= maxChars ? { text, truncated: false } : { text: `${chars.slice(0, maxChars).join("").trimEnd()}…`, truncated: true };
}
function summarizeSnippet(raw, inlineLimit, previewLimit, preferSentence) {
  const trimmed = raw.trim();
  const inline = collapseInline(trimmed);
  if (!/\r?\n/.test(trimmed) && [...inline].length <= inlineLimit) {
    return { preview: inline, truncated: false };
  }
  const firstLine = collapseInline(trimmed.split(/\r?\n/, 1)[0] ?? "") || inline;
  const sentence = preferSentence ? /^(.{15,70}?)(?:[。；]|\.\s)/.exec(firstLine)?.[1] : void 0;
  if (sentence) {
    return { preview: `${sentence.trimEnd()}…`, truncated: true };
  }
  const clipped = truncateChars(preferSentence ? firstLine : inline, previewLimit);
  return { preview: clipped.truncated ? clipped.text : `${clipped.text}…`, truncated: true };
}
function normalizeCardMarkdown(raw, maxChars) {
  const normalized = raw.replace(/\r\n/g, "\n").trim().split("\n").map((line) => {
    const heading = /^#{1,6}\s+(.+?)\s*#*$/.exec(line.trim());
    return heading?.[1] ? `**${heading[1]}**` : line.trimEnd();
  }).join("\n").replace(/\n{3,}/g, "\n\n").trim();
  return truncateChars(normalized, maxChars).text;
}
function formatCappedLinks(entries, formatEntry) {
  if (entries.length === 0) {
    return null;
  }
  const shown = entries.slice(0, MAX_DISPLAYED_LINKS).map(formatEntry).join(" · ");
  return entries.length > MAX_DISPLAYED_LINKS ? `${shown} 等 ${entries.length} 个` : shown;
}
function formatLinkSummaries(links) {
  const list = links ?? [];
  return { prText: formatCappedLinks(list.filter((link) => link.kind === "pr"), (entry) => entry.pr?.shown ? `[#${entry.pr.number} (${entry.pr.state})](${entry.pr.url})` : entry.ref), workerText: formatCappedLinks(list.filter((link) => link.kind === "dispatch"), (entry) => `${truncateChars(collapseInline(entry.title?.trim() || entry.ref), 36).text} (${entry.state})`) };
}
function buildLinksColumnSet(prText, workerText) {
  const col = (content) => ({ tag: "column", width: "weighted", weight: 1, elements: [{ tag: "markdown", content: feishuTextSafe(content) }] });
  return { tag: "column_set", flex_mode: "bisect", horizontal_spacing: "12px", columns: [col(`🔀 **PR**
${prText}`), col(`🤖 **执行**
${workerText}`)] };
}
function buildCollapsibleDetails(detailSections, hasDescription, doneMeansTruncated) {
  const panelTitle = hasDescription && doneMeansTruncated ? "📄 详细说明与完整验收标准" : hasDescription ? "📄 查看详细说明" : doneMeansTruncated ? "📄 查看完整验收标准" : "📄 查看完整备注";
  return { tag: "collapsible_panel", expanded: false, padding: "8px 12px 8px 12px", vertical_spacing: "8px", border: { color: "grey", corner_radius: "6px" }, header: { title: { tag: "plain_text", content: feishuTextSafe(panelTitle) }, vertical_align: "center" }, elements: detailSections.map((section) => ({ tag: "markdown", content: feishuTextSafe(section) })) };
}
function buildItemTopicRootCard(input) {
  const laneLabel = formatItemTopicLaneLabel(input.laneName);
  const title = formatItemTopicTitle(laneLabel, input.item.number, input.item.title);
  const statusLabel = itemStatusLabel(input.item.status);
  const statusGlyph = itemStatusGlyphMarkdown(input.item.status);
  const summaryLines = [];
  const fallbackLines = [title, `${itemStatusGlyph(input.item.status)} ${statusLabel} · 🏷️ ${laneLabel}`];
  const detailSections = [];
  const addLine = (icon, label, text) => {
    summaryLines.push(`${icon} **${label}**：${feishuTextSafe(text)}`);
    fallbackLines.push(`${label}：${text}`);
  };
  const waitNote = input.item.status === "waiting" ? input.waitNote?.trim() ?? "" : "";
  const closeNote = input.item.status === "done" || input.item.status === "canceled" ? input.item.closeNote?.trim() ?? "" : "";
  const doneMeans = input.item.doneMeans?.trim() ?? "";
  const description = input.item.description?.trim() ?? "";
  if (waitNote) {
    const note = summarizeSnippet(waitNote, 100, 100, false);
    addLine(statusGlyph, "等待", note.preview);
    if (note.truncated) {
      detailSections.push(`⏳ **完整等待原因**
${normalizeCardMarkdown(waitNote, 800)}`);
    }
  } else if (closeNote) {
    const isCanceled = input.item.status === "canceled";
    const note = summarizeSnippet(closeNote, 100, 100, false);
    addLine(statusGlyph, isCanceled ? "取消原因" : "结果", note.preview);
    if (note.truncated) {
      const heading = isCanceled ? "🚫 **完整取消原因**" : "✅ **完整结单说明**";
      detailSections.push(`${heading}
${normalizeCardMarkdown(closeNote, 800)}`);
    }
  } else if (input.item.status === "needs_you") {
    addLine(statusGlyph, "待你决定", "请在下方卡片选择或直接回复本话题");
  }
  let doneMeansTruncated = false;
  if (doneMeans) {
    const done = summarizeSnippet(doneMeans, 80, 70, true);
    doneMeansTruncated = done.truncated;
    addLine("🎯", "目标", done.preview);
    if (done.truncated) {
      detailSections.push(`🎯 **完整验收目标**
${normalizeCardMarkdown(doneMeans, 800)}`);
    }
  }
  const { prText, workerText } = formatLinkSummaries(input.links);
  const hasBothLinks = prText !== null && workerText !== null;
  if (hasBothLinks) {
    fallbackLines.push(`PR：${prText}`, `执行：${workerText}`);
  } else {
    if (prText) {
      addLine("🔀", "PR", prText);
    }
    if (workerText) {
      addLine("🤖", "执行", workerText);
    }
  }
  if (description) {
    const cleaned = normalizeCardMarkdown(description, 1500);
    detailSections.push(detailSections.length > 0 ? `📝 **详细说明**
${cleaned}` : cleaned);
    fallbackLines.push(`说明：${truncateChars(collapseInline(description), 200).text}`);
  }
  const elements = [...summaryLines.length > 0 ? [{ tag: "markdown", content: summaryLines.join("\n") }] : [], ...hasBothLinks ? [buildLinksColumnSet(prText, workerText)] : [], ...detailSections.length > 0 ? [buildCollapsibleDetails(detailSections, Boolean(description), doneMeansTruncated)] : []];
  if (elements.length === 0) {
    elements.push({ tag: "markdown", content: "📝 暂无验收目标与补充说明" });
  }
  const footer = input.reusedTopic ? `💬 已绑定当前话题 · 直接回复文字或图片即可同步为 #${input.item.number} 评论 · Orca Item #${input.item.number}` : `💬 直接在此话题回复文字或图片，即可同步为 #${input.item.number} 评论 · Orca Item #${input.item.number}`;
  elements.push({ tag: "hr" }, { tag: "div", text: { tag: "plain_text", content: feishuTextSafe(footer), text_size: "notation", text_color: "grey" } });
  fallbackLines.push(footer);
  return { card: buildFeishuCardEnvelope({ title, textTagList: [{ text: itemStatusPillText(input.item.status), color: itemStatusTagColor(input.item.status) }, { text: `🏷️ ${truncateChars(laneLabel, 18).text}`, color: "neutral" }], summary: `${itemStatusGlyph(input.item.status)} ${title} · ${statusLabel}`, template: itemStatusCardTemplate(input.item.status), elements }), fallbackText: fallbackLines.join("\n") };
}
function buildItemStatusTransitionCard(input) {
  const laneLabel = formatItemTopicLaneLabel(input.laneName);
  const title = `[${laneLabel}] #${input.item.number} ${itemStatusLabel(input.status)}`;
  const bodyLines = [`📌 **事项**：#${input.item.number} ${feishuTextSafe(input.item.title)}`, ...input.note?.trim() ? [input.status === "waiting" ? `${itemStatusGlyphMarkdown("waiting")} **等待原因**：${feishuTextSafe(input.note.trim())}` : `📝 **备注**：${feishuTextSafe(input.note.trim())}`] : []];
  return { card: buildFeishuCardEnvelope({ title, textTagList: [{ text: itemStatusPillText(input.status), color: itemStatusTagColor(input.status) }, { text: `🏷️ ${truncateChars(laneLabel, 18).text}`, color: "neutral" }], summary: `${itemStatusGlyph(input.status)} ${title} - ${input.item.title}`, template: itemStatusCardTemplate(input.status), elements: [{ tag: "markdown", content: bodyLines.join("\n") }] }), fallbackText: [title, ...bodyLines].join("\n") };
}
async function handleItemAskCardCallback(input) {
  const { hooks, session, bot, operatorOpenId, eventId, messageId, token, value, formValue, now } = input;
  const config2 = bot.feishu;
  if (!config2) {
    return { toast: { type: "warning", content: "飞书通道未配置" } };
  }
  if (config2.readOnlyMode) {
    return { toast: { type: "warning", content: "当前处于只读模式，无法提交决策" } };
  }
  const isOwner = Boolean(operatorOpenId && config2.ownerOpenIds.includes(operatorOpenId));
  if (!isOwner) {
    return { toast: { type: "warning", content: "仅 Bot 主人可回答该决策卡片" } };
  }
  const itemUid = typeof value.itemUid === "string" ? value.itemUid.trim() : "";
  const itemNumber = typeof value.itemNumber === "number" && Number.isFinite(value.itemNumber) ? value.itemNumber : 0;
  const questionEventId = typeof value.questionEventId === "string" ? value.questionEventId.trim() : "";
  if (!itemUid || !questionEventId) {
    return { toast: { type: "error", content: "决策卡片缺少事项标识" } };
  }
  const store = hooks.itemsStore();
  if (!store) {
    return { toast: { type: "error", content: "事项存储当前不可用" } };
  }
  let answerText = "";
  if (typeof value.optionLabel === "string" && value.optionLabel.trim()) {
    answerText = value.optionLabel.trim();
  } else if (formValue) {
    const numericQuestionId = parseBotItemEventId(questionEventId);
    let shape = botItemQuestionShape({});
    if (numericQuestionId !== null) {
      const events = await store.events(itemUid, Math.max(0, numericQuestionId - 1), 10).catch(() => []);
      const questionEvent = events.find((evt) => evt.id === numericQuestionId);
      if (questionEvent) {
        shape = botItemQuestionShape(questionEvent.data);
      }
    }
    answerText = assembleItemAskFormAnswer(shape, formValue);
    if (!answerText) {
      return { toast: { type: "warning", content: "请至少选择一个选项或填写补充说明" } };
    }
  } else {
    return { toast: { type: "error", content: "无法解析决策选项" } };
  }
  const requestId = `feishu:card:${eventId || `${messageId}:${now}`}`;
  try {
    await hooks.submitOwnerComment({ botId: bot.id, itemUid, text: answerText, requestId, questionId: questionEventId });
  } catch (error2) {
    if (error2 instanceof BotItemError && (error2.code === "item_changed" || error2.code === "item_closed" || error2.code === "not_found" || error2.code === "question_closed")) {
      const staleCard = buildItemAskResolvedCard({ title: "该问题已关闭 / 已更新", detail: error2.message, tone: "grey" });
      await session.cards.applyDelayedUpdate(session.api, token, staleCard, now);
      return { toast: { type: "warning", content: "该问题已关闭或已更新" }, card: { type: "raw", data: staleCard } };
    }
    return { toast: { type: "error", content: error2 instanceof Error ? error2.message : "提交决策失败" } };
  }
  if (messageId) {
    session.cards.markResolved(messageId, answerText, operatorOpenId, now);
  }
  await store.updateFeishuTopicSyncState(itemUid, { lastQuestionCardMessageId: null }, now).catch(() => void 0);
  void hooks.refreshRootCard(bot.id, itemUid).catch(() => void 0);
  const label = itemNumber > 0 ? `#${itemNumber}` : "事项";
  const greenCard = buildItemAskResolvedCard({ title: `已回答 ${label}`, detail: answerText, tone: "green" });
  await session.cards.applyDelayedUpdate(session.api, token, greenCard, now);
  return { toast: { type: "success", content: `已回答 ${label}：${answerText.slice(0, 40)}` }, card: { type: "raw", data: greenCard } };
}
var FEISHU_CARD_RECORD_TTL_MS = 14 * 24 * 36e5;
var FEISHU_DELAYED_TOKEN_TTL_MS = 30 * 6e4;
var FEISHU_DELAYED_TOKEN_MAX_UPDATES = 2;
var FeishuCardRegistry = class {
  cards = /* @__PURE__ */ new Map();
  tokens = /* @__PURE__ */ new Map();
  promptToMessage = /* @__PURE__ */ new Map();
  register(input) {
    const ttlMs = input.ttlMs ?? FEISHU_CARD_RECORD_TTL_MS;
    const record2 = { messageId: input.messageId, botId: input.botId, convKey: input.convKey, kind: input.kind, ...input.promptId ? { promptId: input.promptId } : {}, createdAt: input.now, expiresAt: input.now + ttlMs };
    this.cards.set(input.messageId, record2);
    if (input.promptId) {
      this.promptToMessage.set(input.promptId, input.messageId);
    }
  }
  get(messageId, now) {
    const card = this.cards.get(messageId);
    if (!card) {
      return null;
    }
    return { card, expired: now > card.expiresAt };
  }
  markResolved(messageId, label, by, now) {
    const card = this.cards.get(messageId);
    if (card && !card.resolved) {
      card.resolved = { label, by, at: now };
    }
  }
  markPromptResolved(promptId, label, by, now) {
    const messageId = this.promptToMessage.get(promptId);
    if (!messageId) {
      return null;
    }
    this.markResolved(messageId, label, by, now);
    return messageId;
  }
  async applyDelayedUpdate(api, token, card, now) {
    const trimmed = token?.trim();
    if (!trimmed) {
      return { updated: false, reason: "missing_token" };
    }
    const existing = this.tokens.get(trimmed) ?? { issuedAt: now, updatesUsed: 0 };
    if (!this.tokens.has(trimmed)) {
      this.tokens.set(trimmed, existing);
    }
    if (now - existing.issuedAt > FEISHU_DELAYED_TOKEN_TTL_MS) {
      return { updated: false, reason: "token_expired" };
    }
    if (existing.updatesUsed >= FEISHU_DELAYED_TOKEN_MAX_UPDATES) {
      return { updated: false, reason: "token_exhausted" };
    }
    existing.updatesUsed += 1;
    try {
      await api.updateCardByToken(trimmed, card);
      return { updated: true, updatesUsed: existing.updatesUsed };
    } catch (error2) {
      console.warn(`[feishu] delayed card update failed (decision already persisted): ${error2 instanceof Error ? error2.message : String(error2)}`);
      return { updated: false, reason: "api_error" };
    }
  }
};
function isAuthorizedOperator(bot, operatorOpenId, botOpenId) {
  const config2 = bot.feishu;
  if (!config2 || !operatorOpenId || botOpenId && operatorOpenId === botOpenId) {
    return { authorized: false, role: "member" };
  }
  const isOwner = config2.ownerOpenIds.includes(operatorOpenId);
  const member = bot.members.find((m) => m.source === "feishu" && m.id === operatorOpenId);
  const hasExplicitList = config2.ownerOpenIds.length > 0 || bot.members.some((m) => m.source === "feishu");
  if (isOwner) {
    return { authorized: true, role: "owner", ...member?.name ? { name: member.name } : {} };
  }
  if (member) {
    return { authorized: true, role: "member", ...member.name ? { name: member.name } : {} };
  }
  if (!hasExplicitList) {
    return { authorized: true, role: "member" };
  }
  return { authorized: false, role: "member" };
}
async function handleFeishuCardCallback(deps, session, bot, payload) {
  const config2 = bot.feishu;
  if (!config2 || !config2.enabled || bot.paused) {
    return { toast: { type: "warning", content: "机器人当前未启用" } };
  }
  const header = toRecord(payload.header);
  const event = toRecord(payload.event ?? payload);
  const operator = toRecord(event.operator);
  const context = toRecord(event.context);
  const action = toRecord(event.action);
  const eventId = typeof header.event_id === "string" && header.event_id.trim() || typeof event.event_id === "string" && event.event_id.trim() || "";
  const operatorOpenId = typeof operator.open_id === "string" ? operator.open_id.trim() : "";
  const messageId = typeof context.open_message_id === "string" && context.open_message_id.trim() || typeof event.open_message_id === "string" && event.open_message_id.trim() || "";
  const chatId = typeof context.open_chat_id === "string" && context.open_chat_id.trim() || typeof event.open_chat_id === "string" && event.open_chat_id.trim() || "";
  const token = typeof event.token === "string" ? event.token.trim() : void 0;
  const value = toRecord(action.value);
  const formValue = isPlainRecord(action.form_value) ? action.form_value : void 0;
  const now = deps.now();
  session.lastEventAt = now;
  if (eventId && session.dedup.seen([`card_evt:${eventId}`], now)) {
    return { toast: { type: "info", content: "已处理" } };
  }
  if (value.kind === "item_ask" && deps.itemAsk) {
    return handleItemAskCardCallback({ hooks: deps.itemAsk, session, bot, operatorOpenId, eventId, messageId, ...token ? { token } : {}, value, ...formValue ? { formValue } : {}, now });
  }
  const lookup = messageId ? session.cards.get(messageId, now) : null;
  if (!lookup || lookup.expired) {
    const expiredCard = buildResolvedStatusCard({ title: "已处理 / 已过期", detail: "该交互卡片未登记或已过期，状态未变更。", tone: "grey" });
    return { toast: { type: "warning", content: "卡片已过期或未登记" }, card: { type: "raw", data: expiredCard } };
  }
  const auth = isAuthorizedOperator(bot, operatorOpenId, session.botOpenId ?? config2.botOpenId);
  if (!auth.authorized) {
    return { toast: { type: "warning", content: "无权限操作此卡片" } };
  }
  const registered = lookup.card;
  if (registered.resolved) {
    const alreadyCard = buildResolvedStatusCard({ title: "已处理", detail: `此前已选择：${registered.resolved.label}`, tone: "grey" });
    return { toast: { type: "info", content: "该卡片已处理" }, card: { type: "raw", data: alreadyCard } };
  }
  const seam = deps.seam();
  if (!seam) {
    return { toast: { type: "error", content: "会话服务当前不可用" } };
  }
  const rawKind = typeof value.kind === "string" ? value.kind : registered.kind;
  const convExternalId = typeof value.convKey === "string" && value.convKey.trim() || registered.convKey;
  const convKey = { source: "feishu", externalId: convExternalId };
  const host = deps.conversationHost();
  if (rawKind === "prompt") {
    const promptId = typeof value.promptId === "string" && value.promptId.trim() || registered.promptId || "";
    const optionId = typeof value.optionId === "string" ? value.optionId.trim() : "";
    const label2 = typeof value.label === "string" && value.label.trim() || optionId || "已确认";
    if (!promptId) {
      return { toast: { type: "error", content: "缺少 promptId" } };
    }
    await seam.answer(host, convKey, promptId, optionId ? { optionId } : { text: label2 });
    session.cards.markResolved(messageId, label2, operatorOpenId, now);
    const greenCard2 = buildResolvedStatusCard({ title: `已选择：${label2}`, detail: `已将选择「${label2}」提交给 ${bot.name}。`, tone: "green" });
    await session.cards.applyDelayedUpdate(session.api, token, greenCard2, now);
    return { toast: { type: "success", content: `已选择：${label2}` }, card: { type: "raw", data: greenCard2 } };
  }
  const parsedParts = parseFeishuExternalId(convExternalId);
  const resolvedChatId = parsedParts?.chatId ?? chatId;
  const label = typeof value.label === "string" && value.label.trim() || (rawKind === "custom_form" || formValue ? "提交表单" : "触发操作");
  const deliveryId = `feishu:card:${eventId || `${messageId}:${now}`}`;
  const replyText = rawKind === "choice" ? label : formValue ? `[Feishu Card Form: ${label}]
${JSON.stringify(formValue)}` : `[Feishu Card Action: ${label}]
${JSON.stringify(value)}`;
  const asker = { userId: operatorOpenId, ...auth.name ? { name: auth.name } : {}, role: auth.role, place: { kind: parsedParts?.isDmHome ? "direct_message" : "group_message", id: resolvedChatId }, text: replyText, context: [], url: feishuAppLinkUrl(config2.brand, resolvedChatId), messageRef: formatFeishuRef({ appId: config2.appId, chatId: resolvedChatId, ...parsedParts ? { rootId: parsedParts.topicKey } : {}, messageId }) };
  await seam.send(host, convKey, deliveryId, { text: replyText, asker, reply: { account: feishuOutboxAccount(config2.appId) } });
  if (rawKind === "choice") {
    session.cards.markResolved(messageId, label, operatorOpenId, now);
  }
  const greenCard = buildResolvedStatusCard({ title: `已选择：${label}`, detail: `已将「${label}」发送给 ${bot.name}。`, tone: "green" });
  await session.cards.applyDelayedUpdate(session.api, token, greenCard, now);
  return { toast: { type: "success", content: `已选择：${label}` }, card: { type: "raw", data: greenCard } };
}
var sink = null;
function setFeishuDiagnosticSink(next) {
  sink = next;
}
function logFeishuDiagnostic(event, detail = {}) {
  if (sink) {
    sink(event, detail);
    return;
  }
  if (process.env.ORCA_FEISHU_QUIET === "1") {
    return;
  }
  const message = detail.consoleMessage ?? `[feishu] ${event}`;
  const attributes = detail.attributes ? ` ${JSON.stringify(detail.attributes)}` : "";
  const reason = detail.error instanceof Error ? ` ${detail.error.message}` : "";
  console.warn(`${message}${attributes}${reason}`);
}
function sweepFeishuRootCards(input) {
  const { bridge } = input;
  if (!bridge) {
    return;
  }
  for (const bot of input.bots) {
    if (!input.hasSession(bot.id)) {
      continue;
    }
    void bridge.refreshDriftedRootCards(bot.id).catch((error2) => {
      logFeishuDiagnostic("card.sweep-failed", { error: error2, attributes: { botId: bot.id } });
    });
  }
}
async function bindFeishuItemTopic(input) {
  const { api, bot, item, store, targetChatId, appId, now } = input;
  if (!isOpenBotItemStatus(item.status)) {
    logFeishuDiagnostic("item-topic.skipped-closed-item", { attributes: { itemUid: item.uid, itemNumber: item.number, status: item.status }, level: "info" });
    return null;
  }
  const reusable = await input.unboundTopics.findReusable({ store, bot, item, targetChatId, linkStore: input.linkStore(), chatRootOf: input.chatRootOf, now });
  const reused = Boolean(reusable);
  const written = await input.rootCards.sendNew({ api, bot, item, store, targetChatId, uuid: buildFeishuIdempotencyKey(reused ? `item-bind:${item.uid}:${reusable.rootMessageId}` : `item-root:${item.uid}:${targetChatId}`), reusedTopic: reused, ...reusable ? { replyTo: reusable.rootMessageId } : {} });
  const topic = await store.upsertFeishuTopic({ itemUid: item.uid, botId: bot.id, appId, laneId: item.laneId ?? null, chatId: targetChatId, rootMessageId: reusable?.rootMessageId ?? written.messageId, threadId: reusable?.threadId ?? written.threadId ?? null, lastSyncedEventId: 0, rootCardId: written.cardId, rootCardSequence: written.cardId ? 0 : null, rootCardHash: written.fellBack ? null : written.hash, ...reused && !written.fellBack ? { overviewMessageId: written.messageId } : {} }, now);
  if (reusable) {
    input.unboundTopics.consume(targetChatId, reusable.rootMessageId);
  }
  return { topic, mode: reused ? "reused" : "created" };
}
function eligibleItemTopicBot(input) {
  if (!input.enabled()) {
    return null;
  }
  const bot = input.bots().find((entry) => entry.id === input.botId);
  return bot && !bot.paused && bot.feishu?.enabled && !bot.feishu.readOnlyMode && bot.feishu.itemTopics?.enabled && bot.feishu.itemTopics.chatId ? bot : null;
}
function itemTopicLaneName(lanes, laneId) {
  return laneId ? lanes.find((entry) => entry.id === laneId)?.name ?? null : null;
}
async function itemTopicApi(input) {
  return input.session?.api ?? (input.resolveApi ? await input.resolveApi(input.bot) : null);
}
import { readFile as readFile4 } from "node:fs/promises";
import { basename } from "node:path";
function isFeishuOriginRequestId(value) {
  if (typeof value !== "string") {
    return null;
  }
  if (value.startsWith("feishu:card:")) {
    return "card";
  }
  if (value.startsWith("feishu:msg:")) {
    return "msg";
  }
  return null;
}
function commentImagesOf(data) {
  if (!Array.isArray(data.images)) {
    return [];
  }
  const out = [];
  for (const raw of data.images) {
    if (typeof raw === "object" && raw !== null && "path" in raw && typeof raw.path === "string" && raw.path.trim()) {
      out.push({ path: raw.path, name: "name" in raw && typeof raw.name === "string" && raw.name.trim() ? raw.name : basename(raw.path), bytes: "bytes" in raw && typeof raw.bytes === "number" ? raw.bytes : 0 });
    }
  }
  return out;
}
function buildCommentPostContent(text, imageKeys) {
  const rows = [];
  if (text.trim()) {
    rows.push([{ tag: "md", text: feishuTextSafe(text) }]);
  }
  for (const imageKey of imageKeys) {
    rows.push([{ tag: "img", image_key: imageKey }]);
  }
  if (rows.length === 0) {
    rows.push([{ tag: "text", text: "(empty comment)" }]);
  }
  return JSON.stringify({ zh_cn: { content: rows } });
}
async function sendInteractiveOrFallbackReply(api, params) {
  try {
    const res = await api.replyMessage({ messageId: params.rootMessageId, msgType: "interactive", content: params.content ?? JSON.stringify(params.card), replyInThread: true, uuid: params.uuid });
    return { ...res, fellBack: false };
  } catch (error2) {
    logFeishuDiagnostic("card.reply-failed", { error: error2, attributes: { rootMessageId: params.rootMessageId } });
    const res = await api.replyMessage({ messageId: params.rootMessageId, msgType: "post", content: markdownToFeishuPost(params.fallbackText), replyInThread: true, uuid: buildFeishuIdempotencyKey(`${params.uuid}:fallback`) });
    return { ...res, fellBack: true };
  }
}
async function uploadCommentImages(api, images, readCommentImage) {
  const keys = [];
  for (const image of images) {
    try {
      const loaded = readCommentImage ? await readCommentImage(image) : { buffer: await readFile4(image.path), fileName: image.name || basename(image.path) };
      if (!loaded) {
        continue;
      }
      const uploaded = await api.uploadImage(loaded.buffer, loaded.fileName);
      if (uploaded.imageKey) {
        keys.push(uploaded.imageKey);
      }
    } catch (error2) {
      logFeishuDiagnostic("comment.image-upload-failed", { error: error2, attributes: { imageName: image.name }, consoleMessage: `[feishu] failed to upload item comment image ${image.name}` });
    }
  }
  return keys;
}
var EVENTS_PAGE_SIZE = 50;
async function resolveQuestionCard(api, item, messageId, card) {
  try {
    await api.patchCard(messageId, card);
  } catch (error2) {
    logFeishuDiagnostic("card.question-resolved-failed", { error: error2, attributes: { itemUid: item.uid, itemNumber: item.number, messageId } });
  }
}
var OWNER_REPLY_SIGNATURE = "🧑 主人在 Orca 回复";
var QUOTED_QUESTION_CHARS = 60;
function quoteFor(text) {
  const line = botItemQuestionLine(text).trim();
  const chars = [...line];
  return chars.length > QUOTED_QUESTION_CHARS ? `${chars.slice(0, QUOTED_QUESTION_CHARS).join("").trimEnd()}…` : line;
}
async function answeredQuestionLine(store, itemUid, data) {
  const words = (text) => typeof text === "string" && text.trim() ? quoteFor(text) || null : null;
  const askedId = typeof data.answers === "string" ? parseBotItemEventId(data.answers) : null;
  if (askedId !== null) {
    const [asked] = await store.events(itemUid, askedId - 1, 1).catch(() => []);
    if (asked && asked.id === askedId) {
      const ask = botItemAskOf(asked.data);
      if (ask?.questions.length === 1) {
        const prompt = quoteFor(ask.questions[0].prompt);
        if (prompt) {
          return prompt;
        }
      }
      const quote = words(asked.data.text);
      if (quote) {
        return quote;
      }
    }
  }
  return words(data.asked);
}
async function ownerReplyText(store, itemUid, data, text) {
  const quote = await answeredQuestionLine(store, itemUid, data);
  const heading = quote ? `${OWNER_REPLY_SIGNATURE}（针对「${quote}」）：` : `${OWNER_REPLY_SIGNATURE}：`;
  const body = text.trim();
  return body ? `${heading}

${body}` : heading;
}
async function syncItemTopicEvents(params) {
  const { api, bot, item, topic, store, session, laneName, newlyCreatedRoot, now } = params;
  let cursor = topic.lastSyncedEventId;
  let lastQuestionEventId = topic.lastQuestionEventId;
  let lastQuestionCardMessageId = topic.lastQuestionCardMessageId;
  let needsRootPatch = !newlyCreatedRoot && topic.laneId !== (item.laneId ?? null);
  let lastEchoOrigin = null;
  const convKey = buildFeishuExternalId({ appId: topic.appId, chatId: topic.chatId, isDirect: false, rootId: topic.rootMessageId });
  for (; ; ) {
    const batch = await store.events(item.uid, cursor, EVENTS_PAGE_SIZE);
    if (batch.length === 0) {
      break;
    }
    for (let idx = 0; idx < batch.length; idx += 1) {
      const event = batch[idx];
      const nextEvent = batch[idx + 1];
      if (event.kind === "commented") {
        const echoOrigin = isFeishuOriginRequestId(event.data.requestId);
        if (echoOrigin) {
          lastEchoOrigin = echoOrigin;
          cursor = event.id;
          await store.updateFeishuTopicSyncState(item.uid, { lastSyncedEventId: cursor, laneId: item.laneId ?? null }, now);
          continue;
        }
        lastEchoOrigin = null;
        const ask = botItemAskOf(event.data);
        const isQuestionComment = ask !== null || item.status === "needs_you" && item.questionEvent === event.id || event.actor.kind === "bot" && nextEvent?.kind === "status" && nextEvent.data.to === "needs_you";
        const images = commentImagesOf(event.data);
        const text = typeof event.data.text === "string" ? event.data.text : "";
        if (isQuestionComment) {
          const compiled = buildItemNeedsYouCard({ item, laneName, questionEventId: botItemEventId(event.id), ask, text, ownerOpenIds: bot.feishu?.ownerOpenIds });
          const sent = await sendInteractiveOrFallbackReply(api, { rootMessageId: topic.rootMessageId, card: compiled.card, fallbackText: compiled.fallbackText, uuid: buildFeishuIdempotencyKey(`item-evt:${item.uid}:${event.id}:ask`) });
          if (!sent.fellBack && sent.messageId) {
            lastQuestionEventId = event.id;
            lastQuestionCardMessageId = sent.messageId;
            session?.cards.register({ messageId: sent.messageId, botId: bot.id, convKey, kind: "item_ask", now });
          }
          if (images.length > 0) {
            const imageKeys = await uploadCommentImages(api, images, params.readCommentImage);
            if (imageKeys.length > 0) {
              await api.replyMessage({ messageId: topic.rootMessageId, msgType: "post", content: buildCommentPostContent("", imageKeys), replyInThread: true, uuid: buildFeishuIdempotencyKey(`item-evt:${item.uid}:${event.id}:ask-imgs`) });
            }
          }
          if (session) {
            await session.receipts.releaseByItem(item.uid);
          }
        } else {
          const imageKeys = images.length > 0 ? await uploadCommentImages(api, images, params.readCommentImage) : [];
          const ownerText = event.actor.kind === "owner" ? await ownerReplyText(store, item.uid, event.data, text) : text;
          if (ownerText.trim() || imageKeys.length > 0) {
            await api.replyMessage({ messageId: topic.rootMessageId, msgType: "post", content: buildCommentPostContent(ownerText, imageKeys), replyInThread: true, uuid: buildFeishuIdempotencyKey(`item-evt:${item.uid}:${event.id}:comment`) });
            if (session) {
              await session.receipts.releaseByItem(item.uid);
            }
          }
        }
        cursor = event.id;
        await store.updateFeishuTopicSyncState(item.uid, { lastSyncedEventId: cursor, lastQuestionEventId, lastQuestionCardMessageId, laneId: item.laneId ?? null }, now);
        continue;
      }
      if (event.kind === "status") {
        needsRootPatch = true;
        const from = typeof event.data.from === "string" ? event.data.from : "";
        const to = typeof event.data.to === "string" ? event.data.to : "";
        const note = typeof event.data.note === "string" ? event.data.note : null;
        if (from === "needs_you" && to === "working" && lastQuestionCardMessageId) {
          if (lastEchoOrigin === "card") {
            lastQuestionCardMessageId = null;
          } else if (lastEchoOrigin === "msg") {
            const resolvedCard = buildItemAskResolvedCard({ title: `已回答 #${item.number}`, detail: "已在飞书话题回复中回答。", tone: "green" });
            await resolveQuestionCard(api, item, lastQuestionCardMessageId, resolvedCard);
            lastQuestionCardMessageId = null;
          } else {
            const resolvedCard = buildItemAskResolvedCard({ title: `已在 Orca 回答 #${item.number}`, detail: "该决策问题已在 Orca 客户端回答。", tone: "grey" });
            await resolveQuestionCard(api, item, lastQuestionCardMessageId, resolvedCard);
            lastQuestionCardMessageId = null;
          }
        } else if (to === "done" || to === "canceled" || to === "waiting") {
          const transition = buildItemStatusTransitionCard({ item, laneName, status: to, note });
          await sendInteractiveOrFallbackReply(api, { rootMessageId: topic.rootMessageId, card: transition.card, fallbackText: transition.fallbackText, uuid: buildFeishuIdempotencyKey(`item-evt:${item.uid}:${event.id}:status`) });
          if (session) {
            await session.receipts.releaseByItem(item.uid);
          }
          if ((to === "done" || to === "canceled") && lastQuestionCardMessageId) {
            const closedCard = buildItemAskResolvedCard({ title: `事项 #${item.number} 已结束`, detail: to === "done" ? "该事项已标记完成。" : "该事项已取消。", tone: "grey" });
            await resolveQuestionCard(api, item, lastQuestionCardMessageId, closedCard);
            lastQuestionCardMessageId = null;
          }
        }
        lastEchoOrigin = null;
        cursor = event.id;
        await store.updateFeishuTopicSyncState(item.uid, { lastSyncedEventId: cursor, lastQuestionEventId, lastQuestionCardMessageId, laneId: item.laneId ?? null }, now);
        continue;
      }
      if (event.kind === "edited" || event.kind === "reassigned_lane") {
        needsRootPatch = true;
      }
      lastEchoOrigin = null;
      cursor = event.id;
      await store.updateFeishuTopicSyncState(item.uid, { lastSyncedEventId: cursor, laneId: item.laneId ?? null }, now);
    }
    if (batch.length < EVENTS_PAGE_SIZE) {
      break;
    }
  }
  return { needsRootPatch };
}
import { createHash as createHash4 } from "node:crypto";
var FEISHU_ITEM_CARD_RENDER_VERSION = 2;
function hashFeishuCard(card) {
  return createHash4("sha256").update(JSON.stringify(card)).digest("hex").slice(0, 32);
}
function cardEntityMessageContent(cardId) {
  return JSON.stringify({ type: "card", data: { card_id: cardId } });
}
async function createFeishuCardEntity(api, card) {
  try {
    const { cardId } = await api.createCardEntity(card);
    return cardId || null;
  } catch (error2) {
    logFeishuDiagnostic("card.entity-create-failed", { error: error2, consoleMessage: "[feishu] card entity unavailable, sending the card JSON instead" });
    return null;
  }
}
function isExpiredFeishuCardEntityError(error2) {
  const code = error2 instanceof FeishuApiError ? error2.feishuCode : void 0;
  return code === 200740 || code === 200750 || code === 300311;
}
function isUnpatchableFeishuCardError(error2) {
  const code = error2 instanceof FeishuApiError ? error2.feishuCode : void 0;
  return code === 230031 || code === 230099 || code === 230001 || code === 230011 || code === 230110 || code === 230025;
}
async function updateFeishuCard(api, target, card) {
  if (target.cardId) {
    const sequence = (target.sequence ?? 0) + 1;
    try {
      await api.updateCardEntity(target.cardId, card, sequence);
      return { ok: true, channel: "card", sequence };
    } catch (error2) {
      if (!isExpiredFeishuCardEntityError(error2)) {
        return { ok: false, channel: "card", sequence: target.sequence, error: error2 };
      }
      logFeishuDiagnostic("card.entity-expired", { error: error2, attributes: { cardId: target.cardId, messageId: target.messageId } });
    }
  }
  try {
    await api.patchCard(target.messageId, card);
    return { ok: true, channel: "message", sequence: target.sequence };
  } catch (error2) {
    return { ok: false, channel: "message", sequence: target.sequence, error: error2 };
  }
}
var FeishuItemRootCardWriter = class {
  deps;
  rebound = /* @__PURE__ */ new Set();
  constructor(deps) {
    this.deps = deps;
  }
  targetOf(topic) {
    return { messageId: topic.overviewMessageId ?? topic.rootMessageId, cardId: topic.rootCardId, sequence: topic.rootCardSequence };
  }
  async sendNew(input) {
    const compiled = await this.deps.buildCard(input.bot, input.item, input.store, input.reusedTopic);
    const cardId = await createFeishuCardEntity(input.api, compiled.card);
    const content = cardId ? cardEntityMessageContent(cardId) : JSON.stringify(compiled.card);
    const hash = hashFeishuCard(compiled.card);
    if (input.replyTo) {
      const sent2 = await sendInteractiveOrFallbackReply(input.api, { rootMessageId: input.replyTo, card: compiled.card, fallbackText: compiled.fallbackText, uuid: input.uuid, content });
      return { messageId: sent2.messageId, ...sent2.threadId ? { threadId: sent2.threadId } : {}, cardId: sent2.fellBack ? null : cardId, hash, fellBack: sent2.fellBack };
    }
    const sent = await input.api.sendMessage({ receiveIdType: "chat_id", receiveId: input.targetChatId, msgType: "interactive", content, uuid: input.uuid });
    return { messageId: sent.messageId, ...sent.threadId ? { threadId: sent.threadId } : {}, cardId, hash, fellBack: false };
  }
  async update(input) {
    const { api, bot, item, topic, store } = input;
    const reason = input.reason ?? "sync";
    const compiled = await this.deps.buildCard(bot, item, store, Boolean(topic.overviewMessageId));
    const hash = hashFeishuCard(compiled.card);
    if (topic.rootCardHash === hash) {
      return "unchanged";
    }
    const target = this.targetOf(topic);
    const result = await updateFeishuCard(api, target, compiled.card);
    if (result.ok) {
      await store.updateFeishuTopicSyncState(item.uid, { rootCardId: target.cardId, rootCardSequence: result.sequence, rootCardHash: hash, overviewMessageId: topic.overviewMessageId }, this.deps.now());
      return result.channel;
    }
    logFeishuDiagnostic("card.root-update-failed", { error: result.error, attributes: { itemUid: item.uid, itemNumber: item.number, status: item.status, reason, channel: result.channel, messageId: target.messageId, cardId: target.cardId, cardBytes: JSON.stringify(compiled.card).length }, consoleMessage: `[feishu] root card update failed for item #${item.number} (${target.messageId})` });
    if (this.rebound.has(item.uid) || !(isUnpatchableFeishuCardError(result.error) || isExpiredFeishuCardEntityError(result.error))) {
      return "failed";
    }
    return this.rebind(api, item, topic, compiled.card, hash, store, result.error);
  }
  async rebind(api, item, topic, card, hash, store, cause) {
    this.rebound.add(item.uid);
    const cardId = await createFeishuCardEntity(api, card);
    try {
      const sent = await api.replyMessage({ messageId: topic.rootMessageId, msgType: "interactive", content: cardId ? cardEntityMessageContent(cardId) : JSON.stringify(card), replyInThread: true, uuid: buildFeishuIdempotencyKey(`item-root-rebind:${item.uid}:${hash}`) });
      await store.updateFeishuTopicSyncState(item.uid, { rootCardId: cardId, rootCardSequence: cardId ? 0 : null, rootCardHash: hash, overviewMessageId: sent.messageId }, this.deps.now());
      logFeishuDiagnostic("card.root-rebound", { attributes: { itemUid: item.uid, itemNumber: item.number, messageId: sent.messageId, cardId, cause: cause instanceof Error ? cause.message : String(cause) }, level: "info" });
      return "rebound";
    } catch (error2) {
      this.rebound.delete(item.uid);
      logFeishuDiagnostic("card.root-rebind-failed", { error: error2, attributes: { itemUid: item.uid, itemNumber: item.number } });
      return "failed";
    }
  }
  async sweep(input) {
    const result = { checked: 0, refreshed: 0, failed: 0, skipped: 0 };
    for (const topic of input.topics.slice(0, input.maxTopics)) {
      result.checked += 1;
      const item = await input.store.get(topic.itemUid);
      if (!item) {
        result.skipped += 1;
        continue;
      }
      const outcome = await this.update({ api: input.api, bot: input.bot, item, topic, store: input.store, reason: "sweep" });
      if (outcome === "unchanged" || outcome === "skipped") {
        result.skipped += 1;
      } else if (outcome === "failed") {
        result.failed += 1;
      } else {
        result.refreshed += 1;
      }
    }
    if (result.refreshed > 0 || result.failed > 0) {
      logFeishuDiagnostic("card.sweep", { attributes: { botId: input.bot.id, ...result, totalTopics: input.topics.length } });
    }
    return result;
  }
};
function allLinks(store) {
  if (typeof store.listLinks !== "function") {
    return [];
  }
  try {
    return [...store.listLinks()];
  } catch {
    return [];
  }
}
function findLink(store, key) {
  if (typeof store.findLink === "function") {
    return store.findLink(key);
  }
  return allLinks(store).find((entry) => entry.link.source === key.source && entry.link.externalId === key.externalId) ?? null;
}
var UNBOUND_TOPIC_TTL_MS = 2 * 36e5;
function parseFeishuUrlHints(raw) {
  const ref = parseFeishuRef2(raw);
  if (ref) {
    return { chatId: ref.chatId, ...ref.rootId && ref.rootId !== "dm" ? { rootId: ref.rootId } : {} };
  }
  if (!/^https?:\/\//i.test(raw)) {
    return null;
  }
  try {
    const url = new URL(raw);
    if (!url.hostname.includes("feishu") && !url.hostname.includes("lark")) {
      return null;
    }
    const chatId = url.searchParams.get("open_chat_id") ?? url.searchParams.get("openChatId") ?? url.searchParams.get("openchatid") ?? void 0;
    const threadId = url.searchParams.get("open_thread_id") ?? url.searchParams.get("openthreadid") ?? void 0;
    const rootId = url.searchParams.get("orca_root_id") ?? url.searchParams.get("root_message_id") ?? void 0;
    if (!chatId && !threadId && !rootId) {
      return null;
    }
    return { ...chatId ? { chatId } : {}, ...threadId ? { threadId } : {}, ...rootId ? { rootId } : {} };
  } catch {
    return null;
  }
}
var FeishuUnboundTopicTracker = class {
  entries = [];
  prune(now) {
    for (let i = this.entries.length - 1; i >= 0; i -= 1) {
      if (now - this.entries[i].at > UNBOUND_TOPIC_TTL_MS) {
        this.entries.splice(i, 1);
      }
    }
  }
  record(entry, now) {
    this.prune(now);
    const stamped = { ...entry, at: now };
    const idx = this.entries.findIndex((existing) => existing.botId === entry.botId && existing.chatId === entry.chatId && existing.rootMessageId === entry.rootMessageId);
    if (idx !== -1) {
      this.entries[idx] = { ...this.entries[idx], ...stamped };
    } else {
      this.entries.push(stamped);
    }
  }
  consume(chatId, rootMessageId) {
    for (let i = this.entries.length - 1; i >= 0; i -= 1) {
      const entry = this.entries[i];
      if (entry.chatId === chatId && entry.rootMessageId === rootMessageId) {
        this.entries.splice(i, 1);
      }
    }
  }
  async findReusable(params) {
    const { store, bot, item, targetChatId, linkStore, chatRootOf, now } = params;
    const appId = bot.feishu.appId;
    this.prune(now);
    const candidates = [];
    const addCandidate = (rootMessageId, threadId) => {
      if (!rootMessageId || rootMessageId === "dm") {
        return;
      }
      if (!candidates.some((entry) => entry.rootMessageId === rootMessageId)) {
        candidates.push({ rootMessageId, ...threadId ? { threadId } : {} });
      }
    };
    const fact = await store.reportFact(item.uid).catch(() => null);
    const links = await store.links(item.uid).catch(() => []);
    const refs = [];
    if (fact?.startedIn) {
      refs.push(fact.startedIn);
    }
    for (const link of links) {
      if (link.kind === "url" || link.kind === "file") {
        refs.push(link.ref);
      }
    }
    for (const raw of refs) {
      const hint = parseFeishuUrlHints(raw);
      if (!hint || hint.chatId && hint.chatId !== targetChatId) {
        continue;
      }
      if (hint.rootId) {
        addCandidate(hint.rootId, hint.threadId);
      } else if (hint.threadId) {
        const matched = this.entries.find((entry) => entry.botId === bot.id && entry.chatId === targetChatId && entry.threadId === hint.threadId);
        if (matched) {
          addCandidate(matched.rootMessageId, matched.threadId);
        }
      }
    }
    if (linkStore) {
      for (const { link } of allLinks(linkStore)) {
        if (link.source !== "feishu" || link.bot?.botId !== bot.id) {
          continue;
        }
        if (chatRootOf(link.sessionId) !== item.chatId) {
          continue;
        }
        const parsed = parseFeishuExternalId(link.externalId);
        if (!parsed || parsed.isDmHome || parsed.chatId !== targetChatId) {
          continue;
        }
        const recent = this.entries.find((entry) => entry.chatId === targetChatId && entry.rootMessageId === parsed.topicKey);
        addCandidate(parsed.topicKey, recent?.threadId);
      }
    }
    for (let i = this.entries.length - 1; i >= 0; i -= 1) {
      const entry = this.entries[i];
      if (entry.botId !== bot.id || entry.chatId !== targetChatId) {
        continue;
      }
      if (entry.sessionId && chatRootOf(entry.sessionId) === item.chatId) {
        addCandidate(entry.rootMessageId, entry.threadId);
      }
    }
    for (const candidate of candidates) {
      const taken = await store.getFeishuTopicByRoot(appId, targetChatId, candidate.rootMessageId);
      if (!taken) {
        return { rootMessageId: candidate.rootMessageId, threadId: candidate.threadId ?? null };
      }
    }
    return null;
  }
};
async function syncOpenItemsToFeishuTopicGroup(params) {
  const { bot, store, api, syncItem } = params;
  if (!bot?.feishu) {
    return { ok: false, error: "Feishu is not configured for this bot." };
  }
  if (!bot.feishu.enabled) {
    return { ok: false, error: "Feishu channel is disabled for this bot." };
  }
  if (bot.feishu.readOnlyMode) {
    return { ok: false, error: "Feishu channel is in read-only mode." };
  }
  const itemTopics = bot.feishu.itemTopics;
  if (!itemTopics?.enabled || !itemTopics.chatId) {
    return { ok: false, error: "Item topic group is not enabled or no group is selected." };
  }
  if (!store) {
    return { ok: false, error: "Bot items store is not available." };
  }
  if (!api) {
    return { ok: false, error: "Feishu API transport is not available for this bot." };
  }
  const openItems = [];
  let cursor;
  for (let page = 0; page < 10; page += 1) {
    const result = await store.list({ botId: bot.id, statuses: BOT_ITEM_OPEN_STATUSES, limit: 100, ...cursor ? { cursor } : {} });
    openItems.push(...result.items);
    if (result.items.length < 100) {
      break;
    }
    const last = result.items.at(-1);
    if (!last) {
      break;
    }
    cursor = { at: last.lastActivityAt, number: last.number };
  }
  let created = 0;
  let reused = 0;
  let alreadyLinked = 0;
  let failed = 0;
  for (const item of openItems) {
    const existing = await store.getFeishuTopicByItem(item.uid);
    try {
      const result = await syncItem(item.uid);
      if (existing) {
        alreadyLinked += 1;
      } else if (result === "created") {
        created += 1;
      } else if (result === "reused") {
        reused += 1;
      } else if (result === "updated") {
        alreadyLinked += 1;
      }
    } catch {
      failed += 1;
    }
  }
  return { ok: true, chatId: itemTopics.chatId, totalOpen: openItems.length, created, reused, alreadyLinked, failed };
}
var FeishuItemTopicBridge = class {
  deps;
  queues = /* @__PURE__ */ new Map();
  unboundTopics = new FeishuUnboundTopicTracker();
  lastSweepAt = /* @__PURE__ */ new Map();
  rootCards;
  constructor(deps) {
    this.deps = deps;
    this.rootCards = new FeishuItemRootCardWriter({ buildCard: (bot, item, store, reusedTopic) => this.buildRootCardFor(bot, item, store, reusedTopic), now: () => this.now() });
  }
  now() {
    return this.deps.now ? this.deps.now() : Date.now();
  }
  chatRootOf(sessionId) {
    return this.deps.chatRootOf ? this.deps.chatRootOf(sessionId) : sessionId;
  }
  recordUnboundTopic(entry) {
    this.unboundTopics.record(entry, this.now());
  }
  onItemsChanged(items) {
    if (!this.deps.botsEnabled()) {
      return;
    }
    const seen = /* @__PURE__ */ new Set();
    for (const item of items) {
      if (seen.has(item.uid)) {
        continue;
      }
      seen.add(item.uid);
      void this.syncItem(item.uid).catch((error2) => {
        logFeishuDiagnostic("item-topic.sync-failed", { error: error2, attributes: { itemUid: item.uid }, consoleMessage: `[feishu] item topic sync failed for ${item.uid}` });
      });
    }
  }
  syncItem(itemUid) {
    let outcome = "skipped";
    const prev = this.queues.get(itemUid) ?? Promise.resolve();
    const next = prev.catch(() => void 0).then(async () => {
      outcome = await this.syncItemNow(itemUid);
    });
    this.queues.set(itemUid, next);
    return next.finally(() => {
      if (this.queues.get(itemUid) === next) {
        this.queues.delete(itemUid);
      }
    }).then(() => outcome);
  }
  async refreshRootCard(botId, itemUid) {
    const store = this.deps.itemsStore();
    const bot = this.findEligibleBot(botId);
    if (!store || !bot) {
      return;
    }
    const [item, topic] = await Promise.all([store.get(itemUid), store.getFeishuTopicByItem(itemUid)]);
    const api = item && topic ? await this.getApi(bot) : null;
    if (item && topic && api) {
      await this.rootCards.update({ api, bot, item, topic, store });
    }
  }
  async refreshDriftedRootCards(botId) {
    const empty = { checked: 0, refreshed: 0, failed: 0, skipped: 0 };
    const bot = this.findEligibleBot(botId);
    const store = this.deps.itemsStore();
    const chatId = bot?.feishu?.itemTopics?.chatId;
    if (!bot || !store || !chatId) {
      return empty;
    }
    const now = this.now();
    const last = this.lastSweepAt.get(bot.id);
    const minInterval = this.deps.sweepMinIntervalMs ?? 30 * 6e4;
    if (last !== void 0 && now - last < minInterval) {
      return empty;
    }
    this.lastSweepAt.set(bot.id, now);
    const api = await this.getApi(bot);
    if (!api) {
      return empty;
    }
    const topics = await store.listFeishuTopicsByChat(bot.feishu.appId, chatId);
    return this.rootCards.sweep({ api, bot, store, topics, maxTopics: this.deps.sweepMaxTopics ?? 50 });
  }
  async syncOpenItemsForBot(botId) {
    const bot = this.deps.bots().find((entry) => entry.id === botId);
    const summary = await syncOpenItemsToFeishuTopicGroup({ bot, store: this.deps.itemsStore(), api: bot ? await this.getApi(bot) : null, syncItem: (uid) => this.syncItem(uid) });
    if (bot && summary.ok) {
      this.lastSweepAt.delete(bot.id);
      await this.refreshDriftedRootCards(bot.id).catch(() => void 0);
    }
    return summary;
  }
  findEligibleBot(botId) {
    return eligibleItemTopicBot({ enabled: () => this.deps.botsEnabled(), bots: () => this.deps.bots(), botId });
  }
  getApi(bot) {
    return itemTopicApi({ bot, session: this.deps.findSessionByBotId(bot.id), ...this.deps.resolveApi ? { resolveApi: this.deps.resolveApi } : {} });
  }
  laneNameFor(botId, laneId) {
    return itemTopicLaneName(this.deps.lanes(botId), laneId);
  }
  async buildRootCardFor(bot, item, store, reusedTopic = false) {
    const laneName = this.laneNameFor(bot.id, item.laneId);
    const view = this.deps.itemViews ? (await this.deps.itemViews([item]).catch(() => []))[0] : void 0;
    let waitNote = null;
    if (item.status === "waiting" && item.waitEvent !== null) {
      const evts = await store.events(item.uid, Math.max(0, item.waitEvent - 1), 5).catch(() => []);
      const waitEvt = evts.find((e) => e.id === item.waitEvent);
      if (typeof waitEvt?.data.note === "string") {
        waitNote = waitEvt.data.note;
      }
    }
    return buildItemTopicRootCard({ botId: bot.id, item, laneName, waitNote, ...view?.links ? { links: view.links } : {}, reusedTopic });
  }
  async syncItemNow(itemUid) {
    const store = this.deps.itemsStore();
    if (!store) {
      return "skipped";
    }
    const item = await store.get(itemUid);
    if (!item) {
      return "skipped";
    }
    const bot = this.findEligibleBot(item.ownerBotId);
    if (!bot?.feishu?.itemTopics?.chatId) {
      return "skipped";
    }
    const api = await this.getApi(bot);
    if (!api) {
      return "skipped";
    }
    const targetChatId = bot.feishu.itemTopics.chatId;
    const appId = bot.feishu.appId;
    const now = this.now();
    let topic = await store.getFeishuTopicByItem(item.uid);
    let mode = "updated";
    if (!topic) {
      const bound = await bindFeishuItemTopic({ api, bot, item, store, targetChatId, appId, now, unboundTopics: this.unboundTopics, rootCards: this.rootCards, linkStore: () => this.deps.linkStore(), chatRootOf: (id) => this.chatRootOf(id) });
      if (!bound) {
        return "skipped";
      }
      topic = bound.topic;
      mode = bound.mode;
    }
    const newlyCreatedRoot = mode === "created" || mode === "reused";
    const { needsRootPatch } = await syncItemTopicEvents({ api, bot, item, topic, store, session: this.deps.findSessionByBotId(bot.id), laneName: this.laneNameFor(bot.id, item.laneId), newlyCreatedRoot, now, ...this.deps.readCommentImage ? { readCommentImage: this.deps.readCommentImage } : {} });
    if (needsRootPatch && !newlyCreatedRoot) {
      await this.rootCards.update({ api, bot, item, topic, store });
      await store.updateFeishuTopicSyncState(item.uid, { laneId: item.laneId ?? null }, now);
    }
    return mode;
  }
};
function buildFeishuItemTopicBridge(deps, findSessionByBotId, now) {
  if (!deps.itemTopics) {
    return null;
  }
  return new FeishuItemTopicBridge({ bots: deps.bots, botsEnabled: deps.botsEnabled, lanes: deps.itemTopics.lanes, itemsStore: deps.itemTopics.itemsStore, ...deps.itemTopics.itemViews ? { itemViews: deps.itemTopics.itemViews } : {}, linkStore: deps.store, ...deps.itemTopics.chatRootOf ? { chatRootOf: deps.itemTopics.chatRootOf } : {}, findSessionByBotId, ...deps.itemTopics.readCommentImage ? { readCommentImage: deps.itemTopics.readCommentImage } : {}, now });
}
function buildFeishuItemAskCallbackDeps(itemTopics, bridge) {
  if (!itemTopics || !bridge) {
    return {};
  }
  return { itemAsk: { itemsStore: itemTopics.itemsStore, submitOwnerComment: itemTopics.submitOwnerComment, refreshRootCard: (targetBotId, itemUid) => bridge.refreshRootCard(targetBotId, itemUid) } };
}
function readThreadMute(store, key) {
  if (typeof store.readThreadMute === "function") {
    return store.readThreadMute(key);
  }
  return null;
}
function writeLinkFact(store, key, fact) {
  if (typeof store.writeLinkFact === "function") {
    return store.writeLinkFact(key, fact);
  }
  return false;
}
var ThreadMuteUnconfirmedError = class extends Error {
  constructor(cause) {
    super("the thread mute may not be on disk", { cause });
    this.name = "ThreadMuteUnconfirmedError";
  }
};
var saving = /* @__PURE__ */ new Map();
function idOf(key) {
  return JSON.stringify([key.source, key.externalId]);
}
function threadMuteSaves(store) {
  return async (key, muted, leaveLine) => {
    const id = idOf(key);
    const previousTask = saving.get(id);
    if (previousTask) {
      await previousTask.catch(() => void 0);
    }
    const before = readThreadMute(store, key);
    const previous = before ? { ...before } : null;
    const written = writeLinkFact(store, key, { ...muted ? { muted: true } : {}, ...leaveLine !== void 0 ? { leaveLine } : {} });
    if (!written) {
      throw new Error("thread_mute_not_saved");
    }
    const task = (async () => {
      try {
        await store.flushPendingOrThrowAsync?.();
      } catch (error2) {
        writeLinkFact(store, key, { ...previous?.muted ? { muted: true } : {}, ...previous?.leaveLine !== void 0 ? { leaveLine: previous.leaveLine } : {} });
        throw new ThreadMuteUnconfirmedError(error2);
      }
    })();
    saving.set(id, task);
    try {
      await task;
    } finally {
      if (saving.get(id) === task) {
        saving.delete(id);
      }
    }
  };
}
var FeishuDedupCache = class {
  maxEntries;
  ttlMs;
  entries = /* @__PURE__ */ new Map();
  constructor(maxEntries = 4e3, ttlMs = 30 * 6e4) {
    this.maxEntries = maxEntries;
    this.ttlMs = ttlMs;
  }
  seen(keys, now = Date.now()) {
    this.prune(now);
    for (const key of keys) {
      if (key && this.entries.has(key)) {
        return true;
      }
    }
    for (const key of keys) {
      if (key) {
        this.entries.set(key, now);
      }
    }
    while (this.entries.size > this.maxEntries) {
      const oldest = this.entries.keys().next().value;
      if (oldest === void 0) {
        break;
      }
      this.entries.delete(oldest);
    }
    return false;
  }
  prune(now) {
    for (const [key, at] of this.entries) {
      if (now - at > this.ttlMs) {
        this.entries.delete(key);
      }
    }
  }
};
var FeishuRateLimiter = class {
  perMinute;
  perHour;
  timestamps = [];
  constructor(perMinute = 12, perHour = 120) {
    this.perMinute = perMinute;
    this.perHour = perHour;
  }
  tryConsume(now = Date.now()) {
    const hourAgo = now - 36e5;
    while (this.timestamps.length > 0 && this.timestamps[0] < hourAgo) {
      this.timestamps.shift();
    }
    if (this.timestamps.length >= this.perHour) {
      return { ok: false, reason: `Feishu hourly rate limit reached (${this.perHour}/hour).` };
    }
    const minuteAgo = now - 6e4;
    let recentCount = 0;
    for (let i = this.timestamps.length - 1; i >= 0 && this.timestamps[i] >= minuteAgo; i -= 1) {
      recentCount += 1;
    }
    if (recentCount >= this.perMinute) {
      return { ok: false, reason: `Feishu per-minute rate limit reached (${this.perMinute}/min).` };
    }
    this.timestamps.push(now);
    return { ok: true };
  }
};
function parseCreateTimeMs(raw) {
  if (typeof raw === "number" && Number.isFinite(raw)) {
    return raw > 1e12 ? raw : raw * 1e3;
  }
  if (typeof raw === "string" && /^\d+$/.test(raw.trim())) {
    const n = Number(raw.trim());
    if (Number.isFinite(n)) {
      return n > 1e12 ? n : n * 1e3;
    }
  }
  return void 0;
}
function parseFeishuInboundMessage(payload, botIdentity) {
  const header = toRecord(payload.header);
  const event = toRecord(payload.event ?? payload);
  const sender = toRecord(event.sender);
  const senderId = toRecord(sender.sender_id);
  const message = toRecord(event.message);
  const messageId = typeof message.message_id === "string" ? message.message_id.trim() : "";
  const chatId = typeof message.chat_id === "string" ? message.chat_id.trim() : "";
  if (!messageId || !chatId) {
    return null;
  }
  const eventId = typeof header.event_id === "string" && header.event_id.trim() || `msg:${messageId}`;
  const chatType = typeof message.chat_type === "string" ? message.chat_type : "group";
  const rootId = typeof message.root_id === "string" && message.root_id.trim() ? message.root_id.trim() : void 0;
  const parentId = typeof message.parent_id === "string" && message.parent_id.trim() ? message.parent_id.trim() : void 0;
  const threadId = typeof message.thread_id === "string" && message.thread_id.trim() ? message.thread_id.trim() : void 0;
  const messageType = typeof message.message_type === "string" ? message.message_type : "text";
  const rawContent = typeof message.content === "string" ? message.content : "";
  const parsedContent = parseFeishuMessageContent(messageType, rawContent);
  const mentions = Array.isArray(message.mentions) ? message.mentions : [];
  let mentionedBot = false;
  let cleanedText = parsedContent.text;
  for (const rawMention of mentions) {
    const mention = toRecord(rawMention);
    const id = toRecord(mention.id);
    const mentionOpenId = typeof id.open_id === "string" ? id.open_id : "";
    const mentionName = typeof mention.name === "string" ? mention.name : "";
    const mentionKey = typeof mention.key === "string" ? mention.key : "";
    const matchesBot = Boolean(botIdentity.botOpenId) && mentionOpenId === botIdentity.botOpenId || !botIdentity.botOpenId && Boolean(botIdentity.botName) && mentionName === botIdentity.botName;
    if (matchesBot) {
      mentionedBot = true;
      if (mentionKey) {
        cleanedText = cleanedText.split(mentionKey).join("").trim();
      }
    }
  }
  const senderOpenId = typeof senderId.open_id === "string" && senderId.open_id.trim() || typeof senderId.user_id === "string" && senderId.user_id.trim() || "";
  const senderType = typeof sender.sender_type === "string" ? sender.sender_type : "user";
  const senderName = typeof sender.sender_name === "string" && sender.sender_name.trim() ? sender.sender_name.trim() : void 0;
  const createTimeMs2 = parseCreateTimeMs(message.create_time);
  return { eventId, messageId, chatId, chatType, ...rootId ? { rootId } : {}, ...parentId ? { parentId } : {}, ...threadId ? { threadId } : {}, messageType, rawContent, text: cleanedText, imageKeys: parsedContent.imageKeys, fileKeys: parsedContent.fileKeys, senderOpenId, senderType, ...senderName ? { senderName } : {}, ...createTimeMs2 !== void 0 ? { createTimeMs: createTimeMs2 } : {}, mentionedBot };
}
function evaluateFeishuInboundPolicy(input) {
  const { bot, config: config2, message, botOpenId, muted, topicActive, isItemTopic = false, isBoundItemTopicsChat = false } = input;
  const selfOpenId = botOpenId ?? config2.botOpenId;
  if (selfOpenId && message.senderOpenId === selfOpenId) {
    return { allow: false, reason: "self_message" };
  }
  const isAppSender = message.senderType === "app" || message.senderType === "bot";
  if (isAppSender && (!message.senderOpenId || !config2.allowedBotIds.includes(message.senderOpenId))) {
    return { allow: false, reason: "other_bot_blocked" };
  }
  const isDirect = message.chatType === "p2p";
  const chatRule = config2.chats.find((rule) => rule.chatId === message.chatId);
  if (isDirect) {
    if (!config2.directMessages) {
      return { allow: false, reason: "direct_messages_disabled" };
    }
  } else {
    const listenMode = isItemTopic || isBoundItemTopicsChat ? "all" : chatRule ? chatRule.listen : config2.otherChats;
    if (listenMode === "none") {
      return { allow: false, reason: "chat_not_whitelisted" };
    }
    if (muted && !message.mentionedBot) {
      return { allow: false, reason: "thread_muted" };
    }
    if (listenMode === "mentions" && !message.mentionedBot && !topicActive) {
      return { allow: false, reason: "mention_required" };
    }
  }
  if (isDirect && muted && !message.mentionedBot) {
    return { allow: false, reason: "thread_muted" };
  }
  const isOwner = Boolean(message.senderOpenId && config2.ownerOpenIds.includes(message.senderOpenId));
  const memberEntry = bot.members.find((member) => member.source === "feishu" && member.id === message.senderOpenId);
  const isAllowedBot = isAppSender && config2.allowedBotIds.includes(message.senderOpenId);
  const hasExplicitAccessList = config2.ownerOpenIds.length > 0 || bot.members.some((member) => member.source === "feishu");
  if (!isOwner && !memberEntry && !isAllowedBot && hasExplicitAccessList) {
    return { allow: false, reason: "unauthorized_sender" };
  }
  const externalId = buildFeishuExternalId({ appId: config2.appId, chatId: message.chatId, isDirect, ...message.rootId ? { rootId: message.rootId } : {}, messageId: message.messageId });
  return { allow: true, role: isOwner ? "owner" : "member", isDirect, externalId, ...chatRule ? { chatRule } : {}, ...memberEntry?.name || message.senderName ? { senderName: memberEntry?.name || message.senderName } : {}, isAppSender };
}
function buildFeishuAsker(input) {
  const { config: config2, message, decision } = input;
  const bodyLines = [];
  const baseText = message.text.trim();
  if (baseText) {
    bodyLines.push(baseText);
  }
  for (const imageKey of message.imageKeys) {
    bodyLines.push(`[image: ${imageKey}, file ${imageKey}]`);
  }
  const text = bodyLines.join("\n").trim() || `[${message.messageType}]`;
  const topicRoot = message.rootId ?? (decision.isDirect ? "dm" : message.messageId);
  const placeName = decision.chatRule?.name ?? message.chatId;
  const asker = { userId: message.senderOpenId || "unknown", ...decision.senderName ? { name: decision.senderName } : {}, role: decision.role, place: { kind: decision.isDirect ? "direct_message" : "group_message", id: placeName }, text, context: [], url: feishuAppLinkUrl(config2.brand, message.chatId, message.threadId), messageRef: formatFeishuRef({ appId: config2.appId, chatId: message.chatId, rootId: topicRoot, messageId: message.messageId }), ...decision.isAppSender ? { app: true } : {} };
  return { text, asker };
}
import { mkdir as mkdir5, writeFile as writeFile5 } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join as join3 } from "node:path";
function activeFeishuDefaultLane(lanes, botId, laneId) {
  if (!laneId) {
    return null;
  }
  const lane = lanes.find((entry) => entry.id === laneId && entry.botId === botId);
  return lane && lane.state === "active" ? lane : null;
}
function feishuDefaultInboundTarget(input) {
  const lane = activeFeishuDefaultLane(input.lanes, input.bot.id, input.defaultLaneId);
  if (lane) {
    return { kind: "bot-lane", botId: input.bot.id, laneId: lane.id };
  }
  return input.isDirect && !input.hasRoot ? { kind: "bot-chat", botId: input.bot.id } : { kind: "bot", botId: input.bot.id };
}
function feishuLinkedChatMatchesTarget(input) {
  const { linked, target, bot, lanes } = input;
  if (!linked) {
    return false;
  }
  if (target.kind === "bot-chat") {
    return Boolean(bot.chatSessionId) && linked.sessionId === bot.chatSessionId;
  }
  if (target.kind === "bot-lane") {
    const lane = activeFeishuDefaultLane(lanes, bot.id, target.laneId);
    return Boolean(lane?.currentChatId) && linked.sessionId === lane?.currentChatId;
  }
  return true;
}
function feishuDmOwnerSessionId(input) {
  const target = feishuDefaultInboundTarget({ bot: input.bot, lanes: input.lanes, defaultLaneId: input.defaultLaneId, isDirect: true, hasRoot: false });
  if (target.kind === "bot-lane") {
    const lane = activeFeishuDefaultLane(input.lanes, input.bot.id, target.laneId);
    return lane?.currentChatId ?? input.fallbackSessionId ?? null;
  }
  if (target.kind === "bot-chat") {
    return input.bot.chatSessionId ?? input.fallbackSessionId ?? null;
  }
  return input.fallbackSessionId ?? null;
}
import { mkdir as mkdir4, readFile as readFile5, rename as rename2, rm as rm2, writeFile as writeFile4 } from "node:fs/promises";
import { join as join2 } from "node:path";
var RECEIPT_LIFETIME_MS = 6 * 36e5;
var RECEIPT_SWEEP_INTERVAL_MS = 6e4;
function isFeishuAckEmojiEnabled(emoji2) {
  const trimmed = emoji2?.trim();
  return Boolean(trimmed) && trimmed.toLowerCase() !== "none";
}
function feishuReceiptFilePath(appId, baseDir) {
  const sanitized = appId.replace(/[^A-Za-z0-9_.-]/g, "_") || "default";
  return join2(getFeishuConfigDir(baseDir), "receipts", `${sanitized}.json`);
}
function isReactionAbsentError(error2, knownSecrets) {
  const classified = classifyFeishuApiError(error2, knownSecrets);
  if (classified.kind === "gone") {
    return true;
  }
  return /not (?:exist|found)|no such|deleted|withdrawn/i.test(classified.message);
}
function isRecord2(value) {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}
function parsePersistedRecords(raw) {
  const result = /* @__PURE__ */ new Map();
  if (!isRecord2(raw)) {
    return result;
  }
  for (const [key, entry] of Object.entries(raw)) {
    if (!isRecord2(entry)) {
      continue;
    }
    const rec = entry;
    const messageId = typeof rec.messageId === "string" && rec.messageId ? rec.messageId : key;
    const emoji2 = typeof rec.emoji === "string" ? rec.emoji : "";
    const externalId = typeof rec.externalId === "string" ? rec.externalId : "";
    const createdAt = typeof rec.createdAt === "number" ? rec.createdAt : 0;
    if (!messageId || !emoji2 || !externalId || !Number.isFinite(createdAt)) {
      continue;
    }
    result.set(messageId, { messageId, emoji: emoji2, externalId, createdAt, ...typeof rec.reactionId === "string" && rec.reactionId ? { reactionId: rec.reactionId } : {}, ...typeof rec.itemUid === "string" && rec.itemUid ? { itemUid: rec.itemUid } : {} });
  }
  return result;
}
var FeishuReceiptManager = class {
  deps;
  records = /* @__PURE__ */ new Map();
  loadedFromDiskIds = /* @__PURE__ */ new Set();
  inFlightAdds = /* @__PURE__ */ new Map();
  releaseRequested = /* @__PURE__ */ new Set();
  persistChain = Promise.resolve();
  loaded = false;
  stopped = false;
  sweepTimer = null;
  constructor(deps) {
    this.deps = deps;
  }
  now() {
    return this.deps.now ? this.deps.now() : Date.now();
  }
  filePath() {
    return feishuReceiptFilePath(this.deps.appId, this.deps.baseDir);
  }
  async load() {
    if (this.loaded) {
      return;
    }
    this.loaded = true;
    try {
      const raw = await readFile5(this.filePath(), "utf8");
      const parsed = parsePersistedRecords(JSON.parse(raw));
      for (const [messageId, record2] of parsed) {
        if (!this.records.has(messageId)) {
          this.records.set(messageId, record2);
          this.loadedFromDiskIds.add(messageId);
        }
      }
    } catch {
    }
    if (this.deps.store) {
      for (const row of this.deps.store.listScopedReceipts(this.deps.appId)) {
        if (this.records.has(row.messageId)) {
          continue;
        }
        this.records.set(row.messageId, { messageId: row.messageId, emoji: row.emoji, externalId: row.externalId, ...row.itemUid ? { itemUid: row.itemUid } : {}, ...row.reactionId ? { reactionId: row.reactionId } : {}, createdAt: row.createdAt });
        this.loadedFromDiskIds.add(row.messageId);
      }
    }
  }
  persist() {
    if (this.stopped) {
      return Promise.resolve();
    }
    const snapshot = Object.fromEntries(this.records.entries());
    const path3 = this.filePath();
    const run = async () => {
      if (this.stopped) {
        return;
      }
      const store = this.deps.store;
      if (store) {
        try {
          const persisted = new Set(store.listScopedReceipts(this.deps.appId).map((r) => r.messageId));
          for (const record2 of this.records.values()) {
            const now = this.now();
            store.saveScopedReceipt({ messageId: record2.messageId, appId: this.deps.appId, chatId: this.deps.chatIdOf?.(record2) ?? record2.externalId, emojiType: record2.emoji, externalId: record2.externalId, itemUid: record2.itemUid ?? null, reactionId: record2.reactionId ?? null, createdAt: record2.createdAt, expiresAt: record2.createdAt + RECEIPT_LIFETIME_MS > now ? record2.createdAt + RECEIPT_LIFETIME_MS : now });
            persisted.delete(record2.messageId);
          }
          for (const messageId of persisted) {
            store.deleteScopedReceipt(messageId);
          }
          return;
        } catch {
        }
      }
      try {
        if (Object.keys(snapshot).length === 0) {
          await rm2(path3, { force: true }).catch(() => void 0);
          return;
        }
        await mkdir4(join2(getFeishuConfigDir(this.deps.baseDir), "receipts"), { recursive: true });
        const tmp = `${path3}.${process.pid}.${Math.random().toString(36).slice(2)}.tmp`;
        await writeFile4(tmp, JSON.stringify(snapshot, null, 2), "utf8");
        try {
          await rename2(tmp, path3);
        } catch {
          await writeFile4(path3, JSON.stringify(snapshot, null, 2), "utf8");
          await rm2(tmp, { force: true }).catch(() => void 0);
        }
      } catch {
      }
    };
    this.persistChain = this.persistChain.catch(() => void 0).then(run);
    return this.persistChain;
  }
  async takeReceipt(input) {
    if (!isFeishuAckEmojiEnabled(input.emoji)) {
      return;
    }
    await this.load();
    if (this.records.has(input.messageId) || this.inFlightAdds.has(input.messageId)) {
      return;
    }
    const emoji2 = input.emoji.trim();
    const record2 = { messageId: input.messageId, emoji: emoji2, externalId: input.externalId, ...input.itemUid ? { itemUid: input.itemUid } : {}, createdAt: this.now() };
    this.records.set(input.messageId, record2);
    await this.persist();
    const addTask = (async () => {
      try {
        const added = await this.deps.api.addReaction(input.messageId, emoji2);
        if (added.reactionId) {
          record2.reactionId = added.reactionId;
          if (this.records.has(input.messageId)) {
            await this.persist();
          }
        }
      } catch (error2) {
        const classified = classifyFeishuApiError(error2, this.deps.knownSecrets);
        console.warn(`[feishu] failed to add receipt reaction (${emoji2}): ${classified.message}`);
      }
    })().finally(() => {
      if (this.inFlightAdds.get(input.messageId) === addTask) {
        this.inFlightAdds.delete(input.messageId);
      }
    });
    this.inFlightAdds.set(input.messageId, addTask);
    await addTask;
  }
  async deleteMine(messageId, emoji2) {
    const reactions = await this.deps.api.listReactions(messageId, emoji2);
    for (const item of reactions) {
      if (item.operatorType !== "app" || item.operatorId !== this.deps.appId) {
        continue;
      }
      if (item.reactionId) {
        await this.deps.api.deleteReaction(messageId, item.reactionId);
      }
    }
  }
  async releaseReceipt(messageId) {
    await this.load();
    this.releaseRequested.add(messageId);
    const pendingAdd = this.inFlightAdds.get(messageId);
    if (pendingAdd) {
      await pendingAdd;
    }
    const record2 = this.records.get(messageId);
    if (!record2) {
      this.releaseRequested.delete(messageId);
      return;
    }
    let released = false;
    try {
      await (record2.reactionId ? this.deps.api.deleteReaction(messageId, record2.reactionId) : this.deleteMine(messageId, record2.emoji));
      released = true;
    } catch (error2) {
      if (isReactionAbsentError(error2, this.deps.knownSecrets)) {
        released = true;
      } else {
        const classified = classifyFeishuApiError(error2, this.deps.knownSecrets);
        console.warn(`[feishu] failed to release receipt reaction: ${classified.message}`);
      }
    } finally {
      this.releaseRequested.delete(messageId);
    }
    if (released) {
      this.records.delete(messageId);
      this.loadedFromDiskIds.delete(messageId);
      await this.persist();
    }
  }
  async releaseByConversation(externalId) {
    await this.load();
    const targets = [...this.records.values()].filter((record2) => record2.externalId === externalId).map((record2) => record2.messageId);
    for (const messageId of targets) {
      await this.releaseReceipt(messageId);
    }
  }
  async releaseByItem(itemUid) {
    await this.load();
    const targets = [...this.records.values()].filter((record2) => record2.itemUid === itemUid).map((record2) => record2.messageId);
    for (const messageId of targets) {
      await this.releaseReceipt(messageId);
    }
  }
  async sweep(options = {}) {
    await this.load();
    const currentNow = options.now ?? this.now();
    const snapshot = Array.from(this.records.values());
    for (const record2 of snapshot) {
      const expired = currentNow - record2.createdAt >= RECEIPT_LIFETIME_MS;
      const isStartupOrphan = Boolean(options.releaseStartupOrphans) && this.loadedFromDiskIds.has(record2.messageId);
      const settled = this.deps.isSettled ? this.deps.isSettled(record2) : false;
      if (!expired && !isStartupOrphan && !settled) {
        continue;
      }
      await this.releaseReceipt(record2.messageId);
      if (expired && this.records.has(record2.messageId)) {
        this.records.delete(record2.messageId);
        this.loadedFromDiskIds.delete(record2.messageId);
        await this.persist();
      }
    }
  }
  startSweepLoop() {
    this.stopped = false;
    void this.sweep({ releaseStartupOrphans: true }).catch(() => void 0).finally(() => {
      this.scheduleNextSweep();
    });
  }
  scheduleNextSweep() {
    if (this.stopped || this.sweepTimer) {
      return;
    }
    const interval = this.deps.sweepIntervalMs ?? RECEIPT_SWEEP_INTERVAL_MS;
    this.sweepTimer = setTimeout(() => {
      this.sweepTimer = null;
      if (this.stopped) {
        return;
      }
      void this.sweep().catch(() => void 0).finally(() => this.scheduleNextSweep());
    }, interval);
    this.sweepTimer.unref?.();
  }
  stop() {
    this.stopped = true;
    if (this.sweepTimer) {
      clearTimeout(this.sweepTimer);
      this.sweepTimer = null;
    }
  }
  heldCount() {
    return this.records.size;
  }
};
var MAX_AUTO_ITEM_TITLE = 80;
function parseLeadingLaneTarget(text, lanes) {
  const activeLanes = lanes.filter((lane) => lane.state === "active" && lane.slug !== "home");
  if (activeLanes.length === 0) {
    return null;
  }
  const trimmed = text.trim();
  if (!trimmed) {
    return null;
  }
  const lines = trimmed.split(/\r?\n/);
  const firstLine = lines[0]?.trim() ?? "";
  let candidate = "";
  let remainderFirstLine = "";
  const bracketMatch = /^\[([^\]]+)\]\s*(.*)$/.exec(firstLine);
  if (bracketMatch) {
    candidate = bracketMatch[1].trim();
    remainderFirstLine = bracketMatch[2].trim();
  } else {
    const hashMatch = /^#([^\s#]+)(?:\s+(.*))?$/.exec(firstLine);
    if (hashMatch) {
      candidate = hashMatch[1].trim();
      remainderFirstLine = (hashMatch[2] ?? "").trim();
    }
  }
  if (!candidate) {
    return null;
  }
  const needle = candidate.toLowerCase();
  const matched = activeLanes.find((lane) => lane.slug.toLowerCase() === needle || lane.name.trim().toLowerCase() === needle);
  if (!matched) {
    return null;
  }
  const restLines = [remainderFirstLine, ...lines.slice(1)].filter((line, idx) => idx > 0 || line.length > 0);
  const strippedText = restLines.join("\n").trim() || trimmed;
  return { lane: matched, strippedText };
}
function deriveTopicItemTitle(text) {
  const firstLine = text.split(/\r?\n/).map((line) => line.trim()).find((line) => line.length > 0) ?? "Feishu topic";
  return firstLine.length > MAX_AUTO_ITEM_TITLE ? firstLine.slice(0, MAX_AUTO_ITEM_TITLE) : firstLine;
}
async function lookupBoundItemTopic(store, appId, message) {
  if (!store) {
    return null;
  }
  const topicRoot = message.rootId ?? message.messageId;
  const byRoot = await store.getFeishuTopicByRoot(appId, message.chatId, topicRoot);
  if (byRoot) {
    return byRoot;
  }
  if (message.threadId) {
    return await store.getFeishuTopicByThread(appId, message.chatId, message.threadId);
  }
  return null;
}
function extensionForMime(mimeType, fileName) {
  if (fileName && /\.[a-z0-9]{2,5}$/i.test(fileName)) {
    return "";
  }
  if (mimeType === "image/jpeg") {
    return ".jpg";
  }
  if (mimeType === "image/webp") {
    return ".webp";
  }
  if (mimeType === "image/gif") {
    return ".gif";
  }
  return ".png";
}
async function downloadInboundCommentImages(session, message, saveInboundImage) {
  const forwarded = message.mergeForwardImages ?? [];
  if (message.imageKeys.length === 0 && forwarded.length === 0) {
    return [];
  }
  const paths = [];
  const sources = [...message.imageKeys.map((fileKey) => ({ messageId: message.messageId, fileKey })), ...forwarded];
  for (let i = 0; i < sources.length; i += 1) {
    const { messageId, fileKey } = sources[i];
    try {
      const downloaded = await session.api.downloadMessageResource({ messageId, fileKey, type: "image" });
      const baseName = (downloaded.fileName || `${fileKey}`).replace(/[^A-Za-z0-9_.-]/g, "_");
      const fileName = `${baseName}${extensionForMime(downloaded.mimeType, baseName)}`;
      if (saveInboundImage) {
        paths.push(await saveInboundImage({ buffer: downloaded.buffer, fileName, ...downloaded.mimeType ? { mimeType: downloaded.mimeType } : {} }));
      } else {
        const dir = join3(tmpdir(), "orca-feishu-item-images");
        await mkdir5(dir, { recursive: true });
        const target = join3(dir, `${messageId}-${i}-${fileName}`);
        await writeFile5(target, downloaded.buffer);
        paths.push(target);
      }
    } catch (error2) {
      logFeishuDiagnostic("inbound.image-download-failed", { error: error2, attributes: { messageId, fileKey }, consoleMessage: `[feishu] failed to download inbound item image ${fileKey}` });
    }
  }
  return paths;
}
async function handleItemTopicReplyInbound(params) {
  const { hooks, session, bot, message, topic, externalId, isFresh } = params;
  const config2 = bot.feishu;
  if (config2.readOnlyMode) {
    return;
  }
  const ackEmoji = config2.ackEmoji;
  if (isFresh && isFeishuAckEmojiEnabled(ackEmoji)) {
    void attachFeishuAckReaction(session, externalId, message.messageId, ackEmoji, topic.itemUid);
  }
  const imagePaths = await downloadInboundCommentImages(session, message, hooks.saveInboundImage);
  const text = message.text.trim() || (imagePaths.length > 0 ? "" : `[${message.messageType}]`);
  await hooks.submitOwnerComment({ botId: bot.id, itemUid: topic.itemUid, text, ...imagePaths.length > 0 ? { imagePaths } : {}, requestId: `feishu:msg:${message.messageId}` });
}
function resolvePathCConversationTarget(bot, messageText, lanes, defaultLaneId) {
  const matched = parseLeadingLaneTarget(messageText, lanes);
  if (matched) {
    return { target: { kind: "bot-lane", botId: bot.id, laneId: matched.lane.id }, laneId: matched.lane.id, strippedText: matched.strippedText, explicitLane: true };
  }
  const fallbackLane = activeFeishuDefaultLane(lanes, bot.id, defaultLaneId);
  if (fallbackLane) {
    return { target: { kind: "bot-lane", botId: bot.id, laneId: fallbackLane.id }, laneId: fallbackLane.id, strippedText: messageText, explicitLane: false };
  }
  return { target: { kind: "bot-chat", botId: bot.id }, laneId: null, strippedText: messageText, explicitLane: false };
}
var NAMED_SENDER_CHARS = 24;
function createTimeMs(createTime) {
  if (!createTime) {
    return 0;
  }
  const parsed = Number(createTime);
  if (!Number.isFinite(parsed) || parsed <= 0) {
    return 0;
  }
  return parsed > 1e12 ? parsed : parsed * 1e3;
}
function localClock(ms) {
  if (ms <= 0) {
    return "";
  }
  const date2 = new Date(ms);
  return `${String(date2.getHours()).padStart(2, "0")}:${String(date2.getMinutes()).padStart(2, "0")}`;
}
function localTimeZoneLabel(now = Date.now()) {
  const offsetMinutes = -new Date(now).getTimezoneOffset();
  const sign = offsetMinutes < 0 ? "-" : "+";
  const absolute = Math.abs(offsetMinutes);
  const hours = Math.floor(absolute / 60);
  const minutes = absolute % 60;
  return `UTC${sign}${hours}${minutes > 0 ? `:${String(minutes).padStart(2, "0")}` : ""}`;
}
function mergeForwardSenderLabel(message, resolveSenderName) {
  const known = message.senderName?.trim() || (message.senderId ? resolveSenderName?.(message.senderId)?.trim() : void 0);
  if (known) {
    const chars = [...known];
    return chars.length > NAMED_SENDER_CHARS ? `${chars.slice(0, NAMED_SENDER_CHARS).join("").trimEnd()}…` : known;
  }
  const sender = message.senderId ?? "";
  if (!sender) {
    return "unknown";
  }
  return sender.length > 12 ? `${sender.slice(0, 6)}…${sender.slice(-4)}` : sender;
}
function byCreateTime(a, b) {
  const delta = createTimeMs(a.createTime) - createTimeMs(b.createTime);
  return delta === 0 ? a.messageId.localeCompare(b.messageId) : delta;
}
function directMergeForwardChildren(items, containerId) {
  const inner = items.filter((item) => item.messageId && item.messageId !== containerId);
  const direct = inner.filter((item) => item.upperMessageId === containerId || item.parentId === containerId);
  return (direct.length > 0 ? direct : inner).toSorted(byCreateTime);
}
function rawContentOf(message) {
  try {
    return toRecord(JSON.parse(message.content));
  } catch {
    return {};
  }
}
function mediaMarker(message, parsed) {
  const raw = rawContentOf(message);
  const fileName = typeof raw.file_name === "string" && raw.file_name.trim() ? raw.file_name.trim() : null;
  if (message.msgType === "image") {
    const key = parsed.imageKeys[0] ?? (typeof raw.image_key === "string" ? raw.image_key : "");
    return { text: key ? `[image: ${key}]` : "[image]", media: key ? [{ kind: "image", messageId: message.messageId, fileKey: key, name: null }] : [] };
  }
  if (message.msgType === "file" || message.msgType === "media" || message.msgType === "audio") {
    const key = parsed.fileKeys[0] ?? (typeof raw.file_key === "string" ? raw.file_key : "");
    const label = fileName ?? message.msgType;
    return { text: key ? `[file: ${label} (${key})]` : `[file: ${label}]`, media: key ? [{ kind: "file", messageId: message.messageId, fileKey: key, name: fileName }] : [] };
  }
  return { text: null, media: [] };
}
function mergeForwardBody(message) {
  const parsed = parseFeishuMessageContent(message.msgType, message.content);
  const marker = mediaMarker(message, parsed);
  if (marker.text) {
    return { text: marker.text, media: marker.media };
  }
  const text = parsed.text.trim();
  return text ? { text, media: [] } : { text: `[${message.msgType}]`, media: [] };
}
var FEISHU_MERGE_FORWARD_MAX_MESSAGES = 100;
var FEISHU_MERGE_FORWARD_MAX_CHARS = 3e4;
var FEISHU_MERGE_FORWARD_MAX_TRAVERSED = 400;
var FEISHU_MERGE_FORWARD_MAX_MEDIA = 5;
var FEISHU_MERGE_FORWARD_NESTED_PREFIX = "↳ ";
var FEISHU_MERGE_FORWARD_TRUNCATED_PREFIX = "…（合并转发内容过长，已截断";
var FEISHU_MERGE_FORWARD_CONTINUE_HINT = "回复「继续展开」可看剩余部分，或直接查看原消息";
var FEISHU_MERGE_FORWARD_CONTENT_HINT = "Merged and Forwarded Message";
var INDENT = "    ";
function isFeishuMergeForwardMessage(message) {
  if (message.messageType === "merge_forward") {
    return true;
  }
  const haystack = `${message.rawContent}
${message.text}`;
  return haystack.includes(FEISHU_MERGE_FORWARD_CONTENT_HINT) && haystack.trim().length < 200;
}
function bundleHeading(child, state, indent) {
  const clock = localClock(createTimeMs(child.createTime));
  const sender = mergeForwardSenderLabel(child, state.resolveSenderName);
  return `${indent}[${clock ? `${clock} · ` : ""}${sender}] [merge_forward]`;
}
function messageLine(child, state, indent) {
  const clock = localClock(createTimeMs(child.createTime));
  const sender = mergeForwardSenderLabel(child, state.resolveSenderName);
  const body = mergeForwardBody(child);
  for (const media of body.media) {
    if (state.media.length < FEISHU_MERGE_FORWARD_MAX_MEDIA) {
      state.media.push(media);
    }
  }
  const indented = body.text.split("\n").map((line, index) => index === 0 ? line : `${indent}${line}`).join("\n");
  return `${indent}[${clock ? `${clock} · ` : ""}${sender}] ${indented}`;
}
async function walkBundle(state, containerId, indent) {
  const children = directMergeForwardChildren(await state.source.getMessageTree(containerId), containerId);
  for (const child of children) {
    if (state.walked >= FEISHU_MERGE_FORWARD_MAX_TRAVERSED) {
      state.cappedTraversal = true;
      return;
    }
    if (state.seen.has(child.messageId)) {
      continue;
    }
    state.seen.add(child.messageId);
    state.walked += 1;
    if (child.msgType === "merge_forward") {
      state.entries.push({ messageId: child.messageId, line: bundleHeading(child, state, indent) });
      const nestedIndent = `${indent}${FEISHU_MERGE_FORWARD_NESTED_PREFIX}${INDENT}`;
      try {
        await walkBundle(state, child.messageId, nestedIndent);
      } catch {
        state.entries.push({ messageId: `${child.messageId}:failed`, line: `${indent}${FEISHU_MERGE_FORWARD_NESTED_PREFIX}[merge_forward · 展开失败]` });
      }
      continue;
    }
    state.entries.push({ messageId: child.messageId, line: messageLine(child, state, indent) });
  }
}
function renderEntries(entries, options) {
  const kept = [];
  let chars = 0;
  for (const entry of entries.slice(options.offset)) {
    if (kept.length >= options.maxMessages || chars >= options.maxChars) {
      break;
    }
    if (chars + entry.line.length > options.maxChars) {
      break;
    }
    chars += entry.line.length + 1;
    kept.push(entry.line);
  }
  if (kept.length === 0) {
    const first = entries[options.offset];
    if (first) {
      const budget = Math.max(200, options.maxChars - 200);
      const head = [...first.line];
      if (head.length > budget) {
        return { lines: [`${head.slice(0, budget).join("").trimEnd()}…`], trimmedHead: true };
      }
      return { lines: [first.line], trimmedHead: false };
    }
  }
  return { lines: kept, trimmedHead: false };
}
async function expandFeishuMergeForwardBundle(input) {
  const state = { source: input.source, ...input.resolveSenderName ? { resolveSenderName: input.resolveSenderName } : {}, seen: /* @__PURE__ */ new Set(), entries: [], media: [], walked: 0, cappedTraversal: false };
  try {
    await walkBundle(state, input.messageId, "");
  } catch {
    return null;
  }
  const total = state.entries.length;
  if (total === 0) {
    return null;
  }
  const offset = Math.max(0, input.offset ?? 0);
  const rendered = renderEntries(state.entries, { offset, maxMessages: input.maxMessages ?? FEISHU_MERGE_FORWARD_MAX_MESSAGES, maxChars: input.maxChars ?? FEISHU_MERGE_FORWARD_MAX_CHARS });
  const lines = rendered.lines;
  if (lines.length === 0) {
    return null;
  }
  const remaining = total - offset - lines.length;
  const truncated = remaining > 0 || state.cappedTraversal || rendered.trimmedHead;
  const zone = input.localTimeZone ?? localTimeZoneLabel();
  const parts = [`[合并转发 · 共 ${total} 条 / 已展开 ${lines.length} 条 · 本地时间 ${zone}]`, ...lines];
  if (truncated) {
    parts.push(`${FEISHU_MERGE_FORWARD_TRUNCATED_PREFIX}：还有 ${Math.max(0, remaining)} 条未展开）${FEISHU_MERGE_FORWARD_CONTINUE_HINT}`);
  }
  return { text: parts.join("\n"), total, shown: lines.length, remaining: Math.max(0, remaining), truncated, media: state.media };
}
async function expandFeishuMergeForwardMessage(input) {
  const expanded = await expandFeishuMergeForwardBundle(input);
  return expanded?.text ?? null;
}
var FRESH_ACK_WINDOW_MS = 10 * 6e4;
var DEFAULT_ACK_EMOJI = "OnIt";
async function ingestFeishuInboundMessage(deps, session, bot, payload) {
  const config2 = bot.feishu;
  if (!config2 || !config2.enabled || bot.paused) {
    return;
  }
  const parsed = parseFeishuInboundMessage(payload, { ...session.botOpenId ? { botOpenId: session.botOpenId } : {}, ...session.botName ? { botName: session.botName } : {} });
  if (!parsed) {
    return;
  }
  const now = deps.now();
  session.lastEventAt = now;
  if (session.dedup.seen([`evt:${parsed.eventId}`, `msg:${parsed.messageId}`], now)) {
    return;
  }
  recordFeishuRecentSender(session, { openId: parsed.senderOpenId, ...parsed.senderName ? { name: parsed.senderName } : {}, chatType: parsed.chatType, at: now, senderType: parsed.senderType, ...session.botOpenId ? { selfOpenId: session.botOpenId } : {} });
  let message = parsed;
  if (isFeishuMergeForwardMessage(parsed)) {
    const expanded = await expandFeishuMergeForwardBundle({ source: session.api, messageId: parsed.messageId, resolveSenderName: feishuSenderNameLookup(bot, session) });
    if (expanded) {
      const images = expanded.media.filter((entry) => entry.kind === "image").map(({ messageId, fileKey }) => ({ messageId, fileKey }));
      message = { ...parsed, text: expanded.text, ...images.length > 0 ? { mergeForwardImages: images } : {} };
    }
  }
  const lanes = deps.lanes?.(bot.id) ?? deps.itemTopics?.lanes(bot.id) ?? [];
  const isDirect = message.chatType === "p2p";
  const externalId = buildFeishuExternalId({ appId: config2.appId, chatId: message.chatId, isDirect, ...message.rootId ? { rootId: message.rootId } : {}, messageId: message.messageId });
  const key = { source: "feishu", externalId };
  const store = deps.store();
  const seam = deps.seam();
  if (!store || !seam) {
    return;
  }
  const muteState = readThreadMute(store, key);
  const muted = Boolean(typeof muteState === "object" && muteState !== null && muteState.muted);
  const activeWindowMs = config2.activeTopicHours * 36e5;
  const recordedActiveAt = session.activeTopics.get(externalId);
  const linked = findLink(store, key)?.link;
  const topicActive = activeWindowMs > 0 && !muted && (recordedActiveAt !== void 0 && now - recordedActiveAt <= activeWindowMs || Boolean(linked) && Boolean(message.rootId) && now - (linked?.createdAt ?? 0) <= activeWindowMs);
  const isBoundItemTopicsChat = Boolean(!isDirect && config2.itemTopics?.enabled && config2.itemTopics.chatId && message.chatId === config2.itemTopics.chatId);
  const matchedItemTopic = isBoundItemTopicsChat && deps.itemTopics ? await lookupBoundItemTopic(deps.itemTopics.itemsStore(), config2.appId, message) : null;
  const decision = evaluateFeishuInboundPolicy({ bot, config: config2, message, ...session.botOpenId ? { botOpenId: session.botOpenId } : {}, muted, topicActive, isItemTopic: Boolean(matchedItemTopic), isBoundItemTopicsChat });
  if (!decision.allow) {
    return;
  }
  if (muted && message.mentionedBot) {
    await threadMuteSaves(store)(key, false).catch(() => void 0);
    deps.onUnmuted(key);
  }
  session.activeTopics.set(externalId, now);
  session.latestMessageByConversation.set(externalId, { messageId: message.messageId, isDirect: decision.isDirect });
  const isFresh = message.createTimeMs === void 0 || now - message.createTimeMs <= FRESH_ACK_WINDOW_MS;
  const ackEmoji = config2.ackEmoji ?? DEFAULT_ACK_EMOJI;
  if (matchedItemTopic && deps.itemTopics) {
    await handleItemTopicReplyInbound({ hooks: deps.itemTopics, session, bot, message, topic: matchedItemTopic, externalId, isFresh });
    return;
  }
  if (isBoundItemTopicsChat && deps.itemTopics) {
    const topicRootId = message.rootId ?? message.messageId;
    const resolved = resolvePathCConversationTarget(bot, message.text, lanes, config2.defaultInboundLaneId);
    const mode = config2.itemTopics?.newTopicMode ?? "route_and_reuse";
    if (mode === "create_item") {
      if (config2.readOnlyMode) {
        return;
      }
      const imagePaths = await downloadInboundCommentImages(session, message, deps.itemTopics.saveInboundImage);
      const initialText = resolved.strippedText.trim() || (imagePaths.length > 0 ? "" : `[${message.messageType}]`);
      const created = await deps.itemTopics.createItemFromTopic({ bot, chatId: message.chatId, rootMessageId: topicRootId, ...message.threadId ? { threadId: message.threadId } : {}, laneId: resolved.laneId, title: deriveTopicItemTitle(resolved.strippedText), initialText, ...imagePaths.length > 0 ? { imagePaths } : {}, requestId: `feishu:msg:${message.messageId}` });
      if (created && isFresh && isFeishuAckEmojiEnabled(ackEmoji)) {
        void attachFeishuAckReaction(session, externalId, message.messageId, ackEmoji, created.itemUid);
      }
      return;
    }
    if (isFresh && !config2.readOnlyMode && isFeishuAckEmojiEnabled(ackEmoji)) {
      void attachFeishuAckReaction(session, externalId, message.messageId, ackEmoji);
    }
    const { text: text2, asker: asker2 } = buildFeishuAsker({ config: config2, message: { ...message, text: resolved.strippedText }, decision });
    const deliveryId2 = `feishu:${message.messageId}`;
    const reply2 = { account: feishuOutboxAccount(config2.appId), routeKind: resolved.explicitLane ? "explicit_target" : "thread" };
    const host2 = deps.conversationHost();
    const recordTopic = (sessionId) => deps.itemTopics.recordUnboundTopic({ botId: bot.id, appId: config2.appId, chatId: message.chatId, rootMessageId: topicRootId, ...message.threadId ? { threadId: message.threadId } : {}, externalId, ...sessionId ? { sessionId } : {}, at: now });
    const linkedBefore = seam.linkedChat(key, bot.id);
    if (linkedBefore) {
      recordTopic(linkedBefore.sessionId);
    }
    const staysLinked = feishuLinkedChatMatchesTarget({ linked: linkedBefore, target: resolved.target, bot, lanes });
    if (staysLinked) {
      const result = await seam.send(host2, key, deliveryId2, { text: text2, asker: asker2, reply: reply2 });
      if (result.outcome !== "refused" || result.reason !== "chat_gone") {
        return;
      }
    }
    if (!linkedBefore) {
      recordTopic();
    }
    await seam.start(host2, key, deliveryId2, { agent: bot.agent, target: resolved.target, prompt: text2, asker: asker2, reply: reply2 });
    const linkedAfter = seam.linkedChat(key, bot.id);
    if (linkedAfter) {
      recordTopic(linkedAfter.sessionId);
    }
    return;
  }
  if (isFresh && !config2.readOnlyMode && isFeishuAckEmojiEnabled(ackEmoji)) {
    void attachFeishuAckReaction(session, externalId, message.messageId, ackEmoji);
  }
  const { text, asker } = buildFeishuAsker({ config: config2, message, decision });
  const deliveryId = `feishu:${message.messageId}`;
  const reply = { account: feishuOutboxAccount(config2.appId), routeKind: decision.isDirect && !message.rootId ? "default_dm" : "thread" };
  const host = deps.conversationHost();
  const target = feishuDefaultInboundTarget({ bot, lanes, defaultLaneId: config2.defaultInboundLaneId, isDirect: decision.isDirect, hasRoot: Boolean(message.rootId) });
  const linkedNow = seam.linkedChat(key, bot.id);
  if (feishuLinkedChatMatchesTarget({ linked: linkedNow, target, bot, lanes })) {
    const result = await seam.send(host, key, deliveryId, { text, asker, reply });
    if (result.outcome !== "refused" || result.reason !== "chat_gone") {
      return;
    }
  }
  await seam.start(host, key, deliveryId, { agent: bot.agent, target, prompt: text, asker, reply });
}
var SAFE_SEGMENT_RE3 = /^[A-Za-z0-9_.-]+$/;
var FEISHU_CHAT_ID_RE2 = /^oc_[A-Za-z0-9_-]+$/;
var FEISHU_MESSAGE_ID_RE2 = /^om_[A-Za-z0-9_-]+$/;
var FEISHU_OPEN_ID_RE3 = /^ou_[A-Za-z0-9_-]+$/;
var FEISHU_APPLINK_HOST_RE = /^(?:applink\.feishu\.cn|applink\.larksuite\.com)$/i;
function parseCanonicalFeishuRef(raw) {
  const trimmed = raw.trim();
  if (!trimmed.startsWith("feishu:")) {
    return null;
  }
  const parts = trimmed.split(":");
  if (parts.length < 3 || parts.length > 5) {
    return null;
  }
  const [, appId, chatId, rootId, messageId] = parts;
  if (!appId || !chatId || !SAFE_SEGMENT_RE3.test(appId) || !SAFE_SEGMENT_RE3.test(chatId)) {
    return null;
  }
  if (rootId !== void 0 && !SAFE_SEGMENT_RE3.test(rootId)) {
    return null;
  }
  if (messageId !== void 0 && !SAFE_SEGMENT_RE3.test(messageId)) {
    return null;
  }
  return { source: "feishu", appId, chatId, ...rootId !== void 0 ? { rootId } : {}, ...messageId !== void 0 ? { messageId } : {} };
}
function parseFeishuAppLink2(raw) {
  const trimmed = raw.trim();
  if (!trimmed.startsWith("http://") && !trimmed.startsWith("https://")) {
    return null;
  }
  let url;
  try {
    url = new URL(trimmed);
  } catch {
    return null;
  }
  if (!FEISHU_APPLINK_HOST_RE.test(url.hostname)) {
    return null;
  }
  const params = url.searchParams;
  const chatId = params.get("openChatId") ?? params.get("open_chat_id") ?? params.get("openchatid") ?? params.get("chat_id") ?? void 0;
  const threadId = params.get("open_thread_id") ?? params.get("openthreadid") ?? params.get("openThreadId") ?? params.get("thread_id") ?? void 0;
  const messageId = params.get("open_message_id") ?? params.get("openMessageId") ?? params.get("message_id") ?? void 0;
  if (!chatId && !threadId && !messageId) {
    return null;
  }
  return { ...chatId ? { chatId } : {}, ...threadId ? { threadId } : {}, ...messageId ? { messageId } : {}, rawUrl: trimmed };
}
function parseFeishuInputRef(raw) {
  const trimmed = raw.trim();
  const canonical = parseCanonicalFeishuRef(trimmed);
  if (canonical) {
    return { kind: "canonical", appId: canonical.appId, chatId: canonical.chatId, ...canonical.rootId ? { rootId: canonical.rootId } : {}, ...canonical.messageId ? { messageId: canonical.messageId } : {} };
  }
  const applink = parseFeishuAppLink2(trimmed);
  if (applink) {
    return { kind: "applink", ...applink };
  }
  if (FEISHU_CHAT_ID_RE2.test(trimmed)) {
    return { kind: "chat", chatId: trimmed };
  }
  if (FEISHU_MESSAGE_ID_RE2.test(trimmed)) {
    return { kind: "message", messageId: trimmed };
  }
  if (FEISHU_OPEN_ID_RE3.test(trimmed)) {
    return { kind: "person", openId: trimmed, query: trimmed };
  }
  if (trimmed.startsWith("@") && trimmed.length > 1) {
    const inner = trimmed.slice(1).trim();
    return FEISHU_OPEN_ID_RE3.test(inner) ? { kind: "person", openId: inner, query: inner } : { kind: "person", query: inner };
  }
  return { kind: "query", query: trimmed };
}
function decodeFeishuCliRef(ref) {
  const trimmed = ref.trim();
  if (trimmed.startsWith("feishu:raw:")) {
    try {
      return decodeURIComponent(trimmed.slice("feishu:raw:".length));
    } catch {
      return trimmed.slice("feishu:raw:".length);
    }
  }
  return trimmed;
}
function resolveFeishuSessionForBot(ctx, botId) {
  const bot = ctx.findBot(botId);
  if (!bot?.feishu) {
    return { refusal: "feishu_not_configured", message: "This bot has no Feishu channel configured." };
  }
  const session = ctx.findSessionByBotId(botId) ?? ctx.findSessionByAppId(bot.feishu.appId);
  if (!session) {
    return { refusal: "feishu_not_connected", message: `Feishu channel for app ${bot.feishu.appId} is not active.` };
  }
  return { bot, session };
}
function resolvePlaceRef(rawRef) {
  if (!rawRef?.trim()) {
    return null;
  }
  return parseFeishuInputRef(decodeFeishuCliRef(rawRef));
}
var FEISHU_LOCAL_ACT_VERBS = ["capabilities", "find", "check", "read", "post", "attach", "react", "edit", "pin", "delete", "reply", "places"];
var FEISHU_LOCAL_READ_ONLY_VERBS = ["capabilities", "find", "check", "read", "places"];
async function feishuLocalStatus(ctx, botId) {
  const bot = ctx.findBot(botId);
  if (!bot?.feishu) {
    return { ok: true, result: { configured: false, connected: false, wsConnected: false, state: "disconnected", verbs: FEISHU_LOCAL_ACT_VERBS, readOnlyVerbs: FEISHU_LOCAL_READ_ONLY_VERBS } };
  }
  const session = ctx.findSessionByBotId(botId) ?? ctx.findSessionByAppId(bot.feishu.appId);
  return { ok: true, result: { configured: true, enabled: bot.feishu.enabled, connected: session ? session.state === "connected" || session.state === "ready" : false, wsConnected: session?.wsConnected ?? false, state: session?.state ?? "disconnected", appId: bot.feishu.appId, brand: bot.feishu.brand, ...session?.botOpenId || bot.feishu.botOpenId ? { botOpenId: session?.botOpenId ?? bot.feishu.botOpenId } : {}, ...session?.botName || bot.feishu.botName ? { botName: session?.botName ?? bot.feishu.botName } : {}, whitelistedChats: bot.feishu.chats.length, directMessages: bot.feishu.directMessages, otherChats: bot.feishu.otherChats, allowProactiveWrites: bot.feishu.allowProactiveWrites, readOnlyMode: bot.feishu.readOnlyMode, ownerOpenIds: bot.feishu.ownerOpenIds.length, ...bot.feishu.defaultInboundLaneId ? { defaultInboundLaneId: bot.feishu.defaultInboundLaneId } : {}, itemTopics: bot.feishu.itemTopics ? { enabled: bot.feishu.itemTopics.enabled, chatId: bot.feishu.itemTopics.chatId ?? null } : null, verbs: FEISHU_LOCAL_ACT_VERBS, readOnlyVerbs: FEISHU_LOCAL_READ_ONLY_VERBS, ...session?.lastEventAt !== void 0 ? { lastEventAt: session.lastEventAt } : {}, ...session?.lastError ? { lastError: session.lastError } : {} } };
}
async function feishuLocalFind(ctx, input) {
  const resolved = resolveFeishuSessionForBot(ctx, input.botId);
  if ("refusal" in resolved) {
    return { ok: false, refusal: resolved.refusal, message: resolved.message };
  }
  const { bot, session } = resolved;
  const config2 = bot.feishu;
  const parsed = resolvePlaceRef(input.ref);
  if (!parsed) {
    return { ok: false, refusal: "invalid_request", message: "Missing search query or link." };
  }
  if (parsed.kind === "canonical") {
    return { ok: true, result: { matches: [{ ref: formatFeishuRef({ appId: parsed.appId, chatId: parsed.chatId, ...parsed.rootId ? { rootId: parsed.rootId } : {}, ...parsed.messageId ? { messageId: parsed.messageId } : {} }), label: config2.chats.find((c) => c.chatId === parsed.chatId)?.name ?? parsed.chatId, kind: parsed.messageId ? "message" : parsed.rootId ? "thread" : "chat" }] } };
  }
  if (parsed.kind === "applink" && parsed.chatId) {
    return { ok: true, result: { matches: [{ ref: formatFeishuRef({ appId: config2.appId, chatId: parsed.chatId, ...parsed.threadId ? { rootId: parsed.threadId } : {}, ...parsed.messageId ? { messageId: parsed.messageId } : {} }), label: config2.chats.find((c) => c.chatId === parsed.chatId)?.name ?? parsed.chatId, kind: parsed.messageId ? "message" : parsed.threadId ? "thread" : "chat" }] } };
  }
  if (parsed.kind === "person") {
    const needle = parsed.query.toLocaleLowerCase();
    const matches = [];
    if (parsed.openId) {
      const existing = bot.members.find((m) => m.source === "feishu" && m.id === parsed.openId);
      matches.push({ ref: `feishu:${config2.appId}:${parsed.openId}`, label: existing?.name || parsed.openId, kind: "person", openId: parsed.openId });
    } else {
      for (const member of bot.members) {
        if (member.source === "feishu" && (member.name.toLocaleLowerCase().includes(needle) || member.id.toLocaleLowerCase().includes(needle))) {
          matches.push({ ref: `feishu:${config2.appId}:${member.id}`, label: member.name || member.id, kind: "person", openId: member.id });
        }
      }
    }
    return { ok: true, result: { matches } };
  }
  try {
    const listed = await session.api.listChats({ pageSize: 100 });
    const needle = parsed.kind === "chat" ? parsed.chatId.toLocaleLowerCase() : parsed.kind === "query" ? parsed.query.toLocaleLowerCase() : "";
    const matches = listed.items.filter((chat) => !needle || chat.chatId.toLocaleLowerCase().includes(needle) || chat.name.toLocaleLowerCase().includes(needle)).map((chat) => ({ ref: formatFeishuRef({ appId: config2.appId, chatId: chat.chatId }), label: chat.name || chat.chatId, chatId: chat.chatId, kind: "chat", whitelisted: config2.chats.some((rule) => rule.chatId === chat.chatId) }));
    return { ok: true, result: { matches } };
  } catch (error2) {
    return { ok: false, refusal: "feishu_error", message: classifyFeishuApiError(error2, session.knownSecrets).message };
  }
}
async function feishuLocalCheck(ctx, input) {
  const resolved = resolveFeishuSessionForBot(ctx, input.botId);
  if ("refusal" in resolved) {
    return { ok: false, refusal: resolved.refusal, message: resolved.message };
  }
  const { bot, session } = resolved;
  const config2 = bot.feishu;
  const parsed = resolvePlaceRef(input.ref);
  const chatId = parsed?.kind === "canonical" || parsed?.kind === "chat" ? parsed.chatId : parsed?.kind === "applink" ? parsed.chatId : void 0;
  if (!chatId) {
    return { ok: false, refusal: "invalid_request", message: "Provide a Feishu chat ref (`feishu:<appId>:<chatId>`), AppLink URL, or `oc_xxx`." };
  }
  const chatRule = config2.chats.find((rule) => rule.chatId === chatId);
  try {
    const info = await session.api.getChat(chatId);
    const allowProactiveWrites = chatRule?.allowProactiveWrites ?? config2.allowProactiveWrites;
    return { ok: true, result: { inChat: true, ref: formatFeishuRef({ appId: config2.appId, chatId }), chatId, name: info.name || chatRule?.name || chatId, whitelisted: Boolean(chatRule), listen: chatRule?.listen ?? config2.otherChats, canWrite: !config2.readOnlyMode && allowProactiveWrites && (Boolean(chatRule) || config2.otherChats !== "none"), allowProactiveWrites, readOnlyMode: config2.readOnlyMode } };
  } catch (error2) {
    const classified = classifyFeishuApiError(error2, session.knownSecrets);
    if (classified.kind === "bot_not_in_chat") {
      return { ok: true, result: { inChat: false, ref: formatFeishuRef({ appId: config2.appId, chatId }), chatId, whitelisted: Boolean(chatRule), canWrite: false, note: classified.message } };
    }
    return { ok: false, refusal: "feishu_error", message: classified.message };
  }
}
function checkFeishuProactiveWriteGate(bot, target) {
  const config2 = bot.feishu;
  if (!config2) {
    return { ok: false, refusal: "feishu_not_configured", message: "Feishu channel not configured." };
  }
  if (config2.readOnlyMode) {
    return { ok: false, refusal: "read_only_mode", message: "Feishu channel is in read-only mode; write actions are blocked." };
  }
  const chatRule = target.chatId ? config2.chats.find((rule) => rule.chatId === target.chatId) : void 0;
  const allowedWrite = chatRule?.allowProactiveWrites ?? config2.allowProactiveWrites;
  if (!allowedWrite) {
    return { ok: false, refusal: "proactive_writes_disabled", message: "Proactive Feishu writes are disabled (allowProactiveWrites=false). Enable proactive writes in Feishu settings to run write commands outside a waking reply." };
  }
  if (target.isDirect) {
    if (!config2.directMessages) {
      return { ok: false, refusal: "direct_messages_disabled", message: "Feishu direct messages are disabled for this bot." };
    }
    return { ok: true };
  }
  if (target.chatId && !chatRule && config2.otherChats === "none") {
    return { ok: false, refusal: "chat_not_whitelisted", message: `Feishu chat ${target.chatId} is not in the bot's whitelist.` };
  }
  return { ok: true };
}
function resolveFeishuPersonOpenId(bot, query, explicitOpenId) {
  if (explicitOpenId && FEISHU_OPEN_ID_RE3.test(explicitOpenId)) {
    return explicitOpenId;
  }
  const needle = query.trim().toLocaleLowerCase();
  const matched = bot.members.find((m) => m.source === "feishu" && (m.id.toLocaleLowerCase() === needle || m.name.toLocaleLowerCase() === needle));
  return matched?.id ?? null;
}
async function resolveFeishuCardArg(session, input) {
  const rawNative = input.args.feishuCard ?? (isFeishuNativeCard(input.args.card) ? input.args.card : void 0);
  if (rawNative) {
    const valid = validateNativeFeishuCard2(rawNative);
    if (!valid.ok) {
      return { ok: false, message: `Invalid Feishu Card 2.0: ${valid.issues.join("; ")}` };
    }
    return { ok: true, card: valid.card, fallbackText: renderNativeCardFallbackText(valid.card) };
  }
  if (input.args.card) {
    const parsed = validateSlackCard(input.args.card);
    if (!parsed.ok) {
      return { ok: false, message: `Invalid card: ${parsed.issues.join("; ")}` };
    }
    const compiled = await compileSlackCardToFeishuCard2(parsed.card, { uploadImageUrl: async (url, alt) => {
      try {
        const resp = await fetch(url);
        if (!resp.ok) {
          return null;
        }
        const uploaded = await session.api.uploadImage(Buffer.from(await resp.arrayBuffer()), `${alt || "image"}.png`);
        return uploaded.imageKey;
      } catch {
        return null;
      }
    } });
    return { ok: true, ...compiled };
  }
  return null;
}
async function feishuLocalPost(ctx, input) {
  const resolved = resolveFeishuSessionForBot(ctx, input.botId);
  if ("refusal" in resolved) {
    return { ok: false, refusal: resolved.refusal, message: resolved.message };
  }
  const { bot, session } = resolved;
  const config2 = bot.feishu;
  const parsed = resolvePlaceRef(input.ref);
  if (!parsed) {
    return { ok: false, refusal: "invalid_request", message: "Missing target place or @person." };
  }
  let receiveIdType = "chat_id";
  let receiveId = "";
  let replyMessageId;
  if (parsed.kind === "person") {
    const openId = resolveFeishuPersonOpenId(bot, parsed.query, parsed.openId);
    if (!openId) {
      return { ok: false, refusal: "person_not_found", message: `Could not resolve Feishu user "${parsed.query}". Pass an open_id (ou_xxx) or sync chat members first.` };
    }
    receiveIdType = "open_id";
    receiveId = openId;
  } else if (parsed.kind === "canonical") {
    receiveId = parsed.chatId;
    replyMessageId = parsed.messageId ?? (parsed.rootId !== "dm" ? parsed.rootId : void 0);
  } else if (parsed.kind === "chat") {
    receiveId = parsed.chatId;
  } else if (parsed.kind === "applink" && parsed.chatId) {
    receiveId = parsed.chatId;
    replyMessageId = parsed.messageId;
  } else if (parsed.kind === "message") {
    replyMessageId = parsed.messageId;
  } else {
    return { ok: false, refusal: "invalid_request", message: `Unsupported Feishu post target: ${input.ref}` };
  }
  const gate = checkFeishuProactiveWriteGate(bot, { ...receiveIdType === "chat_id" && receiveId ? { chatId: receiveId } : {}, isDirect: receiveIdType === "open_id" });
  if (!gate.ok) {
    return { ok: false, refusal: gate.refusal, message: gate.message };
  }
  const rate = session.rateLimiter.tryConsume(ctx.now());
  if (!rate.ok) {
    return { ok: false, refusal: "rate_limited", message: rate.reason };
  }
  const cardArg = await resolveFeishuCardArg(session, input);
  if (cardArg && !cardArg.ok) {
    return { ok: false, refusal: "invalid_card", message: cardArg.message };
  }
  const text = input.args.text?.trim();
  if (!cardArg && !text) {
    return { ok: false, refusal: "invalid_request", message: "Provide text or --card-file." };
  }
  const postSeed = input.args.postId ?? buildFeishuIdempotencyKey(`post:${ctx.now()}`);
  const sendOne = async (msgType, content, seedSuffix) => {
    const uuid2 = buildFeishuIdempotencyKey(`feishu:post:${postSeed}:${seedSuffix}`);
    if (replyMessageId) {
      return await session.api.replyMessage({ messageId: replyMessageId, msgType, content, replyInThread: true, uuid: uuid2 });
    }
    return await session.api.sendMessage({ receiveIdType, receiveId, msgType, content, uuid: uuid2 });
  };
  try {
    let sent;
    let fellBack = false;
    if (cardArg?.ok) {
      try {
        sent = await sendOne("interactive", JSON.stringify(cardArg.card), "card");
      } catch (error2) {
        const classified = classifyFeishuApiError(error2, session.knownSecrets);
        if (classified.kind === "gone" || classified.kind === "bot_not_in_chat") {
          throw error2;
        }
        sent = await sendOne("post", markdownToFeishuPost(cardArg.fallbackText), "card-fallback");
        fellBack = true;
      }
      if (!fellBack && sent.messageId) {
        const convKey = `${config2.appId}:${receiveId || "chat"}:${sent.rootId ?? replyMessageId ?? sent.messageId}`;
        session.cards.register({ messageId: sent.messageId, botId: bot.id, convKey, kind: "custom_action", now: ctx.now() });
      }
    } else {
      sent = await sendOne("post", markdownToFeishuPost(text), "text");
    }
    return { ok: true, result: { messageId: sent.messageId, ref: formatFeishuRef({ appId: config2.appId, chatId: receiveId || "unknown", rootId: sent.rootId ?? replyMessageId ?? sent.messageId, messageId: sent.messageId }), ...fellBack ? { notices: ["Card rejected by Feishu; delivered as Markdown post fallback."] } : {} } };
  } catch (error2) {
    return { ok: false, refusal: "feishu_error", message: classifyFeishuApiError(error2, session.knownSecrets).message };
  }
}
import { randomBytes as randomBytes2 } from "node:crypto";
import { createServer } from "node:http";
import { extname } from "node:path";
var FEISHU_MAX_UPLOAD_BYTES = 30 * 1024 * 1024;
var SLOT_TTL_MS = 5 * 6e4;
var IMAGE_EXTENSIONS = /* @__PURE__ */ new Set([".png", ".jpg", ".jpeg", ".gif", ".webp", ".bmp"]);
function classifyFeishuAttachment(fileName) {
  const ext = extname(fileName).toLowerCase();
  if (IMAGE_EXTENSIONS.has(ext)) {
    return { kind: "image" };
  }
  if (ext === ".pdf") {
    return { kind: "file", fileType: "pdf" };
  }
  if (ext === ".doc" || ext === ".docx") {
    return { kind: "file", fileType: "doc" };
  }
  if (ext === ".xls" || ext === ".xlsx") {
    return { kind: "file", fileType: "xls" };
  }
  if (ext === ".ppt" || ext === ".pptx") {
    return { kind: "file", fileType: "ppt" };
  }
  if (ext === ".mp4") {
    return { kind: "file", fileType: "mp4" };
  }
  if (ext === ".opus") {
    return { kind: "file", fileType: "opus" };
  }
  return { kind: "file", fileType: "stream" };
}
var FeishuUploadStaging = class {
  server = null;
  port = null;
  slotsByPostId = /* @__PURE__ */ new Map();
  postIdByToken = /* @__PURE__ */ new Map();
  async reserve(postId, file) {
    this.pruneExpired();
    if (file.size > FEISHU_MAX_UPLOAD_BYTES) {
      return { ok: false, error: `${file.name} exceeds Feishu's 30 MB upload limit (${file.size} bytes).` };
    }
    const existing = this.slotsByPostId.get(postId);
    if (existing) {
      const port2 = await this.ensureServer();
      return { ok: true, url: `http://127.0.0.1:${port2}/feishu-upload/${existing.token}` };
    }
    const port = await this.ensureServer();
    const token = randomBytes2(24).toString("hex");
    const slot = { postId, token, name: file.name, expectedSize: file.size, createdAt: Date.now() };
    this.slotsByPostId.set(postId, slot);
    this.postIdByToken.set(token, postId);
    return { ok: true, url: `http://127.0.0.1:${port}/feishu-upload/${token}` };
  }
  take(postIds) {
    this.pruneExpired();
    const found = [];
    for (const postId of postIds) {
      const slot = this.slotsByPostId.get(postId);
      if (!slot || !slot.bytes) {
        return null;
      }
      found.push({ postId, name: slot.name, bytes: slot.bytes });
    }
    for (const item of found) {
      const slot = this.slotsByPostId.get(item.postId);
      if (slot) {
        this.postIdByToken.delete(slot.token);
      }
      this.slotsByPostId.delete(item.postId);
    }
    return found;
  }
  async close() {
    this.slotsByPostId.clear();
    this.postIdByToken.clear();
    const server = this.server;
    this.server = null;
    this.port = null;
    if (!server) {
      return;
    }
    await new Promise((resolve2) => {
      server.close(() => resolve2());
    });
  }
  pruneExpired() {
    const now = Date.now();
    for (const [postId, slot] of this.slotsByPostId) {
      if (now - slot.createdAt > SLOT_TTL_MS) {
        this.slotsByPostId.delete(postId);
        this.postIdByToken.delete(slot.token);
      }
    }
  }
  async ensureServer() {
    if (this.port !== null && this.server) {
      return this.port;
    }
    const server = createServer((req, res) => {
      void this.handleRequest(req, res);
    });
    await new Promise((resolve2, reject) => {
      server.once("error", reject);
      server.listen(0, "127.0.0.1", () => {
        server.off("error", reject);
        resolve2();
      });
    });
    server.unref?.();
    const address = server.address();
    if (!address || typeof address !== "object" || typeof address.port !== "number") {
      server.close();
      throw new Error("Could not bind Feishu local upload staging port");
    }
    this.server = server;
    this.port = address.port;
    return this.port;
  }
  async handleRequest(req, res) {
    if (req.method !== "POST" || !req.url?.startsWith("/feishu-upload/")) {
      res.writeHead(404).end("not_found");
      return;
    }
    const token = req.url.slice("/feishu-upload/".length);
    const postId = this.postIdByToken.get(token);
    const slot = postId ? this.slotsByPostId.get(postId) : void 0;
    if (!slot || slot.bytes) {
      res.writeHead(404).end("invalid_slot");
      return;
    }
    const chunks = [];
    let received = 0;
    for await (const chunk of req) {
      const buf = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk);
      received += buf.byteLength;
      if (received > FEISHU_MAX_UPLOAD_BYTES || received > slot.expectedSize) {
        res.writeHead(413).end("payload_too_large");
        return;
      }
      chunks.push(buf);
    }
    if (received !== slot.expectedSize) {
      res.writeHead(400).end("size_mismatch");
      return;
    }
    slot.bytes = Buffer.concat(chunks);
    this.postIdByToken.delete(token);
    res.writeHead(200, { "content-type": "application/json" }).end('{"ok":true}');
  }
};
async function feishuLocalAttach(ctx, input) {
  const resolved = resolveFeishuSessionForBot(ctx, input.botId);
  if ("refusal" in resolved) {
    return { ok: false, refusal: resolved.refusal, message: resolved.message };
  }
  const { bot, session } = resolved;
  const config2 = bot.feishu;
  const parsed = resolvePlaceRef(input.ref);
  if (!parsed) {
    return { ok: false, refusal: "invalid_request", message: "Missing target place or @person." };
  }
  let receiveIdType = "chat_id";
  let receiveId = "";
  let replyMessageId;
  if (parsed.kind === "person") {
    const openId = resolveFeishuPersonOpenId(bot, parsed.query, parsed.openId);
    if (!openId) {
      return { ok: false, refusal: "person_not_found", message: `Unknown Feishu user "${parsed.query}".` };
    }
    receiveIdType = "open_id";
    receiveId = openId;
  } else if (parsed.kind === "canonical") {
    receiveId = parsed.chatId;
    replyMessageId = parsed.messageId ?? (parsed.rootId !== "dm" ? parsed.rootId : void 0);
  } else if (parsed.kind === "chat") {
    receiveId = parsed.chatId;
  } else if (parsed.kind === "applink" && parsed.chatId) {
    receiveId = parsed.chatId;
    replyMessageId = parsed.messageId;
  } else {
    return { ok: false, refusal: "invalid_request", message: `Unsupported attach target: ${input.ref}` };
  }
  const gate = checkFeishuProactiveWriteGate(bot, { ...receiveIdType === "chat_id" ? { chatId: receiveId } : {}, isDirect: receiveIdType === "open_id" });
  if (!gate.ok) {
    return { ok: false, refusal: gate.refusal, message: gate.message };
  }
  if (input.args.upload && input.args.stage) {
    const postId = input.args.postId ?? buildFeishuIdempotencyKey(`stage:${ctx.now()}`);
    const slot = await ctx.uploadStaging.reserve(postId, input.args.upload);
    return slot.ok ? { ok: true, result: { upload: { url: slot.url } } } : { ok: false, refusal: "upload_too_large", message: slot.error };
  }
  const staged = input.args.files ? ctx.uploadStaging.take(input.args.files) : null;
  if (!staged || staged.length === 0) {
    return { ok: false, refusal: "missing_staged_file", message: "Staged file missing or expired." };
  }
  const seed = input.args.postId ?? buildFeishuIdempotencyKey(`attach:${ctx.now()}`);
  try {
    let lastMessageId = "";
    if (input.args.text?.trim()) {
      const uuid2 = buildFeishuIdempotencyKey(`${seed}:comment`);
      const sent = replyMessageId ? await session.api.replyMessage({ messageId: replyMessageId, msgType: "post", content: markdownToFeishuPost(input.args.text.trim()), replyInThread: true, uuid: uuid2 }) : await session.api.sendMessage({ receiveIdType, receiveId, msgType: "post", content: markdownToFeishuPost(input.args.text.trim()), uuid: uuid2 });
      lastMessageId = sent.messageId;
    }
    for (let index = 0; index < staged.length; index += 1) {
      const file = staged[index];
      const kind = classifyFeishuAttachment(file.name);
      const msgType = kind.kind === "image" ? "image" : "file";
      const content = kind.kind === "image" ? JSON.stringify({ image_key: (await session.api.uploadImage(file.bytes, file.name)).imageKey }) : JSON.stringify({ file_key: (await session.api.uploadFile(file.bytes, file.name, kind.fileType)).fileKey });
      const uuid2 = buildFeishuIdempotencyKey(`${seed}:file:${index}:${file.name}`);
      const sent = replyMessageId ? await session.api.replyMessage({ messageId: replyMessageId, msgType, content, replyInThread: true, uuid: uuid2 }) : await session.api.sendMessage({ receiveIdType, receiveId, msgType, content, uuid: uuid2 });
      lastMessageId = sent.messageId;
    }
    return { ok: true, result: { messageId: lastMessageId, ref: formatFeishuRef({ appId: config2.appId, chatId: receiveId, messageId: lastMessageId }) } };
  } catch (error2) {
    return { ok: false, refusal: "feishu_error", message: classifyFeishuApiError(error2, session.knownSecrets).message };
  }
}
async function deliverCardWithFallback(deliverPayload2, session, params) {
  try {
    const sent = await deliverPayload2(session, { chatId: params.chatId, topicKey: params.topicKey, replyTargetId: params.replyTargetId, isDmHome: params.isDmHome, msgType: "interactive", content: JSON.stringify(params.card), uuid: params.uuid });
    return { messageId: sent.messageId, fellBack: false };
  } catch (error2) {
    const classified = classifyFeishuApiError(error2, session.knownSecrets);
    if (classified.kind === "gone" || classified.kind === "bot_not_in_chat") {
      throw error2;
    }
    const sent = await deliverPayload2(session, { chatId: params.chatId, topicKey: params.topicKey, replyTargetId: params.replyTargetId, isDmHome: params.isDmHome, msgType: "post", content: markdownToFeishuPost(params.fallbackText, params.mentionIds ?? []), uuid: buildFeishuIdempotencyKey(`${params.uuid}:fallback`) });
    return { messageId: sent.messageId, fellBack: true };
  }
}
async function resolveOutboundCard(session, botId, convKey, input) {
  if (input.choices && input.choices.length > 0) {
    const built = buildChoiceCard({ text: input.text.trim() || "请选择一个选项", choices: input.choices, botId, convKey });
    return { ok: true, kind: "choice", ...built };
  }
  const rawNative = input.feishuCard ?? (isFeishuNativeCard(input.card) ? input.card : void 0);
  if (rawNative) {
    const validated = validateNativeFeishuCard2(rawNative);
    if (!validated.ok) {
      return { ok: false, error: `Invalid Feishu Card 2.0: ${validated.issues.join("; ")}` };
    }
    return { ok: true, kind: "custom_action", card: validated.card, fallbackText: renderNativeCardFallbackText(validated.card) };
  }
  if (input.card) {
    const slackParsed = validateSlackCard(input.card);
    if (slackParsed.ok) {
      const compiled = await compileSlackCardToFeishuCard2(slackParsed.card, { uploadImageUrl: async (url, alt) => {
        try {
          const resp = await fetch(url);
          if (!resp.ok) {
            return null;
          }
          const buf = Buffer.from(await resp.arrayBuffer());
          const uploaded = await session.api.uploadImage(buf, `${alt || "image"}.png`);
          return uploaded.imageKey;
        } catch {
          return null;
        }
      } });
      return { ok: true, kind: "card", ...compiled };
    }
    return { ok: false, error: `Invalid card payload: ${slackParsed.issues.join("; ")}` };
  }
  return null;
}
async function sendFeishuPromptCard(deliverPayload2, ctx, params) {
  const parts = parseFeishuExternalId(params.externalId);
  if (!parts) {
    return { ok: false };
  }
  const session = ctx.findSessionByAppId(parts.appId);
  const bot = session ? ctx.findBot(session.botId) : null;
  if (!session || !bot?.feishu || bot.feishu.readOnlyMode) {
    return { ok: false };
  }
  const latest = session.latestMessageByConversation.get(params.externalId);
  const isPublicGroup = !(parts.isDmHome || latest?.isDirect === true);
  const built = buildPromptCard({ prompt: params.prompt, botId: bot.id, convKey: params.externalId, isPublicGroup });
  const replyTargetId = parts.isDmHome ? null : latest?.messageId ?? parts.topicKey;
  try {
    const sent = await deliverCardWithFallback(deliverPayload2, session, { chatId: parts.chatId, topicKey: parts.topicKey, replyTargetId, isDmHome: parts.isDmHome, card: built.card, fallbackText: built.fallbackText, uuid: buildFeishuIdempotencyKey(`prompt:${params.externalId}:${params.prompt.promptId}`) });
    if (sent.messageId && !sent.fellBack) {
      session.cards.register({ messageId: sent.messageId, botId: bot.id, convKey: params.externalId, kind: "prompt", promptId: params.prompt.promptId, now: ctx.now() });
    }
    return { ok: true, messageId: sent.messageId, fellBack: sent.fellBack };
  } catch {
    return { ok: false };
  }
}
function normalizeEmojiType(raw) {
  return raw.trim().replace(/^:/, "").replace(/:$/, "");
}
async function deliverPayload(session, params) {
  if (params.isDmHome || !params.replyTargetId) {
    return await session.api.sendMessage({ receiveIdType: "chat_id", receiveId: params.chatId, msgType: params.msgType, content: params.content, uuid: params.uuid });
  }
  try {
    return await session.api.replyMessage({ messageId: params.replyTargetId, msgType: params.msgType, content: params.content, replyInThread: true, uuid: params.uuid });
  } catch (error2) {
    const classified = classifyFeishuApiError(error2, session.knownSecrets);
    if (classified.kind === "gone" && params.replyTargetId !== params.topicKey) {
      return await session.api.replyMessage({ messageId: params.topicKey, msgType: params.msgType, content: params.content, replyInThread: true, uuid: buildFeishuIdempotencyKey(`${params.uuid}:root`) });
    }
    throw error2;
  }
}
async function sendAttachment(session, params) {
  const kind = classifyFeishuAttachment(params.file.name);
  if (kind.kind === "image") {
    const { imageKey } = await session.api.uploadImage(params.file.bytes, params.file.name);
    return await deliverPayload(session, { ...params, msgType: "image", content: JSON.stringify({ image_key: imageKey }) });
  }
  const { fileKey } = await session.api.uploadFile(params.file.bytes, params.file.name, kind.fileType);
  return await deliverPayload(session, { ...params, msgType: "file", content: JSON.stringify({ file_key: fileKey }) });
}
function sendFeishuPromptCard2(ctx, params) {
  return sendFeishuPromptCard(deliverPayload, ctx, params);
}
async function sendFeishuReply(ctx, input) {
  const parts = parseFeishuExternalId(input.conversation.externalId);
  if (!parts) {
    return { ok: false, error: `Invalid Feishu conversation id: ${input.conversation.externalId}`, status: 400, permanent: true };
  }
  const session = ctx.findSessionByAppId(parts.appId);
  const bot = session ? ctx.findBot(session.botId) : null;
  const config2 = bot?.feishu;
  if (!session || !bot || !config2) {
    return { ok: false, error: `Feishu channel for app ${parts.appId} is not active.`, status: null };
  }
  if (config2.readOnlyMode) {
    return { ok: false, error: "Feishu channel is in read-only mode; outbound messages are blocked.", status: 403, permanent: true };
  }
  const chatRule = config2.chats.find((rule) => rule.chatId === parts.chatId);
  const isBoundItemTopicsChat = Boolean(config2.itemTopics?.enabled && config2.itemTopics.chatId === parts.chatId);
  if (!parts.isDmHome && !chatRule && !isBoundItemTopicsChat && config2.otherChats === "none") {
    return { ok: false, error: `Feishu chat ${parts.chatId} is not in the bot's whitelist.`, status: 403, permanent: true };
  }
  if (input.proactive && !(chatRule?.allowProactiveWrites ?? config2.allowProactiveWrites)) {
    return { ok: false, error: "Proactive Feishu writes are disabled for this chat (allowProactiveWrites=false).", status: 403, permanent: true };
  }
  const rate = session.rateLimiter.tryConsume(ctx.now());
  if (!rate.ok) {
    return { ok: false, error: rate.reason, status: 429 };
  }
  const latest = session.latestMessageByConversation.get(input.conversation.externalId);
  const replyTargetId = parts.isDmHome ? null : latest?.messageId ?? parts.topicKey;
  const resolvedCard = await resolveOutboundCard(session, bot.id, input.conversation.externalId, input);
  if (resolvedCard && !resolvedCard.ok) {
    return { ok: false, error: resolvedCard.error, status: 400, permanent: true };
  }
  try {
    let lastMessageId;
    const notices = [];
    if (resolvedCard?.ok) {
      const sent = await deliverCardWithFallback(deliverPayload, session, { chatId: parts.chatId, topicKey: parts.topicKey, replyTargetId, isDmHome: parts.isDmHome, card: resolvedCard.card, fallbackText: resolvedCard.fallbackText, ...input.mentionIds ? { mentionIds: input.mentionIds } : {}, uuid: buildFeishuIdempotencyKey(`reply:${input.replyId}:card`) });
      lastMessageId = sent.messageId || lastMessageId;
      if (sent.fellBack) {
        notices.push("Feishu rejected the interactive card; delivered as Markdown post fallback.");
      } else if (sent.messageId) {
        session.cards.register({ messageId: sent.messageId, botId: bot.id, convKey: input.conversation.externalId, kind: resolvedCard.kind, now: ctx.now() });
      }
    } else if (input.text.trim()) {
      const sent = await deliverPayload(session, { chatId: parts.chatId, topicKey: parts.topicKey, replyTargetId, isDmHome: parts.isDmHome, msgType: "post", content: markdownToFeishuPost(input.text, input.mentionIds ?? []), uuid: buildFeishuIdempotencyKey(`reply:${input.replyId}:text`) });
      lastMessageId = sent.messageId || lastMessageId;
    }
    if (input.files && input.files.length > 0) {
      for (let index = 0; index < input.files.length; index += 1) {
        const file = input.files[index];
        const sent = await sendAttachment(session, { chatId: parts.chatId, topicKey: parts.topicKey, replyTargetId, isDmHome: parts.isDmHome, file, uuid: buildFeishuIdempotencyKey(`reply:${input.replyId}:file:${index}:${file.name}`) });
        lastMessageId = sent.messageId || lastMessageId;
      }
    }
    session.activeTopics.set(input.conversation.externalId, ctx.now());
    return { ok: true, status: "posted", ...lastMessageId ? { messageId: lastMessageId } : {}, ...notices.length > 0 ? { notices } : {} };
  } catch (error2) {
    const classified = classifyFeishuApiError(error2, session.knownSecrets);
    if (classified.kind === "gone") {
      return { ok: true, status: "gone" };
    }
    return { ok: false, error: classified.message, status: classified.permanent ? 403 : 503, permanent: classified.permanent };
  }
}
async function reactFeishuMessage(ctx, input) {
  const parsed = parseFeishuRef2(input.ref);
  const messageId = parsed?.messageId ?? (parsed?.rootId !== "dm" ? parsed?.rootId : void 0);
  if (!parsed || !messageId) {
    return { ok: false, error: `Invalid Feishu message ref: ${input.ref}` };
  }
  const session = ctx.findSessionByBotId(input.botId) ?? ctx.findSessionByAppId(parsed.appId);
  const bot = session ? ctx.findBot(session.botId) : null;
  if (!session || !bot?.feishu) {
    return { ok: false, error: `Feishu channel for app ${parsed.appId} is not active.` };
  }
  if (bot.feishu.readOnlyMode) {
    return { ok: false, error: "Feishu channel is in read-only mode." };
  }
  const emojiType = normalizeEmojiType(input.emoji);
  if (!emojiType) {
    return { ok: false, error: "Emoji type cannot be empty." };
  }
  try {
    if (input.remove) {
      const list = await session.api.listReactions(messageId, emojiType);
      const own2 = list.find((item) => item.operatorType === "app" && item.operatorId === session.appId);
      if (own2?.reactionId) {
        await session.api.deleteReaction(messageId, own2.reactionId);
      }
    } else {
      await session.api.addReaction(messageId, emojiType);
    }
    return { ok: true };
  } catch (error2) {
    return { ok: false, error: classifyFeishuApiError(error2, session.knownSecrets).message };
  }
}
async function feishuLocalProactiveReact(ctx, input) {
  const resolved = resolveFeishuSessionForBot(ctx, input.botId);
  if ("refusal" in resolved) {
    return { ok: false, refusal: resolved.refusal, message: resolved.message };
  }
  const { bot } = resolved;
  const parsed = resolvePlaceRef(input.ref);
  const chatId = parsed?.kind === "canonical" ? parsed.chatId : void 0;
  const gate = checkFeishuProactiveWriteGate(bot, chatId ? { chatId } : {});
  if (!gate.ok) {
    return { ok: false, refusal: gate.refusal, message: gate.message };
  }
  if (!input.ref || !input.args.emoji) {
    return { ok: false, refusal: "invalid_request", message: "Missing message ref or emoji." };
  }
  const normalizedRef = parsed?.kind === "message" ? formatFeishuRef({ appId: bot.feishu.appId, chatId: "unknown", messageId: parsed.messageId }) : parsed?.kind === "canonical" ? formatFeishuRef({ appId: parsed.appId, chatId: parsed.chatId, ...parsed.rootId ? { rootId: parsed.rootId } : {}, ...parsed.messageId ? { messageId: parsed.messageId } : {} }) : input.ref;
  const reacted = await reactFeishuMessage(ctx, { botId: input.botId, ref: normalizedRef, emoji: input.args.emoji, ...input.args.remove ? { remove: true } : {} });
  return reacted.ok ? { ok: true, result: { reacted: true } } : { ok: false, refusal: "feishu_error", message: reacted.error };
}
async function feishuLocalCardUpdate(ctx, input) {
  const resolved = resolveFeishuSessionForBot(ctx, input.botId);
  if ("refusal" in resolved) {
    return { ok: false, refusal: resolved.refusal, message: resolved.message };
  }
  const { bot, session } = resolved;
  const parsed = resolvePlaceRef(input.ref);
  const chatId = parsed?.kind === "canonical" ? parsed.chatId : void 0;
  const messageId = parsed?.kind === "canonical" ? parsed.messageId ?? parsed.rootId : parsed?.kind === "message" ? parsed.messageId : void 0;
  const gate = checkFeishuProactiveWriteGate(bot, chatId ? { chatId } : {});
  if (!gate.ok) {
    return { ok: false, refusal: gate.refusal, message: gate.message };
  }
  const cardArg = await resolveFeishuCardArg(session, input);
  if (!cardArg) {
    return { ok: false, refusal: "invalid_request", message: "Missing --card-file payload." };
  }
  if (!cardArg.ok) {
    return { ok: false, refusal: "invalid_card", message: cardArg.message };
  }
  try {
    if (input.args.callbackToken) {
      const result = await session.cards.applyDelayedUpdate(session.api, input.args.callbackToken, cardArg.card, ctx.now());
      if (!result.updated) {
        return { ok: false, refusal: "token_update_failed", message: `Delayed card update did not run (${result.reason}).` };
      }
      return { ok: true, result: { updated: true, mode: "delayed_token", updatesUsed: result.updatesUsed } };
    }
    if (!messageId) {
      return { ok: false, refusal: "invalid_request", message: "Missing Feishu message id (`om_xxx`)." };
    }
    await session.api.patchCard(messageId, cardArg.card);
    return { ok: true, result: { updated: true, mode: "patch", messageId } };
  } catch (error2) {
    return { ok: false, refusal: "feishu_error", message: classifyFeishuApiError(error2, session.knownSecrets).message };
  }
}
async function feishuLocalPin(ctx, input) {
  const resolved = resolveFeishuSessionForBot(ctx, input.botId);
  if ("refusal" in resolved) {
    return { ok: false, refusal: resolved.refusal, message: resolved.message };
  }
  const { bot, session } = resolved;
  const parsed = resolvePlaceRef(input.ref);
  const chatId = parsed?.kind === "canonical" ? parsed.chatId : void 0;
  const messageId = parsed?.kind === "canonical" ? parsed.messageId ?? parsed.rootId : parsed?.kind === "message" ? parsed.messageId : void 0;
  const gate = checkFeishuProactiveWriteGate(bot, chatId ? { chatId } : {});
  if (!gate.ok) {
    return { ok: false, refusal: gate.refusal, message: gate.message };
  }
  if (!messageId) {
    return { ok: false, refusal: "invalid_request", message: "Missing Feishu message id (`om_xxx`)." };
  }
  try {
    if (input.args.remove) {
      await session.api.unpinMessage(messageId);
      return { ok: true, result: { pinned: false, messageId } };
    }
    await session.api.pinMessage(messageId);
    return { ok: true, result: { pinned: true, messageId } };
  } catch (error2) {
    return { ok: false, refusal: "feishu_error", message: classifyFeishuApiError(error2, session.knownSecrets).message };
  }
}
async function feishuLocalDelete(ctx, input) {
  const resolved = resolveFeishuSessionForBot(ctx, input.botId);
  if ("refusal" in resolved) {
    return { ok: false, refusal: resolved.refusal, message: resolved.message };
  }
  const { bot, session } = resolved;
  const config2 = bot.feishu;
  const parsed = resolvePlaceRef(input.ref);
  const chatId = parsed?.kind === "canonical" ? parsed.chatId : void 0;
  const messageId = parsed?.kind === "canonical" ? parsed.messageId ?? parsed.rootId : parsed?.kind === "message" ? parsed.messageId : void 0;
  const gate = checkFeishuProactiveWriteGate(bot, chatId ? { chatId } : {});
  if (!gate.ok) {
    return { ok: false, refusal: gate.refusal, message: gate.message };
  }
  if (!messageId) {
    return { ok: false, refusal: "invalid_request", message: "Missing Feishu message id (`om_xxx`)." };
  }
  try {
    const existing = await session.api.getMessage(messageId);
    const ownIds = new Set([session.appId, session.botOpenId, config2.botOpenId].filter((id) => typeof id === "string" && id.length > 0));
    if (!existing.senderId || !ownIds.has(existing.senderId)) {
      return { ok: false, refusal: "not_own_message", message: "Refused: `orca feishu delete` can only recall messages sent by this bot." };
    }
    await session.api.deleteMessage(messageId);
    return { ok: true, result: { deleted: true, messageId } };
  } catch (error2) {
    return { ok: false, refusal: "feishu_error", message: classifyFeishuApiError(error2, session.knownSecrets).message };
  }
}
var MAX_DOWNLOAD_BYTES = 10 * 1024 * 1024;
async function feishuLocalRead(ctx, input) {
  const resolved = resolveFeishuSessionForBot(ctx, input.botId);
  if ("refusal" in resolved) {
    return { ok: false, refusal: resolved.refusal, message: resolved.message };
  }
  const { bot, session } = resolved;
  const config2 = bot.feishu;
  const parsed = resolvePlaceRef(input.ref);
  if (!parsed) {
    return { ok: false, refusal: "invalid_request", message: "Missing Feishu place or message ref." };
  }
  if (input.args.download) {
    const messageId = parsed.kind === "canonical" ? parsed.messageId ?? parsed.rootId : parsed.kind === "message" ? parsed.messageId : parsed.kind === "applink" ? parsed.messageId : void 0;
    if (!messageId) {
      return { ok: false, refusal: "invalid_request", message: "Downloading a resource requires a Feishu message ref (`om_xxx` or `feishu:<appId>:<chatId>:<root>:<msg>`)." };
    }
    const resourceType = input.args.resourceType ?? "file";
    try {
      const downloaded = await session.api.downloadMessageResource({ messageId, fileKey: input.args.download, type: resourceType, ...input.signal ? { signal: input.signal } : {} });
      if (downloaded.buffer.byteLength > MAX_DOWNLOAD_BYTES) {
        return { ok: false, refusal: "file_too_large", message: `Downloaded resource exceeds ${MAX_DOWNLOAD_BYTES} bytes.` };
      }
      return { ok: true, result: { download: { name: downloaded.fileName ?? input.args.download, ...downloaded.mimeType ? { mimeType: downloaded.mimeType } : {}, size: downloaded.buffer.byteLength, data: downloaded.buffer.toString("base64") } } };
    } catch (error2) {
      return { ok: false, refusal: "feishu_error", message: classifyFeishuApiError(error2, session.knownSecrets).message };
    }
  }
  const chatId = parsed.kind === "canonical" || parsed.kind === "chat" ? parsed.chatId : parsed.kind === "applink" ? parsed.chatId : void 0;
  const threadId = parsed.kind === "canonical" ? parsed.rootId && parsed.rootId !== "dm" && parsed.rootId.startsWith("omt_") ? parsed.rootId : void 0 : parsed.kind === "applink" ? parsed.threadId : void 0;
  if (!chatId && !threadId) {
    return { ok: false, refusal: "invalid_request", message: "Provide a Feishu chat/thread ref, AppLink URL, or `oc_xxx` to read messages." };
  }
  try {
    const listed = await session.api.listMessages({ containerId: threadId ?? chatId, containerIdType: threadId ? "thread" : "chat", pageSize: input.args.limit ?? 20, ...input.args.before ? { pageToken: input.args.before } : {} });
    const senders = feishuSenderNameLookup(bot, session);
    const messages = [];
    for (const item of listed.items.toReversed()) {
      const expanded = isFeishuMergeForwardMessage({ messageType: item.msgType, text: "", rawContent: item.content }) ? await expandFeishuMergeForwardMessage({ source: session.api, messageId: item.messageId, resolveSenderName: senders }) : null;
      const parsedContent = parseFeishuMessageContent(item.msgType, item.content);
      const authorName = item.senderId ? item.senderName ?? senders(item.senderId) : item.senderName;
      messages.push({ ref: formatFeishuRef({ appId: config2.appId, chatId: item.chatId ?? chatId ?? "unknown", rootId: item.rootId ?? item.messageId, messageId: item.messageId }), messageId: item.messageId, ...item.rootId ? { rootId: item.rootId } : {}, ...item.senderId ? { author: item.senderId } : {}, ...authorName ? { authorName } : {}, ...item.senderType ? { senderType: item.senderType } : {}, msgType: item.msgType, text: expanded ?? parsedContent.text, ...parsedContent.imageKeys.length > 0 ? { imageKeys: parsedContent.imageKeys } : {}, ...parsedContent.fileKeys.length > 0 ? { fileKeys: parsedContent.fileKeys } : {}, ...item.createTime ? { createTime: item.createTime } : {} });
    }
    return { ok: true, result: { place: { ref: formatFeishuRef({ appId: config2.appId, chatId: chatId ?? threadId ?? "unknown", ...threadId ? { rootId: threadId } : {} }), label: chatId && config2.chats.find((c) => c.chatId === chatId)?.name || chatId || threadId }, messages, ...listed.hasMore && listed.pageToken ? { nextBefore: listed.pageToken } : {} } };
  } catch (error2) {
    return { ok: false, refusal: "feishu_error", message: classifyFeishuApiError(error2, session.knownSecrets).message };
  }
}
async function actFeishuLocal(ctx, input) {
  switch (input.verb) {
    case "capabilities":
      return feishuLocalStatus(ctx, input.botId);
    case "find":
      return feishuLocalFind(ctx, input);
    case "check":
      return feishuLocalCheck(ctx, input);
    case "read":
      return feishuLocalRead(ctx, input);
    case "post":
      return feishuLocalPost(ctx, input);
    case "attach":
      return feishuLocalAttach(ctx, input);
    case "react":
      return feishuLocalProactiveReact(ctx, input);
    case "edit":
      return feishuLocalCardUpdate(ctx, input);
    case "pin":
      return feishuLocalPin(ctx, input);
    case "delete":
      return feishuLocalDelete(ctx, input);
    case "reply":
      return handleFeishuReplyAct(ctx, input);
    case "places": {
      const config2 = ctx.findBot(input.botId)?.feishu;
      if (!config2) {
        return { ok: true, result: { workspaces: [] } };
      }
      return { ok: true, result: { workspaces: [{ source: "feishu", ref: `feishu:${config2.appId}:workspace`, label: config2.botName || config2.appId, places: config2.chats.map((chat) => ({ ref: formatFeishuRef({ appId: config2.appId, chatId: chat.chatId }), label: chat.name || chat.chatId })) }] } };
    }
    case "canvas":
    case "list":
    case "scheduled":
    case "set":
      return { ok: false, refusal: "unsupported", message: `Feishu local channel does not support connector action "${input.verb}".` };
  }
}
async function handleFeishuReplyAct(ctx, input) {
  if (!input.conversation || input.conversation.source !== "feishu") {
    return { ok: false, refusal: "not_a_feishu_conversation", message: "No active Feishu conversation to reply to." };
  }
  if (input.args.upload && input.args.stage) {
    const postId = input.args.postId ?? buildFeishuIdempotencyKey(`stage:${ctx.now()}`);
    const slot = await ctx.uploadStaging.reserve(postId, input.args.upload);
    return slot.ok ? { ok: true, result: { upload: { url: slot.url } } } : { ok: false, refusal: "upload_too_large", message: slot.error };
  }
  let files;
  if (input.args.files && input.args.files.length > 0) {
    const staged = ctx.uploadStaging.take(input.args.files);
    if (!staged) {
      return { ok: false, refusal: "missing_staged_file", message: "One or more staged files were not uploaded or expired." };
    }
    files = staged.map((item) => ({ name: item.name, bytes: item.bytes }));
  }
  const sent = await sendFeishuReply(ctx, { conversation: input.conversation, replyId: input.args.postId ?? buildFeishuIdempotencyKey(`act:${ctx.now()}`), turnId: input.turnId ?? ctx.now(), text: input.args.text ?? "", ...input.turnFor ? { turnFor: input.turnFor } : {}, ...files ? { files } : {}, ...input.args.choices ? { choices: input.args.choices } : {}, ...input.args.card ? { card: input.args.card } : {}, ...input.args.feishuCard ? { feishuCard: input.args.feishuCard } : {} });
  if (!sent.ok) {
    return { ok: false, refusal: "feishu_error", message: sent.error };
  }
  return { ok: true, result: { status: sent.status, ...sent.messageId ? { messageId: sent.messageId } : {}, ...sent.notices ? { notices: sent.notices } : {} } };
}
async function downloadFeishuAskerImage(ctx, input, signal) {
  const parsed = parseFeishuRef2(input.ref);
  const messageId = parsed?.messageId;
  if (!parsed || !messageId) {
    return null;
  }
  const session = ctx.findSessionByBotId(input.botId) ?? ctx.findSessionByAppId(parsed.appId);
  if (!session) {
    return null;
  }
  try {
    const downloaded = await session.api.downloadMessageResource({ messageId, fileKey: input.fileId, type: "image", signal });
    return { bytes: downloaded.buffer, name: downloaded.fileName ?? input.fileId, ...downloaded.mimeType ? { mimeType: downloaded.mimeType } : {} };
  } catch {
    return null;
  }
}
async function handleFeishuOutboxSettled(session, store, conversation) {
  if (session) {
    await releaseFeishuPendingAcks(session, conversation.externalId);
  }
  const link = store ? findLink(store, conversation)?.link : null;
  if (link?.leaveLine !== void 0) {
    installedLeaveLines()?.turnEndsTaken([{ kind: "reply", conversation, turnId: link.leaveLine }]);
  }
}
function handleFeishuSeamEvent(deps, event) {
  if (event.kind === "prompt" && event.conversation.source === "feishu") {
    const parsed2 = parseFeishuExternalId(event.conversation.externalId);
    const session2 = parsed2 ? deps.findSessionByAppId(parsed2.appId) : null;
    if (!session2) {
      return;
    }
    if (event.answered) {
      const label = event.answeredWith ?? "已在 Orca 处理";
      const msgId = session2.cards.markPromptResolved(event.prompt.promptId, label, "orca", deps.now());
      if (msgId) {
        void session2.api.patchCard(msgId, buildResolvedStatusCard({ title: "已处理", detail: `已在 Orca 中回复：${label}`, tone: "grey" })).catch(() => void 0);
      }
      return;
    }
    void sendFeishuPromptCard2(deps.outbound, { externalId: event.conversation.externalId, prompt: event.prompt });
    return;
  }
  if (event.kind !== "turn-ended" || event.conversation.source !== "feishu") {
    return;
  }
  const parsed = parseFeishuExternalId(event.conversation.externalId);
  const session = parsed ? deps.findSessionByAppId(parsed.appId) : null;
  if (session) {
    void releaseFeishuPendingAcks(session, event.conversation.externalId);
  }
  installedLeaveLines()?.turnEndsTaken([{ kind: "turn-ended", conversation: event.conversation, turnId: event.turnId }]);
}
function watchFeishuSeam(input) {
  if (!input.seam) {
    return null;
  }
  try {
    return input.seam.watch(input.host, input.onEvent);
  } catch {
    return null;
  }
}
var NO_ANSWER = "I finished without writing a reply. Ask again if you still need one.";
var TOOLS_RAN_NOTE = "I may have already taken some actions, so check before asking again.";
function outcomeSentence(outcome, hostName, toolsRan) {
  switch (outcome) {
    case "no_answer":
      return toolsRan ? `${NO_ANSWER} ${TOOLS_RAN_NOTE}` : NO_ANSWER;
    case "answered":
    case "quiet":
      return `Done on ${hostName}, without a written answer.`;
    case "interrupted":
    case "failed":
      return `The agent on ${hostName} stopped before it answered. Send again to retry.`;
    case "cancelled":
    case "withdrawn":
    case "stop_covered":
      return `Stopped on ${hostName}.`;
    case "cleared":
      return "The chat was cleared in Orca before this was answered. Ask again.";
    case "not_found":
      return `Orca on ${hostName} no longer has this request. Ask again.`;
    case "unattributed":
      return `Done on ${hostName}, answered together with the earlier messages.`;
  }
}
var PAGE_ROWS = 200;
var DEFAULT_RETRY_MS = 15e3;
var DM_EGRESS_LEGACY_MODE_ENV = "ORCA_DM_EGRESS_LEGACY_MODE";
function resolveDmEgressLegacyMode(env = process.env) {
  return env[DM_EGRESS_LEGACY_MODE_ENV]?.trim().toLowerCase() === "enforce" ? "enforce" : "warn";
}
var FeishuReplyOutbox = class {
  deps;
  running = null;
  again = false;
  stopped = false;
  retryTimer = null;
  constructor(deps) {
    this.deps = deps;
  }
  drain() {
    if (this.stopped) {
      return Promise.resolve();
    }
    if (this.running) {
      this.again = true;
      return this.running;
    }
    this.running = (async () => {
      do {
        this.again = false;
        await this.drainOnce();
      } while (this.again && !this.stopped);
    })().finally(() => {
      this.running = null;
    });
    return this.running;
  }
  stop() {
    this.stopped = true;
    if (this.retryTimer) {
      clearTimeout(this.retryTimer);
      this.retryTimer = null;
    }
  }
  async drainOnce() {
    const journal = this.deps.journal();
    if (!journal || this.stopped) {
      return;
    }
    let after = null;
    let needsRetry = false;
    for (; ; ) {
      let page;
      try {
        page = await journal.readOwed(this.deps.account, after, PAGE_ROWS);
      } catch (error2) {
        console.warn("[feishu] could not read reply outbox", error2);
        this.scheduleRetry();
        return;
      }
      if (this.stopped) {
        return;
      }
      after = page.at(-1)?.deliveryId ?? after;
      const filled = page.filter((row) => row.account === this.deps.account && row.conversation.source === "feishu" && row.fill !== void 0);
      const groups = groupFilledRows(filled);
      for (const group of groups) {
        if (this.stopped) {
          return;
        }
        const ok = await this.deliverGroup(journal, group);
        if (!ok) {
          needsRetry = true;
        }
      }
      if (page.length < PAGE_ROWS) {
        break;
      }
    }
    if (needsRetry && !this.stopped) {
      this.scheduleRetry();
    }
  }
  async deliverGroup(journal, group) {
    const first = group[0];
    if (!first) {
      return true;
    }
    const { outcome, prose, answerDeliveryId, filledAt, turnStartedAt, toolsRan } = first.fill;
    const conversation = { source: "feishu", externalId: first.conversation.externalId };
    const keys = group.map((row) => ({ account: this.deps.account, deliveryId: row.deliveryId }));
    if (outcome === "quiet" || outcome === "unattributed" || outcome === "stop_covered") {
      await journal.sent(keys);
      await this.deps.onSettled?.(conversation);
      return true;
    }
    if (parseFeishuExternalId(conversation.externalId)?.isDmHome === true && this.deps.dmOwnerSessionId && first.routeKind !== "explicit_target" && first.routeKind !== "thread") {
      const ownerSessionId = this.deps.dmOwnerSessionId(conversation);
      if (ownerSessionId && first.sessionId !== ownerSessionId) {
        if (first.routeKind === "default_dm") {
          console.warn(`[feishu][egress-guard] suppressed non-owner default_dm reply for ${conversation.externalId} (session=${first.sessionId}, owner=${ownerSessionId}, delivery=${answerDeliveryId})`);
          this.deps.onOwnerGuardEvent?.({ kind: "suppressed", externalId: conversation.externalId, sessionId: first.sessionId, ownerSessionId, deliveryId: answerDeliveryId, routeKind: first.routeKind });
          await journal.sent(keys);
          await this.deps.onSettled?.(conversation);
          return true;
        }
        const legacyMode = this.deps.legacyOwnerGuardMode ?? resolveDmEgressLegacyMode();
        if (legacyMode === "enforce") {
          console.warn(`[feishu][egress-guard][legacy-enforced] suppressed non-owner legacy DM reply for ${conversation.externalId} (session=${first.sessionId}, owner=${ownerSessionId}, delivery=${answerDeliveryId})`);
          this.deps.onOwnerGuardEvent?.({ kind: "legacy_enforced", externalId: conversation.externalId, sessionId: first.sessionId, ownerSessionId, deliveryId: answerDeliveryId });
          await journal.sent(keys);
          await this.deps.onSettled?.(conversation);
          return true;
        }
        console.warn(`[feishu][egress-guard][legacy-warn] delivering non-owner legacy DM reply without route_kind for ${conversation.externalId} (session=${first.sessionId}, owner=${ownerSessionId}, delivery=${answerDeliveryId})`);
        this.deps.onOwnerGuardEvent?.({ kind: "legacy_warn", externalId: conversation.externalId, sessionId: first.sessionId, ownerSessionId, deliveryId: answerDeliveryId });
      }
    }
    const text = outcome === "answered" && prose ? prose : outcomeSentence(outcome, this.deps.hostName(), toolsRan);
    const result = await this.deps.sendReply({ conversation, replyId: buildFeishuIdempotencyKey(`outbox:${this.deps.account}:${answerDeliveryId}`), turnId: turnStartedAt ?? filledAt, text, answerDeliveryId });
    if (result.ok) {
      await journal.sent(keys);
      await this.deps.onSettled?.(conversation);
      return true;
    }
    if (result.permanent) {
      console.warn(`[feishu] dropping reply for ${conversation.externalId} after permanent error: ${result.error}`);
      await journal.sent(keys);
      await this.deps.onSettled?.(conversation);
      return true;
    }
    return false;
  }
  scheduleRetry() {
    if (this.stopped) {
      return;
    }
    if (this.retryTimer) {
      clearTimeout(this.retryTimer);
    }
    this.retryTimer = setTimeout(() => {
      this.retryTimer = null;
      void this.drain();
    }, this.deps.retryMs ?? DEFAULT_RETRY_MS);
    this.retryTimer.unref?.();
  }
};
function groupFilledRows(rows) {
  const groups = /* @__PURE__ */ new Map();
  for (const row of rows) {
    const key = JSON.stringify([row.conversation.externalId, row.fill.answerDeliveryId, row.fill.outcome, row.fill.turnStartedAt, row.fill.toolsRan]);
    const existing = groups.get(key);
    if (existing) {
      existing.push(row);
    } else {
      groups.set(key, [row]);
    }
  }
  return [...groups.values()];
}
async function reconcileFeishuSessions(deps, enabledBots) {
  const wantedIds = new Set(enabledBots.map((bot) => bot.id));
  for (const [botId, session] of deps.sessions) {
    if (!wantedIds.has(botId)) {
      await teardownFeishuSession(deps.sessions, botId, session, deps.onStatusChanged);
    }
  }
  for (const bot of enabledBots) {
    if (bot.feishu) {
      await ensureFeishuBotSession(deps, bot, bot.feishu);
    }
  }
}
async function teardownFeishuSession(sessions, botId, session, onStatusChanged) {
  sessions.delete(botId);
  session.outbox.stop();
  session.receipts.stop();
  session.wsConnected = false;
  session.state = "disconnected";
  if (session.ws) {
    await session.ws.close().catch(() => void 0);
    session.ws = null;
  }
  onStatusChanged?.();
}
async function ensureFeishuBotSession(deps, bot, config2) {
  const existing = deps.sessions.get(bot.id);
  const configKey = `${config2.appId}:${config2.brand}`;
  let appSecret = null;
  try {
    appSecret = await readFeishuSecret(config2.appId, deps.credentialOptions);
  } catch (error2) {
    if (existing) {
      existing.state = "degraded";
      existing.lastError = redactFeishuSecrets(error2 instanceof Error ? error2.message : String(error2));
      deps.onStatusChanged?.();
    }
    return;
  }
  if (!appSecret) {
    if (existing) {
      await teardownFeishuSession(deps.sessions, bot.id, existing, deps.onStatusChanged);
    }
    return;
  }
  const secretFingerprint = buildFeishuIdempotencyKey(`${config2.appId}:${appSecret}`);
  if (existing && existing.configKey === configKey && existing.secretFingerprint === secretFingerprint) {
    return;
  }
  if (existing) {
    await teardownFeishuSession(deps.sessions, bot.id, existing, deps.onStatusChanged);
  }
  const factory = deps.createTransports ?? defaultFeishuTransports;
  const { api, ws } = factory({ appId: config2.appId, appSecret, brand: config2.brand });
  const outbox = new FeishuReplyOutbox({ account: feishuOutboxAccount(config2.appId), journal: () => deps.replyJournal(), sendReply: deps.sendReply, hostName: deps.hostName, onSettled: (conversation) => deps.onOutboxSettled(bot.id, conversation), ...deps.dmOwnerSessionId ? { dmOwnerSessionId: (conversation) => deps.dmOwnerSessionId(bot.id, conversation) } : {}, ...deps.outboxRetryMs !== void 0 ? { retryMs: deps.outboxRetryMs } : {} });
  const receipts = new FeishuReceiptManager({ appId: config2.appId, api, knownSecrets: [appSecret], ...deps.credentialOptions?.baseDir ? { baseDir: deps.credentialOptions.baseDir } : {} });
  const session = { botId: bot.id, appId: config2.appId, brand: config2.brand, configKey, secretFingerprint, api, ws: null, outbox, receipts, cards: new FeishuCardRegistry(), rateLimiter: new FeishuRateLimiter(), dedup: new FeishuDedupCache(), state: "connecting", wsConnected: false, ...config2.botOpenId ? { botOpenId: config2.botOpenId } : {}, ...config2.botName ? { botName: config2.botName } : {}, activeTopics: /* @__PURE__ */ new Map(), latestMessageByConversation: /* @__PURE__ */ new Map(), pendingAcks: /* @__PURE__ */ new Map(), recentSenders: /* @__PURE__ */ new Map(), knownSecrets: [appSecret] };
  deps.sessions.set(bot.id, session);
  session.receipts.startSweepLoop();
  deps.onEnsureSeamWatch();
  try {
    const info = await api.getBotInfo();
    session.botOpenId = info.botOpenId;
    const discoveredName = info.appName || session.botName;
    if (discoveredName !== void 0) {
      session.botName = discoveredName;
    }
    if (info.botOpenId !== config2.botOpenId || info.appName && info.appName !== config2.botName) {
      deps.onBotIdentityDiscovered?.(bot.id, { botOpenId: info.botOpenId, botName: discoveredName ?? info.appName ?? "" });
    }
  } catch (error2) {
    session.lastError = redactFeishuSecrets(error2 instanceof Error ? error2.message : String(error2), session.knownSecrets);
  }
  if (deps.wsDisabled()) {
    session.state = "ready";
    deps.onStatusChanged?.();
    void session.outbox.drain();
    return;
  }
  session.ws = ws;
  try {
    await ws.connect(async (kind, payload) => {
      if (kind === "im.message.receive_v1") {
        await deps.onInboundMessage(bot.id, payload);
        return;
      }
      if (kind === "card.action.trigger" && deps.onCardAction) {
        return await deps.onCardAction(bot.id, payload);
      }
      return void 0;
    });
    session.state = "connected";
    session.wsConnected = true;
    delete session.lastError;
  } catch (error2) {
    session.state = "degraded";
    session.wsConnected = false;
    session.lastError = redactFeishuSecrets(error2 instanceof Error ? error2.message : String(error2), session.knownSecrets);
  }
  deps.onStatusChanged?.();
  void session.outbox.drain();
}
var FeishuChannelRuntime = class {
  deps;
  source = "feishu";
  sessions = /* @__PURE__ */ new Map();
  uploadStaging = new FeishuUploadStaging();
  unwatchSeam = null;
  reconcileQueue = Promise.resolve();
  stopped = false;
  outbound;
  itemTopicBridge;
  constructor(deps) {
    this.deps = deps;
    this.outbound = { now: () => this.now(), findBot: (botId) => this.findBot(botId), findSessionByBotId: (botId) => this.sessions.get(botId) ?? null, findSessionByAppId: (appId) => this.findSessionByAppId(appId), uploadStaging: this.uploadStaging };
    this.itemTopicBridge = buildFeishuItemTopicBridge(deps, (botId) => this.sessions.get(botId) ?? null, () => this.now());
  }
  now() {
    return this.deps.now ? this.deps.now() : Date.now();
  }
  wsDisabled() {
    return process.env.ORCA_FEISHU_DISABLE_WS === "1" || Boolean(process.env.VITEST) && !this.deps.createTransports;
  }
  reconcile() {
    this.reconcileQueue = this.reconcileQueue.catch(() => void 0).then(() => this.reconcileNow());
    return this.reconcileQueue;
  }
  async reconcileNow() {
    if (this.stopped) {
      return;
    }
    const enabledBots = this.deps.botsEnabled() ? this.deps.bots().filter((bot) => !bot.paused && bot.feishu?.enabled) : [];
    await reconcileFeishuSessions({ sessions: this.sessions, wsDisabled: () => this.wsDisabled(), replyJournal: this.deps.replyJournal, hostName: this.deps.hostName, ...this.deps.outboxRetryMs !== void 0 ? { outboxRetryMs: this.deps.outboxRetryMs } : {}, ...this.deps.credentialOptions ? { credentialOptions: this.deps.credentialOptions } : {}, ...this.deps.createTransports ? { createTransports: this.deps.createTransports } : {}, sendReply: (input) => this.sendReply(input), onOutboxSettled: (botId, conv) => this.handleOutboxSettled(botId, conv), onInboundMessage: (botId, payload) => this.handleInbound(botId, payload), onCardAction: (botId, payload) => this.handleCardAction(botId, payload), onEnsureSeamWatch: () => this.ensureSeamWatch(), ...this.deps.onStatusChanged ? { onStatusChanged: this.deps.onStatusChanged } : {}, ...this.deps.onBotIdentityDiscovered ? { onBotIdentityDiscovered: this.deps.onBotIdentityDiscovered } : {}, dmOwnerSessionId: (botId, conversation) => this.resolveDmOwnerSessionId(botId, conversation) }, enabledBots);
    if (this.sessions.size > 0) {
      this.ensureSeamWatch();
      sweepFeishuRootCards({ bridge: this.itemTopicBridge, bots: enabledBots, hasSession: (botId) => this.sessions.has(botId) });
    } else {
      this.releaseSeamWatch();
    }
  }
  async handleInbound(botId, payload) {
    const session = this.sessions.get(botId);
    const bot = this.findBot(botId);
    if (!session || !bot) {
      return;
    }
    await ingestFeishuInboundMessage({ now: () => this.now(), store: this.deps.store, seam: this.deps.seam, conversationHost: this.deps.conversationHost, onUnmuted: (key) => this.onThreadMuteChanged(key, false), ...this.deps.itemTopics ? { lanes: this.deps.itemTopics.lanes } : {}, ...this.deps.itemTopics && this.itemTopicBridge ? { itemTopics: { ...this.deps.itemTopics, recordUnboundTopic: (entry) => this.itemTopicBridge.recordUnboundTopic(entry) } } : {} }, session, bot, payload);
  }
  async handleCardAction(botId, payload) {
    const session = this.sessions.get(botId);
    const bot = this.findBot(botId);
    if (!session || !bot) {
      return { toast: { type: "warning", content: "机器人会话未就绪" } };
    }
    return handleFeishuCardCallback({ now: () => this.now(), seam: this.deps.seam, conversationHost: this.deps.conversationHost, ...buildFeishuItemAskCallbackDeps(this.deps.itemTopics, this.itemTopicBridge) }, session, bot, payload);
  }
  ensureSeamWatch() {
    if (this.unwatchSeam) {
      return;
    }
    this.unwatchSeam = watchFeishuSeam({ seam: this.deps.seam(), host: this.deps.conversationHost(), onEvent: (event) => this.handleSeamEvent(event) });
  }
  releaseSeamWatch() {
    this.unwatchSeam?.();
    this.unwatchSeam = null;
  }
  handleSeamEvent(event) {
    handleFeishuSeamEvent({ now: () => this.now(), findSessionByAppId: (appId) => this.findSessionByAppId(appId), outbound: this.outbound }, event);
  }
  handleOutboxSettled(botId, conversation) {
    return handleFeishuOutboxSettled(this.sessions.get(botId), this.deps.store(), conversation);
  }
  findBot(botId) {
    return this.deps.bots().find((bot) => bot.id === botId) ?? null;
  }
  resolveDmOwnerSessionId(botId, conversation) {
    const bot = this.findBot(botId);
    if (!bot) {
      return null;
    }
    const lanes = this.deps.itemTopics?.lanes(bot.id) ?? [];
    const store = this.deps.store();
    const fallbackSessionId = store ? findLink(store, conversation)?.link.sessionId ?? null : null;
    return feishuDmOwnerSessionId({ bot, lanes, defaultLaneId: bot.feishu?.defaultInboundLaneId, fallbackSessionId });
  }
  findSessionByAppId(appId) {
    return [...this.sessions.values()].find((session) => session.appId === appId) ?? null;
  }
  async status(botId) {
    const bot = botId ? this.findBot(botId) : this.deps.bots().find((entry) => entry.feishu) ?? null;
    return bot?.feishu ? toLocalFeishuStatus(await this.botStatus(bot), bot.feishu.appId) : null;
  }
  botStatus(bot) {
    return buildBotFeishuStatus(bot, this.sessions.get(bot.id), this.deps.credentialOptions?.baseDir);
  }
  testCredentials(input) {
    return probeFeishuCredentials({ ...input, ...this.deps.credentialOptions ? { credentialOptions: this.deps.credentialOptions } : {}, ...this.deps.createTransports ? { createTransports: this.deps.createTransports } : {} });
  }
  getApiTransport(botId) {
    return this.sessions.get(botId)?.api ?? null;
  }
  onItemsChanged(items) {
    this.itemTopicBridge?.onItemsChanged(items);
  }
  syncOpenItemsForBot(botId) {
    return this.itemTopicBridge ? this.itemTopicBridge.syncOpenItemsForBot(botId) : Promise.resolve({ ok: false, error: "Item topic bridge is not enabled on this host." });
  }
  sendReply(input) {
    return sendFeishuReply(this.outbound, input);
  }
  react(input) {
    return reactFeishuMessage(this.outbound, input);
  }
  act(input) {
    return actFeishuLocal(this.outbound, input);
  }
  downloadAskerImage(input, signal) {
    return downloadFeishuAskerImage(this.outbound, input, signal);
  }
  canLeaveThread(key) {
    return key.source === "feishu" && isFeishuThreadExternalId(key.externalId);
  }
  onThreadMuteChanged(key, muted) {
    const parsed = parseFeishuExternalId(key.externalId);
    const session = parsed ? this.findSessionByAppId(parsed.appId) : null;
    if (!session) {
      return;
    }
    if (muted) {
      session.activeTopics.delete(key.externalId);
    } else {
      session.activeTopics.set(key.externalId, this.now());
    }
  }
  async drainReplies() {
    await Promise.all([...this.sessions.values()].map((session) => session.outbox.drain()));
  }
  async stop() {
    this.stopped = true;
    this.releaseSeamWatch();
    await Promise.all([...this.sessions.entries()].map(([botId, session]) => teardownFeishuSession(this.sessions, botId, session, this.deps.onStatusChanged)));
    await this.uploadStaging.close();
  }
};
import { mkdirSync } from "node:fs";
import path2 from "node:path";
import { DatabaseSync } from "node:sqlite";
var DEFAULT_DEDUP_TTL_MS = 48 * 36e5;
var RECEIPT_EXPIRY_MS = 6 * 36e5;
var CARD_UPDATE_WINDOW_MS = 14 * 24 * 36e5;
var CALLBACK_TOKEN_TTL_MS = 30 * 6e4;
var CALLBACK_TOKEN_MAX_UPDATES = 2;
function itemTopicRecordOf(row) {
  return { itemUid: row.item_uid, botId: row.bot_id, appId: row.app_id, laneId: row.lane_id, chatId: row.chat_id, rootMessageId: row.root_message_id, threadId: row.thread_id, lastSyncedEventId: row.last_synced_event_id, lastQuestionEventId: row.last_question_event_id, lastQuestionCardMessageId: row.last_question_card_message_id, rootCardId: row.root_card_id, rootCardSequence: row.root_card_sequence, rootCardHash: row.root_card_hash, overviewMessageId: row.overview_message_id, createdAt: row.created_at, updatedAt: row.updated_at };
}
var FeishuStateStore = class _FeishuStateStore {
  dbPath;
  db;
  closed = false;
  constructor(dbPath) {
    this.dbPath = dbPath;
    if (dbPath !== ":memory:") {
      mkdirSync(path2.dirname(path2.resolve(dbPath)), { recursive: true });
    }
    this.db = new DatabaseSync(dbPath);
    this.db.exec("PRAGMA journal_mode = WAL;");
    this.db.exec("PRAGMA synchronous = NORMAL;");
    this.db.exec("PRAGMA foreign_keys = ON;");
    this.initSchema();
  }
  initSchema() {
    this.db.exec(`
      CREATE TABLE IF NOT EXISTS delivery_receipts (
        dedup_key TEXT PRIMARY KEY,
        kind TEXT NOT NULL,
        event_id TEXT,
        message_id TEXT,
        app_id TEXT NOT NULL,
        created_at INTEGER NOT NULL,
        expires_at INTEGER NOT NULL
      );
      CREATE INDEX IF NOT EXISTS idx_delivery_receipts_expires ON delivery_receipts(expires_at);

      CREATE TABLE IF NOT EXISTS active_topics (
        topic_key TEXT PRIMARY KEY,
        app_id TEXT NOT NULL,
        chat_id TEXT NOT NULL,
        root_id TEXT NOT NULL,
        last_triggered_at INTEGER NOT NULL,
        muted INTEGER NOT NULL DEFAULT 0
      );

      CREATE TABLE IF NOT EXISTS receipts (
        message_id TEXT PRIMARY KEY,
        app_id TEXT NOT NULL,
        chat_id TEXT NOT NULL,
        emoji_type TEXT NOT NULL,
        reaction_id TEXT,
        created_at INTEGER NOT NULL,
        expires_at INTEGER NOT NULL,
        external_id TEXT,
        item_uid TEXT
      );
      CREATE INDEX IF NOT EXISTS idx_receipts_expires ON receipts(expires_at);

      CREATE TABLE IF NOT EXISTS card_refs (
        message_id TEXT PRIMARY KEY,
        app_id TEXT NOT NULL,
        chat_id TEXT NOT NULL,
        conv_key TEXT,
        kind TEXT NOT NULL,
        status TEXT NOT NULL DEFAULT 'pending',
        created_at INTEGER NOT NULL,
        update_window_expires_at INTEGER NOT NULL,
        callback_token TEXT,
        callback_token_expires_at INTEGER,
        callback_updates_used INTEGER NOT NULL DEFAULT 0,
        last_choice TEXT
      );

      CREATE TABLE IF NOT EXISTS backfill_cursors (
        cursor_key TEXT PRIMARY KEY,
        app_id TEXT NOT NULL,
        chat_id TEXT NOT NULL,
        last_message_time_ms INTEGER NOT NULL,
        last_message_id TEXT,
        updated_at INTEGER NOT NULL
      );

      CREATE TABLE IF NOT EXISTS sent_messages (
        message_id TEXT PRIMARY KEY,
        app_id TEXT NOT NULL,
        chat_id TEXT NOT NULL,
        idempotency_key TEXT NOT NULL,
        created_at INTEGER NOT NULL
      );

      CREATE TABLE IF NOT EXISTS item_topics (
        item_uid TEXT PRIMARY KEY,
        bot_id TEXT NOT NULL,
        app_id TEXT NOT NULL,
        lane_id TEXT,
        chat_id TEXT NOT NULL,
        root_message_id TEXT NOT NULL,
        thread_id TEXT,
        last_synced_event_id INTEGER NOT NULL DEFAULT 0,
        last_question_event_id INTEGER,
        last_question_card_message_id TEXT,
        root_card_id TEXT,
        root_card_sequence INTEGER,
        root_card_hash TEXT,
        overview_message_id TEXT,
        created_at INTEGER NOT NULL,
        updated_at INTEGER NOT NULL
      );
      CREATE UNIQUE INDEX IF NOT EXISTS idx_item_topics_root
        ON item_topics(app_id, chat_id, root_message_id);
      CREATE INDEX IF NOT EXISTS idx_item_topics_thread
        ON item_topics(app_id, chat_id, thread_id) WHERE thread_id IS NOT NULL;
      CREATE INDEX IF NOT EXISTS idx_item_topics_chat
        ON item_topics(app_id, chat_id, created_at);

      CREATE TABLE IF NOT EXISTS meta (
        key TEXT PRIMARY KEY,
        value TEXT NOT NULL,
        updated_at INTEGER NOT NULL
      );
    `);
    const receiptColumns = new Set(this.db.prepare("PRAGMA table_info(receipts);").all().map((column) => column.name));
    if (!receiptColumns.has("external_id")) {
      this.db.exec("ALTER TABLE receipts ADD COLUMN external_id TEXT;");
    }
    if (!receiptColumns.has("item_uid")) {
      this.db.exec("ALTER TABLE receipts ADD COLUMN item_uid TEXT;");
    }
    this.db.exec("CREATE INDEX IF NOT EXISTS idx_receipts_external ON receipts(app_id, external_id);CREATE INDEX IF NOT EXISTS idx_receipts_item ON receipts(app_id, item_uid) WHERE item_uid IS NOT NULL;");
  }
  getJournalMode() {
    const row = this.db.prepare("PRAGMA journal_mode;").get();
    return String(row?.journal_mode ?? "").toLowerCase();
  }
  recordDeliveryIfNew(input) {
    const now = input.nowMs ?? Date.now();
    const expiresAt = now + (input.ttlMs ?? DEFAULT_DEDUP_TTL_MS);
    const keys = [];
    if (input.eventId) {
      keys.push(`ev:${input.appId}:${input.kind}:${input.eventId}`);
    }
    if (input.messageId) {
      keys.push(`msg:${input.appId}:${input.kind}:${input.messageId}`);
    }
    if (keys.length === 0) {
      return true;
    }
    const selectStmt = this.db.prepare("SELECT dedup_key FROM delivery_receipts WHERE dedup_key = ? AND expires_at > ?");
    for (const key of keys) {
      const existing = selectStmt.get(key, now);
      if (existing) {
        return false;
      }
    }
    const upsertStmt = this.db.prepare(`
      INSERT OR REPLACE INTO delivery_receipts
        (dedup_key, kind, event_id, message_id, app_id, created_at, expires_at)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `);
    for (const key of keys) {
      upsertStmt.run(key, input.kind, input.eventId ?? null, input.messageId ?? null, input.appId, now, expiresAt);
    }
    return true;
  }
  pruneExpiredDeliveries(nowMs = Date.now()) {
    const result = this.db.prepare("DELETE FROM delivery_receipts WHERE expires_at <= ?").run(nowMs);
    return Number(result.changes);
  }
  static makeTopicKey(appId, chatId, rootId) {
    return `${appId}:${chatId}:${rootId}`;
  }
  touchActiveTopic(input) {
    const now = input.nowMs ?? Date.now();
    const topicKey = _FeishuStateStore.makeTopicKey(input.appId, input.chatId, input.rootId);
    const existing = this.getActiveTopic(input.appId, input.chatId, input.rootId);
    const muted = input.muted ?? existing?.muted ?? false;
    this.db.prepare(`INSERT OR REPLACE INTO active_topics
          (topic_key, app_id, chat_id, root_id, last_triggered_at, muted)
        VALUES (?, ?, ?, ?, ?, ?)`).run(topicKey, input.appId, input.chatId, input.rootId, now, muted ? 1 : 0);
    return { topicKey, appId: input.appId, chatId: input.chatId, rootId: input.rootId, lastTriggeredAt: now, muted };
  }
  setTopicMuted(appId, chatId, rootId, muted, nowMs = Date.now()) {
    const existing = this.getActiveTopic(appId, chatId, rootId);
    const topicKey = _FeishuStateStore.makeTopicKey(appId, chatId, rootId);
    this.db.prepare(`INSERT OR REPLACE INTO active_topics
          (topic_key, app_id, chat_id, root_id, last_triggered_at, muted)
        VALUES (?, ?, ?, ?, ?, ?)`).run(topicKey, appId, chatId, rootId, existing?.lastTriggeredAt ?? nowMs, muted ? 1 : 0);
  }
  getActiveTopic(appId, chatId, rootId) {
    const topicKey = _FeishuStateStore.makeTopicKey(appId, chatId, rootId);
    const row = this.db.prepare("SELECT * FROM active_topics WHERE topic_key = ?").get(topicKey);
    if (!row) {
      return null;
    }
    return { topicKey: row.topic_key, appId: row.app_id, chatId: row.chat_id, rootId: row.root_id, lastTriggeredAt: row.last_triggered_at, muted: row.muted !== 0 };
  }
  isTopicActive(appId, chatId, rootId, activeTopicHours, nowMs = Date.now()) {
    if (activeTopicHours <= 0) {
      return false;
    }
    const topic = this.getActiveTopic(appId, chatId, rootId);
    if (!topic || topic.muted) {
      return false;
    }
    return nowMs - topic.lastTriggeredAt <= activeTopicHours * 36e5;
  }
  listActiveTopics(appId) {
    const rows = this.db.prepare("SELECT * FROM active_topics WHERE app_id = ? AND muted = 0 ORDER BY last_triggered_at DESC").all(appId);
    return rows.map((row) => ({ topicKey: row.topic_key, appId: row.app_id, chatId: row.chat_id, rootId: row.root_id, lastTriggeredAt: row.last_triggered_at, muted: row.muted !== 0 }));
  }
  saveReceipt(input) {
    const now = input.nowMs ?? Date.now();
    const expiresAt = now + (input.ttlMs ?? RECEIPT_EXPIRY_MS);
    this.db.prepare(`INSERT OR REPLACE INTO receipts
          (message_id, app_id, chat_id, emoji_type, reaction_id, created_at, expires_at)
        VALUES (?, ?, ?, ?, ?, ?, ?)`).run(input.messageId, input.appId, input.chatId, input.emojiType, input.reactionId ?? null, now, expiresAt);
    return { messageId: input.messageId, appId: input.appId, chatId: input.chatId, emojiType: input.emojiType, ...input.reactionId !== void 0 ? { reactionId: input.reactionId } : {}, createdAt: now, expiresAt };
  }
  getReceipt(messageId) {
    const row = this.db.prepare("SELECT * FROM receipts WHERE message_id = ?").get(messageId);
    if (!row) {
      return null;
    }
    return { messageId: row.message_id, appId: row.app_id, chatId: row.chat_id, emojiType: row.emoji_type, ...row.reaction_id !== null ? { reactionId: row.reaction_id } : {}, createdAt: row.created_at, expiresAt: row.expires_at };
  }
  deleteReceipt(messageId) {
    this.db.prepare("DELETE FROM receipts WHERE message_id = ?").run(messageId);
  }
  listExpiredReceipts(nowMs = Date.now()) {
    const rows = this.db.prepare("SELECT * FROM receipts WHERE expires_at <= ?").all(nowMs);
    return rows.map((row) => ({ messageId: row.message_id, appId: row.app_id, chatId: row.chat_id, emojiType: row.emoji_type, ...row.reaction_id !== null ? { reactionId: row.reaction_id } : {}, createdAt: row.created_at, expiresAt: row.expires_at }));
  }
  saveCardRef(input) {
    const now = input.nowMs ?? Date.now();
    const updateWindowExpiresAt = now + CARD_UPDATE_WINDOW_MS;
    const status = input.status ?? "pending";
    this.db.prepare(`INSERT OR REPLACE INTO card_refs
          (message_id, app_id, chat_id, conv_key, kind, status, created_at, update_window_expires_at,
           callback_token, callback_token_expires_at, callback_updates_used, last_choice)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, NULL, NULL, 0, NULL)`).run(input.messageId, input.appId, input.chatId, input.convKey ?? null, input.kind, status, now, updateWindowExpiresAt);
    return { messageId: input.messageId, appId: input.appId, chatId: input.chatId, ...input.convKey !== void 0 ? { convKey: input.convKey } : {}, kind: input.kind, status, createdAt: now, updateWindowExpiresAt, callbackUpdatesUsed: 0 };
  }
  getCardRef(messageId) {
    const row = this.db.prepare("SELECT * FROM card_refs WHERE message_id = ?").get(messageId);
    if (!row) {
      return null;
    }
    return { messageId: row.message_id, appId: row.app_id, chatId: row.chat_id, ...row.conv_key !== null ? { convKey: row.conv_key } : {}, kind: row.kind, status: row.status, createdAt: row.created_at, updateWindowExpiresAt: row.update_window_expires_at, ...row.callback_token !== null ? { callbackToken: row.callback_token } : {}, ...row.callback_token_expires_at !== null ? { callbackTokenExpiresAt: row.callback_token_expires_at } : {}, callbackUpdatesUsed: row.callback_updates_used, ...row.last_choice !== null ? { lastChoice: row.last_choice } : {} };
  }
  recordCallbackToken(messageId, token, nowMs = Date.now()) {
    const existing = this.getCardRef(messageId);
    if (!existing) {
      return null;
    }
    const expiresAt = nowMs + CALLBACK_TOKEN_TTL_MS;
    const isNewToken = existing.callbackToken !== token;
    const used = isNewToken ? 0 : existing.callbackUpdatesUsed;
    this.db.prepare(`UPDATE card_refs
         SET callback_token = ?, callback_token_expires_at = ?, callback_updates_used = ?
         WHERE message_id = ?`).run(token, expiresAt, used, messageId);
    return this.getCardRef(messageId);
  }
  markCardHandled(messageId, lastChoice) {
    this.db.prepare("UPDATE card_refs SET status = ?, last_choice = ? WHERE message_id = ?").run("handled", lastChoice ?? null, messageId);
  }
  incrementCallbackUpdateUsage(messageId) {
    this.db.prepare("UPDATE card_refs SET callback_updates_used = callback_updates_used + 1 WHERE message_id = ?").run(messageId);
    return this.getCardRef(messageId)?.callbackUpdatesUsed ?? 0;
  }
  saveBackfillCursor(input) {
    const now = input.nowMs ?? Date.now();
    const cursorKey = `${input.appId}:${input.chatId}`;
    this.db.prepare(`INSERT OR REPLACE INTO backfill_cursors
          (cursor_key, app_id, chat_id, last_message_time_ms, last_message_id, updated_at)
        VALUES (?, ?, ?, ?, ?, ?)`).run(cursorKey, input.appId, input.chatId, input.lastMessageTimeMs, input.lastMessageId ?? null, now);
    return { cursorKey, appId: input.appId, chatId: input.chatId, lastMessageTimeMs: input.lastMessageTimeMs, ...input.lastMessageId !== void 0 ? { lastMessageId: input.lastMessageId } : {}, updatedAt: now };
  }
  getBackfillCursor(appId, chatId) {
    const cursorKey = `${appId}:${chatId}`;
    const row = this.db.prepare("SELECT * FROM backfill_cursors WHERE cursor_key = ?").get(cursorKey);
    if (!row) {
      return null;
    }
    return { cursorKey: row.cursor_key, appId: row.app_id, chatId: row.chat_id, lastMessageTimeMs: row.last_message_time_ms, ...row.last_message_id !== null ? { lastMessageId: row.last_message_id } : {}, updatedAt: row.updated_at };
  }
  recordSentMessage(input) {
    this.db.prepare(`INSERT OR REPLACE INTO sent_messages
          (message_id, app_id, chat_id, idempotency_key, created_at)
        VALUES (?, ?, ?, ?, ?)`).run(input.messageId, input.appId, input.chatId, input.idempotencyKey, input.nowMs ?? Date.now());
  }
  isBotSentMessage(appId, messageId) {
    const row = this.db.prepare("SELECT message_id FROM sent_messages WHERE app_id = ? AND message_id = ?").get(appId, messageId);
    return row !== void 0;
  }
  getItemTopicByItem(itemUid) {
    const row = this.db.prepare("SELECT * FROM item_topics WHERE item_uid = ?").get(itemUid);
    return row ? itemTopicRecordOf(row) : null;
  }
  getItemTopicByRoot(appId, chatId, rootMessageId) {
    const row = this.db.prepare("SELECT * FROM item_topics WHERE app_id = ? AND chat_id = ? AND root_message_id = ?").get(appId, chatId, rootMessageId);
    return row ? itemTopicRecordOf(row) : null;
  }
  getItemTopicByThread(appId, chatId, threadId) {
    if (!threadId) {
      return null;
    }
    const row = this.db.prepare("SELECT * FROM item_topics WHERE app_id = ? AND chat_id = ? AND thread_id = ? LIMIT 1").get(appId, chatId, threadId);
    return row ? itemTopicRecordOf(row) : null;
  }
  listItemTopicsByChat(appId, chatId) {
    const rows = this.db.prepare("SELECT * FROM item_topics WHERE app_id = ? AND chat_id = ? ORDER BY created_at").all(appId, chatId);
    return rows.map(itemTopicRecordOf);
  }
  listItemTopics(botId) {
    const rows = botId ? this.db.prepare("SELECT * FROM item_topics WHERE bot_id = ? ORDER BY created_at").all(botId) : this.db.prepare("SELECT * FROM item_topics ORDER BY created_at").all();
    return rows.map(itemTopicRecordOf);
  }
  upsertItemTopic(input, nowMs = Date.now()) {
    const createdAt = input.createdAt ?? nowMs;
    const updatedAt = input.updatedAt ?? nowMs;
    this.db.prepare(`INSERT INTO item_topics (
           item_uid, bot_id, app_id, lane_id, chat_id, root_message_id, thread_id,
           last_synced_event_id, last_question_event_id, last_question_card_message_id,
           root_card_id, root_card_sequence, root_card_hash, overview_message_id,
           created_at, updated_at
         )
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
         ON CONFLICT(item_uid) DO UPDATE SET
           bot_id = excluded.bot_id,
           app_id = excluded.app_id,
           lane_id = excluded.lane_id,
           chat_id = excluded.chat_id,
           root_message_id = excluded.root_message_id,
           thread_id = COALESCE(excluded.thread_id, item_topics.thread_id),
           last_synced_event_id = MAX(item_topics.last_synced_event_id, excluded.last_synced_event_id),
           last_question_event_id = COALESCE(excluded.last_question_event_id, item_topics.last_question_event_id),
           last_question_card_message_id = COALESCE(excluded.last_question_card_message_id, item_topics.last_question_card_message_id),
           root_card_id = COALESCE(excluded.root_card_id, item_topics.root_card_id),
           root_card_sequence = COALESCE(excluded.root_card_sequence, item_topics.root_card_sequence),
           root_card_hash = COALESCE(excluded.root_card_hash, item_topics.root_card_hash),
           overview_message_id = COALESCE(excluded.overview_message_id, item_topics.overview_message_id),
           updated_at = excluded.updated_at`).run(input.itemUid, input.botId, input.appId, input.laneId ?? null, input.chatId, input.rootMessageId, input.threadId ?? null, input.lastSyncedEventId ?? 0, input.lastQuestionEventId ?? null, input.lastQuestionCardMessageId ?? null, input.rootCardId ?? null, input.rootCardSequence ?? null, input.rootCardHash ?? null, input.overviewMessageId ?? null, createdAt, updatedAt);
    return this.getItemTopicByItem(input.itemUid);
  }
  updateItemTopicSyncState(itemUid, patch, nowMs = Date.now()) {
    const current = this.getItemTopicByItem(itemUid);
    if (!current) {
      return null;
    }
    const next = { lastSyncedEventId: patch.lastSyncedEventId !== void 0 ? Math.max(current.lastSyncedEventId, patch.lastSyncedEventId) : current.lastSyncedEventId, lastQuestionEventId: patch.lastQuestionEventId !== void 0 ? patch.lastQuestionEventId : current.lastQuestionEventId, lastQuestionCardMessageId: patch.lastQuestionCardMessageId !== void 0 ? patch.lastQuestionCardMessageId : current.lastQuestionCardMessageId, laneId: patch.laneId !== void 0 ? patch.laneId : current.laneId, threadId: patch.threadId !== void 0 ? patch.threadId : current.threadId, rootCardId: patch.rootCardId !== void 0 ? patch.rootCardId : current.rootCardId, rootCardSequence: patch.rootCardSequence !== void 0 && patch.rootCardSequence !== null ? Math.max(current.rootCardSequence ?? 0, patch.rootCardSequence) : current.rootCardSequence, rootCardHash: patch.rootCardHash !== void 0 ? patch.rootCardHash : current.rootCardHash, overviewMessageId: patch.overviewMessageId !== void 0 ? patch.overviewMessageId : current.overviewMessageId };
    this.db.prepare(`UPDATE item_topics
            SET last_synced_event_id = ?, last_question_event_id = ?, last_question_card_message_id = ?,
                lane_id = ?, thread_id = ?, root_card_id = ?, root_card_sequence = ?, root_card_hash = ?,
                overview_message_id = ?, updated_at = ?
          WHERE item_uid = ?`).run(next.lastSyncedEventId, next.lastQuestionEventId, next.lastQuestionCardMessageId, next.laneId, next.threadId, next.rootCardId, next.rootCardSequence, next.rootCardHash, next.overviewMessageId, nowMs, itemUid);
    return this.getItemTopicByItem(itemUid);
  }
  deleteItemTopic(itemUid) {
    this.db.prepare("DELETE FROM item_topics WHERE item_uid = ?").run(itemUid);
  }
  saveScopedReceipt(input) {
    this.db.prepare(`INSERT INTO receipts
           (message_id, app_id, chat_id, emoji_type, reaction_id, created_at, expires_at, external_id, item_uid)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
         ON CONFLICT(message_id) DO UPDATE SET
           emoji_type = excluded.emoji_type,
           reaction_id = COALESCE(excluded.reaction_id, receipts.reaction_id),
           expires_at = excluded.expires_at,
           external_id = excluded.external_id,
           item_uid = COALESCE(excluded.item_uid, receipts.item_uid)`).run(input.messageId, input.appId, input.chatId, input.emojiType, input.reactionId ?? null, input.createdAt, input.expiresAt, input.externalId, input.itemUid ?? null);
  }
  listScopedReceipts(appId) {
    const rows = this.db.prepare("SELECT * FROM receipts WHERE app_id = ? ORDER BY created_at").all(appId);
    return rows.filter((row) => typeof row.external_id === "string" && row.external_id.length > 0).map((row) => ({ messageId: row.message_id, appId: row.app_id, chatId: row.chat_id, emoji: row.emoji_type, externalId: row.external_id, ...row.item_uid !== null && row.item_uid !== void 0 ? { itemUid: row.item_uid } : {}, ...row.reaction_id !== null ? { reactionId: row.reaction_id } : {}, createdAt: row.created_at, expiresAt: row.expires_at }));
  }
  deleteScopedReceipt(messageId) {
    this.db.prepare("DELETE FROM receipts WHERE message_id = ?").run(messageId);
  }
  getMeta(key) {
    const row = this.db.prepare("SELECT value FROM meta WHERE key = ?").get(key);
    return row?.value ?? null;
  }
  setMeta(key, value, nowMs = Date.now()) {
    this.db.prepare("INSERT OR REPLACE INTO meta (key, value, updated_at) VALUES (?, ?, ?)").run(key, value, nowMs);
  }
  close() {
    if (!this.closed) {
      this.closed = true;
      this.db.close();
    }
  }
};
function applyFeishuConfigPatch(config2, patch) {
  const { itemTopics, ...rest } = patch;
  const merged = BotFeishuConfigSchema.parse({ ...config2, ...rest, ...itemTopics !== void 0 ? { itemTopics } : {} });
  const chatId = merged.itemTopics?.chatId;
  if (!chatId || merged.chats.some((chat) => chat.chatId === chatId)) {
    return merged;
  }
  return BotFeishuConfigSchema.parse({ ...merged, chats: [...merged.chats, { chatId, ...merged.itemTopics?.chatName ? { name: merged.itemTopics.chatName } : {}, listen: "mentions" }] });
}
export { __require, __commonJS, __export, __toESM, EXIT_CODES, FeishuConnectorError, FEISHU_OPEN_ID_RE, browserLink, parseFeishuPlace, safeParse, _isoDateTime, _isoDate, _isoTime, _isoDuration, string2 as string, ZodISODateTime, ZodISODate, ZodISOTime, ZodISODuration, number2 as number, boolean2 as boolean, _null3 as _null, unknown, array, object, looseObject, union, discriminatedUnion, intersection, record, _enum, literal, optional, custom, preprocess, FEISHU_BRANDS, FEISHU_CHAT_LISTEN_MODES, FEISHU_OTHER_CHATS_POLICIES, FEISHU_ITEM_TOPIC_NEW_THREAD_MODES, FEISHU_ACK_EMOJI_PRESETS, BOT_FEISHU_MAX_CHATS, BOT_FEISHU_MAX_OPEN_IDS, FeishuChatRuleSchema, BotFeishuConfigSchema, BOT_FEISHU_MAX_RECENT_SENDERS, createDefaultAppConfig, FeishuMessageEventSchema, FeishuReactionEventSchema, FeishuCardActionEventSchema, SlackCardSchema, validateSlackCard, FeishuCardCallbackValueSchema, validateFeishuCard2, detectCardDocument, FEISHU_CARD_TEXT_MAX_CHARS, FEISHU_INTERACTIVE_FALLBACK, extractFeishuCardText, formatFeishuInteractiveMessage, redactSecrets, defaultFeishuConfigDir, FeishuCredentialStore, upsertFeishuAppMetadata, redactFeishuSecrets, getFeishuConfigDir, getFeishuSecretsDir, getFeishuAppsFilePath, feishuSecretFilePath, inCredentialFileOrder, classifyFeishuSecretBytes, FeishuCredentialDiagnosisError, diagnoseFeishuSecret, readFeishuSecret, tryReadFeishuSecret, saveFeishuSecret, hasFeishuSecret, isFeishuSecretEncrypted, deleteFeishuSecret, encodeFeishuWsFrame, decodeFeishuWsFrame, FEISHU_OPEN_ID_RE2, isPlainRecord, toRecord, feishuBaseUrl, feishuAppLinkUrl, formatFeishuRef, parseFeishuRef2 as parseFeishuRef, buildFeishuExternalId, parseFeishuExternalId, isFeishuThreadExternalId, buildFeishuIdempotencyKey, feishuTextSafe, markdownToFeishuPost, classifyFeishuApiError, parseFeishuMessageContent, buildFeishuCardEnvelope, buildAdaptiveButtonElements, buildChoiceCard, buildPromptCard, buildResolvedStatusCard, compileSlackCardToFeishuCard2, validateNativeFeishuCard2, renderNativeCardFallbackText, BOT_ITEM_OPEN_STATUSES, itemStatusPillText, itemStatusLabel, itemStatusGlyph, itemStatusTagColor, itemStatusCardTemplate, itemStatusGlyphMarkdown, formatItemTopicLaneLabel, buildItemNeedsYouCard, assembleItemAskFormAnswer, buildItemAskResolvedCard, formatItemTopicTitle, buildItemTopicRootCard, buildItemStatusTransitionCard, handleItemAskCardCallback, recordFeishuRecentSender, listFeishuRecentSenders, feishuSenderNameLookup, FeishuApiError, parseFeishuApiResponse, feishuDownloadMessageResource, feishuUploadImage, feishuUploadFile, feishuAddReaction, feishuDeleteReaction, feishuListReactions, feishuGetChat, feishuListChatMembers, feishuListMessages, feishuGetMessage, feishuGetMessageTree, feishuDeleteMessage, feishuPinMessage, feishuUnpinMessage, feishuPatchCard, feishuUpdateCardByToken, feishuCreateCardEntity, feishuUpdateCardEntity, HttpFeishuApiTransport, require_permessage_deflate, require_receiver, require_sender, require_extension, require_websocket, require_stream, require_subprotocol, require_websocket_server, NativeFeishuWsTransport, feishuOutboxAccount, defaultFeishuTransports, attachFeishuAckReaction, releaseFeishuPendingAcks, releaseFeishuItemAcks, buildBotFeishuStatus, toLocalFeishuStatus, probeFeishuCredentials, FEISHU_CARD_RECORD_TTL_MS, FEISHU_DELAYED_TOKEN_TTL_MS, FEISHU_DELAYED_TOKEN_MAX_UPDATES, FeishuCardRegistry, handleFeishuCardCallback, setFeishuDiagnosticSink, logFeishuDiagnostic, sweepFeishuRootCards, bindFeishuItemTopic, eligibleItemTopicBot, itemTopicLaneName, itemTopicApi, isFeishuOriginRequestId, commentImagesOf, buildCommentPostContent, sendInteractiveOrFallbackReply, uploadCommentImages, syncItemTopicEvents, FEISHU_ITEM_CARD_RENDER_VERSION, hashFeishuCard, cardEntityMessageContent, createFeishuCardEntity, isExpiredFeishuCardEntityError, isUnpatchableFeishuCardError, updateFeishuCard, FeishuItemRootCardWriter, FeishuUnboundTopicTracker, syncOpenItemsToFeishuTopicGroup, FeishuItemTopicBridge, buildFeishuItemTopicBridge, buildFeishuItemAskCallbackDeps, FeishuDedupCache, FeishuRateLimiter, parseFeishuInboundMessage, evaluateFeishuInboundPolicy, buildFeishuAsker, activeFeishuDefaultLane, feishuDefaultInboundTarget, feishuLinkedChatMatchesTarget, feishuDmOwnerSessionId, RECEIPT_LIFETIME_MS, RECEIPT_SWEEP_INTERVAL_MS, isFeishuAckEmojiEnabled, feishuReceiptFilePath, FeishuReceiptManager, parseLeadingLaneTarget, deriveTopicItemTitle, lookupBoundItemTopic, downloadInboundCommentImages, handleItemTopicReplyInbound, resolvePathCConversationTarget, createTimeMs, localClock, localTimeZoneLabel, mergeForwardSenderLabel, byCreateTime, directMergeForwardChildren, mergeForwardBody, FEISHU_MERGE_FORWARD_MAX_MESSAGES, FEISHU_MERGE_FORWARD_MAX_CHARS, FEISHU_MERGE_FORWARD_MAX_TRAVERSED, FEISHU_MERGE_FORWARD_MAX_MEDIA, FEISHU_MERGE_FORWARD_NESTED_PREFIX, FEISHU_MERGE_FORWARD_TRUNCATED_PREFIX, FEISHU_MERGE_FORWARD_CONTINUE_HINT, FEISHU_MERGE_FORWARD_CONTENT_HINT, isFeishuMergeForwardMessage, expandFeishuMergeForwardBundle, expandFeishuMergeForwardMessage, ingestFeishuInboundMessage, resolveFeishuSessionForBot, resolvePlaceRef, FEISHU_LOCAL_ACT_VERBS, FEISHU_LOCAL_READ_ONLY_VERBS, feishuLocalStatus, feishuLocalFind, feishuLocalCheck, checkFeishuProactiveWriteGate, resolveFeishuPersonOpenId, resolveFeishuCardArg, feishuLocalPost, FEISHU_MAX_UPLOAD_BYTES, classifyFeishuAttachment, FeishuUploadStaging, feishuLocalAttach, deliverCardWithFallback, resolveOutboundCard, sendFeishuPromptCard2 as sendFeishuPromptCard, sendFeishuReply, reactFeishuMessage, feishuLocalProactiveReact, feishuLocalCardUpdate, feishuLocalPin, feishuLocalDelete, feishuLocalRead, actFeishuLocal, downloadFeishuAskerImage, installLeaveLines, handleFeishuOutboxSettled, handleFeishuSeamEvent, watchFeishuSeam, DM_EGRESS_LEGACY_MODE_ENV, resolveDmEgressLegacyMode, FeishuReplyOutbox, reconcileFeishuSessions, teardownFeishuSession, ensureFeishuBotSession, FeishuChannelRuntime, RECEIPT_EXPIRY_MS, CALLBACK_TOKEN_MAX_UPDATES, FeishuStateStore, applyFeishuConfigPatch };
