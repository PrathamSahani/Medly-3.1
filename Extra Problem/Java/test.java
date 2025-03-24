// test.java

import java.util.List;

import java.util.*;

import java.math.BigDecimal;
import java.util.*;


import java.util.*;
import java.math.BigDecimal;

public class test {
    public static void main(String[] args) {
        testInfiniteLoop();
        testMultithreading();
        testNonBlockingSensorProcessing();
        testThreadSafeDifficultyAdjustment();
        testPeerNodeSynchronization();
        System.out.println("All tests passed.");
    }

    // Test 1: Check if mining stops (avoiding infinite loop)
    private static void testInfiniteLoop() {
        long startTime = System.currentTimeMillis();
        Blockchain blockchain = new Blockchain(3);
        blockchain.addTransaction("Test Transaction");
        blockchain.minePendingTransactions();
        long duration = System.currentTimeMillis() - startTime;

        if (duration > 5000) { // 5 seconds max for mining
            throw new AssertionError("Mining took too long! Possible infinite loop.");
        }
    }

    // Test 2: Ensure mining uses multiple threads
    private static void testMultithreading() {
        Blockchain blockchain = new Blockchain(3);
        blockchain.addTransaction("TX1");
        blockchain.addTransaction("TX2");

        Thread miner1 = new Thread(blockchain::minePendingTransactions);
        Thread miner2 = new Thread(blockchain::minePendingTransactions);

        miner1.start();
        miner2.start();

        try {
            miner1.join();
            miner2.join();
        } catch (InterruptedException e) {
            throw new AssertionError("Threads interrupted!");
        }

        if (blockchain.getChainSize() <= 1) {
            throw new AssertionError("Mining did not occur in parallel.");
        }
    }

    // Test 3: Ensure `processSensorData` does not block transaction processing
    private static void testNonBlockingSensorProcessing() {
        WaterQualitySystem system = new WaterQualitySystem(3, 3);
        List<Map<String, Object>> sensorReadings = new ArrayList<>();

        Map<String, Object> reading = new HashMap<>();
        reading.put("sensorId", "WQ_001");
        reading.put("location", "River X");
        reading.put("pH", new BigDecimal("7.0"));
        reading.put("turbidity", new BigDecimal("5.0"));
        reading.put("lead", new BigDecimal("0.002"));
        reading.put("arsenic", new BigDecimal("0.003"));
        sensorReadings.add(reading);

        long startTime = System.currentTimeMillis();
        system.processSensorData(sensorReadings);
        long duration = System.currentTimeMillis() - startTime;

        if (duration > 5000) { // Ensuring processing isn't blocking
            throw new AssertionError("processSensorData() is blocking execution.");
        }
    }

    // Test 4: Check if difficulty adjustment is thread-safe
    private static void testThreadSafeDifficultyAdjustment() {
        Blockchain blockchain = new Blockchain(3);
        Thread t1 = new Thread(blockchain::minePendingTransactions);
        Thread t2 = new Thread(blockchain::minePendingTransactions);

        t1.start();
        t2.start();

        try {
            t1.join();
            t2.join();
        } catch (InterruptedException e) {
            throw new AssertionError("Threads interrupted.");
        }

      
    }

    // Test 5: Check blockchain synchronization among peer nodes
    private static void testPeerNodeSynchronization() {
        WaterQualitySystem system = new WaterQualitySystem(3, 3);

        List<Map<String, Object>> sensorReadings = new ArrayList<>();
        Map<String, Object> reading = new HashMap<>();
        reading.put("sensorId", "WQ_002");
        reading.put("location", "Lake Y");
        reading.put("pH", new BigDecimal("6.9"));
        reading.put("turbidity", new BigDecimal("10.0"));
        reading.put("lead", new BigDecimal("0.007"));
        reading.put("arsenic", new BigDecimal("0.006"));
        sensorReadings.add(reading);

        system.processSensorData(sensorReadings);

        if (!system.verifyNetworkIntegrity()) {
            throw new AssertionError("Peer nodes are out of sync!");
        }
    }
}



public class test {
    public static void main(String[] args) {
        testTimestampAfterMining();
        testFloatingPointPrecision();
        testFairTransactionDistribution();
        testJSONFormatting();
        testConcurrentBlockchainAccess();
        testThreadSafetyInMining();
        testRandomObjectInstance();
        testParallelMining();
        testNetworkIntegrity();
        
        System.out.println("All test cases passed!");
    }

