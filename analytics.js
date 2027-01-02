/* ==========================================================================
   Baidu Tongji — visitor analytics loader
   Set BAIDU_TONGJI_ID to the hash after `hm.js?` in your Baidu Tongji site
   code (tongji.baidu.com → 管理 → 代码获取/安装). Leave empty to keep
   analytics disabled (no third-party requests are made while empty).
   ========================================================================== */

(function () {
  "use strict";

  var BAIDU_TONGJI_ID = "a1ff496d07300db72c3e768380564db1";

  if (!BAIDU_TONGJI_ID) return;
  if (window.__baiduTongjiLoaded) return;
  window.__baiduTongjiLoaded = true;

  window._hmt = window._hmt || [];

  var hm = document.createElement("script");
  hm.async = true;
  hm.src = "https://hm.baidu.com/hm.js?" + encodeURIComponent(BAIDU_TONGJI_ID);

  var firstScript = document.getElementsByTagName("script")[0];
  if (firstScript && firstScript.parentNode) {
    firstScript.parentNode.insertBefore(hm, firstScript);
  } else {
    document.head.appendChild(hm);
  }
})();
