// Reservation Page JavaScript

document.addEventListener('DOMContentLoaded', function() {
    initReservationPage();
});

function initReservationPage() {
    // Set date limits and validation
    const dateInput = document.getElementById('date');
    if (dateInput) {
        const today = new Date();
        const minDate = new Date(today);
        minDate.setDate(today.getDate() + 0); // Today is minimum
        
        const maxDate = new Date(today);
        maxDate.setDate(today.getDate() + 90); // Maximum 3 months ahead
        
        dateInput.min = minDate.toISOString().split('T')[0];
        dateInput.max = maxDate.toISOString().split('T')[0];
        
        // Set default date to tomorrow
        const tomorrow = new Date();
        tomorrow.setDate(tomorrow.getDate() + 1);
        dateInput.value = tomorrow.toISOString().split('T')[0];
        
        // Add date validation listener
        dateInput.addEventListener('change', validateDateInput);
        dateInput.addEventListener('input', validateDateInput);
    }
    
    // Phone number formatting
    const phoneInput = document.getElementById('phone');
    if (phoneInput) {
        phoneInput.addEventListener('input', formatPhoneNumber);
    }
    
    // Name input validation
    const nameInput = document.getElementById('name');
    if (nameInput) {
        nameInput.addEventListener('input', validateNameInput);
        nameInput.setAttribute('maxlength', '50');
    }
    
    // Email input validation
    const emailInput = document.getElementById('email');
    if (emailInput) {
        emailInput.addEventListener('input', validateEmailInput);
        emailInput.setAttribute('maxlength', '100');
    }
    
    // Notes input validation
    const notesInput = document.getElementById('notes');
    if (notesInput) {
        notesInput.setAttribute('maxlength', '500');
    }
    
    // Form submission
    const form = document.getElementById('reservation-form');
    if (form) {
        form.addEventListener('submit', handleFormSubmission);
    }
    
    // Form validation
    setupFormValidation();
    
    // Auto-resize textarea
    const textarea = document.getElementById('notes');
    if (textarea) {
        textarea.addEventListener('input', autoResizeTextarea);
    }
}

// Validate date input
function validateDateInput(e) {
    const dateInput = e.target;
    const selectedDate = new Date(dateInput.value);
    const today = new Date();
    today.setHours(0, 0, 0, 0); // Reset time for comparison
    
    const maxDate = new Date(today);
    maxDate.setDate(today.getDate() + 90); // 3 months ahead
    
    let errorMessage = '';
    let isValid = true;
    
    // Check if date is in the past
    if (selectedDate < today) {
        errorMessage = 'Geçmiş tarih seçilemez. Lütfen bugünden itibaren bir tarih seçin.';
        isValid = false;
    }
    // Check if date is too far in the future
    else if (selectedDate > maxDate) {
        errorMessage = 'En fazla 3 ay sonrası için rezervasyon yapabilirsiniz.';
        isValid = false;
    }
    // Check if it's a valid date
    else if (isNaN(selectedDate.getTime())) {
        errorMessage = 'Geçerli bir tarih seçin.';
        isValid = false;
    }
    
    // Show/hide error message
    showDateError(dateInput, errorMessage, isValid);
    
    // Reset to tomorrow if invalid
    if (!isValid) {
        setTimeout(() => {
            const tomorrow = new Date();
            tomorrow.setDate(tomorrow.getDate() + 1);
            dateInput.value = tomorrow.toISOString().split('T')[0];
            showDateError(dateInput, '', true);
        }, 2000);
    }
}

// Show date validation error
function showDateError(input, message, isValid) {
    // Remove existing error
    const existingError = input.parentNode.querySelector('.date-error');
    if (existingError) {
        existingError.remove();
    }
    
    // Remove existing success/error classes
    input.classList.remove('error', 'success');
    
    if (!isValid && message) {
        // Add error class and message
        input.classList.add('error');
        
        const errorDiv = document.createElement('div');
        errorDiv.className = 'date-error';
        errorDiv.style.cssText = `
            color: #dc3545;
            font-size: 0.875rem;
            margin-top: 0.25rem;
            padding: 0.5rem;
            background: #f8d7da;
            border: 1px solid #f5c6cb;
            border-radius: 4px;
            animation: slideDown 0.3s ease;
        `;
        errorDiv.textContent = message;
        
        input.parentNode.appendChild(errorDiv);
        
        // Add error animation styles if not exists
        if (!document.querySelector('#date-error-styles')) {
            const style = document.createElement('style');
            style.id = 'date-error-styles';
            style.textContent = `
                @keyframes slideDown {
                    from { opacity: 0; transform: translateY(-10px); }
                    to { opacity: 1; transform: translateY(0); }
                }
                .form-group input.error {
                    border-color: #dc3545 !important;
                    box-shadow: 0 0 0 0.2rem rgba(220, 53, 69, 0.25) !important;
                }
                .form-group input.success {
                    border-color: #28a745 !important;
                    box-shadow: 0 0 0 0.2rem rgba(40, 167, 69, 0.25) !important;
                }
            `;
            document.head.appendChild(style);
        }
    } else if (isValid) {
        // Add success class for valid dates
        input.classList.add('success');
    }
}

