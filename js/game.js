/* ============================================
   MathQuest — Логіка гри
   Математичний платформер на Canvas API
   ============================================ */

/* ============================================
   РОЗДІЛ 0: Допоміжні функції
   ============================================ */

/**
 * Генерує випадкове ціле число в діапазоні [min, max]
 */
function randomInt(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
}

/**
 * Перемішує масив (алгоритм Фішера-Йєтса)
 */
function shuffleArray(array) {
    const arr = [...array];
    for (let i = arr.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
}

/**
 * Форматує час у хвилини:секунди
 */
function formatTime(seconds) {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
}

/**
 * Завантажує дані з localStorage
 */
function loadFromStorage(key, defaultValue) {
    try {
        const data = localStorage.getItem(key);
        return data ? JSON.parse(data) : defaultValue;
    } catch (e) {
        console.warn('Помилка завантаження з localStorage:', e);
        return defaultValue;
    }
}

/**
 * Зберігає дані в localStorage
 */
function saveToStorage(key, value) {
    try {
        localStorage.setItem(key, JSON.stringify(value));
    } catch (e) {
        console.warn('Помилка збереження в localStorage:', e);
    }
}

/**
 * Показує toast-повідомлення
 */
function showToast(message, type = 'info') {
    // Видаляємо попередній toast
    const existingToast = document.querySelector('.toast');
    if (existingToast) existingToast.remove();

    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    toast.textContent = message;
    toast.style.cssText = `
        position: fixed;
        bottom: 20px;
        left: 50%;
        transform: translateX(-50%);
        padding: 12px 24px;
        border-radius: 8px;
        color: white;
        font-weight: 500;
        z-index: 10000;
        animation: fadeInUp 0.3s ease;
        background: ${type === 'warning' ? '#e17055' : type === 'success' ? '#00b894' : '#6c5ce7'};
    `;

    document.body.appendChild(toast);

    setTimeout(() => {
        toast.style.animation = 'fadeOut 0.3s ease';
        setTimeout(() => toast.remove(), 300);
    }, 3000);
}

/**
 * Створює ефект конфеті
 */
function createConfetti(count = 50) {
    const colors = ['#6c5ce7', '#00b894', '#fdcb6e', '#e17055', '#a29bfe', '#81ecec'];
    const container = document.body;

    for (let i = 0; i < count; i++) {
        const confetti = document.createElement('div');
        confetti.style.cssText = `
            position: fixed;
            width: ${randomInt(8, 12)}px;
            height: ${randomInt(8, 12)}px;
            background: ${colors[randomInt(0, colors.length - 1)]};
            left: ${randomInt(0, 100)}vw;
            top: -20px;
            opacity: ${Math.random() * 0.5 + 0.5};
            border-radius: ${Math.random() > 0.5 ? '50%' : '0'};
            z-index: 9999;
            pointer-events: none;
            animation: confettiFall ${randomInt(2, 4)}s linear forwards;
            animation-delay: ${Math.random() * 0.5}s;
        `;
        container.appendChild(confetti);
        setTimeout(() => confetti.remove(), 5000);
    }
}

// Додаємо CSS анімації для toast та confetti
const styleSheet = document.createElement('style');
styleSheet.textContent = `
    @keyframes fadeInUp {
        from { opacity: 0; transform: translateX(-50%) translateY(20px); }
        to { opacity: 1; transform: translateX(-50%) translateY(0); }
    }
    @keyframes fadeOut {
        from { opacity: 1; }
        to { opacity: 0; }
    }
    @keyframes confettiFall {
        0% { transform: translateY(0) rotate(0deg); opacity: 1; }
        100% { transform: translateY(100vh) rotate(720deg); opacity: 0; }
    }
    .shake {
        animation: shake 0.5s ease;
    }
    @keyframes shake {
        0%, 100% { transform: translateX(0); }
        25% { transform: translateX(-5px); }
        75% { transform: translateX(5px); }
    }
`;
document.head.appendChild(styleSheet);

/* ============================================
   РОЗДІЛ 1: Конфігурація та константи
   ============================================ */

const GAME_CONFIG = {
    // Розміри ігрового світу
    CANVAS_WIDTH: 960,
    CANVAS_HEIGHT: 540,
    TILE_SIZE: 40,

    // Фізика
    GRAVITY: 0.6,
    FRICTION: 0.85,
    MAX_FALL_SPEED: 12,

    // Гравець
    PLAYER: {
        WIDTH: 30,
        HEIGHT: 40,
        SPEED: 4.5,
        JUMP_FORCE: -11,
        COLOR: '#6c5ce7',
        INITIAL_LIVES: 3
    },

    // Монети
    COIN: {
        SIZE: 20,
        POINTS: 50,
        COLOR: '#fdcb6e'
    },

    // Ворог
    ENEMY: {
        WIDTH: 30,
        HEIGHT: 30,
        SPEED: 1.5,
        COLOR: '#e17055'
    },

    // Математичні ворота
    GATE: {
        WIDTH: 40,
        HEIGHT: 80,
        COLOR_CLOSED: '#e17055',
        COLOR_OPEN: '#00b894'
    },

    // Шипи
    SPIKE: {
        WIDTH: 40,
        HEIGHT: 20,
        COLOR: '#e74c3c'
    },

    // Фінішний прапор
    FINISH: {
        WIDTH: 40,
        HEIGHT: 60,
        COLOR: '#00b894'
    },

    // Бонус за правильну відповідь
    CORRECT_ANSWER_BONUS: 200,
    // Штраф за неправильну відповідь
    WRONG_ANSWER_PENALTY: 100
};

/* ============================================
   РОЗДІЛ 2: Генератор математичних задач
   ============================================ */

const MathProblemGenerator = {
    generate(difficulty) {
        const generators = {
            easy: [
                this.addition,
                this.subtraction,
                this.simpleMultiplication,
                this.simpleEquation
            ],
            medium: [
                this.multiplication,
                this.fractions,
                this.percentages,
                this.linearEquation,
                this.simpleSequence
            ],
            hard: [
                this.complexEquation,
                this.quadraticEquation,
                this.hardPercentages,
                this.complexSequence,
                this.complexFractions
            ]
        };

        const pool = generators[difficulty] || generators.easy;
        const generator = pool[Math.floor(Math.random() * pool.length)];
        return generator.call(this);
    },

    addition() {
        const a = randomInt(10, 99);
        const b = randomInt(10, 99);
        const answer = a + b;
        return {
            question: `${a} + ${b} = ?`,
            answer: answer,
            options: this._generateOptions(answer),
            hint: `Додайте ${a} та ${b}: ${a} + ${b} = ${answer}`,
            type: 'Додавання'
        };
    },

    subtraction() {
        const a = randomInt(30, 99);
        const b = randomInt(10, a);
        const answer = a - b;
        return {
            question: `${a} − ${b} = ?`,
            answer: answer,
            options: this._generateOptions(answer),
            hint: `Відніміть ${b} від ${a}: ${a} − ${b} = ${answer}`,
            type: 'Віднімання'
        };
    },

    simpleMultiplication() {
        const a = randomInt(2, 9);
        const b = randomInt(2, 9);
        const answer = a * b;
        return {
            question: `${a} × ${b} = ?`,
            answer: answer,
            options: this._generateOptions(answer),
            hint: `Помножте ${a} на ${b}: ${a} × ${b} = ${answer}`,
            type: 'Множення'
        };
    },

    simpleEquation() {
        const x = randomInt(1, 20);
        const b = randomInt(1, 15);
        const result = x + b;
        return {
            question: `x + ${b} = ${result}\nx = ?`,
            answer: x,
            options: this._generateOptions(x),
            hint: `Перенесіть ${b} в праву частину зі зміною знаку:\nx = ${result} − ${b} = ${x}`,
            type: 'Просте рівняння'
        };
    },

    multiplication() {
        const a = randomInt(11, 25);
        const b = randomInt(3, 12);
        const answer = a * b;
        return {
            question: `${a} × ${b} = ?`,
            answer: answer,
            options: this._generateOptions(answer),
            hint: `${a} × ${b} = ${answer}`,
            type: 'Множення'
        };
    },

    fractions() {
        const denoms = [2, 3, 4, 5, 6, 8];
        const d1 = denoms[randomInt(0, denoms.length - 1)];
        const d2 = denoms[randomInt(0, denoms.length - 1)];
        const n1 = randomInt(1, d1 - 1);
        const n2 = randomInt(1, d2 - 1);

        const lcd = this._lcm(d1, d2);
        const answerNum = n1 * (lcd / d1) + n2 * (lcd / d2);
        const gcd = this._gcd(answerNum, lcd);
        const simplifiedNum = answerNum / gcd;
        const simplifiedDen = lcd / gcd;

        let answerStr, answerVal;
        if (simplifiedDen === 1) {
            answerStr = `${simplifiedNum}`;
            answerVal = simplifiedNum;
        } else {
            answerStr = `${simplifiedNum}/${simplifiedDen}`;
            answerVal = simplifiedNum / simplifiedDen;
        }

        return {
            question: `${n1}/${d1} + ${n2}/${d2} = ?`,
            answer: answerStr,
            answerNumeric: answerVal,
            options: this._generateFractionOptions(simplifiedNum, simplifiedDen),
            hint: `Спільний знаменник: ${lcd}\nСума: ${answerNum}/${lcd} = ${answerStr}`,
            type: 'Дроби',
            isFraction: true
        };
    },

    percentages() {
        const percent = [10, 15, 20, 25, 30, 50][randomInt(0, 5)];
        const number = randomInt(2, 20) * 10;
        const answer = (percent / 100) * number;
        return {
            question: `${percent}% від ${number} = ?`,
            answer: answer,
            options: this._generateOptions(answer),
            hint: `${percent}% = ${percent}/100 = ${percent / 100}\n${percent / 100} × ${number} = ${answer}`,
            type: 'Відсотки'
        };
    },

    linearEquation() {
        const a = randomInt(2, 7);
        const x = randomInt(1, 15);
        const b = randomInt(1, 20);
        const result = a * x + b;
        return {
            question: `${a}x + ${b} = ${result}\nx = ?`,
            answer: x,
            options: this._generateOptions(x),
            hint: `${a}x = ${result} − ${b}\nx = ${result - b} ÷ ${a} = ${x}`,
            type: 'Лінійне рівняння'
        };
    },

    simpleSequence() {
        const start = randomInt(1, 10);
        const step = randomInt(2, 8);
        const seq = [];
        for (let i = 0; i < 4; i++) {
            seq.push(start + step * i);
        }
        const answer = start + step * 4;
        return {
            question: `${seq.join(', ')}, ?\nЗнайдіть наступне число`,
            answer: answer,
            options: this._generateOptions(answer),
            hint: `Арифметична прогресія з кроком ${step}:\n${seq[3]} + ${step} = ${answer}`,
            type: 'Послідовність'
        };
    },

    complexEquation() {
        const a = randomInt(2, 5);
        const b = randomInt(2, 6);
        const x = randomInt(1, 10);
        const c = randomInt(1, 3);
        const result = a * x + b - c * x;
        const coef = a - c;
        return {
            question: `${a}x + ${b} − ${c}x = ${result}\nx = ?`,
            answer: x,
            options: this._generateOptions(x),
            hint: `Зведемо подібні:\n${coef}x + ${b} = ${result}\nx = ${x}`,
            type: 'Рівняння'
        };
    },

    quadraticEquation() {
        const x1 = randomInt(1, 8);
        const x2 = randomInt(1, 8);
        const bCoef = -(x1 + x2);
        const cCoef = x1 * x2;
        const answer = Math.min(x1, x2);

        const bStr = bCoef >= 0 ? `+ ${bCoef}` : `− ${Math.abs(bCoef)}`;
        const cStr = cCoef >= 0 ? `+ ${cCoef}` : `− ${Math.abs(cCoef)}`;

        return {
            question: `x² ${bStr}x ${cStr} = 0\nМенший корінь = ?`,
            answer: answer,
            options: this._generateOptions(answer, true),
            hint: `Корені: x₁ = ${x1}, x₂ = ${x2}\nМенший корінь: ${answer}`,
            type: 'Квадратне рівняння'
        };
    },

    hardPercentages() {
        const original = randomInt(5, 30) * 10;
        const percent = [12, 15, 18, 22, 35, 45][randomInt(0, 5)];
        const answer = Math.round((percent / 100) * original * 10) / 10;

        return {
            question: `Знайдіть ${percent}% від ${original}`,
            answer: answer,
            options: this._generateOptions(answer),
            hint: `${original} × ${percent}/100 = ${answer}`,
            type: 'Складні відсотки'
        };
    },

    complexSequence() {
        const start = randomInt(1, 4);
        const ratio = randomInt(2, 4);
        const seq = [];
        for (let i = 0; i < 4; i++) {
            seq.push(start * Math.pow(ratio, i));
        }
        const answer = start * Math.pow(ratio, 4);
        return {
            question: `${seq.join(', ')}, ?\nЗнайдіть наступне число`,
            answer: answer,
            options: this._generateOptions(answer),
            hint: `Геометрична прогресія з множником ${ratio}:\n${seq[3]} × ${ratio} = ${answer}`,
            type: 'Послідовність'
        };
    },

    complexFractions() {
        const d1 = randomInt(2, 6);
        const d2 = randomInt(2, 6);
        const n1 = randomInt(1, d1 * 2);
        const n2 = randomInt(1, d2 - 1);

        const lcd = this._lcm(d1, d2);
        const answerNum = n1 * (lcd / d1) - n2 * (lcd / d2);
        const gcd = this._gcd(Math.abs(answerNum), lcd);
        const sNum = answerNum / gcd;
        const sDen = lcd / gcd;

        let answerStr;
        if (sDen === 1) answerStr = `${sNum}`;
        else answerStr = `${sNum}/${sDen}`;

        return {
            question: `${n1}/${d1} − ${n2}/${d2} = ?`,
            answer: answerStr,
            answerNumeric: sNum / sDen,
            options: this._generateFractionOptions(sNum, sDen),
            hint: `Спільний знаменник: ${lcd}\nРізниця: ${answerNum}/${lcd} = ${answerStr}`,
            type: 'Дроби',
            isFraction: true
        };
    },

    _generateOptions(correct, allowNegative = false) {
        const options = new Set();
        options.add(correct);

        while (options.size < 4) {
            let offset = randomInt(1, Math.max(5, Math.abs(Math.floor(correct * 0.3))));
            let wrong = correct + (Math.random() > 0.5 ? offset : -offset);
            if (!allowNegative && wrong < 0) wrong = correct + offset;
            if (wrong !== correct) options.add(wrong);
        }

        return shuffleArray([...options]);
    },

    _generateFractionOptions(num, den) {
        const options = new Set();
        const correct = den === 1 ? `${num}` : `${num}/${den}`;
        options.add(correct);

        while (options.size < 4) {
            const nOff = randomInt(-3, 3) || 1;
            const newNum = num + nOff;
            if (newNum <= 0) continue;
            const opt = den === 1 ? `${newNum}` : `${newNum}/${den}`;
            options.add(opt);
        }

        return shuffleArray([...options]);
    },

    _gcd(a, b) {
        a = Math.abs(a);
        b = Math.abs(b);
        while (b) {
            [a, b] = [b, a % b];
        }
        return a;
    },

    _lcm(a, b) {
        return Math.abs(a * b) / this._gcd(a, b);
    }
};

/* ============================================
   РОЗДІЛ 3: Визначення рівнів
   ============================================ */

const LEVELS = [
    {
        name: 'Перші кроки',
        map: [
            '........................................',
            '........................................',
            '........................................',
            '..P..........C...C..........C...........',
            '..###........###.###.......###..........',
            '.........C..................C...........',
            '........###...........G...###...........',
            '...............###...###................',
            '.....C.............................C..F.',
            '....###..E.......E............C...####..',
            '..........###.......###.......###.......',
            '....................C...................',
            '########################################',
        ],
        background: '#1a1a2e',
        music: null,
        gatesCount: 1
    },
    {
        name: 'Шлях знань',
        map: [
            '........................................',
            '..........................C.C...........',
            '.........................#####..........',
            '..P.....C.....C.......................F.',
            '..##...###...###...G..............#####.',
            '.....................##...C.............',
            '..........E..........####...............',
            '.........####...............G...........',
            '...C.........................##.........',
            '..###......S....C......E...........C....',
            '.........#####.###....###.........###...',
            '........................................',
            '########################################',
        ],
        background: '#162447',
        music: null,
        gatesCount: 2
    },
    {
        name: 'Випробування',
        map: [
            '........................................',
            '........................................',
            '........C.C.C...........................',
            '..P....#######..........................',
            '..##.............C.....G..........C.C...',
            '.................##..###.........####...',
            '......E............................E....',
            '.....####.....S......C.....G............',
            '..............###...####..###...........',
            '...C.....E....................C...E..F..',
            '..###...####..........S.......#..####...',
            '....................####..####..........',
            '########################################',
        ],
        background: '#1a1a2e',
        music: null,
        gatesCount: 2
    }
];

/* ============================================
   РОЗДІЛ 4: Парсер рівнів
   ============================================ */

const LevelParser = {
    parse(levelData) {
        const map = levelData.map;
        const tileSize = GAME_CONFIG.TILE_SIZE;
        const result = {
            platforms: [],
            coins: [],
            enemies: [],
            gates: [],
            spikes: [],
            finish: null,
            playerStart: { x: 80, y: 200 },
            width: 0,
            height: map.length * tileSize
        };

        let maxWidth = 0;

        for (let row = 0; row < map.length; row++) {
            const line = map[row];
            if (line.length > maxWidth) maxWidth = line.length;

            for (let col = 0; col < line.length; col++) {
                const char = line[col];
                const x = col * tileSize;
                const y = row * tileSize;

                switch (char) {
                    case '#':
                        result.platforms.push({
                            x, y,
                            width: tileSize,
                            height: tileSize,
                            type: 'solid'
                        });
                        break;

                    case '-':
                        result.platforms.push({
                            x, y,
                            width: tileSize,
                            height: tileSize / 4,
                            type: 'thin'
                        });
                        break;

                    case 'P':
                        result.playerStart = { x: x + 5, y: y - GAME_CONFIG.PLAYER.HEIGHT };
                        break;

                    case 'C':
                        result.coins.push({
                            x: x + tileSize / 2,
                            y: y + tileSize / 2,
                            size: GAME_CONFIG.COIN.SIZE,
                            collected: false,
                            animPhase: Math.random() * Math.PI * 2
                        });
                        break;

                    case 'E':
                        result.enemies.push({
                            x, y: y - GAME_CONFIG.ENEMY.HEIGHT + tileSize,
                            width: GAME_CONFIG.ENEMY.WIDTH,
                            height: GAME_CONFIG.ENEMY.HEIGHT,
                            speed: GAME_CONFIG.ENEMY.SPEED,
                            direction: 1,
                            startX: x - tileSize * 2,
                            endX: x + tileSize * 3,
                            alive: true,
                            animPhase: 0
                        });
                        break;

                    case 'G':
                        result.gates.push({
                            x, y: y - GAME_CONFIG.GATE.HEIGHT + tileSize,
                            width: GAME_CONFIG.GATE.WIDTH,
                            height: GAME_CONFIG.GATE.HEIGHT,
                            open: false,
                            solved: false,
                            animPhase: 0
                        });
                        break;

                    case 'S':
                        result.spikes.push({
                            x, y: y + tileSize - GAME_CONFIG.SPIKE.HEIGHT,
                            width: GAME_CONFIG.SPIKE.WIDTH,
                            height: GAME_CONFIG.SPIKE.HEIGHT
                        });
                        break;

                    case 'F':
                        result.finish = {
                            x, y: y - GAME_CONFIG.FINISH.HEIGHT + tileSize,
                            width: GAME_CONFIG.FINISH.WIDTH,
                            height: GAME_CONFIG.FINISH.HEIGHT
                        };
                        break;
                }
            }
        }

        result.width = maxWidth * tileSize;
        return result;
    }
};

/* ============================================
   РОЗДІЛ 5: Головний ігровий об'єкт
   ============================================ */

const Game = {
    state: 'menu',
    difficulty: 'easy',
    currentLevel: 0,

    player: null,
    levelData: null,
    camera: { x: 0, y: 0 },

    score: 0,
    coins: 0,
    lives: 3,
    timer: 0,
    timerInterval: null,
    mathCorrect: 0,
    mathTotal: 0,

    canvas: null,
    ctx: null,
    animationId: null,

    keys: {},
    mobileInput: { left: false, right: false, jump: false },

    soundEnabled: true,

    currentGate: null,
    currentProblem: null,

    init() {
        this.canvas = document.getElementById('gameCanvas');
        if (!this.canvas) {
            console.error('Canvas не знайдено!');
            return;
        }

        this.ctx = this.canvas.getContext('2d');
        this.setupEventListeners();
        this.setupUI();
        this.loadProgress();
        
        console.log('MathQuest ініціалізовано!');
    },

    setupUI() {
        // Кнопки складності
        document.querySelectorAll('.difficulty-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                this.difficulty = btn.dataset.difficulty;
                document.querySelectorAll('.difficulty-btn').forEach(b => b.classList.remove('selected'));
                btn.classList.add('selected');
                this.showLevelSelect();
            });
        });

        // Кнопки панелі інструментів
        const btnInstructions = document.getElementById('btnInstructions');
        const btnRestart = document.getElementById('btnRestart');
        const btnPause = document.getElementById('btnPause');
        const btnSound = document.getElementById('btnSound');

        if (btnInstructions) {
            btnInstructions.addEventListener('click', () => this.showInstructions());
        }

        if (btnRestart) {
            btnRestart.addEventListener('click', () => {
                if (this.state === 'playing' || this.state === 'paused') {
                    this.startLevel(this.currentLevel);
                }
            });
        }

        if (btnPause) {
            btnPause.addEventListener('click', () => this.togglePause());
        }

        if (btnSound) {
            btnSound.addEventListener('click', () => {
                this.soundEnabled = !this.soundEnabled;
                const soundIcon = document.getElementById('soundIcon');
                if (soundIcon) soundIcon.textContent = this.soundEnabled ? '🔊' : '🔇';
            });
        }

        // Кнопки Game Over
        const goRetry = document.getElementById('goRetry');
        const goNextLevel = document.getElementById('goNextLevel');
        const goMenu = document.getElementById('goMenu');

        if (goRetry) goRetry.addEventListener('click', () => {
            this.hideGameOver();
            this.startLevel(this.currentLevel);
        });

        if (goNextLevel) goNextLevel.addEventListener('click', () => {
            this.hideGameOver();
            if (this.currentLevel + 1 < LEVELS.length) {
                this.startLevel(this.currentLevel + 1);
            } else {
                this.showMenu();
            }
        });

        if (goMenu) goMenu.addEventListener('click', () => {
            this.hideGameOver();
            this.showMenu();
        });

        // Інструкції
        const instructionsClose = document.getElementById('instructionsClose');
        const instructionsStart = document.getElementById('instructionsStart');

        if (instructionsClose) {
            instructionsClose.addEventListener('click', () => this.hideInstructions());
        }

        if (instructionsStart) {
            instructionsStart.addEventListener('click', () => this.hideInstructions());
        }

        // Математичні ворота
        const mathSubmit = document.getElementById('mathSubmit');
        if (mathSubmit) {
            mathSubmit.addEventListener('click', () => this.submitMathAnswer());
        }

        const mathSkip = document.getElementById('mathSkip');
        if (mathSkip) {
            mathSkip.addEventListener('click', () => this.skipMathQuestion());
        }
    },

    setupEventListeners() {
        document.addEventListener('keydown', (e) => {
            this.keys[e.key] = true;

            if (e.key === 'p' || e.key === 'P' || e.key === 'з' || e.key === 'З') {
                this.togglePause();
            }
            if (e.key === 'r' || e.key === 'R' || e.key === 'к' || e.key === 'К') {
                if (this.state === 'playing' || this.state === 'paused') {
                    this.startLevel(this.currentLevel);
                }
            }

            if (e.key === 'Enter' && this.state === 'mathQuestion') {
                this.submitMathAnswer();
            }

            if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' '].includes(e.key)) {
                if (this.state === 'playing') {
                    e.preventDefault();
                }
            }
        });

        document.addEventListener('keyup', (e) => {
            this.keys[e.key] = false;
        });

        this.setupMobileControls();

        window.addEventListener('resize', () => this.resizeCanvas());
        this.resizeCanvas();
    },

    setupMobileControls() {
        const mobileLeft = document.getElementById('mobileLeft');
        const mobileRight = document.getElementById('mobileRight');
        const mobileJump = document.getElementById('mobileJump');

        if (!mobileLeft) return;

        const addTouchEvents = (btn, key) => {
            btn.addEventListener('touchstart', (e) => {
                e.preventDefault();
                this.mobileInput[key] = true;
            });
            btn.addEventListener('touchend', (e) => {
                e.preventDefault();
                this.mobileInput[key] = false;
            });
            btn.addEventListener('touchcancel', () => {
                this.mobileInput[key] = false;
            });
            btn.addEventListener('mousedown', () => { this.mobileInput[key] = true; });
            btn.addEventListener('mouseup', () => { this.mobileInput[key] = false; });
            btn.addEventListener('mouseleave', () => { this.mobileInput[key] = false; });
        };

        addTouchEvents(mobileLeft, 'left');
        addTouchEvents(mobileRight, 'right');
        addTouchEvents(mobileJump, 'jump');
    },

    resizeCanvas() {
        if (this.canvas) {
            this.canvas.width = GAME_CONFIG.CANVAS_WIDTH;
            this.canvas.height = GAME_CONFIG.CANVAS_HEIGHT;
        }
    },

    showMenu() {
        this.state = 'menu';
        this.stopGameLoop();
        this.stopTimer();

        const difficultySelect = document.getElementById('difficultySelect');
        const gameArea = document.getElementById('gameArea');
        const btnRestart = document.getElementById('btnRestart');
        const btnPause = document.getElementById('btnPause');
        const levelSelect = document.getElementById('levelSelect');

        if (difficultySelect) difficultySelect.style.display = 'block';
        if (gameArea) gameArea.style.display = 'none';
        if (btnRestart) btnRestart.disabled = true;
        if (btnPause) btnPause.disabled = true;

        document.querySelectorAll('.difficulty-btn').forEach(b => b.classList.remove('selected'));
        if (levelSelect) levelSelect.style.display = 'none';
    },

    showLevelSelect() {
        const levelSelect = document.getElementById('levelSelect');
        const levelButtons = document.getElementById('levelButtons');
        
        if (!levelSelect || !levelButtons) return;
        
        levelSelect.style.display = 'block';
        levelButtons.innerHTML = '';

        const completedLevels = loadFromStorage('mathquest-completed-levels', []);

        for (let i = 0; i < LEVELS.length; i++) {
            const btn = document.createElement('button');
            btn.className = 'level-btn';
            btn.textContent = i + 1;
            btn.title = LEVELS[i].name;

            const isUnlocked = i === 0 || completedLevels.includes(i - 1);
            const isCompleted = completedLevels.includes(i);

            if (isCompleted) btn.classList.add('completed');
            if (!isUnlocked) btn.disabled = true;

            btn.addEventListener('click', () => {
                if (isUnlocked) this.startLevel(i);
            });

            levelButtons.appendChild(btn);
        }
    },

    showInstructions() {
        const overlay = document.getElementById('instructionsOverlay');
        if (overlay) overlay.style.display = 'flex';
        if (this.state === 'playing') this.pause();
    },

    hideInstructions() {
        const overlay = document.getElementById('instructionsOverlay');
        if (overlay) overlay.style.display = 'none';
        if (this.state === 'paused') this.resume();
    },

    togglePause() {
        if (this.state === 'playing') {
            this.pause();
        } else if (this.state === 'paused') {
            this.resume();
        }
    },

    pause() {
        this.state = 'paused';
        this.stopTimer();
        const btnPause = document.getElementById('btnPause');
        if (btnPause) btnPause.innerHTML = '<span>▶️</span> Грати';
        this.showGameMessage('⏸️ Пауза', 'Натисніть P або кнопку для продовження', null);
    },

    resume() {
        this.state = 'playing';
        this.startTimer();
        const btnPause = document.getElementById('btnPause');
        if (btnPause) btnPause.innerHTML = '<span>⏸️</span> Пауза';
        this.hideGameMessage();
    },

    startLevel(levelIndex) {
        this.currentLevel = levelIndex;
        this.state = 'playing';

        const level = LEVELS[levelIndex];
        this.levelData = LevelParser.parse(level);

        this.player = {
            x: this.levelData.playerStart.x,
            y: this.levelData.playerStart.y,
            width: GAME_CONFIG.PLAYER.WIDTH,
            height: GAME_CONFIG.PLAYER.HEIGHT,
            vx: 0,
            vy: 0,
            onGround: false,
            facingRight: true,
            animFrame: 0,
            animTimer: 0,
            invincible: false,
            invincibleTimer: 0,
            blinkTimer: 0
        };

        this.score = 0;
        this.coins = 0;
        this.lives = GAME_CONFIG.PLAYER.INITIAL_LIVES;
        this.timer = 0;
        this.mathCorrect = 0;
        this.mathTotal = 0;
        this.camera = { x: 0, y: 0 };

        this.keys = {};
        this.mobileInput = { left: false, right: false, jump: false };

        this.updateHUD();
        
        const difficultySelect = document.getElementById('difficultySelect');
        const gameArea = document.getElementById('gameArea');
        const hudLevel = document.getElementById('hudLevel');
        const btnRestart = document.getElementById('btnRestart');
        const btnPause = document.getElementById('btnPause');

        if (difficultySelect) difficultySelect.style.display = 'none';
        if (gameArea) gameArea.style.display = 'block';
        if (hudLevel) hudLevel.textContent = levelIndex + 1;
        if (btnRestart) btnRestart.disabled = false;
        if (btnPause) {
            btnPause.disabled = false;
            btnPause.innerHTML = '<span>⏸️</span> Пауза';
        }

        this.hideGameMessage();
        this.hideGameOver();

        this.startTimer();
        this.startGameLoop();
    },

    startTimer() {
        this.stopTimer();
        this.timerInterval = setInterval(() => {
            if (this.state === 'playing') {
                this.timer++;
                const hudTimer = document.getElementById('hudTimer');
                if (hudTimer) hudTimer.textContent = formatTime(this.timer);
            }
        }, 1000);
    },

    stopTimer() {
        if (this.timerInterval) {
            clearInterval(this.timerInterval);
            this.timerInterval = null;
        }
    },

    updateHUD() {
        let livesStr = '';
        for (let i = 0; i < this.lives; i++) livesStr += '❤️';
        for (let i = this.lives; i < GAME_CONFIG.PLAYER.INITIAL_LIVES; i++) livesStr += '🖤';
        
        const hudLives = document.getElementById('hudLives');
        const hudScore = document.getElementById('hudScore');
        const hudCoins = document.getElementById('hudCoins');
        const hudCorrect = document.getElementById('hudCorrect');
        const hudTotal = document.getElementById('hudTotal');

        if (hudLives) hudLives.textContent = livesStr;
        if (hudScore) hudScore.textContent = this.score;
        if (hudCoins) hudCoins.textContent = this.coins;
        if (hudCorrect) hudCorrect.textContent = this.mathCorrect;
        if (hudTotal) hudTotal.textContent = this.mathTotal;
    },

    loadProgress() {
        // Рекорди читаються при потребі
    },

    saveRecord() {
        const records = loadFromStorage('mathquest-records', []);
        records.push({
            level: this.currentLevel + 1,
            score: this.score,
            time: formatTime(this.timer),
            date: new Date().toLocaleDateString('uk-UA'),
            difficulty: this.difficulty,
            correct: this.mathCorrect,
            total: this.mathTotal
        });
        records.sort((a, b) => b.score - a.score);
        saveToStorage('mathquest-records', records.slice(0, 10));
    },

    markLevelCompleted(levelIndex) {
        const completed = loadFromStorage('mathquest-completed-levels', []);
        if (!completed.includes(levelIndex)) {
            completed.push(levelIndex);
            saveToStorage('mathquest-completed-levels', completed);
        }
    },

    showGameMessage(title, text, btnText) {
        const msg = document.getElementById('gameMessage');
        const messageTitle = document.getElementById('messageTitle');
        const messageText = document.getElementById('messageText');
        const btn = document.getElementById('messageBtn');

        if (messageTitle) messageTitle.textContent = title;
        if (messageText) messageText.textContent = text;

        if (btn) {
            if (btnText) {
                btn.textContent = btnText;
                btn.style.display = 'inline-flex';
            } else {
                btn.style.display = 'none';
            }
        }
        if (msg) msg.style.display = 'block';
    },

    hideGameMessage() {
        const msg = document.getElementById('gameMessage');
        if (msg) msg.style.display = 'none';
    },

    startGameLoop() {
        this.stopGameLoop();
        const loop = () => {
            if (this.state === 'playing') {
                this.update();
                this.render();
            } else if (this.state === 'paused') {
                this.render();
            }
            this.animationId = requestAnimationFrame(loop);
        };
        this.animationId = requestAnimationFrame(loop);
    },

    stopGameLoop() {
        if (this.animationId) {
            cancelAnimationFrame(this.animationId);
            this.animationId = null;
        }
    },

    update() {
        this.updatePlayer();
        this.updateEnemies();
        this.updateCoins();
        this.updateCamera();
        this.checkGates();
        this.checkSpikes();
        this.checkFinish();
        this.updateInvincibility();
    },

    updatePlayer() {
        const p = this.player;
        const cfg = GAME_CONFIG.PLAYER;

        let moveLeft = this.keys['ArrowLeft'] || this.keys['a'] || this.keys['A'] ||
                       this.keys['ф'] || this.keys['Ф'] || this.mobileInput.left;
        let moveRight = this.keys['ArrowRight'] || this.keys['d'] || this.keys['D'] ||
                        this.keys['в'] || this.keys['В'] || this.mobileInput.right;
        let jumpPressed = this.keys['ArrowUp'] || this.keys['w'] || this.keys['W'] ||
                          this.keys[' '] || this.keys['ц'] || this.keys['Ц'] || this.mobileInput.jump;

        if (moveLeft) {
            p.vx = -cfg.SPEED;
            p.facingRight = false;
        } else if (moveRight) {
            p.vx = cfg.SPEED;
            p.facingRight = true;
        } else {
            p.vx *= GAME_CONFIG.FRICTION;
            if (Math.abs(p.vx) < 0.1) p.vx = 0;
        }

        if (jumpPressed && p.onGround) {
            p.vy = cfg.JUMP_FORCE;
            p.onGround = false;
        }

        p.vy += GAME_CONFIG.GRAVITY;
        if (p.vy > GAME_CONFIG.MAX_FALL_SPEED) {
            p.vy = GAME_CONFIG.MAX_FALL_SPEED;
        }

        p.x += p.vx;
        this.resolveCollisionsX();

        p.y += p.vy;
        p.onGround = false;
        this.resolveCollisionsY();

        if (p.x < 0) p.x = 0;
        if (p.x + p.width > this.levelData.width) {
            p.x = this.levelData.width - p.width;
        }

        if (p.y > this.levelData.height + 100) {
            this.loseLife();
        }

        if (Math.abs(p.vx) > 0.5) {
            p.animTimer++;
            if (p.animTimer > 8) {
                p.animTimer = 0;
                p.animFrame = (p.animFrame + 1) % 4;
            }
        } else {
            p.animFrame = 0;
            p.animTimer = 0;
        }
    },

    resolveCollisionsX() {
        const p = this.player;
        for (const platform of this.levelData.platforms) {
            if (this.rectCollision(p, platform)) {
                if (platform.type === 'thin') continue;

                if (p.vx > 0) {
                    p.x = platform.x - p.width;
                } else if (p.vx < 0) {
                    p.x = platform.x + platform.width;
                }
                p.vx = 0;
            }
        }

        for (const gate of this.levelData.gates) {
            if (!gate.open && this.rectCollision(p, gate)) {
                if (p.vx > 0) {
                    p.x = gate.x - p.width;
                } else if (p.vx < 0) {
                    p.x = gate.x + gate.width;
                }
                p.vx = 0;
            }
        }
    },

    resolveCollisionsY() {
        const p = this.player;
        for (const platform of this.levelData.platforms) {
            if (this.rectCollision(p, platform)) {
                if (platform.type === 'thin') {
                    if (p.vy > 0 && p.y + p.height - p.vy <= platform.y + 2) {
                        p.y = platform.y - p.height;
                        p.vy = 0;
                        p.onGround = true;
                    }
                } else {
                    if (p.vy > 0) {
                        p.y = platform.y - p.height;
                        p.vy = 0;
                        p.onGround = true;
                    } else if (p.vy < 0) {
                        p.y = platform.y + platform.height;
                        p.vy = 0;
                    }
                }
            }
        }
    },

    rectCollision(a, b) {
        return a.x < b.x + b.width &&
               a.x + a.width > b.x &&
               a.y < b.y + b.height &&
               a.y + a.height > b.y;
    },

    circleRectCollision(circle, rect) {
        const closestX = Math.max(rect.x, Math.min(circle.x, rect.x + rect.width));
        const closestY = Math.max(rect.y, Math.min(circle.y, rect.y + rect.height));
        const dx = circle.x - closestX;
        const dy = circle.y - closestY;
        return (dx * dx + dy * dy) < (circle.size / 2) * (circle.size / 2);
    },

    updateEnemies() {
        for (const enemy of this.levelData.enemies) {
            if (!enemy.alive) continue;

            enemy.x += enemy.speed * enemy.direction;
            enemy.animPhase += 0.05;

            if (enemy.x <= enemy.startX) {
                enemy.direction = 1;
            } else if (enemy.x >= enemy.endX) {
                enemy.direction = -1;
            }

            if (!this.player.invincible && this.rectCollision(this.player, enemy)) {
                if (this.player.vy > 0 &&
                    this.player.y + this.player.height - this.player.vy < enemy.y + 10) {
                    enemy.alive = false;
                    this.player.vy = GAME_CONFIG.PLAYER.JUMP_FORCE * 0.6;
                    this.score += 100;
                    this.updateHUD();
                } else {
                    this.loseLife();
                }
            }
        }
    },

    updateCoins() {
        for (const coin of this.levelData.coins) {
            if (coin.collected) continue;

            coin.animPhase += 0.05;

            if (this.circleRectCollision(coin, this.player)) {
                coin.collected = true;
                this.coins++;
                this.score += GAME_CONFIG.COIN.POINTS;
                this.updateHUD();
            }
        }
    },

    checkGates() {
        const p = this.player;
        for (const gate of this.levelData.gates) {
            if (gate.open || gate.solved) continue;

            const nearGate = Math.abs((p.x + p.width / 2) - (gate.x + gate.width / 2)) < 50 &&
                             Math.abs((p.y + p.height / 2) - (gate.y + gate.height / 2)) < 80;

            if (nearGate && !gate.solved) {
                this.currentGate = gate;
                this.showMathQuestion();
                return;
            }
        }
    },

    checkSpikes() {
        if (this.player.invincible) return;

        for (const spike of this.levelData.spikes) {
            if (this.rectCollision(this.player, spike)) {
                this.loseLife();
                return;
            }
        }
    },

    checkFinish() {
        if (!this.levelData.finish) return;

        if (this.rectCollision(this.player, this.levelData.finish)) {
            this.victory();
        }
    },

    updateInvincibility() {
        if (this.player.invincible) {
            this.player.invincibleTimer--;
            this.player.blinkTimer++;
            if (this.player.invincibleTimer <= 0) {
                this.player.invincible = false;
                this.player.invincibleTimer = 0;
                this.player.blinkTimer = 0;
            }
        }
    },

    updateCamera() {
        const p = this.player;
        const cw = GAME_CONFIG.CANVAS_WIDTH;
        const ch = GAME_CONFIG.CANVAS_HEIGHT;

        const targetX = p.x - cw / 2 + p.width / 2;
        const targetY = p.y - ch / 2 + p.height / 2;

        this.camera.x += (targetX - this.camera.x) * 0.1;
        this.camera.y += (targetY - this.camera.y) * 0.1;

        if (this.camera.x < 0) this.camera.x = 0;
        if (this.camera.y < 0) this.camera.y = 0;
        if (this.camera.x > this.levelData.width - cw) {
            this.camera.x = this.levelData.width - cw;
        }
        if (this.camera.y > this.levelData.height - ch) {
            this.camera.y = Math.max(0, this.levelData.height - ch);
        }
    },

    loseLife() {
        if (this.player.invincible) return;

        this.lives--;
        this.score = Math.max(0, this.score - GAME_CONFIG.WRONG_ANSWER_PENALTY);
        this.updateHUD();

        if (this.lives <= 0) {
            this.gameOver();
        } else {
            this.player.x = this.levelData.playerStart.x;
            this.player.y = this.levelData.playerStart.y;
            this.player.vx = 0;
            this.player.vy = 0;
            this.player.invincible = true;
            this.player.invincibleTimer = 120;
        }
    },

    victory() {
        this.state = 'victory';
        this.stopTimer();
        this.stopGameLoop();

        const timeBonus = Math.max(0, 500 - this.timer * 2);
        this.score += timeBonus;
        this.score += this.lives * 300;

        this.saveRecord();
        this.markLevelCompleted(this.currentLevel);

        const stars = this.calculateStars();

        this.showGameOverScreen(true, stars);
        createConfetti(80);
    },

    gameOver() {
        this.state = 'gameOver';
        this.stopTimer();
        this.stopGameLoop();

        this.saveRecord();
        this.showGameOverScreen(false, 0);
    },

    calculateStars() {
        let stars = 1;

        if (this.mathTotal > 0 && (this.mathCorrect / this.mathTotal) >= 0.7) {
            stars = 2;
        }

        if (this.mathTotal > 0 &&
            this.mathCorrect === this.mathTotal &&
            this.timer < 120 &&
            this.lives === GAME_CONFIG.PLAYER.INITIAL_LIVES) {
            stars = 3;
        }

        return stars;
    },

    showGameOverScreen(isVictory, stars) {
        const overlay = document.getElementById('gameOverOverlay');
        const header = document.getElementById('gameOverHeader');
        const title = document.getElementById('gameOverTitle');
        const starsEl = document.getElementById('gameOverStars');

        if (header) header.className = 'game-over-header ' + (isVictory ? 'victory' : 'defeat');
        if (title) title.textContent = isVictory ? '🎉 Рівень пройдено!' : '💀 Гра завершена';

        if (starsEl) {
            if (isVictory) {
                let starsStr = '';
                for (let i = 0; i < 3; i++) {
                    starsStr += i < stars ? '⭐' : '☆';
                }
                starsEl.textContent = starsStr;
            } else {
                starsEl.textContent = '';
            }
        }

        const goScore = document.getElementById('goScore');
        const goCorrect = document.getElementById('goCorrect');
        const goCoins = document.getElementById('goCoins');
        const goTime = document.getElementById('goTime');

        if (goScore) goScore.textContent = this.score;
        if (goCorrect) goCorrect.textContent = `${this.mathCorrect}/${this.mathTotal}`;
        if (goCoins) goCoins.textContent = this.coins;
        if (goTime) goTime.textContent = formatTime(this.timer);

        const nextBtn = document.getElementById('goNextLevel');
        if (nextBtn) {
            if (isVictory && this.currentLevel + 1 < LEVELS.length) {
                nextBtn.style.display = 'inline-flex';
            } else {
                nextBtn.style.display = 'none';
            }
        }

        this.renderLeaderboard();

        if (overlay) overlay.style.display = 'flex';
    },

    hideGameOver() {
        const overlay = document.getElementById('gameOverOverlay');
        if (overlay) overlay.style.display = 'none';
    },

    renderLeaderboard() {
        const tbody = document.getElementById('leaderboardBody');
        if (!tbody) return;
        
        const records = loadFromStorage('mathquest-records', []);
        tbody.innerHTML = '';

        if (records.length === 0) {
            tbody.innerHTML = '<tr><td colspan="5" style="text-align:center; color: #888;">Поки немає рекордів</td></tr>';
            return;
        }

        records.slice(0, 5).forEach((record, index) => {
            const tr = document.createElement('tr');
            if (index === 0 && record.score === this.score) {
                tr.classList.add('current-record');
            }
            tr.innerHTML = `
                <td>${index + 1}</td>
                <td>${record.level}</td>
                <td>${record.score}</td>
                <td>${record.time}</td>
                <td>${record.date}</td>
            `;
            tbody.appendChild(tr);
        });
    },

    showMathQuestion() {
        this.state = 'mathQuestion';
        this.stopTimer();

        this.currentProblem = MathProblemGenerator.generate(this.difficulty);
        this.mathTotal++;
        this.updateHUD();

        const modal = document.getElementById('mathModal');
        const questionEl = document.getElementById('mathQuestion');
        const inputArea = document.getElementById('mathInputArea');
        const diffLabel = document.getElementById('mathModalDifficulty');
        const hint = document.getElementById('mathHint');
        const feedback = document.getElementById('mathFeedback');
        const skipBtn = document.getElementById('mathSkip');

        if (hint) hint.style.display = 'none';
        if (feedback) feedback.style.display = 'none';
        if (skipBtn) skipBtn.style.display = 'inline-flex';

        const diffNames = { easy: 'Легкий', medium: 'Середній', hard: 'Складний' };
        if (diffLabel) diffLabel.textContent = diffNames[this.difficulty] || 'Легкий';

        if (questionEl) questionEl.textContent = this.currentProblem.question;

        if (inputArea) {
            inputArea.innerHTML = '';

            const useOptions = Math.random() > 0.4 && this.currentProblem.options;

            if (useOptions) {
                const optionsDiv = document.createElement('div');
                optionsDiv.className = 'math-options';

                this.currentProblem.options.forEach(option => {
                    const btn = document.createElement('button');
                    btn.className = 'math-option-btn';
                    btn.textContent = option;
                    btn.addEventListener('click', () => {
                        optionsDiv.querySelectorAll('.math-option-btn').forEach(b => b.classList.remove('selected'));
                        btn.classList.add('selected');
                    });
                    optionsDiv.appendChild(btn);
                });

                inputArea.appendChild(optionsDiv);
            } else {
                const input = document.createElement('input');
                input.type = 'text';
                input.className = 'math-input';
                input.placeholder = 'Введіть відповідь...';
                input.id = 'mathAnswerInput';
                input.autocomplete = 'off';
                inputArea.appendChild(input);

                setTimeout(() => input.focus(), 100);
            }
        }

        if (modal) modal.style.display = 'flex';
    },

    submitMathAnswer() {
        if (this.state !== 'mathQuestion') return;

        const inputArea = document.getElementById('mathInputArea');
        const feedback = document.getElementById('mathFeedback');
        const hint = document.getElementById('mathHint');
        
        if (!inputArea) return;
        
        let userAnswer;

        const selectedOption = inputArea.querySelector('.math-option-btn.selected');
        const inputField = inputArea.querySelector('.math-input');

        if (selectedOption) {
            userAnswer = selectedOption.textContent.trim();
        } else if (inputField) {
            userAnswer = inputField.value.trim();
        } else {
            showToast('Оберіть або введіть відповідь!', 'warning');
            return;
        }

        if (!userAnswer) {
            showToast('Введіть відповідь!', 'warning');
            if (inputField) inputField.classList.add('shake');
            setTimeout(() => { if (inputField) inputField.classList.remove('shake'); }, 500);
            return;
        }

        const isCorrect = this.checkAnswer(userAnswer, this.currentProblem);

        if (feedback) feedback.style.display = 'block';

        if (isCorrect) {
            if (feedback) {
                feedback.className = 'math-feedback correct';
                feedback.textContent = '✅ Правильно! Ворота відкриваються!';
            }

            if (selectedOption) selectedOption.classList.add('correct');
            if (inputField) inputField.classList.add('correct');

            this.mathCorrect++;
            this.score += GAME_CONFIG.CORRECT_ANSWER_BONUS;
            this.coins += 3;

            if (this.currentGate) {
                this.currentGate.open = true;
                this.currentGate.solved = true;
            }

            this.updateHUD();

            setTimeout(() => {
                this.closeMathModal();
            }, 1500);

        } else {
            if (feedback) {
                feedback.className = 'math-feedback incorrect';
                feedback.textContent = `❌ Неправильно. Правильна відповідь: ${this.currentProblem.answer}`;
            }

            if (selectedOption) selectedOption.classList.add('incorrect');
            if (inputField) {
                inputField.classList.add('incorrect');
                inputField.classList.add('shake');
            }

            if (hint) {
                hint.style.display = 'block';
                hint.textContent = '💡 ' + this.currentProblem.hint;
            }

            this.lives--;
            this.updateHUD();

            if (this.lives <= 0) {
                setTimeout(() => {
                    this.closeMathModal();
                    this.gameOver();
                }, 2000);
            } else {
                if (this.currentGate) {
                    this.currentGate.open = true;
                    this.currentGate.solved = true;
                }
                setTimeout(() => {
                    this.closeMathModal();
                }, 3000);
            }
        }
    },

    skipMathQuestion() {
        this.lives--;
        this.updateHUD();

        if (this.currentGate) {
            this.currentGate.open = true;
            this.currentGate.solved = true;
        }

        if (this.lives <= 0) {
            this.closeMathModal();
            this.gameOver();
        } else {
            this.closeMathModal();
        }
    },

    checkAnswer(userAnswer, problem) {
        const correctAnswer = String(problem.answer).trim();
        const userClean = userAnswer.replace(/\s/g, '').toLowerCase();
        const correctClean = correctAnswer.replace(/\s/g, '').toLowerCase();

        if (userClean === correctClean) return true;

        const userNum = parseFloat(userClean.replace(',', '.'));
        const correctNum = problem.answerNumeric !== undefined ? problem.answerNumeric : parseFloat(correctClean);

        if (!isNaN(userNum) && !isNaN(correctNum)) {
            return Math.abs(userNum - correctNum) < 0.01;
        }

        return false;
    },

    closeMathModal() {
        const modal = document.getElementById('mathModal');
        if (modal) modal.style.display = 'none';
        this.currentGate = null;
        this.currentProblem = null;

        if (this.state === 'mathQuestion') {
            this.state = 'playing';
            this.startTimer();
        }
    },

    render() {
        const ctx = this.ctx;
        const cam = this.camera;
        const cw = GAME_CONFIG.CANVAS_WIDTH;
        const ch = GAME_CONFIG.CANVAS_HEIGHT;

        ctx.clearRect(0, 0, cw, ch);

        this.renderBackground(ctx, cw, ch);

        ctx.save();
        ctx.translate(-cam.x, -cam.y);

        this.renderPlatforms(ctx);
        this.renderCoins(ctx);
        this.renderGates(ctx);
        this.renderSpikes(ctx);
        this.renderFinish(ctx);
        this.renderEnemies(ctx);
        this.renderPlayer(ctx);

        ctx.restore();

        if (this.state === 'paused') {
            ctx.fillStyle = 'rgba(0, 0, 0, 0.4)';
            ctx.fillRect(0, 0, cw, ch);
        }
    },

    renderBackground(ctx, cw, ch) {
        const level = LEVELS[this.currentLevel];
        const bgColor = level ? level.background : '#1a1a2e';

        const gradient = ctx.createLinearGradient(0, 0, 0, ch);
        gradient.addColorStop(0, bgColor);
        gradient.addColorStop(1, this.darkenColor(bgColor, 30));
        ctx.fillStyle = gradient;
        ctx.fillRect(0, 0, cw, ch);

        ctx.fillStyle = 'rgba(255, 255, 255, 0.3)';
        for (let i = 0; i < 50; i++) {
            const sx = ((i * 137 + 50) % cw + this.camera.x * 0.1) % cw;
            const sy = ((i * 97 + 30) % ch + this.camera.y * 0.05) % ch;
            const size = (i % 3) + 1;
            ctx.beginPath();
            ctx.arc(sx, sy, size, 0, Math.PI * 2);
            ctx.fill();
        }

        ctx.fillStyle = 'rgba(255, 255, 255, 0.05)';
        ctx.beginPath();
        ctx.moveTo(0, ch);
        for (let x = 0; x <= cw; x += 60) {
            const mountainY = ch - 100 + Math.sin((x + this.camera.x * 0.2) * 0.01) * 60;
            ctx.lineTo(x, mountainY);
        }
        ctx.lineTo(cw, ch);
        ctx.closePath();
        ctx.fill();
    },

    renderPlatforms(ctx) {
        for (const p of this.levelData.platforms) {
            if (p.type === 'thin') {
                ctx.fillStyle = '#95a5a6';
                ctx.fillRect(p.x, p.y, p.width, p.height);

                ctx.strokeStyle = '#7f8c8d';
                ctx.lineWidth = 1;
                for (let i = p.x + 5; i < p.x + p.width; i += 8) {
                    ctx.beginPath();
                    ctx.moveTo(i, p.y);
                    ctx.lineTo(i, p.y + p.height);
                    ctx.stroke();
                }
            } else {
                ctx.fillStyle = '#00b894';
                ctx.fillRect(p.x, p.y, p.width, 6);

                ctx.fillStyle = '#6c5ce7';
                ctx.fillRect(p.x, p.y + 6, p.width, p.height - 6);

                ctx.strokeStyle = 'rgba(255, 255, 255, 0.1)';
                ctx.lineWidth = 1;
                ctx.strokeRect(p.x, p.y, p.width, p.height);

                ctx.fillStyle = 'rgba(255, 255, 255, 0.08)';
                const brickW = p.width / 2;
                ctx.fillRect(p.x, p.y + 6, brickW - 1, (p.height - 6) / 2 - 1);
                ctx.fillRect(p.x + brickW + 1, p.y + 6 + (p.height - 6) / 2, brickW - 1, (p.height - 6) / 2 - 1);
            }
        }
    },

    renderCoins(ctx) {
        for (const coin of this.levelData.coins) {
            if (coin.collected) continue;

            const bobY = Math.sin(coin.animPhase) * 4;

            ctx.save();
            ctx.translate(coin.x, coin.y + bobY);

            ctx.fillStyle = 'rgba(253, 203, 110, 0.3)';
            ctx.beginPath();
            ctx.arc(0, 4, coin.size / 2 + 2, 0, Math.PI * 2);
            ctx.fill();

            ctx.fillStyle = GAME_CONFIG.COIN.COLOR;
            ctx.beginPath();
            ctx.arc(0, 0, coin.size / 2, 0, Math.PI * 2);
            ctx.fill();

            ctx.fillStyle = 'rgba(255, 255, 255, 0.4)';
            ctx.beginPath();
            ctx.arc(-3, -3, coin.size / 5, 0, Math.PI * 2);
            ctx.fill();

            ctx.fillStyle = '#e67e22';
            ctx.font = 'bold 12px Arial';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText('$', 0, 1);

            ctx.restore();
        }
    },

    renderGates(ctx) {
        for (const gate of this.levelData.gates) {
            const color = gate.open ? GAME_CONFIG.GATE.COLOR_OPEN : GAME_CONFIG.GATE.COLOR_CLOSED;

            if (gate.open) {
                ctx.globalAlpha = 0.3;
                ctx.fillStyle = color;
                ctx.fillRect(gate.x, gate.y, gate.width, gate.height);
                ctx.globalAlpha = 1;

                ctx.fillStyle = '#00b894';
                ctx.font = 'bold 24px Arial';
                ctx.textAlign = 'center';
                ctx.textBaseline = 'middle';
                ctx.fillText('✓', gate.x + gate.width / 2, gate.y + gate.height / 2);
            } else {
                ctx.fillStyle = color;
                ctx.fillRect(gate.x, gate.y, gate.width, gate.height);

                ctx.fillStyle = 'rgba(0, 0, 0, 0.3)';
                ctx.fillRect(gate.x + 4, gate.y + 4, gate.width - 8, gate.height - 8);

                ctx.fillStyle = '#fff';
                ctx.font = 'bold 20px Arial';
                ctx.textAlign = 'center';
                ctx.textBaseline = 'middle';
                ctx.fillText('?', gate.x + gate.width / 2, gate.y + gate.height / 2);

                gate.animPhase += 0.03;
                const auraSize = Math.sin(gate.animPhase) * 3;
                ctx.strokeStyle = 'rgba(225, 112, 85, 0.4)';
                ctx.lineWidth = 2;
                ctx.strokeRect(
                    gate.x - auraSize,
                    gate.y - auraSize,
                    gate.width + auraSize * 2,
                    gate.height + auraSize * 2
                );
            }
        }
    },

    renderSpikes(ctx) {
        ctx.fillStyle = GAME_CONFIG.SPIKE.COLOR;
        for (const spike of this.levelData.spikes) {
            const spikeCount = Math.floor(spike.width / 10);
            const spikeWidth = spike.width / spikeCount;

            for (let i = 0; i < spikeCount; i++) {
                ctx.beginPath();
                ctx.moveTo(spike.x + i * spikeWidth, spike.y + spike.height);
                ctx.lineTo(spike.x + i * spikeWidth + spikeWidth / 2, spike.y);
                ctx.lineTo(spike.x + (i + 1) * spikeWidth, spike.y + spike.height);
                ctx.closePath();
                ctx.fill();
            }

            ctx.fillStyle = 'rgba(255, 255, 255, 0.5)';
            for (let i = 0; i < spikeCount; i++) {
                ctx.beginPath();
                ctx.arc(
                    spike.x + i * spikeWidth + spikeWidth / 2,
                    spike.y + 2,
                    1.5, 0, Math.PI * 2
                );
                ctx.fill();
            }
            ctx.fillStyle = GAME_CONFIG.SPIKE.COLOR;
        }
    },

    renderFinish(ctx) {
        const f = this.levelData.finish;
        if (!f) return;

        ctx.fillStyle = '#dfe6e9';
        ctx.fillRect(f.x + 4, f.y, 6, f.height);

        const waveOffset = Math.sin(Date.now() * 0.003) * 3;

        ctx.fillStyle = '#00b894';
        ctx.beginPath();
        ctx.moveTo(f.x + 10, f.y);
        ctx.lineTo(f.x + 35 + waveOffset, f.y + 10);
        ctx.lineTo(f.x + 10, f.y + 20);
        ctx.closePath();
        ctx.fill();

        ctx.fillStyle = '#fdcb6e';
        ctx.font = '12px Arial';
        ctx.textAlign = 'center';
        ctx.fillText('★', f.x + 22 + waveOffset / 2, f.y + 13);
    },

    renderEnemies(ctx) {
        for (const enemy of this.levelData.enemies) {
            if (!enemy.alive) continue;

            ctx.save();
            ctx.translate(enemy.x + enemy.width / 2, enemy.y + enemy.height / 2);

            const wobble = Math.sin(enemy.animPhase * 3) * 0.1;
            ctx.rotate(wobble);

            ctx.fillStyle = GAME_CONFIG.ENEMY.COLOR;
            ctx.fillRect(-enemy.width / 2, -enemy.height / 2, enemy.width, enemy.height);

            ctx.fillStyle = '#fff';
            ctx.fillRect(-8, -8, 7, 7);
            ctx.fillRect(2, -8, 7, 7);

            const dx = this.player.x - enemy.x;
            const eyeOffsetX = dx > 0 ? 2 : -1;
            ctx.fillStyle = '#2d3436';
            ctx.fillRect(-6 + eyeOffsetX, -6, 3, 3);
            ctx.fillRect(4 + eyeOffsetX, -6, 3, 3);

            ctx.fillStyle = '#2d3436';
            ctx.fillRect(-5, 3, 10, 3);

            ctx.fillStyle = '#fff';
            ctx.fillRect(-3, 3, 3, 2);
            ctx.fillRect(1, 3, 3, 2);

            ctx.restore();
        }
    },

    renderPlayer(ctx) {
        const p = this.player;

        if (p.invincible && Math.floor(p.blinkTimer / 4) % 2 === 0) {
            return;
        }

        ctx.save();
        ctx.translate(p.x + p.width / 2, p.y + p.height / 2);

        if (!p.facingRight) {
            ctx.scale(-1, 1);
        }

        ctx.fillStyle = 'rgba(0, 0, 0, 0.2)';
        ctx.beginPath();
        ctx.ellipse(0, p.height / 2 + 2, p.width / 2, 4, 0, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = GAME_CONFIG.PLAYER.COLOR;
        ctx.fillRect(-p.width / 2, -p.height / 2, p.width, p.height);

        ctx.fillStyle = '#a29bfe';
        ctx.fillRect(-p.width / 2 - 2, -p.height / 2, p.width + 4, 18);

        ctx.fillStyle = '#fff';
        ctx.fillRect(-6, -p.height / 2 + 5, 7, 7);
        ctx.fillRect(2, -p.height / 2 + 5, 7, 7);

        const eyeFrame = p.animFrame % 2 === 0 ? 0 : 1;
        ctx.fillStyle = '#2d3436';
        ctx.fillRect(-4 + eyeFrame, -p.height / 2 + 7, 3, 3);
        ctx.fillRect(4 + eyeFrame, -p.height / 2 + 7, 3, 3);

        ctx.fillStyle = '#2d3436';
        ctx.fillRect(-3, -p.height / 2 + 14, 8, 2);

        ctx.fillStyle = '#5a4bd1';
        if (p.onGround && Math.abs(p.vx) > 0.5) {
            const legOffset = Math.sin(p.animFrame * Math.PI / 2) * 4;
            ctx.fillRect(-p.width / 2, p.height / 2 - 8, 10, 8 + legOffset);
            ctx.fillRect(p.width / 2 - 10, p.height / 2 - 8, 10, 8 - legOffset);
        } else {
            ctx.fillRect(-p.width / 2, p.height / 2 - 8, 10, 8);
            ctx.fillRect(p.width / 2 - 10, p.height / 2 - 8, 10, 8);
        }

        if (p.invincible) {
            ctx.strokeStyle = 'rgba(162, 155, 254, 0.5)';
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.arc(0, 0, p.width, 0, Math.PI * 2);
            ctx.stroke();
        }

        ctx.restore();
    },

    darkenColor(hex, percent) {
        const num = parseInt(hex.replace('#', ''), 16);
        const amt = Math.round(2.55 * percent);
        const R = Math.max(0, (num >> 16) - amt);
        const G = Math.max(0, ((num >> 8) & 0x00FF) - amt);
        const B = Math.max(0, (num & 0x0000FF) - amt);
        return `#${(1 << 24 | R << 16 | G << 8 | B).toString(16).slice(1)}`;
    }
};

// Ініціалізуємо гру після завантаження DOM
document.addEventListener('DOMContentLoaded', () => {
    Game.init();
});