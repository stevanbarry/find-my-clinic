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

let directionsMap = null;

document.addEventListener('DOMContentLoaded', function () {
    initializeAccordion();
    setupGeolocationButton();
    setupLanguageSelector();
    setupVideoControls();
    logPageLoad();
});

/**
 * Initialize Accordion Functionality
 */
function initializeAccordion() {
    const accordionButtons = document.querySelectorAll('.accordion-button');

    accordionButtons.forEach(button => {
        button.addEventListener('click', function () {
            const isExpanded = this.getAttribute('aria-expanded') === 'true';
            const contentId = this.getAttribute('aria-controls');
            const content = document.getElementById(contentId);

            // Close all other accordions
            accordionButtons.forEach(otherButton => {
                if (otherButton !== this) {
                    otherButton.setAttribute('aria-expanded', 'false');
                    const otherId = otherButton.getAttribute('aria-controls');
                    const otherContent = document.getElementById(otherId);
                    otherContent.style.display = 'none';
                }
            });

            // Toggle current accordion
            this.setAttribute('aria-expanded', !isExpanded);
            content.style.display = isExpanded ? 'none' : 'block';

            // Initialize map if opening the Getting Here section
            if (!isExpanded && contentId === 'section-2-content') {
                setTimeout(() => {
                    initializeDirectionsMap();
                }, 100);
            }
        });
    });
}
function setupGeolocationButton() {
    const button = document.getElementById('get-directions-btn');
    if (!button) return;

    button.addEventListener('click', getDirectionsFromUserLocation);
}

function setupVideoControls() {
    const video = document.getElementById('walkthrough-video');
    const playBtn = document.getElementById('play-video-btn');
    const pauseBtn = document.getElementById('pause-video-btn');
    const restartBtn = document.getElementById('restart-video-btn');

    if (!video || !playBtn || !pauseBtn || !restartBtn) return;

    playBtn.addEventListener('click', () => {
        video.play().catch(error => console.error('Play failed:', error));
        playBtn.disabled = true;
        pauseBtn.disabled = false;
    });

    pauseBtn.addEventListener('click', () => {
        video.pause();
        playBtn.disabled = false;
        pauseBtn.disabled = true;
    });

    restartBtn.addEventListener('click', () => {
        video.currentTime = 0;
        video.play().catch(error => console.error('Restart failed:', error));
        playBtn.disabled = true;
        pauseBtn.disabled = false;
    });

    video.addEventListener('play', () => {
        playBtn.disabled = true;
        pauseBtn.disabled = false;
    });

    video.addEventListener('pause', () => {
        if (video.currentTime < video.duration) {
            playBtn.disabled = false;
            pauseBtn.disabled = true;
        }
    });

    video.addEventListener('ended', () => {
        playBtn.disabled = false;
        pauseBtn.disabled = true;
    });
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
 * Translate the page using Google Translate
 */
function translatePage(targetLanguage) {
    try {
        // Check if Google Translate is loaded
        if (typeof google !== 'undefined' && google.translate) {
            // Wait for the widget to be fully loaded
            const checkForWidget = () => {
                const select = document.querySelector('.goog-te-combo');
                if (select) {
                    // Widget is ready, set the language
                    select.value = targetLanguage;
                    select.dispatchEvent(new Event('change', { bubbles: true }));

                    // Store the selected language in localStorage
                    localStorage.setItem('selectedLanguage', targetLanguage);
                    console.log('Translating page to:', targetLanguage);
                } else {
                    // Widget not ready yet, try again
                    setTimeout(checkForWidget, 500);
                }
            };

            // Start checking for the widget
            checkForWidget();
        } else {
            console.warn('Google Translate not loaded yet');
            // Retry after a delay
            setTimeout(() => translatePage(targetLanguage), 1000);
        }
    } catch (error) {
        console.error('Translation error:', error);
        showTranslationMessage(targetLanguage);
    }
}

/**
 * Show translation message when Google Translate isn't available
 */
function showTranslationMessage(language) {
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

    const message = `Translation to ${languageNames[language] || language} is being processed. If the page doesn't translate automatically, please refresh and try again.`;

    // Create a temporary notification
    const notification = document.createElement('div');
    notification.className = 'translation-notification';
    notification.innerHTML = `
        <div class="nhsuk-inset-text" style="background-color: #fff3cd; border-color: #ffeaa7; margin: 16px 0;">
            <span class="nhsuk-u-visually-hidden">Information: </span>
            <p><strong>Translation Notice:</strong> ${message}</p>
        </div>
    `;

    // Insert at the top of main content
    const mainContent = document.getElementById('main-content');
    if (mainContent) {
        mainContent.insertBefore(notification, mainContent.firstChild);

        // Remove notification after 10 seconds
        setTimeout(() => {
            if (notification.parentNode) {
                notification.parentNode.removeChild(notification);
            }
        }, 10000);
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
            // Delay translation to ensure Google Translate is loaded
            setTimeout(() => {
                translatePage(savedLanguage);
            }, 2000);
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
