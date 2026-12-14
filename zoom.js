/* 页面适配：
   - 手机（窄屏）：宽度铺满；高度按屏幕可用高度压缩，能放下就整屏无滚动，
     放不下（内容会压到 tabbar）就自动退回原设计高度 826，允许上下滑动
   - 桌面（宽屏）：保持原来的"手机放在灰色背景里看预览"的效果 */
(function () {
  var phone = document.querySelector('.phone');
  if (!phone) return;
  if (phone.parentNode && phone.parentNode.className === '__fitwrap') return; /* 防重复 */

  var body = document.body;

  var BASE_W = phone.offsetWidth || 375;
  var BASE_H = phone.offsetHeight || 826;
  var MIN_H = 560;                    /* 压缩下限，再矮就别硬压了，直接让它滚 */
  var pageBg = getComputedStyle(phone).backgroundColor || '#F2F4F7';

  body.style.minWidth = '0';
  body.style.minHeight = '0';
  body.style.margin = '0';
  body.style.padding = '0';
  body.style.alignItems = 'flex-start';
  body.style.overflowX = 'hidden';
  body.style.overflowY = 'auto';

  var wrap = document.createElement('div');
  wrap.className = '__fitwrap';
  wrap.style.cssText = 'position:relative;flex:0 0 auto;margin:0;padding:0;';
  phone.parentNode.insertBefore(wrap, phone);
  wrap.appendChild(phone);

  phone.style.position = 'absolute';
  phone.style.left = '0';
  phone.style.top = '0';
  phone.style.margin = '0';
  phone.style.transformOrigin = 'top left';

  function tabbarHeight() {
    var tb = phone.querySelector('.tabbar');
    return tb ? tb.offsetHeight : 0;
  }

  /* 测"内容最底部相对于画布顶部"的位置。
     排除：
       - tabbar 及其内部
       - 弹层/抽屉
       - 被拉伸的容器（position:absolute 且 top、bottom 都有值，例如滚动列表）
         以及它们内部的元素——这些随画布一起伸缩，不会压到 tabbar */
  function contentBottom() {
    var top = phone.getBoundingClientRect().top;
    var tb = phone.querySelector('.tabbar');
    var maxB = 0;

    function isStretched(el) {
      var cs = getComputedStyle(el);
      return cs.position === 'absolute' && cs.top !== 'auto' && cs.bottom !== 'auto';
    }

    function walk(parent, inStretch) {
      for (var i = 0; i < parent.children.length; i++) {
        var c = parent.children[i];
        if (tb && (c === tb || tb.contains(c))) continue;
        if (c.classList.contains('mask') || c.classList.contains('dialog-mask') ||
            c.classList.contains('sheet') || c.classList.contains('toast')) continue;
        if (c.hidden) continue;

        var cs = getComputedStyle(c);
        if (cs.display === 'none' || cs.visibility === 'hidden') continue;
        if (cs.position === 'fixed') continue;

        var st = isStretched(c);

        if (!inStretch && !st &&
            !(cs.position === 'absolute' && (cs.top === 'auto' || cs.top === ''))) {
          var r = c.getBoundingClientRect();
          if (r.height > 0 && r.width > 0) {
            var b = r.bottom - top;
            if (b > maxB) maxB = b;
          }
        }

        walk(c, inStretch || st);
      }
    }

    walk(phone, false);
    return maxB;
  }

  var lastKey = '';

  function fit() {
    var vw = document.documentElement.clientWidth || window.innerWidth;

    var vh = Math.min(
      window.innerHeight || 9999,
      document.documentElement.clientHeight || 9999
    );
    if (!vh || vh > 2000) vh = 800;

    var mobile = vw <= 600;
    var s = mobile
      ? vw / BASE_W
      : Math.min(vw / BASE_W, (vh - 80) / BASE_H, 1.15);

    if (!s || !isFinite(s) || s <= 0) s = 1;

    body.style.background = mobile ? pageBg : '#C9CDD4';
    phone.style.boxShadow = mobile ? 'none' : '';
    wrap.style.marginTop = mobile ? '0' : '40px';

    wrap.style.width = (BASE_W * s) + 'px';
    phone.style.transform = 'scale(' + s + ')';

    var h = BASE_H;

    if (mobile) {
      var avail = vh / s;               /* 屏幕能分给画布的高度（设计稿坐标） */
      if (avail < BASE_H) {
        var cand = Math.max(avail, MIN_H);
        var key = vw + 'x' + vh + '@' + Math.round(cand);

        if (key !== lastKey) {
          lastKey = key;
          phone.style.height = cand + 'px';
          var need = contentBottom() + tabbarHeight() + 4;
          /* 页面自己带滚动（overflow-y:auto/scroll，如选择格口页）时不用退回，压缩即可 */
          var selfScroll = /auto|scroll/.test(getComputedStyle(phone).overflowY) || !!phone.querySelector('.scroll');
          if (need > cand && !selfScroll) cand = BASE_H;
        }
        h = cand;
      }
    }

    if (h !== BASE_H) {
      phone.style.height = h + 'px';
    } else {
      phone.style.height = BASE_H + 'px';
    }
    wrap.style.height = (h * s) + 'px';
  }

  fit();
  window.addEventListener('resize', fit);
  window.addEventListener('orientationchange', fit);

  if (window.visualViewport) {
    window.visualViewport.addEventListener('resize', fit);
  }
})();

