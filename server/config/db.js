import mongoose from 'mongoose';

const connectDB = async () => {
  try {
    const connStr = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/careerhub';
    console.log(`Connecting to MongoDB at: ${connStr.replace(/:([^@]+)@/, ':****@')}`); // Hide passwords if any
    
    const conn = await mongoose.connect(connStr, {
      serverSelectionTimeoutMS: 5000, // 5 seconds timeout
      family: 4 // Force IPv4 to avoid IPv6 DNS SRV issues on Windows
    });
    
    console.log(`MongoDB Connected: ${conn.connection.host}`);
  } catch (error) {
    console.error(`MongoDB Connection Error: ${error.message}`);
    console.log('Ensure MongoDB service is running locally, or verify MONGODB_URI in your server .env file.');
    // We will not force process.exit(1) so that the server can still run or be inspected,
    // but routes will fail gracefully if they hit database calls.
  }
};

export default connectDB;
