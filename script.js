const root = document.documentElement;
const body = document.body;
const greeting = document.querySelector("#greeting");
const guestName = document.querySelector("#guestName");
const scoreEl = document.querySelector("#score");
const candleCountEl = document.querySelector("#candleCount");
const partyModeEl = document.querySelector("#partyMode");
const balloonField = document.querySelector("#balloonField");
const confettiLayer = document.querySelector("#confettiLayer");
const meterFill = document.querySelector("#meterFill");
const meterLabel = document.querySelector("#meterLabel");
const wishText = document.querySelector("#wishText");
const musicButton = document.querySelector("#musicButton");
const candles = [...document.querySelectorAll(".candle")];
const swatches = [...document.querySelectorAll(".swatch")];

const themes = {
  coral: ["#ff5f57", "#df3f37"],
  mint: ["#00b894", "#00856d"],
  sun: ["#f5b700", "#c58f00"],
  sky: ["#3b82f6", "#1d4ed8"]
};

const wishes = [
  "Semoga harimu manis, ramai, dan penuh cerita baru.",
  "Semoga tahun ini datang dengan kejutan yang bikin senyum lama.",
  "Semoga langkahmu ringan dan mimpimu makin berani.",
  "Semoga semua hal baik menemukan jalan pulang ke kamu.",
  "Semoga hari ini terasa seperti lagu favorit yang diputar ulang.",
  "Semoga tawa kecil hari ini jadi kenangan besar nanti."
];

const balloonColors = ["#ff5f57", "#00a896", "#f5b700", "#3b82f6", "#ff7ab6", "#7c3aed"];
const confettiColors = ["#ff5f57", "#00a896", "#f5b700", "#3b82f6", "#ff7ab6", "#17202a"];
let score = 0;
let balloonTimer = null;
let partyLevel = 18;
let audioContext = null;
let musicInterval = null;

function setGreeting() {
  const name = guestName.value.trim();
  greeting.textContent = name
    ? `Selamat ulang tahun, ${name}.`
    : "Selamat ulang tahun, bintang pesta.";
}

function updateMeter(points = 0) {
  partyLevel = Math.min(100, partyLevel + points);
  meterFill.style.width = `${partyLevel}%`;

  if (partyLevel >= 86) {
    meterLabel.textContent = "Wild";
    partyModeEl.textContent = "Wild";
    body.classList.add("party-active");
    return;
  }

  if (partyLevel >= 54) {
    meterLabel.textContent = "Glow";
    partyModeEl.textContent = "Glow";
    body.classList.remove("party-active");
    return;
  }

  meterLabel.textContent = "Ready";
  partyModeEl.textContent = "Calm";
  body.classList.remove("party-active");
}

function randomBetween(min, max) {
  return Math.random() * (max - min) + min;
}

function createBalloon() {
  const balloon = document.createElement("button");
  balloon.type = "button";
  balloon.className = "balloon";
  balloon.title = "Pop";
  balloon.style.left = `${randomBetween(4, 90)}%`;
  balloon.style.bottom = "-90px";
  balloon.style.setProperty("--balloon-color", balloonColors[Math.floor(Math.random() * balloonColors.length)]);
  balloon.style.setProperty("--duration", `${randomBetween(7, 12)}s`);
  balloon.style.transform = `scale(${randomBetween(0.82, 1.2)})`;

  balloon.addEventListener("click", () => popBalloon(balloon), { once: true });
  balloon.addEventListener("animationend", () => balloon.remove());
  balloonField.appendChild(balloon);
}

function popBalloon(balloon) {
  score += 1;
  scoreEl.textContent = score;
  balloon.classList.add("pop");
  burstAt(balloon);
  updateMeter(5);
  playPop();
  setTimeout(() => balloon.remove(), 230);

  if (score > 0 && score % 8 === 0) {
    launchConfetti(42);
  }
}

function burstAt(balloon) {
  const rect = balloon.getBoundingClientRect();
  for (let i = 0; i < 8; i += 1) {
    const piece = document.createElement("span");
    piece.className = "confetti";
    piece.style.left = `${rect.left + rect.width / 2}px`;
    piece.style.top = `${rect.top + rect.height / 2}px`;
    piece.style.setProperty("--confetti-color", confettiColors[i % confettiColors.length]);
    piece.style.setProperty("--fall-duration", `${randomBetween(0.5, 0.9)}s`);
    piece.style.setProperty("--drift", `${randomBetween(-90, 90)}px`);
    confettiLayer.appendChild(piece);
    setTimeout(() => piece.remove(), 950);
  }
}

