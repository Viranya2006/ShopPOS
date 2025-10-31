console.log('Testing Electron import...');

try {
  const electron = require('electron');
  console.log('Electron object:', typeof electron);
  console.log('Electron keys:', Object.keys(electron));
  
  const { app } = electron;
  console.log('App object:', typeof app);
  
  if (app) {
    console.log('App methods:', Object.getOwnPropertyNames(app));
  }
} catch (error) {
  console.error('Error importing electron:', error);
}
