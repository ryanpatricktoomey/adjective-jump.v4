// ============================================================
// BUTTON UTILITY — AJ.makeBtn(scene, x, y, label, opts, cb)
//
// AJ.Button is a Container subclass — the hit area is a
// centered Rectangle(-w/2, -h/2, w, h) that exactly matches
// the visible background. No Zone required; no offset bugs.
//
// opts: { width, height, color, bgColor, fontSize, radius,
//         depth, silent, fontStyle }
// Returns: { label (Text), destroy(), setDepth(n) }
//
// AJ.DEBUG_BTN = true  →  draws red hit-area outline
// ============================================================
window.AJ = window.AJ || {};

AJ.DEBUG_BTN = false;

AJ.Button = class Button extends Phaser.GameObjects.Container {
  constructor(scene, x, y, label, opts, cb) {
    super(scene, x, y);

    opts = opts || {};
    const w     = opts.width    || 220;
    const h     = Math.max(opts.height || 48, 44);
    const color = opts.color    !== undefined ? opts.color   : 0x4ecdc4;
    const bgCol = opts.bgColor  !== undefined ? opts.bgColor : 0x12122a;
    const fs    = opts.fontSize || '16px';
    const r     = opts.radius   || 12;

    // Background graphics (local coords, centered on 0,0)
    this._gfx = scene.add.graphics();
    this._color  = color;
    this._bgCol  = bgCol;
    this._w = w;
    this._h = h;
    this._r = r;

    this._paint(false);

    // Label text (centered)
    this._txt = scene.add.text(0, 0, label, {
      fontSize: fs,
      fontFamily: 'Segoe UI Emoji, Apple Color Emoji, Segoe UI, Arial, sans-serif',
      fontStyle: opts.fontStyle || 'bold',
      color: Phaser.Display.Color.IntegerToColor(color).rgba,
      align: 'center',
    }).setOrigin(0.5);

    this.add([this._gfx, this._txt]);

    // Debug overlay
    if (AJ.DEBUG_BTN) {
      const dbg = scene.add.graphics();
      dbg.lineStyle(2, 0xff0000, 1);
      dbg.strokeRect(-w / 2, -h / 2, w, h);
      this.add(dbg);
    }

    // Hit area centered on container origin — matches visual exactly
    this.setSize(w, h);
    this.setInteractive(
      new Phaser.Geom.Rectangle(-w / 2, -h / 2, w, h),
      Phaser.Geom.Rectangle.Contains
    );

    if (opts.depth !== undefined) this.setDepth(opts.depth);

    // Hover / press events
    this.on('pointerover',  () => this._paint(true));
    this.on('pointerout',   () => this._paint(false));
    this.on('pointerdown',  () => {
      if (!opts.silent) AJ.audio?.playMenuClick?.();
      if (cb) cb();
      scene.tweens.add({
        targets: this._txt,
        scaleX: 0.91, scaleY: 0.91,
        duration: 60, yoyo: true, ease: 'Power2',
      });
    });

    scene.add.existing(this);
  }

  _paint(hover) {
    const { _gfx: g, _color: col, _bgCol: bg, _w: w, _h: h, _r: r } = this;
    g.clear();
    g.fillStyle(hover ? col : bg, hover ? 0.2 : 1);
    g.fillRoundedRect(-w / 2, -h / 2, w, h, r);
    g.lineStyle(hover ? 2.5 : 2, col, hover ? 1 : 0.65);
    g.strokeRoundedRect(-w / 2, -h / 2, w, h, r);
  }

  get label() { return this._txt; }

  destroy(fromScene) {
    super.destroy(fromScene);
  }
};

// ── Factory (drop-in replacement for old AJ.makeBtn) ─────────
AJ.makeBtn = function (scene, x, y, label, opts, cb) {
  const btn = new AJ.Button(scene, x, y, label, opts, cb);
  return {
    label:    btn._txt,
    destroy() { try { btn.destroy(); } catch (_) {} },
    setDepth(d) { btn.setDepth(d); return this; },
  };
};
