const SOS = {
  currentLocation: null,
  isActive: false,
  countdown: null,

  init() {
    this.sosBtn = document.getElementById('sosBtn');
    this.callBtn = document.getElementById('callEmergency');
    this.shareBtn = document.getElementById('shareLocation');
    this.alertModal = document.getElementById('alertModal');
    this.cancelBtn = document.getElementById('cancelAlert');
    this.tapCountEl = document.getElementById('tapCount');

    this.setupEventListeners();
    this.fetchLocation();
  },

  setupEventListeners() {
    if (this.sosBtn) {
      this.sosBtn.addEventListener('click', () => this.triggerSOS('manual'));
    }

    if (this.callBtn) {
      this.callBtn.addEventListener('click', () => this.callEmergency());
    }

    if (this.shareBtn) {
      this.shareBtn.addEventListener('click', () => this.shareLocation());
    }

    if (this.cancelBtn) {
      this.cancelBtn.addEventListener('click', () => this.cancelAlert());
    }

    document.addEventListener('click', (e) => {
      if (e.target.closest('.navbar') || e.target.closest('.floating-sos')) return;
      if (window.tapDetection) {
        window.tapDetection.recordTap();
      }
    });
  },

  async triggerSOS(triggerType) {
    if (this.isActive) return;

    this.isActive = true;
    this.triggerType = triggerType;

    App.vibrate([200, 100, 200, 100, 200]);

    if (this.sosBtn) {
      this.sosBtn.classList.add('active');
    }

    await this.fetchLocation();

    this.showAlertModal();

    try {
      const userSettings = App.getUserSettings();
      const response = await Api.createAlert({
        userName: userSettings.userName || 'Anonymous',
        latitude: this.currentLocation?.lat || 0,
        longitude: this.currentLocation?.lng || 0,
        address: this.currentLocation?.address || '',
        triggerType: triggerType
      });

      console.log('Alert created:', response.data);
    } catch (error) {
      console.error('Failed to create alert:', error);
    }

    this.startCountdown();
  },

  showAlertModal() {
    if (this.alertModal) {
      this.alertModal.classList.add('show');
    }
  },

  hideAlertModal() {
    if (this.alertModal) {
      this.alertModal.classList.remove('show');
    }
  },

  startCountdown() {
    let count = 3;
    const countdownEl = document.getElementById('countdown');
    
    this.countdown = setInterval(() => {
      countdownEl.textContent = count;
      App.vibrate(100);
      
      if (count <= 0) {
        this.clearCountdown();
        this.callEmergency();
      }
      count--;
    }, 1000);
  },

  clearCountdown() {
    if (this.countdown) {
      clearInterval(this.countdown);
      this.countdown = null;
    }
  },

  cancelAlert() {
    this.clearCountdown();
    this.isActive = false;
    this.hideAlertModal();
    
    if (this.sosBtn) {
      this.sosBtn.classList.remove('active');
    }

    if (window.tapDetection) {
      window.tapDetection.reset();
    }
  },

  callEmergency() {
    const userSettings = App.getUserSettings();
    const emergencyNumber = userSettings.emergencyNumber || '112';
    
    window.location.href = `tel:${emergencyNumber}`;
  },

  async shareLocation() {
    if (!this.currentLocation) {
      await this.fetchLocation();
    }

    if (this.currentLocation) {
      const locationUrl = `https://www.google.com/maps?q=${this.currentLocation.lat},${this.currentLocation.lng}`;
      
      if (navigator.share) {
        try {
          await navigator.share({
            title: 'My Location - Rakshak',
            text: `Emergency! My current location: ${this.currentLocation.address || 'Lat: ' + this.currentLocation.lat + ', Lng: ' + this.currentLocation.lng}`,
            url: locationUrl
          });
        } catch (error) {
          this.copyToClipboard(locationUrl);
        }
      } else {
        this.copyToClipboard(locationUrl);
      }
    }
  },

  copyToClipboard(text) {
    navigator.clipboard.writeText(text).then(() => {
      App.showNotification('Location copied to clipboard!');
    }).catch(() => {
      App.showNotification('Could not copy location', 'warning');
    });
  },

  async fetchLocation() {
    const locationDisplay = document.querySelector('.location-text');
    
    if (!navigator.geolocation) {
      if (locationDisplay) {
        locationDisplay.textContent = 'Geolocation not supported';
        locationDisplay.classList.add('error');
      }
      return;
    }

    if (locationDisplay) {
      locationDisplay.textContent = 'Fetching location...';
    }

    try {
      const position = await new Promise((resolve, reject) => {
        navigator.geolocation.getCurrentPosition(resolve, reject, {
          enableHighAccuracy: true,
          timeout: 10000,
          maximumAge: 0
        });
      });

      this.currentLocation = {
        lat: position.coords.latitude,
        lng: position.coords.longitude,
        accuracy: position.coords.accuracy
      };

      if (locationDisplay) {
        locationDisplay.textContent = `Lat: ${this.currentLocation.lat.toFixed(4)}, Lng: ${this.currentLocation.lng.toFixed(4)}`;
        locationDisplay.classList.add('success');
      }

      if (this.callBtn) this.callBtn.disabled = false;
      if (this.shareBtn) this.shareBtn.disabled = false;

    } catch (error) {
      console.error('Location error:', error);
      if (locationDisplay) {
        locationDisplay.textContent = 'Location unavailable';
        locationDisplay.classList.add('error');
      }
    }
  },

  reset() {
    this.isActive = false;
    this.currentLocation = null;
    this.clearCountdown();
    this.hideAlertModal();
    
    if (this.sosBtn) {
      this.sosBtn.classList.remove('active');
    }
  }
};

document.addEventListener('DOMContentLoaded', () => {
  SOS.init();
});
