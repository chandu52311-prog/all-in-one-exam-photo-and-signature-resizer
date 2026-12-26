let deferredInstallPrompt;
const currentView = 'zone:' + document.querySelector('section[id$="-zone"]')?.id;
window.goHomeDashboard = () => location.assign('/');
window.switchZone = id => location.assign('/' + id.replace('-zone','') + '.html');
window.navBack = function () {
  const pyqModal = document.getElementById('pyqReaderModal');
  if (pyqModal && !pyqModal.classList.contains('hidden') && typeof window.closePyqReader === 'function') {
    window.closePyqReader();
    return;
  }

  if (currentView === 'zone:iq-zone') {
    const arenaEl = document.getElementById('iq-arena-screen');
    const scoreEl = document.getElementById('iq-scorecard-screen');
    const inSubScreen =
      (arenaEl && !arenaEl.classList.contains('hidden')) ||
      (scoreEl && !scoreEl.classList.contains('hidden'));

    if (inSubScreen && typeof window.returnToIQHub === 'function') {
      window.returnToIQHub();
      return;
    }
  }

  if (currentView === 'zone:mock-zone') {
    const gateEl = document.getElementById('mock-gatekeeper-screen');
    const liveEl = document.getElementById('mock-live-screen');
    const resEl = document.getElementById('mock-result-screen');
    const inSubScreen =
      (gateEl && !gateEl.classList.contains('hidden')) ||
      (liveEl && !liveEl.classList.contains('hidden')) ||
      (resEl && !resEl.classList.contains('hidden'));

    if (inSubScreen && typeof window.returnToMockHub === 'function') {
      window.returnToMockHub();
      return;
    }
  }

  goHomeDashboard();
};
// Progressive Web App (PWA) Lifecycle Management
window.addEventListener('beforeinstallprompt', (e) => {
  e.preventDefault();
  deferredInstallPrompt = e;
  const installBtn = document.getElementById('pwa-install-btn');
  if (installBtn) {
    installBtn.classList.remove('hidden');
    installBtn.classList.add('flex');
  }
});

function setupPWAInstaller() {
  const installBtn = document.getElementById('pwa-install-btn');
  if (!installBtn) return;

  installBtn.addEventListener('click', async () => {
    if (!deferredInstallPrompt) {
      alert('ExamResizer is already installed or your browser supports installing directly via the browser menu (Add to Home screen).');
      return;
    }

    deferredInstallPrompt.prompt();
    const { outcome } = await deferredInstallPrompt.userChoice;
    if (outcome === 'accepted') {
      installBtn.style.display = 'none';
    }
    deferredInstallPrompt = null;
  });

  window.addEventListener('appinstalled', () => {
    if (installBtn) installBtn.style.display = 'none';
    deferredInstallPrompt = null;
  });
}

// Service Worker Registration for Offline Capabilities
function registerServiceWorker() {
  if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('/sw.js').catch(() => {
        // Silent catch for local environments
      });
    });
  }
}


setupPWAInstaller();
registerServiceWorker();
window.lucide?.createIcons();

// Close the mobile menu on Escape or when the user moves outside it.
const siteMenu = document.querySelector('.mast .navmenu');
if (siteMenu) {
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && siteMenu.open) {
      siteMenu.open = false;
      siteMenu.querySelector('summary').focus();
    }
  });
  const dismiss = event => {
    if (!siteMenu.contains(event.target)) siteMenu.open = false;
  };
  document.addEventListener('click', dismiss);
  document.addEventListener('focusin', dismiss);
}
document.querySelectorAll('.mast nav a').forEach(link => {
  if (link.pathname === location.pathname) link.setAttribute('aria-current','page');
});
