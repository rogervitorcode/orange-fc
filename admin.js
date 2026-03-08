/**
 * Orange FC Admin Shared Logic
 */

// Basic Auth Check
function checkAuth() {
    if (localStorage.getItem('admin_auth') !== 'true') {
        window.location.href = 'login.html';
    }
}

// Data Handling Utilities
const Storage = {
    get: (key) => {
        try {
            const data = localStorage.getItem(key);
            if (!data) return [];
            const parsed = JSON.parse(data);
            return Array.isArray(parsed) ? parsed : [];
        } catch (e) {
            console.error(`Error reading ${key}:`, e);
            return [];
        }
    },
    save: (key, data) => {
        try {
            localStorage.setItem(key, JSON.stringify(data));
            return true;
        } catch (e) {
            if (e.name === 'QuotaExceededError' || e.name === 'NS_ERROR_DOM_QUOTA_REACHED') {
                alert('Limite de armazenamento atingido! Por favor, remova itens antigos ou imagens muito grandes.');
            }
            console.error(`Error saving ${key}:`, e);
            return false;
        }
    },
    add: (key, item) => {
        const items = Storage.get(key);
        item.id = Date.now().toString();
        items.push(item);
        if (Storage.save(key, items)) return item;
        return null;
    },
    update: (key, id, newData) => {
        let items = Storage.get(key);
        items = items.map(item => item.id === id ? { ...item, ...newData } : item);
        Storage.save(key, items);
    },
    delete: (key, id) => {
        let items = Storage.get(key);
        items = items.filter(item => item.id !== id);
        Storage.save(key, items);
    },
    fileToBase64: (file) => {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.readAsDataURL(file);
            reader.onload = () => {
                if (reader.result.length > 2000000) {
                    alert('Aviso: Esta imagem é muito grande.');
                }
                resolve(reader.result);
            };
            reader.onerror = error => reject(error);
        });
    },
    restoreDefaults: (key) => {
        if (typeof DataManager !== 'undefined' && DataManager.DEFAULT_DATA[key]) {
            Storage.save(key, DataManager.DEFAULT_DATA[key]);
            return true;
        }
        return false;
    }
};

// Global Logout
function logout() {
    localStorage.removeItem('admin_auth');
    window.location.href = 'login.html';
}

// Mobile Menu Logic
function setupMobileMenu() {
    const mobileMenuBtn = document.getElementById('mobile-menu-btn');
    const mobileMenu = document.getElementById('admin-mobile-menu');
    const mobileMenuClose = document.getElementById('mobile-menu-close');

    if (mobileMenuBtn && mobileMenu) {
        mobileMenuBtn.addEventListener('click', () => {
            mobileMenu.classList.remove('hidden');
        });
    }

    if (mobileMenuClose && mobileMenu) {
        mobileMenuClose.addEventListener('click', () => {
            mobileMenu.classList.add('hidden');
        });
    }

    // Close on overlay click
    if (mobileMenu) {
        mobileMenu.addEventListener('click', (e) => {
            if (e.target === mobileMenu) {
                mobileMenu.classList.add('hidden');
            }
        });
    }
}

// Initialization
document.addEventListener('DOMContentLoaded', () => {
    // Only check auth if not on login page
    const isLoginPage = window.location.pathname.includes('login.html');
    if (!isLoginPage) {
        checkAuth();
    }

    setupMobileMenu();

    // Setup all logout buttons (desktop and mobile)
    const logoutButtons = [
        document.getElementById('logout-btn'),
        document.getElementById('logout-btn-desktop'),
        document.getElementById('logout-btn-mobile')
    ];

    logoutButtons.forEach(btn => {
        if (btn) btn.addEventListener('click', logout);
    });
});
