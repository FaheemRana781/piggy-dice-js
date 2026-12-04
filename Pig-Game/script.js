'use strict';

// ---------------------------------------------------------------- elements
const player0El = document.querySelector('.player--0');
const player1El = document.querySelector('.player--1');
const score0El = document.getElementById('score--0');
const score1El = document.getElementById('score--1');
const current0El = document.getElementById('current--0');
const current1El = document.getElementById('current--1');

const diceEl = document.querySelector('.dice');
const btnNew = document.querySelector('.btn--new');
const btnRoll = document.querySelector('.btn--roll');
const btnHold = document.querySelector('.btn--hold');
const announcer = document.getElementById('announcer');

const WINNING_SCORE = 100;

// ------------------------------------------------------------------- state
let scores, currentScore, activePlayer, playing, lastRoll;

// ---------------------------------------------------------------- helpers
const announce = function (message) {
  // Clearing first guarantees the same message is spoken twice in a row.
  announcer.textContent = '';
  window.setTimeout(() => {
    announcer.textContent = message;
  }, 30);
};

const showDice = function (value) {
  diceEl.classList.remove('hidden');
  diceEl.src = `dice-${value}.png`;
  diceEl.setAttribute('alt', `Dice showing ${value}`);
};

const switchPlayer = function () {
  document.getElementById(`current--${activePlayer}`).textContent = 0;
  currentScore = 0;
  activePlayer = activePlayer === 0 ? 1 : 0;
  player0El.classList.toggle('player--active');
  player1El.classList.toggle('player--active');
};

const setActiveOnly = function (index) {
  player0El.classList.toggle('player--active', index === 0);
  player1El.classList.toggle('player--active', index === 1);
};

const endGame = function () {
  playing = false;
  diceEl.classList.add('hidden');
  diceEl.setAttribute('alt', '');

  const winnerEl = document.querySelector(`.player--${activePlayer}`);
  winnerEl.classList.add('player--winner');
  winnerEl.classList.remove('player--active');

  // Freeze the losing panel so it is visually inert.
  const loserEl = document.querySelector(
    `.player--${activePlayer === 0 ? 1 : 0}`
  );
  loserEl.classList.remove('player--active');
};

// -------------------------------------------------------------------- init
const init = function () {
  scores = [0, 0];
  currentScore = 0;
  activePlayer = 0;
  playing = true;
  lastRoll = 0;

  score0El.textContent = 0;
  score1El.textContent = 0;
  current0El.textContent = 0;
  current1El.textContent = 0;

  diceEl.classList.add('hidden');
  diceEl.setAttribute('alt', '');

  player0El.classList.remove('player--winner');
  player1El.classList.remove('player--winner');
  setActiveOnly(0);

  announce('New game. Player 1 starts.');
};
init();

// --------------------------------------------------------------------- rng
// Wrapped so tests can inject a deterministic sequence without monkey-patching
// the global Math object.
let random = Math.random;

// -------------------------------------------------------------------- roll
const rollDice = function () {
  if (!playing) return;

  // 1. Generate a random roll from 1 to 6 inclusive.
  const dice = Math.trunc(random() * 6) + 1;
  lastRoll = dice;

  // 2. Show the matching dice face.
  showDice(dice);

  // 3. A 1 forfeits the turn; anything else adds to the turn total.
  if (dice !== 1) {
    currentScore += dice;
    document.getElementById(`current--${activePlayer}`).textContent =
      currentScore;
    announce(
      `Rolled ${dice}. Turn total ${currentScore}. Player ${activePlayer + 1} to act.`
    );
  } else {
    const lost = currentScore;
    announce(
      `Rolled a 1. Player ${activePlayer + 1} loses ${lost} and the turn passes.`
    );
    switchPlayer();
  }
};

// -------------------------------------------------------------------- hold
const holdScore = function () {
  if (!playing) return;

  // 1. Bank the turn total into the active player's score.
  scores[activePlayer] += currentScore;
  document.getElementById(`score--${activePlayer}`).textContent =
    scores[activePlayer];

  // 2. Reaching the target ends the game; otherwise the turn passes.
  if (scores[activePlayer] >= WINNING_SCORE) {
    endGame();
    announce(
      `Player ${activePlayer + 1} wins with ${scores[activePlayer]} points.`
    );
  } else {
    const banked = currentScore;
    announce(
      `Player ${activePlayer + 1} banked ${banked}, total ${scores[activePlayer]}.`
    );
    switchPlayer();
  }
};

// ------------------------------------------------------------------ events
btnRoll.addEventListener('click', rollDice);
btnHold.addEventListener('click', holdScore);
btnNew.addEventListener('click', init);

// Keyboard: Enter rolls, Space holds, R restarts. Modifier combinations and
// auto-repeat are ignored so normal browser shortcuts still work.
document.addEventListener('keydown', function (event) {
  if (event.repeat || event.metaKey || event.ctrlKey || event.altKey) return;

  switch (event.key) {
    case 'Enter':
      event.preventDefault();
      rollDice();
      break;
    case ' ':
    case 'Spacebar':
      // A focused button already activates on Space; do not double-fire.
      if (document.activeElement instanceof HTMLButtonElement) return;
      event.preventDefault();
      holdScore();
      break;
    case 'r':
    case 'R':
      event.preventDefault();
      init();
      break;
    default:
      break;
  }
});

// A small read-only snapshot of state, used by the regression tests.
window.pigGame = {
  /** Replace the dice source, e.g. pigGame.setRandom(() => 0.99) for a 6. */
  setRandom(fn) {
    random = typeof fn === 'function' ? fn : Math.random;
  },
  get state() {
    return {
      scores: [...scores],
      currentScore,
      activePlayer,
      playing,
      lastRoll,
    };
  },
};
