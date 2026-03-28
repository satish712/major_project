const mongoose = require('mongoose');

async function connectDB(uri) {
  if (!uri) {
    throw new Error('MONGO_URI is missing. Add it to backend/.env before starting the server.');
  }

  const trimmedUri = uri.trim();

  if (!trimmedUri.startsWith('mongodb://') && !trimmedUri.startsWith('mongodb+srv://')) {
    throw new Error('MONGO_URI must start with mongodb:// or mongodb+srv://');
  }

  if (trimmedUri.includes('<') || trimmedUri.includes('>')) {
    throw new Error('MONGO_URI still contains placeholder characters like < >. Replace them with your real Atlas values.');
  }

  mongoose.set('strictQuery', true);

  try {
    await mongoose.connect(trimmedUri, {
      serverSelectionTimeoutMS: 10000,
    });
  } catch (error) {
    if (error.message.includes('bad auth')) {
      const wrappedError = new Error('Atlas rejected the username or password in MONGO_URI.');
      wrappedError.cause = error;
      throw wrappedError;
    }

    if (error.message.includes('ECONNREFUSED')) {
      const wrappedError = new Error('The target host refused the connection. Check the URI host and whether you are pointing to the correct cluster.');
      wrappedError.cause = error;
      throw wrappedError;
    }

    if (error.message.includes('ENOTFOUND') || error.message.includes('querySrv')) {
      const wrappedError = new Error('DNS lookup for the Atlas cluster failed. Check the cluster hostname in MONGO_URI and your network/DNS access.');
      wrappedError.cause = error;
      throw wrappedError;
    }

    if (error.message.includes('IP') || error.message.includes('whitelist')) {
      const wrappedError = new Error('Atlas is blocking this machine. Add your current IP address in Atlas Network Access.');
      wrappedError.cause = error;
      throw wrappedError;
    }

    throw error;
  }

  return mongoose.connection;
}

module.exports = {
  connectDB,
  mongoose,
};
