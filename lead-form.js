// Lead Form Handler - UPDATED FIX
class LeadForm {
    constructor(formId) {
        this.form = document.getElementById(formId);
        this.submitBtn = this.form?.querySelector('button[type="submit"]');
        this.submitText = this.form?.querySelector('#submitText');
        this.loader = document.getElementById('formLoader');
        
        this.init();
    }

    init() {
        if (!this.form) return;

        this.form.addEventListener('submit', (e) => this.handleSubmit(e));
        
        // Initialize all lead forms on page
        this.initializeAllLeadForms();
    }

    initializeAllLeadForms() {
        // Find all lead forms on the page
        const leadForms = document.querySelectorAll('form[data-lead-form]');
        leadForms.forEach(form => {
            form.addEventListener('submit', (e) => this.handleSubmit(e));
        });

        // Handle "Buy Now" buttons
        const buyButtons = document.querySelectorAll('[data-buy-now]');
        buyButtons.forEach(button => {
            button.addEventListener('click', (e) => this.handleBuyNow(e));
        });

        // Handle "Get Quote" buttons
        const quoteButtons = document.querySelectorAll('[data-get-quote]');
        quoteButtons.forEach(button => {
            button.addEventListener('click', (e) => this.handleGetQuote(e));
        });
    }

    handleBuyNow(e) {
        e.preventDefault();
        const button = e.currentTarget;
        const packageName = button.dataset.package || 'Unknown Package';
        const packagePrice = button.dataset.price || 'Custom Price';
        
        this.openLeadForm('buy', packageName, packagePrice);
    }

    handleGetQuote(e) {
        e.preventDefault();
        const button = e.currentTarget;
        const serviceType = button.dataset.service || 'Custom Service';
        
        this.openLeadForm('quote', serviceType, 'Custom Quote');
    }

    openLeadForm(type, projectType, budget) {
        // Open modal
        const modal = document.getElementById('leadModal');
        if (!modal) {
            console.error('Lead modal not found');
            return;
        }

        modal.classList.add('active');
        document.body.style.overflow = 'hidden';

        // Pre-fill form based on context
        const form = document.getElementById('leadForm');
        if (form) {
            // Set project type
            const projectSelect = form.querySelector('#leadType');
            if (projectSelect) {
                projectSelect.value = type === 'buy' ? 'website' : 
                                   type === 'quote' ? 'consulting' : 'other';
            }

            // Set budget
            const budgetSelect = form.querySelector('#leadBudget');
            if (budgetSelect && budget) {
                budgetSelect.value = budget;
            }

            // Set custom message
            const messageField = form.querySelector('#leadMessage');
            if (messageField) {
                if (type === 'buy') {
                    messageField.value = `I'm interested in purchasing: ${projectType}\nPackage: ${budget}`;
                } else if (type === 'quote') {
                    messageField.value = `I need a custom quote for: ${projectType}`;
                }
            }

            // Scroll to form
            setTimeout(() => {
                form.scrollIntoView({ behavior: 'smooth', block: 'center' });
            }, 300);
        }
    }

    async handleSubmit(e) {
        e.preventDefault();
        
        // Get the form that was submitted
        const form = e.target;
        
        // Get form data
        const formData = new FormData(form);
        const data = Object.fromEntries(formData.entries());
        
        // Validate required fields
        if (!this.validateForm(data, form)) {
            return;
        }

        // Show loading state
        const submitBtn = form.querySelector('button[type="submit"]');
        const originalText = submitBtn.innerHTML;
        submitBtn.innerHTML = '<div class="loader-small"></div> Sending...';
        submitBtn.disabled = true;

        try {
            // 1. Send to WhatsApp
            await this.sendToWhatsApp(data);
            
            // 2. Send to Email (optional)
            await this.sendToEmail(data);
            
            // Show success
            this.showSuccess('Message sent successfully! We\'ll contact you shortly.');
            
            // Reset form
            form.reset();
            
            // Close modal if exists
            this.closeModal();
            
        } catch (error) {
            console.error('Error submitting form:', error);
            this.showError('Failed to send message. Please try again or contact us directly.');
        } finally {
            // Reset button state
            submitBtn.innerHTML = originalText;
            submitBtn.disabled = false;
        }
    }

    validateForm(data, form) {
        const required = ['name', 'email', 'phone'];
        
        for (const field of required) {
            if (!data[field]?.trim()) {
                const fieldName = field.replace('_', ' ');
                this.showValidationError(`Please fill in the ${fieldName} field`);
                
                // Highlight the field
                const input = form.querySelector(`[name="${field}"]`);
                if (input) {
                    input.classList.add('error');
                    input.focus();
                    setTimeout(() => input.classList.remove('error'), 3000);
                }
                
                return false;
            }
        }

        // Validate email
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(data.email)) {
            this.showValidationError('Please enter a valid email address');
            return false;
        }

        // Validate phone (basic)
        const phoneRegex = /^[0-9+\-\s()]{10,}$/;
        if (!phoneRegex.test(data.phone)) {
            this.showValidationError('Please enter a valid phone number');
            return false;
        }

