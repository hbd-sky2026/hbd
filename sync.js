// 同時再生のしくみ（視聴ページ・枠主ページ共通）
// 管理ページが control/startAt（本編が始まるサーバー時刻）を書き込む。
// 各端末はサーバー時刻とのズレを補正したうえで「今、動画の何秒目にいるべきか」を計算し、
// 再生位置を合わせ続ける。合図を受け取った時点では待機画面（動画の先頭）を流しているので、
// タイマーに頼らず再生がそのまま本編につながる。
window.HB = (function () {
  const INTRO = window.HB_INTRO || 15;

  function configured() {
    const c = window.FIREBASE_CONFIG || {};
    return c.apiKey && !String(c.apiKey).includes("ここに");
  }

  function init() {
    if (!configured()) return null;
    if (!firebase.apps.length) firebase.initializeApp(window.FIREBASE_CONFIG);
    return firebase.database();
  }

  function start(opts) {
    const { role, video, onState } = opts;
    const db = init();
    if (!db) { onState && onState("noconfig"); return null; }

    let offset = 0, control = {}, localAdj = 0, lastState = "", wantPlay = false;
    try { localAdj = Number(localStorage.getItem("hb_adj") || 0) || 0; } catch (e) {}

    db.ref(".info/serverTimeOffset").on("value", s => { offset = s.val() || 0; });
    db.ref("control").on("value", s => { control = s.val() || {}; tick(); });

    // 接続状況（管理ページで人数を確認するため）
    const me = db.ref("presence/" + (role === "host" ? "host" : "listeners")).push();
    db.ref(".info/connected").on("value", s => {
      if (s.val() === true) { me.onDisconnect().remove(); if (role !== "host" || opts.ready()) me.set(true); }
    });

    const now = () => Date.now() + offset;

    function setState(st) {
      if (st !== lastState) { lastState = st; onState && onState(st); }
    }

    function target() {
      if (control.stopped) return null;
      const base = control.startAt || ((control.backupAt && now() >= control.backupAt - INTRO * 1000) ? control.backupAt : null);
      if (!base) return null;
      const delay = role === "host" ? 0 : (Number(control.delayMs) || 0) + localAdj;
      return INTRO + (now() - base - delay) / 1000;
    }

    function tick() {
      if (role === "host" && !opts.ready()) return;
      const t = target();
      const dur = video.duration || Infinity;
      if (t === null || t < 0) {
        // 待機中：先頭の待機画面（流れ星）をくり返し再生して、動いていることがわかるようにする
        wantPlay = true;
        video.playbackRate = 1;
        if (video.currentTime >= INTRO - 0.4) video.currentTime = 0;
        if (video.paused) video.play().catch(() => {});
        setState("wait");
        return;
      }
      if (t >= dur - 0.05) {
        wantPlay = false;
        setState("end");
        return;
      }
      wantPlay = true;
      setState(t < INTRO ? "soon" : "play");
      const diff = video.currentTime - t;
      if (video.paused || Math.abs(diff) > 0.75) {
        if (Math.abs(diff) > 0.25) video.currentTime = Math.max(0, t);
        if (video.paused) video.play().catch(() => setState("blocked"));
        video.playbackRate = 1;
      } else if (Math.abs(diff) > 0.04) {
        video.playbackRate = Math.min(1.08, Math.max(0.92, 1 - diff * 0.8));
      } else {
        video.playbackRate = 1;
      }
    }

    // 視聴者が勝手に操作できないようにする（右クリック保存・小窓のスキップ/一時停止ボタンを無効化）
    video.removeAttribute("controls");
    try { video.setAttribute("controlsList", "nodownload noplaybackrate noremoteplayback"); video.disablePictureInPicture = false; } catch (e) {}
    video.addEventListener("contextmenu", e => e.preventDefault());
    if ("mediaSession" in navigator) {
      const noop = () => { tick(); };
      ["play", "pause", "stop", "seekto"].forEach(a => { try { navigator.mediaSession.setActionHandler(a, noop); } catch (e) {} });
      ["seekbackward", "seekforward", "previoustrack", "nexttrack", "skipad"].forEach(a => { try { navigator.mediaSession.setActionHandler(a, null); } catch (e) {} });
    }
    // 早送り・巻き戻しされても、すぐ正しい位置に戻す
    video.addEventListener("seeked", () => setTimeout(tick, 50));
    video.addEventListener("ratechange", () => { if (Math.abs(video.playbackRate - 1) > 0.1) video.playbackRate = 1; });

    // Spoonなど他のアプリに止められたら、すぐに再開する
    video.addEventListener("pause", () => { if (wantPlay) setTimeout(tick, 300); });
    video.addEventListener("timeupdate", tick);
    video.addEventListener("loadedmetadata", tick);
    setInterval(tick, 500);

    return {
      tick,
      markReady() { me.set(true); tick(); },
      adjust(ms) {
        localAdj += ms;
        try { localStorage.setItem("hb_adj", String(localAdj)); } catch (e) {}
        tick();
        return localAdj;
      },
      getAdj: () => localAdj
    };
  }

  return { start, init, configured, now: null, INTRO };
})();
