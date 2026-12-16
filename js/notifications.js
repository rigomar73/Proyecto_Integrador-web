// =========================================
// Service Worker y Notificaciones Push Locales - League of Games
// =========================================

window.LoGNotifications = (function () {
  let swRegistration = null;

  function updateBellButtons() {
    const supported = 'Notification' in window;
    const perm = supported ? Notification.permission : 'denied';
    const buttons = document.querySelectorAll('.notif-toggle');

    buttons.forEach((btn) => {
      const icon = btn.querySelector('i');
      if (!supported) {
        btn.disabled = true;
        btn.setAttribute('aria-label', 'Notificaciones no soportadas');
        if (icon) icon.textContent = 'notifications_off';
        return;
      }

      if (perm === 'granted') {
        btn.setAttribute('aria-pressed', 'true');
        btn.setAttribute('aria-label', 'Notificaciones activadas');
        if (icon) icon.textContent = 'notifications_active';
      } else if (perm === 'denied') {
        btn.setAttribute('aria-pressed', 'false');
        btn.setAttribute('aria-label', 'Notificaciones bloqueadas por el navegador');
        if (icon) icon.textContent = 'notifications_off';
      } else {
        btn.setAttribute('aria-pressed', 'false');
        btn.setAttribute('aria-label', 'Activar notificaciones');
        if (icon) icon.textContent = 'notifications';
      }
    });
  }

  async function registerServiceWorker() {
    if (!('serviceWorker' in navigator)) return null;
    try {
      swRegistration = await navigator.serviceWorker.register('sw.js');
      return swRegistration;
    } catch {
      return null;
    }
  }

  async function requestPermission() {
    if (!('Notification' in window)) {
      if (typeof M !== 'undefined') {
        M.toast({ html: 'Tu navegador no soporta notificaciones.', classes: 'orange darken-3 rounded' });
      }
      return 'denied';
    }

    if (Notification.permission === 'granted') {
      if (typeof M !== 'undefined') {
        M.toast({ html: 'Las notificaciones ya están activadas.', classes: 'green rounded' });
      }
      sendNotification('League of Games', 'Alertas de salas de Minecraft activas.');
      return 'granted';
    }

    if (Notification.permission === 'denied') {
      if (typeof M !== 'undefined') {
        M.toast({
          html: 'Notificaciones bloqueadas. Habilítalas en los permisos del navegador.',
          classes: 'orange darken-3 rounded'
        });
      }
      return 'denied';
    }

    try {
      const result = await Notification.requestPermission();
      updateBellButtons();
      if (result === 'granted') {
        if (typeof M !== 'undefined') {
          M.toast({ html: '¡Notificaciones activadas!', classes: 'green rounded' });
        }
        sendNotification('League of Games', 'Recibirás alertas al unirte o crear salas de Minecraft.');
      } else if (typeof M !== 'undefined') {
        M.toast({ html: 'Permiso de notificaciones no concedido.', classes: 'rounded' });
      }
      return result;
    } catch {
      return 'denied';
    }
  }

  async function sendNotification(title, body) {
    if (!('Notification' in window) || Notification.permission !== 'granted') return;

    const options = {
      body: body,
      icon: 'img/logo-LoG-espada.png',
      badge: 'img/logo-LoG-espada.png'
    };

    try {
      if (swRegistration && typeof swRegistration.showNotification === 'function') {
        await swRegistration.showNotification(title, options);
      } else {
        new Notification(title, options);
      }
    } catch {
      // Silenciar si el contexto del navegador impide la notificación directa
    }
  }

  document.addEventListener('DOMContentLoaded', function () {
    registerServiceWorker();
    updateBellButtons();

    document.querySelectorAll('.notif-toggle').forEach((btn) => {
      btn.addEventListener('click', requestPermission);
    });
  });

  return {
    requestPermission,
    sendNotification,
    updateBellButtons
  };
})();
