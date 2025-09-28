// Admin Panel JavaScript

document.addEventListener('DOMContentLoaded', function() {
    initAdmin();
});

// Initialize admin panel
function initAdmin() {
    // Check if already logged in
    if (localStorage.getItem('adminLoggedIn') === 'true') {
        showDashboard();
    }
    
    // Login form
    const loginForm = document.getElementById('login-form');
    if (loginForm) {
        loginForm.addEventListener('submit', handleLogin);
    }
    
    // Alternative: Login button click
    const loginBtn = document.querySelector('.btn-login');
    if (loginBtn) {
        loginBtn.addEventListener('click', function(e) {
            e.preventDefault();
            handleLogin(e);
        });
    }
    
    // Logout button
    const logoutBtn = document.querySelector('.btn-logout');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', handleLogout);
    }
    
    // Filters
    const statusFilter = document.getElementById('status-filter');
    const dateFilter = document.getElementById('date-filter');
    
    if (statusFilter) {
        statusFilter.addEventListener('change', filterReservations);
    }
    
    if (dateFilter) {
        dateFilter.addEventListener('change', filterReservations);
    }
    
    // Modal close
    const closeModal = document.querySelector('.close-modal');
    if (closeModal) {
        closeModal.addEventListener('click', closeReservationModal);
    }
    
    // Click outside modal to close
    window.addEventListener('click', function(e) {
        const modal = document.getElementById('reservation-modal');
        if (e.target === modal) {
            closeReservationModal();
        }
    });
}

// Handle login
function handleLogin(e) {
    e.preventDefault();
    
    const usernameField = document.getElementById('username');
    const passwordField = document.getElementById('password');
    
    if (!usernameField || !passwordField) {
        showNotification('Input alanları bulunamadı!', 'error');
        return;
    }
    
    const username = usernameField.value.trim();
    const password = passwordField.value.trim();
    
    // Simple authentication (in real app, this should be server-side)
    if (username === 'admin' && password === 'admin123') {
        localStorage.setItem('adminLoggedIn', 'true');
        showDashboard();
        showNotification('Başarıyla giriş yapıldı', 'success');
    } else {
        showNotification('Kullanıcı adı veya şifre hatalı', 'error');
    }
}

// Handle logout
function handleLogout() {
    localStorage.removeItem('adminLoggedIn');
    showLogin();
    showNotification('Çıkış yapıldı', 'info');
}

// Show login screen
function showLogin() {
    document.getElementById('login-screen').style.display = 'flex';
    document.getElementById('admin-dashboard').style.display = 'none';
}

// Show dashboard
function showDashboard() {
    document.getElementById('login-screen').style.display = 'none';
    document.getElementById('admin-dashboard').style.display = 'flex';
    
    // Load data
    loadStats();
    loadReservations();
}

// Load statistics
function loadStats() {
    const reservations = JSON.parse(localStorage.getItem('reservations') || '[]');
    
    // Calculate stats
    const totalReservations = reservations.length;
    const pendingReservations = reservations.filter(r => r.status === 'pending').length;
    const confirmedReservations = reservations.filter(r => r.status === 'confirmed').length;
    
    // Today's reservations
    const today = new Date().toISOString().split('T')[0];
    const todayReservations = reservations.filter(r => r.date === today).length;
    
    // Update DOM
    document.getElementById('total-reservations').textContent = totalReservations;
    document.getElementById('pending-reservations').textContent = pendingReservations;
    document.getElementById('confirmed-reservations').textContent = confirmedReservations;
    document.getElementById('today-reservations').textContent = todayReservations;
    
    // Animate numbers
    animateNumbers();
}

// Animate number counters
function animateNumbers() {
    const numberElements = document.querySelectorAll('.stat-info h3');
    
    numberElements.forEach(element => {
        const target = parseInt(element.textContent);
        let current = 0;
        const increment = target / 20;
        
        const timer = setInterval(() => {
            current += increment;
            if (current >= target) {
                current = target;
                clearInterval(timer);
            }
            element.textContent = Math.floor(current);
        }, 50);
    });
}

