// Matter.js モジュール
const { Engine, Render, Runner, World, Bodies, Events, Body, Composite } = Matter;

// ゲーム設定
const GAME_WIDTH = 500;
const GAME_HEIGHT = 700;
const WALL_THICKNESS = 10;
const DROP_LINE_Y = 100;

// 果物の定義（サイズと色）
const FRUITS = [
    { name: 'cherry', radius: 20, color: '#FF6B9D', emoji: '🍒', score: 1 },
    { name: 'strawberry', radius: 25, color: '#FF3838', emoji: '🍓', score: 3 },
    { name: 'grape', radius: 30, color: '#9D50BB', emoji: '🍇', score: 6 },
    { name: 'dekopon', radius: 35, color: '#FF9500', emoji: '🍊', score: 10 },
    { name: 'persimmon', radius: 40, color: '#FF6500', emoji: '🥭', score: 15 },
    { name: 'apple', radius: 45, color: '#FF3B30', emoji: '🍎', score: 21 },
    { name: 'pear', radius: 50, color: '#FFD93D', emoji: '🍐', score: 28 },
    { name: 'peach', radius: 55, color: '#FFB7C5', emoji: '🍑', score: 36 },
    { name: 'pineapple', radius: 60, color: '#FFD700', emoji: '🍍', score: 45 },
    { name: 'melon', radius: 65, color: '#7FFF00', emoji: '🍈', score: 55 },
    { name: 'watermelon', radius: 70, color: '#3DDC84', emoji: '🍉', score: 66 }
];

// ゲーム状態
let engine;
let render;
let runner;
let world;
let currentFruit = null;
let nextFruitType = 0;
let score = 0;
let highScore = 0;
let isGameOver = false;
let gameStarted = false;
let dropX = GAME_WIDTH / 2;
let canDrop = true;
let mergePairs = [];

// DOM要素
const canvas = document.getElementById('gameCanvas');
const nextFruitCanvas = document.getElementById('nextFruitCanvas');
const scoreElement = document.getElementById('score');
const highScoreElement = document.getElementById('highScore');
const finalScoreElement = document.getElementById('finalScore');
const gameOverElement = document.getElementById('gameOver');
const startBtn = document.getElementById('startBtn');
const restartBtn = document.getElementById('restartBtn');

// 初期化
function init() {
    // エンジンの作成
    engine = Engine.create();
    world = engine.world;
    world.gravity.y = 1;

    // レンダラーの作成
    render = Render.create({
        canvas: canvas,
        engine: engine,
        options: {
            width: GAME_WIDTH,
            height: GAME_HEIGHT,
            wireframes: false,
            background: '#FFF8E1'
        }
    });

    // 壁の作成
    const wallOptions = { isStatic: true, render: { fillStyle: '#8B4513' } };
    const ground = Bodies.rectangle(GAME_WIDTH / 2, GAME_HEIGHT - WALL_THICKNESS / 2, GAME_WIDTH, WALL_THICKNESS, wallOptions);
    const leftWall = Bodies.rectangle(WALL_THICKNESS / 2, GAME_HEIGHT / 2, WALL_THICKNESS, GAME_HEIGHT, wallOptions);
    const rightWall = Bodies.rectangle(GAME_WIDTH - WALL_THICKNESS / 2, GAME_HEIGHT / 2, WALL_THICKNESS, GAME_HEIGHT, wallOptions);

    World.add(world, [ground, leftWall, rightWall]);

    // デッドラインの描画
    Events.on(render, 'afterRender', () => {
        const context = render.context;
        context.strokeStyle = '#FF3B30';
        context.lineWidth = 2;
        context.setLineDash([5, 5]);
        context.beginPath();
        context.moveTo(WALL_THICKNESS, DROP_LINE_Y);
        context.lineTo(GAME_WIDTH - WALL_THICKNESS, DROP_LINE_Y);
        context.stroke();
        context.setLineDash([]);
    });

    Render.run(render);
    runner = Runner.create();
    Runner.run(runner, engine);

    // 衝突イベント
    Events.on(engine, 'collisionStart', handleCollision);

    // ハイスコアの読み込み
    highScore = parseInt(localStorage.getItem('watermelonHighScore') || '0');
    highScoreElement.textContent = highScore;

    // 次の果物を初期化
    nextFruitType = getRandomFruitType();
    drawNextFruit();
}

// ランダムな果物タイプを取得（最初の5種類のみ）
function getRandomFruitType() {
    return Math.floor(Math.random() * 5);
}

// 次の果物を描画
function drawNextFruit() {
    const ctx = nextFruitCanvas.getContext('2d');
    ctx.clearRect(0, 0, nextFruitCanvas.width, nextFruitCanvas.height);

    const fruit = FRUITS[nextFruitType];
    const scale = 25 / fruit.radius;
    const size = fruit.radius * scale;

    ctx.beginPath();
    ctx.arc(30, 30, size, 0, Math.PI * 2);
    ctx.fillStyle = fruit.color;
    ctx.fill();
    ctx.strokeStyle = '#333';
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.font = `${size * 1.5}px Arial`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(fruit.emoji, 30, 30);
}

