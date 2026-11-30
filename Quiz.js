// ============================================================
//  QUIZ DATA: edit this part
//  Each question has:
//    answers: every spelling you'll accept (capitals don't matter)
//    images:  4 image paths, from hardest (level 1) to easiest (level 4)
// ============================================================
const QUESTIONS = [
  {
    answers: ["apple"],
    images: [
      "/images/q1/level1.jpg",
      "/images/q1/level2.jpg",
      "/images/q1/level3.jpg",
      "/images/q1/level4.jpg"
    ]
  },
  {
    answers: ["chair", "stool"],
    images: [
      "/images/q2/level1.jpg",
      "/images/q2/level2.jpg",
      "/images/q2/level3.jpg",
      "/images/q2/level4.jpg"
    ]
  },
  {
    answers: ["bicycle", "bike"],
    images: [
      "/images/q3/level1.jpg",
      "/images/q3/level2.jpg",
      "/images/q3/level3.jpg",
      "/images/q3/level4.jpg"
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
    setFeedback("Type a guess first.", null);
    return;
  }

  if (isCorrect(input.value, q)) {
    score++;
    el("quiz-score").textContent = score;
    locked = true;
    setInputsEnabled(false);
    setFeedback("Correct! It's " + q.answers[0] + ".", "correct");
    setTimeout(goToNextQuestion, 1500);
  } else {
    setFeedback("Not quite. Try again, or press \"I don't know\" to see a clearer image.", "wrong");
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
