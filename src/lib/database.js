import Dexie from 'dexie'

// Define the database schema
export class ShopPOSDB extends Dexie {
  constructor() {
    super('ShopPOSDB')
    
    this.version(1).stores({
      // Core data tables
      inventory: '++id, code, name, category, supplier, costPrice, sellPrice, qty, reorderLevel, barcode, expiry, createdAt, updatedAt, synced',
      sales: '++id, invoiceNo, customerId, items, subtotal, tax, discount, total, paymentMethod, cashReceived, change, date, userId, synced',
      customers: '++id, name, phone, email, address, createdAt, updatedAt, synced',
      suppliers: '++id, name, contact, address, email, createdAt, updatedAt, synced',
      grn: '++id, grnNo, supplierId, items, total, date, userId, synced',
      jobNotes: '++id, jobNo, customerId, device, issue, technician, charges, status, createdAt, updatedAt, synced',
      warranty: '++id, productId, saleId, startDate, endDate, terms, status, synced',
      users: '++id, email, role, name, phone, createdAt, updatedAt, synced',
      
      // Settings and configuration
      settings: '++id, key, value, updatedAt',
      
      // Sync queue for offline operations
      syncQueue: '++id, table, operation, data, timestamp, retries'
    })
  }
}

// Create database instance
export const db = new ShopPOSDB()

// Database service class
export class DatabaseService {
  constructor() {
    this.isOnline = navigator.onLine
    this.setupEventListeners()
  }

  setupEventListeners() {
    window.addEventListener('online', () => {
      this.isOnline = true
      this.processSyncQueue()
    })
    
    window.addEventListener('offline', () => {
      this.isOnline = false
    })
  }

  // Generic CRUD operations
  async create(table, data) {
    try {
      const timestamp = new Date().toISOString()
      const record = {
        ...data,
        createdAt: timestamp,
        updatedAt: timestamp,
        synced: false
      }
      
      const id = await db[table].add(record)
      
      // Add to sync queue if offline
      if (!this.isOnline) {
        await this.addToSyncQueue(table, 'create', { ...record, id })
      }
      
      return { id, ...record }
    } catch (error) {
      console.error(`Error creating ${table} record:`, error)
      throw error
    }
  }

  async read(table, id) {
    try {
      return await db[table].get(id)
    } catch (error) {
      console.error(`Error reading ${table} record:`, error)
      throw error
    }
  }

  async readAll(table, filter = {}) {
    try {
      let collection = db[table]
      
      // Apply filters
      Object.keys(filter).forEach(key => {
        if (filter[key] !== undefined && filter[key] !== null) {
          collection = collection.where(key).equals(filter[key])
        }
      })
      
      return await collection.toArray()
    } catch (error) {
      console.error(`Error reading ${table} records:`, error)
      throw error
    }
  }

  async update(table, id, data) {
    try {
      const updateData = {
        ...data,
        updatedAt: new Date().toISOString(),
        synced: false
      }
      
      await db[table].update(id, updateData)
      
      // Add to sync queue if offline
      if (!this.isOnline) {
        await this.addToSyncQueue(table, 'update', { id, ...updateData })
      }
      
      return await this.read(table, id)
    } catch (error) {
      console.error(`Error updating ${table} record:`, error)
      throw error
    }
  }

  async delete(table, id) {
    try {
      await db[table].delete(id)
      
      // Add to sync queue if offline
      if (!this.isOnline) {
        await this.addToSyncQueue(table, 'delete', { id })
      }
      
      return true
    } catch (error) {
      console.error(`Error deleting ${table} record:`, error)
      throw error
    }
  }

  // Sync queue operations
  async addToSyncQueue(table, operation, data) {
    try {
      await db.syncQueue.add({
        table,
        operation,
        data,
        timestamp: new Date().toISOString(),
        retries: 0
      })
    } catch (error) {
      console.error('Error adding to sync queue:', error)
    }
  }

