const builder = require('electron-builder')

// Disable code signing
process.env.CSC_IDENTITY_AUTO_DISCOVERY = 'false'

builder.build({
  targets: builder.Platform.WINDOWS.createTarget('portable', builder.Arch.x64),
  config: {
    appId: 'com.shoppos.desktop',
    productName: 'ShopPOS',
    directories: {
      output: 'dist-electron'
    },
    files: [
      'dist/**/*',
      'electron-main.js',
      'public/preload.js',
      'node_modules/**/*'
    ],
    win: {
      target: 'portable',
      publisherName: 'ShopPOS'
    },
    publish: null
  }
}).then(() => {
  console.log('Build completed successfully!')
}).catch((error) => {
  console.error('Build failed:', error)
})
