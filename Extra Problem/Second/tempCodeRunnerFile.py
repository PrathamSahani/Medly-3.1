import hashlib
import json
import math
import random
from datetime import datetime

# Simulated blockchain ledger
blockchain = []

# Simulated list of poaching hotspots
poaching_hotspots = [
    {"Lat": -1.2921, "Long": 36.8219},
    {"Lat": -1.3000, "Long": 36.8300},
]

# Wildlife population monitoring
wildlife_population = {
    "Elephants": 1500,
    "Lions": 500,
    "Rhinos": 800,
    "Giraffes": 1200,
}

# Simulated list of contributors and their tokens & reputation
contributors = {}

# List of conservation donations, patrol tracking, and NFT-based adoptions
donations = []
patrols = []
adoptions = []

# Authorized rangers
authorized_rangers = {"RANGER_005", "RANGER_012", "RANGER_030"}

# Function to create a block
def create_block(data):
    block = {
        "index": len(blockchain),
        "timestamp": datetime.utcnow().strftime("%Y-%m-%d %H:%M UTC"),
        "data": data,
        "previous_hash": blockchain[-1]["hash"] if blockchain else "0",
    }
    block["hash"] = calculate_hash(block)
    blockchain.append(block)
    return block

# Function to calculate the hash of a block
def calculate_hash(block):
    block_string = json.dumps(block, sort_keys=True).encode()
    return hashlib.sha256(block_string).hexdigest()

# Function to check if an animal is near a poaching hotspot
def check_poaching_hotspot(gps_location, radius=0.02):
    lat, long = map(float, gps_location.replace("Lat:", "").replace("Long:", "").split(","))
    for hotspot in poaching_hotspots:
        distance = math.sqrt((hotspot["Lat"] - lat) ** 2 + (hotspot["Long"] - long) ** 2)
        if distance <= radius:
            return True
    return False

# Function to update wildlife population
def update_wildlife_population(species, change):
    if species in wildlife_population:
        wildlife_population[species] += change
        create_block({"species": species, "change": change, "updated_count": wildlife_population[species]})
        return f"{species} population updated to {wildlife_population[species]}."
    return "Species not found."

# Function to update animal tracking data
def update_tracking_data(animal_data):
    gps_location = animal_data["gps_location"]
    risk_alert = "Yes" if check_poaching_hotspot(gps_location) else "No"
    
    block_data = {
        "animal_id": animal_data["animal_id"],
        "gps_location": gps_location,
        "status": animal_data["status"],
        "health_status": animal_data.get("health_status", "Healthy"),
        "risk_alert": risk_alert,
    }
    block = create_block(block_data)
    
    return {
        "tracking_status": "Updated",
        "last_seen": block["timestamp"],
        "risk_alert": risk_alert,
        "health_status": block_data["health_status"]
    }

# Smart contract-based rewards
def reward_contributor(contributor_id, action):
    token_rewards = {"incident_report": 10, "patrol": 5, "donation": 15}
    tokens = token_rewards.get(action, 5)

    if contributor_id not in contributors:
        contributors[contributor_id] = {"tokens": 0, "reputation": 0}
    
    contributors[contributor_id]["tokens"] += tokens
    contributors[contributor_id]["reputation"] += tokens // 10

    return f"{contributor_id} rewarded {tokens} tokens. Total: {contributors[contributor_id]['tokens']}."

# Function to report a poaching incident
def report_incident(reporter_id, gps_location, description):
    if reporter_id not in authorized_rangers:
        return "Access Denied: Only authorized rangers can report incidents."
    
    incident_data = {
        "reporter_id": reporter_id,
        "gps_location": gps_location,
        "description": description,
        "timestamp": datetime.utcnow().strftime("%Y-%m-%d %H:%M UTC"),
    }
    block = create_block(incident_data)
    
    return f"Incident reported by {reporter_id} at {gps_location}. Stored in block {block['index']}."

# Function to track anti-poaching patrols
def track_patrol(patrol_id, gps_location):
    if patrol_id not in authorized_rangers:
        return "Access Denied: Unauthorized patrol tracking."
    
    patrol_data = {
        "patrol_id": patrol_id,
        "gps_location": gps_location,
        "timestamp": datetime.utcnow().strftime("%Y-%m-%d %H:%M UTC"),
    }
    patrols.append(patrol_data)
    block = create_block(patrol_data)

    alert = "Yes" if check_poaching_hotspot(gps_location) else "No"
    
    return f"Patrol {patrol_id} tracked at {gps_location}. Alert: {alert}. Stored in block {block['index']}."

# Function to allow donations for conservation
def donate_funds(donor_id, amount, purpose):
    donation_data = {
        "donor_id": donor_id,
        "amount": amount,
        "purpose": purpose,
        "timestamp": datetime.utcnow().strftime("%Y-%m-%d %H:%M UTC"),
    }
    donations.append(donation_data)
    block = create_block(donation_data)

    return f"Donation of {amount} received from {donor_id} for {purpose}. Stored in block {block['index']}."

# AI-based function to predict poaching risk
def predict_poaching_risk(gps_location):
    poaching_count = sum(1 for block in blockchain if "gps_location" in block["data"] and block["data"]["gps_location"] == gps_location)
    risk_level = "High" if poaching_count > 5 else "Moderate" if poaching_count > 2 else "Low"
    
    return f"Poaching risk level at {gps_location}: {risk_level}"

# Function to adopt an animal (NFT-based adoption)
def adopt_animal(adopter_id, species, animal_name):
    adoption_data = {
        "adopter_id": adopter_id,
        "species": species,
        "animal_name": animal_name,
        "timestamp": datetime.utcnow().strftime("%Y-%m-%d %H:%M UTC"),
    }
    adoptions.append(adoption_data)
    block = create_block(adoption_data)

    return f"{adopter_id} adopted {animal_name} ({species}). Stored in block {block['index']}."

# Function to verify blockchain integrity
def verify_blockchain():
    for i in range(1, len(blockchain)):
        if blockchain[i]["previous_hash"] != blockchain[i - 1]["hash"]:
            return f"Blockchain integrity compromised at block {i}!"
    return "Blockchain is valid."

# Display blockchain data
def display_blockchain():
    for block in blockchain:
        print(json.dumps(block, indent=2))

# Example usage
if __name__ == "__main__":
    print(update_wildlife_population("Elephants", -5))
    print(reward_contributor("CONSERVATIONIST_001", "incident_report"))
    print(report_incident("RANGER_005", "Lat: -1.3000, Long: 36.8300", "Suspicious activity detected."))
    print(track_patrol("RANGER_012", "Lat: -1.2950, Long: 36.8250"))
    print(donate_funds("DONOR_456", 700, "Wildlife Rehabilitation"))
    print(predict_poaching_risk("Lat: -1.2921, Long: 36.8219"))
    print(adopt_animal("USER_789", "Giraffe", "Leo"))
    print(verify_blockchain())
