class Mutex {
  constructor() {
    this._queue = [];
    this._locked = false;
  }
  lock() {
    return new Promise((resolve) => {
      if (!this._locked) {
        this._locked = true;
        resolve();
      } else {
        this._queue.push(resolve);
      }
    });
  }
  unlock() {
    if (this._queue.length > 0) {
      const nextResolve = this._queue.shift();
      nextResolve();
    } else {
      this._locked = false;
    }
  }
}

class DataStore {
  constructor() {
    this.records = {};
    this.mutex = new Mutex();
  }
  
  async addRecord(key, value) {
    await this.mutex.lock();
    try {
      this.records[key] = value;
    } finally {
      this.mutex.unlock();
    }
  }
  
  async getRecord(key) {
    await this.mutex.lock();
    try {
      return this.records[key];
    } finally {
      this.mutex.unlock();
    }
  }
  
  async updateRecord(key, value) {
    await this.mutex.lock();
    try {
      if (this.records.hasOwnProperty(key)) {
        this.records[key] = value;
        return true;
      } else {
        return false;
      }
    } finally {
      this.mutex.unlock();
    }
  }
  
  async deleteRecord(key) {
    await this.mutex.lock();
    try {
      delete this.records[key];
    } finally {
      this.mutex.unlock();
    }
  }
  
  async getAllRecords() {
    await this.mutex.lock();
    try {
      return Object.assign({}, this.records);
    } finally {
      this.mutex.unlock();
    }
  }
}

class ResourceManager {
  constructor() {
    this.computeTasks = [];
    this.storageUsage = 0;
    this.mutex = new Mutex();
  }
  
  async addComputeTask(task) {
    await this.mutex.lock();
    try {
      this.computeTasks.push(task);
    } finally {
      this.mutex.unlock();
    }
  }
  
  async runComputeTasks() {
    await this.mutex.lock();
    // take a snapshot of tasks and clear the list
    let tasks = this.computeTasks.slice();
    this.computeTasks = [];
    this.mutex.unlock();
    
    let results = [];
    for (let task of tasks) {
      try {
        let res = await task();
        results.push(res);
      } catch (e) {
        results.push(null);
      }
    }
    return results;
  }
  
  async allocateStorage(amount) {
    await this.mutex.lock();
    try {
      this.storageUsage += amount;
    } finally {
      this.mutex.unlock();
    }
  }
  
  async releaseStorage(amount) {
    await this.mutex.lock();
    try {
      this.storageUsage = (this.storageUsage - amount) < 0 ? 0 : this.storageUsage - amount;
    } finally {
      this.mutex.unlock();
    }
  }
  
  async getStorageUsage() {
    await this.mutex.lock();
    try {
      return this.storageUsage;
    } finally {
      this.mutex.unlock();
    }
  }
}

class Tenant {
  constructor(id, config) {
    this.id = id;
    this.config = config;
    this.dataStore = new DataStore();
    this.resourceManager = new ResourceManager();
  }
}

class TenantManager {
  constructor() {
    this.tenants = {};
    this.mutex = new Mutex();
  }
  
  async createTenant(id, config) {
    await this.mutex.lock();
    try {
      if (!this.tenants[id]) {
        this.tenants[id] = new Tenant(id, config);
      }
      return this.tenants[id];
    } finally {
      this.mutex.unlock();
    }
  }
  
  async getTenant(id) {
    await this.mutex.lock();
    try {
      return this.tenants[id];
    } finally {
      this.mutex.unlock();
    }
  }
  
  async getAllTenants() {
    await this.mutex.lock();
    try {
      return Object.values(this.tenants);
    } finally {
      this.mutex.unlock();
    }
  }
}

class AccessControl {
  constructor() {
    this.permissions = {};
    this.mutex = new Mutex();
  }
  
  async grantPermission(tenantId, permission) {
    await this.mutex.lock();
    try {
      if (!this.permissions[tenantId]) {
        this.permissions[tenantId] = new Set();
      }
      this.permissions[tenantId].add(permission);
    } finally {
      this.mutex.unlock();
    }
  }
  
  async revokePermission(tenantId, permission) {
    await this.mutex.lock();
    try {
      if (this.permissions[tenantId]) {
        this.permissions[tenantId].delete(permission);
      }
    } finally {
      this.mutex.unlock();
    }
  }
  
