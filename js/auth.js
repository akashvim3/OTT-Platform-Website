// ========================================
// FlixVerse - Authentication & Profiles
// ========================================

import { STORAGE_KEYS } from './config.js';
import { getStorage, setStorage, removeStorage, generateId, showToast } from './utils.js';

/**
 * Check if user is authenticated
 */
export function isAuthenticated() {
    return !!getStorage(STORAGE_KEYS.AUTH_TOKEN);
}

/**
 * Login (simulated)
 */
export function login(email) {
    const token = generateId();
    setStorage(STORAGE_KEYS.AUTH_TOKEN, token);

    // Create default profiles if none exist
    if (!getProfiles().length) {
        createDefaultProfiles();
    }

    return token;
}

/**
 * Logout
 */
export function logout() {
    removeStorage(STORAGE_KEYS.AUTH_TOKEN);
    removeStorage(STORAGE_KEYS.CURRENT_PROFILE);
    window.location.href = 'login.html';
}

/**
 * Create default profiles
 */
function createDefaultProfiles() {
    const defaultProfiles = [
        {
            id: generateId(),
            name: 'Profile 1',
            avatar: 'assets/avatars/avatar1.svg',
            kidsMode: false,
            ageLimit: 'R'
        }
    ];
    setStorage(STORAGE_KEYS.PROFILES, defaultProfiles);
}

/**
 * Get all profiles
 */
export function getProfiles() {
    return getStorage(STORAGE_KEYS.PROFILES, []);
}

/**
 * Get current profile
 */
export function getCurrentProfile() {
    const profileId = getStorage(STORAGE_KEYS.CURRENT_PROFILE);
    if (!profileId) return null;

    const profiles = getProfiles();
    return profiles.find(p => p.id === profileId) || null;
}

/**
 * Set current profile
 */
export function setCurrentProfile(profileId) {
    setStorage(STORAGE_KEYS.CURRENT_PROFILE, profileId);
}

/**
 * Create new profile
 */
export function createProfile(profileData) {
    const profiles = getProfiles();

    if (profiles.length >= 5) {
        showToast('Maximum 5 profiles allowed');
        return null;
    }

    const newProfile = {
        id: generateId(),
        name: profileData.name,
        avatar: profileData.avatar || 'assets/avatars/avatar1.svg',
        kidsMode: profileData.kidsMode || false,
        ageLimit: profileData.ageLimit || 'R'
    };

    profiles.push(newProfile);
    setStorage(STORAGE_KEYS.PROFILES, profiles);

    return newProfile;
}

/**
 * Update profile
 */
export function updateProfile(profileId, updates) {
    const profiles = getProfiles();
    const index = profiles.findIndex(p => p.id === profileId);

    if (index === -1) return false;

    profiles[index] = { ...profiles[index], ...updates };
    setStorage(STORAGE_KEYS.PROFILES, profiles);

    return true;
}

/**
 * Delete profile
 */
export function deleteProfile(profileId) {
    const profiles = getProfiles();

    if (profiles.length <= 1) {
        showToast('Cannot delete the last profile');
        return false;
    }

    const filtered = profiles.filter(p => p.id !== profileId);
    setStorage(STORAGE_KEYS.PROFILES, filtered);

    // Clear current profile if deleted
    if (getStorage(STORAGE_KEYS.CURRENT_PROFILE) === profileId) {
        removeStorage(STORAGE_KEYS.CURRENT_PROFILE);
    }

    // Clean up profile-specific data
    removeStorage(`flixverse_watchlist_${profileId}`);
    removeStorage(`flixverse_watching_${profileId}`);
    removeStorage(`flixverse_history_${profileId}`);

    return true;
}

/**
 * Check age restriction
 */
export function isContentAllowed(certification) {
    const profile = getCurrentProfile();
    if (!profile) return true;

    const ageOrder = ['G', 'PG', 'PG-13', 'R', 'NC-17'];
    const contentIndex = ageOrder.indexOf(certification);
    const limitIndex = ageOrder.indexOf(profile.ageLimit);

    return contentIndex <= limitIndex;
}

/**
 * Initialize profiles page
 */
