// js/form.js
// Global Form Handling for Rayvaanah Realtors
(function() {
    'use strict';

    /**
     * Initializes all forms on the page with the 'lead-form' class.
     */
    function initForms() {
        document.querySelectorAll('form.lead-form').forEach(form => {
            // Set hidden metadata fields
            setFormMetadata(form);
            
            // Add submit listener
            form.addEventListener('submit', handleFormSubmit);
            
            // Add real-time validation
            setupRealtimeValidation(form);
        });
        
        console.log('📝 Rayvaanah Forms Handler Initialized');
    }

    /**
     * Handles the form submission event.
     * @param {Event} e - The submit event.
     */
    async function handleFormSubmit(e) {
        e.preventDefault();
        const form = e.currentTarget;
        
        // 1. Validate form
        if (!validateForm(form)) {
            window.showNotification(window.SITE_CONFIG.MESSAGES.ERROR.VALIDATION, 'error');
            // Find first error and focus it
            form.querySelector('.error')?.focus();
            return;
        }

        // 2. Setup UI for loading state
        const submitBtn = form.querySelector('button[type="submit"]');
        const btnText = submitBtn.querySelector('.btn-text') || submitBtn;
        const btnLoader = submitBtn.querySelector('.btn-loader');
        const originalBtnText = btnText.textContent;

        submitBtn.disabled = true;
        btnText.textContent = 'Sending...';
        if (btnLoader) btnLoader.hidden = false;

        // 3. Get form data
        const formData = new FormData(form);
        const data = Object.fromEntries(formData);

        try {
            // 4. Send data to API
            const result = await submitToAPI(data);
            
            if (result.success) {
                // 5a. Success
                showFormSuccess(form, result.referenceNumber);
                form.reset();
                window.showNotification(window.SITE_CONFIG.MESSAGES.SUCCESS.FORM_SUBMIT, 'success');
                trackConversion(form, data); // Track in GA/Ads
                
                // If in a modal, close it
                const modal = form.closest('.modal-overlay');
                if (modal && window.closeModal) {
                    setTimeout(() => window.closeModal(modal), 2000);
                }
            } else {
                // 5b. API Error
                throw new Error(result.message || 'API submission failed');
            }
            
        } catch (error) {
            // 5c. Network/Server Error
            console.error('Form submission error:', error);
            window.showNotification(window.SITE_CONFIG.MESSAGES.ERROR.API_FAILED, 'error');
            gtag('event', 'form_error', { 'form_id': form.id, 'error_message': error.message });
        } finally {
            // 6. Reset UI
            submitBtn.disabled = false;
            btnText.textContent = originalBtnText;
            if (btnLoader) btnLoader.hidden = true;
        }
    }

    /**
     * Sends the form data to the backend API.
     * @param {object} data - The plain form data object.
     * @returns {Promise<object>} - The JSON response from the server.
     */
    async function submitToAPI(data) {
        // Add timestamp
        data.timestamp = new Date().toISOString();
        
        const response = await fetch(window.SITE_CONFIG.API.LEAD_SUBMIT, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data)
        });
        
        if (!response.ok) {
            const errorData = await response.json().catch(() => ({}));
            throw new Error(errorData.message || `HTTP error! status: ${response.status}`);
        }
        
        return await response.json();
    }

    /**
     * Fills hidden form fields with metadata (UTM params, page URL).
     * @param {HTMLFormElement} form - The form element.
     */
    function setFormMetadata(form) {
        const utmFields = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'utm_content'];
        utmFields.forEach(field => {
            const input = form.querySelector(`input[name="${field}"]`);
            if (input && window.getUrlParameter) {
                input.value = window.getUrlParameter(field) || '';
            }
        });
        
        const pageInput = form.querySelector(`input[name="page"]`);
        if(pageInput) {
            pageInput.value = window.location.href;
        }
    }

    /**
     * Tracks the successful conversion in analytics.
     * @param {HTMLFormElement} form - The form that was submitted.
     * @param {object} data - The data that was sent.
     */
    function trackConversion(form, data) {
        const refId = window.generateReference('RR');
        const config = window.SITE_CONFIG.ANALYTICS;

        let category = 'General';
        if (data.interestType === 'real_estate_lucknow') category = 'Real Estate';
        if (data.interestType === 'construction_bihar') category = 'Construction';
        if (data.interestType === 'seller_valuation') category = 'Seller Lead';

        // GA4 Event
        gtag('event', 'generate_lead', {
            'form_type': form.id || 'unknown_form',
            'interest_type': data.interestType || 'not_set',
            'business_unit': category,
            'transaction_id': refId
        });
        
        // Google Ads Conversion
        if (config.GOOGLE_ADS_ID && config.GOOGLE_ADS_LEAD_LABEL) {
            gtag('event', 'conversion', {
                'send_to': `${config.GOOGLE_ADS_ID}/${config.GOOGLE_ADS_LEAD_LABEL}`,
                'transaction_id': refId
            });
        }
        
        // Facebook Pixel
        if (typeof fbq !== 'undefined' && config.FACEBOOK_PIXEL_ID) {
            fbq('track', 'Lead', {
                content_name: form.id,
                content_category: category,
            });
        }
    }

    /**
     * Displays the success message for a specific form.
     * @param {HTMLFormElement} form - The form element.
     * @param {string} refNum - The reference number.
     */
    function showFormSuccess(form, refNum) {
        // Find the success message div *associated with this form*
        const successDivId = form.id.replace('Form', 'FormSuccess');
        const successDiv = document.getElementById(successDivId);
        
        if (successDiv) {
            form.style.display = 'none'; // Hide form
            successDiv.hidden = false;
            
            const refSpan = successDiv.querySelector('[id*="ReferenceNumber"]');
            if (refSpan) {
                refSpan.textContent = refNum;
            }
        } else {
            console.warn(`No success DIV found with ID: ${successDivId}`);
        }
    }

    // --- Validation Functions ---

    /**
     * Validates all [required] fields in a form.
     * @param {HTMLFormElement} form - The form to validate.
     * @returns {boolean} - True if valid, false if not.
     */
    function validateForm(form) {
        let isValid = true;
        const inputs = form.querySelectorAll('[required]');
        
        inputs.forEach(input => {
            const valid = validateField(input);
            if (!valid) isValid = false;
        });
        
        return isValid;
    }
    
    /**
     * Validates a single field and shows/hides error message.
     * @param {HTMLInputElement|HTMLSelectElement|HTMLTextAreaElement} input - The field to validate.
     * @returns {boolean}
     */
    function validateField(input) {
        const errorMsg = input.closest('.form-group').querySelector('.error-message');
        let message = '';

        if (!input.value.trim()) {
            message = 'This field is required';
        } else if (input.type === 'email' && !window.isValidEmail(input.value)) {
            message = 'Please enter a valid email';
        } else if (input.type === 'tel' && !window.isValidPhone(input.value)) {
            message = 'Please enter a valid 10-digit phone number';
        }

        if (message) {
            showFieldError(input, errorMsg, message);
            return false;
        } else {
            clearFieldError(input, errorMsg);
            return true;
        }
    }

    /**
     * Adds real-time validation listeners to a form.
     */
    function setupRealtimeValidation(form) {
        form.querySelectorAll('[required]').forEach(input => {
            input.addEventListener('blur', () => validateField(input));
            input.addEventListener('input', () => {
                // Clear error on input, but don't validate yet
                const errorMsg = input.closest('.form-group').querySelector('.error-message');
                if (errorMsg && !errorMsg.hidden) {
                    clearFieldError(input, errorMsg);
                }
            });
        });
    }

    function showFieldError(input, errorMsg, message) {
        input.classList.add('error');
        input.setAttribute('aria-invalid', 'true');
        if (errorMsg) {
            errorMsg.textContent = message;
            errorMsg.hidden = false;
        }
    }

    function clearFieldError(input, errorMsg) {
        input.classList.remove('error');
        input.removeAttribute('aria-invalid');
        if (errorMsg) {
            errorMsg.hidden = true;
        }
    }

    // --- Initialize ---
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', initForms);
    } else {
        initForms();
    }

})();