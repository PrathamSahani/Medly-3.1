"use strict";
class Tenant {
  constructor(id, config) {
    this.id = id;
    this.config = config;
    this.dataStore = new DataStore();
    this.resourceManager = new ResourceManager();
  }
}
class DataStore {
  constructor() {
    this.records = {};
  }
  addRecord(key, value) {
    this.records[key] = value;
  }
  getRecord(key) {
    return this.records[key];
  }
  updateRecord(key, value) {
    if (this.records.hasOwnProperty(key)) {
      this.records[key] = value;
    }
  }
  deleteRecord(key) {
    delete this.records[key];
  }
  getAllRecords() {
    return Object.assign({}, this.records);
  }
}
class TenantManager {
  constructor() {
    this.tenants = {};
  }
  createTenant(id, config) {
    if (!this.tenants[id]) {
      this.tenants[id] = new Tenant(id, config);
    }
    return this.tenants[id];
  }
  getTenant(id) {
    return this.tenants[id];
  }
  getAllTenants() {
    return Object.values(this.tenants);
  }
}
class ResourceManager {
  constructor() {
    this.computeTasks = [];
    this.storageUsage = 0;
  }
  addComputeTask(task) {
    this.computeTasks.push(task);
  }
  runComputeTasks() {
    let results = [];
    for (let i = 0; i < this.computeTasks.length; i++) {
      results.push(this.computeTasks[i]());
    }
    this.computeTasks = [];
    return results;
  }
  allocateStorage(amount) {
    this.storageUsage += amount;
  }
  releaseStorage(amount) {
    this.storageUsage = this.storageUsage - amount < 0 ? 0 : this.storageUsage - amount;
  }
  getStorageUsage() {
    return this.storageUsage;
  }
}
class AccessControl {
  constructor() {
    this.permissions = {};
  }
  grantPermission(tenantId, permission) {
    if (!this.permissions[tenantId]) {
      this.permissions[tenantId] = new Set();
    }
    this.permissions[tenantId].add(permission);
  }
  revokePermission(tenantId, permission) {
    if (this.permissions[tenantId]) {
      this.permissions[tenantId].delete(permission);
    }
  }
  checkPermission(tenantId, permission) {
    return this.permissions[tenantId] && this.permissions[tenantId].has(permission);
  }
}
class ConfigurationManager {
  constructor() {
    this.configs = {};
  }
  setConfig(tenantId, config) {
    this.configs[tenantId] = config;
  }
  getConfig(tenantId) {
    return this.configs[tenantId];
  }
}
class SecurityManager {
  constructor() {
    this.keys = {};
  }
  generateKey(tenantId) {
    this.keys[tenantId] = "key_" + tenantId;
  }
  getKey(tenantId) {
    return this.keys[tenantId];
  }
  encrypt(data, key) {
    let result = "";
    for (let i = 0; i < data.length; i++) {
      result += String.fromCharCode(data.charCodeAt(i) + 1);
    }
    return result;
  }
  decrypt(data, key) {
    let result = "";
    for (let i = 0; i < data.length; i++) {
      result += String.fromCharCode(data.charCodeAt(i) - 1);
    }
    return result;
  }
}
class CacheManager {
  constructor() {
    this.cache = {};
  }
  setCache(tenantId, key, value) {
    if (!this.cache[tenantId]) {
      this.cache[tenantId] = {};
    }
    this.cache[tenantId][key] = value;
  }
  getCache(tenantId, key) {
    if (this.cache[tenantId]) {
      return this.cache[tenantId][key];
    }
    return null;
  }
  clearCache(tenantId) {
    if (this.cache[tenantId]) {
      this.cache[tenantId] = {};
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
  }
  initializeTenants(tenants) {
    for (let i = 0; i < tenants.length; i++) {
      let t = tenants[i];
      let tenant = this.tenantManager.createTenant(t.id, t.config);
      this.configManager.setConfig(t.id, t.config);
      this.securityManager.generateKey(t.id);
      if (t.permissions) {
        for (let j = 0; j < t.permissions.length; j++) {
          this.accessControl.grantPermission(t.id, t.permissions[j]);
        }
      }
    }
  }
  performOperation(op) {
    let tenant = this.tenantManager.getTenant(op.tenantId);
    if (!tenant) return "Tenant not found";
    if (!this.accessControl.checkPermission(op.tenantId, op.permission)) return "Access denied";
    let result = "";
    switch (op.type) {
      case "create":
        let key = op.key;
        let val = op.value;
        let secKey = this.securityManager.getKey(op.tenantId);
        let encrypted = this.securityManager.encrypt(val, secKey);
        tenant.dataStore.addRecord(key, encrypted);
        tenant.resourceManager.allocateStorage(1);
        this.cacheManager.setCache(op.tenantId, key, encrypted);
        result = "Record created";
        break;
      case "read":
        let record = this.cacheManager.getCache(op.tenantId, op.key);
        if (record === null) {
          record = tenant.dataStore.getRecord(op.key);
          this.cacheManager.setCache(op.tenantId, op.key, record);
        }
        let secKey2 = this.securityManager.getKey(op.tenantId);
        result = record ? this.securityManager.decrypt(record, secKey2) : "Record not found";
        break;
      case "update":
        let newVal = op.value;
        let sk = this.securityManager.getKey(op.tenantId);
        let encryptedNew = this.securityManager.encrypt(newVal, sk);
        tenant.dataStore.updateRecord(op.key, encryptedNew);
        this.cacheManager.setCache(op.tenantId, op.key, encryptedNew);
        result = "Record updated";
        break;
      case "delete":
        tenant.dataStore.deleteRecord(op.key);
        this.cacheManager.clearCache(op.tenantId);
        tenant.resourceManager.releaseStorage(1);
        result = "Record deleted";
        break;
      case "compute":
        tenant.resourceManager.addComputeTask(() => {
          return op.compute(op.value);
        });
        result = "Compute task added";
        break;
      default:
        result = "Invalid operation";
    }
    return result;
  }
  performBulkOperations(ops) {
    let outcomes = [];
    for (let i = 0; i < ops.length; i++) {
      outcomes.push(this.performOperation(ops[i]));
    }
    return outcomes;
  }
  runComputeForTenant(tenantId) {
    let tenant = this.tenantManager.getTenant(tenantId);
    if (!tenant) return "Tenant not found";
    let results = tenant.resourceManager.runComputeTasks();
    return results;
  }
  getTenantData(tenantId) {
    let tenant = this.tenantManager.getTenant(tenantId);
    if (!tenant) return "Tenant not found";
    return tenant.dataStore.getAllRecords();
  }
  getTenantStorage(tenantId) {
    let tenant = this.tenantManager.getTenant(tenantId);
    if (!tenant) return "Tenant not found";
    return tenant.resourceManager.getStorageUsage();
  }
}
function runSaaS(input) {
  let app = new SaaSApplication();
  app.initializeTenants(input.tenants);
  let opResults = app.performBulkOperations(input.operations);
  let computeResults = {};
  let tenants = app.tenantManager.getAllTenants();
  for (let i = 0; i < tenants.length; i++) {
    computeResults[tenants[i].id] = app.runComputeForTenant(tenants[i].id);
  }
  let dataResults = {};
  for (let i = 0; i < input.dataTenants.length; i++) {
    let tid = input.dataTenants[i];
    dataResults[tid] = { data: app.getTenantData(tid), storage: app.getTenantStorage(tid) };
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
function sampleInput(){return {tenants:[{id:"tenant1",config:{setting:"A"},permissions:["create","read","update","delete","compute"]},{id:"tenant2",config:{setting:"B"},permissions:["create","read","compute"]},{id:"tenant3",config:{setting:"C"},permissions:["read","update","delete"]}],operations:[{tenantId:"tenant1",type:"create",key:"key1",value:"value1",permission:"create"},{tenantId:"tenant1",type:"read",key:"key1",permission:"read"},{tenantId:"tenant2",type:"create",key:"key2",value:"value2",permission:"create"},{tenantId:"tenant2",type:"compute",value:10,permission:"compute",compute:sampleCompute},{tenantId:"tenant3",type:"update",key:"key3",value:"value3",permission:"update"},{tenantId:"tenant1",type:"delete",key:"key1",permission:"delete"}],dataTenants:["tenant1","tenant2","tenant3"]};}
let input = sampleInput();
let result = runSaaS(input);
console.log(JSON.stringify(result,null,2));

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