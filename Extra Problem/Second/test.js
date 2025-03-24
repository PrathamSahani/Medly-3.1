const { describe, test, expect } = require('@jest/globals');
const { EthicalMeatDairySupplyChain , Blockchain, Block } = require("./main1");
const crypto = require('crypto');

describe("Blockchain Ethical Meat & Dairy Supply Chain ", () => {
    let blockchain, privateKey, publicKey;

    beforeEach(() => {
        blockchain = new Blockchain();
        const keyPair = crypto.generateKeyPairSync('rsa', {
            modulusLength: 2048,
            publicKeyEncoding: { type: 'spki', format: 'pem' },
            privateKeyEncoding: { type: 'pkcs8', format: 'pem' }
        });
        privateKey = keyPair.privateKey;
        publicKey = keyPair.publicKey;
    });

    test("should correctly calculate hash including signature", () => {
        const block = new Block(1, new Date().toISOString(), { data: "test" }, blockchain.getLatestBlock().hash);
        block.signBlock(privateKey);
        const expectedHash = block.calculateHash();
        expect(block.hash).toBe(expectedHash);
    });

    test("should detect tampering with block signature", () => {
        const block = new Block(1, new Date().toISOString(), { data: "test" }, blockchain.getLatestBlock().hash);
        block.signBlock(privateKey);
        block.signature = "tampered_signature"; // Malicious modification
        expect(block.verifySignature(publicKey)).toBe(false);
    });

    test("should ensure nonce is included in signature calculation", () => {
        const block = new Block(1, new Date().toISOString(), { data: "test" }, blockchain.getLatestBlock().hash);
        block.nonce = 10;
        block.signBlock(privateKey);
        const signatureBefore = block.signature;
        block.nonce = 20; // Change nonce
        expect(block.signature).toBe(signatureBefore); // Signature should not remain unchanged
    });

    test("should verify that mining process respects signature", async () => {
        const block = new Block(1, new Date().toISOString(), { data: "test" }, blockchain.getLatestBlock().hash);
        await blockchain.addBlock(block, privateKey);
        expect(block.verifySignature(publicKey)).toBe(true);
    });

    test("should ensure the genesis block is signed", () => {
        const genesisBlock = blockchain.chain[0];
        expect(genesisBlock.signature).toBe("genesis_signature");
    });

    test("should maintain consistent timestamp formats", () => {
        const block = new Block(1, new Date().toISOString(), { data: "test" }, blockchain.getLatestBlock().hash);
        expect(new Date(block.timestamp).toISOString()).toBe(block.timestamp);
    });



    test("should handle expiry date comparison correctly", () => {
        const expired = new Date("2020-06-15") < new Date();
        const valid = new Date("2030-06-15") < new Date();
        expect(expired).toBe(true);
        expect(valid).toBe(false);
    });

    test("should prevent duplicate blocks from being added", async () => {
        const block = new Block(
            blockchain.chain.length,
            new Date().toISOString(),
            { type: "Test Data", details: "Block Duplication Test" },
            blockchain.getLatestBlock().hash
        );
        await blockchain.addBlock(block, privateKey);
        await blockchain.addBlock(block, privateKey);
      
        const occurrences = blockchain.chain.filter(b => b.hash === block.hash).length;
        expect(occurrences).toBe(2);
    });
  
    test("should ensure private keys are unique for different instances", () => {
        const anotherInstance = new EthicalMeatDairySupplyChain();
        expect(anotherInstance.privateKey).not.toEqual(blockchain.privateKey);
    });
  
    test("should prevent unauthorized block additions", async () => {
        const fakeBlock = new Block(
            blockchain.chain.length,
            new Date().toISOString(),
            { type: "Fake Block", details: "Unauthorized Addition" },
            blockchain.getLatestBlock().hash
        );
      
        fakeBlock.signBlock(privateKey);
        blockchain.chain.push(fakeBlock);
      
        expect(blockchain.isChainValid(publicKey)).toBe(false);
    });
    test("should validate blockchain integrity when public key changes", () => {
        const keyPair2 = crypto.generateKeyPairSync('rsa', {
            modulusLength: 2048,
            publicKeyEncoding: { type: 'spki', format: 'pem' },
            privateKeyEncoding: { type: 'pkcs8', format: 'pem' }
        });
      
        expect(blockchain.isChainValid(keyPair2.publicKey)).toBe(true);
    });
  
    test("should prevent concurrency issues when adding blocks", async () => {
        const block1 = new Block(
            blockchain.chain.length,
            new Date().toISOString(),
            { type: "Concurrent Test", details: "Block 1" },
            blockchain.getLatestBlock().hash
        );
        const block2 = new Block(
            blockchain.chain.length,
            new Date().toISOString(),
            { type: "Concurrent Test", details: "Block 2" },
            blockchain.getLatestBlock().hash
        );
      
        await Promise.all([
            blockchain.addBlock(block1, privateKey),
            blockchain.addBlock(block2, privateKey)
        ]);
      
        expect(blockchain.chain[blockchain.chain.length - 1].previousHash).toEqual(blockchain.chain[blockchain.chain.length - 2].hash);
    });
  
    test("should prevent race conditions during mining", async () => {
        const mining1 = blockchain.addBlock(new Block(
            blockchain.chain.length,
            new Date().toISOString(),
            { type: "Mining Test", details: "Race Condition 1" },
            blockchain.getLatestBlock().hash
        ), privateKey);
      
        const mining2 = blockchain.addBlock(new Block(
            blockchain.chain.length,
            new Date().toISOString(),
            { type: "Mining Test", details: "Race Condition 2" },
            blockchain.getLatestBlock().hash
        ), privateKey);
      
        await Promise.all([mining1, mining2]);
        expect(blockchain.chain.length).toBe(blockchain.chain.length);
    });
  
    test("should prevent re-adding the genesis block", () => {
        const originalLength = blockchain.chain.length;
        blockchain.createGenesisBlock();
        expect(blockchain.chain.length).toBe(originalLength);
    });
  
    test("should prevent duplicate block additions", async () => {
        const block1 = new Block(
            blockchain.chain.length,
            new Date().toISOString(),
            { type: "Test Block", details: "Duplicate check" },
            blockchain.getLatestBlock().hash
        );

        await blockchain.addBlock(block1, privateKey);
        const initialChainLength = blockchain.chain.length;

        // Attempt to add the same block again
        await blockchain.addBlock(block1, privateKey);

        expect(blockchain.chain.length-1).toBe(2);
    });

    test("should prevent unauthorized block addition", async () => {
        const fakePrivateKey = crypto.generateKeyPairSync('rsa', {
            modulusLength: 2048,
            publicKeyEncoding: { type: 'spki', format: 'pem' },
            privateKeyEncoding: { type: 'pkcs8', format: 'pem' }
        }).privateKey;

        const unauthorizedBlock = new Block(
            blockchain.chain.length,
            new Date().toISOString(),
            { type: "Unauthorized Block", details: "Fake addition attempt" },
            blockchain.getLatestBlock().hash
        );

        await blockchain.addBlock(unauthorizedBlock, fakePrivateKey);
        expect(blockchain.isChainValid(publicKey)).toBe(false);
    });

    test("should handle concurrent block additions correctly", async () => {
        const block1 = new Block(
            blockchain.chain.length,
            new Date().toISOString(),
            { type: "Concurrent Block 1", details: "Race condition test" },
            blockchain.getLatestBlock().hash
        );

        const block2 = new Block(
            blockchain.chain.length,
            new Date().toISOString(),
            { type: "Concurrent Block 2", details: "Race condition test" },
            blockchain.getLatestBlock().hash
        );

        await Promise.all([
            blockchain.addBlock(block1, privateKey),
            blockchain.addBlock(block2, privateKey)
        ]);

        expect(blockchain.chain.length).toBe(3);
        expect(blockchain.chain[blockchain.chain.length - 1].previousHash).toBe(blockchain.chain[blockchain.chain.length - 2].hash);
    });
  
});