// 果物を作成
function createFruit(x, y, type, isDynamic = true) {
    const fruitData = FRUITS[type];
    const fruit = Bodies.circle(x, y, fruitData.radius, {
        restitution: 0.3,
        friction: 0.5,
        density: 0.001,
        isStatic: !isDynamic,
        render: {
            fillStyle: fruitData.color,
            strokeStyle: '#333',
            lineWidth: 2
        }
    });

    fruit.fruitType = type;
    fruit.emoji = fruitData.emoji;
    fruit.merged = false;

    World.add(world, fruit);
    return fruit;
}

// ゲーム開始
function startGame() {
    if (gameStarted && !isGameOver) return;

    // リセット
    World.clear(world, false);
    Engine.clear(engine);

    init();

    score = 0;
    scoreElement.textContent = score;
    isGameOver = false;
    gameStarted = true;
    canDrop = true;
    gameOverElement.classList.add('hidden');
    startBtn.textContent = 'リスタート';

    // 最初の果物を作成
    createNextFruit();
}

// 次の果物を作成
function createNextFruit() {
    if (isGameOver) return;

    currentFruit = createFruit(dropX, 50, nextFruitType, false);
    nextFruitType = getRandomFruitType();
    drawNextFruit();
    canDrop = true;
}

// 果物を落とす
function dropFruit() {
    if (!gameStarted || isGameOver || !canDrop || !currentFruit) return;

    Body.setStatic(currentFruit, false);
    Body.setPosition(currentFruit, { x: dropX, y: 50 });
    currentFruit = null;
    canDrop = false;

    setTimeout(() => {
        if (!isGameOver) {
            createNextFruit();
        }
    }, 500);

    // ゲームオーバーチェック
    setTimeout(checkGameOver, 1000);
}

// マウス移動
canvas.addEventListener('mousemove', (e) => {
    if (!gameStarted || isGameOver || !currentFruit) return;

    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const fruitRadius = FRUITS[currentFruit.fruitType].radius;

    dropX = Math.max(WALL_THICKNESS + fruitRadius, Math.min(x, GAME_WIDTH - WALL_THICKNESS - fruitRadius));

    if (currentFruit && currentFruit.isStatic) {
        Body.setPosition(currentFruit, { x: dropX, y: 50 });
    }
});

// クリックで落とす
canvas.addEventListener('click', dropFruit);

// スペースキーで落とす
document.addEventListener('keydown', (e) => {
    if (e.code === 'Space') {
        e.preventDefault();
        dropFruit();
    }
});

// 衝突処理
function handleCollision(event) {
    const pairs = event.pairs;

    for (let pair of pairs) {
        const { bodyA, bodyB } = pair;

        if (bodyA.fruitType !== undefined && bodyB.fruitType !== undefined) {
            if (bodyA.fruitType === bodyB.fruitType && !bodyA.merged && !bodyB.merged) {
                // 同じ果物が衝突した場合
                if (bodyA.fruitType < FRUITS.length - 1) {
                    bodyA.merged = true;
                    bodyB.merged = true;

                    mergePairs.push({ bodyA, bodyB, type: bodyA.fruitType });
                }
            }
        }
    }
}

// マージ処理を更新ループで実行
Events.on(engine, 'afterUpdate', () => {
    // エモジを描画
    const bodies = Composite.allBodies(world);
    const context = render.context;

    for (let body of bodies) {
        if (body.emoji) {
            const pos = body.position;
            const radius = body.circleRadius;

            context.font = `${radius * 1.5}px Arial`;
            context.textAlign = 'center';
            context.textBaseline = 'middle';
            context.fillText(body.emoji, pos.x, pos.y);
        }
    }

    // マージ処理
    if (mergePairs.length > 0) {
        const pair = mergePairs.shift();
        const { bodyA, bodyB, type } = pair;

        // 新しい果物の位置（2つの果物の中間）
        const x = (bodyA.position.x + bodyB.position.x) / 2;
        const y = (bodyA.position.y + bodyB.position.y) / 2;

        // 古い果物を削除
        World.remove(world, bodyA);
        World.remove(world, bodyB);

        // 新しい果物を作成
        const newFruit = createFruit(x, y, type + 1, true);

        // スコア加算
        const points = FRUITS[type + 1].score;
        score += points;
        scoreElement.textContent = score;

        // ハイスコア更新
        if (score > highScore) {
            highScore = score;
            highScoreElement.textContent = highScore;
            localStorage.setItem('watermelonHighScore', highScore.toString());
        }
    }
});

// ゲームオーバーチェック
function checkGameOver() {
    if (isGameOver) return;

    const bodies = Composite.allBodies(world);

    for (let body of bodies) {
        if (body.fruitType !== undefined && !body.isStatic) {
            if (body.position.y - body.circleRadius < DROP_LINE_Y && body.speed < 0.1) {
                gameOver();
                return;
            }
        }
    }
}

// ゲームオーバー
function gameOver() {
    isGameOver = true;
    gameStarted = false;
    finalScoreElement.textContent = score;
    gameOverElement.classList.remove('hidden');
}

// イベントリスナー
startBtn.addEventListener('click', startGame);
restartBtn.addEventListener('click', startGame);

// 初期化
init();
