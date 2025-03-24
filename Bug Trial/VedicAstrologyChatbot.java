import java.util.*;

class Planet {
    String name;
    String rulingSign;
    String influence;

    public Planet(String name, String rulingSign, String influence) {
        this.name = name;
        this.rulingSign = rulingSign;
        this.influence = influence;
    }

    public String getDescription() {
        return name + " rules " + rulingSign + " and influences " + influence;
    }
}

class Kundali {
    String name;
    int birthDate;
    String birthMonth;
    int birthYear;
    String zodiacSign;
    String nakshatra;
    String dominantPlanet;

    public Kundali(String name, int birthDate, String birthMonth, int birthYear, String zodiacSign, String nakshatra, String dominantPlanet) {
        this.name = name;
        this.birthDate = birthDate;
        this.birthMonth = birthMonth;
        this.birthYear = birthYear;
        this.zodiacSign = zodiacSign;
        this.nakshatra = nakshatra;
        this.dominantPlanet = dominantPlanet;
    }

    public void showKundali() {
        System.out.println("------ Kundali (Birth Chart) ------");
        System.out.println("Name: " + name);
        System.out.println("Birth Date: " + birthDate + " " + birthMonth + " " + birthYear);
        System.out.println("Zodiac Sign: " + zodiacSign);
        System.out.println("Nakshatra: " + nakshatra);
        System.out.println("Dominant Planet: " + dominantPlanet);
    }
}

class Horoscope {
    String zodiacSign;
    String dailyPrediction;
    String monthlyPrediction;
    String yearlyPrediction;

    public Horoscope(String zodiacSign, String dailyPrediction, String monthlyPrediction, String yearlyPrediction) {
        this.zodiacSign = zodiacSign;
        this.dailyPrediction = dailyPrediction;
        this.monthlyPrediction = monthlyPrediction;
        this.yearlyPrediction = yearlyPrediction;
    }

    public void showHoroscope() {
        System.out.println("----- Horoscope for " + zodiacSign + " -----");
        System.out.println("Daily: " + dailyPrediction);
        System.out.println("Monthly: " + monthlyPrediction);
        System.out.println("Yearly: " + yearlyPrediction);
    }
}

class PlanetaryTransit {
    String planet;
    String transitDate;
    String impact;

    public PlanetaryTransit(String planet, String transitDate, String impact) {
        this.planet = planet;
        this.transitDate = transitDate;
        this.impact = impact;
    }

    public void showTransitAlert() {
        System.out.println("** Planetary Transit Alert **");
        System.out.println(planet + " is transiting on " + transitDate + ".");
        System.out.println("Impact: " + impact);
    }
}

class GemstoneRecommendation {
    String planet;
    String gemstone;
    String benefits;

    public GemstoneRecommendation(String planet, String gemstone, String benefits) {
        this.planet = planet;
        this.gemstone = gemstone;
        this.benefits = benefits;
    }

    public void showGemstoneAdvice() {
        System.out.println("** Gemstone Recommendation **");
        System.out.println("For planet " + planet + ", wear " + gemstone + ".");
        System.out.println("Benefits: " + benefits);
    }
}

class CompatibilityChecker {
    String zodiacSign1;
    String zodiacSign2;

    public CompatibilityChecker(String zodiacSign1, String zodiacSign2) {
        this.zodiacSign1 = zodiacSign1;
        this.zodiacSign2 = zodiacSign2;
    }

