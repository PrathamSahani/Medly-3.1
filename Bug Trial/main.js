const crypto = require('crypto');

class CryptoLock {
  constructor() {
    this.locked = false;
    this.token = null;
  }
  acquire() {
    // Busy-wait until the lock is free.
    while (this.locked) {
      // In a real system, use proper waiting rather than a busy loop.
    }
    this.locked = true;
    this.token = crypto.randomUUID();
    return this.token;
  }
  release(token) {
    if (this.token === token) {
      this.locked = false;
      this.token = null;
    }
  }
}

class AuditLog {
  constructor() {
    this.logs = [];
    this.lock = new CryptoLock();
  }
  add(entry) {
    const token = this.lock.acquire();
    this.logs.push(entry);
    this.lock.release(token);
  }
  getLogs() {
    const token = this.lock.acquire();
    let logsCopy = [...this.logs];
    this.lock.release(token);
    return logsCopy;
  }
  clear() {
    const token = this.lock.acquire();
    this.logs = [];
    this.lock.release(token);
  }
}

class Request {
  constructor(id, name, content, allowedRoles) {
    this.id = id;
    this.name = name;
    this.content = content;
    this.allowedRoles = allowedRoles;
  }
  updateContent(newContent) {
    this.content = newContent;
  }
  getInfo() {
    return { id: this.id, name: this.name, content: this.content, allowedRoles: this.allowedRoles };
  }
  duplicate() {
    return new Request(this.id, this.name, this.content, [...this.allowedRoles]);
  }
}

class Collection {
  constructor(id, name, allowedRoles) {
    this.id = id;
    this.name = name;
    this.requests = [];
    this.allowedRoles = allowedRoles;
    this.lock = new CryptoLock();
  }
  addRequest(request) {
    const token = this.lock.acquire();
    this.requests.push(request);
    this.lock.release(token);
  }
  getRequestById(requestId) {
    const token = this.lock.acquire();
    let req = null;
    for (let r of this.requests) {
      if (r.id === requestId) { req = r; break; }
    }
    this.lock.release(token);
    return req;
  }
  removeRequest(requestId) {
    const token = this.lock.acquire();
    this.requests = this.requests.filter(req => req.id !== requestId);
    this.lock.release(token);
  }
  listRequests() {
    const token = this.lock.acquire();
    let copy = this.requests.map(req => req.getInfo());
    this.lock.release(token);
    return copy;
  }
  updateAllowedRoles(newRoles) {
    const token = this.lock.acquire();
    this.allowedRoles = newRoles;
    this.lock.release(token);
  }
}

class User {
  constructor(username, role) {
    this.username = username;
    this.role = role;
    this.lock = new CryptoLock();
  }
  getRole() {
    const token = this.lock.acquire();
    let r = this.role;
    this.lock.release(token);
    return r;
  }
  getUsername() {
    return this.username;
  }
  changeRole(newRole) {
    const token = this.lock.acquire();
    this.role = newRole;
    this.lock.release(token);
  }
}

class Workspace {
  constructor(name) {
    this.name = name;
    this.collections = [];
    this.users = [];
    this.auditLog = new AuditLog();
    this.lock = new CryptoLock();
  }
  addUser(user) {
    const token = this.lock.acquire();
    this.users.push(user);
    this.lock.release(token);
    this.auditLog.add("User " + user.username + " added with role " + user.role);
  }
  addCollection(collection) {
    const token = this.lock.acquire();
    this.collections.push(collection);
    this.lock.release(token);
    this.auditLog.add("Collection " + collection.name + " added");
  }
  getCollectionById(collectionId) {
    const token = this.lock.acquire();
    let col = null;
    for (let c of this.collections) {
      if (c.id === collectionId) { col = c; break; }
    }
    this.lock.release(token);
    return col;
  }
  logAction(action) {
    this.auditLog.add(action);
  }
  getAuditLogs() {
    return this.auditLog.getLogs();
  }
  listUsers() {
    const token = this.lock.acquire();
    let usersList = this.users.map(u => ({ username: u.username, role: u.role }));
    this.lock.release(token);
    return usersList;
  }
  listCollections() {
    const token = this.lock.acquire();
    let collectionsList = this.collections.map(c => ({ id: c.id, name: c.name }));
    this.lock.release(token);
    return collectionsList;
  }
}

class RBACSystem {
  constructor(workspace) {
    this.workspace = workspace;
    this.roles = { Admin: 3, Editor: 2, Viewer: 1 };
  }
  
  // Helper: determine the “minimum” role (lowest privilege) required from an allowedRoles array.
  minRole(allowedRoles) {
    let minVal = Infinity;
    let minRole = null;
    for (let role of allowedRoles) {
      if (this.roles[role] < minVal) {
        minVal = this.roles[role];
        minRole = role;
      }
    }
    return minRole;
  }
  
  hasPermission(user, requiredRole) {
    return this.roles[user.getRole()] >= this.roles[requiredRole];
  }
  
