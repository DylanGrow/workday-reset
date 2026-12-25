"use strict";

const verses = [
  { text: "Be still, and know that I am God.", reference: "Psalm 46:10" },
  { text: "I can do all things through Christ who strengthens me.", reference: "Philippians 4:13" },
  { text: "A gentle answer turns away wrath.", reference: "Proverbs 15:1" },
  { text: "Let us not grow weary in doing good.", reference: "Galatians 6:9" },
  { text: "Commit to the Lord whatever you do, and he will establish your plans.", reference: "Proverbs 16:3" }
];

const quizzes = [
  { question: "What number comes next: 2, 6, 12, 20, ?", options: ["30", "28", "32", "26"], answer: "30" },
  { question: "Which word is the odd one out?", options: ["Calm", "Peace", "Rushed", "Serene"], answer: "Rushed" },
  { question: "What is 9 × 7?", options: ["63", "67", "56", "72"], answer: "63" },
  { question: "Which planet is closest to the sun?", options: ["Venus", "Mercury", "Mars", "Earth"], answer: "Mercury" },
  { question: "Complete the pair: fast is to slow as loud is to ?", options: ["Quiet", "Bright", "Soft", "Weak"], answer: "Quiet" }
];

const musicCues = [
  { title: "Bright acoustic", detail: "Tap play for a quick three-note lift." },
  { title: "Deep-focus pulse", detail: "A gentle pulse for one focused minute." },
  { title: "Calm keys", detail: "Soft tones to lower the noise." }
];

const nextSteps = [
  "For the next minute, work on only the smallest visible part of your task.",
  "Write down the one outcome you need next, then begin.",
  "Set a 10-minute timer and ignore every new request until it ends.",
  "Stand, breathe slowly, and restart with one clear action."
];

let quizIndex = 0;
let secondsLeft = 60;
let timerId = null;

function randomItem(items) {
  return items[Math.floor(Math.random() * items.length)];
}

function setText(id, value) {
  document.getElementById(id).textContent = value;
}

function renderReset() {
  const verse = randomItem(verses);
  const firstQuiz = randomItem(quizzes);
  const music = randomItem(musicCues);

  setText("verse-text", `“${verse.text}”`);
  setText("verse-reference", verse.reference);
  setText("music-title", music.title);
  setText("music-detail", music.detail);
  setText("next-step", randomItem(nextSteps));

  quizIndex = quizzes.indexOf(firstQuiz);
  secondsLeft = 60;
  setText("timer", "01:00");
  setText("timer-button", "Start breath");
  if (timerId) window.clearInterval(timerId);
  timerId = null;
  renderQuiz();
}

function renderQuiz() {
  const quiz = quizzes[quizIndex];
  setText("quiz-question", quiz.question);
  setText("quiz-count", `${(quizIndex % 3) + 1} / 3`);
  setText("quiz-feedback", "");

  const container = document.getElementById("quiz-options");
  container.replaceChildren();
  quiz.options.forEach((option) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "option";
    button.textContent = option;
    button.addEventListener("click", () => checkAnswer(button, option, quiz.answer));
    container.append(button);
  });
}

function checkAnswer(button, selected, answer) {
  const options = document.querySelectorAll(".option");
  options.forEach((option) => {
    option.disabled = true;
    if (option.textContent === answer) option.classList.add("correct");
  });

  if (selected === answer) {
    button.classList.add("correct");
    setText("quiz-feedback", "Nice — keep that momentum.");
  } else {
    button.classList.add("incorrect");
    setText("quiz-feedback", `The answer is ${answer}.`);
  }

  window.setTimeout(() => {
    quizIndex = (quizIndex + 1) % quizzes.length;
    renderQuiz();
  }, 1800);
}

function startTimer() {
  if (timerId) {
    window.clearInterval(timerId);
    timerId = null;
    setText("timer-button", "Start breath");
    return;
  }

  if (secondsLeft <= 0) {
    secondsLeft = 60;
  }

  setText("timer-button", "Pause");
  timerId = window.setInterval(() => {
    secondsLeft -= 1;
    const minutes = Math.floor(secondsLeft / 60);
    const seconds = secondsLeft % 60;
    setText("timer", `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`);

    if (secondsLeft <= 0) {
      window.clearInterval(timerId);
      timerId = null;
      setText("timer-button", "Again");
      setText("quiz-feedback", "Reset complete. Choose one small next action.");
    }
  }, 1000);
}

function playTone() {
  const AudioContext = window.AudioContext || window.webkitAudioContext;
  if (!AudioContext) {
    setText("music-detail", "Use any favorite song for the same three-minute lift.");
    return;
  }

  const context = new AudioContext();
  const notes = [261.63, 329.63, 392, 523.25];
  notes.forEach((frequency, index) => {
    const oscillator = context.createOscillator();
    const gain = context.createGain();
    const start = context.currentTime + index * 0.16;
    oscillator.type = "sine";
    oscillator.frequency.value = frequency;
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.exponentialRampToValueAtTime(0.12, start + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.28);
    oscillator.connect(gain);
    gain.connect(context.destination);
    oscillator.start(start);
    oscillator.stop(start + 0.3);
  });
  window.setTimeout(() => context.close(), 900);
}

document.getElementById("timer-button").addEventListener("click", startTimer);
document.getElementById("tone-button").addEventListener("click", playTone);
document.getElementById("new-reset").addEventListener("click", renderReset);
document.getElementById("theme-button").addEventListener("click", () => {
  const root = document.documentElement;
  const next = root.dataset.theme === "calm" ? "" : "calm";
  if (next) root.dataset.theme = next;
  else delete root.dataset.theme;
});

renderReset();

if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("./sw.js").catch(() => {});
  });
}
