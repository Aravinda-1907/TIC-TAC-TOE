// ===== GAME STATE =====
const game = {
  board: Array(9).fill(null),
  currentPlayer: '⭕',
  gameMode: null,
  difficulty: 'medium',
  isActive: false,
  stats: {
    circle: 0,
    cross: 0,
    draw: 0
  },
  soundEnabled: true
};

// ===== DOM ELEMENTS =====
const screens = {
  setup: document.getElementById('setupScreen'),
  game: document.getElementById('gameScreen'),
  result: document.getElementById('resultScreen')
};

const elements = {
  soundToggle: document.getElementById('soundToggle'),
  startGame: document.getElementById('startGame'),
  resetGame: document.getElementById('resetGame'),
  backToMenu: document.getElementById('backToMenu'),
  playAgain: document.getElementById('playAgain'),
  changeMode: document.getElementById('changeMode'),
  board: document.getElementById('board'),
  gameInfo: document.getElementById('gameInfo'),
  thinking: document.getElementById('thinking'),
  difficultySection: document.getElementById('difficultySection')
};

// ===== AUDIO CONTEXT FOR SOUNDS =====
const AudioCtx = window.AudioContext || window.webkitAudioContext;
let audioContext;

function initAudio() {
  if (!audioContext) {
    audioContext = new AudioCtx();
  }
}

// ===== SOUND EFFECTS =====
function playSound(type) {
  if (!game.soundEnabled) return;
  
  initAudio();
  
  const oscillator = audioContext.createOscillator();
  const gainNode = audioContext.createGain();
  
  oscillator.connect(gainNode);
  gainNode.connect(audioContext.destination);
  
  const now = audioContext.currentTime;
  
  switch(type) {
    case 'move':
      oscillator.frequency.value = 440;
      gainNode.gain.setValueAtTime(0.3, now);
      gainNode.gain.exponentialRampToValueAtTime(0.01, now + 0.1);
      oscillator.start(now);
      oscillator.stop(now + 0.1);
      break;
      
    case 'win':
      [523.25, 659.25, 783.99, 1046.50].forEach((freq, i) => {
        const osc = audioContext.createOscillator();
        const gain = audioContext.createGain();
        osc.connect(gain);
        gain.connect(audioContext.destination);
        osc.frequency.value = freq;
        gain.gain.setValueAtTime(0.2, now + i * 0.15);
        gain.gain.exponentialRampToValueAtTime(0.01, now + i * 0.15 + 0.3);
        osc.start(now + i * 0.15);
        osc.stop(now + i * 0.15 + 0.3);
      });
      break;
      
    case 'draw':
      oscillator.frequency.value = 200;
      gainNode.gain.setValueAtTime(0.2, now);
      gainNode.gain.exponentialRampToValueAtTime(0.01, now + 0.5);
      oscillator.start(now);
      oscillator.stop(now + 0.5);
      break;
      
    case 'click':
      oscillator.frequency.value = 800;
      gainNode.gain.setValueAtTime(0.1, now);
      gainNode.gain.exponentialRampToValueAtTime(0.01, now + 0.05);
      oscillator.start(now);
      oscillator.stop(now + 0.05);
      break;
  }
}

// ===== EVENT LISTENERS =====
elements.soundToggle.addEventListener('click', () => {
  game.soundEnabled = !game.soundEnabled;
  elements.soundToggle.textContent = game.soundEnabled ? '🔊' : '🔇';
  playSound('click');
});

// Mode selection
document.querySelectorAll('.mode-card').forEach(card => {
  card.addEventListener('click', () => {
    playSound('click');
    document.querySelectorAll('.mode-card').forEach(c => c.classList.remove('selected'));
    card.classList.add('selected');
    game.gameMode = card.dataset.mode;
    
    if (game.gameMode === 'ai') {
      elements.difficultySection.classList.add('active');
    } else {
      elements.difficultySection.classList.remove('active');
    }
  });
});

// Difficulty selection
document.querySelectorAll('.difficulty-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    playSound('click');
    document.querySelectorAll('.difficulty-btn').forEach(b => b.classList.remove('selected'));
    btn.classList.add('selected');
    game.difficulty = btn.dataset.level;
  });
});

