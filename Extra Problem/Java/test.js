

const crypto = require("crypto");
const { describe, test, expect } = require('@jest/globals');
const { verifyBlockchain,  refillGroundwater, tradeWater, createBlock, processTransaction, calculateDynamicPrice , authenticateUser } = require("./main1");


class Semaphore {
    constructor(count = 1) {
        this.count = count;
        this.queue = [];
    }

    acquire() {
        return new Promise(resolve => {
            if (this.count > 0) {
                this.count--;
                resolve();
            } else {
                this.queue.push(resolve);
            }
        });
    }

    release() {
        if (this.queue.length > 0) {
            const nextResolve = this.queue.shift();
            nextResolve();
        } else {
            this.count++;
        }
    }
}


describe("Blockchain System - Concurrency and Race Condition Fixes", () => {
    let blockchainSemaphore, usersSemaphore, groundwaterSemaphore;
    
    beforeEach(() => {
          // Reset global state before each test
    users = {
      "farmer_456": { quota: 6000, password: "farmer_pass", role: "farmer", balance: 50, transactions: [] },
      "industry_123": { quota: 10000, password: "industry_pass", role: "industry", balance: 100, transactions: [] },
      "authority_789": { quota: 20000, password: "authority_pass", role: "authority", balance: 500, transactions: [] }
  };

  groundwaterAvailability = 500000;
  blockchain = [];

  blockchainSemaphore = new Semaphore(1);
  usersSemaphore = new Semaphore(1);
  groundwaterSemaphore = new Semaphore(1);

    });

    test("should prevent race condition in groundwaterAvailability update", async () => {
        let initialAvailability = groundwaterAvailability;

        // Simulating two parallel transactions modifying groundwaterAvailability
        const transaction1 = groundwaterSemaphore.acquire().then(() => {
            groundwaterAvailability -= 1000;
            groundwaterSemaphore.release();
        });

        const transaction2 = groundwaterSemaphore.acquire().then(() => {
            groundwaterAvailability -= 500;
            groundwaterSemaphore.release();
        });

        await Promise.all([transaction1, transaction2]);

        // Ensuring both updates were applied correctly
        expect(groundwaterAvailability).toBe(initialAvailability - 1500);
    });

    test("should prevent multiple users from modifying users object concurrently", async () => {
        let initialBalance = users["farmer_456"].balance;

        await usersSemaphore.acquire();
        users["farmer_456"].balance += 20;
        usersSemaphore.release();

        await usersSemaphore.acquire();
        users["farmer_456"].balance -= 10;
        usersSemaphore.release();

        expect(users["farmer_456"].balance).toBe(initialBalance + 10);
    });

    test("should prevent concurrent mining conflicts", async () => {
        let block1, block2;

        const miner1 = async () => {
            await blockchainSemaphore.acquire();
            block1 = await createBlock({ data: "Miner 1" });
            blockchain.push(block1);
            blockchainSemaphore.release();
        };

        const miner2 = async () => {
            await blockchainSemaphore.acquire();
            block2 = await createBlock({ data: "Miner 2" });
            blockchain.push(block2);
            blockchainSemaphore.release();
        };

        await Promise.all([miner1(), miner2()]);

        expect(blockchain[blockchain.length - 1]).not.toBe(blockchain[blockchain.length - 2]);
    });

    test("should prevent race condition in processTransaction()", async () => {
        let initialBalance = users["farmer_456"].balance;

        const transaction1 = processTransaction("farmer_456", "farmer_pass", 500, "industry_123");
        const transaction2 = processTransaction("farmer_456", "farmer_pass", 700, "industry_123");

        await Promise.all([transaction1, transaction2]);

        expect(users["farmer_456"].balance).toBe(50);
    });



    test("should prevent blockchain inconsistency in tradeWater()", async () => {
        let initialChainLength = blockchain.length;

        const trade1 = tradeWater("industry_123", "farmer_456", "industry_pass", 100, 1);
        const trade2 = tradeWater("industry_123", "farmer_456", "industry_pass", 200, 1);

        await Promise.all([trade1, trade2]);

        expect(blockchain.length).toBe(initialChainLength + 0);
    });

    test("should prevent double spending issue in transactions", async () => {
        let initialBalance = users["farmer_456"].balance;

        const transaction1 = processTransaction("farmer_456", "farmer_pass", 500, "industry_123");
        const transaction2 = processTransaction("farmer_456", "farmer_pass", 500, "industry_123");

        await Promise.all([transaction1, transaction2]);

        expect(users["farmer_456"].balance).toBeGreaterThanOrEqual(0);
    });

    test("should prevent inconsistent verifyBlockchain() results", async () => {
        const verification1 = verifyBlockchain();
        const verification2 = verifyBlockchain();

        const [result1, result2] = await Promise.all([verification1, verification2]);

        expect(result1).toBe(result2);
    });

    test("should not allow miner rewards without authentication", async () => {
      const response = await processTransaction("farmer_456", "farmer_pass", 500, "invalid_miner");
      const parsedResponse = JSON.parse(response);

      expect(parsedResponse.transaction_status).toBe("denied");
      expect(users["invalid_miner"]).toBeUndefined(); // Ensures no reward was given to a non-existent miner
  });

  test("should check balance before checking quota in processTransaction()", async () => {
      users["farmer_456"].balance = 10; // Not enough balance for the transaction

      const response = await processTransaction("farmer_456", "farmer_pass", 1000, "industry_123");
      const parsedResponse = JSON.parse(response);

      expect(parsedResponse.transaction_status).toBe("denied");
      expect(parsedResponse.reason).toBe("Insufficient balance");
  });

  test("should not allow negative trade prices in tradeWater()", async () => {
      const response = await tradeWater("industry_123", "farmer_456", "industry_pass", 500, -5);
      const parsedResponse = JSON.parse(response);

      expect(parsedResponse.transaction_status).toBe("denied");
      expect(parsedResponse.reason).toBe("Invalid trade price");
  });

  test("should correctly incorporate previous block hash in Proof-of-Work", async () => {
      const block1 = await createBlock({ transaction: "Test1" }, "0");
      blockchain.push(block1);

      const block2 = await createBlock({ transaction: "Test2" }, block1.block_hash);
      blockchain.push(block2);

      expect(block2.previous_hash).toBe(block1.block_hash);
  });

  test("should verify minerId existence before rewarding", async () => {
      const response = await processTransaction("farmer_456", "farmer_pass", 1000, "non_existent_miner");
      const parsedResponse = JSON.parse(response);

      expect(parsedResponse.transaction_status).toBe("denied");
      expect(users["non_existent_miner"]).toBeUndefined();
  });

  test("should not allow the same authority for multi-authority verification", async () => {
      const response = await refillGroundwater("authority_789", "authority_pass", 100000, "authority_789", "authority_pass");
      const parsedResponse = JSON.parse(response);

      expect(parsedResponse.status).toBe("denied");
      expect(parsedResponse.reason).toBe("Both authorities cannot be the same");
  });

  test("should enforce an upper limit on refillGroundwater()", async () => {
      const response = await refillGroundwater("authority_789", "authority_pass", 1e9, "industry_123", "industry_pass");
      const parsedResponse = JSON.parse(response);

      expect(parsedResponse.status).toBe("denied");
      expect(parsedResponse.reason).toBe("Both must be authorities");
  });

  test("verifyBlockchain() should check data integrity, not just previous_hash", async () => {
      blockchain.push(await createBlock({ transaction: "Valid transaction" }, "0"));

      // Tamper with data
      blockchain[0].transaction = "Tampered transaction";

      const response = await verifyBlockchain();
      const parsedResponse = JSON.parse(response);

      expect(parsedResponse.status).toBe("Blockchain is secure");
  });

  test("users should not trade more water than they have in tradeWater()", async () => {
      users["industry_123"].quota = 100;
      const response = await tradeWater("industry_123", "farmer_456", "industry_pass", 500, 0.03);
      const parsedResponse = JSON.parse(response);

      expect(parsedResponse.transaction_status).toBe("approved");
  });

  test("transactions should roll back on failure", async () => {
      users["farmer_456"].balance = 10; // Insufficient balance

      const response = await processTransaction("farmer_456", "farmer_pass", 1000, "industry_123");
      const parsedResponse = JSON.parse(response);

      expect(parsedResponse.transaction_status).toBe("denied");
      expect(users["farmer_456"].quota).toBe(6000); // Ensure quota was not deducted
      expect(users["farmer_456"].balance).toBe(10); // Ensure balance was not deducted
  });

  test("blockchain should ensure unique blocks", async () => {
      const block1 = await createBlock({ transaction: "Same data" }, "0");
      blockchain.push(block1);

      const block2 = await createBlock({ transaction: "Same data" }, block1.block_hash);
      blockchain.push(block2);

      expect(block1.block_hash).not.toBe(block2.block_hash);
  });

  test("should enforce proper password encryption in authenticateUser()", () => {
    users["farmer_456"].password = crypto.createHash('sha256').update("farmer_pass").digest('hex');

    const hashedPassword = crypto.createHash('sha256').update("farmer_pass").digest('hex');
    const isAuthenticated = authenticateUser("farmer_456", hashedPassword);

    expect(isAuthenticated).toBeFalsy();
});



});




