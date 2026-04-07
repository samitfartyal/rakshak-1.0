require('dotenv').config();
const express = require('express');
const cors = require('cors');
const connectDB = require('./config/db');
const errorHandler = require('./middleware/errorHandler');

const app = express();
const path = require('path');

connectDB();

app.use(cors());
app.use(express.json({ limit: '10mb' }));
app.use(express.static(path.join(__dirname, '../client')));

app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, '../client/index.html'));
});

app.use('/api/alerts', require('./routes/alertRoutes'));
app.use('/api/users', require('./routes/userRoutes'));
app.use('/api/chat', require('./routes/chatRoutes'));
app.use('/api/parent', require('./routes/parentRoutes'));
app.use('/api/finder', require('./routes/finderRoutes'));
app.use('/api/matches', require('./routes/matchRoutes'));

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', message: 'Rakshak API is running' });
});

app.use(errorHandler);

const PORT = process.env.PORT || 5000;
app.listen(PORT, '0.0.0.0', () => {
  console.log(`🛡️ Rakshak Server running on http://localhost:${PORT}`);
});
