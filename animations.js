// Advanced Animations for ARTN LABS

class AnimationManager {
    constructor() {
        this.observers = [];
        this.init();
    }

    init() {
        // Initialize Intersection Observer for scroll animations
        this.initScrollAnimations();
        
        // Initialize cursor effects
        this.initCursorEffects();
        
        // Initialize particle effects
        this.initParticleEffects();
        
        // Initialize scroll progress
        this.initScrollProgress();
        
        // Initialize page transitions
        this.initPageTransitions();
    }

    initScrollAnimations() {
        const observerOptions = {
            threshold: 0.1,
            rootMargin: '0px 0px -50px 0px'
        };

        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('animate-in');
                    
                    // Add specific animation based on data attribute
                    const animation = entry.target.dataset.animation;
                    if (animation) {
                        entry.target.classList.add(animation);
                    }
                    
                    observer.unobserve(entry.target);
                }
            });
        }, observerOptions);

        // Observe all elements with animation classes
        document.querySelectorAll('.animate-on-scroll').forEach(el => {
            observer.observe(el);
        });

        // Observe elements with specific data attributes
        document.querySelectorAll('[data-animation]').forEach(el => {
            observer.observe(el);
        });
    }

    initCursorEffects() {
        const cursor = document.createElement('div');
        cursor.className = 'custom-cursor';
        cursor.style.cssText = `
            position: fixed;
            width: 20px;
            height: 20px;
            border: 2px solid var(--primary);
            border-radius: 50%;
            pointer-events: none;
            z-index: 9999;
            transition: width 0.2s, height 0.2s, transform 0.2s;
            transform: translate(-50%, -50%);
            mix-blend-mode: difference;
        `;

        const cursorDot = document.createElement('div');
        cursorDot.className = 'cursor-dot';
        cursorDot.style.cssText = `
            position: fixed;
            width: 4px;
            height: 4px;
            background: var(--accent);
            border-radius: 50%;
            pointer-events: none;
            z-index: 10000;
            transform: translate(-50%, -50%);
        `;

        document.body.appendChild(cursor);
        document.body.appendChild(cursorDot);

        let mouseX = 0;
        let mouseY = 0;
        let cursorX = 0;
        let cursorY = 0;
        let dotX = 0;
        let dotY = 0;

        document.addEventListener('mousemove', (e) => {
            mouseX = e.clientX;
            mouseY = e.clientY;
        });

        // Smooth cursor animation
        function animateCursor() {
            // Main cursor (lagging effect)
            cursorX += (mouseX - cursorX) * 0.1;
            cursorY += (mouseY - cursorY) * 0.1;
            cursor.style.left = cursorX + 'px';
            cursor.style.top = cursorY + 'px';

            // Dot cursor (immediate)
            dotX = mouseX;
            dotY = mouseY;
            cursorDot.style.left = dotX + 'px';
            cursorDot.style.top = dotY + 'px';

            requestAnimationFrame(animateCursor);
        }

        animateCursor();

        // Cursor hover effects
        const hoverElements = document.querySelectorAll('a, button, .hover-effect');
        
        hoverElements.forEach(el => {
            el.addEventListener('mouseenter', () => {
                cursor.style.width = '40px';
                cursor.style.height = '40px';
                cursor.style.borderColor = 'var(--accent)';
            });

            el.addEventListener('mouseleave', () => {
                cursor.style.width = '20px';
                cursor.style.height = '20px';
                cursor.style.borderColor = 'var(--primary)';
            });
        });

        // Hide cursor when not moving
        let timeout;
        document.addEventListener('mousemove', () => {
            cursor.style.opacity = '1';
            cursorDot.style.opacity = '1';
            clearTimeout(timeout);
            
            timeout = setTimeout(() => {
                cursor.style.opacity = '0';
                cursorDot.style.opacity = '0';
            }, 3000);
        });
    }

    initParticleEffects() {
        // Create particle container
        const particleContainer = document.createElement('div');
        particleContainer.className = 'particle-container';
        particleContainer.style.cssText = `
            position: fixed;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            pointer-events: none;
            z-index: -1;
            overflow: hidden;
        `;

        document.body.appendChild(particleContainer);

        // Create particles
        const particleCount = 30;
        const colors = ['#6366f1', '#8b5cf6', '#06b6d4', '#3b82f6'];

        for (let i = 0; i < particleCount; i++) {
            const particle = document.createElement('div');
            particle.className = 'particle';
            
            // Random properties
            const size = Math.random() * 3 + 1;
            const color = colors[Math.floor(Math.random() * colors.length)];
            const duration = Math.random() * 10 + 10;
            const delay = Math.random() * 5;
            
            // Random position
            const posX = Math.random() * 100;
            const posY = Math.random() * 100;
            
            // Random movement
            const tx = (Math.random() - 0.5) * 200;
            const ty = (Math.random() - 0.5) * 200;

            particle.style.cssText = `
                position: absolute;
                width: ${size}px;
                height: ${size}px;
                background: ${color};
                border-radius: 50%;
                left: ${posX}%;
                top: ${posY}%;
                opacity: ${Math.random() * 0.3 + 0.1};
                --tx: ${tx}px;
                --ty: ${ty}px;
                animation: particle ${duration}s ease-in-out ${delay}s infinite;
            `;

            particleContainer.appendChild(particle);
        }
    }

    initScrollProgress() {
        const progressBar = document.createElement('div');
        progressBar.className = 'scroll-progress';
        document.body.appendChild(progressBar);

        window.addEventListener('scroll', () => {
            const windowHeight = document.documentElement.scrollHeight - document.documentElement.clientHeight;
            const scrolled = (window.scrollY / windowHeight) * 100;
            progressBar.style.width = scrolled + '%';
        });
    }

    initPageTransitions() {
        // Add page transition styles
        const style = document.createElement('style');
        style.textContent = `
            .page-transition {
                position: fixed;
                top: 0;
                left: 0;
                width: 100%;
                height: 100%;
                background: var(--darker);
                z-index: 9999;
                transform: translateY(100%);
            }
            
            .page-transition.active {
                animation: slideUp 0.6s ease-in-out forwards;
            }
            
            @keyframes slideUp {
                0% {
                    transform: translateY(100%);
                }
                50% {
                    transform: translateY(0);
                }
                100% {
                    transform: translateY(-100%);
                }
            }
        `;
        document.head.appendChild(style);

        // Add transition to all internal links
        document.addEventListener('click', (e) => {
            const link = e.target.closest('a');
            
            if (link && link.href && link.href.includes(window.location.origin) && !link.href.includes('#')) {
                e.preventDefault();
                
                const transition = document.createElement('div');
                transition.className = 'page-transition';
                document.body.appendChild(transition);
                
                setTimeout(() => {
                    transition.classList.add('active');
                }, 10);
                
                setTimeout(() => {
                    window.location.href = link.href;
                }, 300);
            }
        });
    }

    // Add animation to element
    animate(element, animation, duration = 1000) {
        return new Promise((resolve) => {
            element.style.animation = `${animation} ${duration}ms ease-out`;
            
            setTimeout(() => {
                element.style.animation = '';
                resolve();
            }, duration);
        });
    }

    // Create confetti effect
    createConfetti(x, y, count = 50) {
        const colors = ['#6366f1', '#8b5cf6', '#06b6d4', '#3b82f6', '#10b981', '#f59e0b'];
        
        for (let i = 0; i < count; i++) {
            const confetti = document.createElement('div');
            confetti.className = 'confetti';
            
            const color = colors[Math.floor(Math.random() * colors.length)];
            const size = Math.random() * 10 + 5;
            const rotation = Math.random() * 360;
            const duration = Math.random() * 2 + 1;
            const delay = Math.random() * 0.5;
            
            const velocityX = (Math.random() - 0.5) * 20;
            const velocityY = (Math.random() - 0.5) * 20 - 10;
            
            confetti.style.cssText = `
                position: fixed;
                width: ${size}px;
                height: ${size}px;
                background: ${color};
                left: ${x}px;
                top: ${y}px;
                border-radius: ${Math.random() > 0.5 ? '50%' : '0'};
                transform: rotate(${rotation}deg);
                pointer-events: none;
                z-index: 9998;
                animation: confettiFall ${duration}s ease-out ${delay}s forwards;
            `;
            
            // Add custom animation for this confetti
            const keyframes = `
                @keyframes confettiFall-${i} {
                    0% {
                        transform: translate(0, 0) rotate(0deg);
                        opacity: 1;
                    }
                    100% {
                        transform: translate(${velocityX * 100}px, ${velocityY * 100 + 500}px) rotate(${rotation + 720}deg);
                        opacity: 0;
                    }
                }
            `;
            
            const style = document.createElement('style');
            style.textContent = keyframes;
            document.head.appendChild(style);
            
            confetti.style.animation = `confettiFall-${i} ${duration}s ease-out ${delay}s forwards`;
            
            document.body.appendChild(confetti);
            
            // Remove confetti after animation
            setTimeout(() => {
                confetti.remove();
                style.remove();
            }, (duration + delay) * 1000);
        }
    }

    // Typewriter effect
    typewriter(element, text, speed = 50) {
        return new Promise((resolve) => {
            let i = 0;
            element.textContent = '';
            
            const timer = setInterval(() => {
                if (i < text.length) {
                    element.textContent += text.charAt(i);
                    i++;
                } else {
                    clearInterval(timer);
                    resolve();
                }
            }, speed);
        });
    }

    // Counter animation
    animateCounter(element, target, duration = 2000) {
        const start = parseInt(element.textContent) || 0;
        const increment = target / (duration / 16); // 60fps
        
        let current = start;
        const timer = setInterval(() => {
            current += increment;
            
            if (current >= target) {
                current = target;
                clearInterval(timer);
            }
            
            element.textContent = Math.floor(current).toLocaleString();
        }, 16);
    }
}

