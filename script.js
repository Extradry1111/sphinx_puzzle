// ==================== DOM ELEMENTS ====================
const menu = document.getElementById('menu');
const game = document.getElementById('game');
const puzzle = document.getElementById('puzzle');
const galleryItems = document.querySelectorAll('.gallery-item');
const shuffleBtn = document.getElementById('shuffle-btn');
const backBtn = document.getElementById('back-btn');
const timerEl = document.getElementById('timer');
const movesEl = document.getElementById('moves');
const winMessage = document.getElementById('win-message');

// Canvas elements
const particleCanvas = document.getElementById('particle-canvas');
const gameParticleCanvas = document.getElementById('game-particle-canvas');
const confettiCanvas = document.getElementById('confetti-canvas');

// ==================== GAME STATE ====================
let board = [];
let emptyIndex = 8;
let currentImage = '';
let timer = 0;
let moves = 0;
let timerInterval = null;
let isPlaying = false;

// ==================== INITIALIZE ====================
function init() {
  if (particleCanvas) initCanvasParticles(particleCanvas, 40);
  if (gameParticleCanvas) initCanvasParticles(gameParticleCanvas, 30);
  initSphinxes();
  initHieroglyphs();
  attachGalleryListeners();
  attachButtonListeners();
}

// ==================== OPTIMIZED CANVAS PARTICLES ====================
function initCanvasParticles(canvas, count) {
  const ctx = canvas.getContext('2d');
  const particles = [];
  
  function resizeCanvas() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
  }
  
  resizeCanvas();
  window.addEventListener('resize', resizeCanvas);
  
  // Initialize particles
  for (let i = 0; i < count; i++) {
    particles.push({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      size: Math.random() * 3 + 1,
      speedY: Math.random() * -1 - 0.5,
      speedX: Math.random() * 0.5 - 0.25,
      opacity: Math.random() * 0.5 + 0.3
    });
  }
  
  function animate() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    particles.forEach(p => {
      p.y += p.speedY;
      p.x += p.speedX;
      
      // Reset particle when it goes off screen
      if (p.y < -10) {
        p.y = canvas.height + 10;
        p.x = Math.random() * canvas.width;
      }
      if (p.x < 0 || p.x > canvas.width) {
        p.speedX *= -1;
      }
      
      // Draw particle
      ctx.fillStyle = `rgba(0, 212, 255, ${p.opacity})`;
      ctx.shadowBlur = 15;
      ctx.shadowColor = '#00d4ff';
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fill();
    });
    
    requestAnimationFrame(animate);
  }
  
  animate();
}

// ==================== OPTIMIZED SPHINX ANIMATIONS ====================
const sphinxPool = {
  container: document.getElementById('sphinx-container'),
  symbols: ['𓃭', '𓃰', '𓆣'],
  active: [],
  maxActive: 4,
  
  spawn() {
    if (!this.container || this.active.length >= this.maxActive) return;
    
    const sphinx = document.createElement('div');
    sphinx.className = 'sphinx';
    sphinx.textContent = this.symbols[Math.floor(Math.random() * this.symbols.length)];
    sphinx.style.top = Math.random() * 70 + 15 + '%';
    
    this.container.appendChild(sphinx);
    this.active.push(sphinx);
    
    setTimeout(() => this.remove(sphinx), 20000);
  },
  
  remove(sphinx) {
    if (sphinx && sphinx.parentNode) {
      sphinx.remove();
    }
    this.active = this.active.filter(s => s !== sphinx);
  }
};

function initSphinxes() {
  // Initial spawn
  for (let i = 0; i < 3; i++) {
    setTimeout(() => sphinxPool.spawn(), i * 4000);
  }
  
  // Regular spawning
  setInterval(() => {
    if (!menu.classList.contains('hidden')) {
      sphinxPool.spawn();
    }
  }, 10000);
}

// ==================== OPTIMIZED HIEROGLYPHS ====================
const hieroglyphPool = {
  container: document.getElementById('hieroglyph-container'),
  symbols: ['𓀀', '𓀁', '𓀂', '𓀃', '𓁹', '𓂀', '𓃭', '𓃰', '𓆣', '𓋹'],
  active: [],
  maxActive: 8,
  
  spawn() {
    if (!this.container || this.active.length >= this.maxActive) return;
    
    const h = document.createElement('div');
    h.className = 'hieroglyph-float';
    h.textContent = this.symbols[Math.floor(Math.random() * this.symbols.length)];
    h.style.left = Math.random() * 100 + '%';
    
    this.container.appendChild(h);
    this.active.push(h);
    
    setTimeout(() => this.remove(h), 15000);
  },
  
  remove(h) {
    if (h && h.parentNode) {
      h.remove();
    }
    this.active = this.active.filter(item => item !== h);
  }
};

function initHieroglyphs() {
  // Initial spawn
  for (let i = 0; i < 5; i++) {
    setTimeout(() => hieroglyphPool.spawn(), i * 2000);
  }
  
  // Regular spawning
  setInterval(() => hieroglyphPool.spawn(), 8000);
}

