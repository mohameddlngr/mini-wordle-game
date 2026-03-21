import { ALL_WORDS, wordList } from "./words.js";
// Game Name: Wordle
let gameName = "Wordle";
document.title = gameName;
document.querySelector("h1").innerHTML = gameName;
document.querySelector("footer").innerHTML = `${gameName} - Created by ME!`;

// Setting the Game
let numberOfTries = 5;
let numberOfLetters = 5;
let currentTry = 1;
let numberOfHints = 2;
let messageArea = document.querySelector(".message");

//  DOM containers
const inputsContainer = document.querySelector(".inputs");
const lettersContainer = document.querySelector(".letters");
const submitButton = document.querySelector(".submit-button");
const hintButton = document.querySelector(".hint");

// letters container
for (let i = 0; i < 26; i++) {
  const letterDiv = document.createElement("div");
  letterDiv.classList.add("letter");
  letterDiv.innerHTML = String.fromCharCode(65 + i);
  lettersContainer.appendChild(letterDiv);
}

// letter tiles
const letterDivs = document.querySelectorAll(".letter");

// Word List
const possibleWords = wordList;
const WORDS = ALL_WORDS;
const wordToGuess =
  possibleWords[Math.floor(Math.random() * possibleWords.length)];
console.log(wordToGuess);

// Manage Hints
document.querySelector(".hint span").innerHTML = `${numberOfHints} `;
hintButton.addEventListener("click", hint);

// Disable All Tries
function disableAllTries() {
  let allTries = document.querySelectorAll(".inputs > div");
  allTries.forEach((tryDiv) => {
    tryDiv.classList.add("disabled-inputs");
  });
}
// Disable All Inputs
function disableAllInputs() {
  const allInputs = document.querySelectorAll("input");
  allInputs.forEach((input) => (input.disabled = true));
}

// Update the letters container
function updateLettersContainer(guess) {
  for (let i = 0; i < numberOfLetters; i++) {
    const letter = guess[i];
    if (!letter) continue;

    const letterDiv = Array.from(letterDivs).find(
      (div) => div.textContent.toLowerCase() === letter,
    );

    if (!letterDiv) continue;

    if (guess[i].toLowerCase() === wordToGuess[i]) {
      letterDiv.classList.remove("no-in-word");
      letterDiv.classList.add("yes-in-place");
    } else if (
      wordToGuess.includes(guess[i]) &&
      !letterDiv.classList.contains("yes-in-place")
    ) {
      letterDiv.classList.add("no-in-word");
    }
  }
}

function generateInputs() {
  for (let i = 1; i <= numberOfTries; i++) {
    const tryDiv = document.createElement("div");
    tryDiv.classList.add(`try-${i}`);
    tryDiv.innerHTML = `<span>Try ${i}</span>`;
    if (i != currentTry) tryDiv.classList.add("disabled-inputs");
    for (let j = 1; j <= numberOfLetters; j++) {
      const input = document.createElement("input");
      input.type = "text";
      input.autocomplete = "off";
      input.id = `guess-${i}-letter-${j}`;
      input.setAttribute("maxlength", "1");
      tryDiv.appendChild(input);
    }
    inputsContainer.appendChild(tryDiv);
  }
  // Focus on the first input of the first try
  inputsContainer.children[0].children[1].focus();

  // Disable all inputs except the first try
  const inputInDisabled = document.querySelectorAll(".disabled-inputs input");

  inputInDisabled.forEach((input) => (input.disabled = true));

  // Navigate to the next try when the user fills all inputs in the current try
  const inputs = document.querySelectorAll("input");
  inputs.forEach((input, index) => {
    input.addEventListener("input", function () {
      // Convert input to lowercase
      this.value = this.value.toUpperCase();
      const nextInput = inputs[index + 1];
      if (this.value && nextInput) nextInput.focus();
    });

    input.addEventListener("keydown", function (event) {
      if (event.key === "Enter") {
        const currentTryInputs = document.querySelectorAll(
          `.try-${currentTry} input`,
        );
        const allFilled = Array.from(currentTryInputs).every(
          (input) => input.value,
        );
        if (allFilled) {
          checkWord();
        }
      }

      if (event.key === "Backspace") {
        const previousInput = inputs[index - 1];
        if (this.value) this.value = "";
        else if (previousInput) previousInput.focus();
      }
      if (event.key === "ArrowLeft") {
        const previousInput = inputs[index - 1];
        if (previousInput) previousInput.focus();
      }
      if (event.key === "ArrowRight") {
        const nextInput = inputs[index + 1];
        if (nextInput) nextInput.focus();
      }
    });
  });
}
// console.log(wordToGuess);

submitButton.addEventListener("click", checkWord);