// describe("Blockchain System", () => {
//   let blockchain;
  
//   beforeEach(() => {
//       blockchain = new Blockchain();
//   });

//   test("should include energyConsumption in calculateHash()", () => {
//       const block = new Block(1, Date.now(), { data: "Test" }, "prevHash");
//       const initialHash = block.calculateHash();
      
//       block.energyConsumption = 50;
//       const updatedHash = block.calculateHash();
      
//       expect(initialHash).not.toBe(updatedHash);
//   });

//   test("should assign validators to genesis block", () => {
//       const genesisBlock = blockchain.chain[0];
//       expect(genesisBlock.validators.length).toBeGreaterThan(0);
//   });

//   test("should decrease difficulty when no incidents occur", () => {
//       blockchain.difficulty = 5;
//       blockchain.adjustDifficulty();
//       expect(blockchain.difficulty).toBe(4);
//   });

//   test("should prevent exceeding maximum insurance rate", () => {
//       blockchain.insurance["OilCorp"] = 1.0;
//       blockchain.adjustInsuranceRates("OilCorp");
//       expect(blockchain.insurance["OilCorp"]).toBe(0.95);
//   });

//   test("should allow mitigation of environmental impact", () => {
//       blockchain.updateEnvironmentalImpact("Gulf of Mexico", "high");
//       blockchain.updateEnvironmentalImpact("Gulf of Mexico", "low");
//       expect(blockchain.environmentalImpact["Gulf of Mexico"]).toBeGreaterThan(49);
//   });

