// Data Analyst Portfolio - Common Global Logic (Theme Sync, SPA Routing, STAR Toggles, Core Helpers)

document.addEventListener('DOMContentLoaded', () => {
    // 1. Theme state initialization
    initThemeSwitchCommon();

    // 2. STAR Brief collapsibles
    initStarBriefsCommon();

    // 3. Client-side SPA Router
    initSPARouter();

    // 4. Contact Form Interactions
    initContactFormCommon();
});

// Theme switcher controller synced via LocalStorage
const initThemeSwitchCommon = () => {
    const themeBtn = document.getElementById('theme-toggle-btn');
    const label = document.querySelector('.theme-toggle-label');
    
    // Check saved theme or default to dark
    const savedTheme = localStorage.getItem('analyst-portfolio-theme') || 'dark';
    document.documentElement.setAttribute('data-theme', savedTheme);
    
    if (themeBtn) {
        themeBtn.checked = savedTheme === 'dark';
    }
    if (label) {
        label.textContent = savedTheme === 'dark' ? 'Dark Theme' : 'Light Theme';
    }

    if (themeBtn) {
        themeBtn.addEventListener('change', (e) => {
            const nextTheme = e.target.checked ? 'dark' : 'light';
            document.documentElement.setAttribute('data-theme', nextTheme);
            localStorage.setItem('analyst-portfolio-theme', nextTheme);
            
            if (label) {
                label.textContent = nextTheme === 'dark' ? 'Dark Theme' : 'Light Theme';
            }

            // Custom event to trigger chart redraws if defined in page-specific scripts
            window.dispatchEvent(new Event('themeChanged'));
        });
    }
};

// Collapsible STAR Brief Event Controller
const initStarBriefsCommon = () => {
    const briefs = ['retail', 'product', 'finance'];
    briefs.forEach(id => {
        const card = document.getElementById(`${id}-star-brief`);
        if (card) {
            const header = card.querySelector('.star-brief-header');
            if (header) {
                header.addEventListener('click', () => {
                    card.classList.toggle('collapsed');
                });
            }
        }
    });
};

// Common Chart.js global theme text and grid colors adapters
const getChartTextColorsCommon = () => {
    const currentTheme = localStorage.getItem('analyst-portfolio-theme') || 'dark';
    return currentTheme === 'dark' ? 'rgba(255, 255, 255, 0.7)' : 'rgba(30, 41, 59, 0.7)';
};

const getChartGridColorsCommon = () => {
    const currentTheme = localStorage.getItem('analyst-portfolio-theme') || 'dark';
    return currentTheme === 'dark' ? 'rgba(255, 255, 255, 0.08)' : 'rgba(30, 41, 59, 0.06)';
};