export function initProfilesPage() {
    const profilesGrid = document.getElementById('profiles-grid');
    const manageBtn = document.getElementById('manage-profiles-btn');
    const modal = document.getElementById('profile-modal');
    const modalClose = document.getElementById('modal-close');
    const profileForm = document.getElementById('profile-form');
    const cancelBtn = document.getElementById('cancel-btn');
    const deleteBtn = document.getElementById('delete-profile-btn');

    let editingProfileId = null;
    let isManaging = false;

    function renderProfiles() {
        const profiles = getProfiles();
        profilesGrid.innerHTML = '';

        profiles.forEach(profile => {
            const card = document.createElement('div');
            card.className = 'profile-card';
            card.innerHTML = `
                <img src="${profile.avatar}" alt="${profile.name}" class="profile-card-avatar">
                <div class="profile-card-name">${profile.name}</div>
            `;

            card.addEventListener('click', () => {
                if (isManaging) {
                    editProfile(profile);
                } else {
                    selectProfile(profile.id);
                }
            });

            profilesGrid.appendChild(card);
        });

        // Add new profile button
        if (profiles.length < 5) {
            const addCard = document.createElement('div');
            addCard.className = 'profile-card';
            addCard.innerHTML = `
                <div class="profile-add-btn">
                    <svg width="48" height="48" fill="currentColor">
                        <path d="M24 8v32M8 24h32"></path>
                    </svg>
                </div>
                <div class="profile-card-name">Add Profile</div>
            `;

            addCard.addEventListener('click', () => {
                openProfileModal();
            });

            profilesGrid.appendChild(addCard);
        }
    }

    function selectProfile(profileId) {
        setCurrentProfile(profileId);
        window.location.href = 'index.html';
    }

    function openProfileModal(profile = null) {
        editingProfileId = profile ? profile.id : null;

        const modalTitle = document.getElementById('modal-title');
        modalTitle.textContent = profile ? 'Edit Profile' : 'Add Profile';

        const nameInput = document.getElementById('profile-name');
        const kidsMode = document.getElementById('kids-mode');
        const ageLimit = document.getElementById('age-limit');

        if (profile) {
            nameInput.value = profile.name;
            kidsMode.checked = profile.kidsMode;
            ageLimit.value = profile.ageLimit;
            deleteBtn.style.display = 'inline-flex';
            renderAvatarGrid(profile.avatar);
        } else {
            profileForm.reset();
            deleteBtn.style.display = 'none';
            renderAvatarGrid();
        }

        modal.style.display = 'flex';
    }

    function renderAvatarGrid(selectedAvatar = 'assets/avatars/avatar1.svg') {
        const avatarGrid = document.getElementById('avatar-grid');
        avatarGrid.innerHTML = '';

        for (let i = 1; i <= 5; i++) {
            const avatarPath = `assets/avatars/avatar${i}.svg`;
            const img = document.createElement('img');
            img.src = avatarPath;
            img.className = 'avatar-option';
            img.dataset.avatar = avatarPath;

            if (avatarPath === selectedAvatar) {
                img.classList.add('selected');
            }

            img.addEventListener('click', () => {
                avatarGrid.querySelectorAll('.avatar-option').forEach(el => {
                    el.classList.remove('selected');
                });
                img.classList.add('selected');
            });

            avatarGrid.appendChild(img);
        }
    }

    function editProfile(profile) {
        openProfileModal(profile);
    }

    function closeModal() {
        modal.style.display = 'none';
        editingProfileId = null;
    }

    manageBtn.addEventListener('click', () => {
        isManaging = !isManaging;
        manageBtn.textContent = isManaging ? 'Done' : 'Manage Profiles';
    });

    modalClose.addEventListener('click', closeModal);
    cancelBtn.addEventListener('click', closeModal);

    profileForm.addEventListener('submit', (e) => {
        e.preventDefault();

        const name = document.getElementById('profile-name').value.trim();
        const avatar = document.querySelector('.avatar-option.selected')?.dataset.avatar || 'assets/avatars/avatar1.svg';
        const kidsMode = document.getElementById('kids-mode').checked;
        const ageLimit = document.getElementById('age-limit').value;

        if (editingProfileId) {
            updateProfile(editingProfileId, { name, avatar, kidsMode, ageLimit });
            showToast('Profile updated');
        } else {
            createProfile({ name, avatar, kidsMode, ageLimit });
            showToast('Profile created');
        }

        closeModal();
        renderProfiles();
    });

    deleteBtn.addEventListener('click', () => {
        if (confirm('Are you sure you want to delete this profile?')) {
            deleteProfile(editingProfileId);
            showToast('Profile deleted');
            closeModal();
            renderProfiles();
        }
    });

    renderProfiles();
}
