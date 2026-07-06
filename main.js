const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

canvas.width = window.innerWidth;
canvas.height = window.innerHeight;

let player, obstacles, boosts, score, gameRunning;

let keys = {};

let memes = ["meme1.jpg", "meme2.jpg", "meme3.jpg"];

// START
function startGame() {
    player = {
        x: canvas.width / 2,
        y: canvas.height / 2,
        size: 20,
        speed: 6,
        shield: false,
        shieldTime: 0
    };

    obstacles = [];
    boosts = [];
    score = 0;
    gameRunning = true;

    document.getElementById("menu").style.display = "none";

    gameLoop();
}

// INPUT
document.addEventListener("keydown", e => keys[e.key] = true);
document.addEventListener("keyup", e => keys[e.key] = false);

// UPDATE
function update() {
    // movement
    if (keys["ArrowUp"] || keys["w"]) player.y -= player.speed;
    if (keys["ArrowDown"] || keys["s"]) player.y += player.speed;
    if (keys["ArrowLeft"] || keys["a"]) player.x -= player.speed;
    if (keys["ArrowRight"] || keys["d"]) player.x += player.speed;

    // boundaries
    player.x = Math.max(0, Math.min(canvas.width, player.x));
    player.y = Math.max(0, Math.min(canvas.height, player.y));

    // spawn obstacles
    if (Math.random() < 0.03) spawnObstacle();

    // spawn boosts
    if (Math.random() < 0.01) spawnBoost();

    // move obstacles
    obstacles.forEach(o => {
        o.x += o.vx;
        o.y += o.vy;
    });

    // collision
    obstacles.forEach(o => {
        let dx = player.x - o.x;
        let dy = player.y - o.y;
        let dist = Math.sqrt(dx * dx + dy * dy);

        if (dist < player.size + o.size) {
            if (!player.shield) gameOver();
        }
    });

    // boosts
    boosts.forEach(b => {
        let dx = player.x - b.x;
        let dy = player.y - b.y;
        let dist = Math.sqrt(dx * dx + dy * dy);

        if (dist < player.size + b.size) {
            if (b.type === "shield") {
                player.shield = true;
                player.shieldTime = 300;
            }
            b.x = -100;
        }
    });

    // shield timer
    if (player.shield) {
        player.shieldTime--;
        if (player.shieldTime <= 0) player.shield = false;
    }

    score++;
}

// SPAWN OBSTACLE
function spawnObstacle() {
    let side = Math.floor(Math.random() * 4);

    let o = { size: 15 };

    if (side === 0) { // top
        o.x = Math.random() * canvas.width;
        o.y = 0;
        o.vx = (Math.random() - 0.5) * 4;
        o.vy = 3;
    }

    if (side === 1) { // bottom
        o.x = Math.random() * canvas.width;
        o.y = canvas.height;
        o.vx = (Math.random() - 0.5) * 4;
        o.vy = -3;
    }

    if (side === 2) { // left
        o.x = 0;
        o.y = Math.random() * canvas.height;
        o.vx = 3;
        o.vy = (Math.random() - 0.5) * 4;
    }

    if (side === 3) { // right
        o.x = canvas.width;
        o.y = Math.random() * canvas.height;
        o.vx = -3;
        o.vy = (Math.random() - 0.5) * 4;
    }

    obstacles.push(o);
}

// SPAWN BOOST
function spawnBoost() {
    boosts.push({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        size: 12,
        type: "shield"
    });
}

// DRAW
function draw() {
    ctx.fillStyle = "#0f2027";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // player
    ctx.fillStyle = player.shield ? "cyan" : "white";
    ctx.beginPath();
    ctx.arc(player.x, player.y, player.size, 0, Math.PI * 2);
    ctx.fill();

    // obstacles
    ctx.fillStyle = "red";
    obstacles.forEach(o => {
        ctx.beginPath();
        ctx.arc(o.x, o.y, o.size, 0, Math.PI * 2);
        ctx.fill();
    });

    // boosts
    ctx.fillStyle = "lime";
    boosts.forEach(b => {
        ctx.beginPath();
        ctx.arc(b.x, b.y, b.size, 0, Math.PI * 2);
        ctx.fill();
    });

    // score
    ctx.fillStyle = "white";
    ctx.font = "30px Arial";
    ctx.fillText("Score: " + score, 20, 40);
}

// LOOP
function gameLoop() {
    if (!gameRunning) return;
    update();
    draw();
    requestAnimationFrame(gameLoop);
}

// GAME OVER
function gameOver() {
    gameRunning = false;

    let meme = memes[Math.floor(Math.random() * memes.length)];

    document.getElementById("gameOverUI").innerHTML = `
        <h2>Game Over 💀 | Score: ${score}</h2>
        <img src="${meme}">
        <br><br>
        <button onclick="startGame()">Restart</button>
    `;

    document.getElementById("menu").style.display = "block";
}