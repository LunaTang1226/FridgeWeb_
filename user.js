/* 用户编号：同一浏览器内固定不变，用于建单归属与查询自己的订单
   它存在本机浏览器里，换设备会丢，可用“同步码”在其他设备上重新认领 */
window.SF_USER = (function () {
  var KEY = 'sf_uid';
  var CHARS = '23456789abcdefghjkmnpqrstuvwxyz';   /* 去掉 0/1/i/l/o 等易混字符 */

  function generate() {
    var s = 'sf_';
    for (var i = 0; i < 10; i++) {
      s += CHARS.charAt(Math.floor(Math.random() * CHARS.length));
    }
    return s;
  }

  function valid(v) {
    return /^sf_[a-z0-9]{8,20}$/.test(String(v || ''));
  }

  var uid = '';
  try { uid = localStorage.getItem(KEY) || ''; } catch (e) {}

  if (!valid(uid)) {
    uid = generate();
    try { localStorage.setItem(KEY, uid); } catch (e) {}
  }

  /* 换成另一个编号（同步码找回时用），成功返回 true */
  function set(next) {
    var v = String(next || '').trim().toLowerCase();
    if (!valid(v)) return false;
    uid = v;
    try { localStorage.setItem(KEY, v); } catch (e) {}
    return true;
  }

  return { uid: uid, set: set, valid: valid };
})();