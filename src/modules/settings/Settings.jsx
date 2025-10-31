import React, { useState, useEffect } from 'react'
import { dbService } from '../../lib/database'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../../components/ui/card'
import { Button } from '../../components/ui/button'
import { Input } from '../../components/ui/input'
import {
  Settings as SettingsIcon,
  Store,
  Receipt,
  Palette,
  Bell,
  Shield,
  Database,
  Printer,
  Globe,
  Save,
  RefreshCw,
  Download,
  Upload,
  Trash2,
  AlertTriangle
} from 'lucide-react'

const Settings = () => {
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [settings, setSettings] = useState({
    // Store Information
    storeName: 'ShopPOS Store',
    storeAddress: '',
    storePhone: '',
    storeEmail: '',
    storeLogo: '',
    taxRate: 10,
    currency: 'LKR',
    
    // Receipt Settings
    receiptHeader: '',
    receiptFooter: 'Thank you for your business!',
    showLogo: true,
    showTax: true,
    showBarcode: true,
    
    // System Settings
    theme: 'light',
    language: 'en',
    dateFormat: 'MM/DD/YYYY',
    timeFormat: '12',
    
    // Notifications
    lowStockAlert: true,
    lowStockThreshold: 5,
    emailNotifications: true,
    soundNotifications: true,
    
    // Security
    sessionTimeout: 30,
    requirePassword: true,
    autoBackup: true,
    backupFrequency: 'daily',
    
    // Printer Settings
    printerName: '',
    paperSize: 'A4',
    printMargins: 10,
    
    // Advanced
    debugMode: false,
    apiEndpoint: '',
    syncInterval: 5
  })

  useEffect(() => {
    loadSettings()
  }, [])

  const loadSettings = async () => {
    try {
      setLoading(true)
      const savedSettings = await dbService.readAll('settings')
      if (savedSettings.length > 0) {
        setSettings(prev => ({ ...prev, ...savedSettings[0] }))
      }
    } catch (error) {
      console.error('Error loading settings:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleInputChange = (section, field, value) => {
    setSettings(prev => ({
      ...prev,
      [field]: value
    }))
  }

  const handleSaveSettings = async () => {
    try {
      setSaving(true)
      
      // Save to database
      const existingSettings = await dbService.readAll('settings')
      if (existingSettings.length > 0) {
        await dbService.update('settings', existingSettings[0].id, settings)
      } else {
        await dbService.create('settings', { ...settings, id: 'main' })
      }
      
      // Apply theme change
      if (settings.theme === 'dark') {
        document.documentElement.classList.add('dark')
      } else {
        document.documentElement.classList.remove('dark')
      }
      
      // Save theme to localStorage
      localStorage.setItem('shoppos-theme', settings.theme)
      
      alert('Settings saved successfully!')
    } catch (error) {
      console.error('Error saving settings:', error)
      alert('Error saving settings')
    } finally {
      setSaving(false)
    }
  }

  const handleResetSettings = () => {
    if (window.confirm('Are you sure you want to reset all settings to default? This action cannot be undone.')) {
      setSettings({
        storeName: 'ShopPOS Store',
        storeAddress: '',
        storePhone: '',
        storeEmail: '',
        storeLogo: '',
        taxRate: 10,
        currency: 'LKR',
        receiptHeader: '',
        receiptFooter: 'Thank you for your business!',
        showLogo: true,
        showTax: true,
        showBarcode: true,
        theme: 'light',
        language: 'en',
        dateFormat: 'MM/DD/YYYY',
        timeFormat: '12',
        lowStockAlert: true,
        lowStockThreshold: 5,
        emailNotifications: true,
        soundNotifications: true,
        sessionTimeout: 30,
        requirePassword: true,
        autoBackup: true,
        backupFrequency: 'daily',
        printerName: '',
        paperSize: 'A4',
        printMargins: 10,
        debugMode: false,
        apiEndpoint: '',
        syncInterval: 5
      })
    }
  }

  const handleExportSettings = () => {
    const dataStr = JSON.stringify(settings, null, 2)
    const dataBlob = new Blob([dataStr], { type: 'application/json' })
    const url = URL.createObjectURL(dataBlob)
    const link = document.createElement('a')
    link.href = url
    link.download = `shoppos_settings_${new Date().toISOString().split('T')[0]}.json`
    link.click()
    URL.revokeObjectURL(url)
  }

  const handleImportSettings = (event) => {
    const file = event.target.files[0]
    if (file) {
      const reader = new FileReader()
      reader.onload = (e) => {
        try {
          const importedSettings = JSON.parse(e.target.result)
          setSettings(prev => ({ ...prev, ...importedSettings }))
          alert('Settings imported successfully!')
        } catch (error) {
          alert('Error importing settings: Invalid file format')
        }
      }
      reader.readAsText(file)
    }
  }

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <div className="h-8 bg-gray-200 dark:bg-gray-700 rounded w-32 mb-2"></div>
            <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-64"></div>
          </div>
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {[...Array(4)].map((_, i) => (
            <Card key={i} className="animate-pulse">
              <CardContent className="p-6">
                <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-3/4 mb-4"></div>
                <div className="space-y-3">
                  <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded"></div>
                  <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded w-5/6"></div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Settings</h1>
          <p className="text-gray-600 dark:text-gray-400">Configure system preferences and options</p>
        </div>
        <div className="flex space-x-3">
          <Button variant="outline" onClick={handleExportSettings}>
            <Download className="h-4 w-4 mr-2" />
            Export
          </Button>
          <label className="cursor-pointer">
            <Button variant="outline" asChild>
              <span>
                <Upload className="h-4 w-4 mr-2" />
                Import
              </span>
            </Button>
            <input
              type="file"
              accept=".json"
              onChange={handleImportSettings}
              className="hidden"
            />
          </label>
          <Button onClick={handleSaveSettings} disabled={saving}>
            {saving ? (
              <>
                <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                Saving...
              </>
            ) : (
              <>
                <Save className="h-4 w-4 mr-2" />
                Save Settings
              </>
            )}
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Store Information */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <Store className="h-5 w-5 mr-2" />
              Store Information
            </CardTitle>
            <CardDescription>
              Configure your store details and business information
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-2">Store Name</label>
              <Input
                value={settings.storeName}
                onChange={(e) => handleInputChange('store', 'storeName', e.target.value)}
                placeholder="Enter store name"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">Address</label>
              <textarea
                value={settings.storeAddress}
                onChange={(e) => handleInputChange('store', 'storeAddress', e.target.value)}
                placeholder="Enter store address"
                rows="3"
                className="w-full p-2 border rounded-lg"
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium mb-2">Phone</label>
                <Input
                  value={settings.storePhone}
                  onChange={(e) => handleInputChange('store', 'storePhone', e.target.value)}
                  placeholder="Store phone"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">Email</label>
                <Input
                  type="email"
                  value={settings.storeEmail}
                  onChange={(e) => handleInputChange('store', 'storeEmail', e.target.value)}
                  placeholder="Store email"
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium mb-2">Tax Rate (%)</label>
                <Input
                  type="number"
                  value={settings.taxRate}
                  onChange={(e) => handleInputChange('store', 'taxRate', parseFloat(e.target.value))}
                  placeholder="10"
                  step="0.1"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">Currency</label>
                <select
                  value={settings.currency}
                  onChange={(e) => handleInputChange('store', 'currency', e.target.value)}
                  className="w-full p-2 border rounded-lg"
                >
                  <option value="LKR">LKR (Rs.)</option>
                  <option value="USD">USD ($)</option>
                  <option value="EUR">EUR (€)</option>
                  <option value="GBP">GBP (£)</option>
                  <option value="INR">INR (₹)</option>
                  <option value="JPY">JPY (¥)</option>
                </select>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Receipt Settings */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <Receipt className="h-5 w-5 mr-2" />
              Receipt Settings
            </CardTitle>
            <CardDescription>
              Customize receipt appearance and content
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-2">Receipt Header</label>
              <Input
                value={settings.receiptHeader}
                onChange={(e) => handleInputChange('receipt', 'receiptHeader', e.target.value)}
                placeholder="Welcome to our store!"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">Receipt Footer</label>
              <Input
                value={settings.receiptFooter}
                onChange={(e) => handleInputChange('receipt', 'receiptFooter', e.target.value)}
                placeholder="Thank you for your business!"
              />
            </div>
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <label className="text-sm font-medium">Show Logo on Receipt</label>
                <input
                  type="checkbox"
                  checked={settings.showLogo}
                  onChange={(e) => handleInputChange('receipt', 'showLogo', e.target.checked)}
                  className="rounded"
                />
              </div>
              <div className="flex items-center justify-between">
                <label className="text-sm font-medium">Show Tax Details</label>
                <input
                  type="checkbox"
                  checked={settings.showTax}
                  onChange={(e) => handleInputChange('receipt', 'showTax', e.target.checked)}
                  className="rounded"
                />
              </div>
              <div className="flex items-center justify-between">
                <label className="text-sm font-medium">Show Barcode</label>
                <input
                  type="checkbox"
                  checked={settings.showBarcode}
                  onChange={(e) => handleInputChange('receipt', 'showBarcode', e.target.checked)}
                  className="rounded"
                />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Appearance Settings */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <Palette className="h-5 w-5 mr-2" />
              Appearance
            </CardTitle>
            <CardDescription>
              Customize the look and feel of the application
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-2">Theme</label>
              <select
                value={settings.theme}
                onChange={(e) => handleInputChange('appearance', 'theme', e.target.value)}
                className="w-full p-2 border rounded-lg"
              >
                <option value="light">Light</option>
                <option value="dark">Dark</option>
                <option value="auto">Auto (System)</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">Language</label>
              <select
                value={settings.language}
                onChange={(e) => handleInputChange('appearance', 'language', e.target.value)}
                className="w-full p-2 border rounded-lg"
              >
                <option value="en">English</option>
                <option value="es">Spanish</option>
                <option value="fr">French</option>
                <option value="de">German</option>
              </select>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium mb-2">Date Format</label>
                <select
                  value={settings.dateFormat}
                  onChange={(e) => handleInputChange('appearance', 'dateFormat', e.target.value)}
                  className="w-full p-2 border rounded-lg"
                >
                  <option value="MM/DD/YYYY">MM/DD/YYYY</option>
                  <option value="DD/MM/YYYY">DD/MM/YYYY</option>
                  <option value="YYYY-MM-DD">YYYY-MM-DD</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">Time Format</label>
                <select
                  value={settings.timeFormat}
                  onChange={(e) => handleInputChange('appearance', 'timeFormat', e.target.value)}
                  className="w-full p-2 border rounded-lg"
                >
                  <option value="12">12 Hour</option>
                  <option value="24">24 Hour</option>
                </select>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Notifications */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <Bell className="h-5 w-5 mr-2" />
              Notifications
            </CardTitle>
            <CardDescription>
              Configure alert and notification preferences
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <label className="text-sm font-medium">Low Stock Alerts</label>
                <input
                  type="checkbox"
                  checked={settings.lowStockAlert}
                  onChange={(e) => handleInputChange('notifications', 'lowStockAlert', e.target.checked)}
                  className="rounded"
                />
              </div>
              <div className="flex items-center justify-between">
                <label className="text-sm font-medium">Email Notifications</label>
                <input
                  type="checkbox"
                  checked={settings.emailNotifications}
                  onChange={(e) => handleInputChange('notifications', 'emailNotifications', e.target.checked)}
                  className="rounded"
                />
              </div>
              <div className="flex items-center justify-between">
                <label className="text-sm font-medium">Sound Notifications</label>
                <input
                  type="checkbox"
                  checked={settings.soundNotifications}
                  onChange={(e) => handleInputChange('notifications', 'soundNotifications', e.target.checked)}
                  className="rounded"
                />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">Low Stock Threshold</label>
              <Input
                type="number"
                value={settings.lowStockThreshold}
                onChange={(e) => handleInputChange('notifications', 'lowStockThreshold', parseInt(e.target.value))}
                placeholder="5"
                min="1"
              />
            </div>
          </CardContent>
        </Card>

        {/* Security Settings */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <Shield className="h-5 w-5 mr-2" />
              Security
            </CardTitle>
            <CardDescription>
              Configure security and backup settings
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-2">Session Timeout (minutes)</label>
              <Input
                type="number"
                value={settings.sessionTimeout}
                onChange={(e) => handleInputChange('security', 'sessionTimeout', parseInt(e.target.value))}
                placeholder="30"
                min="5"
              />
            </div>
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <label className="text-sm font-medium">Require Password</label>
                <input
                  type="checkbox"
                  checked={settings.requirePassword}
                  onChange={(e) => handleInputChange('security', 'requirePassword', e.target.checked)}
                  className="rounded"
                />
              </div>
              <div className="flex items-center justify-between">
                <label className="text-sm font-medium">Auto Backup</label>
                <input
                  type="checkbox"
                  checked={settings.autoBackup}
                  onChange={(e) => handleInputChange('security', 'autoBackup', e.target.checked)}
                  className="rounded"
                />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">Backup Frequency</label>
              <select
                value={settings.backupFrequency}
                onChange={(e) => handleInputChange('security', 'backupFrequency', e.target.value)}
                className="w-full p-2 border rounded-lg"
              >
                <option value="daily">Daily</option>
                <option value="weekly">Weekly</option>
                <option value="monthly">Monthly</option>
              </select>
            </div>
          </CardContent>
        </Card>

        {/* Printer Settings */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <Printer className="h-5 w-5 mr-2" />
              Printer Settings
            </CardTitle>
            <CardDescription>
              Configure receipt and report printing options
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-2">Default Printer</label>
              <Input
                value={settings.printerName}
                onChange={(e) => handleInputChange('printer', 'printerName', e.target.value)}
                placeholder="Select printer"
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium mb-2">Paper Size</label>
                <select
                  value={settings.paperSize}
                  onChange={(e) => handleInputChange('printer', 'paperSize', e.target.value)}
                  className="w-full p-2 border rounded-lg"
                >
                  <option value="A4">A4</option>
                  <option value="Letter">Letter</option>
                  <option value="Thermal">Thermal (80mm)</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">Margins (mm)</label>
                <Input
                  type="number"
                  value={settings.printMargins}
                  onChange={(e) => handleInputChange('printer', 'printMargins', parseInt(e.target.value))}
                  placeholder="10"
                  min="0"
                />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Action Buttons */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <Database className="h-5 w-5 mr-2" />
            System Actions
          </CardTitle>
          <CardDescription>
            Manage system data and configuration
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-4">
            <Button variant="outline" onClick={handleResetSettings}>
              <Trash2 className="h-4 w-4 mr-2" />
              Reset to Defaults
            </Button>
            <Button variant="outline">
              <Database className="h-4 w-4 mr-2" />
              Backup Database
            </Button>
            <Button variant="outline">
              <RefreshCw className="h-4 w-4 mr-2" />
              Clear Cache
            </Button>
          </div>
          
          <div className="mt-4 p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
            <div className="flex items-start space-x-3">
              <AlertTriangle className="h-5 w-5 text-yellow-600 mt-0.5" />
              <div>
                <h4 className="font-medium text-yellow-800">Important Notes</h4>
                <ul className="text-sm text-yellow-700 mt-1 space-y-1">
                  <li>• Changes to store information will affect all future receipts</li>
                  <li>• Theme changes take effect immediately</li>
                  <li>• Security settings may require re-authentication</li>
                  <li>• Always backup your data before making major changes</li>
                </ul>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

export default Settings
