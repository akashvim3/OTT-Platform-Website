// ========================================
// FlixVerse - App Bootstrap
// ========================================

import { isAuthenticated, getCurrentProfile } from './auth.js';
import { initLanguageSelector, updatePageLanguage } from './language.js';
import { initNavbarSearch } from './search.js';
import { getStorage, setStorage } from './utils.js';
import { STORAGE_KEYS } from './config.js';

/**
 * Initialize app
 */
function init() {
    // Check authentication
    const publicPages = ['login.html', '404.html'];
    const currentPage = window.location.pathname.split('/').pop() || 'index.html';

    if (!publicPages.includes(currentPage) && !isAuthenticated()) {
        window.location.href = 'login.html';
        return;
    }

    // Check profile selection
    if (currentPage !== 'profiles.html' && currentPage !== 'login.html' && !getCurrentProfile()) {
        window.location.href = 'profiles.html';
        return;
    }

    // Initialize components
    initLanguageSelector();
    updatePageLanguage();
    initNavbar();
    initNavbarSearch();
    initHighContrast();
    initOfflineDetection();
    initScrollEffects();
}

/**
 * Initialize navbar
 */
function initNavbar() {
    const navbar = document.getElementById('navbar');
    const profileBtn = document.getElementById('profile-btn');
    const profileDropdown = document.getElementById('profile-dropdown');
    const profileList = document.getElementById('profile-list');
    const signoutBtn = document.getElementById('signout-btn');
    const mobileMenuBtn = document.getElementById('mobile-menu-btn');
    const navMenu = document.querySelector('.nav-menu');

    // Navbar scroll effect
    if (navbar) {
        window.addEventListener('scroll', () => {
            if (window.scrollY > 0) {
                navbar.classList.add('scrolled');
            } else {
                navbar.classList.remove('scrolled');
            }
        });
    }

    // Profile menu
    if (profileBtn && profileDropdown && profileList) {
        import('./auth.js').then(({ getProfiles, getCurrentProfile, setCurrentProfile }) => {
            const profiles = getProfiles();
            const currentProfile = getCurrentProfile();

            // Update current profile avatar
            if (currentProfile) {
                profileBtn.querySelector('.profile-avatar').src = currentProfile.avatar;
            }

            // Populate profile list
            profileList.innerHTML = '';
            profiles.forEach(profile => {
                const item = document.createElement('div');
                item.className = 'profile-item';
                item.innerHTML = `
                    <img src="${profile.avatar}" alt="${profile.name}">
                    <span>${profile.name}</span>
                `;

                item.addEventListener('click', () => {
                    setCurrentProfile(profile.id);
                    window.location.reload();
                });

                profileList.appendChild(item);
            });
        });
    }

    // Sign out
    if (signoutBtn) {
        signoutBtn.addEventListener('click', (e) => {
            e.preventDefault();
            import('./auth.js').then(({ logout }) => {
                logout();
            });
        });
    }

    // Mobile menu toggle
    if (mobileMenuBtn && navMenu) {
        mobileMenuBtn.addEventListener('click', () => {
            navMenu.classList.toggle('active');
        });
    }
}

/**
 * Initialize high contrast mode
 */
function initHighContrast() {
    const toggle = document.getElementById('high-contrast-toggle');
    if (!toggle) return;

    const isEnabled = getStorage(STORAGE_KEYS.HIGH_CONTRAST, false);

    if (isEnabled) {
        document.body.classList.add('high-contrast');
        toggle.textContent = 'High Contrast: On';
    }

    toggle.addEventListener('click', (e) => {
        e.preventDefault();
        const enabled = !document.body.classList.contains('high-contrast');

        if (enabled) {
            document.body.classList.add('high-contrast');
            toggle.textContent = 'High Contrast: On';
        } else {
            document.body.classList.remove('high-contrast');
            toggle.textContent = 'High Contrast: Off';
        }

        setStorage(STORAGE_KEYS.HIGH_CONTRAST, enabled);
    });
}

/**
 * Initialize offline detection
 */
function initOfflineDetection() {
    window.addEventListener('online', () => {
        import('./utils.js').then(({ showToast }) => {
            showToast('Back online');
        });
    });

    window.addEventListener('offline', () => {
        import('./utils.js').then(({ showToast }) => {
            showToast('You are offline');
        });
    });
}

/**
 * Initialize scroll effects
 */
function initScrollEffects() {
    // Lazy load images on scroll
    import('./utils.js').then(({ lazyLoadImages }) => {
        lazyLoadImages(document.body);

        // Re-apply on scroll for dynamically loaded content
        let scrollTimeout;
        window.addEventListener('scroll', () => {
            clearTimeout(scrollTimeout);
            scrollTimeout = setTimeout(() => {
                lazyLoadImages(document.body);
            }, 100);
        });
    });
}

// Initialize on DOM ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
} else {
    init();
}