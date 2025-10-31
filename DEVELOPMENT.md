# ShopPOS Development Guide

## Quick Start

### 1. Install Dependencies
```bash
npm install
```

### 2. Firebase Configuration
1. Go to [Firebase Console](https://console.firebase.google.com)
2. Create a new project
3. Enable Authentication (Email/Password)
4. Enable Realtime Database
5. Copy your config to `src/lib/firebase.js`

### 3. Start Development
```bash
# Start both React and Electron in development mode
npm run dev

# Or start them separately:
npm run dev:vite    # React development server
npm run dev:electron # Electron app
```

## Project Structure

```
ShopPOS/
├── public/
│   ├── electron.js      # Electron main process
│   ├── preload.js       # Electron preload script
│   └── icon.png         # App icon
├── src/
│   ├── components/      # Reusable UI components
│   │   └── ui/          # shadcn/ui components
│   ├── lib/             # Utilities and configurations
│   │   ├── firebase.js  # Firebase configuration
│   │   ├── database.js  # IndexedDB service
│   │   └── utils.js     # Helper functions
│   ├── modules/         # Feature modules
│   │   ├── auth/        # Authentication
│   │   ├── dashboard/   # Dashboard
│   │   ├── sales/       # Sales processing
│   │   ├── inventory/   # Inventory management
│   │   └── ...          # Other modules
│   ├── App.jsx          # Main app component
│   ├── main.jsx         # React entry point
│   └── index.css        # Global styles
├── package.json         # Dependencies and scripts
├── vite.config.js       # Vite configuration
├── tailwind.config.js   # TailwindCSS configuration
└── README.md            # Project documentation
```

## Key Technologies

### Frontend Stack
- **React 18** - UI framework
- **TailwindCSS** - Styling
- **shadcn/ui** - UI components
- **Framer Motion** - Animations
- **React Router** - Navigation

### Desktop Integration
- **Electron** - Desktop wrapper
- **Electron Builder** - Build and distribution

### Backend Services
- **Firebase Auth** - User authentication
- **Firebase Realtime Database** - Cloud storage
- **IndexedDB** - Local storage (via Dexie)

### Specialized Libraries
- **ZXing** - Barcode scanning
- **JsBarcode** - Barcode generation
- **Recharts** - Data visualization
- **React QR Code** - QR code generation

## Development Workflow

### Adding New Features
1. Create module folder in `src/modules/`
2. Add route in `App.jsx`
3. Update sidebar navigation in `Layout.jsx`
4. Implement database operations in module

### Database Operations
```javascript
// Create
await dbService.create('inventory', productData)

// Read
const products = await dbService.readAll('inventory')
const product = await dbService.read('inventory', id)

// Update
await dbService.update('inventory', id, updateData)

// Delete
await dbService.delete('inventory', id)
```

### Adding UI Components
1. Create component in `src/components/ui/`
2. Follow shadcn/ui patterns
3. Use TailwindCSS for styling
4. Export from component file

### Styling Guidelines
- Use TailwindCSS utility classes
- Follow glassmorphism design patterns
- Maintain consistent spacing (gap-4, p-4, etc.)
- Use semantic color names (primary, secondary, etc.)

## Testing

### Manual Testing
1. Test all CRUD operations
2. Verify offline functionality
3. Test barcode scanning
4. Validate printing features
5. Check responsive design

### Key Test Scenarios
- **Sales Flow**: Scan → Add → Payment → Print
- **Inventory**: Add → Edit → Stock adjustment
- **Offline Mode**: Disconnect → Operate → Reconnect → Sync
- **Multi-user**: Different roles and permissions

## Building for Production

### Development Build
```bash
npm run build
```

### Electron App Build
```bash
npm run build:electron
```

This creates:
- `dist/` - React build output
- `dist-electron/` - Electron executable and installer

### Distribution
The build process creates:
- Windows `.exe` installer (NSIS)
- Portable executable
- Auto-updater compatible structure

## Debugging

### React DevTools
- Install React DevTools browser extension
- Available in Electron DevTools

### Electron DevTools
- Press `Ctrl+Shift+I` in the app
- Or enable in development mode

### Common Issues

**Build Errors**
- Clear `node_modules` and reinstall
- Check Node.js version compatibility
- Verify all dependencies are installed

**Firebase Connection**
- Check internet connection
- Verify Firebase configuration
- Ensure Firebase services are enabled

**Electron Issues**
- Check main process logs
- Verify preload script loading
- Test IPC communication

## Performance Optimization

### React Performance
- Use React.memo for expensive components
- Implement proper key props in lists
- Avoid unnecessary re-renders

### Electron Performance
- Minimize main process operations
- Use web workers for heavy computations
- Optimize bundle size

### Database Performance
- Index frequently queried fields
- Batch operations when possible
- Implement pagination for large datasets

## Security Considerations

### Firebase Security
- Configure proper database rules
- Use authentication for all operations
- Validate data on both client and server

### Electron Security
- Disable node integration in renderer
- Use context isolation
- Validate all IPC communications

## Deployment Checklist

- [ ] Firebase configuration updated
- [ ] All environment variables set
- [ ] Icons and metadata configured
- [ ] Code signing certificates (if applicable)
- [ ] Auto-updater configuration
- [ ] Installation testing on clean system

## Contributing

1. Follow existing code style
2. Add comments for complex logic
3. Update documentation for new features
4. Test thoroughly before committing
5. Use meaningful commit messages

## Resources

- [Electron Documentation](https://www.electronjs.org/docs)
- [React Documentation](https://react.dev)
- [TailwindCSS Documentation](https://tailwindcss.com/docs)
- [Firebase Documentation](https://firebase.google.com/docs)
- [shadcn/ui Documentation](https://ui.shadcn.com)
