// Utilidades compartidas (XSS y sesión activa)
window.LoGUtils = (function () {
  const SESSION_KEY = 'log_current_user';

  function escapeHTML(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function refreshNavSession() {
    let user = null;
    try {
      user = JSON.parse(localStorage.getItem(SESSION_KEY));
    } catch {
      user = null;
    }

    const lang = localStorage.getItem('log_lang') === 'en' ? 'en' : 'es';
    const authLinks = document.querySelectorAll('a[href="auth.html"]');
    authLinks.forEach((link) => {
      const icon = link.querySelector('i');
      const guestLabel = lang === 'en' ? 'Sign In / Profile' : 'Ingresar / Perfil';
      const userPrefix = lang === 'en' ? 'Profile' : 'Perfil';
      const label = user && user.name ? `${userPrefix} (${user.name})` : guestLabel;
      if (icon) {
        link.textContent = '';
        link.appendChild(icon);
        link.appendChild(document.createTextNode(label));
      } else {
        link.textContent = label;
      }
    });
  }

  return { escapeHTML, refreshNavSession };
})();

// Esperar a que el DOM cargue completamente
document.addEventListener('DOMContentLoaded', function () {
  window.LoGUtils.refreshNavSession();
  // 1. Inicializar Sidenav móvil de Materialize
  const elemsSidenav = document.querySelectorAll('.sidenav');
  if (elemsSidenav.length && typeof M !== 'undefined') {
    M.Sidenav.init(elemsSidenav);
  }

  // 2. Inicializar componentes interactivos si existen en la página
  const elemsCollapsible = document.querySelectorAll('.collapsible');
  if (elemsCollapsible.length && typeof M !== 'undefined') {
    M.Collapsible.init(elemsCollapsible);
  }

  const elemsTabs = document.querySelectorAll('.tabs');
  if (elemsTabs.length && typeof M !== 'undefined') {
    M.Tabs.init(elemsTabs);
  }

  const elemsMaterialbox = document.querySelectorAll('.materialboxed');
  if (elemsMaterialbox.length && typeof M !== 'undefined') {
    M.Materialbox.init(elemsMaterialbox);
  }

  // 3. Modo oscuro global persistido en localStorage
  const THEME_KEY = 'log_theme';
  const themeButtons = document.querySelectorAll('.theme-toggle');

  function applyTheme(theme) {
    const isDark = theme === 'dark';
    document.body.classList.toggle('dark-mode', isDark);

    themeButtons.forEach((btn) => {
      btn.setAttribute('aria-pressed', String(isDark));
      btn.setAttribute(
        'aria-label',
        isDark ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro'
      );
      const icon = btn.querySelector('i');
      if (icon) {
        icon.textContent = isDark ? 'light_mode' : 'dark_mode';
      }
    });
  }

  const savedTheme = localStorage.getItem(THEME_KEY) || 'light';
  applyTheme(savedTheme);

  themeButtons.forEach((btn) => {
    btn.addEventListener('click', function () {
      const nextTheme = document.body.classList.contains('dark-mode')
        ? 'light'
        : 'dark';
      localStorage.setItem(THEME_KEY, nextTheme);
      applyTheme(nextTheme);
    });
  });

  // 4. Selector de idioma ES | EN (persistido en localStorage)
  const LANG_KEY = 'log_lang';
  const langButtons = document.querySelectorAll('.lang-toggle');

  function applyLangState(lang) {
    document.documentElement.setAttribute('lang', lang);
    langButtons.forEach((btn) => {
      btn.textContent = lang === 'en' ? 'EN | ES' : 'ES | EN';
      btn.setAttribute(
        'aria-label',
        lang === 'en' ? 'Switch language to Spanish' : 'Cambiar idioma a inglés'
      );
      btn.setAttribute('aria-pressed', String(lang === 'en'));
    });
  }

  const savedLang = localStorage.getItem(LANG_KEY) || 'es';
  applyLangState(savedLang);

  langButtons.forEach((btn) => {
    btn.addEventListener('click', function () {
      const current = localStorage.getItem(LANG_KEY) || 'es';
      const nextLang = current === 'es' ? 'en' : 'es';
      localStorage.setItem(LANG_KEY, nextLang);
      applyLangState(nextLang);
      document.dispatchEvent(new CustomEvent('log:langchange', { detail: { lang: nextLang } }));
    });
  });

  // 5. Mostrar mensaje de bienvenida con Toast en Inicio
  const path = window.location.pathname;
  if (path.endsWith('index.html') || path === '/' || path === '') {
    if (typeof M !== 'undefined') {
      M.toast({
        html: '¡Bienvenido a League of Games!',
        classes: 'rounded',
        displayLength: 3000
      });
    }
  }

  // 6. Validación y sanitización XSS del formulario de contacto
  const formContacto = document.getElementById('formulario-contacto');
  if (formContacto) {
    const feedbackEl = document.getElementById('contact-feedback');

    function showContactFeedback(htmlMsg, isError) {
      if (feedbackEl) {
        feedbackEl.innerHTML = htmlMsg;
        feedbackEl.classList.remove('hide', 'contact-feedback-error', 'contact-feedback-success');
        feedbackEl.classList.add(isError ? 'contact-feedback-error' : 'contact-feedback-success');
      }
      if (typeof M !== 'undefined') {
        M.toast({ html: htmlMsg, classes: (isError ? 'red' : 'green') + ' rounded' });
      }
    }

    formContacto.addEventListener('submit', function (event) {
      event.preventDefault();

      const nombre = document.getElementById('nombre').value.trim();
      const correo = document.getElementById('correo').value.trim();
      const mensaje = document.getElementById('mensaje').value.trim();
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

      if (nombre === '' || correo === '' || mensaje === '') {
        showContactFeedback('Por favor, completa todos los campos.', true);
      } else if (!emailRegex.test(correo)) {
        showContactFeedback('Por favor, ingresa un correo válido.', true);
      } else {
        const safeNombre = window.LoGUtils.escapeHTML(nombre);
        showContactFeedback('¡Mensaje enviado con éxito, ' + safeNombre + '!', false);
        formContacto.reset();
        if (typeof M !== 'undefined' && typeof M.updateTextFields === 'function') {
          M.updateTextFields();
        }
      }
    });
  }
});
