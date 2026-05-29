// =============================================
// EmailJS Configuration
// Fill these in after setting up emailjs.com:
//   1. Create a free account at emailjs.com
//   2. Add an Email Service (Gmail, Outlook, …) → copy the Service ID
//   3. Create a Template with variables:
//        {{from_name}}, {{from_email}}, {{subject}}, {{message}}
//      Set "To Email" to dominik.niggli@students.bfh.ch → copy the Template ID
//   4. Go to Account → General → copy the Public Key
// =============================================

const EMAILJS_PUBLIC_KEY  = '__EMAILJS_PUBLIC_KEY__';
const EMAILJS_SERVICE_ID  = '__EMAILJS_SERVICE_ID__';
const EMAILJS_TEMPLATE_ID = '__EMAILJS_TEMPLATE_ID__';

if (typeof emailjs !== 'undefined') {
    emailjs.init({ publicKey: EMAILJS_PUBLIC_KEY });
}

// =============================================
// DOM Elements
// =============================================

const hamburger = document.querySelector('.hamburger');
const navMenu = document.querySelector('.nav-menu');
const navLinks = document.querySelectorAll('.nav-link');
const contactForm = document.getElementById('contactForm');

// =============================================
// Mobile Menu Toggle
// =============================================

if (hamburger) {
    hamburger.addEventListener('click', () => {
        navMenu.classList.toggle('active');

        // Animate hamburger icon
        hamburger.style.transition = 'all 0.3s ease';
        const spans = hamburger.querySelectorAll('span');

        if (navMenu.classList.contains('active')) {
            spans[0].style.transform = 'rotate(45deg) translateY(10px)';
            spans[1].style.opacity = '0';
            spans[2].style.transform = 'rotate(-45deg) translateY(-10px)';
        } else {
            spans[0].style.transform = 'none';
            spans[1].style.opacity = '1';
            spans[2].style.transform = 'none';
        }
    });
}

// =============================================
// Close Menu on Link Click
// =============================================

navLinks.forEach(link => {
    link.addEventListener('click', () => {
        navMenu.classList.remove('active');

        // Reset hamburger animation
        const spans = hamburger.querySelectorAll('span');
        spans[0].style.transform = 'none';
        spans[1].style.opacity = '1';
        spans[2].style.transform = 'none';
    });
});

// =============================================
// Smooth Scroll for Navigation Links
// =============================================

document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        const href = this.getAttribute('href');

        // Only prevent default if it's not just '#'
        if (href !== '#') {
            e.preventDefault();

            const target = document.querySelector(href);
            if (target) {
                const headerHeight = document.querySelector('.header').offsetHeight;
                const targetPosition = target.offsetTop - headerHeight;

                window.scrollTo({
                    top: targetPosition,
                    behavior: 'smooth'
                });
            }
        }
    });
});

// =============================================
// Contact Form Handling with Field-Level Validation
// =============================================

const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function setFieldError(inputId, errorId, message) {
    const input = document.getElementById(inputId);
    const error = document.getElementById(errorId);
    if (!input || !error) return;
    if (message) {
        input.classList.add('invalid');
        error.textContent = message;
    } else {
        input.classList.remove('invalid');
        error.textContent = '';
    }
}

function validateField(inputId, errorId, check, message) {
    const input = document.getElementById(inputId);
    if (!input) return true;
    const valid = check(input.value.trim());
    setFieldError(inputId, errorId, valid ? '' : message);
    return valid;
}

if (contactForm) {
    ['name', 'email', 'message'].forEach(id => {
        const el = document.getElementById(id);
        if (el) el.addEventListener('blur', () => runFieldValidation(id));
    });

    contactForm.addEventListener('submit', function (e) {
        e.preventDefault();
        const valid = [
            validateField('name', 'nameError', v => v.length >= 2, 'Bitte geben Sie Ihren Namen ein.'),
            validateField('email', 'emailError', v => emailRegex.test(v), 'Bitte geben Sie eine gültige E-Mail-Adresse ein.'),
            validateField('message', 'messageError', v => v.length >= 10, 'Die Nachricht muss mindestens 10 Zeichen lang sein.'),
        ].every(Boolean);

        if (valid) submitForm(new FormData(this));
    });
}

