// script.js
document.addEventListener('DOMContentLoaded', function() {
    // Theme Toggle
    const themeToggle = document.getElementById('theme-toggle');
    const body = document.body;
    const themeIcon = themeToggle.querySelector('i');
    
    // Check for saved theme preference or default to dark
    const savedTheme = localStorage.getItem('theme') || 'dark-theme';
    body.className = savedTheme;
    updateThemeIcon(savedTheme);
    
    themeToggle.addEventListener('click', function(e) {
        const reveal = document.getElementById('theme-reveal');
        const rect = themeToggle.getBoundingClientRect();
        const clickX = rect.left + rect.width / 2 + window.scrollX;
        const clickY = rect.top + rect.height / 2 + window.scrollY;

        // Calculate max radius to cover viewport
        const maxX = Math.max(clickX, window.innerWidth - clickX);
        const maxY = Math.max(clickY, window.innerHeight - clickY);
        const maxRadius = Math.hypot(maxX, maxY);

        // Prepare reveal overlay variables
        reveal.style.setProperty('--reveal-x', clickX + 'px');
        reveal.style.setProperty('--reveal-y', clickY + 'px');
        reveal.style.setProperty('--reveal-size', '0px');

        // Set overlay color to the incoming theme background
        const willBeDark = !body.classList.contains('dark-theme');
        const tempTheme = willBeDark ? 'dark-theme' : 'light-theme';
        // Temporarily set class on reveal to inherit vars
        reveal.className = 'theme-reveal ' + tempTheme;

        // Activate overlay
        void reveal.offsetWidth; // force reflow
        reveal.classList.add('active');

        // Animate circle growth
        requestAnimationFrame(() => {
            reveal.style.setProperty('--reveal-size', maxRadius + 'px');
        });

        // Add global smooth transition
        body.classList.add('theme-transition');

        // Switch the actual theme mid-animation
        setTimeout(() => {
            if (willBeDark) {
                body.classList.replace('light-theme', 'dark-theme');
                localStorage.setItem('theme', 'dark-theme');
            } else {
                body.classList.replace('dark-theme', 'light-theme');
                localStorage.setItem('theme', 'light-theme');
            }
            updateThemeIcon(body.className);
        }, 150);

        // Cleanup after animation + page subtle fade-in
        setTimeout(() => {
            reveal.className = 'theme-reveal';
            reveal.style.setProperty('--reveal-size', '0px');
            body.classList.remove('theme-transition');
            // brief fade-in on body to smooth out any flashes
            body.style.opacity = '0.96';
            setTimeout(() => { body.style.opacity = '1'; }, 80);
        }, 800);
    });
    
    function updateThemeIcon(theme) {
        if (theme === 'dark-theme') {
            themeIcon.className = 'fas fa-moon';
        } else {
            themeIcon.className = 'fas fa-sun';
        }
    }
    
    // (Rocket feature removed)
    
    // Current Date and Time
    function updateDateTime() {
        const now = new Date();
        const timeElement = document.getElementById('current-time');
        const dateElement = document.getElementById('current-date');
        
        // Format time
        let hours = now.getHours();
        let minutes = now.getMinutes();
        minutes = minutes < 10 ? '0' + minutes : minutes;
        timeElement.textContent = `${hours}:${minutes}`;
        
        // Format date
        const options = { day: '2-digit', month: '2-digit', year: 'numeric' };
        dateElement.textContent = now.toLocaleDateString('id-ID', options);
    }
    
    updateDateTime();
    setInterval(updateDateTime, 60000); // Update every minute
    
    // Smooth scrolling for navigation links
    function smoothScrollTo(targetY, duration) {
        const startY = window.pageYOffset;
        const distance = targetY - startY;
        const startTime = performance.now();
        const total = Math.max(250, Math.min(duration || 700, 1500));
        function easeInOutCubic(t) {
            return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
        }
        function step(now) {
            const elapsed = now - startTime;
            const progress = Math.min(1, elapsed / total);
            const eased = easeInOutCubic(progress);
            window.scrollTo(0, startY + distance * eased);
            if (progress < 1) requestAnimationFrame(step);
        }
        requestAnimationFrame(step);
    }

    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function(e) {
            e.preventDefault();
            
            const targetId = this.getAttribute('href');
            if (targetId === '#') return;
            
            const targetElement = document.querySelector(targetId);
            if (targetElement) {
                // Smooth scroll with manual offset to account for fixed header
                const headerOffset = 85;
                const elementPosition = targetElement.getBoundingClientRect().top + window.pageYOffset;
                const offsetPosition = elementPosition - headerOffset;
                smoothScrollTo(offsetPosition, 750);
            }
        });
    });

    // Explore More -> scroll to #about
    const exploreBtn = document.getElementById('explore-btn');
    if (exploreBtn) {
        exploreBtn.addEventListener('click', function() {
            const about = document.getElementById('about');
            if (!about) return;
            const headerOffset = 85;
            const elementPosition = about.getBoundingClientRect().top + window.pageYOffset;
            const offsetPosition = elementPosition - headerOffset;
            smoothScrollTo(offsetPosition, 750);
        });
    }
    
    // Search functionality
    const searchInput = document.querySelector('.search-box input');
    searchInput.addEventListener('keyup', function(e) {
        if (e.key === 'Enter') {
            const searchTerm = this.value.toLowerCase();
            const sections = document.querySelectorAll('section');
            let found = false;
            
            sections.forEach(section => {
                const sectionText = section.textContent.toLowerCase();
                if (sectionText.includes(searchTerm) && !found) {
                    window.scrollTo({
                        top: section.offsetTop - 80,
                        behavior: 'smooth'
                    });
                    found = true;
                    
                    // Highlight the section
                    section.style.backgroundColor = 'rgba(108, 99, 255, 0.1)';
                    setTimeout(() => {
                        section.style.backgroundColor = '';
                    }, 2000);
                }
            });
            
            if (!found) {
                alert('Tidak ditemukan hasil untuk: ' + searchTerm);
            }
            
            this.value = '';
        }
    });
    
    // Skill animation on scroll
    const skillCards = document.querySelectorAll('.skill-card');
    
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const levelProgress = entry.target.querySelector('.level-progress');
                const width = levelProgress.style.width;
                levelProgress.style.width = '0';
                
                setTimeout(() => {
                    levelProgress.style.width = width;
                }, 300);
                
                observer.unobserve(entry.target);
            }
        });
    }, { threshold: 0.5 });
    
    skillCards.forEach(card => {
        observer.observe(card);
    });
    
    // Hamburger menu for mobile
    const hamburger = document.querySelector('.hamburger');
    const nav = document.querySelector('.nav');
    
    hamburger.addEventListener('click', function() {
        this.classList.toggle('active');
        nav.classList.toggle('active');
    });
});