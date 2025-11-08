// js/config.js
(function() {
    'use strict';
    
    // This is the global configuration file for your website.
    // Edit your details here, and they will update everywhere.
    
    window.SITE_CONFIG = {
        
        // 1. API & ENDPOINTS
        API: {
            // This is the URL of your backend.
            // For production (e.g., on Render.com): "https://your-api-name.onrender.com/api/submit-lead"
            // For cPanel Node.js: "https://rayvaanahrealtors.com/api/submit-lead"
            LEAD_SUBMIT: "https://rayvaanahrealtors.com/api/submit-lead" // <-- UPDATE THIS
        },
        
        // 2. CONTACT INFORMATION
        CONTACT: {
            // Main contact for Lucknow (Head Office)
            LUCKNOW_PHONE: '+919122670999',
            LUCKNOW_PHONE_HREF: 'tel:+919122670999',
            LUCKNOW_WHATSAPP: 'https://wa.me/919122670999?text=Hi%20Rayvaanah,%20I\'m%20interested%20in%20a%20property%20in%20Lucknow.',
            LUCKNOW_ADDRESS: 'Shalimar Gallant Mahanagar M-1202, Lucknow, UP 226006',
            
            // Secondary contact for Bihar (Branch Office)
            BIHAR_PHONE: '+917779955466',
            BIHAR_PHONE_HREF: 'tel:+917779955466',
            BIHAR_WHATSAPP: 'https://wa.me/917779955466?text=Hi%20Rayvaanah,%20I\'m%20interested%20in%20your%20construction%20services.',
            BIHAR_ADDRESS: 'Ramna, Behind Devi Mandir, Muzaffarpur, 842002',

            // General
            MAIN_EMAIL: 'info@rayvaanahrealtors.com',
            MAIN_EMAIL_HREF: 'mailto:info@rayvaanahrealtors.com'
        },
        
        // 3. ANALYTICS & MARKETING (SEO)
        ANALYTICS: {
            GA4_ID: 'G-S9H95ZK63Y', // Your Confirmed ID
            FACEBOOK_PIXEL_ID: 'YOUR_PIXEL_ID_HERE',
            GOOGLE_ADS_ID: 'AW-YOUR_ADS_ID_HERE',
            GOOGLE_ADS_LEAD_LABEL: 'YOUR_LEAD_CONVERSION_LABEL'
        },

        // 4. SITE BEHAVIOR
        TIMING: {
            NAVBAR_SCROLL_THRESHOLD: 50,
            NAVBAR_HEIGHT: 80,
            NOTIFICATION_DURATION: 5000,
            COUNTER_DURATION: 2000,
            EXIT_INTENT_DELAY: 5000, // Show popup after 5 seconds
            EXIT_INTENT_THRESHOLD: 20, // Show popup when mouse is 20px from top
            AUTO_POPUP_DELAY: 5000 // NEW: Show quote modal 5 seconds after page load
        },
        
        // 5. VALIDATION & MESSAGES
        VALIDATION: {
            EMAIL: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
            PHONE: /^[0-9]{10}$/
        },
        MESSAGES: {
            SUCCESS: {
                FORM_SUBMIT: 'Thank you! We\'ll contact you shortly.',
            },
            ERROR: {
                GENERIC: 'Something went wrong. Please try again.',
                VALIDATION: 'Please fill all required fields correctly.',
                API_FAILED: 'Submission failed. Please call us directly.'
            }
        }
    };
    
    // --- Global Utility Functions (Helpers) ---
    // These are now available to all other JS files

    /**
     * Shows a toast notification.
     * @param {string} message - The text to display.
     * @param {string} [type='info'] - 'info', 'success', or 'error'.
     */
    window.showNotification = function(message, type = 'info') {
        const notification = document.createElement('div');
        notification.className = `notification notification-${type}`;
        notification.setAttribute('role', 'alert');
        
        const icon = type === 'success' ? '✓' : type === 'error' ? '✗' : 'ℹ';
        notification.innerHTML = `
            <span class="notification-icon">${icon}</span>
            <span class="notification-message">${message}</span>
        `;
        
        document.body.appendChild(notification);
        setTimeout(() => notification.classList.add('show'), 10);
        
        setTimeout(() => {
            notification.classList.remove('show');
            setTimeout(() => notification.remove(), 300);
        }, window.SITE_CONFIG.TIMING.NOTIFICATION_DURATION);
    };

    /**
     * Gets a URL parameter by name.
     * @param {string} name - The name of the URL parameter.
     * @returns {string | null}
     */
    window.getUrlParameter = function(name) {
        const urlParams = new URLSearchParams(window.location.search);
        return urlParams.get(name);
    };

    /**
     * Validates an email address.
     * @param {string} email - The email to validate.
     * @returns {boolean}
     */
    window.isValidEmail = function(email) {
        return window.SITE_CONFIG.VALIDATION.EMAIL.test(email);
    };

    /**
     * Validates a 10-digit phone number.
     * @param {string} phone - The phone number to validate.
     * @returns {boolean}
     */
    window.isValidPhone = function(phone) {
        const cleaned = String(phone).replace(/\D/g, '');
        return window.SITE_CONFIG.VALIDATION.PHONE.test(cleaned);
    };

    /**
     * Generates a unique reference number.
     */
    window.generateReference = function(prefix = 'RR') {
        const date = new Date();
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const day = String(date.getDate()).padStart(2, '0');
        const random = Math.floor(Math.random() * 10000).toString().padStart(4, '0');
        return `${prefix}-${year}${month}${day}-${random}`;
    };

    console.log('⚙️ Rayvaanah Config Loaded');

})();