  async checkPermission(tenantId, permission) {
    await this.mutex.lock();
    try {
      return this.permissions[tenantId] && this.permissions[tenantId].has(permission);
    } finally {
      this.mutex.unlock();
    }
  }
}

class ConfigurationManager {
  constructor() {
    this.configs = {};
    this.mutex = new Mutex();
  }
  
  async setConfig(tenantId, config) {
    await this.mutex.lock();
    try {
      this.configs[tenantId] = config;
    } finally {
      this.mutex.unlock();
    }
  }
  
  async getConfig(tenantId) {
    await this.mutex.lock();
    try {
      return this.configs[tenantId];
    } finally {
      this.mutex.unlock();
    }
  }
}

class SecurityManager {
  constructor() {
    this.keys = {};
    this.mutex = new Mutex();
  }
  
  async generateKey(tenantId) {
    await this.mutex.lock();
    try {
      this.keys[tenantId] = "key_" + tenantId;
    } finally {
      this.mutex.unlock();
    }
  }
  
  async getKey(tenantId) {
    await this.mutex.lock();
    try {
      return this.keys[tenantId];
    } finally {
      this.mutex.unlock();
    }
  }
  
  encrypt(data, key) {
    let result = "";
    for (let i = 0; i < data.length; i++) {
      const charCode = data.charCodeAt(i);
      const keyCharCode = key.charCodeAt(i % key.length);
      result += String.fromCharCode(charCode + keyCharCode);
    }
    return result;
  }
  
  decrypt(data, key) {
    let result = "";
    for (let i = 0; i < data.length; i++) {
      const charCode = data.charCodeAt(i);
      const keyCharCode = key.charCodeAt(i % key.length);
      result += String.fromCharCode(charCode - keyCharCode);
    }
    return result;
  }
}

class CacheManager {
  constructor() {
    this.cache = {};
    this.mutex = new Mutex();
  }
  
  async setCache(tenantId, key, value) {
    await this.mutex.lock();
    try {
      if (!this.cache[tenantId]) {
        this.cache[tenantId] = {};
      }
      this.cache[tenantId][key] = value;
    } finally {
      this.mutex.unlock();
    }
  }
  
  async getCache(tenantId, key) {
    await this.mutex.lock();
    try {
      return this.cache[tenantId] ? this.cache[tenantId][key] : null;
    } finally {
      this.mutex.unlock();
    }
  }
  
  async removeCache(tenantId, key) {
    await this.mutex.lock();
    try {
      if (this.cache[tenantId]) {
        delete this.cache[tenantId][key];
      }
    } finally {
      this.mutex.unlock();
    }
  }
  
  async clearCache(tenantId) {
    await this.mutex.lock();
    try {
      this.cache[tenantId] = {};
    } finally {
      this.mutex.unlock();
    }
  }
}

class SaaSApplication {
  constructor() {
    this.tenantManager = new TenantManager();
    this.accessControl = new AccessControl();
    this.configManager = new ConfigurationManager();
    this.securityManager = new SecurityManager();
    this.cacheManager = new CacheManager();
    this.globalMutex = new Mutex(); 
  }
  
  async initializeTenants(tenants) {
    for (let i = 0; i < tenants.length; i++) {
      let t = tenants[i];
      let tenant = await this.tenantManager.createTenant(t.id, t.config);
      await this.configManager.setConfig(t.id, t.config);
      await this.securityManager.generateKey(t.id);
      if (t.permissions) {
        for (let j = 0; j < t.permissions.length; j++) {
          await this.accessControl.grantPermission(t.id, t.permissions[j]);
        }
      }
    }
  }
  
