/***********************************************
> KuassXC • Locket Photobooth Client (Shadowrocket)
> Chạy trực tiếp với api.locketcamera.com + Url Rewrite của KuassXC.
> Multi-shot: my_* + pb_khung3/4_* + cmt_/trend_.
***********************************************/
var KUASS_BASE_URL = "https://api.locketcamera.com";
var KUASS_STORE_PREFIX = "kuass_pb_v5_";
var KUASS_RESET_MS = 120000;

// Khung nhiều ô: số ảnh cần chụp cho mỗi khung.
var KUASS_MULTI = {
  my_4o_01: 4, my_campha_02: 4, my_hk_02: 4,
  pb_khung3_christmas1: 3, pb_khung3_christmas2: 3, pb_khung3_christmas3: 3,
  pb_khung3_da_bao: 3, pb_khung3_daily_us: 3, pb_khung3_google: 3,
  pb_khung3_hoi_ban_than: 4, pb_khung3_pixel1: 3,
  pb_khung4_cham_bi: 4, pb_khung4_cham_bi_den: 4, pb_khung4_denim_ripped_2x2: 4,
  pb_khung4_film: 4, pb_khung4_foto_lush: 4, pb_khung4_happy_birthday: 4,
  pb_khung4_happy_snap: 4, pb_khung4_koala_may_xanh: 4, pb_khung4_kuromi_no_tim: 4,
  pb_khung4_likeble: 4, pb_khung4_shin1: 4, pb_khung4_shin2: 4, pb_khung4_shin3: 4,
  pb_khung4_sky_diary: 4, pb_khung4_smile: 4, pb_khung4_so_cool: 4
};

function kuassSha256(value) {
  var bytes = unescape(encodeURIComponent(value));
  var words = [], bitLength = bytes.length * 8;
  for (var i = 0; i < bytes.length; i++) words[i >> 2] = (words[i >> 2] || 0) | bytes.charCodeAt(i) << (24 - i % 4 * 8);
  words[bitLength >> 5] = (words[bitLength >> 5] || 0) | 0x80 << (24 - bitLength % 32);
  words[((bitLength + 64 >> 9) << 4) + 15] = bitLength;
  var h = [0x6a09e667,0xbb67ae85,0x3c6ef372,0xa54ff53a,0x510e527f,0x9b05688c,0x1f83d9ab,0x5be0cd19];
  var k = [0x428a2f98,0x71374491,0xb5c0fbcf,0xe9b5dba5,0x3956c25b,0x59f111f1,0x923f82a4,0xab1c5ed5,0xd807aa98,0x12835b01,0x243185be,0x550c7dc3,0x72be5d74,0x80deb1fe,0x9bdc06a7,0xc19bf174,0xe49b69c1,0xefbe4786,0x0fc19dc6,0x240ca1cc,0x2de92c6f,0x4a7484aa,0x5cb0a9dc,0x76f988da,0x983e5152,0xa831c66d,0xb00327c8,0xbf597fc7,0xc6e00bf3,0xd5a79147,0x06ca6351,0x14292967,0x27b70a85,0x2e1b2138,0x4d2c6dfc,0x53380d13,0x650a7354,0x766a0abb,0x81c2c92e,0x92722c85,0xa2bfe8a1,0xa81a664b,0xc24b8b70,0xc76c51a3,0xd192e819,0xd6990624,0xf40e3585,0x106aa070,0x19a4c116,0x1e376c08,0x2748774c,0x34b0bcb5,0x391c0cb3,0x4ed8aa4a,0x5b9cca4f,0x682e6ff3,0x748f82ee,0x78a5636f,0x84c87814,0x8cc70208,0x90befffa,0xa4506ceb,0xbef9a3f7,0xc67178f2];
  function r(x,n) { return x >>> n | x << (32-n); }
  for (var offset = 0; offset < words.length; offset += 16) {
    var w = [], a=h[0],b=h[1],c=h[2],d=h[3],e=h[4],f=h[5],g=h[6],hh=h[7];
    for (var j=0;j<64;j++) {
      if (j<16) w[j]=words[offset+j] | 0;
      else { var x=w[j-15], y=w[j-2]; w[j]=((r(x,7)^r(x,18)^x>>>3)+w[j-16]+(r(y,17)^r(y,19)^y>>>10)+w[j-7]) | 0; }
      var t1=(hh+(r(e,6)^r(e,11)^r(e,25))+((e&f)^(~e&g))+k[j]+w[j]) | 0;
      var t2=((r(a,2)^r(a,13)^r(a,22))+((a&b)^(a&c)^(b&c))) | 0;
      hh=g;g=f;f=e;e=(d+t1)|0;d=c;c=b;b=a;a=(t1+t2)|0;
    }
    h=[(h[0]+a)|0,(h[1]+b)|0,(h[2]+c)|0,(h[3]+d)|0,(h[4]+e)|0,(h[5]+f)|0,(h[6]+g)|0,(h[7]+hh)|0];
  }
  return h.map(function(n){return ('00000000'+(n>>>0).toString(16)).slice(-8);}).join('');
}
function kuassB64Url(raw) {
  var C = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_";
  var bytes = unescape(encodeURIComponent(raw)), out = "", i = 0;
  for (; i < bytes.length; i += 3) {
    var n = (bytes.charCodeAt(i) << 16) | ((bytes.charCodeAt(i + 1) || 0) << 8) | (bytes.charCodeAt(i + 2) || 0);
    out += C[(n >> 18) & 63] + C[(n >> 12) & 63] + (i + 1 < bytes.length ? C[(n >> 6) & 63] : "") + (i + 2 < bytes.length ? C[n & 63] : "");
  }
  return out;
}
function kuassHex(n) { var s = ""; while (s.length < n) s += Math.floor(Math.random() * 16).toString(16); return s; }

