/**
 * Portfolio Website - JavaScript
 * Handles interactivity and functionality
 */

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
    submitBtn.textContent = 'Wird gesendet...';

    setTimeout(() => {
        console.log('Form submitted:', Object.fromEntries(formData));
        showNotification('Vielen Dank! Ihre Nachricht wurde gesendet.', 'success');
        contactForm.reset();
        ['name', 'email', 'message'].forEach(id => setFieldError(id, id + 'Error', ''));
        submitBtn.disabled = false;
        submitBtn.textContent = originalText;
    }, 1500);
}

/**
 * Show notification message
 * @param {string} message - Message text
 * @param {string} type - Message type (success, error, info)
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
// Intersection Observer for Animations
// =============================================

const observerOptions = {
    threshold: 0.1,
    rootMargin: '0px 0px -50px 0px'
};

const observer = new IntersectionObserver(function (entries) {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.style.animation = 'fadeInUp 0.8s ease-out forwards';
            observer.unobserve(entry.target);
        }
    });
}, observerOptions);

// Observe skill cards and project cards
document.querySelectorAll('.skill-card, .project-card').forEach(card => {
    card.style.opacity = '0';
    observer.observe(card);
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

const mapContainer = document.getElementById('map');
if (mapContainer && typeof L !== 'undefined') {
    const bernCoords = [46.9397, 7.3939]; // Lagerhausweg 30, 3018 Bern
    const map = L.map('map', { scrollWheelZoom: false }).setView(bernCoords, 15);

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
        maxZoom: 19,
    }).addTo(map);

    const marker = L.marker(bernCoords).addTo(map);
    marker.bindPopup('<strong>Dominik Niggli</strong><br>Lagerhausweg 30<br>3018 Bern').openPopup();
}

// =============================================
// Print Console Message
// =============================================

console.log('%cWelcome to my portfolio!', 'color: #007BFF; font-size: 20px; font-weight: bold;');
console.log('%cFeel free to explore and contact me.', 'color: #6c757d; font-size: 14px;');