// Hash Router & SPA Switcher
const initSPARouter = () => {
    const routeMap = {
        'home': { tabId: 'view-home', navId: 'nav-home', title: 'Analyst Hub | Enterprise Data Intelligence Consulting', desc: 'Premium data intelligence agency providing customer RFM segmentation, SaaS cohorts, investment frontiers, and custom exploratory sandboxes.' },
        'services': { tabId: 'view-services', navId: 'nav-services', title: 'Our Services | Analyst Hub Consulting Group', desc: 'Enterprise data solutions: RFM segmentations, SaaS economics simulations, risk frontiers, and custom exploratory sandboxes.' },
        'retail': { tabId: 'view-retail', navId: 'nav-retail', title: 'Retail Customer RFM Segmentation | Analyst Hub Case Study', desc: 'E-commerce buyer behavior analysis utilizing RFM scoring matrices and visual customer value clustering.' },
        'product': { tabId: 'view-product', navId: 'nav-product', title: 'SaaS Product Retention & Economics | Analyst Hub Case Study', desc: 'Product retention analysis using cohort matrices and dynamic Customer Lifetime Value simulators.' },
        'finance': { tabId: 'view-finance', navId: 'nav-finance', title: 'Financial Market Allocations & Sharpe Simulator | Analyst Hub Case Study', desc: 'Asset risk diversification metrics utilizing standard deviation volatility calculators and dynamic Sharpe Frontiers.' },
        'sandbox': { tabId: 'view-sandbox', navId: 'nav-sandbox', title: 'CSV Exploratory Data Sandbox | Analyst Tool', desc: 'Ingest external CSV tables, run instant statistical evaluations, and draw visual bivariate plots.' },
        'contact': { tabId: 'view-contact', navId: 'nav-contact', title: 'Inquire & Consult | Analyst Hub BI Consulting', desc: 'Partner with Analyst Hub Consulting Group. Submit your requirements for a preliminary data brief.' }
    };

    const handleRouting = () => {
        let hash = window.location.hash.replace('#', '');
        
        // Default to home if route doesn't exist
        if (!routeMap[hash]) {
            hash = 'home';
        }

        const route = routeMap[hash];

        // 1. Toggle Active Viewports
        document.querySelectorAll('.viewport-tab').forEach(tab => {
            tab.classList.remove('active');
        });
        const activeTab = document.getElementById(route.tabId);
        if (activeTab) {
            activeTab.classList.add('active');
        }

        // 2. Toggle Sidebar Active Nav States
        document.querySelectorAll('.sidebar .nav-item').forEach(item => {
            item.classList.remove('active');
        });
        const activeNavItem = document.getElementById(route.navId);
        if (activeNavItem) {
            activeNavItem.classList.add('active');
            moveNavGlider(activeNavItem);
        }

        // 3. Update Title & SEO Description
        document.title = route.title;
        const metaDesc = document.querySelector('meta[name="description"]');
        if (metaDesc) {
            metaDesc.setAttribute('content', route.desc);
        }

        // 4. Fire themeChanged to trigger canvas redraws in the new active tab viewport
        window.dispatchEvent(new Event('themeChanged'));
    };

    // Watch hash change
    window.addEventListener('hashchange', handleRouting);
    
    // Initial load routing
    handleRouting();

    // Gliding navigation background highlight
    function moveNavGlider(activeItem) {
        const glider = document.getElementById('sidebar-nav-glider');
        if (glider && activeItem) {
            const rect = activeItem.getBoundingClientRect();
            const parentRect = activeItem.parentNode.getBoundingClientRect();
            
            // Set position relative to the navbar container
            glider.style.top = `${rect.top - parentRect.top}px`;
            glider.style.height = `${rect.height}px`;
            glider.style.opacity = '1';
        }
    }

    // Trigger glider recalculation on window resize
    window.addEventListener('resize', () => {
        const activeNavItem = document.querySelector('.sidebar .nav-item.active');
        if (activeNavItem) moveNavGlider(activeNavItem);
    });

    // Overview Home Button triggers
    const btnExploreServices = document.getElementById('btn-explore-services');
    if (btnExploreServices) {
        btnExploreServices.addEventListener('click', () => {
            window.location.hash = 'services';
        });
    }
};

// Contact form interactivity
const initContactFormCommon = () => {
    const budgetSlider = document.getElementById('contact-budget-slider');
    const budgetVal = document.getElementById('contact-budget-val');
    
    if (budgetSlider && budgetVal) {
        budgetSlider.addEventListener('input', (e) => {
            const val = parseInt(e.target.value);
            if (val >= 50000) {
                budgetVal.textContent = '$50,000+';
            } else {
                budgetVal.textContent = `$${val.toLocaleString()}`;
            }
        });
    }

    const form = document.getElementById('consultation-form-id');
    const successOverlay = document.getElementById('form-success-overlay');
    const closeBtn = document.getElementById('btn-close-success');

    if (form && successOverlay) {
        form.addEventListener('submit', (e) => {
            e.preventDefault();
            // Show custom glassmorphic success overlay
            successOverlay.style.display = 'flex';
        });
    }

    if (closeBtn && successOverlay) {
        closeBtn.addEventListener('click', () => {
            successOverlay.style.display = 'none';
            if (form) form.reset();
            if (budgetVal) budgetVal.textContent = '$15,000';
            window.location.hash = 'home';
        });
    }
};
