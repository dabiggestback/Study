const planes = [
  {
    name: 'Piper Cub (Starter)',
    emoji: '🛩️',
    unlockAt: 0,
    description: 'A forgiving trainer to begin your aviation journey.',
  },
  {
    name: 'Cessna 172',
    emoji: '✈️',
    unlockAt: 80,
    description: 'Reliable and stable, perfect for cross-country basics.',
  },
  {
    name: 'Beechcraft Baron',
    emoji: '🛫',
    unlockAt: 180,
    description: 'Twin-engine performance with extra complexity.',
  },
  {
    name: 'Boeing 737',
    emoji: '🛬',
    unlockAt: 320,
    description: 'A commercial jet unlocked by top-tier quiz mastery.',
  },
];

const questions = [
  {
    question: 'What does the acronym "ATC" stand for?',
    answers: ['Aircraft Trim Control', 'Air Traffic Control', 'Automatic Thrust Command', 'Airfield Tower Center'],
    correctIndex: 1,
  },
  {
    question: 'Which flight control primarily controls roll?',
    answers: ['Rudder', 'Elevator', 'Ailerons', 'Flaps'],
    correctIndex: 2,
  },
  {
    question: 'What is the purpose of flaps during takeoff and landing?',
    answers: ['Increase lift and drag', 'Reduce fuel burn', 'Control yaw', 'Increase roll rate'],
    correctIndex: 0,
  },
  {
    question: 'In aviation weather reports, what does "VFR" mean?',
    answers: ['Variable Flight Range', 'Visual Flight Rules', 'Verified Forecast Region', 'Vertical Flight Route'],
    correctIndex: 1,
  },
  {
    question: 'What instrument indicates aircraft altitude?',
    answers: ['Turn coordinator', 'Airspeed indicator', 'Altimeter', 'Heading indicator'],
    correctIndex: 2,
  },
  {
    question: 'What is the standard runway numbering based on?',
    answers: ['Runway length', 'Magnetic heading', 'Airport elevation', 'Year constructed'],
    correctIndex: 1,
  },
  {
    question: 'What does a stall occur from?',
    answers: ['Low fuel pressure', 'Exceeding critical angle of attack', 'Engine overheat', 'High flap settings'],
    correctIndex: 1,
  },
  {
    question: 'What does "Mayday" indicate on the radio?',
    answers: ['Routine communication', 'Weather advisory', 'Distress/emergency', 'Taxi request'],
    correctIndex: 2,
  },
  {
    question: 'What is the primary purpose of the rudder?',
    answers: ['Control pitch', 'Control yaw', 'Control speed', 'Control altitude'],
    correctIndex: 1,
  },
  {
    question: 'Which layer of Earth’s atmosphere do most commercial aircraft cruise in?',
    answers: ['Troposphere', 'Mesosphere', 'Stratosphere', 'Thermosphere'],
    correctIndex: 2,
  },
];

const state = {
  score: 0,
  streak: 0,
  unlockedPlaneIndex: 0,
  questionIndex: 0,
  answeredCurrent: false,
};

const scoreEl = document.getElementById('score');
const streakEl = document.getElementById('streak');
const unlockedCountEl = document.getElementById('unlocked-count');
const totalPlanesEl = document.getElementById('total-planes');
const planeEmojiEl = document.getElementById('plane-emoji');
const planeNameEl = document.getElementById('plane-name');
const planeDescriptionEl = document.getElementById('plane-description');
const questionMetaEl = document.getElementById('question-meta');
const questionTextEl = document.getElementById('question-text');
const answersEl = document.getElementById('answers');
const feedbackEl = document.getElementById('feedback');
const nextBtn = document.getElementById('next-btn');
const restartBtn = document.getElementById('restart-btn');
const unlockProgressEl = document.getElementById('unlock-progress');
const progressTextEl = document.getElementById('progress-text');
const runwayPlaneEl = document.getElementById('runway-plane');
const planeListEl = document.getElementById('plane-list');

totalPlanesEl.textContent = String(planes.length);

