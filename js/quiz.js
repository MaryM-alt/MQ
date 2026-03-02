/* ============================================
   MathQuest — Логіка тесту та форми зворотного зв'язку
   ============================================ */

document.addEventListener('DOMContentLoaded', () => {
    Quiz.init();
    FeedbackForm.init();
    FAQ.init();
});

/* ============================================
   РОЗДІЛ 1: Питання тесту
   ============================================ */

const quizQuestions = [
    // Питання 1: Одна правильна (radio)
    {
        id: 1,
        type: 'radio',
        typeName: 'Одна відповідь',
        question: 'Розв\'яжіть рівняння: 5x + 3 = 28. Чому дорівнює x?',
        options: ['x = 3', 'x = 5', 'x = 7', 'x = 4'],
        correct: 1, // індекс правильної відповіді
        explanation: '5x + 3 = 28 → 5x = 25 → x = 5'
    },
    // Питання 2: Одна правильна (radio)
    {
        id: 2,
        type: 'radio',
        typeName: 'Одна відповідь',
        question: 'Скільки буде 25% від 360?',
        options: ['80', '90', '100', '75'],
        correct: 1,
        explanation: '25% від 360 = 360 × 25/100 = 360 × 0.25 = 90'
    },
    // Питання 3: Кілька правильних (checkbox)
    {
        id: 3,
        type: 'checkbox',
        typeName: 'Кілька відповідей',
        question: 'Які з наведених чисел є розв\'язками нерівності x > 3?',
        options: ['1', '4', '3', '7', '0', '5'],
        correct: [1, 3, 5], // індекси правильних
        explanation: 'x > 3 означає всі числа, більші за 3: 4, 7, 5'
    },
    // Питання 4: Введення відповіді (input)
    {
        id: 4,
        type: 'input',
        typeName: 'Введіть відповідь',
        question: 'Обчисліть: 3/4 + 1/4 = ?',
        correct: '1',
        acceptedAnswers: ['1', '1.0', '4/4', '1,0'],
        explanation: '3/4 + 1/4 = 4/4 = 1'
    },
    // Питання 5: Одна правильна (radio)
    {
        id: 5,
        type: 'radio',
        typeName: 'Одна відповідь',
        question: 'Яке значення дискримінанта рівняння x² − 6x + 9 = 0?',
        options: ['D = 0', 'D = 9', 'D = 36', 'D = -36'],
        correct: 0,
        explanation: 'D = b² − 4ac = (-6)² − 4·1·9 = 36 − 36 = 0'
    },
    // Питання 6: Відповідність (match)
    {
        id: 6,
        type: 'match',
        typeName: 'Встановіть відповідність',
        question: 'Встановіть відповідність між формулою та її назвою:',
        pairs: [
            { left: 'S = a · b', right: 'Площа прямокутника' },
            { left: 'P = 2(a + b)', right: 'Периметр прямокутника' },
            { left: 'S = πr²', right: 'Площа кола' }
        ],
        explanation: 'S = a·b — площа прямокутника, P = 2(a+b) — периметр, S = πr² — площа кола'
    },
    // Питання 7: Введення (input)
    {
        id: 7,
        type: 'input',
        typeName: 'Введіть відповідь',
        question: 'Знайдіть наступне число в послідовності: 2, 6, 18, 54, ?',
        correct: '162',
        acceptedAnswers: ['162'],
        explanation: 'Геометрична прогресія з множником 3: 54 × 3 = 162'
    },
    // Питання 8: Кілька правильних (checkbox)
    {
        id: 8,
        type: 'checkbox',
        typeName: 'Кілька відповідей',
        question: 'Оберіть усі правильні твердження про квадратне рівняння ax² + bx + c = 0:',
        options: [
            'Якщо D > 0, рівняння має 2 корені',
            'Якщо D = 0, рівняння не має коренів',
            'Якщо D < 0, рівняння не має дійсних коренів',
            'Дискримінант обчислюється за формулою D = b² − 4ac'
        ],
        correct: [0, 2, 3],
        explanation: 'D > 0 → 2 корені; D = 0 → 1 корінь (не "не має"); D < 0 → немає дійсних коренів; D = b²−4ac — вірно'
    },
    // Питання 9: Одна правильна з зображенням
    {
        id: 9,
        type: 'radio',
        typeName: 'Питання із зображенням',
        question: 'Яка площа фігури, зображеної нижче?',
        image: '📐 Прямокутник: a = 8 см, b = 5 см',
        options: ['S = 40 см²', 'S = 26 см²', 'S = 13 см²', 'S = 80 см²'],
        correct: 0,
        explanation: 'Площа прямокутника S = a × b = 8 × 5 = 40 см²'
    },
    // Питання 10: Введення (input)
    {
        id: 10,
        type: 'input',
        typeName: 'Введіть відповідь',
        question: 'Розв\'яжіть рівняння: 2(x − 3) = 14. Чому дорівнює x?',
        correct: '10',
        acceptedAnswers: ['10', '10.0', '10,0'],
        explanation: '2(x − 3) = 14 → x − 3 = 7 → x = 10'
    }
];

