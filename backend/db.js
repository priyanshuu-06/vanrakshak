const mongoose = require('mongoose');

// Primary connection — forest_monitor
async function connectDB() {
  try {
    await mongoose.connect(process.env.MONGO_URI, {
      serverSelectionTimeoutMS: 4000,
    });
    console.log('✅ MongoDB connected (forest_monitor)');
    return 'mongo';
  } catch (err) {
    console.warn('⚠️  MongoDB unavailable — using in-memory store');
    return 'memory';
  }
}

// Secondary connection — forest_watch (Raspberry Pi gateway data)
let gatewayConn = null;

async function connectGatewayDB() {
  try {
    const uri = process.env.GATEWAY_MONGO_URI || 'mongodb://localhost:27017/forest_watch';
    // createConnection returns a connection object — must call asPromise()
    gatewayConn = await mongoose.createConnection(uri, {
      serverSelectionTimeoutMS: 4000,
    }).asPromise();
    console.log('✅ Gateway DB connected (forest_watch)');
    return gatewayConn;
  } catch (err) {
    console.warn('⚠️  Gateway DB unavailable:', err.message);
    return null;
  }
}

function getGatewayConn() {
  return gatewayConn;
}

module.exports = { connectDB, connectGatewayDB, getGatewayConn };
