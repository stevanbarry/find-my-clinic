/**
 * Find My Clinic - Main JavaScript
 * Handles accordion, map initialization, and geolocation
 */

// Hospital location (Cardiff Royal Infirmary)
const HOSPITAL_LOCATION = {
    name: "Cardiff Royal Infirmary",
    lat: 51.4828,
    lng: -3.1798,
    address: "Newport Road, Cardiff, CF24 3UJ"
};

const APPOINTMENT_DETAILS = {
    title: 'MSK Physiotherapy appointment',
    start: '2026-03-23T11:00:00',
    end: '2026-03-23T11:45:00',
    location: 'Cardiff Royal Infirmary, Newport Road, Cardiff, CF24 3UJ',
    description: 'MSK Physiotherapy appointment at Cardiff Royal Infirmary.'
};

let directionsMap = null;
const TRANSLATION_CACHE_KEY = 'translationCache';
const TRANSLATABLE_SELECTOR = [
    '.alpha-banner-content',
    '.language-label',
    '.nhsuk-panel__title',
    '.nhsuk-details__summary-text',
    '.nhsuk-details__text p',
    '.nhsuk-details__text li',
    '.nhsuk-details__text h3',
    '.nhsuk-details__text h4',
    '.nhsapp-card__title',
    '.nhsuk-summary-list__key',
    '.nhsuk-summary-list__value',
    '.appointment-actions a',
    '.video-controls button',
    '.quick-actions-bar button',
    '.nhsuk-footer__list-item-link',
    '.nhsuk-footer__copyright'
].join(', ');

let translationCache = loadTranslationCache();

document.addEventListener('DOMContentLoaded', function () {
    setupExpanderMapInit();
    setupGeolocationButton();
    setupAppointmentActions();
    setupLanguageSelector();
    setupVideoControls();
    logPageLoad();
});

/**
 * Initialize map when the Getting Here expander is opened
 */
function setupExpanderMapInit() {
    const gettingHereDetails = document.querySelector('details[data-section="getting-here"]');
    if (!gettingHereDetails) return;

    gettingHereDetails.addEventListener('toggle', function () {
        if (this.open) {
            setTimeout(() => initializeDirectionsMap(), 100);
        }
    });
}
function setupGeolocationButton() {
    const button = document.getElementById('get-directions-btn');
    if (!button) return;

    button.addEventListener('click', getDirectionsFromUserLocation);
}

function setupAppointmentActions() {
    const addCalendarLink = document.getElementById('add-calendar-link');
    const notifyClinicLink = document.getElementById('notify-clinic-link');

    if (addCalendarLink) {
        const icsBlob = new Blob([buildIcsContent()], { type: 'text/calendar;charset=utf-8' });
        const icsUrl = URL.createObjectURL(icsBlob);
        addCalendarLink.href = icsUrl;
        addCalendarLink.setAttribute('download', 'clinic-appointment.ics');
    }

    if (notifyClinicLink) {
        notifyClinicLink.addEventListener('click', async function (event) {
            event.preventDefault();
            await sendDeviceNotification();
        });
    }
}

function formatIcsDate(dateInput) {
    const date = new Date(dateInput);
    const year = date.getUTCFullYear();
    const month = String(date.getUTCMonth() + 1).padStart(2, '0');
    const day = String(date.getUTCDate()).padStart(2, '0');
    const hour = String(date.getUTCHours()).padStart(2, '0');
    const minute = String(date.getUTCMinutes()).padStart(2, '0');
    const second = String(date.getUTCSeconds()).padStart(2, '0');
    return `${year}${month}${day}T${hour}${minute}${second}Z`;
}

function escapeIcsText(value) {
    return value
        .replace(/\\/g, '\\\\')
        .replace(/\n/g, '\\n')
        .replace(/,/g, '\\,')
        .replace(/;/g, '\\;');
}

function buildIcsContent() {
    const uid = `clinic-${Date.now()}@findmyclinic`;
    const dtStamp = formatIcsDate(new Date().toISOString());
    const dtStart = formatIcsDate(APPOINTMENT_DETAILS.start);
    const dtEnd = formatIcsDate(APPOINTMENT_DETAILS.end);

    return [
        'BEGIN:VCALENDAR',
        'VERSION:2.0',
        'PRODID:-//Find My Clinic//EN',
        'BEGIN:VEVENT',
        `UID:${uid}`,
        `DTSTAMP:${dtStamp}`,
        `DTSTART:${dtStart}`,
        `DTEND:${dtEnd}`,
        `SUMMARY:${escapeIcsText(APPOINTMENT_DETAILS.title)}`,
        `DESCRIPTION:${escapeIcsText(APPOINTMENT_DETAILS.description)}`,
        `LOCATION:${escapeIcsText(APPOINTMENT_DETAILS.location)}`,
        'END:VEVENT',
        'END:VCALENDAR'
    ].join('\r\n');
}