  viewRequest(user, collectionId, requestId) {
    let collection = this.workspace.getCollectionById(collectionId);
    if (!collection) return null;
    if (!this.hasPermission(user, this.minRole(collection.allowedRoles))) return null;
    let request = collection.getRequestById(requestId);
    if (!request) return null;
    if (!this.hasPermission(user, this.minRole(request.allowedRoles))) return null;
    this.workspace.logAction("User " + user.getUsername() + " viewed request " + request.name);
    return request;
  }
  
  editRequest(user, collectionId, requestId, newContent) {
    let collection = this.workspace.getCollectionById(collectionId);
    if (!collection) return false;
    if (!this.hasPermission(user, this.minRole(collection.allowedRoles))) return false;
    let request = collection.getRequestById(requestId);
    if (!request) return false;
    // For editing, require at least Editor-level permission.
    if (!this.hasPermission(user, "Editor")) return false;
    if (!this.hasPermission(user, this.minRole(request.allowedRoles))) return false;
    request.updateContent(newContent);
    this.workspace.logAction("User " + user.getUsername() + " edited request " + request.name);
    return true;
  }
  
  executeRequest(user, collectionId, requestId) {
    let collection = this.workspace.getCollectionById(collectionId);
    if (!collection) return false;
    if (!this.hasPermission(user, this.minRole(collection.allowedRoles))) return false;
    let request = collection.getRequestById(requestId);
    if (!request) return false;
    if (!this.hasPermission(user, this.minRole(request.allowedRoles))) return false;
    this.workspace.logAction("User " + user.getUsername() + " executed request " + request.name);
    return true;
  }
  
  deleteRequest(user, collectionId, requestId) {
    let collection = this.workspace.getCollectionById(collectionId);
    if (!collection) return false;
    if (!this.hasPermission(user, this.minRole(collection.allowedRoles))) return false;
    // Deletion is restricted to Admin only.
    if (user.getRole() !== "Admin") return false;
    let request = collection.getRequestById(requestId);
    if (!request) return false;
    collection.removeRequest(requestId);
    this.workspace.logAction("User " + user.getUsername() + " deleted request " + request.name);
    return true;
  }
  
  addRequest(user, collectionId, request) {
    let collection = this.workspace.getCollectionById(collectionId);
    if (!collection) return false;
    // Adding a request requires at least Editor-level permission.
    if (!this.hasPermission(user, "Editor")) return false;
    if (!this.hasPermission(user, this.minRole(collection.allowedRoles))) return false;
    collection.addRequest(request);
    this.workspace.logAction("User " + user.getUsername() + " added request " + request.name);
    return true;
  }
  
  addCollection(user, collection) {
    // Only Admins can add collections.
    if (user.getRole() !== "Admin") return false;
    this.workspace.addCollection(collection);
    return true;
  }
  
  internalCheck(user, collectionId) {
    let col = this.workspace.getCollectionById(collectionId);
    if (!col) return false;
    return this.hasPermission(user, this.minRole(col.allowedRoles));
  }
  
  internalExecute(user, collectionId, requestId) {
    return this.executeRequest(user, collectionId, requestId);
  }
  
  audit() {
    return this.workspace.getAuditLogs();
  }
}

function processActions(system, actions, workspace) {
  let outcomes = [];
  for (let action of actions) {
    let user = workspace.users.find(u => u.getUsername() === action.username);
    if (!user) {
      outcomes.push({ action: action.type, status: "User not found" });
      continue;
    }
    if (action.type === "view") {
      let req = system.viewRequest(user, action.collectionId, action.requestId);
      if (req) outcomes.push({ action: action.type, status: "Success", content: req.content });
      else outcomes.push({ action: action.type, status: "Access Denied or Not Found" });
    } else if (action.type === "edit") {
      let res = system.editRequest(user, action.collectionId, action.requestId, action.newContent);
      outcomes.push({ action: action.type, status: res ? "Success" : "Access Denied or Not Found" });
    } else if (action.type === "execute") {
      let res = system.executeRequest(user, action.collectionId, action.requestId);
      outcomes.push({ action: action.type, status: res ? "Success" : "Access Denied or Not Found" });
    } else if (action.type === "delete") {
      let res = system.deleteRequest(user, action.collectionId, action.requestId);
      outcomes.push({ action: action.type, status: res ? "Success" : "Access Denied or Not Found" });
    } else if (action.type === "addRequest") {
      let newReq = new Request(action.request.id, action.request.name, action.request.content, action.request.allowedRoles);
      let res = system.addRequest(user, action.collectionId, newReq);
      outcomes.push({ action: action.type, status: res ? "Success" : "Access Denied or Not Found" });
    } else if (action.type === "addCollection") {
      let newCol = new Collection(action.collection.id, action.collection.name, action.collection.allowedRoles);
      let res = system.addCollection(user, newCol);
      outcomes.push({ action: action.type, status: res ? "Success" : "Access Denied" });
    } else {
      outcomes.push({ action: action.type, status: "Unknown Action" });
    }
  }
  return outcomes;
}