// ==================== CONFETTI SYSTEM ====================
function createConfetti() {
  if (!confettiCanvas) return;
  
  const ctx = confettiCanvas.getContext('2d');
  const particles = [];
  const colors = ['#00d4ff', '#00ffcc', '#0099cc', '#ffd700'];
  
  confettiCanvas.width = confettiCanvas.offsetWidth;
  confettiCanvas.height = confettiCanvas.offsetHeight;
  
  // Create particles
  for (let i = 0; i < 100; i++) {
    particles.push({
      x: confettiCanvas.width / 2,
      y: confettiCanvas.height / 2,
      vx: (Math.random() - 0.5) * 15,
      vy: (Math.random() - 0.5) * 15 - 5,
      color: colors[Math.floor(Math.random() * colors.length)],
      size: Math.random() * 8 + 4,
      rotation: Math.random() * 360,
      rotationSpeed: (Math.random() - 0.5) * 10,
      life: 1
    });
  }
  
  function animate() {
    ctx.clearRect(0, 0, confettiCanvas.width, confettiCanvas.height);
    
    particles.forEach((p, index) => {
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.3; // gravity
      p.rotation += p.rotationSpeed;
      p.life -= 0.01;
      
      if (p.life <= 0) {
        particles.splice(index, 1);
        return;
      }
      
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rotation * Math.PI / 180);
      ctx.globalAlpha = p.life;
      ctx.fillStyle = p.color;
      ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size);
      ctx.restore();
    });
    
    if (particles.length > 0) {
      requestAnimationFrame(animate);
    }
  }
  
  animate();
}

// ==================== GALLERY & MENU ====================
function attachGalleryListeners() {
  galleryItems.forEach((item) => {
    item.addEventListener('click', () => {
      const img = item.querySelector('.gallery-img');
      if (img) {
        currentImage = img.src;
        startNewGame();
      }
    });
  });
}

function startNewGame() {
  menu.classList.add('hidden');
  game.classList.remove('hidden');
  
  board = [...Array(8).keys()];
  board.push(null);
  shuffleBoard();
  emptyIndex = board.indexOf(null);
  moves = 0;
  timer = 0;
  winMessage.classList.add('hidden');
  
  renderBoard();
  startTimer();
  isPlaying = true;
}

// ==================== BOARD MANAGEMENT ====================
function shuffleBoard() {
  for (let i = 0; i < 300; i++) {
    const validMoves = getValidMoves();
    const randomMove = validMoves[Math.floor(Math.random() * validMoves.length)];
    [board[randomMove], board[emptyIndex]] = [board[emptyIndex], board[randomMove]];
    emptyIndex = randomMove;
  }
}

function getValidMoves() {
  const moves = [];
  const row = Math.floor(emptyIndex / 3);
  const col = emptyIndex % 3;

  if (row > 0) moves.push(emptyIndex - 3);
  if (row < 2) moves.push(emptyIndex + 3);
  if (col > 0) moves.push(emptyIndex - 1);
  if (col < 2) moves.push(emptyIndex + 1);

  return moves;
}

function renderBoard() {
  puzzle.innerHTML = '';
  board.forEach((tileIndex, position) => {
    const tile = document.createElement('div');
    tile.className = 'tile';

    if (tileIndex !== null) {
      const row = Math.floor(tileIndex / 3);
      const col = tileIndex % 3;
      
      tile.style.backgroundImage = `url('${currentImage}')`;
      tile.style.backgroundPosition = `-${col * 120}px -${row * 120}px`;
      tile.style.backgroundSize = '360px 360px';
      tile.addEventListener('click', () => moveTile(position));
    } else {
      tile.classList.add('empty');
    }

    puzzle.appendChild(tile);
  });
}

function moveTile(position) {
  if (!isPlaying) return;

  const validMoves = getValidMoves();
  if (validMoves.includes(position) && isAdjacent(position, emptyIndex)) {
    [board[position], board[emptyIndex]] = [board[emptyIndex], board[position]];
    emptyIndex = position;
    moves++;
    movesEl.textContent = moves;
    renderBoard();

    if (checkWin()) {
      endGame();
    }
  }
}

function isAdjacent(pos1, pos2) {
  const row1 = Math.floor(pos1 / 3);
  const col1 = pos1 % 3;
  const row2 = Math.floor(pos2 / 3);
  const col2 = pos2 % 3;

  return Math.abs(row1 - row2) + Math.abs(col1 - col2) === 1;
}

function checkWin() {
  for (let i = 0; i < 8; i++) {
    if (board[i] !== i) return false;
  }
  return true;
}

// ==================== TIMER ====================
function startTimer() {
  clearInterval(timerInterval);
  timer = 0;
  timerEl.textContent = '0s';

  timerInterval = setInterval(() => {
    timer++;
    timerEl.textContent = timer + 's';
  }, 1000);
}

function stopTimer() {
  clearInterval(timerInterval);
}

// ==================== WIN STATE ====================
function endGame() {
  isPlaying = false;
  stopTimer();
  document.getElementById('final-time').textContent = timer + 's';
  document.getElementById('final-moves').textContent = moves;
  winMessage.classList.remove('hidden');
  createConfetti();
}

// ==================== BUTTONS ====================
function attachButtonListeners() {
  shuffleBtn.addEventListener('click', () => {
    if (isPlaying) {
      board = [...Array(8).keys()];
      board.push(null);
      shuffleBoard();
      emptyIndex = board.indexOf(null);
      moves = 0;
      movesEl.textContent = '0';
      renderBoard();
    }
  });

  backBtn.addEventListener('click', backToMenu);
}

function backToMenu() {
  stopTimer();
  isPlaying = false;
  menu.classList.remove('hidden');
  game.classList.add('hidden');
  puzzle.innerHTML = '';
  winMessage.classList.add('hidden');
}

// ==================== START ====================
window.backToMenu = backToMenu;
init();