// Validate name input
function validateNameInput(e) {
    const nameInput = e.target;
    let value = nameInput.value;
    
    // Remove numbers and special characters except space, Turkish characters
    value = value.replace(/[^a-zA-ZçğıöşüÇĞIİÖŞÜ\s]/g, '');
    
    // Limit to reasonable length
    if (value.length > 50) {
        value = value.substring(0, 50);
    }
    
    // Remove excessive spaces
    value = value.replace(/\s+/g, ' ');
    
    nameInput.value = value;
    
    // Show warning if too short
    if (value.trim().length > 0 && value.trim().length < 2) {
        showInputError(nameInput, 'İsim en az 2 karakter olmalıdır.');
    } else if (value.trim().length >= 2) {
        clearInputError(nameInput);
    }
}

// Validate email input
function validateEmailInput(e) {
    const emailInput = e.target;
    const value = emailInput.value;
    
    // Basic email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    
    if (value.length > 0 && !emailRegex.test(value)) {
        showInputError(emailInput, 'Geçerli bir e-posta adresi girin.');
    } else if (value.length > 0 && emailRegex.test(value)) {
        clearInputError(emailInput);
    }
}

// Show input validation error
function showInputError(input, message) {
    clearInputError(input);
    
    const errorDiv = document.createElement('div');
    errorDiv.className = 'input-error';
    errorDiv.style.cssText = `
        color: #dc3545;
        font-size: 0.8rem;
        margin-top: 0.25rem;
    `;
    errorDiv.textContent = message;
    
    input.parentNode.appendChild(errorDiv);
    input.classList.add('error');
}

// Clear input validation error
function clearInputError(input) {
    const existingError = input.parentNode.querySelector('.input-error');
    if (existingError) {
        existingError.remove();
    }
    input.classList.remove('error');
}

// Format phone number
function formatPhoneNumber(e) {
    let value = e.target.value.replace(/\D/g, '');
    
    // Ensure it starts with 0
    if (value.length > 0 && !value.startsWith('0')) {
        value = '0' + value;
    }
    
    // Limit to 11 digits
    if (value.length > 11) {
        value = value.substring(0, 11);
    }
    
    // Format as 0 XXX XXX XX XX
    if (value.length >= 4) {
        value = value.replace(/(\d{1})(\d{3})(\d{3})(\d{2})(\d{2})/, '$1 $2 $3 $4 $5');
    } else if (value.length >= 1) {
        value = value.replace(/(\d{1})(\d{0,3})/, '$1 $2');
    }
    
    e.target.value = value.trim();
}

// Auto-resize textarea
function autoResizeTextarea(e) {
    e.target.style.height = 'auto';
    e.target.style.height = e.target.scrollHeight + 'px';
}

// Setup form validation
function setupFormValidation() {
    const inputs = document.querySelectorAll('input[required], select[required]');
    
    inputs.forEach(input => {
        input.addEventListener('blur', validateField);
        input.addEventListener('input', clearError);
    });
}

// Validate individual field
function validateField(e) {
    const field = e.target;
    const value = field.value.trim();
    
    // Remove existing error
    clearError({ target: field });
    
    if (!value) {
        showFieldError(field, 'Bu alan zorunludur');
        return false;
    }
    
    // Specific validations
    switch (field.type) {
        case 'email':
            if (value && !isValidEmail(value)) {
                showFieldError(field, 'Geçerli bir e-posta adresi girin');
                return false;
            }
            break;
            
        case 'tel':
            if (!isValidPhone(value)) {
                showFieldError(field, 'Geçerli bir telefon numarası girin');
                return false;
            }
            break;
            
        case 'date':
            if (!isValidDate(value)) {
                showFieldError(field, 'Geçerli bir tarih seçin');
                return false;
            }
            break;
    }
    
    return true;
}

// Clear field error
function clearError(e) {
    const field = e.target;
    const errorElement = field.parentNode.querySelector('.field-error');
    
    if (errorElement) {
        errorElement.remove();
    }
    
    field.style.borderColor = '#e9ecef';
}

