import Quiz from "./quiz.js";
import Question from "./question.js";

const quizOptionsForm = document.getElementById("quizOptions");
const playerNameInput = document.getElementById("playerName");
const categoryInput = document.getElementById("categoryMenu");
const difficultyOptions = document.getElementById("difficultyOptions");
const questionsNumber = document.getElementById("questionsNumber");
const startQuizBtn = document.getElementById("startQuiz");
const questionsContainer = document.querySelector(".questions-container");

function showLoading() {
  questionsContainer.innerHTML = `
    <div class="loading-overlay">
      <div class="loading-spinner"></div>
      <p class="loading-text">Loading Questions...</p>
    </div>
  `;
}

function hideLoading() {
  questionsContainer.innerHTML = "";
}

function showError(message) {
  questionsContainer.innerHTML = `
    <div class="game-card error-card">
      <div class="error-icon">
        <i class="fa-solid fa-triangle-exclamation"></i>
      </div>
      <h3 class="error-title">Oops! Something went wrong</h3>
      <p class="error-message">Failed to load questions. Please try again.</p>
      <button class="btn-play retry-btn">
        <i class="fa-solid fa-rotate-right"></i> Try Again
      </button>
    </div>
  `;
  // Add click listener to retry button
  const retryBtn = questionsContainer.querySelector(".retry-btn");
  retryBtn.addEventListener("click", function () {
    resetToStart();
  });
  console.error("Error loading questions:", message);
}

function validateForm() {
  const numQuestions = parseInt(questionsNumber.value);
  if (isNaN(numQuestions)) {
    return {
      isValid: false,
      error: "Please enter a valid number of questions.",
    };
  }
  if (numQuestions < 1) {
    return { isValid: false, error: "Number of questions must be at least 1." };
  }
  if (numQuestions > 50) {
    return { isValid: false, error: "Number of questions cannot exceed 50." };
  }
  return { isValid: true, error: null };
}

function showFormError() {
  let message = validateForm();

  if (message.isValid === false) {
    document.getElementById("formError").innerHTML =
      `    <div class="form-error">
      <i class="fa-solid fa-circle-exclamation"></i>${message.error}.
    </div>`;
  }

  if (message.isValid === true) {
    setTimeout(() => {
      document.getElementById("formError").innerHTML = "";
    }, 3000);
  }
}

function resetToStart() {
  questionsContainer.innerHTML = "";
  playerNameInput.value = "";
  categoryInput.value = "";
  difficultyOptions.value = "easy";
  questionsNumber.value = "";
  quizOptionsForm.classList.remove("hidden");
  currentQuiz = null;
}

function startQuiz() {
  const validation = validateForm();
  if (!validation.isValid) {
    showFormError();
    return;
  }
  let playerName = playerNameInput.value || "Player";
  let category = categoryInput.value;
  let difficulty = difficultyOptions.value;
  let numberOfQuestions = parseInt(questionsNumber.value);
  let quiz = new Quiz(category, difficulty, numberOfQuestions, playerName);
  quizOptionsForm.classList.add("hidden");
  showLoading();
  quiz
    .getQuestions()
    .then(() => {
      hideLoading();
      if (quiz.questions.length > 0) {
        const firstQuestion = new Question(
          quiz,
          questionsContainer,
          resetToStart,
        );
        firstQuestion.displayQuestion();
      }
    })
    .catch((error) => {
      hideLoading();
      showError(error.message);
    });
}

startQuizBtn.addEventListener("click", startQuiz);
questionsNumber.addEventListener("keydown", function (event) {
  if (event.key === "Enter") {
    startQuiz();
  }
});
