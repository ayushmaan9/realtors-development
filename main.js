// js/main.js
// Global JavaScript for Rayvaanah Realtors
// Controls Nav, Scroll Animations, Counters, Exit Intent, and Timed Popup
(function() {
    'use strict';
    
    // --- Config ---
    const CONFIG = window.SITE_CONFIG.TIMING;

    // --- DOM Elements ---
    const body = document.body;
    const navbar = document.querySelector('.nav-primary');
    const navToggle = document.querySelector('.nav-toggle');
    const navMenu = document.querySelector('.nav-menu');
    
    /**
     * Initializes all global event listeners.
     */
    function init() {
        if (navToggle && navMenu) {
            navToggle.addEventListener('click', toggleMobileMenu);
        }
        
        if (navbar) {
            window.addEventListener('scroll', handleNavScroll, { passive: true });
        }
        
        initTimedPopup(); // NEW: Trigger popup on visit
        initExitIntent();
        initSmoothScroll();
        initAnimations();
        initTrackingHooks();
        
        console.log('🚀 Rayvaanah Main JS Initialized');
    }

    /**
     * Toggles the mobile navigation menu.
     */
    function toggleMobileMenu() {
        const isExpanded = navMenu.classList.toggle('active');
        navToggle.classList.toggle('active');
        navToggle.setAttribute('aria-expanded', isExpanded);
        body.style.overflow = isExpanded ? 'hidden' : '';
        gtag('event', 'mobile_menu_toggle', { 'action': isExpanded ? 'open' : 'close' });
    }

    /**
     * Handles navbar styling on page scroll.
     */
    let ticking = false;
    function handleNavScroll() {
        if (!ticking) {
            window.requestAnimationFrame(() => {
                if (window.scrollY > CONFIG.NAVBAR_SCROLL_THRESHOLD) {
                    navbar.classList.add('scrolled');
                } else {
                    navbar.classList.remove('scrolled');
                }
                ticking = false;
            });
            ticking = true;
        }
    }

    /**
     * NEW: Initializes the timed popup for new visitors.
     */
    function initTimedPopup() {
        // Use sessionStorage to only show once per session
        if (sessionStorage.getItem('rayvaanah_popup_shown')) {
            return;
        }

        setTimeout(() => {
            if (window.openModal) {
                window.openModal('quickQuoteModal');
                sessionStorage.setItem('rayvaanah_popup_shown', 'true');
                gtag('event', 'timed_popup_shown');
            }
        }, CONFIG.AUTO_POPUP_DELAY);
    }

    /**
     * Initializes the exit-intent popup listener.
     */
    function initExitIntent() {
        let exitIntentShown = false;
        let mouseY = 0;
        
        const handleMouseMove = (e) => { mouseY = e.clientY; };
        
        const handleMouseOut = (e) => {
            // Check if popup has already been shown (by timed event or otherwise)
            if (sessionStorage.getItem('rayvaanah_popup_shown')) {
                exitIntentShown = true;
            }

            if (!exitIntentShown && 
                mouseY < CONFIG.EXIT_INTENT_THRESHOLD && 
                e.clientY < CONFIG.EXIT_INTENT_THRESHOLD &&
                !e.relatedTarget &&
                performance.now() > CONFIG.EXIT_INTENT_DELAY) {
                
                if (window.openModal) window.openModal('exitIntentModal');
                exitIntentShown = true;
                sessionStorage.setItem('rayvaanah_popup_shown', 'true'); // Mark as shown
                gtag('event', 'exit_intent_triggered');
                
                // Remove listeners after triggering
                document.removeEventListener('mousemove', handleMouseMove);
                document.removeEventListener('mouseout', handleMouseOut);
            }
        };
        
        document.addEventListener('mousemove', handleMouseMove);
        document.addEventListener('mouseout', handleMouseOut);
    }

    /**
     * Initializes smooth scrolling for all anchor links.
     */
    function initSmoothScroll() {
        document.querySelectorAll('a[href^="#"]').forEach(anchor => {
            anchor.addEventListener('click', function (e) {
                const href = this.getAttribute('href');
                if (href === '#' || href.length < 2) return;
                
                try {
                    const targetEl = document.querySelector(href);
                    if (targetEl) {
                        e.preventDefault();
                        const targetPosition = targetEl.getBoundingClientRect().top + window.scrollY - CONFIG.NAVBAR_HEIGHT;
                        
                        window.scrollTo({
                            top: targetPosition,
                            behavior: 'smooth'
                        });
                        gtag('event', 'anchor_click', { 'target_id': href });
                    }
                } catch (error) {
                    console.warn('Smooth scroll failed:', error);
                }
            });
        });
    }

    /**
     * Initializes IntersectionObservers for scroll animations.
     */
    function initAnimations() {
        // Fade/Slide-in animations
        const animationObserver = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('animated');
                    animationObserver.unobserve(entry.target);
                }
            });
        }, { threshold: 0.1, rootMargin: '0px 0px -50px 0px' });
        
        document.querySelectorAll('.fade-up, .stagger-container').forEach(el => {
            animationObserver.observe(el);
        });

        // Counter animations
        const counterObserver = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    const counter = entry.target;
                    const target = parseInt(counter.dataset.count, 10);
                    if (isNaN(target)) return;
                    
                    animateCount(counter, target, CONFIG.COUNTER_DURATION);
                    counterObserver.unobserve(counter);
                }
            });
        }, { threshold: 0.8 });

        document.querySelectorAll('[data-count]').forEach(counter => {
            counterObserver.observe(counter);
        });
    }

    /**
     * Animates a number from 0 to target.
     */
    function animateCount(element, target, duration) {
        let start = 0;
        const startTime = performance.now();

        function update(currentTime) {
            const elapsed = currentTime - startTime;
            const progress = Math.min(elapsed / duration, 1);
            const easeProgress = 1 - Math.pow(1 - progress, 3); // Ease-out cubic
            
            start = Math.floor(easeProgress * target);
            element.textContent = start.toLocaleString('en-IN');
            
            if (progress < 1) {
                requestAnimationFrame(update);
            } else {
                element.textContent = target.toLocaleString('en-IN');
            }
        }
        requestAnimationFrame(update);
    }

    /**
     * Sets up global click listeners for analytics tracking.
     */
    function initTrackingHooks() {
        document.body.addEventListener('click', (e) => {
            // Track phone clicks
            const phoneLink = e.target.closest('a[href^="tel:"]');
            if (phoneLink) {
                gtag('event', 'phone_click', { 'phone_number': phoneLink.href.replace('tel:', '') });
                if (typeof fbq !== 'undefined') fbq('track', 'Contact');
            }

            // Track email clicks
            const emailLink = e.target.closest('a[href^="mailto:"]');
            if (emailLink) {
                gtag('event', 'email_click', { 'email': emailLink.href.replace('mailto:', '') });
            }
            
            // Track WhatsApp clicks
            const waLink = e.target.closest('a[href*="wa.me"]');
            if (waLink) {
                 gtag('event', 'whatsapp_click');
                 if (typeof fbq !== 'undefined') fbq('track', 'Contact');
            }

            // Track non-form/modal CTAs
            const ctaButton = e.target.closest('.btn-primary, .btn-secondary, .btn-ghost');
            if (ctaButton && !ctaButton.type === 'submit' && !ctaButton.dataset.modal) {
                gtag('event', 'cta_click', {
                    'button_text': ctaButton.textContent.trim(),
                    'page_location': window.location.pathname
                });
            }
        }, false);
    }

    // --- Initialize ---
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }

})();