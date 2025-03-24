class PlantDisease:
    def __init__(self, name, symptoms, causes, treatment):
        self.name = name
        self.symptoms = symptoms
        self.causes = causes
        self.treatment = treatment

    def display_info(self):
        print(f"\n--- {self.name.upper()} ---")
        print(f"Symptoms: {', '.join(self.symptoms)}")
        print(f"Causes: {', '.join(self.causes)}")
        print(f"Treatment: {', '.join(self.treatment)}")

class Pest:
    def __init__(self, name, damage, prevention, control):
        self.name = name
        self.damage = damage
        self.prevention = prevention
        self.control = control

    def display_info(self):
        print(f"\n--- {self.name.upper()} ---")
        print(f"Damage: {', '.join(self.damage)}")
        print(f"Prevention: {', '.join(self.prevention)}")
        print(f"Control Measures: {', '.join(self.control)}")

class WeatherPrediction:
    def __init__(self, region, humidity, temperature, rainfall):
        self.region = region
        self.humidity = humidity
        self.temperature = temperature
        self.rainfall = rainfall

    def predict_outbreak(self):
        if self.humidity > 75 and self.temperature > 25:
            return f"High chance of fungal diseases in {self.region}."
        elif self.rainfall > 100:
            return f"Risk of bacterial infections due to heavy rain in {self.region}."
        else:
            return f"Low probability of major outbreaks in {self.region}."

class CommunityDatabase:
    def __init__(self):
        self.shared_knowledge = []

    def add_experience(self, disease, treatment, location, farmer_name):
        self.shared_knowledge.append({
            "disease": disease,
            "treatment": treatment,
            "location": location,
            "farmer": farmer_name
        })

    def display_knowledge(self):
        print("\n--- Community Knowledge Base ---")
        for entry in self.shared_knowledge:
            print(f"Farmer: {entry['farmer']} (Location: {entry['location']})")
            print(f"Disease: {entry['disease']}")
            print(f"Suggested Treatment: {entry['treatment']}\n")

class PestDiseaseDetectionSystem:
    def __init__(self):
        self.diseases = []
        self.pests = []
        self.weather_data = []
        self.community_db = CommunityDatabase()
        self.historical_data = []

    def add_disease(self, name, symptoms, causes, treatment):
        disease = PlantDisease(name, symptoms, causes, treatment)
        self.diseases.append(disease)

    def add_pest(self, name, damage, prevention, control):
        pest = Pest(name, damage, prevention, control)
        self.pests.append(pest)

    def add_weather_data(self, region, humidity, temperature, rainfall):
        weather = WeatherPrediction(region, humidity, temperature, rainfall)
        self.weather_data.append(weather)

    def add_historical_data(self, region, year, disease, pest, outbreak):
        self.historical_data.append({
            "region": region,
            "year": year,
            "disease": disease,
            "pest": pest,
            "outbreak": outbreak
        })

    def diagnose(self, symptoms):
        detected = []
        for disease in self.diseases:
            if any(symptom in disease.symptoms for symptom in symptoms):
                detected.append(disease)
        return detected

    def identify_pest(self, damages):
        detected = []
        for pest in self.pests:
            if any(damage in pest.damage for damage in damages):
                detected.append(pest)
        return detected

    def check_weather_risks(self):
        for weather in self.weather_data:
            print(weather.predict_outbreak())

    def analyze_historical_data(self, region):
        outbreaks = [data for data in self.historical_data if data["region"] == region]
        if not outbreaks:
            return f"No historical data available for {region}."
        
        disease_count = {}
        pest_count = {}
        for outbreak in outbreaks:
            if outbreak["disease"] in disease_count:
                disease_count[outbreak["disease"]] += 1
            else:
                disease_count[outbreak["disease"]] = 1
            
            if outbreak["pest"] in pest_count:
                pest_count[outbreak["pest"]] += 1
            else:
                pest_count[outbreak["pest"]] = 1
        
        most_common_disease = max(disease_count, key=disease_count.get)
        most_common_pest = max(pest_count, key=pest_count.get)
        
        return f"In {region}, the most common disease is {most_common_disease} and the most common pest is {most_common_pest}."

    def run_detection(self):
        print("\n--- Running AI-Based Pest & Disease Detection ---")
        
        test_symptoms = ["yellow spots", "wilting"]
        detected_diseases = self.diagnose(test_symptoms)
        if detected_diseases:
            print("\nIdentified Diseases:")
            for disease in detected_diseases:
                disease.display_info()
        else:
            print("\nNo diseases detected.")

        test_damages = ["chewed leaves"]
        detected_pests = self.identify_pest(test_damages)
        if detected_pests:
            print("\nIdentified Pests:")
            for pest in detected_pests:
                pest.display_info()
        else:
            print("\nNo pests detected.")

        self.check_weather_risks()

    def add_community_experience(self, disease, treatment, location, farmer_name):
        self.community_db.add_experience(disease, treatment, location, farmer_name)

    def display_community_data(self):
        self.community_db.display_knowledge()

system = PestDiseaseDetectionSystem()

system.add_disease(
    "Powdery Mildew", 
    ["white powder", "yellow spots"], 
    ["fungal spores", "high humidity"], 
    ["use sulfur sprays", "apply neem oil"]
)

system.add_disease(
    "Bacterial Wilt", 
    ["wilting", "yellowing leaves"], 
    ["bacteria in soil", "insects"], 
    ["remove infected plants", "rotate crops"]
)

system.add_pest(
    "Aphids",
    ["stunted growth", "curled leaves"], 
    ["use ladybugs", "plant marigolds nearby"], 
    ["spray with soapy water", "use neem oil"]
)

system.add_pest(
    "Caterpillars",
    ["chewed leaves", "visible larvae"], 
    ["use row covers", "introduce natural predators"], 
    ["handpick caterpillars", "use Bacillus thuringiensis"]
)

system.add_weather_data("Region A", 80, 30, 50)
system.add_weather_data("Region B", 60, 22, 120)

system.add_historical_data("Region A", 2020, "Powdery Mildew", "Aphids", True)
system.add_historical_data("Region A", 2021, "Bacterial Wilt", "Caterpillars", True)
system.add_historical_data("Region B", 2020, "Powdery Mildew", "Aphids", False)
system.add_historical_data("Region B", 2021, "Bacterial Wilt", "Caterpillars", True)

system.run_detection()

system.add_community_experience("Powdery Mildew", "Milk spray worked well", "Region A", "Farmer John")
system.add_community_experience("Aphids", "Used garlic spray successfully", "Region B", "Farmer Smith")

system.display_community_data()

print("\n--- Historical Data Analysis ---")
print(system.analyze_historical_data("Region A"))
print(system.analyze_historical_data("Region B"))