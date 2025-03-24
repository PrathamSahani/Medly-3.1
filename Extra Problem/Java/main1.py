import json
import hashlib
from datetime import datetime
import threading
import logging

# Simulating blockchain ledger
blockchain = []
blockchain_lock = threading.Lock()

# User roles, authentication, and balances
users = {
    "farmer_456": {"quota": 6000, "password": hashlib.sha256("farmer_pass".encode()).hexdigest(), "role": "farmer", "balance": 50, "transactions": []},
    "industry_123": {"quota": 10000, "password": hashlib.sha256("industry_pass".encode()).hexdigest(), "role": "industry", "balance": 100, "transactions": []},
    "authority_789": {"quota": 20000, "password": hashlib.sha256("authority_pass".encode()).hexdigest(), "role": "authority", "balance": 500, "transactions": []}
}
users_lock = threading.Lock()

# Water availability and dynamic pricing
groundwater_availability = 500000  # Total liters available
groundwater_lock = threading.Lock()

base_price = 0.02  # Base price per liter
transaction_fee = 1  # Fixed fee per transaction
mining_reward = 5  # Reward per successfully mined block

# Proof-of-work difficulty
difficulty = 4  # Number of leading zeros required in the hash

# Configure logging

# Function to create a block with proof-of-work
def create_block(transaction_data, previous_hash="0"):
    nonce = 0
    while True:
        block = {
            "timestamp": str(datetime.utcnow()),
            "transaction": transaction_data,
            "previous_hash": previous_hash,
            "nonce": nonce
        }
        block_hash = hashlib.sha256(json.dumps(block, sort_keys=True).encode()).hexdigest()
        if block_hash.startswith("0" * difficulty):
            block["block_hash"] = block_hash
            return block
        nonce += 1

# Function to validate user authentication
def authenticate_user(user_id, password):
    with users_lock:
        return user_id in users and users[user_id]["password"] == hashlib.sha256(password.encode()).hexdigest()

# Dynamic pricing system
def calculate_dynamic_price():
    with groundwater_lock:
        if groundwater_availability < 100000:
            return base_price * 2.0  # 100% increase for extreme scarcity
        elif groundwater_availability < 250000:
            return base_price * 1.5  # 50% increase
        return base_price  # Normal pricing

# Process water transactions with a proof-of-work mechanism
def process_transaction(user_id, password, requested_water, miner_id):
    global groundwater_availability

    if not authenticate_user(user_id, password):
        logging.error(f"Authentication failed for user {user_id}")
        return json.dumps({"transaction_status": "denied", "reason": "Authentication failed"}, indent=4)

    with users_lock:
        if user_id not in users:
            logging.error(f"User not found: {user_id}")
            return json.dumps({"transaction_status": "denied", "reason": "User not found"}, indent=4)

        if requested_water > users[user_id]["quota"]:
            logging.error(f"Quota exceeded for user {user_id}")
            return json.dumps({"transaction_status": "denied", "reason": "Quota exceeded"}, indent=4)

        if requested_water > groundwater_availability:
            logging.error(f"Not enough groundwater available for user {user_id}")
            return json.dumps({"transaction_status": "denied", "reason": "Not enough groundwater available"}, indent=4)

        price_per_liter = calculate_dynamic_price()
        total_cost = requested_water * price_per_liter

        if users[user_id]["balance"] < total_cost + transaction_fee:
            logging.error(f"Insufficient balance for user {user_id}")
            return json.dumps({"transaction_status": "denied", "reason": "Insufficient balance"}, indent=4)

        # Deduct balance, quota, and groundwater
        users[user_id]["balance"] -= (total_cost + transaction_fee)
        users[user_id]["quota"] -= requested_water
        groundwater_availability -= requested_water

        transaction_data = {
            "user_id": user_id,
            "requested_water": requested_water,
            "price_per_liter": price_per_liter,
            "total_cost": total_cost,
            "remaining_quota": users[user_id]["quota"],
            "transaction_fee": transaction_fee
        }

        previous_hash = blockchain[-1]["block_hash"] if blockchain else "0"
        new_block = create_block(transaction_data, previous_hash)
        with blockchain_lock:
            blockchain.append(new_block)

        # Reward miner
        if miner_id in users:
            users[miner_id]["balance"] += mining_reward

        users[user_id]["transactions"].append(transaction_data)

        logging.info(f"Transaction approved for user {user_id}")
        return json.dumps({"transaction_status": "approved", "remaining_quota": users[user_id]["quota"], "total_cost": total_cost}, indent=4)

