// Test script for the new preprocessing logic
console.log("=== Testing Enhanced Input Preprocessing Logic ===");

// Simulate the preprocessing function from the modal
const preprocessPageDescriptions = (input) => {
    console.log("Input:", input);
    
    // Step 1: Split by newlines first to handle line-separated input
    const lines = input.split('\n').map(line => line.trim()).filter(line => line !== '');
    console.log("Lines after newline split:", lines);
    
    // Step 2: Process each line to handle comma-separated hierarchical entries
    const processedPages = [];
    
    for (const line of lines) {
        if (line.includes(',')) {
            // This line contains comma-separated entries
            const commaSeparated = line.split(',').map(item => item.trim()).filter(item => item !== '');
            console.log("Processing comma-separated line:", line, "->", commaSeparated);
            processedPages.push(...commaSeparated);
        } else {
            // This line is a single entry
            console.log("Processing single line:", line);
            processedPages.push(line);
        }
    }
    
    console.log("Final processed pages:", processedPages);
    return processedPages;
};

// Test cases
const testCases = [
    {
        name: "Original problematic input",
        input: `Project Controls
Project Controls > Quantity surveying, Project Controls > Scheduling and Planning
Project Management`
    },
    {
        name: "Pure comma-separated",
        input: "Project Controls, Project Management, Quality Control"
    },
    {
        name: "Pure line-separated",
        input: `Project Controls
Project Management
Quality Control`
    },
    {
        name: "Mixed complex",
        input: `Project Controls
Project Controls > Quantity surveying, Project Controls > Scheduling and Planning, Project Controls > Cost Control
Project Management
Quality Assurance > Testing, Quality Assurance > Documentation`
    }
];

testCases.forEach((testCase, index) => {
    console.log(`\n--- Test Case ${index + 1}: ${testCase.name} ---`);
    const result = preprocessPageDescriptions(testCase.input);
    console.log("Expected result: Each page should be a separate entry");
    console.log("Actual result:", result);
    console.log("✓ Test completed\n");
});

console.log("=== All tests completed ===");
