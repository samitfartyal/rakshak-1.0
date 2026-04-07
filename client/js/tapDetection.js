const TapDetection = {
  tapCount: 0,
  lastTapTime: 0,
  tapTimeout: null,
  requiredTaps: 4,
  timeWindow: 1000,

  init() {
    const settings = App.getUserSettings();
    this.requiredTaps = settings.tapCount || 4;
    
    if (settings.tapDetection === false) {
      this.disable();
    }
  },

  enable() {
    this.enabled = true;
    document.addEventListener('touchstart', this.handleTap.bind(this));
    document.addEventListener('click', this.handleTap.bind(this));
  },

  disable() {
    this.enabled = false;
    this.reset();
  },

  handleTap(event) {
    const settings = App.getUserSettings();
    if (settings.tapDetection === false) return;

    const now = Date.now();
    
    if (now - this.lastTapTime > this.timeWindow) {
      this.tapCount = 0;
    }

    this.tapCount++;
    this.lastTapTime = now;

    const tapCountEl = document.getElementById('tapCount');
    if (tapCountEl) {
      tapCountEl.textContent = this.tapCount;
    }

    App.vibrate(50);

    if (this.tapTimeout) {
      clearTimeout(this.tapTimeout);
    }

    this.tapTimeout = setTimeout(() => {
      if (this.tapCount < this.requiredTaps) {
        this.reset();
      }
    }, this.timeWindow);

    if (this.tapCount >= this.requiredTaps) {
      this.triggerSOS();
    }
  },

  recordTap() {
    this.handleTap();
  },

  triggerSOS() {
    this.reset();
    if (window.SOS) {
      window.SOS.triggerSOS('tap');
    }
  },

  reset() {
    this.tapCount = 0;
    const tapCountEl = document.getElementById('tapCount');
    if (tapCountEl) {
      tapCountEl.textContent = '0';
    }
  }
};

window.tapDetection = TapDetection;

document.addEventListener('DOMContentLoaded', () => {
  TapDetection.init();
  TapDetection.enable();
});