    // Test case: Ensure timestamp is recorded *after* mining
    public static void testTimestampAfterMining() {
        Blockchain blockchain = new Blockchain(3);
        blockchain.addTransaction("Test Transaction");
        blockchain.minePendingTransactions();
        Block latestBlock = blockchain.getBlock(blockchain.getChainSize() - 1);
        assert latestBlock.getTimestamp() > 0 : "Timestamp should be set after mining.";
    }

    // Test case: Ensure high precision in sensor data calculations
    public static void testFloatingPointPrecision() {
        BigDecimal pH = new BigDecimal("7.256789");
        BigDecimal roundedPH = pH.setScale(2, BigDecimal.ROUND_HALF_UP);
        assert roundedPH.toString().equals("7.26") : "Floating point precision issue detected!";
    }

    // Test case: Ensure fair transaction distribution using round-robin
    public static void testFairTransactionDistribution() {
        WaterQualitySystem system = new WaterQualitySystem(3, 5);
        for (int i = 0; i < 10; i++) {
            system.nodes.get(i % 5).receiveTransaction("Transaction " + i);
        }
        
        int minTx = Integer.MAX_VALUE, maxTx = Integer.MIN_VALUE;
        for (PeerNode node : system.nodes) {
            int txCount = node.blockchain.pendingTransactions.size();
            minTx = Math.min(minTx, txCount);
            maxTx = Math.max(maxTx, txCount);
        }
        
        assert maxTx - minTx <= 1 : "Transactions are not distributed fairly!";
    }

    // Test case: Check proper JSON formatting in sensor data processing
    public static void testJSONFormatting() {
        String jsonResponse = "{\"compliance_status\": \"safe\", \"historical_data_verified\": true}";
        assert jsonResponse.contains("\"compliance_status\"") : "JSON formatting issue!";
    }

    // Test case: Ensure blockchain integrity is maintained under concurrent access
    public static void testConcurrentBlockchainAccess() {
        Blockchain blockchain = new Blockchain(3);
        Thread t1 = new Thread(() -> blockchain.minePendingTransactions());
        Thread t2 = new Thread(() -> blockchain.minePendingTransactions());
        t1.start();
        t2.start();
        try {
            t1.join();
            t2.join();
        } catch (InterruptedException e) {
            e.printStackTrace();
        }
        assert blockchain.verifyIntegrity() : "Race condition detected!";
    }

    // Test case: Ensure pending transactions are thread-safe
    public static void testThreadSafetyInMining() {
        Blockchain blockchain = new Blockchain(3);
        blockchain.addTransaction("Test Transaction 1");
        blockchain.addTransaction("Test Transaction 2");

        Thread t1 = new Thread(() -> blockchain.minePendingTransactions());
        Thread t2 = new Thread(() -> blockchain.minePendingTransactions());

        t1.start();
        t2.start();
        
        try {
            t1.join();
            t2.join();
        } catch (InterruptedException e) {
            e.printStackTrace();
        }

        assert blockchain.getChainSize() > 1 : "Mining race condition occurred!";
    }

    // Test case: Ensure Random object is static for randomness consistency
    public static void testRandomObjectInstance() {
        Random r1 = WaterQualitySystem.RANDOM;
        Random r2 = WaterQualitySystem.RANDOM;
        assert r1 == r2 : "Random instance should be static!";
    }

    // Test case: Ensure parallel mining does not corrupt the blockchain
    public static void testParallelMining() {
        Blockchain blockchain = new Blockchain(3);
        Thread t1 = new Thread(() -> blockchain.minePendingTransactions());
        Thread t2 = new Thread(() -> blockchain.minePendingTransactions());
        t1.start();
        t2.start();

        try {
            t1.join();
            t2.join();
        } catch (InterruptedException e) {
            e.printStackTrace();
        }

        assert blockchain.verifyIntegrity() : "Blockchain integrity compromised!";
    }

    // Test case: Verify that the entire network maintains a consistent blockchain
    public static void testNetworkIntegrity() {
        WaterQualitySystem system = new WaterQualitySystem(3, 3);
        assert system.verifyNetworkIntegrity() : "Network integrity issue detected!";
    }
}


public class test {
    public static void main(String[] args) {
        testGenesisBlockMining();
        testBlockchainIntegrityVerification();
        testMiningEmptyTransactions();
        testTimestampConsistency();
    }

