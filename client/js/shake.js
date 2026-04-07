const ShakeDetection = {
  x: 0,
  y: 0,
  z: 0,
  lastUpdate: 0,
  lastShake: 0,
  shakeThreshold: 15,
  shakeInterval: 1000,
  enabled: false,

  init() {
    const settings = App.getUserSettings();
    if (settings.shakeDetection === false) {
      this.disable();
      return;
    }
    this.enable();
  },

  enable() {
    if (this.enabled) return;
    
    if (typeof DeviceMotionEvent !== 'undefined') {
      if (typeof DeviceMotionEvent.requestPermission === 'function') {
        document.addEventListener('click', () => {
          DeviceMotionEvent.requestPermission()
            .then(response => {
              if (response === 'granted') {
                this.startListening();
              }
            })
            .catch(console.error);
        }, { once: true });
      } else {
        this.startListening();
      }
    }
  },

  startListening() {
    this.enabled = true;
    window.addEventListener('devicemotion', this.handleMotion.bind(this));
    console.log('Shake detection enabled');
  },

  disable() {
    this.enabled = false;
    window.removeEventListener('devicemotion', this.handleMotion.bind(this));
  },

  handleMotion(event) {
    if (!this.enabled) return;

    const now = Date.now();
    
    if ((now - this.lastUpdate) > 100) {
      const acceleration = event.accelerationIncludingGravity;
      
      if (!acceleration) return;

      const deltaX = Math.abs(acceleration.x - this.x);
      const deltaY = Math.abs(acceleration.y - this.y);
      const deltaZ = Math.abs(acceleration.z - this.z);

      this.x = acceleration.x;
      this.y = acceleration.y;
      this.z = acceleration.z;

      if ((deltaX + deltaY + deltaZ) > this.shakeThreshold) {
        if ((now - this.lastShake) > this.shakeInterval) {
          this.lastShake = now;
          this.triggerSOS();
        }
      }

      this.lastUpdate = now;
    }
  },

  triggerSOS() {
    App.vibrate([200, 100, 200]);
    console.log('Shake detected - triggering SOS');
    
    if (window.SOS) {
      window.SOS.triggerSOS('shake');
    }
  }
};

window.shakeDetection = ShakeDetection;

document.addEventListener('DOMContentLoaded', () => {
  ShakeDetection.init();
});
