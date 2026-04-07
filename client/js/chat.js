const Chat = {
  messages: [],
  isLoading: false,

  init() {
    this.chatForm = document.getElementById('chatForm');
    this.chatInput = document.getElementById('chatInput');
    this.chatMessages = document.getElementById('chatMessages');
    this.typingIndicator = document.getElementById('typingIndicator');

    this.setupEventListeners();
    this.loadChatHistory();
  },

  setupEventListeners() {
    if (this.chatForm) {
      this.chatForm.addEventListener('submit', (e) => {
        e.preventDefault();
        this.sendMessage();
      });
    }

    document.querySelectorAll('.quick-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const message = btn.dataset.message;
        this.chatInput.value = message;
        this.sendMessage();
      });
    });
  },

  loadChatHistory() {
    const history = localStorage.getItem('chat_history');
    if (history) {
      const messages = JSON.parse(history);
      messages.forEach(msg => {
        this.addMessage(msg.text, msg.type, false);
      });
    }
  },

  saveChatHistory() {
    const messagesToSave = this.messages.slice(-50);
    localStorage.setItem('chat_history', JSON.stringify(messagesToSave));
  },

  async sendMessage() {
    const message = this.chatInput.value.trim();
    if (!message || this.isLoading) return;

    this.chatInput.value = '';
    this.addMessage(message, 'user');
    this.messages.push({ text: message, type: 'user' });

    this.showTypingIndicator();

    try {
      const response = await Api.sendChatMessage(message);
      this.hideTypingIndicator();
      this.addMessage(response.data.message, 'ai');
      this.messages.push({ text: response.data.message, type: 'ai' });
      this.saveChatHistory();
    } catch (error) {
      this.hideTypingIndicator();
      this.addMessage('Sorry, I could not process your request. In case of emergency, please call 112.', 'ai');
    }
  },

  addMessage(text, type, save = true) {
    if (!this.chatMessages) return;

    const messageDiv = document.createElement('div');
    messageDiv.className = `message ${type === 'user' ? 'user-message' : 'ai-message'}`;

    const contentDiv = document.createElement('div');
    contentDiv.className = 'message-content';
    contentDiv.innerHTML = `<p>${this.formatMessage(text)}</p>`;

    const timeSpan = document.createElement('span');
    timeSpan.className = 'message-time';
    timeSpan.textContent = App.formatTimestamp(new Date());

    messageDiv.appendChild(contentDiv);
    messageDiv.appendChild(timeSpan);

    this.chatMessages.appendChild(messageDiv);
    this.chatMessages.scrollTop = this.chatMessages.scrollHeight;
  },

  formatMessage(text) {
    return text
      .replace(/\n/g, '<br>')
      .replace(/(\d+\)) /g, '<br>$1 ');
  },

  showTypingIndicator() {
    this.isLoading = true;
    if (this.typingIndicator) {
      this.typingIndicator.classList.add('show');
      this.chatMessages.scrollTop = this.chatMessages.scrollHeight;
    }
  },

  hideTypingIndicator() {
    this.isLoading = false;
    if (this.typingIndicator) {
      this.typingIndicator.classList.remove('show');
    }
  }
};

document.addEventListener('DOMContentLoaded', () => {
  Chat.init();
});