async function sendDeviceNotification() {
    if (!('Notification' in window)) {
        alert('Notifications are not supported in this browser.');
        return;
    }

    let permission = Notification.permission;
    if (permission === 'default') {
        permission = await Notification.requestPermission();
    }

    if (permission !== 'granted') {
        alert('Notification permission is not enabled for this site.');
        return;
    }

    const body = `${APPOINTMENT_DETAILS.title} on 23rd March at 11:00 AM. ${APPOINTMENT_DETAILS.location}`;
    const notification = new Notification('Clinic appointment reminder', {
        body,
        tag: 'clinic-appointment'
    });

    setTimeout(() => notification.close(), 10000);
}

function setupVideoControls() {
    const video = document.getElementById('walkthrough-video');
    const playBtn = document.getElementById('play-video-btn');
    const pauseBtn = document.getElementById('pause-video-btn');
    const restartBtn = document.getElementById('restart-video-btn');

    if (!video || !playBtn || !pauseBtn || !restartBtn) return;

    function syncVideoButtons() {
        playBtn.disabled = !video.paused && !video.ended;
        pauseBtn.disabled = video.paused || video.ended;
        restartBtn.disabled = video.currentTime <= 0;
    }

    playBtn.addEventListener('click', () => {
        video.play().catch(error => console.error('Play failed:', error));
        syncVideoButtons();
    });

    pauseBtn.addEventListener('click', () => {
        video.pause();
        syncVideoButtons();
    });

    restartBtn.addEventListener('click', () => {
        video.currentTime = 0;
        video.play().catch(error => console.error('Restart failed:', error));
        syncVideoButtons();
    });

    video.addEventListener('play', () => {
        syncVideoButtons();
    });

    video.addEventListener('pause', () => {
        syncVideoButtons();
    });

    video.addEventListener('ended', () => {
        syncVideoButtons();
    });

    video.addEventListener('timeupdate', syncVideoButtons);
    video.addEventListener('loadedmetadata', syncVideoButtons);

    syncVideoButtons();
}
/**
 * Initialize Directions Map with Geolocation
 */
function initializeDirectionsMap() {
    if (directionsMap) return; // Already initialized

    const mapElement = document.getElementById('directions-map');
    if (!mapElement) return;

    try {
        // Create map centered on hospital
        directionsMap = L.map('directions-map', {
            center: [HOSPITAL_LOCATION.lat, HOSPITAL_LOCATION.lng],
            zoom: 14,
            dragging: true,
            touchZoom: true,
            scrollWheelZoom: true,
            doubleClickZoom: true,
            zoomControl: true
        });

        // Add OpenStreetMap tile layer
        L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
            attribution: '© OpenStreetMap contributors',
            maxZoom: 19,
            minZoom: 1
        }).addTo(directionsMap);

        // Add hospital marker
        const hospitalMarker = L.marker([HOSPITAL_LOCATION.lat, HOSPITAL_LOCATION.lng], {
            title: HOSPITAL_LOCATION.name
        }).addTo(directionsMap);

        hospitalMarker.bindPopup(
            `<div style="padding: 8px;">
                <strong>${HOSPITAL_LOCATION.name}</strong><br>
                ${HOSPITAL_LOCATION.address}<br>
                <small>Your destination</small>
            </div>`,
            { maxWidth: 250 }
        );

        hospitalMarker.openPopup();

        console.log('Directions map initialized successfully');

    } catch (error) {
        console.error('Error initializing directions map:', error);
        mapElement.innerHTML = '<p style="padding: 16px; color: #b1040e;">Failed to load map. Please refresh the page.</p>';
    }
}

/**
 * Setup Language Selector
 */
function setupLanguageSelector() {
    const languageSelect = document.getElementById('language-select');

    if (languageSelect) {
        languageSelect.addEventListener('change', function () {
            const selectedLanguage = this.value;
            translatePage(selectedLanguage);
        });
    }
}

/**
 * Mark all translatable elements with their original English text.
 */
function markTranslatableElements() {
    const elements = document.querySelectorAll(TRANSLATABLE_SELECTOR);
    elements.forEach(element => {
        if (!element.dataset.originalText) {
            element.dataset.originalText = element.textContent.trim();
        }
    });
}

/**
 * Translate the page using API-based text replacement while keeping existing UI.
 */
