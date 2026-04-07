const ParentDashboard = {
  cases: [],
  selectedCase: null,

  init() {
    this.casesList = document.getElementById('casesList');
    this.caseDetail = document.getElementById('caseDetail');
    this.searchBtn = document.getElementById('searchBtn');
    
    this.setupEventListeners();
    this.loadCases();
  },

  setupEventListeners() {
    if (this.searchBtn) {
      this.searchBtn.addEventListener('click', () => this.searchCase());
    }

    document.getElementById('caseSearch')?.addEventListener('keypress', (e) => {
      if (e.key === 'Enter') this.searchCase();
    });
  },

  async loadCases() {
    try {
      const response = await Api.request('/parent');
      this.cases = response.data;
      this.renderCases();
    } catch (error) {
      console.error('Error loading cases:', error);
      this.casesList.innerHTML = '<div class="error">Could not load cases</div>';
    }
  },

  async searchCase() {
    const caseId = document.getElementById('caseSearch').value.trim();
    if (!caseId) return;

    try {
      const response = await Api.request(`/parent/case/${caseId}`);
      this.showCaseDetail(response.data);
    } catch (error) {
      alert('Case not found');
    }
  },

  renderCases() {
    if (this.cases.length === 0) {
      this.casesList.innerHTML = `
        <div class="empty-state">
          <p>No cases found</p>
          <a href="report.html" class="btn btn-primary">Report Missing Child</a>
        </div>
      `;
      return;
    }

    this.casesList.innerHTML = this.cases.map(child => `
      <div class="case-card" onclick="ParentDashboard.showCaseDetail(${JSON.stringify(child).replace(/"/g, '&quot;')})">
        <div class="case-card-image">
          ${child.images?.[0] ? `<img src="${child.images[0]}" alt="${child.name}">` : '<div class="no-image">📷</div>'}
        </div>
        <div class="case-card-info">
          <h3>${child.name}</h3>
          <p class="case-id">${child.caseId}</p>
          <p class="case-date">Missing: ${new Date(child.dateMissing).toLocaleDateString()}</p>
          <span class="status-badge status-${child.status.toLowerCase()}">${child.status}</span>
        </div>
      </div>
    `).join('');
  },

  showCaseDetail(child) {
    this.selectedCase = child;
    this.casesList.classList.add('hidden');
    this.caseDetail.classList.remove('hidden');

    document.getElementById('detailName').textContent = child.name;
    document.getElementById('detailCaseId').textContent = child.caseId;
    document.getElementById('detailAge').textContent = child.age;
    document.getElementById('detailGender').textContent = child.gender;
    document.getElementById('detailDate').textContent = new Date(child.dateMissing).toLocaleString();
    document.getElementById('detailClothing').textContent = child.clothingDescription || 'Not specified';
    document.getElementById('detailLocation').textContent = child.lastSeenLocation?.address || 'Not specified';
    document.getElementById('detailParent').textContent = child.parentName;
    document.getElementById('detailPhone').textContent = child.phoneNumber;

    const statusEl = document.getElementById('detailStatus');
    statusEl.textContent = child.status;
    statusEl.className = `status-badge status-${child.status.toLowerCase()}`;

    this.loadMatchForCase(child._id);
  },

  async loadMatchForCase(caseId) {
    const matchSection = document.getElementById('matchSection');
    
    try {
      const response = await Api.request(`/matches/missing/${caseId}`);
      const matches = response.data;

      if (matches.length > 0 && matches[0].foundChildId) {
        const match = matches[0];
        const foundChild = match.foundChildId;
        
        document.getElementById('matchFinderName').textContent = foundChild.finderName;
        const phoneLink = document.getElementById('matchFinderPhone');
        phoneLink.textContent = foundChild.finderPhone;
        phoneLink.href = `tel:${foundChild.finderPhone}`;
        
        document.getElementById('confirmMatchBtn').onclick = () => this.confirmMatch(match._id);
        
        matchSection.classList.remove('hidden');
      } else {
        matchSection.classList.add('hidden');
      }
    } catch (error) {
      matchSection.classList.add('hidden');
    }
  },

  async confirmMatch(matchId) {
    try {
      const response = await Api.request(`/matches/${matchId}/confirm`, {
        method: 'PUT'
      });
      
      alert(`Match confirmed! Contact the finder at: ${response.data.finderContact}`);
      this.loadCases();
    } catch (error) {
      alert('Error confirming match');
    }
  },

  hideDetail() {
    this.caseDetail.classList.add('hidden');
    this.casesList.classList.remove('hidden');
    this.selectedCase = null;
  }
};

document.addEventListener('DOMContentLoaded', () => {
  ParentDashboard.init();
});
