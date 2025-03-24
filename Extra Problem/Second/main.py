
# 1. Blockchain-Based Wildlife Conservation Tracking
import hashlib
import json
import math
from datetime import datetime

# Simulated blockchain ledger
blockchain = []

# Simulated poaching hotspots with additional risk levels
poaching_hotspots = [
    {"Lat": -1.2921, "Long": 36.8219, "risk_level": "High"},
    {"Lat": -1.3000, "Long": 36.8300, "risk_level": "Medium"},
]

# Wildlife population monitoring with GPS tracking
wildlife_population = {
    "Elephants": {"count": 1500, "last_sighted": None, "threat_level": "High"},
    "Lions": {"count": 500, "last_sighted": None, "threat_level": "Medium"},
    "Rhinos": {"count": 800, "last_sighted": None, "threat_level": "Critical"},
    "Giraffes": {"count": 1200, "last_sighted": None, "threat_level": "Low"},
}

# Conservation data
contributors = {}
donations = []
patrols = []
adoptions = []
sightings = []
ngo_partnerships = {}

# Authorized rangers and their patrol areas
authorized_rangers = {"RANGER_005", "RANGER_012", "RANGER_030"}
ranger_assignments = {}

# Multi-signature authentication system
multisig_approvals = {}

# Function to create a block with validation
def create_block(data):
    if blockchain and not validate_blockchain():
        return "Blockchain integrity compromised! Cannot add new blocks."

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

# Function to validate blockchain integrity
def validate_blockchain():
    for i in range(1, len(blockchain)):
        if blockchain[i]["previous_hash"] != blockchain[i - 1]["hash"]:
            return False
    return True

# Function to check if an animal is near a poaching hotspot
def check_poaching_hotspot(gps_location, radius=0.02):
    lat, long = map(float, gps_location.replace("Lat:", "").replace("Long:", "").split(","))
    for hotspot in poaching_hotspots:
        distance = math.sqrt((hotspot["Lat"] - lat) ** 2 + (hotspot["Long"] - long) ** 2)
        if distance <= radius:
            return f"Alert! Near {hotspot['risk_level']} risk poaching hotspot."
    return "Safe zone."

# Function to update wildlife population
def update_wildlife_population(species, change):
    if species in wildlife_population:
        wildlife_population[species]["count"] += change
        wildlife_population[species]["last_sighted"] = datetime.utcnow().strftime("%Y-%m-%d %H:%M UTC")

        if abs(change) > 10:
            create_block({"alert": f"Significant change in {species} population: {change}"})

        return create_block({"species": species, "change": change, "updated_count": wildlife_population[species]["count"]})
    return "Species not found."

# Function to track animals with emergency response alert
def update_tracking_data(animal_data):
    gps_location = animal_data["gps_location"]
    risk_alert = check_poaching_hotspot(gps_location)

    block_data = {
        "animal_id": animal_data["animal_id"],
        "gps_location": gps_location,
        "status": animal_data["status"],
        "health_status": animal_data.get("health_status", "Healthy"),
        "risk_alert": risk_alert,
    }
    block = create_block(block_data)

    if "Alert!" in risk_alert:
        notify_rangers(block_data)

    return {
        "tracking_status": "Updated",
        "last_seen": block["timestamp"],
        "risk_alert": risk_alert,
        "health_status": block_data["health_status"]
    }

# Function to notify rangers in case of an emergency
def notify_rangers(alert_data):
    print(f"Emergency alert! {alert_data['risk_alert']}. Rangers have been notified!")

# Function to record animal sightings
def record_animal_sighting(species, gps_location):
    if species not in wildlife_population:
        return "Species not found."

    sighting = {
        "species": species,
        "gps_location": gps_location,
        "timestamp": datetime.utcnow().strftime("%Y-%m-%d %H:%M UTC"),
    }
    sightings.append(sighting)
    wildlife_population[species]["last_sighted"] = sighting["timestamp"]

    return create_block(sighting)

# Assign a ranger to a specific area
def assign_ranger(ranger_id, area):
    if ranger_id not in authorized_rangers:
        return "Unauthorized ranger."

    ranger_assignments[ranger_id] = area
    return create_block({"ranger_id": ranger_id, "assigned_area": area})

# Function to apply for conservation grants
def apply_for_grant(entity, purpose, amount):
    grant_data = {
        "entity": entity,
        "purpose": purpose,
        "amount": amount,
        "timestamp": datetime.utcnow().strftime("%Y-%m-%d %H:%M UTC"),
    }
    return create_block(grant_data)

# Function to track NGO partnerships
def register_ngo(name, country, funding):
    ngo_partnerships[name] = {"country": country, "funding": funding, "status": "Active"}
    return create_block({"ngo": name, "country": country, "funding": funding, "status": "Active"})

# Function to implement smart contracts for wildlife sponsorships
def sponsor_wildlife(sponsor, species, amount):
    if species not in wildlife_population:
        return "Species not found."

    sponsorship = {"sponsor": sponsor, "species": species, "amount": amount, "timestamp": datetime.utcnow().strftime("%Y-%m-%d %H:%M UTC")}
    return create_block(sponsorship)

# AI-based function to analyze poaching trends
def analyze_poaching_trends():
    risk_levels = {"High": 0, "Medium": 0, "Low": 0}
    for hotspot in poaching_hotspots:
        risk_levels[hotspot["risk_level"]] += 1

    return f"Poaching Trend Analysis: High Risk: {risk_levels['High']}, Medium Risk: {risk_levels['Medium']}, Low Risk: {risk_levels['Low']}."

# Example usage
if __name__ == "__main__":
    print(update_wildlife_population("Elephants", -5))
    print(record_animal_sighting("Lions", "Lat: -1.2980, Long: 36.8225"))
    print(assign_ranger("RANGER_012", "Zone A"))
    print(register_ngo("Save Wildlife", "Kenya", 50000))
    print(sponsor_wildlife("John Doe", "Rhinos", 2000))
    print(analyze_poaching_trends())
