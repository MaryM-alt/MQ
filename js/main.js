/* ============================================
   MathQuest — Загальні скрипти
   ============================================ */

// Чекаємо повного завантаження DOM
document.addEventListener('DOMContentLoaded', () => {
    // Ініціалізація всіх модулів
    Preloader.init();
    Theme.init();
    Navigation.init();
    Parallax.init();
    ScrollAnimations.init();
    Carousel.init();
    StatsCounter.init();
    ScrollTop.init();
    CurrentYear.init();
});

/* ============================================
   Модуль: Прелоадер
   ============================================ */
const Preloader = {
    init() {
        const preloader = document.getElementById('preloader');
        if (!preloader) return;

        // Ховаємо прелоадер після завантаження сторінки
        window.addEventListener('load', () => {
            setTimeout(() => {
                preloader.classList.add('hidden');
                // Видаляємо з DOM після анімації зникнення
                setTimeout(() => {
                    preloader.remove();
                }, 500);
            }, 800); // Мінімальний час показу прелоадера
        });
    }
};

/* ============================================
   Модуль: Тема (світла/темна)
   Зберігає вибір користувача в localStorage
   ============================================ */
const Theme = {
    init() {
        this.toggle = document.getElementById('themeToggle');
        if (!this.toggle) return;

        // Завантажуємо збережену тему або використовуємо системну
        const savedTheme = localStorage.getItem('mathquest-theme');
        if (savedTheme) {
            document.documentElement.setAttribute('data-theme', savedTheme);
        } else {
            // Перевіряємо системні налаштування
            const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
            if (prefersDark) {
                document.documentElement.setAttribute('data-theme', 'dark');
            }
        }

        // Обробник кліку на перемикач
        this.toggle.addEventListener('click', () => this.toggleTheme());
    },

    toggleTheme() {
        const current = document.documentElement.getAttribute('data-theme');
        const newTheme = current === 'dark' ? 'light' : 'dark';
        document.documentElement.setAttribute('data-theme', newTheme);
        localStorage.setItem('mathquest-theme', newTheme);
    }
};

/* ============================================
   Модуль: Навігація
   Бургер-меню, фіксований хедер, активний пункт
   ============================================ */
const Navigation = {
    init() {
        this.header = document.getElementById('header');
        this.burger = document.getElementById('burger');
        this.menu = document.getElementById('navMenu');

        if (!this.header) return;

        // Бургер-меню
        if (this.burger && this.menu) {
            this.burger.addEventListener('click', () => this.toggleMenu());

            // Закриваємо меню при кліку на посилання
            this.menu.querySelectorAll('.nav-link').forEach(link => {
                link.addEventListener('click', () => this.closeMenu());
            });

            // Закриваємо при кліку поза меню
            document.addEventListener('click', (e) => {
                if (this.menu.classList.contains('open') &&
                    !this.menu.contains(e.target) &&
                    !this.burger.contains(e.target)) {
                    this.closeMenu();
                }
            });

            // Закриваємо при натисканні Escape
            document.addEventListener('keydown', (e) => {
                if (e.key === 'Escape' && this.menu.classList.contains('open')) {
                    this.closeMenu();
                }
            });
        }

        // Тінь хедера при прокручуванні
        window.addEventListener('scroll', () => this.handleScroll(), { passive: true });
        this.handleScroll(); // Перевіряємо початковий стан
    },

    toggleMenu() {
        this.burger.classList.toggle('active');
        this.menu.classList.toggle('open');
        // Блокуємо прокручування body коли меню відкрите
        document.body.style.overflow = this.menu.classList.contains('open') ? 'hidden' : '';
    },

    closeMenu() {
        this.burger.classList.remove('active');
        this.menu.classList.remove('open');
        document.body.style.overflow = '';
    },

    handleScroll() {
        // Додаємо клас "scrolled" коли сторінка прокручена вниз
        if (window.scrollY > 50) {
            this.header.classList.add('scrolled');
        } else {
            this.header.classList.remove('scrolled');
        }
    }
};

/* ============================================
   Модуль: Паралакс ефект для Hero-секції
   Зсуває фонове зображення залежно від scrollY
   ============================================ */