function shuffle(array) {
  const copy = [...array];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

const quizDeck = shuffle(questions);

function getUnlockedIndex() {
  let idx = 0;
  for (let i = 0; i < planes.length; i += 1) {
    if (state.score >= planes[i].unlockAt) idx = i;
  }
  return idx;
}

function renderHangar() {
  planeListEl.innerHTML = '';
  planes.forEach((plane, idx) => {
    const li = document.createElement('li');
    const unlocked = idx <= state.unlockedPlaneIndex;
    li.className = unlocked ? 'unlocked' : '';
    li.textContent = `${plane.emoji} ${plane.name} ${unlocked ? '— unlocked' : `— locked until ${plane.unlockAt} pts`}`;
    planeListEl.appendChild(li);
  });
}

function renderPlane() {
  const activePlane = planes[state.unlockedPlaneIndex];
  planeEmojiEl.textContent = activePlane.emoji;
  planeNameEl.textContent = activePlane.name;
  planeDescriptionEl.textContent = activePlane.description;
  unlockedCountEl.textContent = String(state.unlockedPlaneIndex + 1);
  runwayPlaneEl.textContent = activePlane.emoji;
  runwayPlaneEl.style.transform = `translateX(${Math.min(state.score, 330)}px)`;

  const nextPlane = planes[state.unlockedPlaneIndex + 1];
  if (!nextPlane) {
    unlockProgressEl.value = 100;
    progressTextEl.textContent = 'All aircraft unlocked. You are fleet commander!';
    return;
  }

  const span = nextPlane.unlockAt - activePlane.unlockAt;
  const progress = state.score - activePlane.unlockAt;
  unlockProgressEl.value = Math.max(0, Math.min(100, (progress / span) * 100));
  progressTextEl.textContent = `${state.score} / ${nextPlane.unlockAt} points to unlock ${nextPlane.name}`;
}

function renderStats() {
  scoreEl.textContent = String(state.score);
  streakEl.textContent = String(state.streak);
}

function renderQuestion() {
  const q = quizDeck[state.questionIndex % quizDeck.length];
  questionMetaEl.textContent = `Question ${state.questionIndex + 1}`;
  questionTextEl.textContent = q.question;
  answersEl.innerHTML = '';
  feedbackEl.textContent = '';
  feedbackEl.className = 'feedback';
  state.answeredCurrent = false;
  nextBtn.disabled = true;

  q.answers.forEach((answer, idx) => {
    const btn = document.createElement('button');
    btn.className = 'answer-btn';
    btn.textContent = answer;
    btn.addEventListener('click', () => handleAnswer(idx));
    answersEl.appendChild(btn);
  });
}

function handleAnswer(selectedIndex) {
  if (state.answeredCurrent) return;

  const q = quizDeck[state.questionIndex % quizDeck.length];
  const buttons = Array.from(answersEl.querySelectorAll('button'));
  const isCorrect = selectedIndex === q.correctIndex;

  state.answeredCurrent = true;
  nextBtn.disabled = false;

  buttons.forEach((button, idx) => {
    button.disabled = true;
    if (idx === q.correctIndex) button.classList.add('correct');
    if (idx === selectedIndex && !isCorrect) button.classList.add('incorrect');
  });

  if (isCorrect) {
    const earned = 20 + state.streak * 2;
    state.score += earned;
    state.streak += 1;
    feedbackEl.textContent = `Correct! +${earned} points.`;
    feedbackEl.className = 'feedback good';
  } else {
    state.streak = 0;
    feedbackEl.textContent = `Incorrect. Correct answer: ${q.answers[q.correctIndex]}.`;
    feedbackEl.className = 'feedback bad';
  }

  const previousUnlock = state.unlockedPlaneIndex;
  state.unlockedPlaneIndex = getUnlockedIndex();
  if (state.unlockedPlaneIndex > previousUnlock) {
    feedbackEl.textContent += ` 🎉 New aircraft unlocked: ${planes[state.unlockedPlaneIndex].name}!`;
  }

  renderStats();
  renderPlane();
  renderHangar();
}

nextBtn.addEventListener('click', () => {
  state.questionIndex += 1;
  renderQuestion();
});

restartBtn.addEventListener('click', () => {
  state.score = 0;
  state.streak = 0;
  state.unlockedPlaneIndex = 0;
  state.questionIndex = 0;
  renderStats();
  renderPlane();
  renderHangar();
  renderQuestion();
});

renderStats();
renderPlane();
renderHangar();
renderQuestion();