    public void checkCompatibility() {
        Map<String, List<String>> compatibilityMap = new HashMap<>();
        compatibilityMap.put("Aries", Arrays.asList("Leo", "Sagittarius", "Gemini", "Aquarius"));
        compatibilityMap.put("Taurus", Arrays.asList("Virgo", "Capricorn", "Cancer", "Pisces"));
        compatibilityMap.put("Gemini", Arrays.asList("Libra", "Aquarius", "Aries", "Leo"));
        compatibilityMap.put("Cancer", Arrays.asList("Scorpio", "Pisces", "Taurus", "Virgo"));
        compatibilityMap.put("Leo", Arrays.asList("Aries", "Sagittarius", "Gemini", "Libra"));
        compatibilityMap.put("Virgo", Arrays.asList("Taurus", "Capricorn", "Cancer", "Scorpio"));
        compatibilityMap.put("Libra", Arrays.asList("Gemini", "Aquarius", "Leo", "Sagittarius"));
        compatibilityMap.put("Scorpio", Arrays.asList("Cancer", "Pisces", "Virgo", "Capricorn"));
        compatibilityMap.put("Sagittarius", Arrays.asList("Aries", "Leo", "Libra", "Aquarius"));
        compatibilityMap.put("Capricorn", Arrays.asList("Taurus", "Virgo", "Scorpio", "Pisces"));
        compatibilityMap.put("Aquarius", Arrays.asList("Gemini", "Libra", "Aries", "Sagittarius"));
        compatibilityMap.put("Pisces", Arrays.asList("Cancer", "Scorpio", "Taurus", "Capricorn"));

        if (compatibilityMap.get(zodiacSign1).contains(zodiacSign2)) {
            System.out.println(zodiacSign1 + " and " + zodiacSign2 + " are highly compatible!");
        } else {
            System.out.println(zodiacSign1 + " and " + zodiacSign2 + " may face challenges in compatibility.");
        }
    }
}

class DashaPeriodCalculator {
    String nakshatra;
    int birthYear;

    public DashaPeriodCalculator(String nakshatra, int birthYear) {
        this.nakshatra = nakshatra;
        this.birthYear = birthYear;
    }

    public void calculateDashaPeriod() {
        Map<String, Integer> nakshatraDashaMap = new HashMap<>();
        nakshatraDashaMap.put("Ashwini", 7);
        nakshatraDashaMap.put("Bharani", 10);
        nakshatraDashaMap.put("Krittika", 7);
        nakshatraDashaMap.put("Rohini", 18);
        nakshatraDashaMap.put("Mrigashira", 7);
        nakshatraDashaMap.put("Ardra", 18);
        nakshatraDashaMap.put("Punarvasu", 7);
        nakshatraDashaMap.put("Pushya", 10);
        nakshatraDashaMap.put("Ashlesha", 7);
        nakshatraDashaMap.put("Magha", 18);
        nakshatraDashaMap.put("Purva Phalguni", 7);
        nakshatraDashaMap.put("Uttara Phalguni", 18);
        nakshatraDashaMap.put("Hasta", 7);
        nakshatraDashaMap.put("Chitra", 10);
        nakshatraDashaMap.put("Swati", 7);
        nakshatraDashaMap.put("Vishakha", 18);
        nakshatraDashaMap.put("Anuradha", 7);
        nakshatraDashaMap.put("Jyeshtha", 10);
        nakshatraDashaMap.put("Mula", 7);
        nakshatraDashaMap.put("Purva Ashadha", 18);
        nakshatraDashaMap.put("Uttara Ashadha", 7);
        nakshatraDashaMap.put("Shravana", 10);
        nakshatraDashaMap.put("Dhanishta", 7);
        nakshatraDashaMap.put("Shatabhisha", 18);
        nakshatraDashaMap.put("Purva Bhadrapada", 7);
        nakshatraDashaMap.put("Uttara Bhadrapada", 18);
        nakshatraDashaMap.put("Revati", 7);

        int dashaPeriod = nakshatraDashaMap.getOrDefault(nakshatra, 0);
        int currentYear = 2023; // Assuming current year is 2023
        int yearsPassed = currentYear - birthYear;
        int dashaYear = (yearsPassed % 120) + 1;

        System.out.println("** Dasha Period Calculation **");
        System.out.println("You are currently in the " + nakshatra + " Dasha period.");
        System.out.println("Years passed since birth: " + yearsPassed);
        System.out.println("Current Dasha Year: " + dashaYear);
    }
}

class RemedySuggestion {
    String planet;
    String problem;

    public RemedySuggestion(String planet, String problem) {
        this.planet = planet;
        this.problem = problem;
    }