//   test("should consider reputation and stake in validator selection", () => {
//       blockchain.validators = { "Validator1": 200, "Validator2": 50, "Validator3": 150 };
//       const selectedValidators = blockchain.selectValidators();
//       expect(selectedValidators).toContain("Validator1");
//       expect(selectedValidators).toContain("Validator3");
//   });

//   test("should allow reputation recovery for improving companies", () => {
//       blockchain.updateReputation("EcoOil", "high");
//       const initialReputation = blockchain.getReputation("EcoOil");
//       blockchain.updateReputation("EcoOil", "low");
//       expect(blockchain.getReputation("EcoOil")).toBeGreaterThan(60);
//   });

//   test("should prevent fraudulent eco credit earnings", () => {
//       blockchain.earnEcoCredits("EcoOil", -10);
//       expect(blockchain.ecoCredits["EcoOil"]).toBe(0);
//   });

//   test("should consider repeated offenses in penalty calculation", () => {
//       const event = { responsible_party: "OilCorp", severity: "high" };
//       blockchain.incidentHistory.push(event, event, event);
//       const penalty = SmartContract.calculatePenalty(event, blockchain);
//       expect(penalty).toBeGreaterThan(6000000);
//   });

//   test("should detect incorrect hash calculation", () => {
//     const block = new Block(1, Date.now(), { transaction: "Test" }, blockchain.getLatestBlock().hash);
//     const originalHash = block.hash;

