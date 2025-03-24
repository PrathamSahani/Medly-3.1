#include <iostream>
#include <string>
#include <vector>
#include <map>
#include <sstream>
#include <algorithm>
#include <mutex>
#include <atomic>
#include <cctype>
#include <stdexcept>

// Global mutex for console output
std::mutex coutMutex;

class ErrorEntry {
private:
    std::string rawError;
    std::string userMessage;
    std::atomic<int> count;
public:
    ErrorEntry(const std::string & error, const std::string & msg)
        : rawError(error), userMessage(msg), count(1) {}

    const std::string & getRawError() const { return rawError; }
    const std::string & getUserMessage() const { return userMessage; }
    int getCount() const { return count.load(); }
    void increment() { count.fetch_add(1); }
};

class ErrorHistory {
private:
    std::vector<ErrorEntry> history;
    mutable std::mutex mtx;
public:
    void addError(const std::string & error, const std::string & suggestion) {
         std::lock_guard<std::mutex> lock(mtx);
         bool exists = false;
         for (size_t i = 0; i < history.size(); i++){
              if(history[i].getRawError() == error){
                  history[i].increment();
                  exists = true;
                  break;
              }
         }
         if(!exists){
             history.push_back(ErrorEntry(error, suggestion));
         }
    }
    std::vector<ErrorEntry> getHistory() const { 
         std::lock_guard<std::mutex> lock(mtx);
         return history; // return a copy
    }
    void printHistory() const {
         std::lock_guard<std::mutex> lock(mtx);
         for (size_t i = 0; i < history.size(); i++){
              std::lock_guard<std::mutex> lock_cout(coutMutex);
              std::cout << "Error: " << history[i].getRawError() 
                        << " | Occurrences: " << history[i].getCount() 
                        << " | Suggestion: " << history[i].getUserMessage() << std::endl;
         }
    }
};

class LaTeXErrorEngine {
private:
    // Use a vector of pairs instead of a map so we can sort by key length.
    std::vector<std::pair<std::string, std::string>> errorMap;
    ErrorHistory history;
public:
    LaTeXErrorEngine() {
         // Initialize error definitions.
         errorMap.push_back({"Missing \\begin{document}", "Include \\begin{document} in your file."});
         errorMap.push_back({"Undefined control sequence", "Check if the command is defined or if a package is missing."});
         errorMap.push_back({"Package not found", "Ensure that the package is installed and correctly spelled."});
         errorMap.push_back({"Misplaced alignment tab character &", "Check the use of & in tabular or alignment environments."});
         errorMap.push_back({"Extra }, or forgotten \\endgroup", "Review your braces and group delimiters for consistency."});
         errorMap.push_back({"Undefined environment", "Ensure the environment name is correct and defined."});
         errorMap.push_back({"Missing $ inserted", "Check your math mode delimiters."});
         errorMap.push_back({"Double subscript", "Review the usage of subscripts in your equations."});
         errorMap.push_back({"Missing \\item", "Ensure that list items in your environments have \\item."});
         errorMap.push_back({"File not found", "Verify the file path and name."});

         // Sort error definitions by the length of the key (longest first)
         std::sort(errorMap.begin(), errorMap.end(), [](const auto &a, const auto &b) {
             return a.first.size() > b.first.size();
         });
    }
    const std::vector<std::pair<std::string, std::string>>& getErrorMap() const { return errorMap; }
    
    // Process errors and use the best match (first match after sorting)
    std::vector<std::string> processErrors(const std::vector<std::string>& errors) {
         std::vector<std::string> output;
         for (const auto & err : errors) {
              const std::pair<std::string, std::string>* bestMatch = nullptr;
              for (const auto & pair: errorMap) {
                  if(err.find(pair.first) != std::string::npos) {
                      bestMatch = &pair;
                      break; // first match is the best match (due to sorting)
                  }
              }
              if(bestMatch) {
                  output.push_back("User Friendly: " + bestMatch->second);
                  history.addError(err, bestMatch->second);
              } else {
                  std::string defaultMsg = "Unable to parse error. Check your LaTeX syntax.";
                  output.push_back("User Friendly: " + defaultMsg);
                  history.addError(err, "No suggestion available. Review LaTeX documentation.");
              }
         }
         return output;
    }
    void showHistory() {
         history.printHistory();
    }
};

class AdvancedErrorAnalyzer {
private:
    const LaTeXErrorEngine & engine; // reference to engine for error definitions
public:
    AdvancedErrorAnalyzer(const LaTeXErrorEngine & eng): engine(eng) {}
    
    // Analyze frequency by matching each error against the error definitions.
    std::map<std::string, int> analyzeFrequency(const std::vector<std::string>& errors) const {
         std::map<std::string, int> frequency;
         const auto & emap = engine.getErrorMap();
         for (const auto & err : errors){
              const std::pair<std::string, std::string>* bestMatch = nullptr;
              for (const auto & pair: emap) {
                  if(err.find(pair.first) != std::string::npos) {
                      bestMatch = &pair;
                      break; // use the first (best) match
                  }
              }
              std::string key;
              if(bestMatch) {
                  key = bestMatch->first; // key based on the error definition
              } else {
                  key = "UNMATCHED: " + err;
              }
              frequency[key]++;
         }
         return frequency;
    }
    void printFrequencyAnalysis(const std::vector<std::string>& errors) const {
         std::map<std::string, int> freq = analyzeFrequency(errors);
         for (const auto & pair : freq) {
              std::lock_guard<std::mutex> lock(coutMutex);
              std::cout << "Error Key: " << pair.first << " | Frequency: " << pair.second << std::endl;
         }
    }
};