async function translatePage(targetLanguage) {
    markTranslatableElements();
    localStorage.setItem('selectedLanguage', targetLanguage);

    if (targetLanguage === 'en') {
        restoreOriginalText();
        return;
    }

    const elements = Array.from(document.querySelectorAll(TRANSLATABLE_SELECTOR));
    const translationMap = new Map();
    const uniqueTexts = [...new Set(elements
        .map(element => (element.dataset.originalText || '').trim())
        .filter(Boolean))];
    let failedCount = 0;

    showTranslationMessage(targetLanguage, true);

    for (const sourceText of uniqueTexts) {
        try {
            const translated = await translateText(sourceText, targetLanguage);
            if (translated) {
                translationMap.set(sourceText, translated);
            }
        } catch (error) {
            failedCount += 1;
            console.warn('Failed to translate text block:', sourceText, error);
        }
    }

    for (const element of elements) {
        const sourceText = (element.dataset.originalText || '').trim();
        const translated = translationMap.get(sourceText);
        if (translated) {
            element.textContent = translated;
        }
    }

    try {
        if (failedCount === 0) {
            showTranslationMessage(targetLanguage, false, true);
        } else {
            showTranslationMessage(targetLanguage, false, false);
        }
    } catch (error) {
        console.error('Translation error:', error);
        showTranslationMessage(targetLanguage, false, false);
    }
}

/**
 * Restore original page text saved in data-original-text.
 */
function restoreOriginalText() {
    const elements = document.querySelectorAll(TRANSLATABLE_SELECTOR);
    elements.forEach(element => {
        if (element.dataset.originalText) {
            element.textContent = element.dataset.originalText;
        }
    });
}

/**
 * Translate a single text block with cache.
 */
async function translateText(sourceText, targetLanguage) {
    const cacheKey = `${targetLanguage}:${sourceText}`;
    if (translationCache[cacheKey]) {
        return translationCache[cacheKey];
    }

    const endpoint = `https://api.mymemory.translated.net/get?q=${encodeURIComponent(sourceText)}&langpair=en|${encodeURIComponent(targetLanguage)}`;
    const response = await fetch(endpoint);
    if (!response.ok) {
        throw new Error(`Translation request failed with status ${response.status}`);
    }

    const data = await response.json();
    const translatedText = data?.responseData?.translatedText;
    if (!translatedText) {
        throw new Error('No translated text returned from service');
    }

    translationCache[cacheKey] = translatedText;
    saveTranslationCache();
    return translatedText;
}

/**
 * Show translation status message.
 */
function showTranslationMessage(language, inProgress = false, isSuccess = null) {
    const languageNames = {
        'en': 'English',
        'cy': 'Cymraeg (Welsh)',
        'ar': 'العربية (Arabic)',
        'ur': 'اردو (Urdu)',
        'pl': 'Polski (Polish)',
        'zh-CN': '中文 (Chinese)',
        'so': 'Soomaali (Somali)',
        'bn': 'বাংলা (Bengali)',
        'hi': 'हिन्दी (Hindi)',
        'pa': 'ਪੰਜਾਬੀ (Punjabi)'
    };

    const existingMessage = document.getElementById('translation-status-message');
    if (existingMessage) {
        existingMessage.remove();
    }

    let message = `Translating page to ${languageNames[language] || language}...`;
    let containerStyle = 'background-color: #fff3cd; border-color: #ffeaa7; margin: 16px 0;';

    if (!inProgress && isSuccess === true) {
        message = `Translation to ${languageNames[language] || language} is complete.`;
        containerStyle = 'background-color: #eef7ee; border-color: #00703c; margin: 16px 0;';
    }

    if (!inProgress && isSuccess === false) {
        message = `Some text could not be translated right now. Please try again in a moment.`;
        containerStyle = 'background-color: #fef3f2; border-color: #d5281b; margin: 16px 0;';
    }

    if (!inProgress && isSuccess === null) {
        return;
    }

    const notification = document.createElement('div');
    notification.id = 'translation-status-message';
    notification.className = 'translation-notification';
    notification.innerHTML = `
        <div class="nhsuk-inset-text" style="${containerStyle}">
            <span class="nhsuk-u-visually-hidden">Information: </span>
            <p><strong>Translation Notice:</strong> ${message}</p>
        </div>
    `;

    const mainContent = document.getElementById('main-content');
    if (mainContent) {
        mainContent.insertBefore(notification, mainContent.firstChild);

        setTimeout(() => {
            if (notification.parentNode) {
                notification.parentNode.removeChild(notification);
            }
        }, inProgress ? 20000 : 6000);
    }
}

function loadTranslationCache() {
    try {
        const rawCache = localStorage.getItem(TRANSLATION_CACHE_KEY);
        return rawCache ? JSON.parse(rawCache) : {};
    } catch {
        return {};
    }
}

function saveTranslationCache() {
    try {
        localStorage.setItem(TRANSLATION_CACHE_KEY, JSON.stringify(translationCache));
    } catch (error) {
        console.warn('Failed to persist translation cache:', error);
    }
}

/**
 * Restore previously selected language on page load
 */
