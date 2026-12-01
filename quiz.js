//quiz
const QUESTIONS = [
  {
    answers: ["fork", "forks", "silverware", "utensils", "utensil"],
    images: [
      "/images/q1/fork1.png",
      "/images/q1/fork2.png",
      "/images/q1/fork3.png",
      "/images/q1/fork4.jpg"
    ]
  },
  {
    answers: ["paperclip", "paperclips"],
    images: [
      "/images/q2/paperclip1.png",
      "/images/q2/paperclip2.png",
      "/images/q2/paperclip3.png",
      "/images/q2/paperclip4.jpg"
    ]
  },
  {
    answers: ["soap","bar of soap", "soap bar"],
    images: [
      "/images/q3/soap1.png",
      "/images/q3/soap2.png",
      "/images/q3/soap3.png",
      "/images/q3/soap4.jpg"
    ]
  },
  {
    answers: ["brick"],
    images: [
      "/images/q3/brick1.png",
      "/images/q3/brick2.png",
      "/images/q3/brick3.png",
      "/images/q3/brick4.jpg"
    ]
  },
  {
    answers: ["toothbrush", "tooth brush"],
    images: [
      "/images/q3/brush1.png",
      "/images/q3/brush2.png",
      "/images/q3/brush3.png",
      "/images/q3/brush4.png"
    ]
  },
  {
    answers: ["shower", "shower head", "showerhead"],
    images: [
      "/images/q3/shower1.png",
      "/images/q3/shower2.png",
      "/images/q3/shower3.png",
      "/images/q3/shower4.png"
    ]
  },
  {
    answers: ["comb", "haircomb", "hair comb"],
    images: [
      "/images/q3/comb1.png",
      "/images/q3/comb2.png",
      "/images/q3/comb3.png",
      "/images/q3/comb4.png"
    ]
  },
  {
    answers: ["pinecone", "pine cone"],
    images: [
      "/images/cone4.png",
      "/images/cone3.png",
      "/images/cone2.png",
      "/images/cone1.png"
    ]
  }
];

const LEVELS = 4;

// ============================================================
//  QUIZ LOGIC: no need to edit below this line
// ============================================================
let questionIndex = 0;
let level = 0;          // 0-based (0 = level 1)
let score = 0;
let locked = false;     // stops input while showing feedback

const el = (id) => document.getElementById(id);
const image      = el("quiz-image");
const form       = el("quiz-form");
const input      = el("quiz-answer");
const submitBtn  = el("quiz-submit");
const idkBtn     = el("quiz-idk");
const feedback   = el("quiz-feedback");
const nextBtn    = el("quiz-next");

// Make answers forgiving: lowercase, no punctuation, no leading "a/an/the"
function normalize(text) {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s]/g, "")
    .replace(/^(a|an|the)\s+/, "")
    .replace(/\s+/g, " ");
}

function isCorrect(guess, question) {
  const g = normalize(guess);
  return g.length > 0 && question.answers.some((a) => normalize(a) === g);
}

function setFeedback(message, type) {
  feedback.textContent = message;
  feedback.className = "quiz-feedback" + (type ? " quiz-feedback-" + type : "");
}

function setInputsEnabled(enabled) {
  input.disabled = !enabled;
  submitBtn.disabled = !enabled;
  idkBtn.disabled = !enabled;
}

function render() {
  const q = QUESTIONS[questionIndex];
  image.src = q.images[level];
  el("quiz-question-num").textContent = questionIndex + 1;
  el("quiz-question-total").textContent = QUESTIONS.length;
  el("quiz-level").textContent = level + 1;
  el("quiz-score").textContent = score;
  // On the last level, the button reveals the answer
  idkBtn.textContent = level === LEVELS - 1 ? "I don't know (show answer)" : "I don't know";
}

function startQuestion() {
  level = 0;
  locked = false;
  input.value = "";
  setFeedback("", null);
  nextBtn.hidden = true;
  setInputsEnabled(true);
  render();
  input.focus();
}

function goToNextQuestion() {
  questionIndex++;
  if (questionIndex >= QUESTIONS.length) {
    showEnd();
  } else {
    startQuestion();
  }
}

function showEnd() {
  el("quiz-game").hidden = true;
  el("quiz-end").hidden = false;
  el("quiz-final-score").textContent = score;
  el("quiz-final-total").textContent = QUESTIONS.length;
}

// Submit an answer
form.addEventListener("submit", (e) => {
  e.preventDefault();
  if (locked) return;

  const q = QUESTIONS[questionIndex];
  if (input.value.trim() === "") {
    setFeedback("Type a guess first", null);
    return;
  }

  if (isCorrect(input.value, q)) {
    locked = true;
    setInputsEnabled(false);
    if (level < LEVELS - 1) {
      // Only levels 1-3 earn a point
      score++;
      el("quiz-score").textContent = score;
      setFeedback("Correct, It's " + q.answers[0] + " (+1 point)", "correct");
    } else {
      setFeedback("Correct, It's " + q.answers[0] + ", but no point on the last level", "correct");
    }
    setTimeout(goToNextQuestion, 1500);
  } else {
    setFeedback("Not right, try again or click I don't know", "wrong");
    input.select();
  }
});

// "I don't know" button
idkBtn.addEventListener("click", () => {
  if (locked) return;
  const q = QUESTIONS[questionIndex];

  if (level < LEVELS - 1) {
    level++;
    input.value = "";
    setFeedback("", null);
    render();
    input.focus();
  } else {
    // Last level: reveal the answer
    locked = true;
    setInputsEnabled(false);
    setFeedback("The answer was: " + q.answers[0] + ".", "reveal");
    nextBtn.textContent = questionIndex === QUESTIONS.length - 1 ? "See results" : "Next question";
    nextBtn.hidden = false;
    nextBtn.focus();
  }
});

nextBtn.addEventListener("click", goToNextQuestion);

el("quiz-restart").addEventListener("click", () => {
  questionIndex = 0;
  score = 0;
  el("quiz-end").hidden = true;
  el("quiz-game").hidden = false;
  startQuestion();
});

startQuestion();
