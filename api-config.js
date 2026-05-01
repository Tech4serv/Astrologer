// ===========================
// Perfect Astrology & Psychology
// API Configuration File
// Replace {{USER_API_KEY}} with your actual keys
// ===========================

const APIConfig = {
    astrologyAPI: {
        endpoint: "https://json.astrologyapi.com/v1",
        userId: "{{ASTROLOGY_API_USER_ID}}",
        apiKey: "{{ASTROLOGY_API_KEY}}",
        endpoints: {
            birthChart: "/birth_details",
            panchang: "/panchang_details",
            matching: "/match_making_report",
            nakshatra: "/nakshatra_report",
            planets: "/planets",
            auspicious: "/auspicious_period"
        }
    },
    openAI: {
        endpoint: "https://api.openai.com/v1/chat/completions",
        apiKey: "{{OPENAI_API_KEY}}"
    },
    sunriseSunset: {
        endpoint: "https://api.sunrise-sunset.org/json"
        // Free API, no key needed
    }
};

// ===========================
// Loading State Manager
// ===========================
const LoadingManager = {
    show(containerId, message = "Calculating cosmic patterns...") {
        const container = document.getElementById(containerId);
        if (!container) return;
        container.innerHTML = `
            <div class="loading-state">
                <div class="spinner"></div>
                <p class="loading-text">${message}</p>
            </div>`;
    },
    hide(containerId) {
        const container = document.getElementById(containerId);
        if (container) {
            const loader = container.querySelector('.loading-state');
            if (loader) loader.remove();
        }
    }
};

// ===========================
// Core Fetch Wrapper
// ===========================
async function callAPI(url, params = {}, options = {}) {
    const {
        method = 'GET',
        headers = {},
        body = null,
        type = 'astrology',
        loadingContainer = null,
        loadingMessage = null
    } = options;

    if (loadingContainer) {
        LoadingManager.show(loadingContainer, loadingMessage);
    }

    try {
        const config = {
            method,
            headers: {
                'Content-Type': 'application/json',
                ...headers
            }
        };

        if (type === 'astrology') {
            const encoded = btoa(`${APIConfig.astrologyAPI.userId}:${APIConfig.astrologyAPI.apiKey}`);
            config.headers['Authorization'] = `Basic ${encoded}`;
        }

        if (type === 'openai') {
            config.headers['Authorization'] = `Bearer ${APIConfig.openAI.apiKey}`;
        }

        if (body) {
            config.body = JSON.stringify(body);
        } else if (method === 'GET' && Object.keys(params).length > 0) {
            url += '?' + new URLSearchParams(params).toString();
        }

        const response = await fetch(url, config);

        if (!response.ok) {
            throw new Error(`API Error ${response.status}: ${response.statusText}`);
        }

        const data = await response.json();
        return { success: true, data };

    } catch (err) {
        console.error('API call failed:', err);
        return { success: false, error: err.message };
    } finally {
        if (loadingContainer) {
            LoadingManager.hide(loadingContainer);
        }
    }
}

// ===========================
// Astrology API Helpers
// ===========================
async function fetchBirthChart(dob, tob, lat, lon, tz) {
    const url = APIConfig.astrologyAPI.endpoint + APIConfig.astrologyAPI.endpoints.birthChart;
    return callAPI(url, {}, {
        method: 'POST',
        type: 'astrology',
        body: {
            day: dob.getDate(),
            month: dob.getMonth() + 1,
            year: dob.getFullYear(),
            hour: tob ? parseInt(tob.split(':')[0]) : 12,
            min: tob ? parseInt(tob.split(':')[1]) : 0,
            lat, lon, tzone: tz || 5.5
        }
    });
}

async function fetchPanchang(date, lat, lon, tz) {
    const url = APIConfig.astrologyAPI.endpoint + APIConfig.astrologyAPI.endpoints.panchang;
    return callAPI(url, {}, {
        method: 'POST',
        type: 'astrology',
        body: {
            day: date.getDate(),
            month: date.getMonth() + 1,
            year: date.getFullYear(),
            hour: 6, min: 0,
            lat, lon, tzone: tz || 5.5
        }
    });
}

async function fetchSunriseSunset(lat, lon, date) {
    const url = APIConfig.sunriseSunset.endpoint;
    const d = date || new Date();
    return callAPI(url, {
        lat, lng: lon,
        date: `${d.getFullYear()}-${d.getMonth()+1}-${d.getDate()}`,
        formatted: 0
    }, { type: 'public' });
}

// Export for use in main script
window.APIConfig = APIConfig;
window.callAPI = callAPI;
window.fetchBirthChart = fetchBirthChart;
window.fetchPanchang = fetchPanchang;
window.fetchSunriseSunset = fetchSunriseSunset;
window.LoadingManager = LoadingManager;