// Show field error
function showFieldError(field, message) {
    const errorElement = document.createElement('small');
    errorElement.className = 'field-error';
    errorElement.style.cssText = `
        color: #dc3545;
        font-size: 0.8rem;
        margin-top: 0.25rem;
        display: block;
    `;
    errorElement.textContent = message;
    
    field.style.borderColor = '#dc3545';
    field.parentNode.appendChild(errorElement);
}

// Email validation
function isValidEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
}

// Phone validation
function isValidPhone(phone) {
    // Remove all non-digits
    const digits = phone.replace(/\D/g, '');
    // Turkish phone number should be 11 digits starting with 0
    return digits.length === 11 && digits.startsWith('0');
}

// Date validation
function isValidDate(dateString) {
    const selectedDate = new Date(dateString);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    return selectedDate >= today;
}

// Handle form submission
function handleFormSubmission(e) {
    e.preventDefault();
    
    const form = e.target;
    const submitButton = form.querySelector('.btn-submit');
    
    // Extra date validation before submission
    const dateInput = form.querySelector('#date');
    if (dateInput) {
        const selectedDate = new Date(dateInput.value);
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        const maxDate = new Date(today);
        maxDate.setDate(today.getDate() + 90);
        
        if (selectedDate < today) {
            showNotification('Geçmiş tarih seçilemez. Lütfen geçerli bir tarih seçin.', 'error');
            dateInput.focus();
            return;
        }
        
        if (selectedDate > maxDate) {
            showNotification('En fazla 3 ay sonrası için rezervasyon yapabilirsiniz.', 'error');
            dateInput.focus();
            return;
        }
    }
    
    // Validate all fields
    const isValid = validateForm(form);
    
    if (!isValid) {
        showNotification('Lütfen tüm gerekli alanları doğru şekilde doldurun', 'error');
        return;
    }
    
    // Show loading state
    const originalHTML = submitButton.innerHTML;
    submitButton.innerHTML = '<div class="loading"></div> Gönderiliyor...';
    submitButton.disabled = true;
    
    // Collect form data
    const formData = new FormData(form);
    const reservation = {
        id: Date.now().toString(),
        name: formData.get('name'),
        phone: formData.get('phone'),
        email: formData.get('email') || '',
        date: formData.get('date'),
        time: formData.get('time'),
        guests: formData.get('guests'),
        notes: formData.get('notes') || '',
        status: 'pending',
        createdAt: new Date().toISOString(),
        source: 'reservation_page'
    };
    
    // Simulate API call
    setTimeout(() => {
        // Save to localStorage
        let reservations = JSON.parse(localStorage.getItem('reservations') || '[]');
        reservations.push(reservation);
        localStorage.setItem('reservations', JSON.stringify(reservations));
        
        // Show success
        showSuccessMessage(reservation);
        
        // Reset button
        submitButton.innerHTML = originalHTML;
        submitButton.disabled = false;
        
        // Hide form
        document.querySelector('.form-section').style.display = 'none';
        document.querySelector('.intro-section').style.display = 'none';
        
    }, 2000);
}

// Validate entire form
function validateForm(form) {
    const requiredFields = form.querySelectorAll('input[required], select[required]');
    let isValid = true;
    
    requiredFields.forEach(field => {
        if (!validateField({ target: field })) {
            isValid = false;
        }
    });
    
    // Check terms checkbox
    const termsCheckbox = form.querySelector('input[name="terms"]');
    if (!termsCheckbox.checked) {
        showNotification('Rezervasyon koşullarını kabul etmelisiniz', 'error');
        isValid = false;
    }
    
    return isValid;
}

