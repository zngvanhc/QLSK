// ====================================================================
// AUTHENTICATION & SESSION MANAGEMENT
// ====================================================================

function getToken() {
    return localStorage.getItem('token');
}

function getUser() {
    const userStr = localStorage.getItem('user');
    try {
        return userStr ? JSON.parse(userStr) : null;
    } catch {
        return null;
    }
}

function saveAuth(token, user) {
    localStorage.setItem('token', token);
    localStorage.setItem('user', JSON.stringify(user));
}

function logout() {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    window.top.location.href = '/login.html';
}

function requireAuth(allowedRoles = []) {
    const token = getToken();
    const user = getUser();

    if (!token || !user) {
        window.top.location.href = '/login.html?redirect=' + encodeURIComponent(window.location.pathname);
        return false;
    }

    if (allowedRoles.length > 0 && !allowedRoles.includes(user.role)) {
        alert('Bạn không có quyền truy cập trang này!');
        if (user.role === 'ROLE_ADMIN') {
            window.location.href = '/admin/index.html';
        } else if (user.role === 'ROLE_ORGANIZER') {
            window.location.href = '/organizer/events.html';
        } else {
            window.location.href = '/';
        }
        return false;
    }

    return true;
}

// Render dynamic navbar based on user session
let attendeeNavbarObserver;

function setupNavbar() {
    const navAuth = document.getElementById('nav-auth');
    if (!navAuth) return;

    const user = getUser();
    attendeeNavbarObserver?.disconnect();
    navAuth.classList.remove('nav-auth-attendee');
    if (user) {
        const hasAdminDashboard = user.role === 'ROLE_ADMIN';
        const isAdmin = hasAdminDashboard || user.role === 'ADMIN';
        const isOrganizer = user.role === 'ROLE_ORGANIZER' || user.role === 'ORGANIZER';
        const isAttendee = !isAdmin && !isOrganizer;
        const navbar = navAuth.closest('.navbar');
        if ((isAdmin || isOrganizer) && window.self !== window.top && navbar) {
            navbar.hidden = true;
            return;
        }

        let dashboardLink = '';
        if (hasAdminDashboard) {
            dashboardLink = `<a href="/admin/index.html" target="_top" class="btn btn-outline btn-sm nav-auth-admin-button">Quản Trị Admin</a>`;
        } else if (user.role === 'ROLE_ORGANIZER') {
            dashboardLink = `<a href="/organizer/events.html" target="_top" class="btn btn-outline btn-sm">Kênh Ban Tổ Chức</a>`;
        }

        let attendeeLinks = '';
        if (isAttendee) {
            navAuth.classList.add('nav-auth-attendee');
            const path = window.location.pathname;
            const isHome = path === '/' || path === '/index.html' || path.endsWith('/index.html') || path === '';
            const isRegEvents = path.includes('registered-events');
            const isTickets = path.includes('my-tickets');

            attendeeLinks = `
                <a href="/" class="nav-link"${isHome ? ' aria-current="page"' : ''}>
                    Trang chủ
                </a>
                <a href="/registered-events.html" class="nav-link"${isRegEvents ? ' aria-current="page"' : ''}>
                    Sự kiện đã đăng ký
                </a>
                <a href="/my-tickets.html" class="nav-link"${isTickets ? ' aria-current="page"' : ''}>
                    Vé của tôi
                </a>
            `;
        }

        let profileUrl = '/profile.html';
        if (isOrganizer) profileUrl = '/organizer/profile.html';

        const profileNameLink = `
            <a href="${profileUrl}" target="${isOrganizer ? '_top' : '_self'}" class="user-profile-link"
               title="Nhấp để xem và sửa thông tin cá nhân">
                <span class="user-profile-avatar" aria-hidden="true">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor"
                         stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" focusable="false">
                        <circle cx="12" cy="7.5" r="3.25" />
                        <path d="M5 20v-1.25a4.75 4.75 0 0 1 4.75-4.75h4.5A4.75 4.75 0 0 1 19 18.75V20" />
                    </svg>
                </span>
                <span class="user-profile-name"></span>
            </a>
        `;

        navAuth.innerHTML = `
            ${dashboardLink}
            ${attendeeLinks}
            <div class="nav-auth-profile">
                ${profileNameLink}
                <button onclick="logout()" class="btn btn-outline btn-sm ${hasAdminDashboard ? 'nav-auth-admin-button' : 'nav-auth-logout'}">Đăng xuất</button>
            </div>
        `;

        const profileName = user.fullName?.trim() || user.username?.trim() || 'Tài khoản';
        navAuth.querySelector('.user-profile-name').textContent = profileName;

        if (navbar && isAttendee) {
            const updateNavbarHeight = () => {
                document.documentElement.style.setProperty('--attendee-navbar-height', `${navbar.offsetHeight}px`);
            };
            updateNavbarHeight();
            attendeeNavbarObserver = new ResizeObserver(updateNavbarHeight);
            attendeeNavbarObserver.observe(navbar, { box: 'border-box' });
        }
    } else {
        navAuth.innerHTML = `
            <a href="/login.html" class="btn btn-outline btn-sm">Đăng nhập</a>
            <a href="/register.html" class="btn btn-primary btn-sm">Đăng ký tham gia</a>
        `;
    }
}

document.addEventListener('DOMContentLoaded', setupNavbar);
