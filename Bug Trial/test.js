const crypto = require('crypto');
const { describe, test, expect } = require('@jest/globals');
const { CryptoLock,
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
} = require("./main1");

describe("RBAC System Simulation", () => {
  let workspace, system, adminUser, editorUser, viewerUser, collection, request;

  beforeEach(() => {
    // Initialize Workspace and Users
    workspace = new Workspace("TestWorkspace");
    adminUser = new User("admin", "Admin");
    editorUser = new User("editor", "Editor");
    viewerUser = new User("viewer", "Viewer");
    workspace.addUser(adminUser);
    workspace.addUser(editorUser);
    workspace.addUser(viewerUser);

    // Initialize a Collection and a Request
    collection = new Collection("col1", "TestCollection", ["Admin", "Editor", "Viewer"]);
    workspace.addCollection(collection);
    request = new Request("req1", "TestRequest", "Initial Content", ["Admin", "Editor"]);
    collection.addRequest(request);

    // Create the RBAC System instance
    system = new RBACSystem(workspace);
  });

  test("should log user additions in the audit log", () => {
    const logs = workspace.getAuditLogs();
    expect(logs).toContain("User admin added with role Admin");
    expect(logs).toContain("User editor added with role Editor");
    expect(logs).toContain("User viewer added with role Viewer");
  });

  test("should prevent viewRequest when user lacks sufficient permission", () => {
    // viewer's role is insufficient to view a request that requires at least Editor-level permission
    const result = system.viewRequest(viewerUser, "col1", "req1");
    expect(result).toBeNull();
  });

  test("should allow viewRequest when user has sufficient permission", () => {
    const result = system.viewRequest(editorUser, "col1", "req1");
    expect(result).not.toBeNull();
    expect(result.getInfo().name).toBe("TestRequest");
  });

  test("should allow editRequest when user has Editor-level permission", () => {
    const success = system.editRequest(editorUser, "col1", "req1", "Updated Content");
    expect(success).toBe(true);
    const updatedRequest = collection.getRequestById("req1");
    expect(updatedRequest.content).toBe("Updated Content");
  });

  test("should prevent editRequest for a user without sufficient permission", () => {
    // viewer should not be allowed to edit the request
    const success = system.editRequest(viewerUser, "col1", "req1", "New Content");
    expect(success).toBe(false);
  });

  test("should log action when a request is executed", () => {
    const success = system.executeRequest(editorUser, "col1", "req1");
    expect(success).toBe(true);
    const logs = workspace.getAuditLogs();
    expect(logs).toContain("User editor executed request TestRequest");
  });

  test("should allow deleteRequest only for Admin", () => {
    // Attempt deletion by a non-admin should fail
    let success = system.deleteRequest(editorUser, "col1", "req1");
    expect(success).toBe(false);
    // Admin deletion should succeed
    success = system.deleteRequest(adminUser, "col1", "req1");
    expect(success).toBe(true);
    const reqAfterDelete = collection.getRequestById("req1");
    expect(reqAfterDelete).toBeNull();
  });

  test("should allow addRequest if user has at least Editor-level permission", () => {
    const newReq = new Request("req2", "NewRequest", "New Content", ["Admin", "Editor"]);
    const success = system.addRequest(editorUser, "col1", newReq);
    expect(success).toBe(true);
    const fetchedReq = collection.getRequestById("req2");
    expect(fetchedReq).not.toBeNull();
    const logs = workspace.getAuditLogs();
    expect(logs).toContain("User editor added request NewRequest");
  });

  test("should prevent addCollection for non-admin users", () => {
    const newCol = new Collection("col2", "NewCollection", ["Admin", "Editor"]);
    const success = system.addCollection(editorUser, newCol);
    expect(success).toBe(false);
  });

  test("should allow addCollection for Admin users", () => {
    const newCol = new Collection("col2", "NewCollection", ["Admin", "Editor"]);
    const success = system.addCollection(adminUser, newCol);
    expect(success).toBe(true);
    const fetchedCol = workspace.getCollectionById("col2");
    expect(fetchedCol).not.toBeNull();
    const logs = workspace.getAuditLogs();
    expect(logs).toContain("Collection NewCollection added");
  });

  test("should process a batch of actions correctly", () => {
    const actions = [
      { type: "view", username: "editor", collectionId: "col1", requestId: "req1" },
      { type: "edit", username: "editor", collectionId: "col1", requestId: "req1", newContent: "Edited via action" },
      { type: "execute", username: "editor", collectionId: "col1", requestId: "req1" },
      { type: "delete", username: "admin", collectionId: "col1", requestId: "req1" },
      { type: "addRequest", username: "editor", collectionId: "col1", request: { id: "req3", name: "ActionRequest", content: "ActionContent", allowedRoles: ["Admin", "Editor"] } },
      { type: "addCollection", username: "admin", collection: { id: "col3", name: "ActionCollection", allowedRoles: ["Admin", "Editor"] } }
    ];
    const outcomes = processActions(system, actions, workspace);
    expect(outcomes.length).toBe(6);
    const deleteOutcome = outcomes.find(o => o.action === "delete");
    expect(deleteOutcome.status).toBe("Success");
  });

  test("should correctly duplicate a Request and copy allowedRoles", () => {
    const duplicate = request.duplicate();
    expect(duplicate).not.toBe(request);
    expect(duplicate.getInfo()).toEqual(request.getInfo());
    duplicate.allowedRoles.push("Viewer");
    expect(request.allowedRoles).not.toContain("Viewer");
  });

  test("should update a User's role correctly", () => {
    editorUser.changeRole("Admin");
    expect(editorUser.getRole()).toBe("Admin");
  });

  test("should list all users and collections in the workspace", () => {
    const usersList = workspace.listUsers();
    expect(usersList.length).toBe(3);
    const collectionsList = workspace.listCollections();
    expect(collectionsList.length).toBe(1);
  });
});

describe("CryptoLock and AuditLog Concurrency", () => {
  test("CryptoLock should acquire and release correctly", () => {
    const lock = new CryptoLock();
    const token = lock.acquire();
    expect(lock.locked).toBe(true);
    lock.release(token);
    expect(lock.locked).toBe(false);
  });

  test("AuditLog should add and retrieve logs correctly", () => {
    const auditLog = new AuditLog();
    auditLog.add("Entry1");
    auditLog.add("Entry2");
    const logs = auditLog.getLogs();
    expect(logs).toContain("Entry1");
    expect(logs).toContain("Entry2");
  });

  test("AuditLog clear should remove all log entries", () => {
    const auditLog = new AuditLog();
    auditLog.add("Entry1");
    auditLog.add("Entry2");
    auditLog.clear();
    const logs = auditLog.getLogs();
    expect(logs.length).toBe(0);
  });
});

describe("ExtraLogger Tests", () => {
  let logger;
  beforeEach(() => {
    logger = new ExtraLogger();
  });

  test("should log and format entries correctly", () => {
    logger.log("Test1");
    logger.log("Test2");
    logger.log("Test3");
    const formatted = logger.formatLogs();
    expect(formatted).toContain("[0] Test1");
    expect(formatted).toContain("[1] Test2");
    expect(formatted).toContain("[2] Test3");
  });

  test("should duplicate log entries accurately", () => {
    logger.log("EntryA");
    logger.log("EntryB");
    const duplicate = logger.duplicateLogs();
    expect(duplicate).toEqual(logger.getEntries());
  });
});