function checkWord() {
  // Check if all inputs in the current try are filled
  const currentTryInputs = document.querySelectorAll(
    `.try-${currentTry} input`,
  );
  // console.log(currentTryInputs);

  const allFilled = Array.from(currentTryInputs).every((input) => input.value);
  if (!allFilled) {
    messageArea.innerHTML = "Please fill all the inputs before submitting.";
    return;
  }
  // check if the word is elligable to guess
  let typedWord = "";
  Array.from(currentTryInputs).forEach((input) => {
    typedWord += input.value.toLowerCase();
  });
  if (!WORDS.includes(typedWord)) {
    messageArea.innerHTML = "Not in word list";
    return;
  }

  // Create frequency map of the word to guess
  const wordFreq = {};
  for (let char of wordToGuess) {
    wordFreq[char] = (wordFreq[char] || 0) + 1;
  }
  //   console.log(wordFreq);

  // First pass: mark correct positions (green)
  const guess = [];
  for (let i = 1; i <= numberOfLetters; i++) {
    const input = document.querySelector(`#guess-${currentTry}-letter-${i}`);
    const letter = input.value.toLowerCase();
    guess.push(letter);
    if (letter === wordToGuess[i - 1]) {
      input.classList.add("yes-in-place");
      wordFreq[letter]--;
    }
  }

  // Second pass: mark letters in word but wrong position (yellow) or not in word (gray)
  let successGuess = true;
  for (let i = 0; i < numberOfLetters; i++) {
    const input = document.querySelector(
      `#guess-${currentTry}-letter-${i + 1}`,
    );
    const letter = guess[i];
    if (letter === wordToGuess[i]) {
      // Already marked green
      continue;
    } else if (wordFreq[letter] > 0) {
      input.classList.add("no-in-word");
      wordFreq[letter]--;
      successGuess = false;
    } else {
      input.classList.add("wrong");
      successGuess = false;
    }
  }

  if (successGuess) {
    messageArea.innerHTML = "Congratulations! You've guessed the word!";
    // Add disabled class to all tries
    disableAllTries();
    // Disable all inputs
    disableAllInputs();
    // Disable submit button
    submitButton.disabled = true;
    // Update letters container
    updateLettersContainer(guess);
    return;
  } else {
    if (currentTry < numberOfTries) {
      messageArea.innerHTML = "";

      // Add disabled class to current try
      const currentTryDiv = document.querySelector(`.try-${currentTry}`);
      currentTryDiv.classList.add("disabled-inputs");
      // Disable current try inputs
      const currentTryInputs = document.querySelectorAll(
        `.try-${currentTry} input`,
      );
      currentTryInputs.forEach((input) => (input.disabled = true));
      // Remove disabled class from next try
      const nextTryDiv = document.querySelector(`.try-${currentTry + 1}`);
      nextTryDiv.classList.remove("disabled-inputs");
      // Enable next try inputs
      const nextTryInputs = document.querySelectorAll(
        `.try-${currentTry + 1} input`,
      );
      nextTryInputs.forEach((input) => (input.disabled = false));
      // Focus on the first input of the next try
      nextTryInputs[0].focus();
      currentTry++;

      // update letters container
      updateLettersContainer(guess);
    } else {
      disableAllTries();
      disableAllInputs();
      // Disable submit button
      submitButton.disabled = true;
      updateLettersContainer(guess);
      messageArea.innerHTML = `Game Over! The word was: <span>${wordToGuess.toUpperCase()}</span>`;
    }
  }
}

function hint() {
  if (numberOfHints === 0) {
    hintButton.disabled = true;
    return;
  }

  let enabledInputs = Array.from(
    document.querySelectorAll("input:not(:disabled)"),
  );

  let emptyEnabledInputs = enabledInputs.filter(
    (input) => !input.disabled && input.value === "",
  );

  if (emptyEnabledInputs.length > 0) {
    numberOfHints--;
    document.querySelector(".hint span").innerHTML = `${numberOfHints} `;
    hintButton.disabled = numberOfHints === 0;

    const allCurrentTryInputs = Array.from(
      document.querySelectorAll(`.try-${currentTry} input`),
    );

    const randomIndex = Math.floor(Math.random() * emptyEnabledInputs.length);

    const randomInput = emptyEnabledInputs[randomIndex];
    const inputToFill = allCurrentTryInputs.indexOf(randomInput);

    // console.log(enabledInputs);
    // console.log(emptyEnabledInputs);
    // console.log(randomIndex);
    // console.log(randomInput);
    // console.log(inputToFill);

    randomInput.value = wordToGuess[inputToFill].toUpperCase();
    randomInput.classList.add("yes-in-place");
    randomInput.disabled = true;

    // Build guess array from current try inputs and update the letters container
    const currentGuess = Array.from(
      document.querySelectorAll(`.try-${currentTry} input`),
    ).map((input) => input.value.toLowerCase());
    updateLettersContainer(currentGuess);
  }
}

window.onload = function () {
  generateInputs();
};
