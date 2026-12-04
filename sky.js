// 背景の星空（天の川・またたき・流れ星）
(function () {
  const c = document.getElementById("sky");
  if (!c) return;
  const x = c.getContext("2d");
  let W, H, stars = [], shoot = null, last = 0;
  function fit() {
    const d = Math.min(devicePixelRatio || 1, 2);
    W = c.width = innerWidth * d; H = c.height = innerHeight * d; stars = [];
    let s = 11; const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
    const n = Math.round(W * H / 900);
    for (let i = 0; i < n; i++) {
      const t = r(), off = (r() + r() + r() - 1.5) * W * .18, band = r() < .6;
      stars.push({
        x: band ? W * 1.1 - t * W * 1.3 + off : r() * W,
        y: band ? -H * .05 + t * H * 1.1 + off : r() * H,
        s: (r() < .96 ? .6 + r() * .8 : 1.6 + r() * 1.6) * d, a: .2 + r() * .6, p: r() * 6.3, v: .4 + r() * 1.4,
        c: ["#fff", "#CDE7FF", "#FFE9C8", "#BFF0E6"][Math.floor(r() * 4)]
      });
    }
  }
  function draw(tm) {
    const g = x.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, "#02040C"); g.addColorStop(.65, "#071433"); g.addColorStop(1, "#10364A");
    x.fillStyle = g; x.fillRect(0, 0, W, H);
    for (const s of stars) {
      x.globalAlpha = s.s > 1.5 ? s.a * (.5 + .5 * Math.abs(Math.sin(tm / 1000 * s.v + s.p))) : s.a;
      x.fillStyle = s.c; x.fillRect(s.x, s.y, s.s, s.s);
    }
    x.globalAlpha = 1;
    if (!shoot && tm - last > 4000) { shoot = { x: W * (.4 + Math.random() * .6), y: Math.random() * H * .35, k: 0 }; last = tm; }
    if (shoot) {
      shoot.k += .022;
      const L = W * .25, px = shoot.x - shoot.k * W * .5, py = shoot.y + shoot.k * W * .3;
      const gr = x.createLinearGradient(px, py, px + L * .85, py - L * .5);
      gr.addColorStop(0, "rgba(220,255,250," + (1 - shoot.k) + ")"); gr.addColorStop(1, "rgba(220,255,250,0)");
      x.strokeStyle = gr; x.lineWidth = 2; x.beginPath(); x.moveTo(px, py); x.lineTo(px + L * .85, py - L * .5); x.stroke();
      if (shoot.k >= 1) shoot = null;
    }
    requestAnimationFrame(draw);
  }
  const ro = new ResizeObserver(fit); ro.observe(document.body); fit(); requestAnimationFrame(draw);
})();