  async _performOperation(op) {
    if (!op || !op.tenantId || !op.type) {
      return "Invalid operation input";
    }
    
    let tenant = await this.tenantManager.getTenant(op.tenantId);
    if (!tenant) return "Tenant not found";
    
    let hasPermission = await this.accessControl.checkPermission(op.tenantId, op.permission);
    if (!hasPermission) return "Access denied";
    
    let result = "";

    switch (op.type) {
      case "create": {
        if (!op.key || op.value === undefined) return "Invalid create operation";
        let secKey = await this.securityManager.getKey(op.tenantId);
        let encrypted = this.securityManager.encrypt(op.value, secKey);
        await tenant.dataStore.addRecord(op.key, encrypted);
        await tenant.resourceManager.allocateStorage(1);
        await this.cacheManager.setCache(op.tenantId, op.key, encrypted);
        result = "Record created";
        break;
      }

      case "read": {
        if (!op.key) return "Invalid read operation";
        let record = await this.cacheManager.getCache(op.tenantId, op.key);
        if (record === null || record === undefined) {
          record = await tenant.dataStore.getRecord(op.key);
          if (record !== undefined) {
            await this.cacheManager.setCache(op.tenantId, op.key, record);
          }
        }
        let secKey = await this.securityManager.getKey(op.tenantId);
        result = record ? this.securityManager.decrypt(record, secKey) : "Record not found";
        break;
      }
      case "update": {
        if (!op.key || op.value === undefined) return "Invalid update operation";

        let existing = await tenant.dataStore.getRecord(op.key);
        if (existing === undefined) {
          return "Record not found for update";
        }
        let sk = await this.securityManager.getKey(op.tenantId);
        let encryptedNew = this.securityManager.encrypt(op.value, sk);
        let updated = await tenant.dataStore.updateRecord(op.key, encryptedNew);
        if (!updated) {
          return "Record update failed";
        }
        await this.cacheManager.setCache(op.tenantId, op.key, encryptedNew);
        result = "Record updated";
        break;
      }
      case "delete": {
        if (!op.key) return "Invalid delete operation";
        await tenant.dataStore.deleteRecord(op.key);
        await this.cacheManager.removeCache(op.tenantId, op.key);
        await tenant.resourceManager.releaseStorage(1);
        result = "Record deleted";
        break;
      }
      case "compute": {
        if (typeof op.compute !== "function") return "Invalid compute operation";
        await tenant.resourceManager.addComputeTask(async () => {
          try {
            return await op.compute(op.value);
          } catch (e) {
            return null;
          }
        });
        result = "Compute task added";
        break;
      }
      default: {
        result = "Invalid operation type";
      }
    }
    return result;
  }
  
  async performOperation(op) {
    await this.globalMutex.lock();
    try {
      return await this._performOperation(op);
    } finally {
      this.globalMutex.unlock();
    }
  }
  
  async performBulkOperations(ops) {
    await this.globalMutex.lock();
    let outcomes = [];
    try {
      for (let i = 0; i < ops.length; i++) {
        outcomes.push(await this._performOperation(ops[i]));
      }
      return outcomes;
    } finally {
      this.globalMutex.unlock();
    }
  }
  
  async runComputeForTenant(tenantId) {
    let tenant = await this.tenantManager.getTenant(tenantId);
    if (!tenant) return "Tenant not found";
    let results = await tenant.resourceManager.runComputeTasks();
    return results;
  }
  
  async getTenantData(tenantId) {
    let tenant = await this.tenantManager.getTenant(tenantId);
    if (!tenant) return "Tenant not found";
    return await tenant.dataStore.getAllRecords();
  }
  
  async getTenantStorage(tenantId) {
    let tenant = await this.tenantManager.getTenant(tenantId);
    if (!tenant) return "Tenant not found";
    return await tenant.resourceManager.getStorageUsage();
  }
}

async function runSaaS(input) {
  let app = new SaaSApplication();
  await app.initializeTenants(input.tenants);
  let opResults = await app.performBulkOperations(input.operations);
  let computeResults = {};
  let tenants = await app.tenantManager.getAllTenants();
  for (let i = 0; i < tenants.length; i++) {
    computeResults[tenants[i].id] = await app.runComputeForTenant(tenants[i].id);
  }
  let dataResults = {};
  for (let i = 0; i < input.dataTenants.length; i++) {
    let tid = input.dataTenants[i];
    dataResults[tid] = { 
      data: await app.getTenantData(tid), 
      storage: await app.getTenantStorage(tid)
    };
  }
  return { opResults: opResults, computeResults: computeResults, dataResults: dataResults };
}

function sampleCompute(val) {
  let total = 0;
  for (let i = 0; i < val; i++) {
    total += i * i;
  }
  return total;
}

module.exports = {
  DataStore,
  Tenant,
  TenantManager,
  ResourceManager,
  AccessControl,
  ConfigurationManager,
  SecurityManager,
  CacheManager,
  SaaSApplication,
  runSaaS,
  sampleCompute
};
