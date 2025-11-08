// js/pages/homepage.js
// Contains logic ONLY for the homepage.
document.addEventListener('DOMContentLoaded', () => {
    
    // --- EMI Calculator Logic ---
    const emiCalculator = document.getElementById('emiCalculatorForm');
    if (!emiCalculator) {
        // console.log('EMI Calculator not found on this page.');
        return; // Only run if the calculator is on the page
    }

    const calculatorResult = document.getElementById('calculatorResult');
    const emiValueSpan = document.getElementById('emiValue');

    emiCalculator.addEventListener('submit', function(e) {
        e.preventDefault();
        
        const p = parseFloat(document.getElementById('loanAmount').value);
        const r_percent = parseFloat(document.getElementById('interestRate').value);
        const n_years = parseFloat(document.getElementById('loanTenure').value);
        
        if (p && r_percent && n_years && r_percent > 0 && n_years > 0) {
            const r = r_percent / 12 / 100; // Monthly interest rate
            const n = n_years * 12; // Total number of months
            
            // EMI Formula
            const emi = (p * r * Math.pow(1 + r, n)) / (Math.pow(1 + r, n) - 1);
            const emiValue = Math.round(emi);
            
            if (emiValueSpan) {
                emiValueSpan.textContent = `₹ ${emiValue.toLocaleString('en-IN')}`;
            }
            if (calculatorResult) {
                calculatorResult.hidden = false;
            }
            
            // Send tracking event
            gtag('event', 'calculator_used', {
                'calculator_type': 'emi',
                'loan_amount': p,
                'interest_rate': r_percent,
                'loan_tenure': n_years,
                'estimated_emi': emiValue
            });
        } else {
            if (window.showNotification) {
                window.showNotification('Please enter valid loan details.', 'error');
            }
        }
    });

    console.log('✅ Homepage-specific JS Loaded');
});