function runFieldValidation(id) {
    if (id === 'name') validateField('name', 'nameError', v => v.length >= 2, 'Bitte geben Sie Ihren Namen ein.');
    if (id === 'email') validateField('email', 'emailError', v => emailRegex.test(v), 'Bitte geben Sie eine gültige E-Mail-Adresse ein.');
    if (id === 'message') validateField('message', 'messageError', v => v.length >= 10, 'Die Nachricht muss mindestens 10 Zeichen lang sein.');
}

function submitForm(formData) {
    const submitBtn = contactForm.querySelector('button[type="submit"]');
    const originalText = submitBtn.textContent;

    submitBtn.disabled = true;
    submitBtn.textContent = 'Wird gesendet…';

    const templateParams = {
        name:    formData.get('name'),
        email:   formData.get('email'),
        time:    new Date().toLocaleString('de-CH', { dateStyle: 'short', timeStyle: 'short' }),
        message: formData.get('message'),
    };

    emailjs.send(EMAILJS_SERVICE_ID, EMAILJS_TEMPLATE_ID, templateParams)
        .then(() => {
            showNotification('Vielen Dank! Ihre Nachricht wurde gesendet.', 'success');
            contactForm.reset();
            ['name', 'email', 'message'].forEach(id => setFieldError(id, id + 'Error', ''));
        })
        .catch((err) => {
            console.error('EmailJS error:', err);
            showNotification('Fehler beim Senden (' + (err?.status || '?') + '): ' + (err?.text || 'Bitte erneut versuchen.'), 'error');
        })
        .finally(() => {
            submitBtn.disabled = false;
            submitBtn.textContent = originalText;
        });
}

/**
 * Show notification message
 * @param {string} message - Message text
 * @param {string} type - Message type (success, error, info)Use
 */
