const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const scoreElement = document.getElementById('score');
const livesElement = document.getElementById('lives');
const messageElement = document.getElementById('message');

const width = canvas.width;
const height = canvas.height;
const keys = {};
let player;
let platforms;
let coins;
let enemies;
let score;
let lives;
let state;

const flag = { x: 900, y: 350, w: 12, h: 130 };

function resetGame() {
  player = { x: 50, y: 400, w: 36, h: 48, vx: 0, vy: 0, onGround: false };
  platforms = [
    { x: 0, y: 480, w: 960, h: 60 },
    { x: 170, y: 370, w: 170, h: 20 },
    { x: 420, y: 290, w: 190, h: 20 },
    { x: 680, y: 390, w: 170, h: 20 }
  ];
  coins = [
    { x: 120, y: 440, taken: false },
    { x: 220, y: 330, taken: false },
    { x: 280, y: 330, taken: false },
    { x: 470, y: 250, taken: false },
    { x: 540, y: 250, taken: false },
    { x: 730, y: 350, taken: false },
    { x: 800, y: 440, taken: false }
  ];
  enemies = [
    { x: 320, y: 448, w: 38, h: 32, vx: 70, minX: 250, maxX: 400, alive: true },
    { x: 460, y: 258, w: 38, h: 32, vx: 55, minX: 430, maxX: 580, alive: true },
    { x: 710, y: 448, w: 38, h: 32, vx: 85, minX: 650, maxX: 850, alive: true }
  ];
  score = 0;
  lives = 3;
  state = 'playing';
  messageElement.textContent = '';
  updateHud();
}

function updateHud() {
  scoreElement.textContent = String(score);
  livesElement.textContent = String(lives);
}

function overlaps(a, b) {
  return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}

function loseLife() {
  lives -= 1;
  updateHud();
  if (lives <= 0) {
    state = 'over';
    messageElement.textContent = 'Game over! Press R to play again.';
    return;
  }
  player.x = 50;
  player.y = 400;
  player.vx = 0;
  player.vy = 0;
  messageElement.textContent = 'Try again!';
}

function updatePlayer(dt) {
  const previousY = player.y;
  const direction = (keys.ArrowRight || keys.KeyD ? 1 : 0) - (keys.ArrowLeft || keys.KeyA ? 1 : 0);
  player.vx = direction * 260;
  player.vy += 1800 * dt;
  if (keys.ArrowUp || keys.KeyW || keys.Space) {
    if (player.onGround) {
      player.vy = -650;
      player.onGround = false;
    }
  }
  player.x += player.vx * dt;
  player.y += player.vy * dt;
  player.x = Math.max(0, Math.min(width - player.w, player.x));
  player.onGround = false;

  for (const platform of platforms) {
    const previousBottom = previousY + player.h;
    const currentBottom = player.y + player.h;
    const horizontal = player.x + player.w > platform.x && player.x < platform.x + platform.w;
    if (horizontal && player.vy >= 0 && previousBottom <= platform.y && currentBottom >= platform.y) {
      player.y = platform.y - player.h;
      player.vy = 0;
      player.onGround = true;
    }
  }

  if (player.y > height) {
    loseLife();
  }
}

function updateCoins() {
  for (const coin of coins) {
    if (coin.taken) {
      continue;
    }
    const box = { x: coin.x - 12, y: coin.y - 12, w: 24, h: 24 };
    if (overlaps(player, box)) {
      coin.taken = true;
      score += 50;
      updateHud();
    }
  }
}

function updateEnemies(dt) {
  for (const enemy of enemies) {
    if (!enemy.alive) {
      continue;
    }
    enemy.x += enemy.vx * dt;
    if (enemy.x < enemy.minX) {
      enemy.x = enemy.minX;
      enemy.vx *= -1;
    }
    if (enemy.x + enemy.w > enemy.maxX) {
      enemy.x = enemy.maxX - enemy.w;
      enemy.vx *= -1;
    }
    if (overlaps(player, enemy)) {
      const previousBottom = player.y + player.h - player.vy * dt;
      if (player.vy > 0 && previousBottom <= enemy.y + 12) {
        enemy.alive = false;
        player.vy = -450;
        score += 100;
        updateHud();
      } else {
        loseLife();
      }
    }
  }
}