const Parallax = {
    init() {
        this.heroBg = document.getElementById('heroBg');
        this.heroParticles = document.getElementById('heroParticles');
        this.scrollIndicator = document.getElementById('scrollIndicator');

        if (!this.heroBg) return;

        // Використовуємо requestAnimationFrame для плавності
        let ticking = false;
        window.addEventListener('scroll', () => {
            if (!ticking) {
                requestAnimationFrame(() => {
                    this.update();
                    ticking = false;
                });
                ticking = true;
            }
        }, { passive: true });
    },

    update() {
        const scrollY = window.scrollY;
        const heroHeight = document.getElementById('hero')?.offsetHeight || window.innerHeight;

        // Паралакс тільки поки hero видимий
        if (scrollY > heroHeight) return;

        // Зсуваємо фон зі швидкістю 0.5 від прокрутки
        this.heroBg.style.transform = `translateY(${scrollY * 0.5}px)`;

        // Частинки рухаються трохи інакше
        if (this.heroParticles) {
            this.heroParticles.style.transform = `translateY(${scrollY * 0.3}px)`;
        }

        // Стрілка прокручування зникає
        if (this.scrollIndicator) {
            const opacity = Math.max(0, 1 - scrollY / 300);
            this.scrollIndicator.style.opacity = opacity;
        }
    }
};

/* ============================================
   Модуль: Анімації при прокручуванні
   Використовує Intersection Observer API
   ============================================ */
const ScrollAnimations = {
    init() {
        // Знаходимо всі елементи з класом "reveal-on-scroll"
        const elements = document.querySelectorAll('.reveal-on-scroll');
        if (elements.length === 0) return;

        // Створюємо спостерігач
        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    // Елемент потрапив у видиму область
                    entry.target.classList.add('revealed');
                    // Припиняємо спостереження (анімація лише один раз)
                    observer.unobserve(entry.target);
                }
            });
        }, {
            threshold: 0.15, // Спрацьовує коли 15% елементу видимо
            rootMargin: '0px 0px -50px 0px' // Невеликий зсув знизу
        });

        // Підключаємо спостерігач до кожного елементу
        elements.forEach(el => observer.observe(el));
    }
};

/* ============================================
   Модуль: Карусель відгуків
   Автоперемикання + ручне управління
   ============================================ */