function showNotification(message, type = 'info') {
    // Create notification element
    const notification = document.createElement('div');
    notification.className = `notification notification-${type}`;
    notification.textContent = message;

    // Add styles
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        max-width: 400px;
        padding: 16px 20px;
        border-radius: 8px;
        background-color: ${type === 'success' ? '#d4edda' : type === 'error' ? '#f8d7da' : '#d1ecf1'};
        color: ${type === 'success' ? '#155724' : type === 'error' ? '#721c24' : '#0c5460'};
        border: 1px solid ${type === 'success' ? '#c3e6cb' : type === 'error' ? '#f5c6cb' : '#bee5eb'};
        z-index: 10000;
        animation: slideIn 0.3s ease-out;
        font-weight: 500;
        box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
    `;

    // Add animation styles
    const style = document.createElement('style');
    style.textContent = `
        @keyframes slideIn {
            from {
                transform: translateX(400px);
                opacity: 0;
            }
            to {
                transform: translateX(0);
                opacity: 1;
            }
        }
        @keyframes slideOut {
            from {
                transform: translateX(0);
                opacity: 1;
            }
            to {
                transform: translateX(400px);
                opacity: 0;
            }
        }
    `;

    if (!document.querySelector('style[data-notification]')) {
        style.setAttribute('data-notification', 'true');
        document.head.appendChild(style);
    }

    document.body.appendChild(notification);

    // Remove notification after 4 seconds
    setTimeout(() => {
        notification.style.animation = 'slideOut 0.3s ease-out forwards';
        setTimeout(() => {
            notification.remove();
        }, 300);
    }, 4000);
}

// =============================================
// Intersection Observer for Scroll Animations
// =============================================

const animateObserver = new IntersectionObserver(function (entries) {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.classList.add('animate-visible');
            animateObserver.unobserve(entry.target);
        }
    });
}, { threshold: 0.1, rootMargin: '0px 0px -40px 0px' });

document.querySelectorAll('.skill-card, .timeline-item').forEach((el, i) => {
    el.classList.add('animate-hidden');
    el.style.transitionDelay = `${(i % 4) * 80}ms`;
    animateObserver.observe(el);
});

// =============================================
// Active Navigation Link on Scroll
// =============================================

window.addEventListener('scroll', () => {
    let current = '';
    const sections = document.querySelectorAll('section[id]');
    const headerHeight = document.querySelector('.header').offsetHeight;

    sections.forEach(section => {
        const sectionTop = section.offsetTop;
        const sectionHeight = section.clientHeight;

        if (scrollY >= sectionTop - headerHeight) {
            current = section.getAttribute('id');
        }
    });

    navLinks.forEach(link => {
        link.classList.remove('active');
        if (link.getAttribute('href').slice(1) === current) {
            link.classList.add('active');
        }
    });
});

// =============================================
// Add CSS for Active Navigation Link
// =============================================

const style = document.createElement('style');
style.textContent = `
    .nav-link.active {
        color: var(--primary-color);
    }

    .nav-link.active::after {
        width: 100%;
    }
`;
document.head.appendChild(style);

// =============================================
// Leaflet.js Map – Office Location Bern
// =============================================

const BERN_COORDS = [46.9397, 7.3939]; // Lagerhausweg 30, 3018 Bern
let map = null;
let routeLayer = null;
let startMarker = null;

const mapContainer = document.getElementById('map');
if (mapContainer && typeof L !== 'undefined') {
    map = L.map('map', { scrollWheelZoom: false }).setView(BERN_COORDS, 15);

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
        maxZoom: 19,
    }).addTo(map);

    L.marker(BERN_COORDS).addTo(map)
        .bindPopup('<strong>Dominik Niggli</strong><br>Lagerhausweg 30<br>3018 Bern')
        .openPopup();
}

// =============================================
// Route Search – Nominatim geocoding + OSRM routing
// =============================================

const routeBtn = document.getElementById('routeBtn');
const routeStartInput = document.getElementById('routeStart');
const routeInfo = document.getElementById('routeInfo');

function setRouteInfo(text, type) {
    routeInfo.textContent = text;
    routeInfo.className = 'route-info' + (type ? ' ' + type : '');
}

async function calculateRoute() {
    const address = routeStartInput.value.trim();
    if (!address) return;

    routeBtn.disabled = true;
    routeBtn.textContent = '…';
    setRouteInfo('', '');

    try {
        // 1. Geocode start address via Nominatim
        const geoRes = await fetch(
            'https://nominatim.openstreetmap.org/search?format=json&limit=1&q=' +
            encodeURIComponent(address),
            { headers: { 'Accept-Language': 'de' } }
        );
        const geoData = await geoRes.json();

        if (!geoData.length) {
            setRouteInfo('Adresse nicht gefunden. Bitte präzisieren Sie die Eingabe.', 'error');
            return;
        }

        const startLat = parseFloat(geoData[0].lat);
        const startLon = parseFloat(geoData[0].lon);

        // 2. Calculate route via OSRM
        const osrmRes = await fetch(
            `https://router.project-osrm.org/route/v1/driving/` +
            `${startLon},${startLat};${BERN_COORDS[1]},${BERN_COORDS[0]}` +
            `?overview=full&geometries=geojson`
        );
        const osrmData = await osrmRes.json();

        if (osrmData.code !== 'Ok' || !osrmData.routes.length) {
            setRouteInfo('Route konnte nicht berechnet werden.', 'error');
            return;
        }

        const route = osrmData.routes[0];
        const distKm = (route.distance / 1000).toFixed(1);
        const durationMin = Math.round(route.duration / 60);
        const hours = Math.floor(durationMin / 60);
        const mins = durationMin % 60;
        const durationText = hours > 0 ? `${hours} Std. ${mins} Min.` : `${mins} Min.`;

        // 3. Clear previous route and markers
        if (routeLayer) { map.removeLayer(routeLayer); routeLayer = null; }
        if (startMarker) { map.removeLayer(startMarker); startMarker = null; }

        // 4. Draw route polyline
        routeLayer = L.geoJSON(route.geometry, {
            style: { color: '#007BFF', weight: 5, opacity: 0.8 }
        }).addTo(map);

        // 5. Add start marker
        const label = geoData[0].display_name.split(',').slice(0, 2).join(', ');
        startMarker = L.marker([startLat, startLon]).addTo(map)
            .bindPopup(`<strong>Start</strong><br>${label}`);

        map.fitBounds(routeLayer.getBounds(), { padding: [30, 30] });

        setRouteInfo(`${distKm} km · ca. ${durationText} Fahrzeit`, 'success');

    } catch {
        setRouteInfo('Verbindungsfehler. Bitte erneut versuchen.', 'error');
    } finally {
        routeBtn.disabled = false;
        routeBtn.textContent = 'Route';
    }
}

if (routeBtn) {
    routeBtn.addEventListener('click', calculateRoute);
    routeStartInput.addEventListener('keydown', e => { if (e.key === 'Enter') calculateRoute(); });
}

// =============================================
// Print Console Message
// =============================================

console.log('%cWelcome to my portfolio!', 'color: #007BFF; font-size: 20px; font-weight: bold;');
console.log('%cFeel free to explore and contact me.', 'color: #6c757d; font-size: 14px;');

