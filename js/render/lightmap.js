/* Low-resolution GPU-upscaled dynamic ambient lightmap (zero shadowBlur cost) */

export class DynamicLightmap {
  constructor() {
    this.canvas = document.createElement('canvas');
    this.canvas.width = 48;
    this.canvas.height = 64;
    this.ctx = this.canvas.getContext('2d');
  }

  render(targetCtx, rect, run, settings, isLight) {
    if (!run || !settings.dynamicGlow || settings.graphicsPreset === 'performance' || isLight) return;
    const lw = this.canvas.width;
    const lh = this.canvas.height;
    const g = this.ctx;

    g.globalCompositeOperation = 'source-over';
    g.clearRect(0, 0, lw, lh);

    /* Accumulate brick light */
    g.globalAlpha = 0.26;
    for (let i = 0; i < run.bricks.length; i++) {
      const b = run.bricks[i];
      if (!b.alive) continue;
      g.fillStyle = b.isBomb ? '#ff6b35' : b.color;
      g.fillRect(b.x * lw - 0.6, b.y * lh - 0.6, b.w * lw + 1.2, b.h * lh + 1.2);
    }

    /* Accumulate ball glows */
    g.globalAlpha = 0.55;
    for (let i = 0; i < run.balls.length; i++) {
      const ball = run.balls[i];
      g.fillStyle = ball.color === '#ffffff' ? '#a8c7fa' : ball.color;
      g.beginPath();
      g.arc(ball.x * lw, ball.y * lh, 4.2, 0, Math.PI * 2);
      g.fill();
    }

    /* Accumulate sampled coin shimmer */
    g.globalAlpha = 0.25;
    const stride = run.coins.length > 180 ? 3 : 1;
    for (let i = 0; i < run.coins.length; i += stride) {
      const c = run.coins[i];
      g.fillStyle = c.color;
      g.fillRect(c.x * lw - 1, c.y * lh - 1, 2.2, 2.2);
    }

    /* Single upscaled additive blit */
    targetCtx.save();
    targetCtx.beginPath();
    targetCtx.roundRect(rect.x, rect.y, rect.w, rect.h, Math.max(14, Math.min(rect.w, rect.h) * 0.032));
    targetCtx.clip();
    targetCtx.globalCompositeOperation = 'lighter';
    targetCtx.globalAlpha = 0.34;
    targetCtx.imageSmoothingEnabled = true;
    targetCtx.drawImage(this.canvas, rect.x, rect.y, rect.w, rect.h);
    targetCtx.restore();
  }
}
