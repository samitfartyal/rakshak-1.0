const ParentPortal = {
  images: [],
  location: null,

  init() {
    this.form = document.getElementById('missingChildForm');
    this.imageInput = document.getElementById('childImages');
    this.imagePreview = document.getElementById('imagePreview');
    this.imagePreviewBox = document.getElementById('imagePreviewBox');
    this.locationBtn = document.getElementById('getLocation');
    this.openCameraBtn = document.getElementById('openCameraBtn');
    this.uploadFileBtn = document.getElementById('uploadFileBtn');
    
    this.setupEventListeners();
  },

  setupEventListeners() {
    if (this.form) {
      this.form.addEventListener('submit', (e) => this.handleSubmit(e));
    }

    if (this.imageInput) {
      this.imageInput.addEventListener('change', (e) => this.handleImageUpload(e));
    }

    if (this.openCameraBtn) {
      this.openCameraBtn.addEventListener('click', () => this.openCamera());
    }

    if (this.uploadFileBtn) {
      this.uploadFileBtn.addEventListener('click', () => this.openFilePicker());
    }

    if (this.imagePreviewBox) {
      this.imagePreviewBox.addEventListener('click', () => this.openCamera());
    }

    if (this.locationBtn) {
      this.locationBtn.addEventListener('click', () => this.getLocation());
    }
  },

  openCamera() {
    this.imageInput.setAttribute('capture', 'environment');
    this.imageInput.click();
  },

  openFilePicker() {
    this.imageInput.removeAttribute('capture');
    this.imageInput.click();
  },

  handleImageUpload(event) {
    const files = Array.from(event.target.files);
    if (files.length + this.images.length > 3) {
      alert('Maximum 3 images allowed');
      return;
    }

    files.forEach((file, index) => {
      const reader = new FileReader();
      reader.onload = (e) => {
        this.images.push(e.target.result);
        this.renderPreviews();
      };
      reader.readAsDataURL(file);
    });

    this.imageInput.value = '';
  },

  removeImage(index) {
    this.images.splice(index, 1);
    this.renderPreviews();
  },

  renderPreviews() {
    if (this.images.length > 0 && this.imagePreviewBox) {
      this.imagePreviewBox.innerHTML = `
        <img src="${this.images[0]}" alt="Child Photo" class="preview-img">
      `;
      this.imagePreviewBox.classList.add('has-image');
    } else if (this.imagePreviewBox) {
      this.imagePreviewBox.innerHTML = `
        <span class="preview-icon">📷</span>
        <p class="preview-text">Tap to capture or upload photos</p>
      `;
      this.imagePreviewBox.classList.remove('has-image');
    }

    if (this.imagePreview) {
      this.imagePreview.innerHTML = this.images.map((img, index) => `
        <div class="preview-image">
          <img src="${img}" alt="Child Image ${index + 1}">
          <button type="button" onclick="ParentPortal.removeImage(${index})">×</button>
        </div>
      `).join('');
    }
  },

  getLocation() {
    if (!navigator.geolocation) {
      alert('Geolocation not supported');
      return;
    }

    this.locationBtn.textContent = 'Getting location...';
    
    navigator.geolocation.getCurrentPosition(
      (position) => {
        document.getElementById('lastSeenLat').value = position.coords.latitude.toFixed(6);
        document.getElementById('lastSeenLng').value = position.coords.longitude.toFixed(6);
        this.location = {
          latitude: position.coords.latitude,
          longitude: position.coords.longitude
        };
        this.locationBtn.textContent = '✓ Location Captured';
      },
      (error) => {
        alert('Could not get location: ' + error.message);
        this.locationBtn.textContent = '📍 Get Current Location';
      }
    );
  },

  async handleSubmit(event) {
    event.preventDefault();

    if (this.images.length === 0) {
      alert('Please upload at least one photo of the child');
      return;
    }

    const formData = {
      name: document.getElementById('name').value,
      age: parseInt(document.getElementById('age').value),
      gender: document.getElementById('gender').value,
      dateMissing: document.getElementById('dateMissing').value,
      images: this.images,
      lastSeenLocation: {
        address: document.getElementById('lastSeenAddress').value,
        latitude: parseFloat(document.getElementById('lastSeenLat').value) || null,
        longitude: parseFloat(document.getElementById('lastSeenLng').value) || null
      },
      clothingDescription: document.getElementById('clothingDescription').value,
      uniqueIdentifiers: document.getElementById('uniqueIdentifiers').value,
      parentName: document.getElementById('parentName').value,
      phoneNumber: document.getElementById('phoneNumber').value,
      alternateContact: document.getElementById('alternateContact').value,
      address: document.getElementById('address').value,
      additionalNotes: document.getElementById('additionalNotes').value
    };

    try {
      const response = await Api.request('/parent', {
        method: 'POST',
        body: JSON.stringify(formData)
      });

      this.showSuccess(response.data.caseId);
    } catch (error) {
      alert('Error submitting report: ' + error.message);
    }
  },

  showSuccess(caseId) {
    document.getElementById('missingChildForm').classList.add('hidden');
    document.getElementById('generatedCaseId').textContent = caseId;
    document.getElementById('caseResult').classList.remove('hidden');
    
    localStorage.setItem('rakshak_parent_cases', JSON.stringify([caseId]));
  }
};

document.addEventListener('DOMContentLoaded', () => {
  ParentPortal.init();
});
