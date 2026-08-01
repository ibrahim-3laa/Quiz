export default class Quiz {
  constructor(category, difficulty, numberOfQuestions, playerName) {
    this.category = category;
    this.difficulty = difficulty;
    this.numberOfQuestions = numberOfQuestions;
    this.playerName = playerName || "Player";
    this.score = 0;
    this.questions = [];
    this.currentQuestionIndex = 0;
    this.sounds = {
      end: new Audio("../sounds/quiz_completed.wav"),
    };
  }

  async getQuestions() {
    const url = this.buildApiUrl();
    const response = await fetch(url);
    if (!response.ok) {
      throw new Error("Failed to fetch questions");
    }
    const data = await response.json();
    if (data.response_code === 0) {
      this.questions = data.results;
    }
    return this.questions;
  }

  buildApiUrl() {
    const baseUrl = "https://opentdb.com/api.php";
    const params = new URLSearchParams({
      amount: this.numberOfQuestions,
      difficulty: this.difficulty,
    });
    if (this.category) {
      params.append("category", this.category);
    }
    return `${baseUrl}?${params.toString()}`;
  }

  incrementScore() {
    this.score++;
  }

  getCurrentQuestion() {
    return this.questions[this.currentQuestionIndex] || null;
  }

  nextQuestion() {
    this.currentQuestionIndex++;
    if (this.currentQuestionIndex < this.questions.length) {
      return true;
    }
    if (this.currentQuestionIndex >= this.questions.length) {
      return false;
    }
  }

  isComplete() {
    return this.currentQuestionIndex >= this.questions.length;
  }

  getScorePercentage() {
    return Math.round((this.score / this.numberOfQuestions) * 100);
  }

  saveHighScore() {
    const highScores = this.getHighScores();
    const newScore = {
      name: this.playerName,
      score: this.score,
      total: this.numberOfQuestions,
      percentage: this.getScorePercentage(),
      difficulty: this.difficulty,
      date: new Date(),
    };
    highScores.push(newScore);
    highScores.sort((a, b) => b.percentage - a.percentage);
    highScores.splice(10);
    localStorage.setItem("quizHighScores", JSON.stringify(highScores));
  }

  getHighScores() {
    localStorage.getItem("quizHighScores");
    try {
      const highScores = JSON.parse(localStorage.getItem("quizHighScores"));
      return highScores || [];
    } catch (error) {
      console.error("Error parsing high scores from localStorage:", error);
      return [];
    }
  }

  isHighScore() {
    const highScores = this.getHighScores();
    return (
      highScores.length < 10 ||
      this.getScorePercentage() > highScores[highScores.length - 1].percentage
    );
  }

  endQuiz() {
    const percentage = this.getScorePercentage();
    const isHighScore = this.isHighScore();
    const endSound = new Audio("./sounds/quiz_completed.wav");
    endSound.play().catch((err) => console.log("Sound play failed:", err));

    if (isHighScore) {
      this.saveHighScore();
    }
    const highScores = this.getHighScores();

    return `
    <div class="game-card results-card">
      <h2 class="results-title">Quiz Complete!</h2>
      <p class="results-score-display">${this.score}/${this.numberOfQuestions}</p>
      <p class="results-percentage">${percentage}% Accuracy</p>
      
      <div class="new-record-badge">
        <i class="fa-solid fa-star"></i> New High Score!
      </div>
      
      <div class="leaderboard">
        <h4 class="leaderboard-title">
          <i class="fa-solid fa-trophy"></i> Leaderboard
        </h4>
        <ul class="leaderboard-list">
          <li class="leaderboard-item gold">
            <span class="leaderboard-rank">1</span>
            <span class="leaderboard-name">${highScores[0] ? highScores[0].name : "N/A"}</span>
            <span class="leaderboard-score">${highScores[0] ? highScores[0].percentage + "%" : "N/A"}</span>
          </li>
          <li class="leaderboard-item silver">
            <span class="leaderboard-rank">2</span>
            <span class="leaderboard-name">${highScores[1] ? highScores[1].name : "N/A"}</span>
            <span class="leaderboard-score">${highScores[1] ? highScores[1].percentage + "%" : "N/A"}</span>
          </li>
          <li class="leaderboard-item bronze">
            <span class="leaderboard-rank">3</span>
            <span class="leaderboard-name">${highScores[2] ? highScores[2].name : "N/A"}</span>
            <span class="leaderboard-score">${highScores[2] ? highScores[2].percentage + "%" : "N/A"}</span>
          </li>

        </ul>
      </div>
      
      <div class="action-buttons">
        <button class="btn-restart">
          <i class="fa-solid fa-rotate-right"></i> Play Again
        </button>
      </div>
    </div>
    `;
  }
}
