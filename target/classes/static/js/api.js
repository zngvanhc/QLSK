// ====================================================================
// API UTILITIES & HTTP WRAPPER WITH JWT AUTH
// ====================================================================

const API_BASE = '/api';

async function apiCall(endpoint, method = 'GET', data = null) {
    const token = localStorage.getItem('token');
    const headers = {
        'Content-Type': 'application/json',
    };

    if (token) {
        headers['Authorization'] = `Bearer ${token}`;
    }

    const options = {
        method: method,
        headers: headers,
    };

    if (data && (method === 'POST' || method === 'PUT' || method === 'PATCH')) {
        options.body = JSON.stringify(data);
    }

    try {
        const response = await fetch(`${API_BASE}${endpoint}`, options);
        
        let result = null;
        try {
            result = await response.json();
        } catch (e) {
            // No json body
        }

        if (response.status === 401) {
            // Nếu gọi API đăng nhập, hiển thị thông báo sai tài khoản/mật khẩu
            if (endpoint.includes('/auth/login')) {
                throw new Error((result && result.message) ? result.message : 'Tên đăng nhập hoặc mật khẩu không chính xác');
            }

            localStorage.removeItem('token');
            localStorage.removeItem('user');
            if (!window.location.pathname.includes('login.html')) {
                window.top.location.href = '/login.html?expired=true';
            }
            throw new Error((result && result.message) ? result.message : 'Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.');
        }

        if (response.status === 403) {
            throw new Error((result && result.message) ? result.message : 'Bạn không có quyền truy cập chức năng này (HTTP 403 Forbidden). Vui lòng đăng nhập bằng tài khoản Quản Trị Viên (Admin).');
        }

        if (!response.ok) {
            const errorMsg = (result && (result.message || result.error)) ? (result.message || result.error) : `Lỗi máy chủ (HTTP ${response.status})`;
            throw new Error(errorMsg);
        }

        return result;
    } catch (error) {
        console.error('API Error:', error);
        throw error;
    }
}

// Toast Notifications
const toastVariants = {
    success: { label: 'Thành công', icon: '✓' },
    error: { label: 'Lỗi', icon: '!' },
    warning: { label: 'Lưu ý', icon: '!' },
    info: { label: 'Thông báo', icon: 'i' },
};

function showToast(message, type = 'info') {
    let container = document.getElementById('toast-container');
    if (!container) {
        container = document.createElement('div');
        container.id = 'toast-container';
        document.body.appendChild(container);
    }

    const variant = Object.hasOwn(toastVariants, type) ? type : 'info';
    const { label, icon } = toastVariants[variant];
    const toast = document.createElement('div');
    toast.className = `toast toast-${variant}`;
    toast.innerHTML = `
        <span class="toast-icon" aria-hidden="true">${icon}</span>
        <div class="toast-content" role="${variant === 'error' ? 'alert' : 'status'}">
            <strong class="toast-title">${label}</strong>
            <p class="toast-message"></p>
        </div>
        <button type="button" class="toast-close" aria-label="Đóng thông báo">&times;</button>
    `;

    toast.querySelector('.toast-message').textContent = message;
    toast.querySelector('.toast-close').addEventListener('click', () => toast.remove());
    container.appendChild(toast);
    setTimeout(() => toast.remove(), 3000);
}

// Formatters
function formatCurrency(amount) {
    return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' })
        .format(amount ?? 0)
        .replace('₫', 'đ');
}

function formatDateTime(dateStr) {
    if (!dateStr) return '';
    const d = new Date(dateStr);
    return d.toLocaleString('vi-VN', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    });
}