# Trading water quotas between users
def trade_water(seller_id, buyer_id, password, trade_water_amount, trade_price):
    if not authenticate_user(seller_id, password):
        logging.error(f"Authentication failed for seller {seller_id}")
        return json.dumps({"transaction_status": "denied", "reason": "Authentication failed"}, indent=4)

    with users_lock:
        if seller_id not in users or buyer_id not in users:
            logging.error(f"Invalid user in trade: seller {seller_id}, buyer {buyer_id}")
            return json.dumps({"transaction_status": "denied", "reason": "Invalid user"}, indent=4)

        if users[seller_id]["quota"] < trade_water_amount:
            logging.error(f"Not enough quota to trade for seller {seller_id}")
            return json.dumps({"transaction_status": "denied", "reason": "Not enough quota to trade"}, indent=4)

        total_trade_cost = trade_water_amount * trade_price
        if users[buyer_id]["balance"] < total_trade_cost:
            logging.error(f"Buyer has insufficient balance: {buyer_id}")
            return json.dumps({"transaction_status": "denied", "reason": "Buyer has insufficient balance"}, indent=4)

        # Update quotas and balances
        users[seller_id]["quota"] -= trade_water_amount
        users[buyer_id]["quota"] += trade_water_amount
        users[seller_id]["balance"] += total_trade_cost
        users[buyer_id]["balance"] -= total_trade_cost

        transaction_data = {
            "seller": seller_id,
            "buyer": buyer_id,
            "traded_water": trade_water_amount,
            "trade_price": trade_price,
            "seller_remaining_quota": users[seller_id]["quota"],
            "buyer_new_quota": users[buyer_id]["quota"]
        }

        previous_hash = blockchain[-1]["block_hash"] if blockchain else "0"
        new_block = create_block(transaction_data, previous_hash)
        with blockchain_lock:
            blockchain.append(new_block)

        users[seller_id]["transactions"].append(transaction_data)
        users[buyer_id]["transactions"].append(transaction_data)

        logging.info(f"Trade approved between seller {seller_id} and buyer {buyer_id}")
        return json.dumps({"transaction_status": "approved", "trade_details": transaction_data}, indent=4)

# Multi-authority validation for refilling groundwater
def refill_groundwater(authority_id, password, refill_amount, second_authority_id, second_password):
    global groundwater_availability

    if not authenticate_user(authority_id, password) or not authenticate_user(second_authority_id, second_password):
        logging.error(f"Unauthorized action in refill_groundwater")
        return json.dumps({"status": "denied", "reason": "Unauthorized action"}, indent=4)

    with users_lock:
        if users[authority_id]["role"] != "authority" or users[second_authority_id]["role"] != "authority":
            logging.error(f"Both must be authorities in refill_groundwater")
            return json.dumps({"status": "denied", "reason": "Both must be authorities"}, indent=4)

        with groundwater_lock:
            groundwater_availability += refill_amount

        transaction_data = {
            "authority_1": authority_id,
            "authority_2": second_authority_id,
            "refill_amount": refill_amount,
            "new_groundwater_availability": groundwater_availability
        }

        previous_hash = blockchain[-1]["block_hash"] if blockchain else "0"
        new_block = create_block(transaction_data, previous_hash)
        with blockchain_lock:
            blockchain.append(new_block)

        logging.info(f"Groundwater refill approved by authorities {authority_id} and {second_authority_id}")
        return json.dumps({"status": "approved", "new_groundwater_availability": groundwater_availability}, indent=4)

# Verify blockchain integrity
def verify_blockchain():
    with blockchain_lock:
        for i in range(1, len(blockchain)):
            if blockchain[i]["previous_hash"] != blockchain[i-1]["block_hash"]:
                logging.error("Blockchain tampered!")
                return json.dumps({"status": "Blockchain tampered!"}, indent=4)
    logging.info("Blockchain is secure")
    return json.dumps({"status": "Blockchain is secure"}, indent=4)

# Simulating transactions
if __name__ == "__main__":
    print(process_transaction("farmer_456", "farmer_pass", 1000, "industry_123"))
    print(trade_water("industry_123", "farmer_456", "industry_pass", 500, 0.03))
    print(refill_groundwater("authority_789", "authority_pass", 100000, "authority_789", "authority_pass"))
    print(verify_blockchain())