    public void suggestRemedy() {
        Map<String, String> remedyMap = new HashMap<>();
        remedyMap.put("Sun", "Chant Surya Mantra: Om Hram Hreem Hroum Sah Suryay Namah");
        remedyMap.put("Moon", "Donate white items like rice, milk, or sugar on Mondays.");
        remedyMap.put("Mars", "Chant Mangal Mantra: Om Kram Kreem Kroum Sah Bhaumay Namah");
        remedyMap.put("Mercury", "Wear green clothes and donate green vegetables on Wednesdays.");
        remedyMap.put("Jupiter", "Chant Guru Mantra: Om Gram Greem Groum Sah Gurve Namah");
        remedyMap.put("Venus", "Donate sweets and white flowers on Fridays.");
        remedyMap.put("Saturn", "Light a mustard oil lamp under a Peepal tree on Saturdays.");

        System.out.println("** Remedy Suggestion **");
        System.out.println("For issues related to " + planet + ": " + remedyMap.get(planet));
    }
}

class PlanetaryPositionTracker {
    String planet;
    String currentPosition;

    public PlanetaryPositionTracker(String planet, String currentPosition) {
        this.planet = planet;
        this.currentPosition = currentPosition;
    }

    public void trackPosition() {
        System.out.println("** Planetary Position Tracker **");
        System.out.println(planet + " is currently in " + currentPosition + ".");
    }
}

class AstrologicalEventTracker {
    String event;
    String date;

    public AstrologicalEventTracker(String event, String date) {
        this.event = event;
        this.date = date;
    }

    public void trackEvent() {
        System.out.println("** Astrological Event Tracker **");
        System.out.println("Upcoming Event: " + event + " on " + date + ".");
    }
}

public class VedicAstrologyChatbot {
    public static void main(String[] args) {
        System.out.println("Welcome to AI-Powered Vedic Astrology Chatbot");

        // Planets
        Planet sun = new Planet("Sun", "Leo", "Leadership, Power");
        Planet moon = new Planet("Moon", "Cancer", "Emotions, Mind");
        Planet mars = new Planet("Mars", "Aries & Scorpio", "Energy, Courage");
        Planet mercury = new Planet("Mercury", "Gemini & Virgo", "Intelligence, Communication");
        Planet jupiter = new Planet("Jupiter", "Sagittarius & Pisces", "Wisdom, Fortune");
        Planet venus = new Planet("Venus", "Taurus & Libra", "Love, Beauty");
        Planet saturn = new Planet("Saturn", "Capricorn & Aquarius", "Discipline, Karma");

        // Kundali (Predefined Data)
        Kundali kundali = new Kundali("Rahul Sharma", 15, "August", 1992, "Leo", "Magha", "Sun");
        kundali.showKundali();

        // Horoscope Predictions
        Horoscope leoHoroscope = new Horoscope(
            "Leo",
            "A day of confidence and leadership. Take charge!",
            "Expect new opportunities in your career this month.",
            "A year of transformation and personal growth."
        );
        leoHoroscope.showHoroscope();

        // Planetary Transits
        PlanetaryTransit transit = new PlanetaryTransit(
            "Jupiter",
            "March 20, 2025",
            "Great time for career advancement and learning new skills."
        );
        transit.showTransitAlert();

        // Gemstone Recommendations
        GemstoneRecommendation ruby = new GemstoneRecommendation("Sun", "Ruby", "Enhances leadership and confidence.");
        GemstoneRecommendation emerald = new GemstoneRecommendation("Mercury", "Emerald", "Boosts intelligence and communication skills.");
        GemstoneRecommendation sapphire = new GemstoneRecommendation("Saturn", "Blue Sapphire", "Brings discipline and removes obstacles.");

        ruby.showGemstoneAdvice();
        emerald.showGemstoneAdvice();
        sapphire.showGemstoneAdvice();

        // Compatibility Checker
        CompatibilityChecker compatibility = new CompatibilityChecker("Leo", "Aries");
        compatibility.checkCompatibility();

        // Dasha Period Calculator
        DashaPeriodCalculator dasha = new DashaPeriodCalculator("Magha", 1992);
        dasha.calculateDashaPeriod();

        // Remedy Suggestions
        RemedySuggestion remedy = new RemedySuggestion("Saturn", "Career obstacles");
        remedy.suggestRemedy();

        // Planetary Position Tracker
        PlanetaryPositionTracker position = new PlanetaryPositionTracker("Jupiter", "Pisces");
        position.trackPosition();

        // Astrological Event Tracker
        AstrologicalEventTracker event = new AstrologicalEventTracker("Solar Eclipse", "October 14, 2023");
        event.trackEvent();
    }
}