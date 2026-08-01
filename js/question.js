import Quiz from "./quiz.js";

export default class Question {


  constructor(quiz, container, onQuizEnd) {
    this.quiz = quiz;
    this.container = container;
    this.onQuizEnd = onQuizEnd;
    this.questionData = quiz.getCurrentQuestion();
    this.index = quiz.currentQuestionIndex;
    this.question = this.decodeHtml(this.questionData.question);
    this.correctAnswer = this.decodeHtml(this.questionData.correct_answer);
    this.category = this.decodeHtml(this.questionData.category);
    this.wrongAnswers = this.questionData.incorrect_answers.map((answer) =>
      this.decodeHtml(answer),
    );
    this.allAnswers = this.shuffleAnswers();
    this.answered = false;
    this.timerInterval = null;
    this.timeRemaining = 15;
    this.sounds = {
      correct: new Audio(
        "./sounds/mixkit-correct-positive-notification-957.wav",
      ),
      wrong: new Audio("./sounds/mixkit-game-show-wrong-answer-buzz-950.wav"),
      warning: new Audio("./sounds/fast-clock-ticking_join.mp3"),
    };
  }

  decodeHtml(html) {
    const doc = new DOMParser().parseFromString(html, "text/html");
    return doc.documentElement.textContent;
  }

  shuffleAnswers() {
    const answers = [...this.wrongAnswers, this.correctAnswer];
    for (let i = answers.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [answers[i], answers[j]] = [answers[j], answers[i]];
    }
    return answers;
  }

  getProgress() {
    return Math.round(((this.index + 1) / this.quiz.numberOfQuestions) * 100);
  }

  displayQuestion() {
    const answersHtml = this.allAnswers
      .map(
        (answer, index) => `
      <button class="btn-answer answer-btn" data-answer="${answer}">
        ${index + 1}. ${answer}
      </button>
    `,
      )
      .join("");
    this.container.innerHTML = `
<div class="game-card question-card">
      
      <div class="xp-bar-container">
        <div class="xp-bar-header">
          <span class="xp-label"><i class="fa-solid fa-bolt"></i> Progress</span>
          <span class="xp-value">Question ${this.index + 1}</span>
        </div>
        <div class="xp-bar">
          <div class="xp-bar-fill" style="width: ${this.getProgress()}%"></div>
        </div>
      </div>

      <div class="stats-row">
        <div class="stat-badge category">
          <i class="fa-solid fa-bookmark"></i>
          <span>${this.category}</span>
        </div>
        <div class="stat-badge difficulty ${this.quiz.difficulty}">
          <i class="fa-solid fa-face-smile"></i>
          <span>${this.quiz.difficulty}</span>
        </div>
        <div class="stat-badge timer">
          <i class="fa-solid fa-stopwatch"></i>
          <span class="timer-value">${this.timeRemaining}</span>s
        </div>
        <div class="stat-badge counter">
          <i class="fa-solid fa-gamepad"></i>
          <span>${this.index + 1}/${this.quiz.numberOfQuestions}</span>
        </div>
      </div>

      <h2 class="question-text">${this.question}</h2>

      <div class="answers-grid">
        <button class="answer-btn" data-answer="${this.allAnswers[0]}">
          <span class="answer-key">1</span>
          <span class="answer-text">${this.allAnswers[0]}</span>
        </button>
        <button class="answer-btn" data-answer="${this.allAnswers[1]}">
          <span class="answer-key">2</span>
          <span class="answer-text">${this.allAnswers[1]}</span>
        </button>
        <button class="answer-btn ${this.allAnswers[2] === undefined ? "hidden" : ""}" data-answer="${this.allAnswers[2]}">
          <span class="answer-key">3</span>
          <span class="answer-text">${this.allAnswers[2]}</span>
        </button>
        <button class="answer-btn ${this.allAnswers[3] === undefined ? "hidden" : ""}" data-answer="${this.allAnswers[3]}">
          <span class="answer-key">4</span>
          <span class="answer-text">${this.allAnswers[3]}</span>
        </button>
      </div>

      <p class="keyboard-hint">
        <i class="fa-regular fa-keyboard"></i> Press 1-4 to select
      </p>

      <div class="score-panel">
        <div class="score-item">
          <div class="score-item-label">Score</div>
          <div class="score-item-value">${this.quiz.score}</div>
        </div>
      </div>
    </div>
    `;
    this.addEventListeners();
    this.startTimer();
  }