elements.startGame.addEventListener('click', () => {
  if (!game.gameMode) {
    alert('Please select a game mode!');
    return;
  }
  playSound('click');
  switchScreen('game');
  initializeBoard();
});

elements.resetGame.addEventListener('click', () => {
  playSound('click');
  initializeBoard();
});

elements.backToMenu.addEventListener('click', () => {
  playSound('click');
  switchScreen('setup');
});

elements.playAgain.addEventListener('click', () => {
  playSound('click');
  switchScreen('game');
  initializeBoard();
});

elements.changeMode.addEventListener('click', () => {
  playSound('click');
  game.stats = { circle: 0, cross: 0, draw: 0 };
  switchScreen('setup');
});

// ===== SCREEN MANAGEMENT =====
function switchScreen(screenName) {
  Object.values(screens).forEach(screen => screen.classList.remove('active'));
  screens[screenName].classList.add('active');
}

// ===== BOARD INITIALIZATION =====
function initializeBoard() {
  game.board = Array(9).fill(null);
  game.currentPlayer = '⭕';
  game.isActive = true;
  
  elements.board.innerHTML = '';
  elements.thinking.style.display = 'none';
  
  for (let i = 0; i < 9; i++) {
    const cell = document.createElement('div');
    cell.className = 'cell';
    cell.dataset.index = i;
    cell.addEventListener('click', handleCellClick);
    elements.board.appendChild(cell);
  }
  
  updateGameInfo();
  updateStats();
}

// ===== GAME INFO UPDATE =====
function updateGameInfo() {
  const turnText = elements.gameInfo.querySelector('.turn-text');
  
  if (game.gameMode === 'ai') {
    turnText.textContent = game.currentPlayer === '⭕' 
      ? "Your Turn (⭕)" 
      : "AI's Turn (❌)";
  } else {
    turnText.textContent = `${game.currentPlayer === '⭕' ? 'Circle' : 'Cross'}'s Turn`;
  }
}

// ===== STATS UPDATE =====
function updateStats() {
  document.getElementById('circleWins').textContent = game.stats.circle;
  document.getElementById('crossWins').textContent = game.stats.cross;
  document.getElementById('draws').textContent = game.stats.draw;
}

// ===== CELL CLICK HANDLER =====
function handleCellClick(e) {
  const index = parseInt(e.target.dataset.index);
  
  if (!game.isActive || game.board[index] !== null) return;
  
  makeMove(index);
}

// ===== MAKE MOVE =====
function makeMove(index) {
  game.board[index] = game.currentPlayer;
  
  const cell = document.querySelector(`[data-index="${index}"]`);
  const content = document.createElement('div');
  content.className = 'cell-content';
  content.textContent = game.currentPlayer;
  cell.appendChild(content);
  cell.classList.add('taken');
  
  playSound('move');
  
  const winResult = checkWinner();
  if (winResult) {
    handleGameEnd('win', winResult);
    return;
  }
  
  if (checkDraw()) {
    handleGameEnd('draw');
    return;
  }
  
  game.currentPlayer = game.currentPlayer === '⭕' ? '❌' : '⭕';
  updateGameInfo();
  
  // AI Move
  if (game.gameMode === 'ai' && game.currentPlayer === '❌' && game.isActive) {
    game.isActive = false;
    elements.thinking.style.display = 'block';
    
    setTimeout(() => {
      executeAIMove();
      elements.thinking.style.display = 'none';
      game.isActive = true;
    }, 600);
  }
}

// ===== AI MOVE LOGIC =====
function executeAIMove() {
  let move = -1;
  
  switch(game.difficulty) {
    case 'easy':
      move = getRandomMove();
      break;
    case 'medium':
      move = Math.random() < 0.6 ? getBestMove() : getRandomMove();
      break;
    case 'hard':
      move = getBestMove();
      break;
  }
  
  if (move !== -1) {
    makeMove(move);
  }
}

// ===== RANDOM MOVE (EASY AI) =====
function getRandomMove() {
  const availableMoves = game.board
    .map((val, idx) => val === null ? idx : null)
    .filter(val => val !== null);
  
  if (availableMoves.length === 0) return -1;
  
  return availableMoves[Math.floor(Math.random() * availableMoves.length)];
}