// Initialize animation manager when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    window.animationManager = new AnimationManager();
    
    // Add animation classes to elements
    document.querySelectorAll('.service-card, .feature-card, .package-card').forEach((card, index) => {
        card.classList.add('animate-on-scroll');
        card.style.animationDelay = `${index * 0.1}s`;
    });
    
    // Add hover effects to buttons
    document.querySelectorAll('.btn').forEach(btn => {
        btn.classList.add('hover-lift', 'hover-glow');
    });
    
    // Add ripple effect to buttons
    document.querySelectorAll('.btn').forEach(btn => {
        btn.addEventListener('click', function(e) {
            const ripple = document.createElement('span');
            const rect = this.getBoundingClientRect();
            const size = Math.max(rect.width, rect.height);
            const x = e.clientX - rect.left - size / 2;
            const y = e.clientY - rect.top - size / 2;
            
            ripple.style.cssText = `
                position: absolute;
                border-radius: 50%;
                background: rgba(255, 255, 255, 0.3);
                width: ${size}px;
                height: ${size}px;
                top: ${y}px;
                left: ${x}px;
                transform: scale(0);
                animation: ripple 0.6s linear;
            `;
            
            this.appendChild(ripple);
            
            setTimeout(() => ripple.remove(), 600);
        });
    });
});

// Add ripple animation to styles
const rippleStyle = document.createElement('style');
rippleStyle.textContent = `
    @keyframes ripple {
        to {
            transform: scale(4);
            opacity: 0;
        }
    }
    
    .btn {
        position: relative;
        overflow: hidden;
    }
`;
document.head.appendChild(rippleStyle);