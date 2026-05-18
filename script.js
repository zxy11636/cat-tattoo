document.addEventListener('DOMContentLoaded', function () {
    /* ========================================
       CAROUSEL LOGIC
       ======================================== */
    const carousels = document.querySelectorAll('.carousel');

    carousels.forEach(carousel => {
        const track = carousel.querySelector('.carousel__track');
        const slides = Array.from(track.children);
        const prevButton = carousel.querySelector('.carousel__btn--prev');
        const nextButton = carousel.querySelector('.carousel__btn--next');

        let currentIndex = 0;

        // Добавляем переменную --i для каскадной анимации слайдов
        slides.forEach((slide, index) => {
            slide.style.setProperty('--i', index);
        });

        const getVisibleSlides = () => {
            const windowWidth = window.innerWidth;
            if (windowWidth < 480) return 1;
            if (windowWidth < 768) return 2;
            return 4;
        };

        const getSlideMetrics = () => {
            const firstSlide = slides[0];
            if (!firstSlide) return { slideWidth: 0, gap: 0 };

            const slideWidth = firstSlide.offsetWidth;
            const trackStyle = window.getComputedStyle(track);
            const gap = parseInt(trackStyle.gap) || 16;

            return { slideWidth, gap };
        };

        const getMaxIndex = () => {
            const visibleSlides = getVisibleSlides();
            return Math.max(0, slides.length - visibleSlides);
        };

        const updateButtons = () => {
            const maxIndex = getMaxIndex();
            prevButton.disabled = currentIndex === 0;
            nextButton.disabled = currentIndex >= maxIndex;
        };

        const goToSlide = (index) => {
            const { slideWidth, gap } = getSlideMetrics();
            const maxIndex = getMaxIndex();

            index = Math.max(0, Math.min(index, maxIndex));
            const translateX = index * (slideWidth + gap);
            track.style.transform = `translateX(-${translateX}px)`;
            currentIndex = index;

            updateButtons();
        };

        const nextSlide = () => {
            const maxIndex = getMaxIndex();
            if (currentIndex < maxIndex) goToSlide(currentIndex + 1);
        };

        const prevSlide = () => {
            if (currentIndex > 0) goToSlide(currentIndex - 1);
        };

        let resizeTimer;
        const handleResize = () => {
            clearTimeout(resizeTimer);
            resizeTimer = setTimeout(() => {
                const oldMaxIndex = getMaxIndex();
                if (currentIndex > oldMaxIndex) {
                    goToSlide(oldMaxIndex);
                } else {
                    goToSlide(currentIndex);
                }
            }, 100);
        };

        const init = () => {
            goToSlide(0);
            window.addEventListener('resize', handleResize);
        };

        nextButton.addEventListener('click', nextSlide);
        prevButton.addEventListener('click', prevSlide);

        [prevButton, nextButton].forEach(btn => {
            btn.addEventListener('mousedown', (e) => {
                if (btn.disabled) e.preventDefault();
            });
        });

        init();
    });

    /* ========================================
       SCROLL ANIMATIONS — Intersection Observer
       ======================================== */
    if ('IntersectionObserver' in window) {
        const animateElements = document.querySelectorAll(
            '.animate-fade-up, .animate-slide-left, .animate-slide-right, .animate-scale, .animate-fade'
        );

        // Сначала ставим анимации на паузу и сохраняем исходные задержки
        animateElements.forEach(el => {
            const originalDelay = el.style.animationDelay || '';
            el.style.animationPlayState = 'paused';
            el.style.animationFillMode = 'forwards';
            // Сохраняем задержку в дата-атрибуте
            if (originalDelay) {
                el.dataset.originalDelay = originalDelay;
            }
            el.style.animationDelay = '0s'; // Сбрасываем, чтобы не ждать при скролле
        });

        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    const el = entry.target;
                    // Восстанавливаем оригинальную задержку для каскадного эффекта
                    if (el.dataset.originalDelay) {
                        el.style.animationDelay = el.dataset.originalDelay;
                    }
                    // Запускаем анимацию
                    el.style.animationPlayState = 'running';
                    // Перестаём наблюдать за элементом
                    observer.unobserve(el);
                }
            });
        }, {
            threshold: 0.15, // Срабатывает, когда видно 15% элемента
            rootMargin: '0px 0px -50px 0px' // Небольшой запас снизу
        });

        // Начинаем наблюдать за всеми анимируемыми элементами
        animateElements.forEach(el => observer.observe(el));
    }
});