// Load reservations
function loadReservations() {
    const reservations = JSON.parse(localStorage.getItem('reservations') || '[]');
    const tbody = document.getElementById('reservations-tbody');
    
    if (reservations.length === 0) {
        tbody.innerHTML = `
            <tr class=\"no-data\">
                <td colspan=\"8\">
                    <i class=\"fas fa-calendar-times\"></i>
                    Henüz rezervasyon bulunmuyor
                </td>
            </tr>
        `;
        return;
    }
    
    // Sort by date and time (newest first)
    reservations.sort((a, b) => {
        const dateA = new Date(`${a.date} ${a.time}`);
        const dateB = new Date(`${b.date} ${b.time}`);
        return dateB - dateA;
    });
    
    tbody.innerHTML = reservations.map(reservation => {
        return `
            <tr>
                <td>#${reservation.id.slice(-6)}</td>
                <td>${reservation.name}</td>
                <td>
                    <a href="tel:${reservation.phone}" class="phone-link">
                        ${reservation.phone}
                    </a>
                </td>
                <td>${formatDate(reservation.date)}</td>
                <td>${reservation.time}</td>
                <td>${reservation.guests}</td>
                <td>
                    <span class="status-badge status-${reservation.status}">
                        ${getStatusText(reservation.status)}
                    </span>
                </td>
                <td>
                    <div class="action-buttons">
                        <button class="btn-sm btn-view" onclick="viewReservation('${reservation.id}')">
                            <i class="fas fa-eye"></i> Görüntüle
                        </button>
                        ${reservation.status === 'pending' ? `
                            <button class="btn-sm btn-confirm" onclick="updateStatus('${reservation.id}', 'confirmed')">
                                <i class="fas fa-check"></i> Onayla
                            </button>
                        ` : ''}
                        ${reservation.status !== 'cancelled' && reservation.status !== 'completed' ? `
                            <button class="btn-sm btn-cancel" onclick="updateStatus('${reservation.id}', 'cancelled')">
                                <i class="fas fa-times"></i> İptal
                            </button>
                        ` : ''}
                    </div>
                </td>
            </tr>
        `;
    }).join('');
    
    // Add phone link styles
    if (!document.querySelector('#phone-link-styles')) {
        const phoneStyles = document.createElement('style');
        phoneStyles.id = 'phone-link-styles';
        phoneStyles.textContent = `
            .phone-link {
                color: #ff6b35;
                text-decoration: none;
                font-weight: 500;
                transition: color 0.3s ease;
            }
            .phone-link:hover {
                color: #e55a2b;
                text-decoration: underline;
            }
        `;
        document.head.appendChild(phoneStyles);
    }
}

// Format date for display
function formatDate(dateString) {
    const date = new Date(dateString);
    const options = { 
        day: '2-digit', 
        month: '2-digit', 
        year: 'numeric' 
    };
    return date.toLocaleDateString('tr-TR', options);
}

// Get status text in Turkish
function getStatusText(status) {
    const statusTexts = {
        'pending': 'Bekleyen',
        'confirmed': 'Onaylanan',
        'cancelled': 'İptal Edilen',
        'completed': 'Tamamlanan'
    };
    return statusTexts[status] || status;
}

// Filter reservations
function filterReservations() {
    const statusFilter = document.getElementById('status-filter').value;
    const dateFilter = document.getElementById('date-filter').value;
    
    let reservations = JSON.parse(localStorage.getItem('reservations') || '[]');
    
    // Apply filters
    if (statusFilter) {
        reservations = reservations.filter(r => r.status === statusFilter);
    }
    
    if (dateFilter) {
        reservations = reservations.filter(r => r.date === dateFilter);
    }
    
    // Update table with filtered data
    displayFilteredReservations(reservations);
}

// Display filtered reservations
function displayFilteredReservations(reservations) {
    const tbody = document.getElementById('reservations-tbody');
    
    if (reservations.length === 0) {
        tbody.innerHTML = `
            <tr class="no-data">
                <td colspan="8">
                    <i class="fas fa-search"></i>
                    Filtre kriterlerine uygun rezervasyon bulunamadı
                </td>
            </tr>
        `;
        return;
    }
    
    // Sort by date and time
    reservations.sort((a, b) => {
        const dateA = new Date(`${a.date} ${a.time}`);
        const dateB = new Date(`${b.date} ${b.time}`);
        return dateB - dateA;
    });
    
    tbody.innerHTML = reservations.map(reservation => {
        return `
            <tr>
                <td>#${reservation.id.slice(-6)}</td>
                <td>${reservation.name}</td>
                <td>
                    <a href="tel:${reservation.phone}" class="phone-link">
                        ${reservation.phone}
                    </a>
                </td>
                <td>${formatDate(reservation.date)}</td>
                <td>${reservation.time}</td>
                <td>${reservation.guests}</td>
                <td>
                    <span class="status-badge status-${reservation.status}">
                        ${getStatusText(reservation.status)}
                    </span>
                </td>
                <td>
                    <div class="action-buttons">
                        <button class="btn-sm btn-view" onclick="viewReservation('${reservation.id}')">
                            <i class="fas fa-eye"></i> Görüntüle
                        </button>
                        ${reservation.status === 'pending' ? `
                            <button class="btn-sm btn-confirm" onclick="updateStatus('${reservation.id}', 'confirmed')">
                                <i class="fas fa-check"></i> Onayla
                            </button>
                        ` : ''}
                        ${reservation.status !== 'cancelled' && reservation.status !== 'completed' ? `
                            <button class="btn-sm btn-cancel" onclick="updateStatus('${reservation.id}', 'cancelled')">
                                <i class="fas fa-times"></i> İptal
                            </button>
                        ` : ''}
                    </div>
                </td>
            </tr>
        `;
    }).join('');
}

