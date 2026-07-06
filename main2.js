const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

canvas.width = window.innerWidth;
canvas.height = window.innerHeight;

let player, obstacles, boosts, score, gameRunning;
let keys = {};

// Meme labels
let obstacleEmojis = ["💸","📱","⏰","🚗","😴","☔"];
let boostEmojis = ["🛡️","⚡","❤️"];

let gameOverTexts = [
    "Oops 😅",
    "Almost there!",
    "Try again 👍",
    "You got this 💪"
];

// START
function startGame() {
    player = {
        x: canvas.width / 2,
        y: canvas.height / 2,
        size: 26,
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
    player.x = Math.max(20, Math.min(canvas.width - 20, player.x));
    player.y = Math.max(20, Math.min(canvas.height - 20, player.y));

    // spawn obstacles
    if (Math.random() < 0.035) spawnObstacle();

    // spawn boosts
    if (Math.random() < 0.012) spawnBoost();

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
            if (b.type === "speed") {
                player.speed = 9;
                setTimeout(() => player.speed = 6, 3000);
            }
            if (b.type === "life") {
                score += 200;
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

    let o = {
        size: 22,
        emoji: obstacleEmojis[Math.floor(Math.random() * obstacleEmojis.length)]
    };

    if (side === 0) {
        o.x = Math.random() * canvas.width;
        o.y = 0;
        o.vx = (Math.random() - 0.5) * 4;
        o.vy = 3;
    }

    if (side === 1) {
        o.x = Math.random() * canvas.width;
        o.y = canvas.height;
        o.vx = (Math.random() - 0.5) * 4;
        o.vy = -3;
    }

    if (side === 2) {
        o.x = 0;
        o.y = Math.random() * canvas.height;
        o.vx = 3;
        o.vy = (Math.random() - 0.5) * 4;
    }

    if (side === 3) {
        o.x = canvas.width;
        o.y = Math.random() * canvas.height;
        o.vx = -3;
        o.vy = (Math.random() - 0.5) * 4;
    }

    obstacles.push(o);
}

// SPAWN BOOST
function spawnBoost() {
    let types = ["shield","speed","life"];

    boosts.push({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        size: 18,
        type: types[Math.floor(Math.random() * types.length)],
        emoji: boostEmojis[Math.floor(Math.random() * boostEmojis.length)]
    });
}

// DRAW
function draw() {
    ctx.fillStyle = "#0f2027";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // player
    ctx.font = "30px Arial";
    ctx.textAlign = "center";
    ctx.fillText("🙂", player.x, player.y);

    // obstacles
    ctx.font = "26px Arial";
    obstacles.forEach(o => {
        ctx.fillText(o.emoji, o.x, o.y);
    });

    // boosts
    boosts.forEach(b => {
        ctx.fillText(b.emoji, b.x, b.y);
    });

    // score
    ctx.textAlign = "left";
    ctx.font = "28px Arial";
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

    let text = gameOverTexts[Math.floor(Math.random() * gameOverTexts.length)];

    document.getElementById("gameOverUI").innerHTML = `
        <h2>${text} 💀</h2>
        <p>Score: ${score}</p>
        <br>
        <button onclick="startGame()">Restart</button>
    `;

    document.getElementById("menu").style.display = "block";
}