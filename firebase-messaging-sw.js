/* FC 라피아노 — Firebase 웹 푸시 서비스 워커
   저장소 루트(firebase-messaging-sw.js)에 그대로 올린다.
   · 앱의 sw.js 와는 다른 파일이고 스코프도 다르다(firebase-cloud-messaging-push-scope) → sw.js 는 손대지 않는다.
   · 알림 표시와 클릭 이동은 SDK 가 직접 처리한다(아래 설정의 webpush.fcm_options.link).
   · 백그라운드에서 따로 가공하려면 onBackgroundMessage 를 쓰되, notification 페이로드를
     함께 보내면 알림이 두 번 뜨므로 그때는 data-only 메시지로 보낸다. */
'use strict';

importScripts('https://www.gstatic.com/firebasejs/10.12.2/firebase-app-compat.js');
importScripts('https://www.gstatic.com/firebasejs/10.12.2/firebase-messaging-compat.js');

firebase.initializeApp({
  apiKey: 'AIzaSyB-F9UufZurjsG-P9uvYHzvzFM7yPgYGOY',
  authDomain: 'gen-lang-client-0582133041.firebaseapp.com',
  projectId: 'gen-lang-client-0582133041',
  storageBucket: 'gen-lang-client-0582133041.firebasestorage.app',
  messagingSenderId: '318286076215',
  appId: '1:318286076215:web:e6d65532d2fcab39b8e2b2'
});

/* initializeApp + messaging() 만으로 백그라운드 알림 표시·클릭 이동이 준비된다.
   push 이벤트 리스너를 직접 달면 SDK 와 겹치므로 달지 않는다.
   data-only 메시지로 바꿀 때만 onBackgroundMessage 를 쓴다. */
firebase.messaging();