  async processSyncQueue() {
    if (!this.isOnline) return

    try {
      const queueItems = await db.syncQueue.orderBy('timestamp').toArray()
      
      for (const item of queueItems) {
        try {
          // Process sync item (implement Firebase sync here)
          await this.syncToFirebase(item)
          
          // Remove from queue on success
          await db.syncQueue.delete(item.id)
        } catch (error) {
          console.error('Sync error for item:', item, error)
          
          // Increment retry count
          await db.syncQueue.update(item.id, {
            retries: item.retries + 1
          })
          
          // Remove from queue if too many retries
          if (item.retries >= 3) {
            await db.syncQueue.delete(item.id)
          }
        }
      }
    } catch (error) {
      console.error('Error processing sync queue:', error)
    }
  }

  async syncToFirebase(item) {
    // This will be implemented when Firebase services are created
    console.log('Syncing to Firebase:', item)
    // Placeholder for Firebase sync logic
  }

  // Inventory specific methods
  async getInventoryByBarcode(barcode) {
    try {
      return await db.inventory.where('barcode').equals(barcode).first()
    } catch (error) {
      console.error('Error getting inventory by barcode:', error)
      throw error
    }
  }

  async getLowStockItems(threshold = 10) {
    try {
      return await db.inventory.where('qty').below(threshold).toArray()
    } catch (error) {
      console.error('Error getting low stock items:', error)
      throw error
    }
  }

  async updateInventoryQuantity(productId, quantity, operation = 'subtract') {
    try {
      const product = await db.inventory.get(productId)
      if (!product) throw new Error('Product not found')

      const newQty = operation === 'add' 
        ? product.qty + quantity 
        : product.qty - quantity

      if (newQty < 0) throw new Error('Insufficient stock')

      return await this.update('inventory', productId, { qty: newQty })
    } catch (error) {
      console.error('Error updating inventory quantity:', error)
      throw error
    }
  }

  // Sales specific methods
  async getTodaysSales() {
    try {
      const today = new Date().toISOString().split('T')[0]
      return await db.sales.where('date').between(today, today + 'Z').toArray()
    } catch (error) {
      console.error('Error getting today\'s sales:', error)
      throw error
    }
  }

  async getSalesReport(startDate, endDate) {
    try {
      return await db.sales.where('date').between(startDate, endDate).toArray()
    } catch (error) {
      console.error('Error getting sales report:', error)
      throw error
    }
  }

  // Settings methods
  async getSetting(key, defaultValue = null) {
    try {
      const setting = await db.settings.where('key').equals(key).first()
      return setting ? setting.value : defaultValue
    } catch (error) {
      console.error('Error getting setting:', error)
      return defaultValue
    }
  }

  async setSetting(key, value) {
    try {
      const existing = await db.settings.where('key').equals(key).first()
      
      if (existing) {
        await db.settings.update(existing.id, {
          value,
          updatedAt: new Date().toISOString()
        })
      } else {
        await db.settings.add({
          key,
          value,
          updatedAt: new Date().toISOString()
        })
      }
      
      return true
    } catch (error) {
      console.error('Error setting value:', error)
      throw error
    }
  }

  // Utility methods
  async clearAllData() {
    try {
      await db.delete()
      await db.open()
      return true
    } catch (error) {
      console.error('Error clearing data:', error)
      throw error
    }
  }

  async exportData() {
    try {
      const data = {}
      const tables = ['inventory', 'sales', 'customers', 'suppliers', 'grn', 'jobNotes', 'warranty', 'users']
      
      for (const table of tables) {
        data[table] = await db[table].toArray()
      }
      
      return data
    } catch (error) {
      console.error('Error exporting data:', error)
      throw error
    }
  }

  async importData(data) {
    try {
      const tables = Object.keys(data)
      
      for (const table of tables) {
        if (db[table] && Array.isArray(data[table])) {
          await db[table].clear()
          await db[table].bulkAdd(data[table])
        }
      }
      
      return true
    } catch (error) {
      console.error('Error importing data:', error)
      throw error
    }
  }
}

// Create and export database service instance
export const dbService = new DatabaseService()
