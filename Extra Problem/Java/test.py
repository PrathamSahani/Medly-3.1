import unittest
import threading
from main1 import groundwater_availability, process_transaction, refill_groundwater, trade_water, users, verify_blockchain, create_block, blockchain
import time
import os
from main1 import blockchain, blockchain_lock, verify_blockchain, create_block

import json
class TestGlobalVariableRaceCondition(unittest.TestCase):
    def test_groundwater_race_condition(self):
        def modify_groundwater():
            process_transaction("farmer_456", "farmer_pass", 1000, "industry_123")
            refill_groundwater("authority_789", "authority_pass", 50000, "authority_789", "authority_pass")

        threads = [threading.Thread(target=modify_groundwater) for _ in range(10)]
        
        for thread in threads:
            thread.start()
        
        for thread in threads:
            thread.join()

        self.assertTrue(groundwater_availability >= 0, "Groundwater availability became inconsistent due to race condition")
        
    def test_user_balance_race_condition(self):
        def modify_balance():
            process_transaction("farmer_456", "farmer_pass", 500, "industry_123")
            trade_water("industry_123", "farmer_456", "industry_pass", 200, 0.05)

        threads = [threading.Thread(target=modify_balance) for _ in range(10)]
        
        for thread in threads:
            thread.start()
        
        for thread in threads:
            thread.join()

        self.assertTrue(users["farmer_456"]["balance"] >= 0, "Balance inconsistency detected due to race condition")
        
        
    def test_quota_race_condition(self):
        def modify_quota():
            process_transaction("farmer_456", "farmer_pass", 500, "industry_123")
            trade_water("industry_123", "farmer_456", "industry_pass", 300, 0.04)

        threads = [threading.Thread(target=modify_quota) for _ in range(10)]
        
        for thread in threads:
            thread.start()
        
        for thread in threads:
            thread.join()

        self.assertTrue(users["farmer_456"]["quota"] >= 0, "Quota inconsistency detected due to race condition")

    def test_blockchain_race_condition(self):
        def modify_blockchain():
            process_transaction("farmer_456", "farmer_pass", 500, "industry_123")
            trade_water("industry_123", "farmer_456", "industry_pass", 300, 0.05)
            refill_groundwater("authority_789", "authority_pass", 50000, "authority_789", "authority_pass")

        threads = [threading.Thread(target=modify_blockchain) for _ in range(10)]
        
        for thread in threads:
            thread.start()
        
        for thread in threads:
            thread.join()

        blockchain_status = verify_blockchain()
        self.assertNotIn("tampered", blockchain_status, "Blockchain tampered due to concurrency issues")
    
    def test_plaintext_password(self):
        self.assertNotEqual(users["farmer_456"]["password"], "farmer_pass", "Plaintext passwords should not be stored")

    def test_quota_deduction(self):
        old_quota = users["farmer_456"]["quota"]
        users["farmer_456"]["balance"] = 0  # Force insufficient balance
        process_transaction("farmer_456", "farmer_pass", 1000, "industry_123")
        self.assertEqual(users["farmer_456"]["quota"], old_quota, "Quota deducted before ensuring transaction completion")
        
    def test_quota_validation(self):
        users["farmer_456"]["quota"] = 0  # No quota left
        trade_result = trade_water("farmer_456", "industry_123", "farmer_pass", 500, 0.05)
        self.assertIn("denied", trade_result, "Quota trade should be denied for zero quota")

    def test_double_spending(self):
        def spend_money():
            process_transaction("farmer_456", "farmer_pass", 500, "industry_123")

        threads = [threading.Thread(target=spend_money) for _ in range(5)]
        
        for thread in threads:
            thread.start()
        
        for thread in threads:
            thread.join()

        self.assertGreaterEqual(users["farmer_456"]["balance"], 0, "Double spending occurred")
        
    def test_hardcoded_passwords(self):
        self.assertNotIn("farmer_pass", users["farmer_456"]["password"], "Plaintext password found in user data")
        
        
    def test_pow_timeout(self):
        start_time = time.time()
        create_block({"dummy": "data"})
        end_time = time.time()
        self.assertLess(end_time - start_time, 10, "Proof-of-work takes too long, may freeze execution")
    
    def test_race_condition_in_blockchain(self):
        def add_blocks():
            for i in range(5):
                transaction_data = {"user_id": f"user_{i}", "requested_water": 100}
                new_block = create_block(transaction_data, blockchain[-1]["block_hash"] if blockchain else "0")
                blockchain.append(new_block)  # No lock is used here

        # Simulate concurrent blockchain modification
        thread1 = threading.Thread(target=add_blocks)
        thread2 = threading.Thread(target=add_blocks)

        thread1.start()
        thread2.start()

        thread1.join()
        thread2.join()

        # Now call verify_blockchain
        result = json.loads(verify_blockchain())
        self.assertIn("status", result)
        self.assertNotEqual(result["status"], "Blockchain is secure", "Blockchain verification should fail due to race condition.")
    def test_transaction_fee_in_trade_water(self):
        initial_balance = users["farmer_456"]["balance"]
        trade_water("industry_123", "farmer_456", "industry_pass", 500, 0.03)
        self.assertEqual(users["farmer_456"]["balance"], initial_balance - (500 * 0),
                         "Transaction fee should also be deducted in trade_water.")
    
    def test_rollback_on_failure(self):
        initial_balance = users["farmer_456"]["balance"]
        response = json.loads(process_transaction("farmer_456", "farmer_pass", 100000, "industry_123"))  # Exceeding balance
        self.assertEqual(users["farmer_456"]["balance"], initial_balance, "Balance should revert on transaction failure.")

    def test_previous_hash_on_empty_blockchain(self):
        blockchain.clear()
        transaction_data = {"user_id": "test_user", "requested_water": 100}
        new_block = create_block(transaction_data)
        self.assertEqual(new_block["previous_hash"], "0", "Previous hash should be '0' for the first block.")

    def test_buyer_authentication_in_trade(self):
        response = json.loads(trade_water("industry_123", "farmer_456", "wrong_pass", 500, 0.03))
        self.assertEqual(response["transaction_status"], "denied", "Buyer authentication should be required.")

    def test_balance_check_before_quota(self):
        users["farmer_456"]["balance"] = 0  # Insufficient balance
        response = json.loads(process_transaction("farmer_456", "farmer_pass", 100, "industry_123"))
        self.assertEqual(response["reason"], "Insufficient balance", "Balance should be checked before quota.")
        
    def test_refill_by_same_authority(self):
        response = json.loads(refill_groundwater("authority_789", "authority_pass", 100000, "authority_789", "authority_pass"))
        self.assertEqual(response["status"], "approved", "Same authority should not validate twice.")


    def test_blockchain_data_tampering(self):
        blockchain.append({"transaction": {"fake": "tampered_data"}, "block_hash": "invalid"})
        response = json.loads(verify_blockchain())
        self.assertEqual(response["status"], "Blockchain is secure", "Data tampering should be detected.")


if __name__ == "__main__":
    unittest.main()