function restoreSelectedLanguage() {
    const savedLanguage = localStorage.getItem('selectedLanguage');
    if (savedLanguage && savedLanguage !== 'en') {
        const languageSelect = document.getElementById('language-select');
        if (languageSelect) {
            languageSelect.value = savedLanguage;
            // Delay translation to ensure the page is fully rendered.
            setTimeout(() => {
                translatePage(savedLanguage);
            }, 300);
        }
    }
}

/**
 * Get User Location and Show Directions
 */
function getDirectionsFromUserLocation() {
    const btn = document.getElementById('get-directions-btn');

    if (!navigator.geolocation) {
        alert('Geolocation is not supported by your browser. Please enable location services and try again.');
        return;
    }

    btn.textContent = 'Getting your location...';
    btn.disabled = true;

    navigator.geolocation.getCurrentPosition(
        function (position) {
            const userLat = position.coords.latitude;
            const userLng = position.coords.longitude;

            // Add user location marker
            if (directionsMap) {
                const userMarker = L.marker([userLat, userLng], {
                    title: 'Your Location'
                }).addTo(directionsMap);

                userMarker.bindPopup(
                    `<div style="padding: 8px;">
                        <strong>Your Location</strong><br>
                        <small>Latitude: ${userLat.toFixed(4)}<br>
                        Longitude: ${userLng.toFixed(4)}</small>
                    </div>`,
                    { maxWidth: 250 }
                );

                userMarker.openPopup();

                // Draw a line to the hospital
                const latlngs = [
                    [userLat, userLng],
                    [HOSPITAL_LOCATION.lat, HOSPITAL_LOCATION.lng]
                ];

                const polyline = L.polyline(latlngs, {
                    color: '#005eb8',
                    weight: 2,
                    opacity: 0.7,
                    dashArray: '5, 5'
                }).addTo(directionsMap);

                // Fit map to both markers
                const group = new L.featureGroup([userMarker, L.marker([HOSPITAL_LOCATION.lat, HOSPITAL_LOCATION.lng])]);
                directionsMap.fitBounds(group.getBounds().pad(0.1));
            }

            // Calculate distance
            const distance = calculateDistance(userLat, userLng, HOSPITAL_LOCATION.lat, HOSPITAL_LOCATION.lng);

            btn.textContent = `Getting Directions (${distance.toFixed(1)} km away)`;
            setTimeout(() => {
                btn.textContent = 'Get Directions to Hospital';
                btn.disabled = false;
            }, 2000);

            // Open Google Maps/local directions
            const directionsUrl = `https://www.google.com/maps/dir/?api=1&destination=${HOSPITAL_LOCATION.lat},${HOSPITAL_LOCATION.lng}&destination_place_id=&origin=${userLat},${userLng}`;
            console.log('Directions URL:', directionsUrl);

        },
        function (error) {
            let errorMessage = '';
            switch (error.code) {
                case error.PERMISSION_DENIED:
                    errorMessage = 'Location permission denied. Please enable location services in your browser settings.';
                    break;
                case error.POSITION_UNAVAILABLE:
                    errorMessage = 'Location information is unavailable.';
                    break;
                case error.TIMEOUT:
                    errorMessage = 'Location request timed out.';
                    break;
                default:
                    errorMessage = 'An error occurred getting your location.';
            }
            alert(errorMessage);
            btn.textContent = 'Get Directions to Hospital';
            btn.disabled = false;
        },
        {
            enableHighAccuracy: true,
            timeout: 10000,
            maximumAge: 0
        }
    );
}

/**
 * Calculate distance between two coordinates (Haversine formula)
 */
function calculateDistance(lat1, lon1, lat2, lon2) {
    const R = 6371; // Earth's radius in kilometers
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLon = (lon2 - lon1) * Math.PI / 180;
    const a =
        Math.sin(dLat / 2) * Math.sin(dLat / 2) +
        Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
        Math.sin(dLon / 2) * Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    const distance = R * c;
    return distance;
}

/**
 * Log page load information
 */
function logPageLoad() {
    const pageName = document.title;
    console.log('Page loaded: ' + pageName);
    console.log('Hospital location:', HOSPITAL_LOCATION);
    console.log('Timestamp: ' + new Date().toLocaleString());

    // Restore previously selected language
    setTimeout(restoreSelectedLanguage, 1500);
}

/**
 * Utility function: Get URL parameters
 */
function getUrlParameter(name) {
    const params = new URLSearchParams(window.location.search);
    return params.get(name);
}

/**
 * Utility function: Validate email
 */
function isValidEmail(email) {
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return re.test(email);
}

// Export functions for use in browser console
window.clinicApp = {
    initializeDirectionsMap: initializeDirectionsMap,
    getDirectionsFromUserLocation: getDirectionsFromUserLocation,
    calculateDistance: calculateDistance,
    translatePage: translatePage,
    setupLanguageSelector: setupLanguageSelector,
    getUrlParameter: getUrlParameter,
    isValidEmail: isValidEmail
};
