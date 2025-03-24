# Blockchain-Based Micro-Grid Energy Trading for Electric Vehicles (EVs)
import hashlib
import json
from datetime import datetime

class Block:
    def __init__(self, index, previous_hash, transactions, block_id):
        self.index = index
        self.previous_hash = previous_hash
        self.timestamp = datetime.utcnow().isoformat()
        self.transactions = transactions
        self.nonce = 0
        self.block_id = block_id
        self.hash = self.calculate_hash()

    def calculate_hash(self):
        block_content = json.dumps({
            "index": self.index,
            "previous_hash": self.previous_hash,
            "timestamp": self.timestamp,
            "transactions": self.transactions,
            "nonce": self.nonce,
            "block_id": self.block_id
        }, sort_keys=True)
        return hashlib.sha256(block_content.encode()).hexdigest()

    def mine_block(self, difficulty=4):
        while self.hash[:difficulty] != "0" * difficulty:
            self.nonce += 1
            self.hash = self.calculate_hash()


class Blockchain:
    def __init__(self):
        self.chain = [self.create_genesis_block()]
        self.pending_transactions = []
        self.transaction_history = {}
        self.energy_balances = {}  # Track energy credits
        self.reputation_scores = {}  # Track reputation scores

    def create_genesis_block(self):
        return Block(0, "0", [], "GENESIS")

    def get_latest_block(self):
        return self.chain[-1]

    def add_transaction(self, transaction):
        if self.verify_transaction(transaction):
            self.pending_transactions.append(transaction)
            self.store_transaction(transaction)
            self.update_balances(transaction)
            self.update_reputation(transaction)
        else:
            print("Invalid transaction format or insufficient energy!")

    def mine_pending_transactions(self):
        if not self.pending_transactions:
            print("No transactions to mine!")
            return

        new_block = Block(len(self.chain), self.get_latest_block().hash, self.pending_transactions, f"BLOCK-{len(self.chain)}")
        new_block.mine_block()
        self.chain.append(new_block)
        self.pending_transactions = []

    def verify_transaction(self, transaction):
        if "seller" in transaction and "energy_kWh" in transaction and "price_per_kWh" in transaction:
            return self.energy_balances.get(transaction["seller"], 0) >= transaction["energy_kWh"]
        elif "buyer" in transaction and "energy_kWh" in transaction and "seller" in transaction:
            return self.energy_balances.get(transaction["buyer"], 0) >= transaction["energy_kWh"]
        return False

    def store_transaction(self, transaction):
        parties = [transaction.get("seller"), transaction.get("buyer")]
        for party in parties:
            if party:
                if party not in self.transaction_history:
                    self.transaction_history[party] = []
                self.transaction_history[party].append(transaction)

    def update_balances(self, transaction):
        seller = transaction.get("seller")
        buyer = transaction.get("buyer")
        energy_kWh = transaction.get("energy_kWh")

        if seller and buyer:
            self.energy_balances[seller] = self.energy_balances.get(seller, 0) - energy_kWh
            self.energy_balances[buyer] = self.energy_balances.get(buyer, 0) + energy_kWh

    def update_reputation(self, transaction):
        seller = transaction.get("seller")
        buyer = transaction.get("buyer")

        if seller:
            self.reputation_scores[seller] = self.reputation_scores.get(seller, 0) + 1
        if buyer:
            self.reputation_scores[buyer] = self.reputation_scores.get(buyer, 0) + 1

    def get_transaction_history(self, ev_id):
        return self.transaction_history.get(ev_id, [])

    def validate_chain(self):
        for i in range(1, len(self.chain)):
            prev_block = self.chain[i - 1]
            curr_block = self.chain[i]

            if curr_block.previous_hash != prev_block.hash:
                print(f"Blockchain corrupted at Block {curr_block.index}")
                return False

            if curr_block.hash != curr_block.calculate_hash():
                print(f"Invalid hash at Block {curr_block.index}")
                return False
        print("Blockchain is valid.")
        return True

    def display_chain(self):
        for block in self.chain:
            print(f"Block {block.index} | Hash: {block.hash[:10]}... | Prev: {block.previous_hash[:10]}... | Transactions: {len(block.transactions)}")


class EV:
    def __init__(self, id, battery_capacity, initial_energy):
        self.id = id
        self.battery_capacity = battery_capacity
        self.available_energy = min(initial_energy, battery_capacity)
        self.blockchain = None

    def connect_to_blockchain(self, blockchain):
        self.blockchain = blockchain
        blockchain.energy_balances[self.id] = self.available_energy

    def offer_energy(self, price_per_kwh):
        if not self.blockchain:
            print("EV not connected to blockchain!")
            return

        if self.available_energy <= 0:
            print("No energy available to sell!")
            return

        transaction = {
            "seller": self.id,
            "energy_kWh": self.available_energy,
            "price_per_kWh": price_per_kwh,
            "timestamp": datetime.utcnow().isoformat()
        }
        self.blockchain.add_transaction(transaction)
        print(f"EV {self.id} offers {self.available_energy} kWh at {price_per_kwh}/kWh")

    def buy_energy(self, amount, seller_id):
        if not self.blockchain:
            print("EV not connected to blockchain!")
            return

        transaction = {
            "buyer": self.id,
            "seller": seller_id,
            "energy_kWh": amount,
            "timestamp": datetime.utcnow().isoformat()
        }
        self.blockchain.add_transaction(transaction)
        print(f"EV {self.id} buys {amount} kWh from EV {seller_id}, new balance: {self.blockchain.energy_balances.get(self.id, 0)} kWh")

    def consume_energy(self, amount):
        if amount > self.available_energy:
            print(f"EV {self.id} does not have enough energy!")
            return

        self.available_energy -= amount
        self.blockchain.energy_balances[self.id] -= amount
        print(f"EV {self.id} consumed {amount} kWh, remaining: {self.available_energy} kWh")


class ChargingStation:
    def __init__(self, station_id):
        self.station_id = station_id
        self.reservations = {}

    def reserve_slot(self, ev_id, slot_time):
        if slot_time in self.reservations:
            print("Slot already booked!")
            return False
        self.reservations[slot_time] = ev_id
        print(f"EV {ev_id} reserved slot at {slot_time}")
        return True

    def cancel_reservation(self, slot_time):
        if slot_time in self.reservations:
            ev_id = self.reservations.pop(slot_time)
            print(f"EV {ev_id} canceled reservation at {slot_time}")
            return True
        print("No reservation found for this slot.")
        return False


# Simulation
blockchain = Blockchain()
ev1 = EV("EV1", 50, 20)
ev2 = EV("EV2", 60, 30)
ev1.connect_to_blockchain(blockchain)
ev2.connect_to_blockchain(blockchain)

# Offering and Buying Energy
ev1.offer_energy(0.20)
ev2.buy_energy(10, "EV1")

# Mining transactions into the blockchain
blockchain.mine_pending_transactions()
blockchain.display_chain()

# Validating Blockchain
blockchain.validate_chain()

# EV Energy Consumption
ev1.consume_energy(5)

# Checking Transaction History
print("EV1 Transaction History:", blockchain.get_transaction_history("EV1"))

# Charging Station Slot Reservation
station = ChargingStation("Station1")
station.reserve_slot("EV1", "10:00 AM")
station.cancel_reservation("10:00 AM")
