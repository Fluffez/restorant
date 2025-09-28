// Menü sayfası JavaScript fonksiyonları

document.addEventListener('DOMContentLoaded', function() {
    
    // Category navigation
    initCategoryNavigation();
    
    // Menu item animations (run once)
    // initMenuItemAnimations();
    
    
    // Category scroll sync
    initCategoryScrollSync();
    
    // Menu item click effects
    initMenuItemEffects();
    
});

// Category navigation
function initCategoryNavigation() {
    const categoryButtons = document.querySelectorAll('.category-btn');
    const menuCategories = document.querySelectorAll('.menu-category');
    
    
    categoryButtons.forEach(button => {
        button.addEventListener('click', function() {
            const targetCategory = this.getAttribute('data-category');
            
            // Remove active class from all buttons and categories
            categoryButtons.forEach(btn => btn.classList.remove('active'));
            menuCategories.forEach(category => {
                category.classList.remove('active');
                // Force hide all categories
                category.style.visibility = 'hidden';
                category.style.opacity = '0';
                category.style.height = '0';
            });
            
            // Add active class to clicked button  
            this.classList.add('active');
            
            // Show target category immediately
            const targetElement = document.getElementById(targetCategory);
            if (targetElement) {
                // Force show target category
                targetElement.style.visibility = 'visible';
                targetElement.style.opacity = '1';
                targetElement.style.height = 'auto';
                targetElement.classList.add('active');
                
                // Diğer tüm butonlardan active class'ı kaldır
                categoryButtons.forEach(btn => {
                    if (btn !== this) {
                        btn.classList.remove('active');
                    }
                });
                
                // Smooth scroll to category
                targetElement.scrollIntoView({ 
                    behavior: 'smooth', 
                    block: 'start' 
                });
            }
            
            // Add ripple effect to button
            addRippleEffect(this, event);
        });
    });
}

// Ripple effect for buttons
function addRippleEffect(button, event) {
    const ripple = document.createElement('span');
    const rect = button.getBoundingClientRect();
    const size = Math.max(rect.width, rect.height);
    const x = event.clientX - rect.left - size / 2;
    const y = event.clientY - rect.top - size / 2;
    
    ripple.style.cssText = `
        position: absolute;
        width: ${size}px;
        height: ${size}px;
        left: ${x}px;
        top: ${y}px;
        background: rgba(255, 255, 255, 0.3);
        border-radius: 50%;
        transform: scale(0);
        pointer-events: none;
        animation: ripple 0.6s ease-out;
    `;
    
    // Add ripple animation if not exists
    if (!document.querySelector('#ripple-styles')) {
        const styles = document.createElement('style');
        styles.id = 'ripple-styles';
        styles.textContent = `
            @keyframes ripple {
                to {
                    transform: scale(2);
                    opacity: 0;
                }
            }
            .category-btn {
                position: relative;
                overflow: hidden;
            }
        `;
        document.head.appendChild(styles);
    }
    
    button.appendChild(ripple);
    
    setTimeout(() => {
        ripple.remove();
    }, 600);
}

// Menu item animations
function initMenuItemAnimations() {
    const observerOptions = {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    };
    
    const observer = new IntersectionObserver(function(entries) {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
                
                // Add bounce animation to price
                const price = entry.target.querySelector('.price');
                if (price) {
                    setTimeout(() => {
                        price.style.animation = 'bounce 0.6s ease';
                    }, 300);
                }
            }
        });
    }, observerOptions);
    
    const menuItems = document.querySelectorAll('.menu-item');
    menuItems.forEach(item => {
        item.classList.add('fade-in');
        observer.observe(item);
    });
}



// Category scroll sync - sadece aktif kategoriyi takip et
function initCategoryScrollSync() {
    const categoryButtons = document.querySelectorAll('.category-btn');
    const categories = document.querySelectorAll('.menu-category');
    
    // Başlangıçta aktif kategoriyi ayarla
    categories.forEach(category => {
        if (category.classList.contains('active')) {
            categoryButtons.forEach(button => {
                if (button.getAttribute('data-category') === category.id) {
                    button.classList.add('active');
                } else {
                    button.classList.remove('active');
                }
            });
        }
    });
    
    // Observer ile sadece görünür kategoriyi takip et
    const observer = new IntersectionObserver(function(entries) {
        entries.forEach(entry => {
            if (entry.isIntersecting && entry.target.classList.contains('active')) {
                const categoryId = entry.target.id;
                categoryButtons.forEach(button => {
                    if (button.getAttribute('data-category') === categoryId) {
                        button.classList.add('active');
                    } else {
                        button.classList.remove('active');
                    }
                });
            }
        });
    }, {
        threshold: 0.3,
        rootMargin: '-100px 0px -100px 0px'
    });
    
    categories.forEach(category => {
        observer.observe(category);
    });
}

// Menu item click effects
function initMenuItemEffects() {
    const menuItems = document.querySelectorAll('.menu-item');
    
    menuItems.forEach(item => {
        item.addEventListener('click', function() {
            // Add click ripple effect
            const ripple = document.createElement('div');
            ripple.style.cssText = `
                position: absolute;
                border-radius: 50%;
                background: rgba(255, 107, 53, 0.3);
                transform: scale(0);
                animation: ripple 0.6s ease-out;
                pointer-events: none;
                left: 50%;
                top: 50%;
                width: 100px;
                height: 100px;
                margin-left: -50px;
                margin-top: -50px;
            `;
            
            this.style.position = 'relative';
            this.style.overflow = 'hidden';
            this.appendChild(ripple);
            
            setTimeout(() => {
                ripple.remove();
            }, 600);
            
            // Show item details (placeholder for future functionality)
            console.log('Menu item clicked:', this);
        });
    });
}

// Notification system (reused from main site)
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
                max-width: 300px;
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
                font-size: 0.9rem;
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
        notification.classList.remove('show');
        setTimeout(() => notification.remove(), 300);
    });
    
    setTimeout(() => {
        notification.classList.remove('show');
        setTimeout(() => notification.remove(), 300);
    }, 3000);
}

function getNotificationIcon(type) {
    switch(type) {
        case 'success': return 'fa-check-circle';
        case 'error': return 'fa-exclamation-circle';
        case 'info': return 'fa-info-circle';
        default: return 'fa-info-circle';
    }
}
