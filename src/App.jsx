import React, { useState, useEffect } from 'react'
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom'
import { onAuthStateChanged } from 'firebase/auth'
import { auth } from './lib/firebase'
import { dbService } from './lib/database'

// Layout Components
import Layout from './components/Layout'
import LoginPage from './modules/auth/LoginPage'

// Module Components
import Dashboard from './modules/dashboard/Dashboard'
import Sales from './modules/sales/Sales'
import Inventory from './modules/inventory/Inventory'
import GRN from './modules/grn/GRN'
import Customers from './modules/customers/Customers'
import Suppliers from './modules/suppliers/Suppliers'
import JobNotes from './modules/jobNotes/JobNotes'
import Warranty from './modules/warranty/Warranty'
import Reports from './modules/reports/Reports'
import Settings from './modules/settings/Settings'
import UserManagement from './modules/users/UserManagement'
import SyncCenter from './modules/sync/SyncCenter'
import About from './modules/about/About'

// Context for global state
export const AppContext = React.createContext()

function App() {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)
  const [theme, setTheme] = useState('light')
  const [isOnline, setIsOnline] = useState(navigator.onLine)
  const [syncStatus, setSyncStatus] = useState('idle')

  // Debug logging
  console.log('App component rendered, loading:', loading, 'user:', !!user)

  useEffect(() => {
    // Initialize theme from localStorage
    const savedTheme = localStorage.getItem('shoppos-theme') || 'light'
    setTheme(savedTheme)
    document.documentElement.classList.toggle('dark', savedTheme === 'dark')

    // Check for demo user first
    const demoUser = localStorage.getItem('demoUser')
    if (demoUser) {
      setUser(JSON.parse(demoUser))
      setLoading(false)
      return
    }

    // Listen for auth state changes
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setUser(user)
      setLoading(false)
    })

    // Listen for online/offline status
    const handleOnline = () => {
      setIsOnline(true)
      setSyncStatus('syncing')
      dbService.processSyncQueue().finally(() => {
        setSyncStatus('idle')
      })
    }

    const handleOffline = () => {
      setIsOnline(false)
      setSyncStatus('offline')
    }

    window.addEventListener('online', handleOnline)
    window.addEventListener('offline', handleOffline)

    // Listen for Electron menu events
    if (window.electronAPI) {
      window.electronAPI.onMenuAction((event, data) => {
        console.log('Menu action:', event, data)
        // Handle menu actions here
      })
    }

    return () => {
      unsubscribe()
      window.removeEventListener('online', handleOnline)
      window.removeEventListener('offline', handleOffline)
    }
  }, [])

  const toggleTheme = () => {
    const newTheme = theme === 'light' ? 'dark' : 'light'
    setTheme(newTheme)
    localStorage.setItem('shoppos-theme', newTheme)
    document.documentElement.classList.toggle('dark', newTheme === 'dark')
  }

  const contextValue = {
    user,
    theme,
    toggleTheme,
    isOnline,
    syncStatus,
    setSyncStatus
  }

  // Loading screen
  if (loading) {
    console.log('Showing loading screen')
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-gray-900 dark:to-gray-800 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600 mx-auto mb-4"></div>
          <p className="text-gray-600 dark:text-gray-400">Loading ShopPOS...</p>
          <p className="text-sm text-gray-500 mt-2">Debug: Loading state active</p>
        </div>
      </div>
    )
  }

  console.log('Rendering main app, user:', !!user)
  
  return (
    <AppContext.Provider value={contextValue}>
      <Router>
        <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
          
          {!user ? (
            <Routes>
              <Route path="/login" element={<LoginPage />} />
              <Route path="*" element={<Navigate to="/login" replace />} />
            </Routes>
          ) : (
            <Layout>
              <Routes>
                <Route path="/" element={<Navigate to="/dashboard" replace />} />
                <Route path="/dashboard" element={<Dashboard />} />
                <Route path="/sales" element={<Sales />} />
                <Route path="/inventory" element={<Inventory />} />
                <Route path="/grn" element={<GRN />} />
                <Route path="/customers" element={<Customers />} />
                <Route path="/suppliers" element={<Suppliers />} />
                <Route path="/job-notes" element={<JobNotes />} />
                <Route path="/warranty" element={<Warranty />} />
                <Route path="/reports" element={<Reports />} />
                <Route path="/settings" element={<Settings />} />
                <Route path="/users" element={<UserManagement />} />
                <Route path="/sync" element={<SyncCenter />} />
                <Route path="/about" element={<About />} />
                <Route path="*" element={<Navigate to="/dashboard" replace />} />
              </Routes>
            </Layout>
          )}
        </div>
      </Router>
    </AppContext.Provider>
  )
}

export default App
