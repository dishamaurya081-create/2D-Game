if (document.documentElement.requestFullscreen) {
    document.documentElement.requestFullscreen();
}
const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

canvas.width = window.innerWidth;
canvas.height = window.innerHeight;

let player, obstacles, boosts, score, gameRunning;
let keys = {};
let gameTime = 0;
let maxTime = 5400;

let lastSound = null;

// 🎵 BG MUSIC
let bgMusic = new Audio("bgmusic.mp3");
bgMusic.loop = true;
bgMusic.volume = 0.4;

// 🎯 OBSTACLES
const obstacleTypes = [
    { 
        emoji: "📱", 
        meme: "distraction.jpg", 
        text: "Just 5 minutes… turned into your downfall 🤡", 
        sound: "bas_kar.mp3", 
    },
    { 
        emoji: "💸", 
        meme: "broke.jpg", 
        text: "Money left… and took your dignity with it 💀", 
        sound: "wah.mp3" ,
        
    },
    { 
        emoji: "⏰", 
        meme: "deadline.jpg", 
        text: "Deadline was there… you weren’t 😌", 
        sound: "ohno.mp3",
        
    },
    { 
        emoji: "😴", 
        meme: "sleepy.jpeg", 
        text: "Planned a short nap… woke up to failure 🤡", 
        sound: "faah.mp3" ,
        

    },
    { 
        emoji: "🚗", 
        meme: "traffic.jpg", 
        text: "You had speed… life had traffic 🚗💀", 
        sound: "hellnah.mp3" ,
        
    },
    { 
        emoji: "☔", 
        meme: "badluck.jpeg", 
        text: "Luck said: not today 😌", 
        sound: "ohmygod.mp3" ,
        
    }
];

// BOOSTERS
const boostTypes = [
    { emoji: "☕", type: "speed", sound: "fahh.mp3" },
    { emoji: "❤️", type: "life", sound: "pop.mp3" },
    { emoji: "🎧", type: "shield", sound: "power.mp3" }
];

// START
function startGame() {

    if (lastSound) {
        lastSound.pause();
        lastSound = null;
    }

    bgMusic.currentTime = 0;
    bgMusic.play().catch(()=>{});

    player = {
        x: canvas.width / 2,
        y: canvas.height / 2,
        size: 26,
        speed: 6,
        shield: false,
        shieldTime: 0,
        lives: 3
    };

    obstacles = [];
    boosts = [];
    score = 0;
    gameTime = 0;
    keys = {};
    gameRunning = true;

    document.getElementById("menu").style.display = "none";

    gameLoop();
}

window.startGame = startGame;

window.addEventListener("resize", () => {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
});

window.addEventListener("keydown", function(e) {
    // keys to block scrolling
    const keys = ["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", " "];

    if (keys.includes(e.key)) {
        e.preventDefault();
    }
});


// INPUT
document.addEventListener("keydown", e => keys[e.key] = true);
document.addEventListener("keyup", e => keys[e.key] = false);

// 🎨 YOUR BACKGROUND (UNCHANGED)
function getBackground() {

    let g = ctx.createLinearGradient(0, 0, 0, canvas.height);

    // 🌅 Dawn → Afternoon (0–30s)
    if (gameTime < 1800) {
        let t = gameTime / 1800;

        g.addColorStop(0, `rgb(${20 + t*200}, ${20 + t*150}, ${60 + t*100})`);
        g.addColorStop(1, `rgb(${100 + t*155}, ${50 + t*180}, ${0 + t*100})`);
    }

    // ☀️ Afternoon → Evening (30–45s)
    else if (gameTime < 2700) {
        let t = (gameTime - 1800) / 900;

        g.addColorStop(0, `rgb(${135 + t*120}, ${206 - t*80}, ${235 - t*120})`);
        g.addColorStop(1, `rgb(255, ${223 - t*120}, ${150 - t*100})`);
    }

    // 🌇 Evening → Night (45–60s)
    else if (gameTime < 3600) {
        let t = (gameTime - 2700) / 900;

        g.addColorStop(0, `rgb(${255 - t*180}, ${120 - t*100}, ${80 - t*50})`);
        g.addColorStop(1, `rgb(${200 - t*200}, ${80 - t*80}, ${0 + t*50})`);
    }

    // 🌙 Night → Dawn (60–90s)
    else {
        let t = (gameTime - 3600) / 1800;

        g.addColorStop(0, `rgb(${20 + t*50}, ${20 + t*50}, ${60 + t*80})`);
        g.addColorStop(1, `rgb(${0 + t*120}, ${0 + t*100}, ${40 + t*60})`);
    }

    return g;
}

// 🔊 BOOST SOUND
function playBoosterSound(src) {
    let s = new Audio(src);
    s.volume = 0.7;
    s.play();
}


