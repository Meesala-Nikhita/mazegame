const canvas = document.getElementById("mazeCanvas");
const ctx = canvas.getContext("2d");

let size = 10;
let cellSize = 40;

let grid = [];
let stack = [];

let player = { x: 0, y: 0 };
let end = { x: 0, y: 0 };

let level = 1;
let score = 0;
let timerId = null;
let startTime = null;
let bestTime = null;

function updateInfo(elapsed = 0) {
  const best = bestTime === null ? "N/A" : `${bestTime}s`;
  document.getElementById("info").textContent =
    `Level: ${level} | Score: ${score} | Time: ${elapsed}s | Best: ${best}`;
}

class Cell {
  constructor(x, y) {
    this.x = x;
    this.y = y;
    this.visited = false;
    this.walls = [true, true, true, true]; // top, right, bottom, left
  }

  draw() {
    let x = this.x * cellSize;
    let y = this.y * cellSize;

    if (this.walls[0]) line(x, y, x + cellSize, y);
    if (this.walls[1]) line(x + cellSize, y, x + cellSize, y + cellSize);
    if (this.walls[2]) line(x + cellSize, y + cellSize, x, y + cellSize);
    if (this.walls[3]) line(x, y + cellSize, x, y);
  }
}

function line(x1, y1, x2, y2) {
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.strokeStyle = "white";
  ctx.stroke();
}

function init() {
  grid = [];
  for (let y = 0; y < size; y++) {
    let row = [];
    for (let x = 0; x < size; x++) {
      row.push(new Cell(x, y));
    }
    grid.push(row);
  }
}

function neighbors(cell) {
  let list = [];
  let { x, y } = cell;

  if (y > 0 && !grid[y - 1][x].visited) list.push(grid[y - 1][x]);
  if (x < size - 1 && !grid[y][x + 1].visited) list.push(grid[y][x + 1]);
  if (y < size - 1 && !grid[y + 1][x].visited) list.push(grid[y + 1][x]);
  if (x > 0 && !grid[y][x - 1].visited) list.push(grid[y][x - 1]);

  return list;
}

function removeWall(a, b) {
  let dx = a.x - b.x;
  let dy = a.y - b.y;

  if (dx === 1) { a.walls[3] = false; b.walls[1] = false; }
  if (dx === -1) { a.walls[1] = false; b.walls[3] = false; }
  if (dy === 1) { a.walls[0] = false; b.walls[2] = false; }
  if (dy === -1) { a.walls[2] = false; b.walls[0] = false; }
}

function generateMaze() {
  let current = grid[0][0];
  current.visited = true;
  stack = [current];

  while (stack.length > 0) {
    let nextCells = neighbors(current);

    if (nextCells.length > 0) {
      let next = nextCells[Math.floor(Math.random() * nextCells.length)];
      next.visited = true;

      stack.push(current);
      removeWall(current, next);
      current = next;
    } else {
      current = stack.pop();
    }
  }
}

function draw() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  for (let row of grid) {
    for (let cell of row) {
      cell.draw();
    }
  }

  // player
  ctx.fillStyle = "blue";
  ctx.fillRect(player.x * cellSize + 10, player.y * cellSize + 10, 20, 20);

  // goal
  ctx.fillStyle = "green";
  ctx.fillRect(end.x * cellSize + 10, end.y * cellSize + 10, 20, 20);
}

function move(e) {
  let cell = grid[player.y][player.x];

  if (e.key === "ArrowUp" && !cell.walls[0]) player.y--;
  if (e.key === "ArrowRight" && !cell.walls[1]) player.x++;
  if (e.key === "ArrowDown" && !cell.walls[2]) player.y++;
  if (e.key === "ArrowLeft" && !cell.walls[3]) player.x--;

  if (player.x === end.x && player.y === end.y) {
    const timeTaken = Math.floor((Date.now() - startTime) / 1000);
    bestTime = bestTime === null ? timeTaken : Math.min(bestTime, timeTaken);
    const gained = Math.max(50, 200 - timeTaken * 5);
    score += gained;
    level += 1;

    alert(`You Win!\nTime: ${timeTaken}s\nScore gain: ${gained}\nTotal Score: ${score}`);

    size += 2;
    start();
    return;
  }

  draw();
}

function start() {
  if (timerId) {
    clearInterval(timerId);
    timerId = null;
  }

  canvas.width = size * cellSize;
  canvas.height = size * cellSize;

  init();
  generateMaze();

  player = { x: 0, y: 0 };
  end = { x: size - 1, y: size - 1 };
  startTime = Date.now();

  updateInfo(0);
  timerId = setInterval(() => {
    const elapsed = Math.floor((Date.now() - startTime) / 1000);
    updateInfo(elapsed);
  }, 1000);

  draw();
}

document.addEventListener("keydown", move);