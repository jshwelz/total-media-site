// Year
document.getElementById('year').textContent = new Date().getFullYear();

// Mobile Nav
const mobileToggle = document.getElementById('mobileToggle');
const navLinks = document.getElementById('navLinks');
mobileToggle?.addEventListener('click', () => {
  navLinks.classList.toggle('open');
});

// Scroll Reveal (IntersectionObserver)
const observer = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (entry.isIntersecting) {
      entry.target.classList.add('visible');
      observer.unobserve(entry.target);
    }
  });
}, { threshold: 0.12 });

document.querySelectorAll('.reveal').forEach((el) => observer.observe(el));

// Lightweight Video Modal (prevents third-party iframe slowdowns on initial load)
const reelModal = document.getElementById('reelModal');
const reelFrame = document.getElementById('reelFrame');
window.TotalMedia = window.TotalMedia || {};

function closeModal() {
  if (!reelModal) return;
  reelModal.classList.remove('open');
  reelModal.setAttribute('aria-hidden', 'true');
  if (reelFrame) {
    reelFrame.src = 'about:blank';
    reelFrame.hidden = false;
  }
  const reelImage = document.getElementById('reelImage');
  if (reelImage) {
    reelImage.hidden = true;
    reelImage.removeAttribute('src');
  }
}

document.getElementById('openReelBtn')?.addEventListener('click', () => {
  const url = window.TotalMedia.showreelUrl;
  if (!url) return;
  window.open(url, '_blank', 'noopener');
});

document.getElementById('closeReelBtn')?.addEventListener('click', closeModal);
reelModal?.addEventListener('click', (e) => {
  if (e.target === reelModal) closeModal();
});
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && reelModal?.classList.contains('open')) closeModal();
});

document.querySelectorAll('.lang-btn').forEach((btn) => {
  btn.addEventListener('click', () => {
    const lang = btn.dataset.lang;
    document.documentElement.lang = lang;
    document.querySelectorAll('.lang-btn').forEach((b) => b.classList.toggle('active', b === btn));
    window.TotalMedia?.applyLanguage?.(lang);
  });
});