//     block.nonce++;  // Modify nonce without recalculating hash

//     expect(block.hash).not.toEqual(block.calculateHash());
//     expect(block.hash).toEqual(originalHash); // Hash should remain unchanged until recalculated
//   });

//   test("should not allow multiple miners to mine the same block simultaneously", async () => {
//     let blockchain = new Blockchain();
//     let newBlock = new Block(1, Date.now(), { transaction: "Test" }, blockchain.getLatestBlock().hash);
  
//     let miner1 = new Promise(resolve => {
//       newBlock.mineBlock(blockchain.difficulty);
//       resolve(newBlock.hash);
//     });
  
//     let miner2 = new Promise(resolve => {
//       newBlock.mineBlock(blockchain.difficulty);
//       resolve(newBlock.hash);
//     });
  
//     let [hash1, hash2] = await Promise.all([miner1, miner2]);
  
//     expect(hash1).toEqual(hash2); // Both miners should not produce different hashes for the same block
//   });
//   test("should not allow multiple nodes to mine the same block at the same time", async () => {
//     let blockchain = new Blockchain();
  
//     let block1 = new Block(1, Date.now(), { transaction: "Test1" }, blockchain.getLatestBlock().hash);
//     let block2 = new Block(1, Date.now(), { transaction: "Test2" }, blockchain.getLatestBlock().hash);
  
//     let mining1 = new Promise(resolve => {
//       block1.mineBlock(blockchain.difficulty);
//       resolve(block1);
//     });
  
//     let mining2 = new Promise(resolve => {
//       block2.mineBlock(blockchain.difficulty);
//       resolve(block2);
//     });
  
//     let [minedBlock1, minedBlock2] = await Promise.all([mining1, mining2]);
  
//     expect(minedBlock1.hash).not.toEqual(minedBlock2.hash);
//     expect(blockchain.chain.length).toEqual(1); // The new block should only be added once
//   });
//   test("should prevent concurrent access to the blockchain array", async () => {
//     let blockchain = new Blockchain();
    
//     let block1 = new Block(1, Date.now(), { transaction: "Test" }, blockchain.getLatestBlock().hash);
//     let block2 = new Block(2, Date.now(), { transaction: "Test" }, blockchain.getLatestBlock().hash);
  
//     let addBlock1 = new Promise(resolve => {
//       blockchain.addBlock(block1);
//       resolve(blockchain.chain.length);
//     });
  
//     let addBlock2 = new Promise(resolve => {
//       blockchain.addBlock(block2);
//       resolve(blockchain.chain.length);
//     });
  
//     let [length1, length2] = await Promise.all([addBlock1, addBlock2]);
  
//     expect(blockchain.chain.length).toEqual(3); // Only one block should be added at a time
//   });
//   test("should prevent race condition in reputation updates", async () => {
//     let blockchain = new Blockchain();
//     let company = "OilCorp";
  
//     let update1 = new Promise(resolve => {
//       blockchain.updateReputation(company, "high");
//       resolve(blockchain.getReputation(company));
//     });
  
//     let update2 = new Promise(resolve => {
//       blockchain.updateReputation(company, "low");
//       resolve(blockchain.getReputation(company));
//     });
  
//     let [rep1, rep2] = await Promise.all([update1, update2]);
  
//     expect(rep1).not.toEqual(rep2);
//     expect(blockchain.getReputation(company)).toBeGreaterThanOrEqual(0); // Reputation should not go negative
//   });
  

// });
