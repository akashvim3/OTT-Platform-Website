// ========================================
// FlixVerse - Recommendations Engine
// ========================================

import * as api from './api.js';
import { getHistory } from './watchlist.js';
import { loadContentRow } from './content.js';
import { shuffleArray } from './utils.js';

/**
 * Load recommendations based on viewing history
 */
export async function loadRecommendationsForUser() {
    const section = document.getElementById('recommendations-section');
    const titleEl = document.getElementById('recommendations-title');
    const row = document.getElementById('recommendations-row');

    if (!section || !row) return;

    const history = getHistory();

    if (history.length === 0) {
        section.style.display = 'none';
        return;
    }

    try {
        // Get random item from history
        const randomItem = shuffleArray(history)[0];

        // Fetch details to get title
        const details = randomItem.type === 'movie'
            ? await api.getMovieDetails(randomItem.id)
            : await api.getSeriesDetails(randomItem.id);

        const title = details.title || details.name;
        titleEl.textContent = `Because you watched "${title}"`;

        // Load recommendations
        const recommendations = await api.getRecommendations(randomItem.type, randomItem.id);

        if (recommendations.results && recommendations.results.length > 0) {
            section.style.display = 'block';
            await loadContentRow('recommendations-row', () => Promise.resolve(recommendations));
        } else {
            section.style.display = 'none';
        }

    } catch (error) {
        console.error('Error loading recommendations:', error);
        section.style.display = 'none';
    }
}

/**
 * Get personalized recommendations
 */
export async function getPersonalizedRecommendations() {
    const history = getHistory();

    if (history.length === 0) {
        // Return trending if no history
        return api.getTrending('all', 'week');
    }

    // Get recommendations from multiple items in history
    const recommendations = [];
    const itemsToCheck = shuffleArray(history).slice(0, 3);

    for (const item of itemsToCheck) {
        try {
            const recs = await api.getRecommendations(item.type, item.id);
            if (recs.results) {
                recommendations.push(...recs.results);
            }
        } catch (error) {
            console.error('Error fetching recommendations:', error);
        }
    }

    // Remove duplicates
    const unique = Array.from(new Map(recommendations.map(item => [item.id, item])).values());

    // Sort by popularity and vote average
    const sorted = unique.sort((a, b) => {
        const scoreA = (a.popularity || 0) * (a.vote_average || 0);
        const scoreB = (b.popularity || 0) * (b.vote_average || 0);
        return scoreB - scoreA;
    });

    return { results: sorted.slice(0, 20) };
}
