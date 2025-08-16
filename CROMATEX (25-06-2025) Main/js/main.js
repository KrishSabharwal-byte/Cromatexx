// Hero Carousel
class HeroCarousel {
    constructor() {
        this.slides = document.querySelectorAll('.hero-slide');
        this.dotsContainer = document.querySelector('.hero-dots');
        this.currentSlide = 0;
        this.slideDuration = 2500; // 2.5 seconds
        this.slideInterval = null;
        this.touchStartX = 0;
        this.touchEndX = 0;

        this.init();
    }

    init() {
        // Create dots
        this.createDots();
        
        // Show first slide
        this.showSlide(this.currentSlide); 
        
        // Start auto slide with a small delay to ensure DOM is ready
        setTimeout(() => {
            this.startAutoSlide();
        }, 100);
        
        // Event delegation for dot navigation
        if (this.dotsContainer) {
            this.dotsContainer.addEventListener('click', (e) => {
                if (e.target.classList.contains('hero-dot')) {
                    const slideIndex = parseInt(e.target.dataset.slide);
                    this.showSlide(slideIndex);
                    this.startAutoSlide(); // Restart auto-slide after manual navigation
                }
            });
        }
        
        // Touch events for mobile
        const hero = document.querySelector('.hero');
        if (hero) {
            hero.addEventListener('touchstart', (e) => {
                this.touchStartX = e.changedTouches[0].screenX;
                this.pauseAutoSlide();
            }, false);
            
            hero.addEventListener('touchend', (e) => {
                this.touchEndX = e.changedTouches[0].screenX;
                this.handleSwipe();
                this.startAutoSlide();
            }, false);
        }
    }
    
    createDots() {
        if (!this.dotsContainer) return;
        
        // Clear existing dots
        this.dotsContainer.innerHTML = '';
        
        // Create dots based on number of slides
        this.slides.forEach((_, i) => {
            const dot = document.createElement('button');
            dot.classList.add('hero-dot');
            dot.dataset.slide = i;
            if (i === 0) dot.classList.add('active');
            this.dotsContainer.appendChild(dot);
        });
    }
    
    updateDots() {
        const dots = document.querySelectorAll('.hero-dot');
        dots.forEach((dot, i) => {
            if (i === this.currentSlide) {
                dot.classList.add('active');
            } else {
                dot.classList.remove('active');
            }
        });
    }
    
    showSlide(index) {
        // Hide all slides
        this.slides.forEach(slide => {
            slide.classList.remove('active');
        });
        
        // Show current slide
        this.slides[index].classList.add('active');
        this.currentSlide = index;
        
        // Update dots
        this.updateDots();
    }
    
    nextSlide() {
        let nextIndex = (this.currentSlide + 1) % this.slides.length;
        this.showSlide(nextIndex);
    }
    
    prevSlide() {
        let prevIndex = (this.currentSlide - 1 + this.slides.length) % this.slides.length;
        this.showSlide(prevIndex);
    }
    
    startAutoSlide() {
        // Clear any existing interval
        this.pauseAutoSlide();
        
        // Start the interval
        this.slideInterval = setInterval(() => {
            this.nextSlide();
        }, this.slideDuration);
        
        // Add visibility change listener if not already added
        document.removeEventListener('visibilitychange', this.handleVisibilityChange);
        document.addEventListener('visibilitychange', this.handleVisibilityChange);
        
        // Add a page focus event listener as an additional safety measure
        window.addEventListener('focus', this.handlePageFocus);
    }
    
    handleVisibilityChange = () => {
        if (!document.hidden) {
            // When coming back to the tab, restart the carousel
            this.pauseAutoSlide();
            // Use requestAnimationFrame to ensure the tab is fully visible
            requestAnimationFrame(() => {
                this.startAutoSlide();
            });
        }
    }
    
    handlePageFocus = () => {
        // When the page gains focus, ensure the carousel is running
        if (!this.slideInterval) {
            this.startAutoSlide();
        }
    }
    
    pauseAutoSlide() {
        if (this.slideInterval) {
            clearInterval(this.slideInterval);
            this.slideInterval = null;
        }
        // Don't remove the visibility change listener here
        // We want to keep it active to handle tab switching
    }
    
