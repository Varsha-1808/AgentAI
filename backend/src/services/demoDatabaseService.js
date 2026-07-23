const demoStore = require('../data/demoStore');

const isDemoMode = () => {
  return process.env.DEMO_MODE === 'true';
};

module.exports = {
  isDemoMode,
  demoStore
};
