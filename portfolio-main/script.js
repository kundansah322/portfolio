document.addEventListener('DOMContentLoaded', () => {
    
    // 1. Dark Mode Toggle
    const themeToggle = document.getElementById('themeToggle');
    const body = document.body;
    
    const currentTheme = localStorage.getItem('theme');
    if (currentTheme === 'dark') {
        body.classList.add('dark');
        if (themeToggle) themeToggle.textContent = '☀️';
    } else {
        if (themeToggle) themeToggle.textContent = '🌙';
    }

    if (themeToggle) {
        themeToggle.addEventListener('click', () => {
            body.classList.toggle('dark');
            if (body.classList.contains('dark')) {
                themeToggle.textContent = '☀️';
                localStorage.setItem('theme', 'dark');
            } else {
                themeToggle.textContent = '🌙';
                localStorage.setItem('theme', 'light');
            }
        });
    }

    // 2. Mobile Navigation Toggle
    const navToggle = document.getElementById('navToggle');
    const navLinks = document.querySelector('nav ul');

    if (navToggle && navLinks) {
        navToggle.addEventListener('click', () => {
            navToggle.classList.toggle('open');
            navLinks.classList.toggle('open');
        });
    }

    // 3. Live Clock (Homepage Hero)
    const clockElement = document.getElementById('clock');
    if (clockElement) {
        function updateClock() {
            const now = new Date();
            const options = { weekday: 'long', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit' };
            clockElement.textContent = now.toLocaleDateString('en-US', options);
        }
        updateClock(); 
        setInterval(updateClock, 1000); 
    }

    // 4. Live Weather (Homepage Hero with caching & fast timeout)
    const weatherElement = document.getElementById('weather');
    if (weatherElement) {
        async function fetchWeather() {
            const cachedWeather = localStorage.getItem('weather_data');
            const cachedTime = localStorage.getItem('weather_timestamp');
            const cacheExpiry = 30 * 60 * 1000; // 30 minutes

            if (cachedWeather && cachedTime && (Date.now() - parseInt(cachedTime, 10) < cacheExpiry)) {
                weatherElement.innerHTML = cachedWeather;
                return;
            }

            const controller = new AbortController();
            const timeoutId = setTimeout(() => controller.abort(), 2500);

            try {
                const response = await fetch('https://api.open-meteo.com/v1/forecast?latitude=27.7103&longitude=85.3222&current_weather=true', {
                    signal: controller.signal
                });
                clearTimeout(timeoutId);
                if (!response.ok) throw new Error("Network error");
                const data = await response.json();
                const text = `Kathmandu, Nepal | ${Math.round(data.current_weather.temperature)}°C`;
                weatherElement.innerHTML = text;
                localStorage.setItem('weather_data', text);
                localStorage.setItem('weather_timestamp', Date.now().toString());
            } catch (error) {
                clearTimeout(timeoutId);
                if (!weatherElement.innerHTML || weatherElement.innerHTML.includes('Loading')) {
                    weatherElement.innerHTML = `Kathmandu, Nepal`;
                }
            }
        }
        fetchWeather();
    }

    // 5. Floating Back to Top Button (Passive listener)
    const backToTopBtn = document.getElementById('backToTop');
    if (backToTopBtn) {
        window.addEventListener('scroll', () => {
            if (window.scrollY > 300) {
                backToTopBtn.classList.add('show');
            } else {
                backToTopBtn.classList.remove('show');
            }
        }, { passive: true });

        backToTopBtn.addEventListener('click', () => {
            window.scrollTo({ top: 0, behavior: 'smooth' });
        });
    }

    // 6. Smooth Image Fade-In Animation
    document.querySelectorAll('img[loading="lazy"]').forEach(img => {
        if (img.complete) {
            img.classList.add('loaded');
        } else {
            img.addEventListener('load', () => img.classList.add('loaded'), { once: true });
        }
    });

    // 6. Interactive Project Filtering (Projects Page)
    const filterButtons = document.querySelectorAll('.filter-btn');
    const projectCards = document.querySelectorAll('.project-card[data-category]');

    if (filterButtons.length > 0 && projectCards.length > 0) {
        filterButtons.forEach(btn => {
            btn.addEventListener('click', () => {
                filterButtons.forEach(b => b.classList.remove('active'));
                btn.classList.add('active');

                const filterValue = btn.getAttribute('data-filter');

                projectCards.forEach(card => {
                    const category = card.getAttribute('data-category');
                    if (filterValue === 'all' || category.includes(filterValue)) {
                        card.style.display = 'block';
                    } else {
                        card.style.display = 'none';
                    }
                });
            });
        });
    }

    // 7. Contact Form AJAX Submission & Validation
    const contactForm = document.getElementById('contactForm');
    const formMessage = document.getElementById('formMessage');
    const charCount = document.getElementById('charCount');
    const formStatus = document.getElementById('formStatus');
    const submitBtn = document.getElementById('submitBtn');

    if (formMessage && charCount) {
        formMessage.addEventListener('input', () => {
            charCount.textContent = formMessage.value.length;
        });
    }

    if (contactForm) {
        contactForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            
            if (submitBtn) {
                submitBtn.disabled = true;
                submitBtn.innerHTML = `<i class="fas fa-spinner fa-spin"></i> Sending...`;
            }
            if (formStatus) {
                formStatus.className = 'form-status-alert';
                formStatus.style.display = 'none';
            }

            const formData = new FormData(contactForm);

            try {
                const response = await fetch(contactForm.action, {
                    method: 'POST',
                    body: formData,
                    headers: { 'Accept': 'application/json' }
                });

                if (response.ok) {
                    contactForm.reset();
                    if (charCount) charCount.textContent = '0';
                    if (formStatus) {
                        formStatus.className = 'form-status-alert success';
                        formStatus.innerHTML = `<i class="fas fa-check-circle"></i> Thank you! Your message has been sent successfully. I will get back to you soon!`;
                        formStatus.style.display = 'block';
                    }
                } else {
                    const data = await response.json();
                    throw new Error(data.error || 'Submission failed');
                }
            } catch (error) {
                if (formStatus) {
                    formStatus.className = 'form-status-alert error';
                    formStatus.innerHTML = `<i class="fas fa-exclamation-triangle"></i> Oops! Something went wrong sending your message. Please email me directly at kundansah322@gmail.com.`;
                    formStatus.style.display = 'block';
                }
            } finally {
                if (submitBtn) {
                    submitBtn.disabled = false;
                    submitBtn.innerHTML = `<i class="fas fa-paper-plane"></i> <span class="btn-text">Send Message</span>`;
                }
            }
        });
    }

    // 8. FAQ Accordion Toggle
    const faqItems = document.querySelectorAll('.faq-item');
    if (faqItems.length > 0) {
        faqItems.forEach(item => {
            const question = item.querySelector('.faq-question');
            if (question) {
                question.addEventListener('click', () => {
                    const isActive = item.classList.contains('active');
                    
                    // Close all FAQs
                    faqItems.forEach(i => i.classList.remove('active'));
                    
                    // Toggle current FAQ
                    if (!isActive) {
                        item.classList.add('active');
                    }
                });
            }
        });
    }

    // 9. Certificate Lightbox Modal
    const certModal = document.getElementById('certModal');
    const certModalImg = document.getElementById('certModalImg');
    const certModalTitle = document.getElementById('certModalTitle');
    const certModalOrg = document.getElementById('certModalOrg');
    const certModalOpenLink = document.getElementById('certModalOpenLink');
    const certModalClose = document.getElementById('certModalClose');
    const certModalCloseBtn = document.getElementById('certModalCloseBtn');

    window.openCertModal = function(imgSrc, title, org) {
        if (!certModal) return;
        if (certModalImg) certModalImg.src = imgSrc;
        if (certModalTitle) certModalTitle.textContent = title || 'Certificate View';
        if (certModalOrg) certModalOrg.textContent = org || '';
        if (certModalOpenLink) certModalOpenLink.href = imgSrc;
        certModal.classList.add('active');
        certModal.setAttribute('aria-hidden', 'false');
        document.body.style.overflow = 'hidden';
    };

    window.closeCertModal = function() {
        if (!certModal) return;
        certModal.classList.remove('active');
        certModal.setAttribute('aria-hidden', 'true');
        document.body.style.overflow = '';
    };

    if (certModal) {
        document.querySelectorAll('.cert-lightbox-btn, .cert-lightbox-trigger').forEach(el => {
            el.addEventListener('click', (e) => {
                e.preventDefault();
                const imgSrc = el.getAttribute('href');
                const title = el.getAttribute('data-title');
                const org = el.getAttribute('data-org');
                window.openCertModal(imgSrc, title, org);
            });
        });

        if (certModalClose) {
            certModalClose.addEventListener('click', window.closeCertModal);
        }
        if (certModalCloseBtn) {
            certModalCloseBtn.addEventListener('click', window.closeCertModal);
        }

        certModal.addEventListener('click', (e) => {
            if (e.target === certModal) {
                window.closeCertModal();
            }
        });

        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && certModal.classList.contains('active')) {
                window.closeCertModal();
            }
        });
    }
});

// Helper: Copy Email Address to Clipboard
function copyEmailAddress() {
    const email = "kundansah322@gmail.com";
    navigator.clipboard.writeText(email).then(() => {
        const btn = document.getElementById('copyEmailBtn');
        if (btn) {
            btn.innerHTML = `<i class="fas fa-check"></i>`;
            btn.style.background = "#10b981";
            btn.style.color = "#ffffff";
            btn.style.borderColor = "#10b981";
            setTimeout(() => {
                btn.innerHTML = `<i class="far fa-copy"></i>`;
                btn.style.background = "var(--bg-pill)";
                btn.style.color = "var(--primary)";
                btn.style.borderColor = "rgba(37, 99, 235, 0.2)";
            }, 2000);
        }
    }).catch(err => {
        console.error("Failed to copy email: ", err);
    });
}