// Show success message
function showSuccessMessage(reservation) {
    const successMessage = document.getElementById('success-message');
    const successContent = successMessage.querySelector('.success-content');
    
    // Update success message with reservation details
    const detailsHTML = `
        <i class="fas fa-check-circle"></i>
        <h3>Rezervasyonunuz Alındı!</h3>
        <p>
            <strong>${reservation.name}</strong> adına, 
            <strong>${formatDate(reservation.date)}</strong> tarihinde 
            <strong>${reservation.time}</strong> saatinde 
            <strong>${reservation.guests} kişi</strong> için rezervasyonunuz başarıyla oluşturuldu.
        </p>
        <div class="reservation-summary">
            <h4>Rezervasyon Özeti:</h4>
            <div class="summary-item">
                <span>Rezervasyon No:</span>
                <strong>#${reservation.id.slice(-6)}</strong>
            </div>
            <div class="summary-item">
                <span>Telefon:</span>
                <strong>${reservation.phone}</strong>
            </div>
            ${reservation.email ? `
                <div class="summary-item">
                    <span>E-posta:</span>
                    <strong>${reservation.email}</strong>
                </div>
            ` : ''}
            ${reservation.notes ? `
                <div class="summary-item">
                    <span>Özel İstek:</span>
                    <strong>${reservation.notes}</strong>
                </div>
            ` : ''}
        </div>
        <p style="margin-top: 1rem; font-size: 0.9rem; color: #666;">
            Size en kısa sürede dönüş yapacağız. Rezervasyonunuzla ilgili herhangi bir değişiklik için 
            <strong>+90 212 555 0123</strong> numarasından bize ulaşabilirsiniz.
        </p>
        <div class="success-actions">
            <a href="index.html" class="btn-home">
                <i class="fas fa-home"></i>
                Ana Sayfa
            </a>
            <button onclick="newReservation()" class="btn-new">
                <i class="fas fa-plus"></i>
                Yeni Rezervasyon
            </button>
        </div>
    `;
    
    successContent.innerHTML = detailsHTML;
    successMessage.style.display = 'block';
    
    // Add summary styles
    if (!document.querySelector('#summary-styles')) {
        const summaryStyles = document.createElement('style');
        summaryStyles.id = 'summary-styles';
        summaryStyles.textContent = `
            .reservation-summary {
                background: #f8f9fa;
                padding: 1.5rem;
                border-radius: 10px;
                margin: 1.5rem 0;
                text-align: left;
            }
            .reservation-summary h4 {
                margin-bottom: 1rem;
                color: #333;
                font-size: 1.1rem;
            }
            .summary-item {
                display: flex;
                justify-content: space-between;
                align-items: center;
                padding: 0.5rem 0;
                border-bottom: 1px solid #e9ecef;
            }
            .summary-item:last-child {
                border-bottom: none;
            }
            .summary-item span {
                color: #666;
            }
            .summary-item strong {
                color: #333;
            }
        `;
        document.head.appendChild(summaryStyles);
    }
}

// Format date for display
function formatDate(dateString) {
    const date = new Date(dateString);
    const options = { 
        day: '2-digit', 
        month: 'long', 
        year: 'numeric',
        weekday: 'long'
    };
    return date.toLocaleDateString('tr-TR', options);
}

// New reservation function
function newReservation() {
    document.querySelector('.form-section').style.display = 'block';
    document.querySelector('.intro-section').style.display = 'block';
    document.getElementById('success-message').style.display = 'none';
    
    // Reset form
    document.getElementById('reservation-form').reset();
    
    // Set tomorrow's date again
    const dateInput = document.getElementById('date');
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    dateInput.value = tomorrow.toISOString().split('T')[0];
    
    // Scroll to top
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

// Notification system
function showNotification(message, type = 'info') {
    const notification = document.createElement('div');
    notification.className = `notification notification-${type}`;
    notification.innerHTML = `
        <div class="notification-content">
            <i class="fas ${getNotificationIcon(type)}"></i>
            <span>${message}</span>
            <button class="notification-close">
                <i class="fas fa-times"></i>
            </button>
        </div>
    `;
    
    // Add notification styles
    if (!document.querySelector('#notification-styles')) {
        const styles = document.createElement('style');
        styles.id = 'notification-styles';
        styles.textContent = `
            .notification {
                position: fixed;
                top: 20px;
                right: 20px;
                z-index: 10000;
                background: white;
                border-radius: 10px;
                box-shadow: 0 10px 30px rgba(0,0,0,0.2);
                padding: 1rem;
                max-width: 400px;
                transform: translateX(100%);
                transition: transform 0.3s ease;
            }
            .notification.show {
                transform: translateX(0);
            }
            .notification-content {
                display: flex;
                align-items: center;
                gap: 10px;
            }
            .notification-success { border-left: 4px solid #28a745; }
            .notification-error { border-left: 4px solid #dc3545; }
            .notification-info { border-left: 4px solid #17a2b8; }
            .notification-close {
                margin-left: auto;
                background: none;
                border: none;
                cursor: pointer;
                opacity: 0.6;
                transition: opacity 0.2s ease;
            }
            .notification-close:hover { opacity: 1; }
        `;
        document.head.appendChild(styles);
    }
    
    document.body.appendChild(notification);
    
    setTimeout(() => notification.classList.add('show'), 100);
    
    notification.querySelector('.notification-close').addEventListener('click', () => {
        hideNotification(notification);
    });
    
    setTimeout(() => {
        hideNotification(notification);
    }, 5000);
}

function getNotificationIcon(type) {
    switch(type) {
        case 'success': return 'fa-check-circle';
        case 'error': return 'fa-exclamation-circle';
        case 'info': return 'fa-info-circle';
        default: return 'fa-info-circle';
    }
}

function hideNotification(notification) {
    notification.classList.remove('show');
    setTimeout(() => {
        if (notification.parentNode) {
            notification.parentNode.removeChild(notification);
        }
    }, 300);
}
