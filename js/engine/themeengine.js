/* Material 3 Expressive dynamic tonal palette synthesizer */

(() => {
  const BZ = (window.BZ = window.BZ || {});

  function hsl(h, s, l) {
    const hue = ((h % 360) + 360) % 360;
    return `hsl(${Math.round(hue)} ${Math.round(s)}% ${Math.round(l)}%)`;
  }

  function hsla(h, s, l, a) {
    const hue = ((h % 360) + 360) % 360;
    return `hsla(${Math.round(hue)} ${Math.round(s)}% ${Math.round(l)}% / ${a})`;
  }

  function applyTheme(settings) {
    const root = document.documentElement;
    const h = Number(settings.customHue) || 222;
    const chroma = Math.max(0, Math.min(28, Number(settings.customChroma ?? 16)));
    const sat = Math.min(95, chroma * 4.4);
    const neutralSat = Math.min(26, chroma * 1.15);
    const surface = settings.surfaceMode || 'amoled';
    const tertHue = (h + 62) % 360;

    root.dataset.surface = surface;
    root.dataset.shape = settings.shapeStyle || 'expressive';
    root.dataset.contrast = settings.highContrast ? 'high' : 'normal';
    root.dataset.motion = settings.motionMode || 'standard';
    root.style.setProperty('--touch-zone-height', `${settings.touchZoneHeight || 92}px`);

    const set = (k, v) => root.style.setProperty(k, v);

    if (surface === 'light') {
      root.style.colorScheme = 'light';
      set('--md-surface-bg', hsl(h, neutralSat * 0.7, 96));
      set('--md-surface-0', hsl(h, neutralSat * 0.7, 94));
      set('--md-surface-1', hsl(h, neutralSat * 0.6, 98));
      set('--md-surface-2', hsl(h, neutralSat * 0.8, 92));
      set('--md-surface-3', hsl(h, neutralSat * 0.9, 88));
      set('--md-surface-4', hsl(h, neutralSat * 0.95, 83));
      set('--md-surface-5', hsl(h, neutralSat, 76));
      set('--md-scrim', 'rgba(15, 20, 32, 0.45)');
      set('--md-on-surface', hsl(h, neutralSat * 0.8, 11));
      set('--md-on-surface-var', hsl(h, neutralSat * 0.6, 32));
      set('--md-on-surface-muted', hsl(h, neutralSat * 0.5, 48));
      set('--md-outline', hsla(h, neutralSat + 10, 28, 0.28));
      set('--md-outline-subtle', hsla(h, neutralSat + 10, 28, 0.12));

      set('--md-primary', hsl(h, sat, 40));
      set('--md-on-primary', '#ffffff');
      set('--md-primary-container', hsl(h, Math.min(92, sat + 8), 87));
      set('--md-on-primary-container', hsl(h, sat, 16));

      set('--md-secondary', hsl(h, sat * 0.45, 38));
      set('--md-on-secondary', '#ffffff');
      set('--md-secondary-container', hsl(h, sat * 0.45, 88));
      set('--md-on-secondary-container', hsl(h, sat * 0.45, 18));

      set('--md-tertiary', hsl(tertHue, sat * 0.85, 42));
      set('--md-on-tertiary', '#ffffff');
      set('--md-tertiary-container', hsl(tertHue, sat * 0.8, 88));
      set('--md-on-tertiary-container', hsl(tertHue, sat * 0.85, 18));

      set('--md-success', '#117a46');
      set('--md-success-container', '#d4f6e3');
      set('--md-warning', '#9a6000');
      set('--md-warning-container', '#ffebc2');
      set('--md-error', '#b81d34');
      set('--md-error-container', '#ffd9de');
    } else {
      root.style.colorScheme = 'dark';
      const isAmoled = surface === 'amoled';
      set('--md-surface-bg', isAmoled ? '#000000' : hsl(h, neutralSat, 6));
      set('--md-surface-0', isAmoled ? hsl(h, neutralSat, 3) : hsl(h, neutralSat, 8));
      set('--md-surface-1', isAmoled ? hsl(h, neutralSat, 6) : hsl(h, neutralSat, 11));
      set('--md-surface-2', isAmoled ? hsl(h, neutralSat, 10) : hsl(h, neutralSat, 15));
      set('--md-surface-3', isAmoled ? hsl(h, neutralSat, 15) : hsl(h, neutralSat, 20));
      set('--md-surface-4', isAmoled ? hsl(h, neutralSat, 20) : hsl(h, neutralSat, 25));
      set('--md-surface-5', isAmoled ? hsl(h, neutralSat, 26) : hsl(h, neutralSat, 32));
      set('--md-scrim', 'rgba(2, 4, 10, 0.78)');
      set('--md-on-surface', hsl(h, neutralSat * 0.5, 95));
      set('--md-on-surface-var', hsl(h, neutralSat * 0.65, 74));
      set('--md-on-surface-muted', hsl(h, neutralSat * 0.5, 52));
      set('--md-outline', hsla(h, Math.max(18, sat * 0.75), 76, 0.24));
      set('--md-outline-subtle', hsla(h, Math.max(18, sat * 0.75), 76, 0.1));

      set('--md-primary', hsl(h, Math.min(96, sat + 10), 80));
      set('--md-on-primary', hsl(h, sat, 14));
      set('--md-primary-container', hsl(h, sat * 0.72, 24));
      set('--md-on-primary-container', hsl(h, Math.min(95, sat + 8), 91));

      set('--md-secondary', hsl(h, sat * 0.48, 78));
      set('--md-on-secondary', hsl(h, sat * 0.4, 16));
      set('--md-secondary-container', hsl(h, sat * 0.42, 20));
      set('--md-on-secondary-container', hsl(h, sat * 0.48, 89));

      set('--md-tertiary', hsl(tertHue, Math.min(94, sat + 6), 83));
      set('--md-on-tertiary', hsl(tertHue, sat, 17));
      set('--md-tertiary-container', hsl(tertHue, sat * 0.65, 24));
      set('--md-on-tertiary-container', hsl(tertHue, sat, 92));

      set('--md-success', '#7de3ad');
      set('--md-success-container', '#113524');
      set('--md-warning', '#ffd269');
      set('--md-warning-container', '#3b2b0a');
      set('--md-error', '#ff8a96');
      set('--md-error-container', '#47131e');
    }

    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) {
      meta.setAttribute('content', surface === 'light' ? '#eef2fa' : '#000000');
    }
  }

  function getCanvasPalette(settings) {
    const h = Number(settings.customHue) || 218;
    const surface = settings.surfaceMode || 'amoled';
    if (surface === 'light') {
      return {
        bg: hsl(h, 14, 95),
        rail: hsla(h, 25, 25, 0.2),
        paddle: hsl(h, 68, 38),
        paddleText: '#ffffff',
        ball: '#141824',
        ballStroke: hsl(h, 68, 38),
        text: '#101524',
        isLight: true
      };
    }
    const isAmoled = surface === 'amoled';
    return {
      bg: isAmoled ? '#000000' : hsl(h, 16, 7),
      rail: hsla(h, 24, 72, 0.22),
      paddle: '#f2f5fa',
      paddleText: '#0a0d14',
      ball: '#ffffff',
      ballStroke: hsl(h, 55, 76),
      text: '#eef2f9',
      isLight: false
    };
  }

  Object.assign(BZ, { applyTheme, getCanvasPalette });
})();