class ComplexProcessor {
private:
    LaTeXErrorEngine engine;
    AdvancedErrorAnalyzer analyzer;
    std::vector<std::string> rawErrors;
public:
    ComplexProcessor(const std::vector<std::string>& errors)
        : engine(), analyzer(engine), rawErrors(errors) {}
        
    void executeProcessing() {
         std::vector<std::string> processedMessages = engine.processErrors(rawErrors);
         for (const auto & msg : processedMessages){
              std::lock_guard<std::mutex> lock(coutMutex);
              std::cout << msg << std::endl;
         }
    }
    void executeAnalysis() {
         analyzer.printFrequencyAnalysis(rawErrors);
    }
    void executeFullProcess() {
         executeProcessing();
         {
             std::lock_guard<std::mutex> lock(coutMutex);
             std::cout << "History:" << std::endl;
         }
         engine.showHistory();
         executeAnalysis();
    }
};

// Transformation functions now preserve the original error context.
// They are provided only for display purposes and do not alter the strings used for matching.
std::vector<std::string> dummyTransformation(const std::vector<std::string>& input) {
    std::vector<std::string> output;
    for (const auto & str : input){
         std::string transformed;
         for (char ch : str){
              transformed.push_back(std::toupper(static_cast<unsigned char>(ch)));
         }
         output.push_back(transformed);
    }
    return output;
}

std::vector<std::string> additionalProcessing(const std::vector<std::string>& input) {
    std::vector<std::string> result;
    for (const auto & str : input){
         std::istringstream iss(str);
         std::string word;
         std::string newLine;
         while(iss >> word){
              std::reverse(word.begin(), word.end());
              newLine += word + " ";
         }
         result.push_back(newLine);
    }
    return result;
}

// To avoid losing the original error context (and thus impairing error matching),
// combineTransformations now simply returns the original errors.
std::vector<std::string> combineTransformations(const std::vector<std::string>& input) {
    return input;
}

long long performComplexCalculation(int a, int b) {
    long long res = 0;
    if(a < 0 || b < 0) throw std::invalid_argument("Negative values not allowed in performComplexCalculation");
    for (int i = 0; i < a; i++){
         for (int j = 0; j < b; j++){
              res += ((i * j) % (a + 1));
         }
    }
    return res;
}

long long aggregateResults(const std::vector<long long>& values) {
    long long sum = 0;
    for (const auto & val : values){
         sum += val;
    }
    return sum;
}

std::vector<long long> generateCalculationVector() {
    std::vector<long long> calc;
    for (int i = 1; i <= 10; i++){
         long long result = performComplexCalculation(i, i + 2);
         calc.push_back(result);
    }
    return calc;
}

void displayCalculationResults() {
    std::vector<long long> calc = generateCalculationVector();
    long long agg = aggregateResults(calc);
    std::lock_guard<std::mutex> lock(coutMutex);
    std::cout << "Aggregate Calculation Result: " << agg << std::endl;
}

void simulateExtraWork() {
    int total = 0;
    for (int i = 0; i < 5; i++){
         for (int j = 0; j < 5; j++){
              total += i * j;
         }
         {
             std::lock_guard<std::mutex> lock(coutMutex);
             std::cout << "Intermediate total: " << total << std::endl;
         }
    }
    std::lock_guard<std::mutex> lock(coutMutex);
    std::cout << "Final extra work result: " << total << std::endl;
}

std::string auxiliaryFunction(const std::string & input) {
    std::string output;
    for (size_t i = 0; i < input.size(); i++){
         if(i % 2 == 0){
              output.push_back(input[i]);
         }
    }
    return output;
}

int main() {
    try {
        std::vector<std::string> errors;
        errors.push_back("LaTeX Error: Missing \\begin{document}");
        errors.push_back("LaTeX Warning: Undefined control sequence in line 23");
        errors.push_back("Package not found: geometry");
        errors.push_back("Error: Misplaced alignment tab character & in table");
        errors.push_back("LaTeX Error: Extra }, or forgotten \\endgroup encountered");
        errors.push_back("Compilation Error: Undefined environment used");
        errors.push_back("Error: Missing $ inserted in math mode");
        errors.push_back("LaTeX Error: Double subscript used in equation");
        errors.push_back("Warning: Missing \\item in list");
        errors.push_back("Fatal Error: File not found during compilation");
        errors.push_back("Unknown error without mapping");

        // Preserve original error context for matching by not transforming them.
        std::vector<std::string> processedErrors = combineTransformations(errors);

        ComplexProcessor processor(processedErrors);
        processor.executeFullProcess();
        displayCalculationResults();
        simulateExtraWork();
        std::string auxResult = auxiliaryFunction("AuxiliaryProcessingString");
        {
            std::lock_guard<std::mutex> lock(coutMutex);
            std::cout << "Auxiliary Function Result: " << auxResult << std::endl;
        }
    } catch (const std::exception & ex) {
         std::lock_guard<std::mutex> lock(coutMutex);
         std::cerr << "Exception occurred: " << ex.what() << std::endl;
    }
    return 0;
}
