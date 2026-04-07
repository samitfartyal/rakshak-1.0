const FinderPortal = {
  image: null,
  location: null,

  init() {
    this.form = document.getElementById('foundChildForm');
    this.imageInput = document.getElementById('foundChildImage');
    this.cameraInput = document.getElementById('cameraCapture');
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

    if (this.cameraInput) {
      this.cameraInput.addEventListener('change', (e) => this.handleImageUpload(e));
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
    this.cameraInput.click();
  },

  openFilePicker() {
    this.imageInput.click();
  },

  handleImageUpload(event) {
    const input = event.target;
    const file = input.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      this.image = e.target.result;
      this.displayImagePreview(e.target.result);
    };
    reader.readAsDataURL(file);
    
    input.value = '';
  },

  displayImagePreview(imageSrc) {
    if (this.imagePreviewBox) {
      this.imagePreviewBox.innerHTML = `
        <img src="${imageSrc}" alt="Child Photo" class="preview-img">
      `;
      this.imagePreviewBox.classList.add('has-image');
    }

    if (this.imagePreview) {
      this.imagePreview.innerHTML = `
        <div class="preview-image">
          <img src="${imageSrc}" alt="Found Child">
          <button type="button" onclick="FinderPortal.removeImage()">×</button>
        </div>
      `;
    }
  },

  removeImage() {
    this.image = null;
    if (this.imagePreviewBox) {
      this.imagePreviewBox.innerHTML = `
        <span class="preview-icon">📷</span>
        <p class="preview-text">Tap to capture or upload photo</p>
      `;
      this.imagePreviewBox.classList.remove('has-image');
    }
    if (this.imagePreview) {
      this.imagePreview.innerHTML = '';
    }
    this.imageInput.value = '';
    this.cameraInput.value = '';
  },

  getLocation() {
    if (!navigator.geolocation) {
      alert('Geolocation not supported');
      return;
    }

    this.locationBtn.textContent = 'Getting location...';
    
    navigator.geolocation.getCurrentPosition(
      (position) => {
        document.getElementById('foundLat').value = position.coords.latitude.toFixed(6);
        document.getElementById('foundLng').value = position.coords.longitude.toFixed(6);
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

    if (!this.image) {
      alert('Please upload a photo of the child');
      return;
    }

    const formData = {
      images: this.image ? [this.image] : [],
      approximateAge: parseInt(document.getElementById('approximateAge').value) || null,
      gender: document.getElementById('gender').value,
      condition: document.getElementById('condition').value,
      clothingDescription: document.getElementById('clothingDescription').value,
      foundLocation: {
        address: document.getElementById('foundAddress').value,
        latitude: parseFloat(document.getElementById('foundLat').value) || null,
        longitude: parseFloat(document.getElementById('foundLng').value) || null
      },
      finderName: document.getElementById('finderName').value,
      finderPhone: document.getElementById('finderPhone').value,
      finderEmail: document.getElementById('finderEmail').value,
      additionalNotes: document.getElementById('additionalNotes').value
    };

    try {
      const response = await Api.request('/finder', {
        method: 'POST',
        body: JSON.stringify(formData)
      });

      const foundChild = response.data;
      document.getElementById('resultCaseId').textContent = foundChild.caseId;
      
      document.getElementById('foundChildForm').classList.add('hidden');
      document.getElementById('resultSection').classList.remove('hidden');

      this.searchForMatch(foundChild._id, this.image);

    } catch (error) {
      alert('Error submitting report: ' + error.message);
    }
  },

  async searchForMatch(foundChildId, imageBase64) {
    const matchResults = document.getElementById('matchResults');
    
    try {
      const response = await Api.request('/matches/search', {
        method: 'POST',
        body: JSON.stringify({ foundChildId, imageBase64 })
      });

      if (response.matches && response.matches.length > 0) {
        const match = response.matches[0];
        const missingChild = match.missingChildId;
        
        matchResults.innerHTML = `
          <div class="match-found">
            <div class="match-icon">🎉</div>
            <h3>Possible Match Found!</h3>
            <p>Similarity: ${match.similarityScore}%</p>
            
            <div class="match-images">
              <div class="match-img">
                <img src="${missingChild.images?.[0] || ''}" alt="Missing Child">
                <p>Missing: ${missingChild.name}</p>
              </div>
              <div class="match-img">
                <img src="${this.image}" alt="Found Child">
                <p>Found Child</p>
              </div>
            </div>

            <div class="contact-info">
              <p><strong>Parent Contact:</strong></p>
              <p class="parent-name">${missingChild.parentName}</p>
              <a href="tel:${missingChild.phoneNumber}" class="btn btn-primary">📞 Call Parent</a>
            </div>
          </div>
        `;

        localStorage.setItem('rakshak_match_' + foundChildId, JSON.stringify(match));
      } else {
        matchResults.innerHTML = `
          <div class="no-match">
            <div class="search-icon">🔍</div>
            <h3>No Match Found</h3>
            <p>We couldn't find a match in our database. The report has been saved and will be checked against new reports.</p>
            <p>If you have any updates, please contact the authorities.</p>
          </div>
        `;
      }
    } catch (error) {
      matchResults.innerHTML = `
        <div class="error-result">
          <p>Could not complete search. Report submitted successfully.</p>
          <p>Case ID: ${document.getElementById('resultCaseId').textContent}</p>
        </div>
      `;
    }
  }
};

document.addEventListener('DOMContentLoaded', () => {
  FinderPortal.init();
});