    // Clean up all event listeners when the carousel is no longer needed
    destroy() {
        this.pauseAutoSlide();
        document.removeEventListener('visibilitychange', this.handleVisibilityChange);
        window.removeEventListener('focus', this.handlePageFocus);
    }
    
    handleSwipe() {
        const swipeThreshold = 50; // Minimum distance for a swipe to trigger
        const swipeDistance = this.touchStartX - this.touchEndX;
        
        if (Math.abs(swipeDistance) > swipeThreshold) {
            if (swipeDistance > 0) {
                this.nextSlide(); // Swipe left
            } else {
                this.prevSlide(); // Swipe right
            }
        }
    }
}

document.addEventListener('DOMContentLoaded', () => {
    const dropdown = document.querySelector('.dropdown');
    const dropdownLink = document.querySelector('.dropdown > a');
    const header = document.querySelector('.header');
    
    if (dropdown && dropdownLink) {
        dropdownLink.addEventListener('click', (e) => {
            e.preventDefault();
            const isOpen = dropdown.classList.toggle('open');
            
            // Toggle header background and class
            if (isOpen) {
                isDropdownOpen = true;
                // Add a small delay to ensure smooth transition
                requestAnimationFrame(() => {
                    header.classList.add('has-dropdown-open', 'scrolled');
                    document.addEventListener('click', closeOnClickOutside);
                    // Enable scrolling with dropdown open
                    document.body.style.overflow = 'auto';
                    // Force reflow to ensure smooth animation
                    void header.offsetHeight;
                });
            } else {
                isDropdownOpen = false;
                // Wait for transition to complete before removing classes
                header.addEventListener('transitionend', function handler() {
                    header.removeEventListener('transitionend', handler);
                    if (window.pageYOffset <= 10) {
                        header.classList.remove('scrolled');
                    }
                    document.body.style.overflow = 'auto';
                    // Re-enable scroll handling after dropdown closes
                    handleScroll();
                }, { once: true });
                
                header.classList.remove('has-dropdown-open');
                document.removeEventListener('click', closeOnClickOutside);
            }
        });
    }
    
    function closeOnClickOutside(e) {
        if (!dropdown.contains(e.target) && e.target !== dropdownLink) {
            dropdown.classList.remove('open');
            resetHeaderBackground();
            document.removeEventListener('click', closeOnClickOutside);
            document.body.style.overflow = '';
        }
    }
    
    function resetHeaderBackground() {
        if (window.scrollY <= 10) {
            header.classList.remove('scrolled');
        }
    }
    
    // Initialize carousel if it exists on the page
    if (document.querySelector('.hero-slides')) {
        const heroCarousel = new HeroCarousel();
    }
    
    // Set initial header state
    if (window.location.pathname.includes('textile_effects.html') || 
        window.location.pathname.includes('Fiber.html') || 
        window.location.pathname.includes('Leather.html')) {
        header.classList.add('white-header');
    }
    
    // Handle header scroll effect
    let lastScroll = 0;
    let ticking = false;
    let isDropdownOpen = false;
    
    function handleScroll() {
        if (isDropdownOpen) return; // Skip scroll handling if dropdown is open
        
        if (!ticking) {
            window.requestAnimationFrame(() => {
                const currentScroll = window.pageYOffset;
                
                // Only update if scroll position changed significantly
                if (Math.abs(lastScroll - currentScroll) > 2) {
                    if (currentScroll > 10) {
                        header.classList.add('scrolled');
                        header.classList.remove('white-header');
                    } else {
                        header.classList.remove('scrolled');
                        // Only add white-header if we're on a page that needs it (like textile_effects.html)
                        if (window.location.pathname.includes('textile_effects.html') || 
                            window.location.pathname.includes('Fiber.html') || 
                            window.location.pathname.includes('Leather.html')) {
                            header.classList.add('white-header');
                        }
                    }
                    lastScroll = currentScroll;
                }
                
                ticking = false;
            });
            
            ticking = true;
        }
    }
    
    // Initial check for header state
    handleScroll();
    
    window.addEventListener('scroll', handleScroll);
    
    // Initial check in case page loads with scroll
    handleScroll();
    
    // Smooth scrolling for anchor links
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            e.preventDefault();
            const target = document.querySelector(this.getAttribute('href'));
            if (target) {
                target.scrollIntoView({
                    behavior: 'smooth'
                });
            }
        });
    });
});
