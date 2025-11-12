import { characters } from './characters.js';

// --- DOM Elements ---
const character1Select = document.getElementById('character1');
const character2Select = document.getElementById('character2');
// Add custom input references
const customCharacter1Input = document.getElementById('custom-character1');
const customCharacter2Input = document.getElementById('custom-character2');
const generateButton = document.getElementById('generate-button');
const outputDiv = document.getElementById('fight-scene-output');

// --- Preference Elements ---
const includeDialogueCheckbox = document.getElementById('include-dialogue');
const violenceLevelSlider = document.getElementById('violence-level');
const violenceValueSpan = document.getElementById('violence-value');
const lengthSlider = document.getElementById('length-slider');
const lengthValueSpan = document.getElementById('length-value');
const winnerSelect = document.getElementById('winner-select');

// --- Constants ---
const violenceLabels = ["Mild", "Moderate", "Intense", "Extreme", "Brutal", "OH GREAT HEAVENS"];
const lengthLabels = ["Short", "Medium", "Long", "Very Long", "Marathon"];

// --- Helper function to get the current character selection, prioritizing custom input ---
function getSelectedCharacter(selectElement, customInputElement) {
    const customValue = customInputElement.value.trim();
    if (customValue) {
        return customValue;
    }
    return selectElement.value;
}

// --- Event Listeners for Preferences ---
violenceLevelSlider.addEventListener('input', () => {
    violenceValueSpan.textContent = violenceLabels[violenceLevelSlider.value - 1];
});

lengthSlider.addEventListener('input', () => {
    lengthValueSpan.textContent = lengthLabels[lengthSlider.value - 1];
});

// Add event listeners for custom input changes to update winner options
customCharacter1Input.addEventListener('input', updateWinnerOptions);
customCharacter2Input.addEventListener('input', updateWinnerOptions);

// --- Functions ---

// Populate dropdowns with characters
function populateDropdowns() {
    // Clear existing options
    character1Select.innerHTML = '';
    character2Select.innerHTML = '';

    characters.forEach(character => {
        const option1 = document.createElement('option');
        option1.value = character;
        option1.textContent = character;
        character1Select.appendChild(option1);

        const option2 = document.createElement('option');
        option2.value = character;
        option2.textContent = character;
        character2Select.appendChild(option2);
    });

    // Set initial values
    character1Select.value = "Goku (Dragon Ball)";
    character2Select.value = "Superman (DC)";
    
    // Clear custom inputs initially
    customCharacter1Input.value = "";
    customCharacter2Input.value = "";

    // Update winner select options based on current character selections
    updateWinnerOptions();

    // Initialize slider value displays
    violenceValueSpan.textContent = violenceLabels[violenceLevelSlider.value - 1];
    lengthValueSpan.textContent = lengthLabels[lengthSlider.value - 1];
}

// Update winner select options dynamically
function updateWinnerOptions() {
    // Use the helper function to get the displayed names
    const char1 = getSelectedCharacter(character1Select, customCharacter1Input);
    const char2 = getSelectedCharacter(character2Select, customCharacter2Input);

    winnerSelect.innerHTML = '<option value="">AI Decides</option>'; // Default option

    if (char1) {
        const option1 = document.createElement('option');
        option1.value = "character1";
        option1.textContent = `Character 1: ${char1}`;
        winnerSelect.appendChild(option1);
    }
    if (char2) {
        const option2 = document.createElement('option');
        option2.value = "character2";
        option2.textContent = `Character 2: ${char2}`;
        winnerSelect.appendChild(option2);
    }
}

// Add event listeners for character select changes to update winner options
character1Select.addEventListener('change', updateWinnerOptions);
character2Select.addEventListener('change', updateWinnerOptions);

