// Data Analyst Portfolio - Overview Home Page Specific Logic

document.addEventListener('DOMContentLoaded', () => {
    // A. Trigger skills progress bar animations
    animateHomeSkillsBars();

    // B. CTA Links redirects via hash routing
    setupHomeCTALinks();
});

const animateHomeSkillsBars = () => {
    const bars = {
        'bar-sql': 90,
        'bar-python': 85,
        'bar-bi': 80,
        'bar-stats': 75
    };

    // Delay slightly to allow the layout transition to end
    setTimeout(() => {
        Object.entries(bars).forEach(([id, percentage]) => {
            const barElement = document.getElementById(id);
            if (barElement) {
                barElement.style.width = `${percentage}%`;
            }
        });
    }, 150);
};

const setupHomeCTALinks = () => {
    const btnExploreRetail = document.getElementById('btn-explore-retail');
    const btnLaunchSandbox = document.getElementById('btn-launch-sandbox');
    const cardLinkRetail = document.getElementById('card-link-retail');
    const cardLinkProduct = document.getElementById('card-link-product');
    const cardLinkFinance = document.getElementById('card-link-finance');

    if (btnExploreRetail) btnExploreRetail.addEventListener('click', () => window.location.hash = 'retail');
    if (btnLaunchSandbox) btnLaunchSandbox.addEventListener('click', () => window.location.hash = 'sandbox');
    if (cardLinkRetail) cardLinkRetail.addEventListener('click', () => window.location.hash = 'retail');
    if (cardLinkProduct) cardLinkProduct.addEventListener('click', () => window.location.hash = 'product');
    if (cardLinkFinance) cardLinkFinance.addEventListener('click', () => window.location.hash = 'finance');
};