        return true;
    }

    async sendToWhatsApp(data) {
        const config = window.SOCIAL_CONFIG || {
            leadForm: {
                whatsappNumber: '7324980654',
                whatsappMessage: 'Hello ARTN LABS,\n\nI\'m interested in your services.\n\nName: {name}\nEmail: {email}\nPhone: {phone}\nProject: {project_type}\nBudget: {budget}\nMessage: {message}'
            }
        };

        const message = config.leadForm.whatsappMessage
            .replace('{name}', encodeURIComponent(data.name))
            .replace('{email}', encodeURIComponent(data.email))
            .replace('{phone}', encodeURIComponent(data.phone))
            .replace('{project_type}', encodeURIComponent(data.project_type || 'Not specified'))
            .replace('{budget}', encodeURIComponent(data.budget || 'Not specified'))
            .replace('{message}', encodeURIComponent(data.message || 'No message provided'));

        const whatsappUrl = `https://wa.me/${config.leadForm.whatsappNumber}?text=${encodeURIComponent(message)}`;
        
        // Open WhatsApp in new tab
        window.open(whatsappUrl, '_blank');
        
        // Wait a moment for the window to open
        await new Promise(resolve => setTimeout(resolve, 1000));
    }

    async sendToEmail(data) {
        // Using Formspree or similar service
        const emailEndpoint = 'https://formspree.io/f/xbjnypno'; // Replace with your endpoint
        
        try {
            const response = await fetch(emailEndpoint, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Accept': 'application/json'
                },
                body: JSON.stringify({
                    name: data.name,
                    email: data.email,
                    phone: data.phone,
                    project_type: data.project_type,
                    budget: data.budget,
                    message: data.message,
                    _subject: 'New Lead from ARTN LABS Website'
                })
            });

            if (!response.ok) {
                throw new Error('Email submission failed');
            }
        } catch (error) {
            console.warn('Email submission failed, but WhatsApp was sent:', error);
            // Don't fail the entire form if email fails
        }
    }

    showSuccess(message) {
        this.showToast('✅ ' + message);
    }

    showError(message) {
        this.showToast('❌ ' + message);
    }

    showValidationError(message) {
        this.showToast('⚠️ ' + message);
    }

    showToast(message) {
        // Remove existing toast
        const existingToast = document.querySelector('.toast');
        if (existingToast) {
            existingToast.remove();
        }

        // Create toast
        const toast = document.createElement('div');
        toast.className = 'toast';
        toast.textContent = message;
        
        document.body.appendChild(toast);

        // Style the toast
        toast.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            background: var(--glass-bg);
            backdrop-filter: blur(10px);
            border: 1px solid var(--glass-border);
            border-radius: var(--radius-md);
            padding: 16px 24px;
            color: white;
            font-family: var(--font-sans);
            font-size: 0.875rem;
            z-index: 3000;
            animation: slideIn 0.3s ease-out;
            max-width: 400px;
            box-shadow: var(--glass-shadow);
        `;

        // Add animations
        const style = document.createElement('style');
        style.textContent = `
            @keyframes slideIn {
                from {
                    transform: translateX(100%);
                    opacity: 0;
                }
                to {
                    transform: translateX(0);
                    opacity: 1;
                }
            }
            
            @keyframes slideOut {
                from {
                    transform: translateX(0);
                    opacity: 1;
                }
                to {
                    transform: translateX(100%);
                    opacity: 0;
                }
            }
        `;
        
        if (!document.querySelector('#toast-styles')) {
            style.id = 'toast-styles';
            document.head.appendChild(style);
        }

        // Auto remove after 5 seconds
        setTimeout(() => {
            toast.style.animation = 'slideOut 0.3s ease-out';
            setTimeout(() => toast.remove(), 300);
        }, 5000);
    }

    closeModal() {
        const modal = document.getElementById('leadModal');
        if (modal) {
            modal.classList.remove('active');
            document.body.style.overflow = 'auto';
        }
    }
}

// Initialize when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    const leadForm = new LeadForm('leadForm');
    
    // Modal handlers
    const modalTriggers = document.querySelectorAll('[data-modal-trigger]');
    const modal = document.getElementById('leadModal');
    const modalClose = modal?.querySelector('.modal-close');
    
    if (modalTriggers.length && modal) {
        modalTriggers.forEach(trigger => {
            trigger.addEventListener('click', () => {
                modal.classList.add('active');
                document.body.style.overflow = 'hidden';
            });
        });
    }
    
    if (modalClose) {
        modalClose.addEventListener('click', () => {
            modal.classList.remove('active');
            document.body.style.overflow = 'auto';
        });
    }
    
    if (modal) {
        modal.querySelector('.modal-overlay').addEventListener('click', () => {
            modal.classList.remove('active');
            document.body.style.overflow = 'auto';
        });
    }

    // Add loader styles
    const loaderStyle = document.createElement('style');
    loaderStyle.textContent = `
        .loader-small {
            display: inline-block;
            width: 16px;
            height: 16px;
            border: 2px solid transparent;
            border-top-color: white;
            border-radius: 50%;
            animation: spin 1s linear infinite;
            vertical-align: middle;
            margin-right: 8px;
        }
        
        input.error {
            border-color: var(--danger) !important;
            animation: shake 0.5s;
        }
        
        @keyframes shake {
            0%, 100% { transform: translateX(0); }
            10%, 30%, 50%, 70%, 90% { transform: translateX(-5px); }
            20%, 40%, 60%, 80% { transform: translateX(5px); }
        }
    `;
    document.head.appendChild(loaderStyle);
});