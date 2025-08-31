const Input = {
  keys: {},
  isDown(key) {
    return !!this.keys[key];
  }
}
window.addEventListener("keydown", e => {
  if (["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown", " "].includes(e.key)) {
    e.preventDefault();
  }
  Input.keys[e.key] = true;
}, { passive: false });
window.addEventListener("keyup", e => {
  Input.keys[e.key] = false;
});

class Player {
  constructor(x, y, speed) {
    this.x = x;
    this.y = y;
    this.width = 40;
    this.height = 40;
    this.speed = speed;
  }
  update(dt) {
    if (Input.isDown("ArrowLeft")) this.x -= this.speed * dt;
    if (Input.isDown("ArrowRight")) this.x += this.speed * dt;
    if (Input.isDown("ArrowUp")) this.y -= this.speed * dt;
    if (Input.isDown("ArrowDown")) this.y += this.speed * dt;
  }
  draw(ctx) {
    ctx.fillStyle = "blue";
    ctx.fillRect(this.x, this.y, this.width, this.height);
  }
  colliding(object) {
    return (
      this.x < object.x + object.width &&
      this.x + this.width > object.x &&
      this.y < object.y + object.height &&
      this.y + this.height > object.y
    );
  }
}

class Target {
  constructor(x, y, width, height) {
    this.x = x;
    this.y = y;
    this.width = width;
    this.height = height;
  }
  draw(ctx) {
    ctx.fillStyle = "green";
    ctx.fillRect(this.x, this.y, this.width, this.height);
  }
}

class Enemy {
  constructor(x, y, speed, target) {
    this.x = x;
    this.y = y;
    this.width = 30;
    this.height = 30;
    this.speed = speed;
    this.target = target;
  }
  update(dt) {
    const enemyCenterX = this.x + this.width / 2;
    const enemyCenterY = this.y + this.height / 2;
    const targetCenterX = this.target.x + this.target.width / 2;
    const targetCenterY = this.target.y + this.target.height / 2;

    const dx = targetCenterX - enemyCenterX;
    const dy = targetCenterY - enemyCenterY;
    const distance = Math.sqrt(dx * dx + dy * dy);

    if (distance > 1) {
      this.x += (dx / distance) * this.speed * dt;
      this.y += (dy / distance) * this.speed * dt;
    }
  }
  draw(ctx) {
    ctx.fillStyle = "red";
    ctx.fillRect(this.x, this.y, this.width, this.height);
  }
  colliding(object) {
    return (
      this.x < object.x + object.width &&
      this.x + this.width > object.x &&
      this.y < object.y + object.height &&
      this.y + this.height > object.y
    );
  }
}

class Game {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext("2d");

    this.player = new Player(10, 10, 200);
    this.target = new Target(0, 0, 50, 50);
    this.enemies = [];
    this.score = 0;
    this.gameOver = false;
    this.enemySpawnTimer = 0;
    this.enemySpawnInterval = 1;

    this.lastTime = 0;

    this.resize = this.resize.bind(this);
    this.resize();

    window.addEventListener("resize", this.resize);

    this.loop = this.loop.bind(this);
  }
  start() {
    this.lastTime = performance.now();
    this.loop(this.lastTime);
  }
  spawnEnemy() {
    const side = Math.floor(Math.random() * 4);
    let x, y;
    const edgeOffset = 30;

    switch (side) {
      case 0: // Top
        x = Math.random() * this.canvas.width;
        y = -edgeOffset;
        break;
      case 1: // Right
        x = this.canvas.width;
        y = Math.random() * this.canvas.height;
        break;
      case 2: // Bottom
        x = Math.random() * this.canvas.width;
        y = this.canvas.height;
        break;
      case 3: // Left
        x = -edgeOffset;
        y = Math.random() * this.canvas.height;
        break;
    }

    const speed = 50 + Math.random() * 50;
    this.enemies.push(new Enemy(x, y, speed, this.target));
  }
  clear() {
    this.ctx.clearRect(0, 0, this.ctx.canvas.width, this.ctx.canvas.height);
  }
  update(dt) {
    if (this.gameOver) {
      return;
    }

    this.enemySpawnTimer += dt;
    if (this.enemySpawnTimer >= this.enemySpawnInterval) {
      this.spawnEnemy();
      this.enemySpawnTimer = 0;
    }

    this.player.update(dt);

    for (let i = this.enemies.length - 1; i >= 0; i--) {
      const enemy = this.enemies[i];
      enemy.update(dt);

      if (this.player.colliding(enemy)) {
        this.score++;
        this.enemies.splice(i, 1);
        continue;
      }

      if (enemy.colliding(this.target)) {
        this.gameOver = true;
        break;
      }
    }
  }
  render() {
    this.clear();
    this.target.draw(this.ctx);
    this.enemies.forEach(enemy => enemy.draw(this.ctx));
    this.player.draw(this.ctx);

    this.ctx.fillStyle = "black";
    this.ctx.font = "24px sans-serif";
    this.ctx.textAlign = "left";
    this.ctx.fillText(`Score: ${this.score}`, 10, 30);

    if (this.gameOver) {
      this.ctx.fillStyle = "rgba(0, 0, 0, 0.7)";
      this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

      this.ctx.fillStyle = "white";
      this.ctx.font = "bold 48px sans-serif";
      this.ctx.textAlign = "center";
      this.ctx.fillText("Game Over", this.canvas.width / 2, this.canvas.height / 2 - 20);

      this.ctx.font = "24px sans-serif";
      this.ctx.fillText(`Final score: ${this.score}`, this.canvas.width / 2, this.canvas.height / 2 + 30);
    }
  }
  loop(time) {
    const dt = Math.min((time - this.lastTime) / 1000, 0.1);
    this.lastTime = time;
    this.update(dt);
    this.render();
    requestAnimationFrame(this.loop);
  }
  resize() {
    const width = this.canvas.clientWidth;
    const height = this.canvas.clientHeight;
    if (this.canvas.width !== width || this.canvas.height !== height) {
      this.canvas.width = width;
      this.canvas.height = height;
    }

    this.target.x = (this.canvas.width - this.target.width) / 2;
    this.target.y = (this.canvas.height - this.target.height) / 2;
  }
}

const canvas = document.querySelector("canvas#game");
const game = new Game(canvas);
game.start();