// View reservation details
function viewReservation(reservationId) {
    const reservations = JSON.parse(localStorage.getItem('reservations') || '[]');
    const reservation = reservations.find(r => r.id === reservationId);
    
    if (!reservation) {
        showNotification('Rezervasyon bulunamadı', 'error');
        return;
    }
    
    const detailsHtml = `
        <div class="reservation-details">
            <div class="detail-grid">
                <div class="detail-item">
                    <strong>Rezervasyon ID:</strong>
                    <span>#${reservation.id.slice(-6)}</span>
                </div>
                <div class="detail-item">
                    <strong>Ad Soyad:</strong>
                    <span>${reservation.name}</span>
                </div>
                <div class="detail-item">
                    <strong>Telefon:</strong>
                    <span>
                        <a href="tel:${reservation.phone}" class="phone-link">
                            ${reservation.phone}
                        </a>
                    </span>
                </div>
                <div class="detail-item">
                    <strong>E-posta:</strong>
                    <span>${reservation.email || 'Belirtilmemiş'}</span>
                </div>
                <div class="detail-item">
                    <strong>Tarih:</strong>
                    <span>${formatDate(reservation.date)}</span>
                </div>
                <div class="detail-item">
                    <strong>Saat:</strong>
                    <span>${reservation.time}</span>
                </div>
                <div class="detail-item">
                    <strong>Kişi Sayısı:</strong>
                    <span>${reservation.guests}</span>
                </div>
                <div class="detail-item">
                    <strong>Durum:</strong>
                    <span class="status-badge status-${reservation.status}">
                        ${getStatusText(reservation.status)}
                    </span>
                </div>
                <div class="detail-item full-width">
                    <strong>Özel İstek:</strong>
                    <span>${reservation.notes || 'Özel istek belirtilmemiş'}</span>
                </div>
                <div class="detail-item full-width">
                    <strong>Oluşturulma Tarihi:</strong>
                    <span>${new Date(reservation.createdAt).toLocaleString('tr-TR')}</span>
                </div>
            </div>
            
            <div class="status-change-section">
                <label for="new-status"><strong>Durum Değiştir:</strong></label>
                <select id="new-status" data-reservation-id="${reservation.id}">
                    <option value="pending" ${reservation.status === 'pending' ? 'selected' : ''}>Bekleyen</option>
                    <option value="confirmed" ${reservation.status === 'confirmed' ? 'selected' : ''}>Onaylanan</option>
                    <option value="completed" ${reservation.status === 'completed' ? 'selected' : ''}>Tamamlanan</option>
                    <option value="cancelled" ${reservation.status === 'cancelled' ? 'selected' : ''}>İptal Edilen</option>
                </select>
            </div>
        </div>
    `;
    
    document.getElementById('reservation-details').innerHTML = detailsHtml;
    document.getElementById('reservation-modal').style.display = 'block';
    
    // Add detail styles
    if (!document.querySelector('#detail-styles')) {
        const detailStyles = document.createElement('style');
        detailStyles.id = 'detail-styles';
        detailStyles.textContent = `
            .detail-grid {
                display: grid;
                grid-template-columns: 1fr 1fr;
                gap: 1rem;
                margin-bottom: 2rem;
            }
            .detail-item {
                display: flex;
                flex-direction: column;
                gap: 0.25rem;
            }
            .detail-item.full-width {
                grid-column: 1 / -1;
            }
            .detail-item strong {
                color: #333;
                font-size: 0.9rem;
            }
            .detail-item span {
                color: #666;
                font-size: 1rem;
            }
            .status-change-section {
                padding: 1rem;
                background: #f8f9fa;
                border-radius: 8px;
            }
            .status-change-section label {
                display: block;
                margin-bottom: 0.5rem;
                color: #333;
            }
            .status-change-section select {
                width: 100%;
                padding: 8px 12px;
                border: 2px solid #e9ecef;
                border-radius: 6px;
                font-size: 1rem;
            }
            @media (max-width: 480px) {
                .detail-grid {
                    grid-template-columns: 1fr;
                }
            }
        `;
        document.head.appendChild(detailStyles);
    }
}

// Close reservation modal
function closeReservationModal() {
    document.getElementById('reservation-modal').style.display = 'none';
}

// Update reservation status
function updateStatus(reservationId, newStatus) {
    let reservations = JSON.parse(localStorage.getItem('reservations') || '[]');
    const reservationIndex = reservations.findIndex(r => r.id === reservationId);
    
    if (reservationIndex === -1) {
        showNotification('Rezervasyon bulunamadı', 'error');
        return;
    }
    
    reservations[reservationIndex].status = newStatus;
    reservations[reservationIndex].updatedAt = new Date().toISOString();
    
    localStorage.setItem('reservations', JSON.stringify(reservations));
    
    // Refresh data
    loadStats();
    loadReservations();
    
    const statusText = getStatusText(newStatus);
    showNotification(`Rezervasyon durumu "${statusText}" olarak güncellendi`, 'success');
}

// Update reservation status from modal
function updateReservationStatus() {
    const selectElement = document.getElementById('new-status');
    if (!selectElement) return;
    
    const reservationId = selectElement.getAttribute('data-reservation-id');
    const newStatus = selectElement.value;
    
    updateStatus(reservationId, newStatus);
    closeReservationModal();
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