const Carousel = {
    currentIndex: 0,
    autoPlayInterval: null,
    totalSlides: 0,

    init() {
        this.track = document.getElementById('carouselTrack');
        this.dotsContainer = document.getElementById('carouselDots');
        this.prevBtn = document.getElementById('carouselPrev');
        this.nextBtn = document.getElementById('carouselNext');

        if (!this.track) return;

        // Рахуємо кількість слайдів
        this.slides = this.track.querySelectorAll('.review-card');
        this.totalSlides = this.slides.length;

        if (this.totalSlides === 0) return;

        // Створюємо точки навігації
        this.createDots();

        // Обробники кнопок
        if (this.prevBtn) {
            this.prevBtn.addEventListener('click', () => {
                this.goTo(this.currentIndex - 1);
                this.resetAutoPlay();
            });
        }

        if (this.nextBtn) {
            this.nextBtn.addEventListener('click', () => {
                this.goTo(this.currentIndex + 1);
                this.resetAutoPlay();
            });
        }

        // Підтримка свайпів на мобільних
        this.initSwipe();

        // Автоперемикання кожні 5 секунд
        this.startAutoPlay();

        // Ставимо на паузу при наведенні
        const carousel = document.getElementById('carousel');
        if (carousel) {
            carousel.addEventListener('mouseenter', () => this.stopAutoPlay());
            carousel.addEventListener('mouseleave', () => this.startAutoPlay());
        }
    },

    createDots() {
        if (!this.dotsContainer) return;

        for (let i = 0; i < this.totalSlides; i++) {
            const dot = document.createElement('button');
            dot.classList.add('carousel-dot');
            if (i === 0) dot.classList.add('active');
            dot.setAttribute('aria-label', `Перейти до відгуку ${i + 1}`);
            dot.addEventListener('click', () => {
                this.goTo(i);
                this.resetAutoPlay();
            });
            this.dotsContainer.appendChild(dot);
        }

        this.dots = this.dotsContainer.querySelectorAll('.carousel-dot');
    },

    goTo(index) {
        // Циклічне перемикання
        if (index < 0) index = this.totalSlides - 1;
        if (index >= this.totalSlides) index = 0;

        this.currentIndex = index;
        // Зсуваємо стрічку
        this.track.style.transform = `translateX(-${index * 100}%)`;

        // Оновлюємо активну точку
        if (this.dots) {
            this.dots.forEach((dot, i) => {
                dot.classList.toggle('active', i === index);
            });
        }
    },

    startAutoPlay() {
        this.stopAutoPlay(); // Спочатку зупиняємо попередній інтервал
        this.autoPlayInterval = setInterval(() => {
            this.goTo(this.currentIndex + 1);
        }, 5000);
    },

    stopAutoPlay() {
        if (this.autoPlayInterval) {
            clearInterval(this.autoPlayInterval);
            this.autoPlayInterval = null;
        }
    },

    resetAutoPlay() {
        this.stopAutoPlay();
        this.startAutoPlay();
    },

    // Свайпи для мобільних
    initSwipe() {
        let startX = 0;
        let endX = 0;
        const minSwipeDistance = 50;

        this.track.addEventListener('touchstart', (e) => {
            startX = e.touches[0].clientX;
        }, { passive: true });

        this.track.addEventListener('touchmove', (e) => {
            endX = e.touches[0].clientX;
        }, { passive: true });

        this.track.addEventListener('touchend', () => {
            const distance = startX - endX;
            if (Math.abs(distance) > minSwipeDistance) {
                if (distance > 0) {
                    // Свайп вліво — наступний
                    this.goTo(this.currentIndex + 1);
                } else {
                    // Свайп вправо — попередній
                    this.goTo(this.currentIndex - 1);
                }
                this.resetAutoPlay();
            }
        });
    }
};

/* ============================================
   Модуль: Анімований лічильник статистики
   Рахує від 0 до цільового значення при скролі
   ============================================ */
const StatsCounter = {
    animated: false,

    init() {
        const statsSection = document.getElementById('stats');
        if (!statsSection) return;

        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                // Запускаємо лічильник тільки один раз
                if (entry.isIntersecting && !this.animated) {
                    this.animated = true;
                    this.animateCounters();
                    observer.unobserve(entry.target);
                }
            });
        }, {
            threshold: 0.3 // Спрацьовує коли 30% секції видимо
        });

        observer.observe(statsSection);
    },

    animateCounters() {
        const counters = document.querySelectorAll('.stat-number[data-target]');
        counters.forEach(counter => {
            const target = parseInt(counter.getAttribute('data-target'));
            const duration = 2000; // 2 секунди
            const startTime = performance.now();

            const updateCounter = (currentTime) => {
                const elapsed = currentTime - startTime;
                const progress = Math.min(elapsed / duration, 1);

                // Функція плавності (ease-out)
                const easeOut = 1 - Math.pow(1 - progress, 3);
                const currentValue = Math.floor(target * easeOut);

                counter.textContent = currentValue.toLocaleString('uk-UA');

                if (progress < 1) {
                    requestAnimationFrame(updateCounter);
                } else {
                    // Фінальне значення з "+"
                    counter.textContent = target.toLocaleString('uk-UA') + '+';
                }
            };

            requestAnimationFrame(updateCounter);
        });
    }
};

/* ============================================
   Модуль: Кнопка "Прокрутити вгору"
   ============================================ */
const ScrollTop = {
    init() {
        this.button = document.getElementById('scrollTop');
        if (!this.button) return;

        // Показуємо/ховаємо кнопку залежно від позиції прокрутки
        window.addEventListener('scroll', () => {
            if (window.scrollY > 500) {
                this.button.classList.add('visible');
            } else {
                this.button.classList.remove('visible');
            }
        }, { passive: true });

        // Плавне прокручування вгору при кліку
        this.button.addEventListener('click', () => {
            window.scrollTo({
                top: 0,
                behavior: 'smooth'
            });
        });
    }
};