function launchConfetti(amount = 90) {
  for (let i = 0; i < amount; i += 1) {
    const piece = document.createElement("span");
    piece.className = "confetti";
    piece.style.left = `${Math.random() * 100}%`;
    piece.style.setProperty("--confetti-color", confettiColors[Math.floor(Math.random() * confettiColors.length)]);
    piece.style.setProperty("--fall-duration", `${randomBetween(2.2, 4.6)}s`);
    piece.style.setProperty("--drift", `${randomBetween(-160, 160)}px`);
    piece.style.transform = `rotate(${randomBetween(0, 180)}deg)`;
    confettiLayer.appendChild(piece);
    setTimeout(() => piece.remove(), 4800);
  }
  updateMeter(9);
  playSparkle();
}

function updateCandles() {
  const lit = candles.filter((candle) => !candle.classList.contains("out")).length;
  candleCountEl.textContent = lit;

  if (lit === 0) {
    wishText.textContent = "Semua lilin padam. Saatnya harapan besar naik panggung.";
    launchConfetti(130);
  }
}

function relightCandles() {
  candles.forEach((candle) => candle.classList.remove("out"));
  updateCandles();
}

function setTheme(themeName) {
  const [accent, dark] = themes[themeName] || themes.coral;
  root.style.setProperty("--accent", accent);
  root.style.setProperty("--accent-dark", dark);
  swatches.forEach((swatch) => swatch.classList.toggle("active", swatch.dataset.theme === themeName));
}

function chooseWish() {
  const current = wishText.textContent;
  let next = current;
  while (next === current) {
    next = wishes[Math.floor(Math.random() * wishes.length)];
  }
  wishText.textContent = next;
  updateMeter(3);
}

function surprise() {
  launchConfetti(180);
  chooseWish();
  for (let i = 0; i < 10; i += 1) {
    setTimeout(createBalloon, i * 120);
  }
  updateMeter(18);
}

function getAudioContext() {
  if (!audioContext) {
    audioContext = new (window.AudioContext || window.webkitAudioContext)();
  }
  return audioContext;
}

function tone(frequency, duration, type = "sine", gain = 0.045) {
  const context = getAudioContext();
  const oscillator = context.createOscillator();
  const volume = context.createGain();
  oscillator.frequency.value = frequency;
  oscillator.type = type;
  volume.gain.value = gain;
  oscillator.connect(volume);
  volume.connect(context.destination);
  oscillator.start();
  volume.gain.exponentialRampToValueAtTime(0.001, context.currentTime + duration);
  oscillator.stop(context.currentTime + duration);
}

function playPop() {
  if (!audioContext) return;
  tone(randomBetween(260, 420), 0.08, "triangle", 0.035);
}

function playSparkle() {
  if (!audioContext) return;
  [523, 659, 784].forEach((note, index) => {
    setTimeout(() => tone(note, 0.11, "sine", 0.032), index * 70);
  });
}

function toggleMusic() {
  const isPlaying = Boolean(musicInterval);
  const context = getAudioContext();
  if (context.state === "suspended") {
    context.resume();
  }

  if (isPlaying) {
    clearInterval(musicInterval);
    musicInterval = null;
    musicButton.setAttribute("aria-pressed", "false");
    return;
  }

  const melody = [392, 392, 440, 392, 523, 494, 392, 392, 440, 392, 587, 523];
  let step = 0;
  musicButton.setAttribute("aria-pressed", "true");
  musicInterval = setInterval(() => {
    tone(melody[step % melody.length], 0.18, "triangle", 0.025);
    step += 1;
  }, 260);
}

function resetParty() {
  score = 0;
  partyLevel = 18;
  scoreEl.textContent = "0";
  wishText.textContent = wishes[0];
  relightCandles();
  updateMeter(0);
  balloonField.innerHTML = "";
  confettiLayer.innerHTML = "";
}

function startBalloons() {
  clearInterval(balloonTimer);
  balloonTimer = setInterval(createBalloon, 1150);
  for (let i = 0; i < 6; i += 1) {
    setTimeout(createBalloon, i * 260);
  }
}

guestName.addEventListener("input", setGreeting);
document.querySelector("#confettiButton").addEventListener("click", () => launchConfetti());
document.querySelector("#wishButton").addEventListener("click", chooseWish);
document.querySelector("#surpriseButton").addEventListener("click", surprise);
document.querySelector("#resetButton").addEventListener("click", resetParty);
musicButton.addEventListener("click", toggleMusic);

candles.forEach((candle) => {
  candle.addEventListener("click", () => {
    candle.classList.toggle("out");
    updateCandles();
    playSparkle();
  });
});

swatches.forEach((swatch) => {
  swatch.addEventListener("click", () => setTheme(swatch.dataset.theme));
});

window.addEventListener("beforeunload", () => {
  clearInterval(balloonTimer);
  clearInterval(musicInterval);
});

updateMeter(0);
startBalloons();