(function () {
  var now = Date.now();
  function read(key) { try { return $persistentStore.read(key) || ""; } catch(e) { return ""; } }
  function write(key, val) { try { return $persistentStore.write(String(val), key); } catch(e) { return false; } }
  function json(key) { try { return JSON.parse(read(key)); } catch(e) { return null; } }

  var indexKey = KUASS_STORE_PREFIX + "index";
  function remember(key, lifetime) {
    var entries = json(indexKey); if (!Array.isArray(entries)) entries = [];
    entries = entries.filter(function(e) {
      if (!e || typeof e.key !== "string" || e.key.indexOf(KUASS_STORE_PREFIX) !== 0) return false;
      if (e.key === key) return false;
      if (e.until <= now) { write(e.key, ""); return false; }
      return true;
    });
    entries.push({ key: key, until: now + lifetime });
    while (entries.length > 96) write(entries.shift().key, "");
    write(indexKey, JSON.stringify(entries));
  }

  function requiredPhotos(id) {
    if (KUASS_MULTI[id]) return KUASS_MULTI[id];
    var m = /^pb_khung([34])_/i.exec(id);
    if (m) return Number(m[1]);
    return 1;
  }

  var isResponse = typeof $response !== "undefined" && $response;
  var rawBody = (typeof $request.body === "string") ? $request.body : "";
  var parsed; try { parsed = JSON.parse(rawBody || "{}"); } catch(e) { parsed = {}; }
  var d = (parsed && parsed.data && typeof parsed.data === "object") ? parsed.data : parsed;
  var filterId = String(d && (d.filter_id || d.filterId || d.uid || d.id || "") || "").trim();
  var imageUrl = String(d && d.image_url || "").trim();

  // Chỉ can thiệp free frame + my_*; AI frame để server xử lý.
  var isFreeFrame = /^(?:my_|pb_|cmt_|trend_|frame_|khung_)[A-Za-z0-9_]+$/i.test(filterId);
  if (!isFreeFrame) { return $done({}); }

  var auth = "";
  var headers = $request.headers || {};
  Object.keys(headers).some(function(k) { if (k.toLowerCase() === "authorization") { auth = String(headers[k]); return true; } return false; });

  var account = kuassSha256(auth || "anon");
  var fingerprint = kuassSha256(JSON.stringify([account, filterId, rawBody]));
  var key = KUASS_STORE_PREFIX + "req_" + fingerprint;
  var multiKey = KUASS_STORE_PREFIX + "multi_" + kuassSha256(JSON.stringify([account, filterId]));
  var n = requiredPhotos(filterId);

  // ---- REQUEST ----
  if (!isResponse) {
    var pending = json(key);
    if (!pending || pending.fp !== fingerprint || now - pending.ts >= KUASS_RESET_MS || now < pending.ts) {
      pending = { ts: now, fp: fingerprint, requestId: "v1_" + now + "_" + kuassHex(16), shotIndex: 1, total: n };
    } else if (pending.consumed) {
      pending = { ts: now, fp: fingerprint, requestId: "v1_" + now + "_" + kuassHex(16), shotIndex: pending.shotIndex + 1, total: n };
    }
    if (pending.shotIndex > n) pending = { ts: now, fp: fingerprint, requestId: "v1_" + now + "_" + kuassHex(16), shotIndex: 1, total: n };
    write(key, JSON.stringify(pending));
    remember(key, KUASS_RESET_MS);

    if (n > 1 && imageUrl) {
      var multi = json(multiKey);
      if (!multi || !Array.isArray(multi.u) || now - multi.t >= KUASS_RESET_MS || now < multi.t) {
        multi = { t: now, u: [] };
      }
      multi.u.push(imageUrl);
      multi.t = now;
      write(multiKey, JSON.stringify(multi));
      remember(multiKey, KUASS_RESET_MS);
    }
    return $done({});
  }

  // ---- RESPONSE ----
  var pending2 = json(key);
  if (!pending2 || pending2.fp !== fingerprint || now - pending2.ts >= KUASS_RESET_MS || now < pending2.ts) {
    return $done({});
  }
  if (pending2.consumed) return $done({});
  pending2.consumed = true;
  write(key, JSON.stringify(pending2));

  var status = $response.status || $response.statusCode || 0;
  var bodyStr = "";
  try { bodyStr = typeof $response.body === "string" ? $response.body : ""; } catch(e) {}
  var bodyObj = null; try { bodyObj = JSON.parse(bodyStr); } catch(e) {}

  // Server lỗi -> trả nguyên response, không fake 200.
  if (status < 200 || status >= 300 || !bodyObj) {
    return $done({});
  }
  var resultStatus = bodyObj && bodyObj.result && bodyObj.result.status;
  if (resultStatus !== undefined && Number(resultStatus) !== 200) {
    return $done({});
  }

  if (n > 1) {
    var multi2 = json(multiKey);
    if (!multi2 || !Array.isArray(multi2.u) || multi2.u.length < n) {
      return $done({});
    }
    write(multiKey, "");
    var k = kuassB64Url(JSON.stringify({ u: multi2.u.slice(0, n), f: filterId }));
    var name = "pb_" + String(Math.floor(now / 1000)) + "_" + kuassHex(16) + ".jpg";
    var url = KUASS_BASE_URL + "/media/" + name + "?k=" + k;
    var o = { outputUrl: url, output_url: url, url: url };
    var res = { result: { status: 200, data: o, outputUrl: url, output_url: url, url: url } };
    try { $notification.post("KuassXC Photobooth", filterId, "Đã ghép " + n + " ảnh"); } catch(e) {}
    return $done({ body: JSON.stringify(res) });
  }

  return $done({ body: bodyStr });
})();