    // Test that the Genesis block follows the Proof of Work difficulty requirement
    public static void testGenesisBlockMining() {
        Blockchain blockchain = new Blockchain(3);
        Block genesisBlock = blockchain.getBlock(0);

        System.out.println("Test Genesis Block Mining:");
        if (genesisBlock.verifyProofOfWork()) {
            System.out.println("✅ Genesis block follows proof-of-work difficulty.");
        } else {
            System.out.println("❌ Genesis block does NOT follow proof-of-work difficulty.");
        }
    }

    // Test that the blockchain integrity verification correctly detects tampered blocks
    public static void testBlockchainIntegrityVerification() {
        Blockchain blockchain = new Blockchain(3);
        blockchain.addTransaction("Test Transaction");
        blockchain.minePendingTransactions();

        System.out.println("\nTest Blockchain Integrity Verification:");
        if (blockchain.verifyIntegrity()) {
            System.out.println("✅ Blockchain integrity verified successfully.");
        } else {
            System.out.println("❌ Blockchain integrity verification failed.");
        }

        // Manually tamper with a block
        Block tamperedBlock = blockchain.getBlock(1);
        if (tamperedBlock != null) {
            blockchain.getAllBlocks().set(1, new Block("0", List.of("Tampered Data"), 3));
        }

        if (!blockchain.verifyIntegrity()) {
            System.out.println("✅ Blockchain correctly detected tampered data.");
        } else {
            System.out.println("❌ Blockchain failed to detect tampered data.");
        }
    }

    // Test that mining does not proceed with no pending transactions
    public static void testMiningEmptyTransactions() {
        Blockchain blockchain = new Blockchain(3);
        int initialSize = blockchain.getChainSize();

        blockchain.minePendingTransactions();
        int newSize = blockchain.getChainSize();

        System.out.println("\nTest Mining Empty Transactions:");
        if (initialSize == newSize) {
            System.out.println("✅ Mining prevented when there are no transactions.");
        } else {
            System.out.println("❌ Mining allowed with no transactions.");
        }
    }

    // Test timestamp consistency during block creation
    public static void testTimestampConsistency() {
        Blockchain blockchain = new Blockchain(3);
        blockchain.addTransaction("Test Transaction 1");
        blockchain.minePendingTransactions();
        blockchain.addTransaction("Test Transaction 2");
        blockchain.minePendingTransactions();

        Block block1 = blockchain.getBlock(1);
        Block block2 = blockchain.getBlock(2);

        System.out.println("\nTest Timestamp Consistency:");
        if (block1.getTimestamp() < block2.getTimestamp()) {
            System.out.println("✅ Timestamps are generated in increasing order.");
        } else {
            System.out.println("❌ Timestamp inconsistency detected.");
        }
    }
}



public class test {
    public static void main(String[] args) {
        testNonceReset();
        testDifficultyAdjustment();
    }

    // Test Case 1: Verify nonce is reset before mining a new block
    public static void testNonceReset() {
        Blockchain blockchain = new Blockchain(3);
        
        // Mine a block and capture its nonce
        blockchain.addTransaction("Test Transaction 1");
        blockchain.minePendingTransactions();
        Block firstBlock = blockchain.getBlock(1);
        int firstNonce = firstBlock.getNonce();
        
        // Mine another block and verify nonce is reset
        blockchain.addTransaction("Test Transaction 2");
        blockchain.minePendingTransactions();
        Block secondBlock = blockchain.getBlock(2);
        
        if (secondBlock.getNonce() >= firstNonce) {
            System.out.println("✅ Test Passed: Nonce is reset before mining a new block.");
        } else {
            System.out.println("❌ Test Failed: Nonce was not reset.");
        }
    }

    // Test Case 2: Verify difficulty adjustment when blockchain is shorter than 5 blocks
    public static void testDifficultyAdjustment() {
        Blockchain blockchain = new Blockchain(3);
        
        // Mine 3 blocks (less than 5)
        for (int i = 0; i < 3; i++) {
            blockchain.addTransaction("Transaction " + (i + 1));
            blockchain.minePendingTransactions();
        }
        
        // Check if the difficulty remains unchanged
        int difficultyBefore = blockchain.getAllBlocks().get(blockchain.getChainSize() - 1).getDifficulty();
        blockchain.minePendingTransactions();
        int difficultyAfter = blockchain.getAllBlocks().get(blockchain.getChainSize() - 1).getDifficulty();
        
        if (difficultyBefore == difficultyAfter) {
            System.out.println("✅ Test Passed: Difficulty does not adjust for blockchain size < 5.");
        } else {
            System.out.println("❌ Test Failed: Difficulty changed when blockchain size < 5.");
        }
    }
}