/* ============================================
   РОЗДІЛ 2: Об'єкт тесту
   ============================================ */

const Quiz = {
    questions: [],
    currentIndex: 0,
    answers: {},       // { questionId: userAnswer }
    flagged: {},       // { questionId: true/false }
    timerSeconds: 0,
    timerInterval: null,
    finished: false,

    init() {
        const container = document.getElementById('quizContainer');
        if (!container) return;

        // Перемішуємо питання
        this.questions = shuffleArray([...quizQuestions]);

        this.renderNavDots();
        this.renderQuestions();
        this.setupControls();
        this.goToQuestion(0);
        this.startTimer();
    },

    /* ----------------------------------------
       Рендеринг навігаційних точок
       ---------------------------------------- */
    renderNavDots() {
        const nav = document.getElementById('quizNav');
        nav.innerHTML = '';

        this.questions.forEach((q, index) => {
            const dot = document.createElement('button');
            dot.className = 'quiz-nav-dot';
            dot.textContent = index + 1;
            dot.title = `Питання ${index + 1}`;
            dot.addEventListener('click', () => this.goToQuestion(index));
            nav.appendChild(dot);
        });
    },

    /* ----------------------------------------
       Рендеринг усіх питань
       ---------------------------------------- */
    renderQuestions() {
        const body = document.getElementById('quizBody');
        body.innerHTML = '';

        this.questions.forEach((q, index) => {
            const div = document.createElement('div');
            div.className = 'quiz-question';
            div.id = `question-${index}`;
            div.dataset.qid = q.id;

            let contentHTML = '';

            // Бейдж типу
            contentHTML += `<span class="question-type-badge">${q.typeName}</span>`;

            // Текст питання
            contentHTML += `<p class="question-text">${index + 1}. ${q.question}</p>`;

            // Зображення (якщо є)
            if (q.image) {
                contentHTML += `<div class="question-image">${q.image}</div>`;
            }

            // Варіанти відповідей залежно від типу
            switch (q.type) {
                case 'radio':
                    contentHTML += this.renderRadioOptions(q, index);
                    break;
                case 'checkbox':
                    contentHTML += this.renderCheckboxOptions(q, index);
                    break;
                case 'input':
                    contentHTML += this.renderInputField(q, index);
                    break;
                case 'match':
                    contentHTML += this.renderMatchField(q, index);
                    break;
            }

            // Прапорець "На перевірку"
            contentHTML += `
                <div class="flag-question">
                    <input type="checkbox" class="flag-checkbox" id="flag-${index}"
                           onchange="Quiz.toggleFlag(${index})">
                    <label class="flag-label" for="flag-${index}">⚑ Позначити на перевірку</label>
                </div>
            `;

            div.innerHTML = contentHTML;
            body.appendChild(div);
        });

        // Додаємо обробники після рендерингу
        this.attachOptionHandlers();
    },

    renderRadioOptions(q, qIndex) {
        let html = '<div class="quiz-options">';
        q.options.forEach((opt, optIndex) => {
            html += `
                <div class="quiz-option" data-qindex="${qIndex}" data-optindex="${optIndex}" data-type="radio">
                    <div class="custom-radio"></div>
                    <span class="option-text">${opt}</span>
                </div>
            `;
        });
        html += '</div>';
        return html;
    },

    renderCheckboxOptions(q, qIndex) {
        let html = '<div class="quiz-options">';
        q.options.forEach((opt, optIndex) => {
            html += `
                <div class="quiz-option" data-qindex="${qIndex}" data-optindex="${optIndex}" data-type="checkbox">
                    <div class="custom-checkbox"></div>
                    <span class="option-text">${opt}</span>
                </div>
            `;
        });
        html += '</div>';
        return html;
    },

    renderInputField(q, qIndex) {
        return `
            <div style="text-align: center;">
                <input type="text" class="quiz-text-input" id="input-${qIndex}"
                       placeholder="Введіть відповідь..."
                       data-qindex="${qIndex}"
                       oninput="Quiz.saveInputAnswer(${qIndex})">
            </div>
        `;
    },

    renderMatchField(q, qIndex) {
        // Перемішуємо правi частини
        const shuffledRight = shuffleArray(q.pairs.map(p => p.right));

        let html = '<div class="match-container">';

        // Ліва колонка
        html += '<div class="match-left">';
        q.pairs.forEach((pair, i) => {
            html += `<div class="match-item left-item">${pair.left}</div>`;
        });
        html += '</div>';

        // Стрілки
        html += '<div class="match-arrows">';
        q.pairs.forEach(() => {
            html += '<span class="match-arrow">→</span>';
        });
        html += '</div>';

        // Права колонка (selects)
        html += '<div class="match-right">';
        q.pairs.forEach((pair, i) => {
            html += `<select class="match-select" data-qindex="${qIndex}" data-pairindex="${i}"
                         onchange="Quiz.saveMatchAnswer(${qIndex})">
                        <option value="">Оберіть...</option>`;
            shuffledRight.forEach(opt => {
                html += `<option value="${opt}">${opt}</option>`;
            });
            html += '</select>';
        });
        html += '</div>';

        html += '</div>';
        return html;
    },

    /* ----------------------------------------
       Обробники вибору варіантів
       ---------------------------------------- */
    attachOptionHandlers() {
        document.querySelectorAll('.quiz-option').forEach(option => {
            option.addEventListener('click', () => {
                const qIndex = parseInt(option.dataset.qindex);
                const optIndex = parseInt(option.dataset.optindex);
                const type = option.dataset.type;

                if (type === 'radio') {
                    // Знімаємо виділення з усіх опцій цього питання
                    document.querySelectorAll(`.quiz-option[data-qindex="${qIndex}"][data-type="radio"]`)
                        .forEach(o => o.classList.remove('selected'));
                    option.classList.add('selected');
                    this.answers[this.questions[qIndex].id] = optIndex;
                } else if (type === 'checkbox') {
                    option.classList.toggle('selected');
                    // Зберігаємо масив вибраних
                    const selected = [];
                    document.querySelectorAll(`.quiz-option[data-qindex="${qIndex}"][data-type="checkbox"].selected`)
                        .forEach(o => selected.push(parseInt(o.dataset.optindex)));
                    this.answers[this.questions[qIndex].id] = selected;
                }

                this.updateNavDots();
                this.updateProgress();
            });
        });
    },

    saveInputAnswer(qIndex) {
        const input = document.getElementById(`input-${qIndex}`);
        if (input) {
            const value = input.value.trim();
            if (value) {
                this.answers[this.questions[qIndex].id] = value;
            } else {
                delete this.answers[this.questions[qIndex].id];
            }
            this.updateNavDots();
            this.updateProgress();
        }
    },

    saveMatchAnswer(qIndex) {
        const q = this.questions[qIndex];
        const selects = document.querySelectorAll(`.match-select[data-qindex="${qIndex}"]`);
        const matchAnswers = [];
        let allFilled = true;

        selects.forEach(select => {
            matchAnswers.push(select.value);
            if (!select.value) allFilled = false;
        });

        if (allFilled) {
            this.answers[q.id] = matchAnswers;
        } else {
            delete this.answers[q.id];
        }

        this.updateNavDots();
        this.updateProgress();
    },

    toggleFlag(qIndex) {
        const qId = this.questions[qIndex].id;
        this.flagged[qId] = !this.flagged[qId];
        this.updateNavDots();
    },

    /* ----------------------------------------
       Навігація між питаннями
       ---------------------------------------- */
    goToQuestion(index) {
        if (index < 0 || index >= this.questions.length) return;

        this.currentIndex = index;

        // Показуємо активне питання
        document.querySelectorAll('.quiz-question').forEach(q => q.classList.remove('active'));
        const current = document.getElementById(`question-${index}`);
        if (current) current.classList.add('active');

        // Оновлюємо кнопки
        document.getElementById('quizPrev').disabled = index === 0;
        const nextBtn = document.getElementById('quizNext');
        const finishBtn = document.getElementById('quizFinish');

        if (index === this.questions.length - 1) {
            nextBtn.style.display = 'none';
            finishBtn.style.display = 'inline-flex';
        } else {
            nextBtn.style.display = 'inline-flex';
            finishBtn.style.display = 'none';
        }

        // Оновлюємо прогрес-текст
        document.getElementById('quizProgressText').textContent =
            `Питання ${index + 1} з ${this.questions.length}`;

        this.updateNavDots();
        this.updateProgress();
    },

    setupControls() {
        document.getElementById('quizPrev').addEventListener('click', () => {
            this.goToQuestion(this.currentIndex - 1);
        });

        document.getElementById('quizNext').addEventListener('click', () => {
            this.goToQuestion(this.currentIndex + 1);
        });

        document.getElementById('quizFinish').addEventListener('click', () => {
            this.finishQuiz();
        });
    },

    /* ----------------------------------------
       Оновлення UI
       ---------------------------------------- */
    updateNavDots() {
        const dots = document.querySelectorAll('.quiz-nav-dot');
        dots.forEach((dot, index) => {
            dot.classList.remove('current', 'answered', 'flagged');

            if (index === this.currentIndex) {
                dot.classList.add('current');
            }

            const qId = this.questions[index].id;
            if (this.answers[qId] !== undefined) {
                dot.classList.add('answered');
            }
            if (this.flagged[qId]) {
                dot.classList.add('flagged');
            }
        });
    },

    updateProgress() {
        const total = this.questions.length;
        const answered = Object.keys(this.answers).length;
        const percent = ((this.currentIndex + 1) / total) * 100;

        document.getElementById('quizProgressFill').style.width = percent + '%';
        document.getElementById('quizAnsweredCount').textContent = `Відповідей: ${answered}/${total}`;
    },

    /* ----------------------------------------
       Таймер
       ---------------------------------------- */
    startTimer() {
        this.timerInterval = setInterval(() => {
            if (!this.finished) {
                this.timerSeconds++;
                document.getElementById('quizTimer').textContent =
                    '⏱ ' + formatTime(this.timerSeconds);
            }
        }, 1000);
    },

    stopTimer() {
        if (this.timerInterval) {
            clearInterval(this.timerInterval);
            this.timerInterval = null;
        }
    },

    /* ----------------------------------------
       Завершення тесту
       ---------------------------------------- */
    finishQuiz() {
        // Перевіряємо чи всі питання відповідені
        const unanswered = this.questions.filter(q => this.answers[q.id] === undefined);

        if (unanswered.length > 0) {
            const proceed = confirm(
                `Ви не відповіли на ${unanswered.length} питань.\nЗавершити тест?`
            );
            if (!proceed) return;
        }

        this.finished = true;
        this.stopTimer();

        // Обчислюємо результати
        const results = this.calculateResults();

        // Показуємо результати
        this.showResults(results);

        // Надсилаємо в Google Sheets
        this.sendResults(results);
    },

    /* ----------------------------------------
       Обчислення результатів
       ---------------------------------------- */
    calculateResults() {
        let correct = 0;
        const details = [];

        this.questions.forEach(q => {
            const userAnswer = this.answers[q.id];
            let isCorrect = false;
            let userAnswerText = '';
            let correctAnswerText = '';

            switch (q.type) {
                case 'radio':
                    isCorrect = userAnswer === q.correct;
                    userAnswerText = userAnswer !== undefined ? q.options[userAnswer] : 'Без відповіді';
                    correctAnswerText = q.options[q.correct];
                    break;

                case 'checkbox':
                    const userSet = new Set(userAnswer || []);
                    const correctSet = new Set(q.correct);
                    isCorrect = userSet.size === correctSet.size &&
                                [...userSet].every(v => correctSet.has(v));
                    userAnswerText = userAnswer && userAnswer.length > 0
                        ? userAnswer.map(i => q.options[i]).join(', ')
                        : 'Без відповіді';
                    correctAnswerText = q.correct.map(i => q.options[i]).join(', ');
                    break;

                case 'input':
                    const userVal = (userAnswer || '').toString().trim().toLowerCase().replace(',', '.');
                    isCorrect = q.acceptedAnswers.some(a =>
                        a.toLowerCase().replace(',', '.') === userVal
                    );
                    userAnswerText = userAnswer || 'Без відповіді';
                    correctAnswerText = q.correct;
                    break;

                case 'match':
                    if (userAnswer && Array.isArray(userAnswer)) {
                        isCorrect = q.pairs.every((pair, i) => userAnswer[i] === pair.right);
                        userAnswerText = userAnswer.join(', ') || 'Без відповіді';
                    } else {
                        userAnswerText = 'Без відповіді';
                    }
                    correctAnswerText = q.pairs.map(p => `${p.left} → ${p.right}`).join('; ');
                    break;
            }

            if (isCorrect) correct++;

            details.push({
                question: q.question,
                isCorrect,
                userAnswer: userAnswerText,
                correctAnswer: correctAnswerText,
                explanation: q.explanation
            });
        });

        const total = this.questions.length;
        const percent = Math.round((correct / total) * 100);
        const grade = Math.round((correct / total) * 12); // 12-бальна шкала

        return { correct, total, percent, grade, details, time: this.timerSeconds };
    },

    /* ----------------------------------------
       Показ результатів
       ---------------------------------------- */
    showResults(results) {
        // Ховаємо тіло тесту
        document.getElementById('quizBody').style.display = 'none';
        document.querySelector('.quiz-footer').style.display = 'none';
        document.querySelector('.quiz-nav').style.display = 'none';
        document.querySelector('.quiz-progress').style.display = 'none';

        const container = document.getElementById('quizResults');
        container.classList.add('visible');

        // Кругова діаграма
        const circumference = 2 * Math.PI * 45;
        const correctOffset = circumference - (circumference * results.percent / 100);
        const wrongPercent = 100 - results.percent;

        let gradeEmoji = '😢';
        if (results.grade >= 10) gradeEmoji = '🌟';
        else if (results.grade >= 7) gradeEmoji = '😊';
        else if (results.grade >= 4) gradeEmoji = '🤔';

        container.innerHTML = `
            <div class="results-header">
                <h2>${gradeEmoji} Результати тесту</h2>

                <div class="result-circle-wrapper">
                    <svg width="150" height="150" viewBox="0 0 120 120" style="transform: rotate(-90deg);">
                        <circle cx="60" cy="60" r="45" fill="none" stroke="var(--bg-tertiary)" stroke-width="10"/>
                        <circle cx="60" cy="60" r="45" fill="none" stroke="var(--success)" stroke-width="10"
                            stroke-dasharray="${circumference}"
                            stroke-dashoffset="${correctOffset}"
                            stroke-linecap="round"
                            style="transition: stroke-dashoffset 1.5s ease;"/>
                    </svg>
                    <div class="result-circle-text">
                        <span class="result-circle-percent">${results.percent}%</span>
                        <span class="result-circle-label">правильно</span>
                    </div>
                </div>

                <div class="results-grade">Оцінка: ${results.grade}/12</div>
            </div>

            <div class="results-stats">
                <div class="result-stat">
                    <span class="result-stat-value">${results.correct}/${results.total}</span>
                    <span class="result-stat-label">Правильних</span>
                </div>
                <div class="result-stat">
                    <span class="result-stat-value">${results.total - results.correct}</span>
                    <span class="result-stat-label">Неправильних</span>
                </div>
                <div class="result-stat">
                    <span class="result-stat-value">${results.percent}%</span>
                    <span class="result-stat-label">Відсоток</span>
                </div>
                <div class="result-stat">
                    <span class="result-stat-value">${formatTime(results.time)}</span>
                    <span class="result-stat-label">Час</span>
                </div>
            </div>

            <h3 style="margin-bottom: var(--space-md); font-size: 1.1rem;">📋 Детальний розбір</h3>
            <div class="results-details">
                ${results.details.map((d, i) => `
                    <div class="result-item ${d.isCorrect ? 'correct' : 'incorrect'}">
                        <div class="result-item-header">
                            <span class="result-item-question">${i + 1}. ${d.question}</span>
                            <span class="result-item-status">${d.isCorrect ? '✅' : '❌'}</span>
                        </div>
                        <div class="result-item-answer">
                            <strong>Ваша відповідь:</strong>
                            <span class="${d.isCorrect ? 'correct-answer' : 'your-answer'}">${d.userAnswer}</span>
                            ${!d.isCorrect ? `<br><strong>Правильна відповідь:</strong>
                                <span class="correct-answer">${d.correctAnswer}</span>` : ''}
                        </div>
                        <div class="result-explanation">💡 ${d.explanation}</div>
                    </div>
                `).join('')}
            </div>

            <div style="text-align: center; margin-top: var(--space-xl);">
                <button class="btn btn-primary" onclick="Quiz.retryQuiz()" style="margin-right: var(--space-sm);">
                    🔄 Пройти ще раз
                </button>
            </div>
        `;

        // Прокручуємо до результатів
        container.scrollIntoView({ behavior: 'smooth', block: 'start' });

        // Конфетті при хорошому результаті
        if (results.grade >= 10) {
            createConfetti(60);
        }
    },

    /* ----------------------------------------
       Повторне проходження
       ---------------------------------------- */
    retryQuiz() {
        this.finished = false;
        this.timerSeconds = 0;
        this.answers = {};
        this.flagged = {};
        this.currentIndex = 0;

        // Перемішуємо питання
        this.questions = shuffleArray([...quizQuestions]);

        // Показуємо елементи тесту
        document.getElementById('quizBody').style.display = 'block';
        document.querySelector('.quiz-footer').style.display = 'flex';
        document.querySelector('.quiz-nav').style.display = 'flex';
        document.querySelector('.quiz-progress').style.display = 'block';

        // Ховаємо результати
        const results = document.getElementById('quizResults');
        results.classList.remove('visible');
        results.innerHTML = '';

        // Перерендерюємо
        this.renderNavDots();
        this.renderQuestions();
        this.goToQuestion(0);
        this.startTimer();

        // Прокручуємо вгору
        document.getElementById('quizContainer').scrollIntoView({ behavior: 'smooth' });
    },

    /* ----------------------------------------
       Надсилання результатів (Google Sheets)
       ---------------------------------------- */
    sendResults(results) {
        // URL вашого Google Apps Script
        // Замініть на свій URL після розгортання скрипта
        const SCRIPT_URL = 'YOUR_GOOGLE_APPS_SCRIPT_URL';

        // Якщо URL не налаштований — пропускаємо
        if (SCRIPT_URL === 'YOUR_GOOGLE_APPS_SCRIPT_URL') {
            console.log('Google Sheets URL не налаштований. Результати:', results);
            return;
        }

        const data = {
            type: 'quiz',
            timestamp: new Date().toLocaleString('uk-UA'),
            correct: results.correct,
            total: results.total,
            percent: results.percent,
            grade: results.grade,
            time: formatTime(results.time),
            details: results.details.map((d, i) =>
                `П${i + 1}: ${d.userAnswer} | ${d.correctAnswer} | ${d.isCorrect ? '✅' : '❌'}`
            ).join('\n')
        };

        fetch(SCRIPT_URL, {
            method: 'POST',
            mode: 'no-cors',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data)
        })
        .then(() => {
            showToast('Результати надіслані!', 'success');
        })
        .catch(err => {
            console.error('Помилка надсилання:', err);
            showToast('Помилка надсилання результатів', 'error');
        });
    }
};

