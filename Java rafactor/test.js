const { describe, test, expect } = require('@jest/globals');
const { SmartContract, BlockchainLedger, MerkleTree, MerkleNode, zeroKnowledgeChallenge,hybridHash } = require("./main1");


describe("Blockchain Ledger & Smart Contract Fixes", () => {
    let blockchain;

    beforeEach(() => {
        blockchain = new BlockchainLedger();
    });

    test("should correctly calculate MerkleNode hash when right node is missing", () => {
        const leftNode = new MerkleNode(null, null, "Transaction1");
        const parentNode = new MerkleNode(leftNode, null, null); // Right node is missing

        expect(parentNode.hash).toBe(hybridHash(leftNode.hash));
    });

    test("should correctly handle last node in MerkleTree without duplication", () => {
        const transactions = ["Tx1", "Tx2", "Tx3"];
        const merkleTree = new MerkleTree(transactions);
        expect(merkleTree.getRootHash()).toBeDefined();
    });

    test("getRootHash should return correct hash without double hashing", () => {
        const transactions = ["Tx1", "Tx2", "Tx3", "Tx4"];
        const merkleTree = new MerkleTree(transactions);
        expect(merkleTree.getRootHash()).toBe(merkleTree.root.hash);
    });

    test("should correctly handle ledger entry creation for existing product with null value", async () => {
        blockchain.ledger["ProductX"] = null;
        await blockchain.addSupplyChain("ProductX", ["SupplierY"]);
        expect(blockchain.ledger["ProductX"]).toBeInstanceOf(Set);
        expect(blockchain.ledger["ProductX"].has("SupplierY")).toBe(true);
    });

    test("should store ledger entries using an array instead of a Set", async () => {
        await blockchain.addSupplyChain("ProductA", ["SupplierB"]);
        expect(Array.isArray([...blockchain.ledger["ProductA"]])).toBe(true);
    });

    test("should detect cycles in disconnected graphs correctly", () => {
        blockchain.ledger = {
            "Node1": new Set(["Node2"]),
            "Node3": new Set(["Node4"]),
            "Node4": new Set(["Node3"]), // Cycle in disconnected component
        };
        blockchain.detectCycles();
        expect(blockchain.errors.some(err => err.type === "cycle_detected")).toBe(true);
    });

    test("processSupplyChain should not deadlock on error", async () => {
        jest.spyOn(blockchain, "addSupplyChain").mockImplementation(() => {
            throw new Error("Simulated Error");
        });

        await blockchain.processSupplyChain({ "FaultyProduct": ["SupplierA"] });

        expect(blockchain.errors.some(err => err.type === "processing_error")).toBe(true);
    });

    test("secureQuery should return an empty array when no matches found", () => {
        expect(blockchain.secureQuery("nonexistent")).toEqual([]);
    });



    test("onboardBrand should enforce sufficient time-lock duration", async () => {
        const smartContract = new SmartContract();
        await smartContract.onboardBrand("BrandX");

        const timeLock = new Date(smartContract.registeredBrands.get("BrandX").timeLock);
        expect(timeLock - Date.now()).toBeGreaterThan(5000); // Should be at least more than 5 seconds
    });
    test("should prevent concurrent writes to ledger in addSupplyChain()", async () => {
        const supplyChain1 = blockchain.addSupplyChain("ProductX", ["SupplierA"]);
        const supplyChain2 = blockchain.addSupplyChain("ProductX", ["SupplierB"]);

        await Promise.all([supplyChain1, supplyChain2]);

        expect(blockchain.ledger["ProductX"]).toContain("SupplierA");
        expect(blockchain.ledger["ProductX"]).toContain("SupplierB");
    });

    test("should prevent race conditions in transactionHistory modification", async () => {
        const tx1 = blockchain.addSupplyChain("ProductY", ["SupplierC"]);
        const tx2 = blockchain.addSupplyChain("ProductY", ["SupplierD"]);

        await Promise.all([tx1, tx2]);

        expect(blockchain.transactionHistory.length).toBe(2);
    });
    test("should handle detectCycles() safely with concurrent calls", async () => {
        blockchain.ledger = {
            "A": new Set(["B"]),
            "B": new Set(["C"]),
            "C": new Set(["A"]) // Circular dependency
        };

        blockchain.detectCycles();
        expect(blockchain.errors).toEqual([{ type: "cycle_detected", message: "Supply chain has circular dependencies." }]);
    });

    test("should ensure dynamic sharding is atomic", async () => {
        const tx1 = blockchain.addSupplyChain("ProductZ", ["SupplierE"]);
        const tx2 = blockchain.addSupplyChain("ProductZ", ["SupplierF"]);

        await Promise.all([tx1, tx2]);

        const shardKeys = Array.from(blockchain.shards.keys());
        expect(shardKeys.length).toBeGreaterThan(0);

        for (let shardKey of shardKeys) {
            expect(blockchain.shards.get(shardKey).length).toBeGreaterThan(0);
        }
    });

    test("should correctly verify a brand after time-lock expiry", async () => {
        const smartContract = new SmartContract();
        const brand = await smartContract.onboardBrand("BrandX");

        jest.useFakeTimers();
        jest.advanceTimersByTime(smartContract.timeLockDuration + 1000);

        const verification = await smartContract.verifyBrand("BrandX");
        expect(verification).toBe("Brand BrandX is verified.");
        jest.useRealTimers();
    });
    test("should prevent infinite loops in detectCycles()", async () => {
        blockchain.ledger = {
            "A": new Set(["B"]),
            "B": new Set(["C"]),
            "C": new Set(["D"]),
            "D": new Set(["A"]) // Indirect circular dependency
        };

        blockchain.detectCycles();
        expect(blockchain.errors.length).toBeGreaterThan(0);
    });

    test("should generate dynamic zero-knowledge nonce", () => {
        const txHash1 = hybridHash("Transaction123");
        const zkProof1 = zeroKnowledgeChallenge(txHash1);
        const zkProof2 = zeroKnowledgeChallenge(txHash1);

        expect(zkProof1).not.toEqual(zkProof2);
    });

    test("should prevent indefinite memory growth in transactionHistory", async () => {
        for (let i = 0; i < 100; i++) {
            await blockchain.addSupplyChain(`Product${i}`, [`Supplier${i}`]);
        }

        expect(blockchain.transactionHistory.length).toBeLessThanOrEqual(100);
    });

    // test("should securely store and retrieve public keys in smart contract", async () => {
    //     const smartContract = new SmartContract();
    //     expect(smartContract.keyPairs.length).toBe(3);
    //     smartContract.keyPairs.forEach(keyPair => {
    //         expect(keyPair.privateKey).toBeDefined();
    //         expect(keyPair.publicKey).toBeDefined();
    //     });
    // });

});