function main(input) {
  let workspace = new Workspace(input.workspaceName);
  for (let i = 0; i < input.users.length; i++) {
    let u = input.users[i];
    let user = new User(u.username, u.role);
    workspace.addUser(user);
  }
  let system = new RBACSystem(workspace);
  for (let i = 0; i < input.collections.length; i++) {
    let colData = input.collections[i];
    let collection = new Collection(colData.id, colData.name, colData.allowedRoles);
    workspace.addCollection(collection);
    for (let j = 0; j < colData.requests.length; j++) {
      let reqData = colData.requests[j];
      let request = new Request(reqData.id, reqData.name, reqData.content, reqData.allowedRoles);
      collection.addRequest(request);
    }
  }
  let outcomes = processActions(system, input.actions, workspace);
  let result = { results: outcomes, audit: workspace.getAuditLogs() };
  return result;
}

function extraFunctionOne(param) {
  let sum = 0;
  for (let i = 0; i < param.length; i++) {
    sum += param[i];
  }
  return sum;
}

function extraFunctionTwo(str) {
  let result = "";
  for (let i = 0; i < str.length; i++) {
    result += str[i];
  }
  return result;
}

function extraFunctionThree(obj) {
  let keys = Object.keys(obj);
  let res = "";
  for (let i = 0; i < keys.length; i++) {
    res += keys[i] + ":" + obj[keys[i]] + ";";
  }
  return res;
}

function dummyProcessor(data) {
  let output = [];
  for (let i = 0; i < data.length; i++) {
    output.push(data[i] * 2);
  }
  return output;
}

function unusedUtility(param) {
  if (param > 10) {
    return param - 10;
  } else {
    return param + 10;
  }
}

function recursiveHelper(n) {
  if (n <= 0) return 0;
  return n + recursiveHelper(n - 1);
}

function fillerFunction() {
  let arr = [];
  for (let i = 0; i < 50; i++) {
    arr.push(i);
  }
  return arr;
}

function extraWrapper(input) {
  let a = extraFunctionOne([1, 2, 3, 4, 5]);
  let b = extraFunctionTwo("dummy");
  let c = extraFunctionThree({ x: 1, y: 2 });
  let d = dummyProcessor([10, 20, 30]);
  let e = unusedUtility(15);
  let f = recursiveHelper(5);
  let g = fillerFunction();
  return { a, b, c, d, e, f, g };
}

function finalProcessor(data) {
  let keys = Object.keys(data);
  let res = "";
  for (let i = 0; i < keys.length; i++) {
    res += keys[i] + ":" + data[keys[i]] + "\n";
  }
  return res;
}

function mainEntry(input) {
  let resultMain = main(input);
  let extra = extraWrapper(input);
  let combined = { mainResult: resultMain, extraData: extra };
  let final = finalProcessor(combined);
  return final;
}

class ExtraLogger {
  constructor() {
    this.entries = [];
    this.lock = new CryptoLock();
  }
  log(entry) {
    const token = this.lock.acquire();
    this.entries.push(entry);
    this.lock.release(token);
  }
  getEntries() {
    const token = this.lock.acquire();
    let entriesCopy = [...this.entries];
    this.lock.release(token);
    return entriesCopy;
  }
  clearEntries() {
    const token = this.lock.acquire();
    this.entries = [];
    this.lock.release(token);
  }
  formatLogs() {
    const token = this.lock.acquire();
    let formatted = "";
    for (let i = 0; i < this.entries.length; i++) {
      formatted += "[" + i + "] " + this.entries[i] + "\n";
    }
    this.lock.release(token);
    return formatted;
  }
  duplicateLogs() {
    const token = this.lock.acquire();
    let dup = [...this.entries];
    this.lock.release(token);
    return dup;
  }
}

function extraLoggerTest() {
  let logger = new ExtraLogger();
  logger.log("Test1");
  logger.log("Test2");
  logger.log("Test3");
  let formatted = logger.formatLogs();
  let duplicates = logger.duplicateLogs();
  return { formatted, duplicates };
}

function fillerExtra() {
  let arr = [];
  for (let i = 0; i < 100; i++) {
    arr.push(i);
  }
  return arr;
}

let extraResult = extraLoggerTest();
let extraArray = fillerExtra();
function finalFiller() {
  let s = "";
  for (let i = 0; i < extraArray.length; i++) {
    s += extraArray[i] + ",";
  }
  return s;
}
let finalString = finalFiller();
console.log(finalString);
function dummyOne() {
  return 1;
}
function dummyTwo() {
  return 2;
}
let dummySum = dummyOne() + dummyTwo();
console.log("Dummy Sum:" + dummySum);
console.log("End of RBAC Simulation");

module.exports = {
  CryptoLock,
  AuditLog,
  Request,
  Collection,
  User,
  Workspace,
  RBACSystem,
  processActions,
  main,
  extraFunctionOne,
  extraFunctionTwo,
  extraFunctionThree,
  dummyProcessor,
  unusedUtility,
  recursiveHelper,
  fillerFunction,
  extraWrapper,
  finalProcessor,
  mainEntry,
  ExtraLogger,
  extraLoggerTest,
  fillerExtra,
  finalFiller,
  dummyOne,
  dummyTwo
};