  addEventListeners() {
    const answerButtons = this.container.querySelectorAll(".answer-btn");
    answerButtons.forEach((button) => {
      button.addEventListener("click", () => this.checkAnswer(button));
    });

    this.handleKeyPress = (event) => {
      const key = event.key;
      if (["1", "2", "3", "4"].includes(key)) {
        const answerButtons = this.container.querySelectorAll(".answer-btn");
        const answerButton = answerButtons[parseInt(key) - 1];
        if (answerButton) {
          this.checkAnswer(answerButton);
        }
      }
    };
    document.addEventListener("keydown", this.handleKeyPress);
  }

  removeEventListeners() {
    document.removeEventListener("keydown", this.handleKeyPress);
  }

  startTimer() {
    const timerDisplay = this.container.querySelector(".timer-value");
    const timerDiv = this.container.querySelector(".timer");
    this.timerInterval = setInterval(() => {
      this.timeRemaining--;
      timerDisplay.textContent = this.timeRemaining;
      if (this.timeRemaining === 5) {
        this.sounds.warning.play();
        timerDiv.classList.add("warning");
      }
      if (this.timeRemaining <= 0) {
        this.sounds.wrong.play();
        this.sounds.warning.pause();
        this.stopTimer();
        this.handleTimeUp();
      }
    }, 1000);
  }

  stopTimer() {
    clearInterval(this.timerInterval);
  }

  handleTimeUp() {
    this.answered = true;
    this.removeEventListeners();
    this.highlightCorrectAnswer();
    const message = document.createElement("div");
    message.classList.add("time-up-message");
    const icon = document.createElement("i");
    icon.classList.add("fa-solid", "fa-clock");
    icon.textContent = "TIME'S UP!";
    message.appendChild(icon);
    const questionCard = this.container.querySelector(".question-card");
    questionCard.appendChild(message);
    setTimeout(() => {
      this.animateQuestion(1500);
    }, 1500);
  }

  checkAnswer(choiceElement) {
    this.sounds.warning.pause();
    if (this.answered) return;
    this.answered = true;
    this.stopTimer();
    const selectedAnswer = choiceElement.getAttribute("data-answer");
    if (selectedAnswer.toLowerCase() === this.correctAnswer.toLowerCase()) {
      choiceElement.classList.add("correct");
      this.quiz.incrementScore();
      this.sounds.correct.play();
    } else {
      choiceElement.classList.add("wrong");
      this.highlightCorrectAnswer();
      this.sounds.wrong.play();
    }
    const answerButtons = this.container.querySelectorAll(".answer-btn");
    answerButtons.forEach((button) => {
      button.classList.add("disabled");
    });
    this.animateQuestion(100);
  }

  highlightCorrectAnswer() {
    const answerButtons = this.container.querySelectorAll(".answer-btn");
    answerButtons.forEach((button) => {
      if (button.getAttribute("data-answer") === this.correctAnswer) {
        button.classList.add("correct-reveal");
      }
    });
  }

  getNextQuestion() {
    const hasNext = this.quiz.nextQuestion();
    if (hasNext) {
      const nextQuestion = new Question(
        this.quiz,
        this.container,
        this.onQuizEnd,
      );
      nextQuestion.displayQuestion();
    } else {
      this.container.innerHTML = this.quiz.endQuiz();
      const playAgainBtn = this.container.querySelector(".btn-restart");
      playAgainBtn.addEventListener("click", () => {
        this.onQuizEnd();
      });
    }
  }

  animateQuestion(duration) {
    setTimeout(() => {
      const questionCard = this.container.querySelector(".question-card");
      questionCard.classList.add("exit");
      setTimeout(() => {
        this.getNextQuestion();
      }, duration);
    }, 1500);
  }
}