/* ============================================
   Модуль: Поточний рік у футері
   ============================================ */
const CurrentYear = {
    init() {
        const yearSpan = document.getElementById('currentYear');
        if (yearSpan) {
            yearSpan.textContent = new Date().getFullYear();
        }
    }
};

/* ============================================
   Утиліти (доступні глобально для інших скриптів)
   ============================================ */

/**
 * Створює модальне вікно
 * @param {string} title - Заголовок
 * @param {string} content - HTML-вміст
 * @param {Function} onClose - Функція при закритті
 * @returns {HTMLElement} - Елемент модального вікна
 */
function createModal(title, content, onClose) {
    // Видаляємо попереднє модальне вікно, якщо є
    const existing = document.querySelector('.modal-overlay');
    if (existing) existing.remove();

    // Створюємо overlay
    const overlay = document.createElement('div');
    overlay.className = 'modal-overlay';
    overlay.style.cssText = `
        position: fixed;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        background: var(--overlay);
        z-index: 5000;
        display: flex;
        align-items: center;
        justify-content: center;
        animation: modalFadeIn 0.3s ease;
    `;

    // Створюємо контейнер модального вікна
    const modal = document.createElement('div');
    modal.className = 'modal-content';
    modal.style.cssText = `
        background: var(--bg-primary);
        border-radius: var(--radius-lg);
        padding: var(--space-xl);
        max-width: 500px;
        width: 90%;
        max-height: 80vh;
        overflow-y: auto;
        position: relative;
        animation: scaleIn 0.3s ease;
    `;

    // Кнопка закриття
    const closeBtn = document.createElement('button');
    closeBtn.className = 'modal-close';
    closeBtn.innerHTML = '×';
    closeBtn.style.cssText = `
        position: absolute;
        top: 15px;
        right: 15px;
        font-size: 1.5rem;
        width: 35px;
        height: 35px;
        border-radius: 50%;
        display: flex;
        align-items: center;
        justify-content: center;
        transition: all 0.2s;
        background: var(--bg-tertiary);
        cursor: pointer;
        border: none;
        color: var(--text-primary);
    `;

    // Заголовок
    const titleEl = document.createElement('h3');
    titleEl.style.cssText = `
        font-size: 1.3rem;
        margin-bottom: var(--space-md);
        padding-right: 40px;
        color: var(--text-primary);
    `;
    titleEl.textContent = title;

    // Вміст
    const contentEl = document.createElement('div');
    contentEl.innerHTML = content;

    modal.appendChild(closeBtn);
    modal.appendChild(titleEl);
    modal.appendChild(contentEl);
    overlay.appendChild(modal);
    document.body.appendChild(overlay);

    // Блокуємо прокрутку body
    document.body.style.overflow = 'hidden';

    // Функція закриття
    const close = () => {
        overlay.style.animation = 'modalFadeIn 0.3s ease reverse';
        modal.style.animation = 'scaleIn 0.3s ease reverse';
        setTimeout(() => {
            overlay.remove();
            document.body.style.overflow = '';
            if (typeof onClose === 'function') onClose();
        }, 250);
    };

    // Закриття при кліку на overlay
    overlay.addEventListener('click', (e) => {
        if (e.target === overlay) close();
    });

    // Закриття при кліку на кнопку
    closeBtn.addEventListener('click', close);

    // Закриття при натисканні Escape
    const escHandler = (e) => {
        if (e.key === 'Escape') {
            close();
            document.removeEventListener('keydown', escHandler);
        }
    };
    document.addEventListener('keydown', escHandler);

    return overlay;
}

/**
 * Показує коротке повідомлення (toast)
 * @param {string} message - Текст повідомлення
 * @param {string} type - Тип: 'success', 'error', 'info', 'warning'
 * @param {number} duration - Тривалість показу в мс
 */
