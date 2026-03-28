const path = require('path');
const express = require('express');
const dotenv = require('dotenv');
const { connectDB, mongoose } = require('./models');

dotenv.config({ path: path.join(__dirname, '.env') });

const app = express();
const PORT = process.env.PORT || 5000;

app.use(express.json());

app.get('/health', (req, res) => {
  const states = {
    0: 'disconnected',
    1: 'connected',
    2: 'connecting',
    3: 'disconnecting',
  };

  res.json({
    ok: true,
    mongo: states[mongoose.connection.readyState] || 'unknown',
  });
});

async function startServer() {
  try {
    await connectDB(process.env.MONGO_URI);
    console.log('MongoDB connected successfully');

    app.listen(PORT, () => {
      console.log(`Backend server running on port ${PORT}`);
    });
  } catch (error) {
    console.error('MongoDB connection failed:', error.message);
    if (error.name) {
      console.error('Error name:', error.name);
    }
    if (error.reason) {
      console.error('Error reason:', error.reason);
    }
    if (error.cause) {
      console.error('Error cause:', error.cause);
    }
    if (error.code) {
      console.error('Error code:', error.code);
    }
    process.exit(1);
  }
}

startServer();
