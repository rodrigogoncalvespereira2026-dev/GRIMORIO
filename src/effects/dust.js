const REDUCED = window.matchMedia('(prefers-reduced-motion: reduce)');

export class DustField {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.w = 0;
    this.h = 0;
    this.dpr = 1;
    this.motes = [];
    this.sparks = [];
    this.last = 0;
    this.raf = 0;
    this.running = false;
    this.sprite = this.createSprite();
    this.tick = this.tick.bind(this);

    this.resize = this.resize.bind(this);
    window.addEventListener('resize', this.resize);

    document.addEventListener('visibilitychange', () => {
      if (document.hidden) this.stopLoop();
      else if (this.running) this.startLoop();
    });
  }

  createSprite() {
    const size = 64;
    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d');
    const gradient = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
    gradient.addColorStop(0, 'rgba(255,240,202,1)');
    gradient.addColorStop(0.22, 'rgba(246,212,146,.85)');
    gradient.addColorStop(0.55, 'rgba(216,160,76,.22)');
    gradient.addColorStop(1, 'rgba(216,160,76,0)');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, size, size);
    return canvas;
  }

  resize() {
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.w = window.innerWidth;
    this.h = window.innerHeight;
    this.canvas.width = Math.round(this.w * this.dpr);
    this.canvas.height = Math.round(this.h * this.dpr);
    this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);

    this.seed();

    if (REDUCED.matches) this.paintStatic();
  }

  seed() {
    const count = Math.round(Math.min(85, Math.max(26, (this.w * this.h) / 26000)));
    this.motes = Array.from({ length: count }, () => this.makeMote(true));
  }

  makeMote(anywhere) {
    return {
      x: Math.random() * this.w,
      y: anywhere ? Math.random() * this.h : this.h + 24,
      size: 1 + Math.random() * 3.6,
      speed: 6 + Math.random() * 16,
      drift: 4 + Math.random() * 12,
      alpha: 0.14 + Math.random() * 0.46,
      phase: Math.random() * Math.PI * 2,
      twinkle: 0.5 + Math.random() * 1.8,
    };
  }

  start() {
    this.resize();
    this.running = true;
    this.startLoop();
  }

  startLoop() {
    if (REDUCED.matches) return;
    cancelAnimationFrame(this.raf);
    this.last = performance.now();
    this.raf = requestAnimationFrame(this.tick);
  }

  stopLoop() {
    cancelAnimationFrame(this.raf);
  }

  paintStatic() {
    this.ctx.clearRect(0, 0, this.w, this.h);
    for (const mote of this.motes) this.drawMote(mote, mote.alpha);
  }

  drawMote(mote, alpha) {
    const scale = mote.size * 5;
    this.ctx.globalAlpha = Math.max(0, Math.min(1, alpha));
    this.ctx.drawImage(
      this.sprite,
      mote.x - scale / 2,
      mote.y - scale / 2,
      scale,
      scale
    );
  }

  tick(now) {
    const dt = Math.min((now - this.last) / 1000, 0.05) || 0;
    this.last = now;

    const ctx = this.ctx;
    ctx.clearRect(0, 0, this.w, this.h);

    for (const mote of this.motes) {
      mote.y -= mote.speed * dt;
      mote.x += Math.sin(now / 4200 + mote.phase) * mote.drift * dt;
      if (mote.y < -30 || mote.x < -40 || mote.x > this.w + 40) {
        const fresh = this.makeMote(false);
        Object.assign(mote, fresh, { x: Math.random() * this.w });
      }
      const shimmer = 0.72 + Math.sin(now / 1100 * mote.twinkle + mote.phase) * 0.28;
      this.drawMote(mote, mote.alpha * shimmer);
    }

    for (let i = this.sparks.length - 1; i >= 0; i -= 1) {
      const spark = this.sparks[i];
      spark.life -= dt;
      if (spark.life <= 0) {
        this.sparks.splice(i, 1);
        continue;
      }
      spark.vy += 16 * dt;
      spark.x += spark.vx * dt;
      spark.y += spark.vy * dt;
      const fade = Math.min(1, spark.life / spark.maxLife);
      this.drawMote({ x: spark.x, y: spark.y, size: spark.size }, fade * 0.9);
    }

    this.ctx.globalAlpha = 1;
    this.raf = requestAnimationFrame(this.tick);
  }

  burst(x, y, count = 42) {
    if (REDUCED.matches) return;
    for (let i = 0; i < count; i += 1) {
      const angle = Math.random() * Math.PI * 2;
      const power = 24 + Math.random() * 110;
      const life = 1.1 + Math.random() * 1.7;
      this.sparks.push({
        x,
        y: y + (Math.random() - 0.5) * 60,
        vx: Math.cos(angle) * power,
        vy: Math.sin(angle) * power * 0.7 - 30,
        size: 1.4 + Math.random() * 3.2,
        life,
        maxLife: life,
      });
    }
  }
}