function showToast(message, type = 'info', duration = 3000) {
    // Створюємо контейнер для тостів, якщо ще немає
    let container = document.getElementById('toast-container');
    if (!container) {
        container = document.createElement('div');
        container.id = 'toast-container';
        container.style.cssText = `
            position: fixed;
            top: 90px;
            right: 20px;
            z-index: 9000;
            display: flex;
            flex-direction: column;
            gap: 10px;
            max-width: 350px;
        `;
        document.body.appendChild(container);
    }

    // Кольори за типом
    const colors = {
        success: { bg: '#00b894', icon: '✅' },
        error: { bg: '#e17055', icon: '❌' },
        warning: { bg: '#fdcb6e', icon: '⚠️' },
        info: { bg: '#74b9ff', icon: 'ℹ️' }
    };

    const { bg, icon } = colors[type] || colors.info;

    // Створюємо тост
    const toast = document.createElement('div');
    toast.style.cssText = `
        background: ${bg};
        color: #fff;
        padding: 12px 20px;
        border-radius: 10px;
        box-shadow: 0 4px 15px rgba(0,0,0,0.2);
        display: flex;
        align-items: center;
        gap: 10px;
        font-size: 0.95rem;
        font-weight: 500;
        animation: fadeInRight 0.3s ease;
        cursor: pointer;
    `;
    toast.innerHTML = `<span>${icon}</span><span>${message}</span>`;

    container.appendChild(toast);

    // Видаляємо через вказаний час
    const removeToast = () => {
        toast.style.animation = 'fadeOutUp 0.3s ease forwards';
        setTimeout(() => toast.remove(), 300);
    };

    setTimeout(removeToast, duration);
    toast.addEventListener('click', removeToast);
}

/**
 * Генерує конфетті
 * @param {number} count - Кількість частинок
 */
function createConfetti(count = 50) {
    const colors = ['#6c5ce7', '#00cec9', '#fdcb6e', '#e17055', '#00b894', '#a29bfe', '#ff7675'];

    for (let i = 0; i < count; i++) {
        const confetti = document.createElement('div');
        confetti.classList.add('confetti-piece');
        confetti.style.left = Math.random() * 100 + 'vw';
        confetti.style.backgroundColor = colors[Math.floor(Math.random() * colors.length)];
        confetti.style.animationDuration = (Math.random() * 2 + 2) + 's';
        confetti.style.animationDelay = Math.random() * 2 + 's';
        confetti.style.width = (Math.random() * 8 + 5) + 'px';
        confetti.style.height = (Math.random() * 8 + 5) + 'px';
        document.body.appendChild(confetti);

        // Видаляємо після анімації
        setTimeout(() => confetti.remove(), 5000);
    }
}

/**
 * Зберігає дані в localStorage з обробкою помилок
 * @param {string} key - Ключ
 * @param {*} value - Значення (буде серіалізоване в JSON)
 */
function saveToStorage(key, value) {
    try {
        localStorage.setItem(key, JSON.stringify(value));
        return true;
    } catch (e) {
        console.warn('Помилка збереження в localStorage:', e);
        return false;
    }
}

/**
 * Зчитує дані з localStorage
 * @param {string} key - Ключ
 * @param {*} defaultValue - Значення за замовчуванням
 * @returns {*} - Розпарсене значення або defaultValue
 */
function loadFromStorage(key, defaultValue = null) {
    try {
        const data = localStorage.getItem(key);
        return data ? JSON.parse(data) : defaultValue;
    } catch (e) {
        console.warn('Помилка читання з localStorage:', e);
        return defaultValue;
    }
}

/**
 * Форматує час у формат MM:SS
 * @param {number} seconds - Кількість секунд
 * @returns {string} - Відформатований рядок
 */
function formatTime(seconds) {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
}

/**
 * Генерує випадкове ціле число в діапазоні [min, max]
 * @param {number} min
 * @param {number} max
 * @returns {number}
 */
function randomInt(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
}

/**
 * Перемішує масив (алгоритм Фішера-Єтса)
 * @param {Array} array - Вхідний масив
 * @returns {Array} - Новий перемішаний масив
 */
function shuffleArray(array) {
    const shuffled = [...array]; // Створюємо копію
    for (let i = shuffled.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    return shuffled;
}