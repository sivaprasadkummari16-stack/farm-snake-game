
const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");

const scoreEl = document.getElementById("score");
const bestEl = document.getElementById("best");
const lengthEl = document.getElementById("length");
const levelEl = document.getElementById("level");
const overlay = document.getElementById("overlay");
const startBtn = document.getElementById("startBtn");
const overlayTitle = document.getElementById("overlayTitle");
const overlayText = document.getElementById("overlayText");
const overlayIcon = document.getElementById("overlayIcon");

const cells = 20;
const cell = 30;
canvas.width = cells * cell;
canvas.height = cells * cell;

const fruits = [
  { emoji: "🍎", points: 10 },
  { emoji: "🍌", points: 20 },
  { emoji: "🍊", points: 30 },
  { emoji: "🍓", points: 40 },
  { emoji: "🍇", points: 50 },
  { emoji: "🍉", points: 100 }
];

let snake, direction, nextDirection, fruit;
let score = 0;
let best = Number(localStorage.getItem("farmSnakeBest")) || 0;
let level = 1;
let running = false;
let timer = null;
let touchStart = null;

bestEl.textContent = best;

function randomFruit() {
  let position;
  do {
    position = {
      x: Math.floor(Math.random() * cells),
      y: Math.floor(Math.random() * cells)
    };
  } while (snake.some(part =>
    part.x === position.x && part.y === position.y
  ));

  return {
    ...position,
    ...fruits[Math.floor(Math.random() * fruits.length)]
  };
}

function updateStats() {
  scoreEl.textContent = score;
  lengthEl.textContent = snake.length;
  levelEl.textContent = level;
  bestEl.textContent = best;
}

function startGame() {
  clearInterval(timer);

  snake = [
    { x: 9, y: 10 },
    { x: 8, y: 10 },
    { x: 7, y: 10 }
  ];

  direction = { x: 1, y: 0 };
  nextDirection = { x: 1, y: 0 };
  score = 0;
  level = 1;
  fruit = randomFruit();
  running = true;

  overlay.classList.add("hidden");
  updateStats();
  draw();

  timer = setInterval(move, 180);
}

function changeDirection(dir) {
  if (!running) return;

  const directions = {
    up: { x: 0, y: -1 },
    down: { x: 0, y: 1 },
    left: { x: -1, y: 0 },
    right: { x: 1, y: 0 }
  };

  const newDir = directions[dir];
  if (!newDir) return;

  if (
    newDir.x === -direction.x &&
    newDir.y === -direction.y
  ) return;

  nextDirection = newDir;
}

function move() {
  if (!running) return;

  direction = nextDirection;

  const head = {
    x: (snake[0].x + direction.x + cells) % cells,
    y: (snake[0].y + direction.y + cells) % cells
  };

  const eating =
    head.x === fruit.x && head.y === fruit.y;

  const body = eating ? snake : snake.slice(0, -1);

  if (body.some(part =>
    part.x === head.x && part.y === head.y
  )) {
    gameOver();
    return;
  }

  snake.unshift(head);

  if (eating) {
    score += fruit.points;

    if (score > best) {
      best = score;
      localStorage.setItem("farmSnakeBest", best);
    }

    const newLevel = Math.floor(score / 100) + 1;

    if (newLevel > level) {
      level = newLevel;
      clearInterval(timer);
      timer = setInterval(move, Math.max(65, 180 - (level - 1) * 12));
    }

    fruit = randomFruit();
  } else {
    snake.pop();
  }

  updateStats();
  draw();
}

function drawFarm() {
  ctx.fillStyle = "#83bd55";
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  for (let y = 0; y < cells; y++) {
    for (let x = 0; x < cells; x++) {
      if ((x + y) % 2 === 0) {
        ctx.fillStyle = "#91c968";
        ctx.fillRect(x * cell, y * cell, cell, cell);
      }

      if ((x * 7 + y * 11) % 37 === 0) {
        ctx.fillStyle = "#5b9c42";
        ctx.beginPath();
        ctx.arc(
          x * cell + 6,
          y * cell + 22,
          2,
          0,
          Math.PI * 2
        );
        ctx.fill();
      }
    }
  }

  ctx.strokeStyle = "#ffffff22";
  ctx.lineWidth = 1;

  for (let i = 0; i <= cells; i++) {
    ctx.beginPath();
    ctx.moveTo(i * cell, 0);
    ctx.lineTo(i * cell, canvas.height);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(0, i * cell);
    ctx.lineTo(canvas.width, i * cell);
    ctx.stroke();
  }
}

function draw() {
  drawFarm();

  ctx.font = "25px Arial";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";

  ctx.fillText(
    fruit.emoji,
    fruit.x * cell + cell / 2,
    fruit.y * cell + cell / 2
  );

  snake.forEach((part, index) => {
    const x = part.x * cell;
    const y = part.y * cell;

    ctx.fillStyle = index === 0 ? "#145b28" : "#258b3e";

    ctx.beginPath();
    ctx.roundRect(x + 2, y + 2, cell - 4, cell - 4, 9);
    ctx.fill();

    if (index === 0) {
      ctx.fillStyle = "white";
      ctx.beginPath();
      ctx.arc(x + 11, y + 10, 3, 0, Math.PI * 2);
      ctx.arc(x + 21, y + 10, 3, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = "#111";
      ctx.beginPath();
      ctx.arc(x + 11, y + 10, 1.5, 0, Math.PI * 2);
      ctx.arc(x + 21, y + 10, 1.5, 0, Math.PI * 2);
      ctx.fill();
    }
  });
}

function gameOver() {
  running = false;
  clearInterval(timer);

  overlayIcon.textContent = "💥";
  overlayTitle.textContent = "Game Over!";
  overlayText.textContent =
    "Your snake bit itself! Final score: " + score;

  startBtn.textContent = "↻ PLAY AGAIN";
  overlay.classList.remove("hidden");
}

startBtn.addEventListener("click", () => {
  overlayIcon.textContent = "🐍";
  startGame();
});

document.querySelectorAll(".dir").forEach(button => {
  button.addEventListener("click", () => {
    changeDirection(button.dataset.dir);
  });
});

document.addEventListener("keydown", event => {
  const keys = {
    ArrowUp: "up",
    w: "up",
    ArrowDown: "down",
    s: "down",
    ArrowLeft: "left",
    a: "left",
    ArrowRight: "right",
    d: "right"
  };

  if (keys[event.key]) {
    event.preventDefault();
    changeDirection(keys[event.key]);
  }
});

canvas.addEventListener("touchstart", event => {
  const touch = event.changedTouches[0];
  touchStart = { x: touch.clientX, y: touch.clientY };
}, { passive: true });

canvas.addEventListener("touchend", event => {
  if (!touchStart) return;

  const touch = event.changedTouches[0];
  const dx = touch.clientX - touchStart.x;
  const dy = touch.clientY - touchStart.y;

  if (Math.max(Math.abs(dx), Math.abs(dy)) > 20) {
    if (Math.abs(dx) > Math.abs(dy)) {
      changeDirection(dx > 0 ? "right" : "left");
    } else {
      changeDirection(dy > 0 ? "down" : "up");
    }
  }

  touchStart = null;
}, { passive: true });

drawFarm();
