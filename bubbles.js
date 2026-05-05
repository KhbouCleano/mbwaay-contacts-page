/* =============================================
   Bright realistic soap bubbles — MBwaay
   ============================================= */
(function () {
  const canvas = document.getElementById('bubbles');
  const ctx    = canvas.getContext('2d');
  let W, H, bubbles = [];

  function resize() {
    W = canvas.width  = window.innerWidth;
    H = canvas.height = window.innerHeight;
  }
  window.addEventListener('resize', resize);
  resize();

  function makeBubble(fromBottom) {
    const r  = 18 + Math.random() * 65;
    const x  = Math.random() * W;
    const y  = fromBottom ? H + r + Math.random() * 150 : Math.random() * H;
    const vy = -(0.4 + Math.random() * 0.8);
    const vx = (Math.random() - 0.5) * 0.5;
    const wobbleSpeed  = 0.018 + Math.random() * 0.025;
    const wobbleAmp    = 0.6   + Math.random() * 1.8;
    const wobbleOffset = Math.random() * Math.PI * 2;
    const hueBase      = Math.random() * 360;
    return { x, y, r, vx, vy, wobbleSpeed, wobbleAmp, wobbleOffset, hueBase, life: 0 };
  }

  /* Seed with more bubbles */
  for (let i = 0; i < 38; i++) bubbles.push(makeBubble(false));

  function drawBubble(b) {
    const { x, y, r, hueBase, life } = b;

    /* Fade in gently over first 60 frames */
    const fadeIn  = Math.min(1, life / 60);
    /* Fade out when near top */
    const fadeOut = Math.min(1, Math.max(0, (y + r * 2) / (r * 3)));
    const masterAlpha = fadeIn * fadeOut;
    if (masterAlpha <= 0) return;

    ctx.save();
    ctx.globalAlpha = masterAlpha;

    /* ── 1. Thin iridescent outer ring ── */
    const ring = ctx.createLinearGradient(x - r, y - r, x + r, y + r);
    ring.addColorStop(0.00, `hsla(${hueBase},        90%, 85%, 1.0)`);
    ring.addColorStop(0.20, `hsla(${hueBase + 50},   95%, 80%, 0.9)`);
    ring.addColorStop(0.45, `hsla(${hueBase + 130},  90%, 75%, 1.0)`);
    ring.addColorStop(0.70, `hsla(${hueBase + 200},  95%, 82%, 0.85)`);
    ring.addColorStop(1.00, `hsla(${hueBase + 310},  88%, 88%, 1.0)`);

    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.strokeStyle = ring;
    ctx.lineWidth   = Math.max(1.5, r * 0.0005);
    ctx.stroke();

    /* ── 2. Inner body — clear with faint cool tint ── */
    const body = ctx.createRadialGradient(x - r * 0.25, y - r * 0.28, r * 0.02, x, y, r * 0.98);
    body.addColorStop(0.00, 'rgba(255,255,255, 0.30)');
    body.addColorStop(0.30, 'rgba(230,245,255, 0.12)');
    body.addColorStop(0.70, 'rgba(210,235,255, 0.06)');
    body.addColorStop(1.00, 'rgba(200,225,255, 0.02)');

    ctx.beginPath();
    ctx.arc(x, y, r * 0.97, 0, Math.PI * 2);
    ctx.fillStyle = body;
    ctx.fill();

    /* ── 3. Large bright top-left specular ── */
    const spec1 = ctx.createRadialGradient(
      x - r * 0.36, y - r * 0.36, 0,
      x - r * 0.36, y - r * 0.36, r * 0.52
    );
    spec1.addColorStop(0.00, 'rgba(255,255,255, 0.92)');
    spec1.addColorStop(0.30, 'rgba(255,255,255, 0.45)');
    spec1.addColorStop(0.70, 'rgba(255,255,255, 0.12)');
    spec1.addColorStop(1.00, 'rgba(255,255,255, 0.00)');

    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fillStyle = spec1;
    ctx.fill();

    /* ── 4. Small secondary bottom-right highlight ── */
    const spec2 = ctx.createRadialGradient(
      x + r * 0.32, y + r * 0.32, 0,
      x + r * 0.32, y + r * 0.32, r * 0.26
    );
    spec2.addColorStop(0.00, 'rgba(255,255,255, 0.55)');
    spec2.addColorStop(0.60, 'rgba(255,255,255, 0.12)');
    spec2.addColorStop(1.00, 'rgba(255,255,255, 0.00)');

    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fillStyle = spec2;
    ctx.fill();

    /* ── 5. Thin inner rim for depth ── */
    ctx.beginPath();
    ctx.arc(x, y, r * 0.88, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(255,255,255, 0.18)';
    ctx.lineWidth   = Math.max(0.5, r * 0.018);
    ctx.stroke();

    ctx.restore();
  }

  function loop() {
    ctx.clearRect(0, 0, W, H);

    for (let i = 0; i < bubbles.length; i++) {
      const b = bubbles[i];
      b.life += 1;
      b.x += b.vx + Math.sin(b.life * b.wobbleSpeed + b.wobbleOffset) * b.wobbleAmp;
      b.y += b.vy;

      drawBubble(b);

      if (b.y + b.r < -10) {
        bubbles[i] = makeBubble(true);
      }
    }

    /* Spawn new bubbles up to max 42 */
    if (bubbles.length < 42 && Math.random() < 0.03) {
      bubbles.push(makeBubble(true));
    }

    requestAnimationFrame(loop);
  }

  loop();
})();