function update(dt) {
  if (state !== 'playing') {
    return;
  }
  updatePlayer(dt);
  if (state !== 'playing') {
    return;
  }
  updateCoins();
  updateEnemies(dt);
  if (state !== 'playing') {
    return;
  }
  if (player.x + player.w > flag.x && player.y + player.h > flag.y) {
    state = 'won';
    score += 500;
    updateHud();
    messageElement.textContent = 'You win! Press R to play again.';
  }
}

function drawPlayer() {
  ctx.fillStyle = '#2563eb';
  ctx.fillRect(player.x, player.y, player.w, player.h);
  ctx.fillStyle = '#dc2626';
  ctx.fillRect(player.x - 3, player.y - 8, player.w + 6, 12);
  ctx.fillStyle = '#facc15';
  ctx.fillRect(player.x + 6, player.y + 12, 6, 6);
  ctx.fillRect(player.x + 24, player.y + 12, 6, 6);
}

function drawEnemy(enemy) {
  ctx.fillStyle = '#92400e';
  ctx.fillRect(enemy.x, enemy.y, enemy.w, enemy.h);
  ctx.fillStyle = '#fff';
  ctx.fillRect(enemy.x + 7, enemy.y + 7, 8, 8);
  ctx.fillRect(enemy.x + 23, enemy.y + 7, 8, 8);
  ctx.fillStyle = '#111';
  ctx.fillRect(enemy.x + 10, enemy.y + 10, 3, 3);
  ctx.fillRect(enemy.x + 26, enemy.y + 10, 3, 3);
}

function draw() {
  ctx.fillStyle = '#87ceeb';
  ctx.fillRect(0, 0, width, height);
  ctx.fillStyle = '#78350f';
  for (const platform of platforms) {
    ctx.fillRect(platform.x, platform.y, platform.w, platform.h);
    ctx.fillStyle = '#16a34a';
    ctx.fillRect(platform.x, platform.y, platform.w, 8);
    ctx.fillStyle = '#78350f';
  }
  for (const coin of coins) {
    if (coin.taken) {
      continue;
    }
    ctx.beginPath();
    ctx.arc(coin.x, coin.y, 11, 0, Math.PI * 2);
    ctx.fillStyle = '#facc15';
    ctx.fill();
    ctx.lineWidth = 3;
    ctx.strokeStyle = '#a16207';
    ctx.stroke();
  }
  for (const enemy of enemies) {
    if (enemy.alive) {
      drawEnemy(enemy);
    }
  }
  ctx.fillStyle = '#e5e7eb';
  ctx.fillRect(flag.x, flag.y, flag.w, flag.h);
  ctx.beginPath();
  ctx.moveTo(flag.x + flag.w, flag.y);
  ctx.lineTo(flag.x + 70, flag.y + 25);
  ctx.lineTo(flag.x + flag.w, flag.y + 50);
  ctx.closePath();
  ctx.fillStyle = '#dc2626';
  ctx.fill();
  drawPlayer();
}

function bindHold(id, code) {
  const element = document.getElementById(id);
  const press = event => {
    event.preventDefault();
    keys[code] = true;
  };
  const release = event => {
    event.preventDefault();
    keys[code] = false;
  };
  element.addEventListener('pointerdown', press);
  element.addEventListener('pointerup', release);
  element.addEventListener('pointerleave', release);
  element.addEventListener('pointercancel', release);
}

window.addEventListener('keydown', event => {
  keys[event.code] = true;
  if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'Space'].includes(event.code)) {
    event.preventDefault();
  }
  if (event.code === 'KeyR') {
    resetGame();
  }
});

window.addEventListener('keyup', event => {
  keys[event.code] = false;
});

bindHold('left', 'ArrowLeft');
bindHold('right', 'ArrowRight');
bindHold('jump', 'ArrowUp');

let lastTime = performance.now();
function frame(now) {
  const dt = Math.min((now - lastTime) / 1000, 0.033);
  lastTime = now;
  update(dt);
  draw();
  requestAnimationFrame(frame);
}

resetGame();
requestAnimationFrame(frame);