// UPDATE
function update() {

    gameTime++;

    let difficulty = Math.floor(gameTime / 1800);
    let spawnRate = 0.02 + difficulty * 0.015;
    let speedBoost = difficulty * 0.7;

    if (keys["ArrowUp"] || keys["w"]) player.y -= player.speed;
    if (keys["ArrowDown"] || keys["s"]) player.y += player.speed;
    if (keys["ArrowLeft"] || keys["a"]) player.x -= player.speed;
    if (keys["ArrowRight"] || keys["d"]) player.x += player.speed;

    player.x = Math.max(20, Math.min(canvas.width - 20, player.x));
    player.y = Math.max(20, Math.min(canvas.height - 20, player.y));

    if (Math.random() < spawnRate) spawnObstacle(speedBoost);
    if (Math.random() < 0.005) spawnBoost();

    obstacles.forEach(o => {
        o.x += o.vx;
        o.y += o.vy;
    });

    // COLLISION
    for (let o of obstacles) {
        let dx = player.x - o.x;
        let dy = player.y - o.y;
        let dist = Math.sqrt(dx * dx + dy * dy);

        if (dist < player.size + o.size) {

            if (player.shield) {
                player.shield = false;
                continue;
            }

            player.lives--;

            if (player.lives <= 0) {
                gameOver(o);
                return;
            }

            player.x = canvas.width / 2;
            player.y = canvas.height / 2;
        }
    }

    // BOOSTS (FIXED LOOP)
    for (let i = boosts.length - 1; i >= 0; i--) {
        let b = boosts[i];

        b.lifeTime--;

        if (b.lifeTime <= 0) {
            boosts.splice(i, 1);
            continue;
        }

        let dx = player.x - b.x;
        let dy = player.y - b.y;
        let dist = Math.sqrt(dx * dx + dy * dy);

        if (dist < player.size + b.size) {

            if (b.type === "shield") {
                player.shield = true;
                player.shieldTime = 300;
                score += 20;
            }

            if (b.type === "speed") {
                player.speed = 10;
                setTimeout(() => player.speed = 6, 3000);
                score += 15;
            }

            if (b.type === "life" && player.lives < 3) {
                player.lives++;
                score += 25;
            }

            playBoosterSound(b.sound);

            boosts.splice(i, 1);
        }
    }

    if (player.shield) {
        player.shieldTime--;
        if (player.shieldTime <= 0) player.shield = false;
    }

    score++;

    if (gameTime >= maxTime) winGame();
}

// SPAWN
function spawnObstacle(speedBoost) {
    let side = Math.floor(Math.random() * 4);
    let type = obstacleTypes[Math.floor(Math.random() * obstacleTypes.length)];

    let speed = 3 + speedBoost;

    let o = { size: 22, emoji: type.emoji, meme: type.meme, text: type.text, sound: type.sound };

    if (side === 0) { o.x = Math.random()*canvas.width; o.y = 0; o.vy = speed; o.vx = (Math.random()-0.5)*4; }
    if (side === 1) { o.x = Math.random()*canvas.width; o.y = canvas.height; o.vy = -speed; o.vx = (Math.random()-0.5)*4; }
    if (side === 2) { o.x = 0; o.y = Math.random()*canvas.height; o.vx = speed; o.vy = (Math.random()-0.5)*4; }
    if (side === 3) { o.x = canvas.width; o.y = Math.random()*canvas.height; o.vx = -speed; o.vy = (Math.random()-0.5)*4; }

    obstacles.push(o);
}

function spawnBoost() {
    let type = boostTypes[Math.floor(Math.random() * boostTypes.length)];

    boosts.push({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        size: 18,
        type: type.type,
        emoji: type.emoji,
        sound: type.sound,
        lifeTime: 300
    });
}

// DRAW
function draw() {

    ctx.fillStyle = getBackground();
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.save();
    if (player.shield) {
        ctx.shadowColor = "cyan";
        ctx.shadowBlur = 25;
    }

    ctx.font = "42px Segoe UI Emoji";
    ctx.textAlign = "center";
    ctx.fillText("🙂", player.x, player.y);
    ctx.restore();

    ctx.font = "32px Segoe UI Emoji";
    obstacles.forEach(o => ctx.fillText(o.emoji, o.x, o.y));
    boosts.forEach(b => ctx.fillText(b.emoji, b.x, b.y));

    ctx.textAlign = "left";
    ctx.fillStyle = "white";
    ctx.font = "26px Arial";

    ctx.fillText("Score: " + score, 20, 40);
    ctx.fillText("❤️ Lives: " + player.lives, 20, 80);
    ctx.fillText("Time: " + Math.floor((maxTime - gameTime)/60), 20, 120);
}

// LOOP
function gameLoop() {
    if (!gameRunning) return;
    update();
    draw();
    requestAnimationFrame(gameLoop);
}

// WIN
function winGame() {
    gameRunning = false;
    bgMusic.pause();

    document.getElementById("menu").innerHTML = `
        <h2>You survived the chaos… for now 😏</h2>
        <p>Score: ${score}</p>
        <button onclick="startGame()">Play Again</button>
    `;
    document.getElementById("menu").style.display = "block";
}
// other functions...



// GAME OVER
function gameOver(o) {
    gameRunning = false;

    // STOP background music
    bgMusic.pause();

    // STOP any previous sound
    if (lastSound) {
        lastSound.pause();
        lastSound.currentTime = 0;
    }

    // PLAY trimmed meme sound
    lastSound = new Audio(o.sound);
    lastSound.volume = 1;
    lastSound.play().catch(()=>{});

    // SHOW UI
    document.getElementById("menu").innerHTML = `
        <h2>GAME OVER 💀</h2>
        <p>${o.text}</p>
        <p>Score: ${score}</p>
        <img src="${o.meme}">
        <br><br>
        <button onclick="startGame()">Play Again</button>
    `;

    document.getElementById("menu").style.display = "block";
}