// ===== BEST MOVE (HARD AI) =====
function getBestMove() {
  // 1. Try to win
  for (let i = 0; i < 9; i++) {
    if (game.board[i] === null) {
      game.board[i] = '❌';
      if (checkWinner()) {
        game.board[i] = null;
        return i;
      }
      game.board[i] = null;
    }
  }
  
  // 2. Block opponent's win
  for (let i = 0; i < 9; i++) {
    if (game.board[i] === null) {
      game.board[i] = '⭕';
      if (checkWinner()) {
        game.board[i] = null;
        return i;
      }
      game.board[i] = null;
    }
  }
  
  // 3. Take center
  if (game.board[4] === null) {
    return 4;
  }
  
  // 4. Take corners
  const corners = [0, 2, 6, 8];
  const availableCorners = corners.filter(i => game.board[i] === null);
  if (availableCorners.length > 0) {
    return availableCorners[Math.floor(Math.random() * availableCorners.length)];
  }
  
  // 5. Take any available spot
  return getRandomMove();
}

// ===== CHECK WINNER =====
function checkWinner() {
  const winPatterns = [
    [0, 1, 2], [3, 4, 5], [6, 7, 8], // Rows
    [0, 3, 6], [1, 4, 7], [2, 5, 8], // Columns
    [0, 4, 8], [2, 4, 6]              // Diagonals
  ];
  
  for (const pattern of winPatterns) {
    const [a, b, c] = pattern;
    if (game.board[a] && 
        game.board[a] === game.board[b] && 
        game.board[a] === game.board[c]) {
      return { winner: game.board[a], pattern };
    }
  }
  
  return null;
}

// ===== CHECK DRAW =====
function checkDraw() {
  return game.board.every(cell => cell !== null);
}

// ===== HANDLE GAME END =====
function handleGameEnd(type, winResult = null) {
  game.isActive = false;
  
  if (type === 'win' && winResult) {
    // Highlight winning cells
    winResult.pattern.forEach(index => {
      const cell = document.querySelector(`[data-index="${index}"]`);
      cell.classList.add('winner');
    });
    
    // Update stats
    if (winResult.winner === '⭕') {
      game.stats.circle++;
    } else {
      game.stats.cross++;
    }
    
    playSound('win');
    
    setTimeout(() => {
      showResultScreen(`${winResult.winner} Wins! 🎉`);
      createConfetti();
    }, 1000);
    
  } else if (type === 'draw') {
    game.stats.draw++;
    playSound('draw');
    
    setTimeout(() => {
      showResultScreen("It's a Draw! 🤝");
    }, 800);
  }
}

// ===== SHOW RESULT SCREEN =====
function showResultScreen(message) {
  document.getElementById('resultText').textContent = message;
  document.getElementById('circleWinsFinal').textContent = game.stats.circle;
  document.getElementById('crossWinsFinal').textContent = game.stats.cross;
  document.getElementById('drawsFinal').textContent = game.stats.draw;
  switchScreen('result');
}

// ===== CONFETTI ANIMATION =====
function createConfetti() {
  const confettiContainer = document.getElementById('confetti');
  confettiContainer.innerHTML = '';
  
  const colors = ['#ff6b9d', '#c06c84', '#4ecdc4', '#44a08d', '#f093fb', '#fee140'];
  const confettiCount = 50;
  
  for (let i = 0; i < confettiCount; i++) {
    const confetti = document.createElement('div');
    confetti.style.position = 'absolute';
    confetti.style.width = '10px';
    confetti.style.height = '10px';
    confetti.style.backgroundColor = colors[Math.floor(Math.random() * colors.length)];
    confetti.style.left = Math.random() * 100 + '%';
    confetti.style.top = '-10px';
    confetti.style.borderRadius = Math.random() > 0.5 ? '50%' : '0';
    confetti.style.opacity = '0';
    confetti.style.transition = 'all 3s ease-out';
    
    confettiContainer.appendChild(confetti);
    
    setTimeout(() => {
      confetti.style.top = '100%';
      confetti.style.opacity = '1';
      confetti.style.transform = `rotate(${Math.random() * 360}deg)`;
    }, i * 30);
    
    setTimeout(() => {
      confetti.remove();
    }, 3000);
  }
}

// ===== INITIALIZE ON LOAD =====
window.addEventListener('load', () => {
  // Set default difficulty
  document.querySelector('[data-level="medium"]').classList.add('selected');
});