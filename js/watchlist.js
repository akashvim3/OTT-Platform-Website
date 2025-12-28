// ========================================
// FlixVerse - Watchlist & Continue Watching
// ========================================

import { getCurrentProfile } from './auth.js';
import { getStorage, setStorage, formatTime } from './utils.js';
import * as api from './api.js';
import { createContentCard } from './content.js';

/**
 * Get watchlist for current profile
 */
export function getWatchlist() {
    const profile = getCurrentProfile();
    if (!profile) return [];

    return getStorage(`flixverse_watchlist_${profile.id}`, []);
}

/**
 * Check if item is in watchlist
 */
export function isInWatchlist(itemId) {
    const watchlist = getWatchlist();
    return watchlist.some(item => item.id === itemId);
}

/**
 * Add to watchlist
 */
export function addToWatchlist(itemId, type) {
    const profile = getCurrentProfile();
    if (!profile) return false;

    const watchlist = getWatchlist();

    if (!watchlist.some(item => item.id === itemId)) {
        watchlist.push({
            id: itemId,
            type: type,
            addedAt: Date.now()
        });
        setStorage(`flixverse_watchlist_${profile.id}`, watchlist);
        return true;
    }

    return false;
}

/**
 * Remove from watchlist
 */
export function removeFromWatchlist(itemId) {
    const profile = getCurrentProfile();
    if (!profile) return false;

    const watchlist = getWatchlist();
    const filtered = watchlist.filter(item => item.id !== itemId);
    setStorage(`flixverse_watchlist_${profile.id}`, filtered);

    return true;
}

/**
 * Get continue watching list
 */
export function getContinueWatching() {
    const profile = getCurrentProfile();
    if (!profile) return [];

    const watching = getStorage(`flixverse_watching_${profile.id}`, []);

    // Sort by most recent
    return watching.sort((a, b) => b.timestamp - a.timestamp);
}

/**
 * Update continue watching
 */
export function updateContinueWatching(itemId, type, currentTime, duration) {
    const profile = getCurrentProfile();
    if (!profile) return;

    const watching = getContinueWatching();
    const existingIndex = watching.findIndex(item => item.id === itemId);

    const watchingItem = {
        id: itemId,
        type: type,
        currentTime: currentTime,
        duration: duration,
        timestamp: Date.now(),
        progress: (currentTime / duration) * 100
    };

    if (existingIndex >= 0) {
        watching[existingIndex] = watchingItem;
    } else {
        watching.push(watchingItem);
    }

    // Keep only last 20 items
    const trimmed = watching.slice(0, 20);
    setStorage(`flixverse_watching_${profile.id}`, trimmed);
}

/**
 * Get playback position
 */
export function getPlaybackPosition(itemId) {
    const watching = getContinueWatching();
    const item = watching.find(w => w.id === itemId);
    return item ? item.currentTime : 0;
}

/**
 * Load continue watching row
 */
export async function loadContinueWatching() {
    const section = document.getElementById('continue-watching-section');
    const row = document.getElementById('continue-watching-row');

    if (!section || !row) return;

    const watching = getContinueWatching();

    if (watching.length === 0) {
        section.style.display = 'none';
        return;
    }

    section.style.display = 'block';
    row.innerHTML = '';

    try {
        for (const item of watching.slice(0, 10)) {
            const details = item.type === 'movie'
                ? await api.getMovieDetails(item.id)
                : await api.getSeriesDetails(item.id);

            const card = createContentCard(details);

            // Add progress bar
            const progressOverlay = document.createElement('div');
            progressOverlay.className = 'progress-bar-overlay';
            progressOverlay.innerHTML = `
                <div class="progress-bar-overlay-fill" style="width: ${item.progress}%"></div>
            `;
            card.appendChild(progressOverlay);

            row.appendChild(card);
        }
    } catch (error) {
        console.error('Error loading continue watching:', error);
    }
}

/**
 * Initialize My List page
 */
export async function initMyListPage() {
    const grid = document.getElementById('watchlist-grid');
    const emptyState = document.getElementById('empty-state');
    const listCount = document.getElementById('list-count');

    const watchlist = getWatchlist();

    if (watchlist.length === 0) {
        emptyState.style.display = 'flex';
        grid.style.display = 'none';
        return;
    }

    listCount.textContent = `${watchlist.length} ${watchlist.length === 1 ? 'title' : 'titles'}`;

    grid.innerHTML = '';

    try {
        for (const item of watchlist) {
            const details = item.type === 'movie'
                ? await api.getMovieDetails(item.id)
                : await api.getSeriesDetails(item.id);

            const card = createContentCard(details);
            grid.appendChild(card);
        }
    } catch (error) {
        console.error('Error loading watchlist:', error);
        grid.innerHTML = '<p style="color: var(--error-color);">Error loading your list</p>';
    }
}

/**
 * Add viewing history
 */
export function addToHistory(itemId, type) {
    const profile = getCurrentProfile();
    if (!profile) return;

    const history = getStorage(`flixverse_history_${profile.id}`, []);

    // Remove if already exists
    const filtered = history.filter(h => h.id !== itemId);

    // Add to beginning
    filtered.unshift({
        id: itemId,
        type: type,
        watchedAt: Date.now()
    });

    // Keep only last 50
    const trimmed = filtered.slice(0, 50);
    setStorage(`flixverse_history_${profile.id}`, trimmed);
}

/**
 * Get viewing history
 */
export function getHistory() {
    const profile = getCurrentProfile();
    if (!profile) return [];

    return getStorage(`flixverse_history_${profile.id}`, []);
}