// Generate fight scene using AI
async function generateFightScene() {
    // Use the helper function to get the actual characters
    const char1 = getSelectedCharacter(character1Select, customCharacter1Input);
    const char2 = getSelectedCharacter(character2Select, customCharacter2Input);
    const desiredWinner = winnerSelect.value; // Get the selected winner option

    const includeDialogue = includeDialogueCheckbox.checked;
    const violenceLevel = parseInt(violenceLevelSlider.value); // Get numerical value
    const lengthLevel = parseInt(lengthSlider.value); // Get numerical value

    if (!char1 || !char2) {
        outputDiv.innerHTML = "<p>Please select two characters or enter custom names.</p>";
        return;
    }

    if (char1 === char2) {
        outputDiv.innerHTML = `<p>Both characters are the same! Maybe ${char1} fights their evil twin or a clone?</p>`;
        return;
    }

    // Disable button and show loading message
    generateButton.disabled = true;
    outputDiv.innerHTML = "<p>Generating epic fight scene...</p>";

    try {
        // Construct prompt based on preferences
        let prompt = `Write a fight scene between ${char1} and ${char2}.`;

        // Add violence level detail
        const violenceDescription = violenceLabels[violenceLevel - 1].toLowerCase();
        prompt += ` The violence level should be ${violenceDescription}.`;
        // Add specific instruction for the highest level
        if (violenceLevel === 6) {
             prompt += ` Do not hold back on describing the violence, injuries, and environmental destruction. Push the intensity to the absolute limit. Describe devastating and gruesome impacts.`;
        } else {
            prompt += ` Describe abilities and impacts with detail appropriate for this level.`;
        }

        // Add length detail
        const lengthDescription = lengthLabels[lengthLevel - 1].toLowerCase();
        let lengthInstruction = "";
        switch(lengthLevel) {
            case 1: lengthInstruction = "Make it short and concise."; break;
            case 2: lengthInstruction = "Make it a medium-length battle."; break;
            case 3: lengthInstruction = "Make it a long, detailed fight."; break;
            case 4: lengthInstruction = "Make it a very long, extensive fight scene spanning multiple paragraphs."; break;
            case 5: lengthInstruction = "Make it an extremely long, marathon-length battle with many twists and turns."; break;
        }
        prompt += ` ${lengthInstruction}`;


        // Add dialogue preference
        if (includeDialogue) {
            prompt += ` Include dialogue where appropriate, showing their personalities and reactions during the fight.`;
        } else {
            prompt += ` Do NOT include any dialogue. Focus solely on the action and description.`;
        }

        // Add winner preference
        if (desiredWinner === "character1") {
            prompt += ` Ensure that ${char1} wins the fight definitively.`;
        } else if (desiredWinner === "character2") {
            prompt += ` Ensure that ${char2} wins the fight definitively.`;
        } else {
            // If AI decides, just ensure there's a clear winner
            prompt += ` Conclude the scene with a clear winner stated explicitly.`;
        }

        // Add general instructions for tone and detail
        prompt += ` Focus on intense action, devastating blows, environmental destruction, and a clear winner or conclusion. Make it feel like a climactic battle.`;

        // Call AI API
        const completion = await websim.chat.completions.create({
            messages: [
                {
                    role: "system",
                    content: "You are a creative writer specializing in over-the-top, violent, and action-packed crossover fantasy/sci-fi fight scenes. Write incredibly engaging and dynamic battles between disparate characters, focusing on high stakes and visceral detail. Always end with a clear winner.",
                },
                {
                    role: "user",
                    content: prompt,
                },
            ],
        });

        const fightSceneText = completion.content;
        outputDiv.innerHTML = `<p>${fightSceneText.replace(/\n/g, '<br>')}</p>`;

    } catch (error) {
        console.error("Error generating fight scene:", error);
        outputDiv.innerHTML = "<p>Error generating fight scene. Please try again.</p>";
    } finally {
        // Re-enable button
        generateButton.disabled = false;
    }
}

// --- Initial Setup ---

// Event listener for the generate button
generateButton.addEventListener('click', generateFightScene);

// Populate dropdowns when the page loads
populateDropdowns();