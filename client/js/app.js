const API_BASE = 'http://localhost:5000/api';

const App = {
  init() {
    this.setupNavigation();
    this.loadUserSettings();
    this.setupEventListeners();
  },

  setupNavigation() {
    const hamburger = document.querySelector('.hamburger');
    const navLinks = document.querySelector('.nav-links');

    if (hamburger && navLinks) {
      hamburger.addEventListener('click', () => {
        hamburger.classList.toggle('active');
        navLinks.classList.toggle('show');
      });
    }
  },

  loadUserSettings() {
    const settings = localStorage.getItem('rakshak_settings');
    if (settings) {
      const parsed = JSON.parse(settings);
      Object.keys(parsed).forEach(key => {
        const input = document.getElementById(key);
        if (input) {
          if (input.type === 'checkbox') {
            input.checked = parsed[key];
          } else {
            input.value = parsed[key];
          }
        }
      });
    }
  },

  saveUserSettings(settings) {
    localStorage.setItem('rakshak_settings', JSON.stringify(settings));
  },

  setupEventListeners() {
    const settingsForm = document.getElementById('settingsForm');
    if (settingsForm) {
      settingsForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const formData = new FormData(settingsForm);
        const settings = {
          userName: formData.get('userName'),
          emergencyContact: formData.get('emergencyContact'),
          shakeDetection: formData.get('shakeDetection') === 'on',
          tapDetection: formData.get('tapDetection') === 'on',
          tapCount: parseInt(formData.get('tapCount')),
          emergencyNumber: formData.get('emergencyNumber')
        };
        this.saveUserSettings(settings);
        this.showNotification('Settings saved successfully!');
      });
    }

    const testSosBtn = document.getElementById('testSos');
    if (testSosBtn) {
      testSosBtn.addEventListener('click', () => {
        this.showNotification('Testing SOS functionality...', 'warning');
        setTimeout(() => {
          this.showNotification('SOS Test Mode - No actual alert sent', 'info');
        }, 1000);
      });
    }
  },

  showNotification(message, type = 'success') {
    const notification = document.createElement('div');
    notification.className = `notification notification-${type}`;
    notification.textContent = message;
    notification.style.cssText = `
      position: fixed;
      top: 80px;
      right: 20px;
      padding: 1rem 1.5rem;
      background: ${type === 'success' ? 'var(--success)' : type === 'warning' ? 'var(--secondary)' : 'var(--primary)'};
      color: white;
      border-radius: var(--radius-sm);
      z-index: 1000;
      animation: slideIn 0.3s ease;
    `;
    document.body.appendChild(notification);
    setTimeout(() => {
      notification.remove();
    }, 3000);
  },

  getUserSettings() {
    const settings = localStorage.getItem('rakshak_settings');
    return settings ? JSON.parse(settings) : {
      userName: '',
      emergencyContact: '112',
      shakeDetection: true,
      tapDetection: true,
      tapCount: 4,
      emergencyNumber: '112'
    };
  },

  formatTimestamp(date) {
    return new Date(date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  },

  vibrate(pattern) {
    if (navigator.vibrate) {
      navigator.vibrate(pattern);
    }
  }
};

document.addEventListener('DOMContentLoaded', () => {
  App.init();
});
