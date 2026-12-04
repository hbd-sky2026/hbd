// Firebaseの設定（設定済み）
window.FIREBASE_CONFIG = {
  apiKey: "AIzaSyDD4_usXCNrQo98LxCyAiwpWbY3eQo-3ko",
  authDomain: "hbd-ai-e059d.firebaseapp.com",
  databaseURL: "https://hbd-ai-e059d-default-rtdb.asia-southeast1.firebasedatabase.app",
  projectId: "hbd-ai-e059d",
  storageBucket: "hbd-ai-e059d.firebasestorage.app",
  messagingSenderId: "55007797855",
  appId: "1:55007797855:web:eabe7bed480ec020e5b1ea"
};

// 動画ファイル名（本番で差し替えるときはファイル名を合わせればOK）
window.HB_VIDEOS = {
  silent: "video_silent.mp4", // リスナー用（音なし）
  audio: "video_audio.mp4"    // 枠主用（音あり）
};

// 動画の先頭にある「待機画面」の長さ（秒）。動画を作り直すときもこの長さに揃えます。
window.HB_INTRO = 15;
