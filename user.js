/* 用户编号：同一浏览器内固定不变，用于建单归属与查询自己的订单
   注意：它存在本机浏览器里，换设备/换浏览器会丢，后续可用“同步码”找回 */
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

  var uid = '';
  try { uid = localStorage.getItem(KEY) || ''; } catch (e) {}

  if (!/^sf_[a-z0-9]{8,20}$/.test(uid)) {
    uid = generate();
    try { localStorage.setItem(KEY, uid); } catch (e) {}
  }

  return { uid: uid };
})();