/* ============ 联系管理员：右上角小按钮，点一下复制电话号码 ============ */
(function () {
  var PHONE = '19098113205';

  var phone = document.querySelector('.phone');
  if (!phone) return;
  if (/admin/i.test(location.pathname)) return;      /* 管理端不需要 */

  function toast(msg) {
    var t = document.createElement('div');
    t.textContent = msg;
    t.style.cssText = 'position:fixed;left:50%;bottom:96px;transform:translateX(-50%);' +
      'background:rgba(0,0,0,.8);color:#fff;font-size:13px;padding:9px 16px;' +
      'border-radius:8px;z-index:99999;white-space:nowrap;pointer-events:none';
    document.body.appendChild(t);
    setTimeout(function () { t.style.transition = 'opacity .3s'; t.style.opacity = '0'; }, 1500);
    setTimeout(function () { if (t.parentNode) t.parentNode.removeChild(t); }, 1900);
  }

  window.copyAdminPhone = function () {
    function done() { toast('已复制管理员电话 ' + PHONE); }
    function fail() { toast('管理员电话：' + PHONE); }

    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(PHONE).then(done, fail);
    } else {
      try {
        var ta = document.createElement('textarea');
        ta.value = PHONE;
        ta.style.cssText = 'position:fixed;left:-9999px';
        document.body.appendChild(ta);
        ta.select();
        document.execCommand('copy');
        document.body.removeChild(ta);
        done();
      } catch (e) { fail(); }
    }
  };

  var btn = document.createElement('a');
  btn.setAttribute('aria-label', '联系管理员');
  btn.setAttribute('title', '联系管理员');
  btn.textContent = '联';
  btn.style.cssText = 'position:absolute;right:10px;top:24px;width:32px;height:32px;' +
    'border-radius:50%;background:#ffffff;border:1px solid #D5D8DD;box-sizing:border-box;' +
    'display:flex;align-items:center;justify-content:center;font-size:13px;' +
    'color:#2B6EB5;text-decoration:none;z-index:99998;box-shadow:0 2px 6px rgba(0,0,0,.12)';
  btn.addEventListener('click', function (e) { e.preventDefault(); window.copyAdminPhone(); });
  phone.appendChild(btn);
})();

/* ============ 图片点击全屏查看（点遮罩 / 右上× 关闭） ============ */
(function () {
  function open(src, alt) {
    var mask = document.createElement('div');
    mask.style.cssText = 'position:fixed;left:0;top:0;right:0;bottom:0;z-index:999999;' +
      'background:rgba(0,0,0,.92);display:flex;align-items:center;justify-content:center;';

    var img = document.createElement('img');
    img.src = src; img.alt = alt || '';
    img.style.cssText = 'max-width:92%;max-height:82%;object-fit:contain;border-radius:6px;';

    var close = document.createElement('div');
    close.textContent = '×';
    close.style.cssText = 'position:absolute;top:16px;right:18px;width:42px;height:42px;' +
      'border-radius:50%;background:rgba(255,255,255,.2);color:#fff;font-size:28px;' +
      'line-height:40px;text-align:center;cursor:pointer;-webkit-user-select:none;user-select:none;';

    mask.appendChild(img);
    mask.appendChild(close);
    mask.addEventListener('click', function (e) {
      if (e.target === mask || e.target === close) {
        if (mask.parentNode) mask.parentNode.removeChild(mask);
      }
    });
    document.body.appendChild(mask);
  }

  window.openImage = open;

  /* 点 class 带 viewable 的图片即可放大 */
  document.addEventListener('click', function (e) {
    var t = e.target;
    if (t && t.tagName === 'IMG' && t.classList && t.classList.contains('viewable')) {
      e.preventDefault();
      open(t.currentSrc || t.src, t.alt);
    }
  });
})();