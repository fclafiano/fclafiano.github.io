/* FC 라피아노 — 서비스워커 (네트워크 우선)
   · index.html 과 앱 자산은 항상 네트워크에서 최신본을 먼저 받아온다.
   · 네트워크가 실패할 때만 캐시본으로 대신한다(오프라인 대비).
   · 외부 API(script.google.com, generativelanguage.googleapis.com)와
     그 밖의 다른 출처 요청은 절대 가로채지 않는다. */
'use strict';

var CACHE = 'fcl-piano-v33';   /* sw v33 ↔ 앱 ver. 3.3 (index.src.html APP_VER) — 함께 올린다 */
var CORE = ['./', './index.html', './manifest.json', './icon-192.png', './icon-512.png', './apple-touch-icon.png', './team_intro.jpg', './fcl_crest.png'];
var NEVER_INTERCEPT = ['script.google.com', 'generativelanguage.googleapis.com'];

self.addEventListener('install', function (e) {
  e.waitUntil(
    caches.open(CACHE).then(function (c) {
      return Promise.all(CORE.map(function (url) {
        return c.add(new Request(url, { cache: 'reload' })).catch(function () {});
      }));
    }).then(function () { return self.skipWaiting(); })
  );
});

self.addEventListener('activate', function (e) {
  e.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(keys.filter(function (k) { return k !== CACHE; }).map(function (k) {
        return caches.delete(k);
      }));
    }).then(function () { return self.clients.claim(); })
  );
});

self.addEventListener('fetch', function (e) {
  var req = e.request;

  /* GET 이외(동기화 POST 등)는 손대지 않는다 */
  if (req.method !== 'GET') return;

  var url;
  try { url = new URL(req.url); } catch (err) { return; }

  /* 외부 API·다른 출처는 절대 가로채지 않는다 */
  if (url.origin !== self.location.origin) return;
  if (NEVER_INTERCEPT.indexOf(url.hostname) >= 0) return;

  e.respondWith(networkFirst(req));
});

function networkFirst(req) {
  var isPage = req.mode === 'navigate';

  return caches.open(CACHE).then(function (cache) {
    /* 페이지 이동은 브라우저 HTTP 캐시까지 건너뛰고 새로 받아 최신 배포를 보장 */
    var opts = isPage ? { cache: 'no-store', credentials: 'same-origin' } : { credentials: 'same-origin' };

    return fetch(req, opts).then(function (res) {
      if (res && res.ok && res.type === 'basic') {
        cache.put(req, res.clone()).catch(function () {});
      }
      return res;
    }).catch(function (err) {
      return cache.match(req, { ignoreSearch: true }).then(function (hit) {
        if (hit) return hit;
        if (isPage) {
          return cache.match('./index.html', { ignoreSearch: true }).then(function (shell) {
            if (shell) return shell;
            throw err;
          });
        }
        throw err;
      });
    });
  });
}
