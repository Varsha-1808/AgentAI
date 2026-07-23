const app = require('./app');
const connectDB = require('./config/db');

const PORT = process.env.PORT || 5000;

// Connect to Database
connectDB().then(() => {
  if (process.env.DEMO_MODE === 'true') {
    // Optionally auto-seed demo data in memory
    const { initDemoData } = require('./scripts/seedDatabase');
    initDemoData().then(() => {
      console.log('Demo data initialized in memory.');
      startServer();
    });
  } else {
    startServer();
  }
});

function startServer() {
  const server = app.listen(PORT, () => {
    console.log(`Server running in ${process.env.NODE_ENV || 'development'} mode on port ${PORT}`);
    console.log(`Demo Mode: ${process.env.DEMO_MODE === 'true' ? 'ON' : 'OFF'}`);
  });

  // Handle unhandled promise rejections
  process.on('unhandledRejection', (err, promise) => {
    console.error(`Error: ${err.message}`);
    // Close server & exit process
    server.close(() => process.exit(1));
  });
}
