const crypto = require("crypto"); 
const { describe, test, expect } = require('@jest/globals');
const { Mutex,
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
} = require("./main");


describe("SaaSApplication Concurrency and Synchronization Tests", () => {
  let app;
  beforeEach(() => {
    app = new SaaSApplication();
  });

  test("should correctly update DataStore with concurrent addRecord calls", async () => {
    const ds = new DataStore();
    await Promise.all([
      ds.addRecord("key1", "value1"),
      ds.addRecord("key2", "value2")
    ]);
    const records = await ds.getAllRecords();
    expect(records).toEqual({ key1: "value1", key2: "value2" });
  });

  test("should prevent duplicate tenant creation when called concurrently", async () => {
    const tenantManager = new TenantManager();
    const [t1, t2] = await Promise.all([
      tenantManager.createTenant("TenantA", { config: "A" }),
      tenantManager.createTenant("TenantA", { config: "A" })
    ]);
    expect(t1).toBe(t2);
    const allTenants = await tenantManager.getAllTenants();
    expect(allTenants.length).toBe(1);
  });

  test("should correctly compute storage usage with concurrent allocation", async () => {
    const rm = new ResourceManager();
    await Promise.all([
      rm.allocateStorage(10),
      rm.allocateStorage(20)
    ]);
    const usage = await rm.getStorageUsage();
    expect(usage).toBe(30);
  });

  test("should correctly compute storage usage with concurrent release", async () => {
    const rm = new ResourceManager();
    await rm.allocateStorage(30);
    await Promise.all([
      rm.releaseStorage(10),
      rm.releaseStorage(5)
    ]);
    const usage = await rm.getStorageUsage();
    expect(usage).toBe(15);
  });

  test("should execute all compute tasks added concurrently exactly once", async () => {
    const rm = new ResourceManager();
    const task1 = jest.fn(() => Promise.resolve(1));
    const task2 = jest.fn(() => Promise.resolve(2));
    await Promise.all([
      rm.addComputeTask(task1),
      rm.addComputeTask(task2)
    ]);
    const results = await rm.runComputeTasks();
    expect(results).toContain(1);
    expect(results).toContain(2);
    expect(rm.computeTasks.length).toBe(0);
  });

  test("should maintain correct permissions with concurrent grant and revoke operations", async () => {
    const ac = new AccessControl();
    await Promise.all([
      ac.grantPermission("TenantA", "read"),
      ac.grantPermission("TenantA", "write"),
      ac.grantPermission("TenantA", "delete")
    ]);
    expect(await ac.checkPermission("TenantA", "read")).toBe(true);
    await Promise.all([
      ac.revokePermission("TenantA", "read"),
      ac.revokePermission("TenantA", "write")
    ]);
    expect(await ac.checkPermission("TenantA", "read")).toBe(false);
    expect(await ac.checkPermission("TenantA", "write")).toBe(false);
    expect(await ac.checkPermission("TenantA", "delete")).toBe(true);
  });

  test("should return error for invalid compute operation", async () => {
    // Create a tenant and assign compute permission.
    await app.tenantManager.createTenant("TenantB", {});
    await app.accessControl.grantPermission("TenantB", "compute");
    const result = await app.performOperation({
      tenantId: "TenantB",
      type: "compute",
      compute: "notAFunction",
      value: 10,
      permission: "compute"
    });
    expect(result).toBe("Invalid compute operation");
  });

  test("should read and cache record correctly", async () => {
    await app.initializeTenants([{ id: "TenantC", config: {} }]);
    await app.accessControl.grantPermission("TenantC", "create");
    await app.accessControl.grantPermission("TenantC", "read");
    await app.securityManager.generateKey("TenantC");

    const createResult = await app.performOperation({
      tenantId: "TenantC",
      type: "create",
      key: "key1",
      value: "value1",
      permission: "create"
    });
    expect(createResult).toBe("Record created");

    const readResult = await app.performOperation({
      tenantId: "TenantC",
      type: "read",
      key: "key1",
      permission: "read"
    });
    expect(readResult).toBe("value1");
  });

  test("should only remove specified cache entry on deletion", async () => {
    await app.initializeTenants([{ id: "TenantD", config: {} }]);
    await app.accessControl.grantPermission("TenantD", "create");
    await app.accessControl.grantPermission("TenantD", "delete");
    await app.accessControl.grantPermission("TenantD", "read");
    await app.securityManager.generateKey("TenantD");

    await app.performOperation({
      tenantId: "TenantD",
      type: "create",
      key: "key1",
      value: "value1",
      permission: "create"
    });
    await app.performOperation({
      tenantId: "TenantD",
      type: "create",
      key: "key2",
      value: "value2",
      permission: "create"
    });
    await app.performOperation({
      tenantId: "TenantD",
      type: "delete",
      key: "key1",
      permission: "delete"
    });
    const readKey2 = await app.performOperation({
      tenantId: "TenantD",
      type: "read",
      key: "key2",
      permission: "read"
    });
    expect(readKey2).toBe("value2");
  });

  test("should fail to update a non-existent record", async () => {
    await app.initializeTenants([{ id: "TenantE", config: {} }]);
    await app.accessControl.grantPermission("TenantE", "update");
    const updateResult = await app.performOperation({
      tenantId: "TenantE",
      type: "update",
      key: "nonexistent",
      value: "newValue",
      permission: "update"
    });
    expect(updateResult).toBe("Record not found for update");
  });

  test("should set and get tenant configuration consistently under concurrent updates", async () => {
    const cm = new ConfigurationManager();
    await Promise.all([
      cm.setConfig("TenantF", { setting: "A" }),
      cm.setConfig("TenantF", { setting: "B" }),
      cm.setConfig("TenantF", { setting: "C" })
    ]);
    const config = await cm.getConfig("TenantF");
    expect(["A", "B", "C"]).toContain(config.setting);
  });

  test("should correctly encrypt and decrypt data with provided key", async () => {
    const sm = new SecurityManager();
    const tenantId = "TenantG";
    await sm.generateKey(tenantId);
    const key = await sm.getKey(tenantId);
    const plaintext = "secret";
    const ciphertext = sm.encrypt(plaintext, key);
    const decrypted = sm.decrypt(ciphertext, key);
    expect(decrypted).toBe(plaintext);
  });

  test("should process compute tasks added during execution in the next run", async () => {
    const rm = new ResourceManager();
    let extraTaskCalled = false;
    await rm.addComputeTask(async () => {
      // During execution, schedule an extra task.
      setTimeout(() => {
        rm.addComputeTask(async () => {
          extraTaskCalled = true;
          return "extra";
        });
      }, 10);
      return "first";
    });
    const results1 = await rm.runComputeTasks();
    expect(results1).toEqual(["first"]);
    // Allow extra task to be added.
    await new Promise((r) => setTimeout(r, 20));
    const results2 = await rm.runComputeTasks();
    expect(results2).toEqual(["extra"]);
    expect(extraTaskCalled).toBe(true);
  });

  test("should process bulk operations sequentially and report outcomes correctly", async () => {
    await app.initializeTenants([{ id: "TenantH", config: {} }]);
    await app.accessControl.grantPermission("TenantH", "create");
    await app.accessControl.grantPermission("TenantH", "update");
    await app.accessControl.grantPermission("TenantH", "delete");
    await app.accessControl.grantPermission("TenantH", "read");
    await app.securityManager.generateKey("TenantH");

    const ops = [
      { tenantId: "TenantH", type: "create", key: "key1", value: "value1", permission: "create" },
      { tenantId: "TenantH", type: "update", key: "nonexistent", value: "value2", permission: "update" },
      { tenantId: "TenantH", type: "create", key: "key2", value: "value3", permission: "create" }
    ];
    const outcomes = await app.performBulkOperations(ops);
    expect(outcomes[0]).toBe("Record created");
    expect(outcomes[1]).toBe("Record not found for update");
    expect(outcomes[2]).toBe("Record created");
  });

  test("should isolate tenant operations across managers using global lock", async () => {
    await app.initializeTenants([{ id: "TenantI", config: {} }, { id: "TenantJ", config: {} }]);
    await app.accessControl.grantPermission("TenantI", "create");
    await app.accessControl.grantPermission("TenantJ", "create");
    await app.securityManager.generateKey("TenantI");
    await app.securityManager.generateKey("TenantJ");

    const op1 = app.performOperation({ tenantId: "TenantI", type: "create", key: "key", value: "valueI", permission: "create" });
    const op2 = app.performOperation({ tenantId: "TenantJ", type: "create", key: "key", value: "valueJ", permission: "create" });
    const results = await Promise.all([op1, op2]);
    expect(results).toEqual(["Record created", "Record created"]);

    const dataI = await app.getTenantData("TenantI");
    const dataJ = await app.getTenantData("TenantJ");
    expect(Object.keys(dataI).length).toBe(1);
    expect(Object.keys(dataJ).length).toBe(1);
  });

  test("should maintain cache integrity with concurrent set operations", async () => {
    const cm = new CacheManager();
    await Promise.all([
      cm.setCache("TenantK", "key", "value1"),
      cm.setCache("TenantK", "key", "value2")
    ]);
    const cacheValue = await cm.getCache("TenantK", "key");
    expect(["value1", "value2"]).toContain(cacheValue);
  });

  test("should initialize tenants idempotently when called concurrently", async () => {
    const tenants = [{ id: "TenantL", config: { setting: "x" }, permissions: ["read"] }];
    await Promise.all([
      app.initializeTenants(tenants),
      app.initializeTenants(tenants)
    ]);
    const tenant = await app.tenantManager.getTenant("TenantL");
    expect(tenant).toBeDefined();
    const config = await app.configManager.getConfig("TenantL");
    expect(config).toEqual({ setting: "x" });
    const key = await app.securityManager.getKey("TenantL");
    expect(key).toBe("key_TenantL");
  });

  test("should return null for failing compute tasks", async () => {
    const rm = new ResourceManager();
    await rm.addComputeTask(async () => {
      throw new Error("failure");
    });
    const results = await rm.runComputeTasks();
    expect(results).toEqual([null]);
  });

  test("should execute operations sequentially even with asynchronous interleaving", async () => {
    await app.initializeTenants([{ id: "TenantM", config: {} }]);
    await app.accessControl.grantPermission("TenantM", "create");
    await app.accessControl.grantPermission("TenantM", "update");
    await app.accessControl.grantPermission("TenantM", "read");
    await app.securityManager.generateKey("TenantM");

    const opCreate = app.performOperation({
      tenantId: "TenantM",
      type: "create",
      key: "key",
      value: "initial",
      permission: "create"
    });
    const opUpdate = new Promise((resolve) =>
      setTimeout(
        () =>
          resolve(
            app.performOperation({
              tenantId: "TenantM",
              type: "update",
              key: "key",
              value: "updated",
              permission: "update"
            })
          ),
        100
      )
    );
    await Promise.all([opCreate, opUpdate]);
    const readResult = await app.performOperation({
      tenantId: "TenantM",
      type: "read",
      key: "key",
      permission: "read"
    });
    expect(readResult).toBe("updated");
  });

  test("should return error for invalid operation input", async () => {
    const result = await app.performOperation({});
    expect(result).toBe("Invalid operation input");
  });
});
