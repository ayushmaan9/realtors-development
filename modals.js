// js/modals.js
// Global Modal Controls for Rayvaanah Realtors
(function() {
    'use strict';
    
    const body = document.body;

    /**
     * Initializes all modal triggers and close buttons.
     */
    function initModals() {
        // Open triggers
        document.querySelectorAll('[data-modal]').forEach(trigger => {
            trigger.addEventListener('click', (e) => {
                e.preventDefault();
                const modalId = trigger.dataset.modal;
                window.openModal(modalId);
            });
        });

        // Close triggers
        document.querySelectorAll('.modal-close, .modal-overlay').forEach(closeEl => {
            closeEl.addEventListener('click', (e) => {
                // Only close if clicking overlay, not content
                if (e.target !== e.currentTarget && e.currentTarget.classList.contains('modal-overlay')) {
                    return;
                }
                const modal = closeEl.closest('.modal-overlay');
                window.closeModal(modal);
            });
        });
        
        // Close on ESC
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') {
                const activeModal = document.querySelector('.modal-overlay.active');
                if (activeModal) {
                    window.closeModal(activeModal);
                }
            }
        });
        
        console.log('🎭 Modals Initialized');
    }
    
    /**
     * Opens a modal by its ID.
     * @param {string} modalId - The ID of the modal to open.
     */
    window.openModal = function(modalId) {
        const modal = document.getElementById(modalId);
        if (!modal) {
            console.warn(`Modal with ID "${modalId}" not found.`);
            return;
        }
        
        modal.hidden = false;
        // Delay adding class to allow CSS transition
        setTimeout(() => {
            modal.classList.add('active');
        }, 10); 
        
        body.style.overflow = 'hidden';
        gtag('event', 'modal_open', { 'modal_id': modalId });
    }

    /**
     * Closes a specific modal element.
     * @param {HTMLElement} modal - The modal element to close.
     */
    window.closeModal = function(modal) {
        if (!modal) return;
        
        modal.classList.remove('active');
        // Wait for animation to finish before hiding
        setTimeout(() => {
            modal.hidden = true;
        }, 300); // 300ms matches --transition-base
        
        body.style.overflow = '';
        gtag('event', 'modal_close', { 'modal_id': modal.id });
    }

    // --- Initialize ---
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', initModals);
    } else {
        initModals();
    }

})();