/* ============================================
   РОЗДІЛ 3: Форма зворотного зв'язку
   ============================================ */

const FeedbackForm = {
    rating: 0,

    init() {
        const form = document.getElementById('contactForm');
        if (!form) return;

        this.initStarRating();
        this.initCharCounter();
        this.initValidation();
        this.initSubmit();
    },

    /* ----------------------------------------
       Зірочковий рейтинг
       ---------------------------------------- */
    initStarRating() {
        const stars = document.querySelectorAll('.star-btn');
        const valueText = document.getElementById('starValue');

        const labels = ['', 'Погано 😞', 'Так собі 😐', 'Нормально 🙂', 'Добре 😊', 'Чудово! 🤩'];

        stars.forEach(star => {
            star.addEventListener('click', () => {
                this.rating = parseInt(star.dataset.value);

                // Оновлюємо візуальний стан
                stars.forEach(s => {
                    const val = parseInt(s.dataset.value);
                    if (val <= this.rating) {
                        s.textContent = '★';
                        s.classList.add('active');
                    } else {
                        s.textContent = '☆';
                        s.classList.remove('active');
                    }
                });

                valueText.textContent = labels[this.rating] || '';
                this.validateForm();
            });

            // Hover-ефект
            star.addEventListener('mouseenter', () => {
                const hoverVal = parseInt(star.dataset.value);
                stars.forEach(s => {
                    const val = parseInt(s.dataset.value);
                    s.textContent = val <= hoverVal ? '★' : '☆';
                });
            });

            star.addEventListener('mouseleave', () => {
                stars.forEach(s => {
                    const val = parseInt(s.dataset.value);
                    s.textContent = val <= this.rating ? '★' : '☆';
                });
            });
        });
    },

    /* ----------------------------------------
       Лічильник символів
       ---------------------------------------- */
    initCharCounter() {
        const textarea = document.getElementById('fbComment');
        const counter = document.getElementById('charCounter');
        if (!textarea || !counter) return;

        textarea.addEventListener('input', () => {
            const remaining = 500 - textarea.value.length;
            counter.textContent = `Залишилось ${remaining} символів`;

            counter.classList.remove('warning', 'danger');
            if (remaining < 50) counter.classList.add('danger');
            else if (remaining < 100) counter.classList.add('warning');
        });
    },

    /* ----------------------------------------
       Валідація
       ---------------------------------------- */
    initValidation() {
        const name = document.getElementById('fbName');
        const email = document.getElementById('fbEmail');
        const consent = document.getElementById('fbConsent');

        // Валідація на input
        [name, email].forEach(field => {
            field.addEventListener('input', () => this.validateForm());
            field.addEventListener('blur', () => this.validateField(field));
        });

        consent.addEventListener('change', () => this.validateForm());
    },

    validateField(field) {
        const errorEl = document.getElementById(field.id + 'Error');
        let isValid = true;

        if (field.id === 'fbName') {
            isValid = field.value.trim().length >= 2;
        } else if (field.id === 'fbEmail') {
            const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
            isValid = emailRegex.test(field.value.trim());
        }

        if (!isValid && field.value.trim().length > 0) {
            field.classList.add('error');
            if (errorEl) errorEl.classList.add('visible');
        } else {
            field.classList.remove('error');
            if (errorEl) errorEl.classList.remove('visible');
        }

        return isValid || field.value.trim().length === 0;
    },

    validateForm() {
        const name = document.getElementById('fbName').value.trim();
        const email = document.getElementById('fbEmail').value.trim();
        const consent = document.getElementById('fbConsent').checked;
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        const isValid = name.length >= 2 &&
                        emailRegex.test(email) &&
                        this.rating > 0 &&
                        consent;

        document.getElementById('formSubmit').disabled = !isValid;

        // Оновлюємо помилку рейтингу
        const ratingError = document.getElementById('fbRatingError');
        if (ratingError) {
            ratingError.classList.toggle('visible', this.rating === 0 && name.length > 0);
        }

        // Оновлюємо помилку згоди
        const consentError = document.getElementById('fbConsentError');
        if (consentError) {
            consentError.classList.toggle('visible', !consent && name.length > 0);
        }

        return isValid;
    },

    /* ----------------------------------------
       Відправка форми
       ---------------------------------------- */
    initSubmit() {
        const form = document.getElementById('contactForm');

        form.addEventListener('submit', (e) => {
            e.preventDefault();

            if (!this.validateForm()) {
                showToast('Заповніть всі обов\'язкові поля', 'warning');
                return;
            }

            const submitBtn = document.getElementById('formSubmit');
            submitBtn.classList.add('loading');
            submitBtn.disabled = true;

            const data = {
                type: 'feedback',
                timestamp: new Date().toLocaleString('uk-UA'),
                name: document.getElementById('fbName').value.trim(),
                email: document.getElementById('fbEmail').value.trim(),
                age: document.getElementById('fbAge').value || '',
                rating: this.rating,
                bestPart: document.getElementById('fbBest').value || '',
                comment: document.getElementById('fbComment').value.trim()
            };

            // Надсилаємо в Google Sheets
            const SCRIPT_URL = 'YOUR_GOOGLE_APPS_SCRIPT_URL';

            if (SCRIPT_URL === 'YOUR_GOOGLE_APPS_SCRIPT_URL') {
                // Імітуємо відправку
                console.log('Дані форми:', data);
                setTimeout(() => {
                    this.showSuccess();
                    submitBtn.classList.remove('loading');
                }, 1500);
                return;
            }

            fetch(SCRIPT_URL, {
                method: 'POST',
                mode: 'no-cors',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(data)
            })
            .then(() => {
                this.showSuccess();
            })
            .catch(err => {
                console.error('Помилка:', err);
                showToast('Помилка надсилання. Спробуйте ще раз.', 'error');
                submitBtn.disabled = false;
            })
            .finally(() => {
                submitBtn.classList.remove('loading');
            });
        });
    },

    showSuccess() {
        document.getElementById('contactForm').style.display = 'none';
        document.getElementById('formSuccess').classList.add('visible');
        showToast('Дякуємо за відгук!', 'success');
        createConfetti(30);
    }
};

/* ============================================
   РОЗДІЛ 4: FAQ акордеон
   ============================================ */

const FAQ = {
    init() {
        document.querySelectorAll('.faq-question').forEach(question => {
            question.addEventListener('click', () => {
                const item = question.closest('.faq-item');
                const isOpen = item.classList.contains('open');

                // Закриваємо всі
                document.querySelectorAll('.faq-item').forEach(i => i.classList.remove('open'));

                // Відкриваємо поточний (якщо був закритий)
                if (!isOpen) {
                    item.classList.add('open');
                }
            });
        });
    }
};