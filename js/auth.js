// =========================================
// Autenticación Local, SHA-256, CAPTCHA y Perfil - League of Games
// =========================================

(function () {
  const USERS_KEY = 'log_users';
  const SESSION_KEY = 'log_current_user';
  const ROOMS_KEY = 'log_mc_rooms';

  const escapeHTML =
    (window.LoGUtils && window.LoGUtils.escapeHTML) ||
    function (str) {
      return String(str)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
    };

  async function hashPassword(password) {
    if (!window.crypto || !window.crypto.subtle) {
      throw new Error('Web Crypto API no disponible en este contexto.');
    }
    const data = new TextEncoder().encode(password);
    const hashBuffer = await window.crypto.subtle.digest('SHA-256', data);
    return Array.from(new Uint8Array(hashBuffer))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
  }

  function getUsers() {
    try {
      const parsed = JSON.parse(localStorage.getItem(USERS_KEY));
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }

  function saveUsers(users) {
    localStorage.setItem(USERS_KEY, JSON.stringify(users));
  }

  function getCurrentUser() {
    try {
      return JSON.parse(localStorage.getItem(SESSION_KEY));
    } catch {
      return null;
    }
  }

  function setCurrentUser(user) {
    const publicSession = {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      createdAt: user.createdAt
    };
    localStorage.setItem(SESSION_KEY, JSON.stringify(publicSession));
  }

  async function ensureSeedAdmin() {
    const users = getUsers();
    const adminEmail = 'admin@leagueofgames.com';
    if (users.some((u) => u.email.toLowerCase() === adminEmail)) {
      return;
    }
    const adminHash = await hashPassword('Admin123*');
    users.push({
      id: 'usr-admin-1',
      name: 'Administrador LoG',
      email: adminEmail,
      passwordHash: adminHash,
      role: 'admin',
      createdAt: new Date().toISOString()
    });
    saveUsers(users);
  }

  function notify(htmlMessage, classes) {
    if (typeof M !== 'undefined') {
      M.toast({ html: htmlMessage, classes: classes || 'rounded' });
    }
  }

  document.addEventListener('DOMContentLoaded', async function () {
    const authSection = document.getElementById('auth-section');
    const profileSection = document.getElementById('profile-section');
    if (!authSection || !profileSection) return;

    const formLogin = document.getElementById('form-login');
    const formRegister = document.getElementById('form-register');
    const captchaQuestionEl = document.getElementById('captcha-question');
    const captchaInputEl = document.getElementById('reg-captcha');
    const btnRefreshCaptcha = document.getElementById('btn-refresh-captcha');
    const btnLogout = document.getElementById('btn-logout');
    const btnDemoAdmin = document.getElementById('btn-demo-admin');
    const btnGoAdmin = document.getElementById('btn-go-admin');

    let captchaAnswer = 0;

    function generateCaptcha() {
      const a = Math.floor(Math.random() * 9) + 2;
      const b = Math.floor(Math.random() * 9) + 1;
      const useSubtraction = Math.random() > 0.5 && a > b;
      if (useSubtraction) {
        captchaAnswer = a - b;
        captchaQuestionEl.textContent = `¿Cuánto es ${a} - ${b}?`;
      } else {
        captchaAnswer = a + b;
        captchaQuestionEl.textContent = `¿Cuánto es ${a} + ${b}?`;
      }
      if (captchaInputEl) captchaInputEl.value = '';
    }

    function renderProfileRooms(user) {
      const container = document.getElementById('profile-rooms-list');
      if (!container) return;

      let rooms = [];
      try {
        const parsed = JSON.parse(localStorage.getItem(ROOMS_KEY));
        if (Array.isArray(parsed)) rooms = parsed;
      } catch {
        rooms = [];
      }

      const myRooms = rooms.filter(
        (r) => r.owner === user.email || r.owner === user.name
      );

      if (!myRooms.length) {
        container.innerHTML = `
          <p class="text-muted" style="margin: 8px 0 0;">
            Aún no has creado salas ficticias. Ve a <a href="minecraft.html">Minecraft</a> y crea tu primera sala.
          </p>`;
        return;
      }

      container.innerHTML = myRooms
        .map(
          (room) => `
          <div class="profile-room-item">
            <div>
              <strong>${escapeHTML(room.name)}</strong>
              <div class="text-muted" style="font-size: 0.88rem;">
                ${escapeHTML(room.mode)} &bull; v${escapeHTML(room.version)} &bull; IP: <code>${escapeHTML(room.ip)}</code>
              </div>
            </div>
            <span class="mc-badge mc-badge-mode">${Number(room.occupied) || 0}/${Number(room.maxSlots) || 0}</span>
          </div>`
        )
        .join('');
    }

    function renderView() {
      const user = getCurrentUser();
      if (user) {
        authSection.classList.add('hide');
        profileSection.classList.remove('hide');

        document.getElementById('profile-name').textContent = user.name || 'Jugador';
        document.getElementById('profile-email').textContent = user.email || '';

        const roleBadge = document.getElementById('profile-role-badge');
        const isAdmin = user.role === 'admin';
        roleBadge.textContent = isAdmin ? 'Administrador' : 'Jugador';
        roleBadge.className = `role-badge ${isAdmin ? 'role-badge-admin' : 'role-badge-player'}`;
        if (btnGoAdmin) {
          btnGoAdmin.classList.toggle('hide', !isAdmin);
        }

        const createdDate = user.createdAt
          ? new Date(user.createdAt).toLocaleDateString('es-CO', {
              year: 'numeric',
              month: 'short',
              day: 'numeric'
            })
          : 'Hoy';
        document.getElementById('profile-created-at').textContent = createdDate;

        renderProfileRooms(user);
      } else {
        profileSection.classList.add('hide');
        authSection.classList.remove('hide');
        generateCaptcha();
      }

      if (window.LoGUtils && typeof window.LoGUtils.refreshNavSession === 'function') {
        window.LoGUtils.refreshNavSession();
      }
    }

    try {
      await ensureSeedAdmin();
    } catch {
      notify('Ejecuta el sitio en localhost o HTTPS para usar cifrado SHA-256.', 'orange darken-3 rounded');
    }

    btnRefreshCaptcha.addEventListener('click', generateCaptcha);

    formLogin.addEventListener('submit', async function (e) {
      e.preventDefault();
      const email = document.getElementById('login-email').value.trim().toLowerCase();
      const password = document.getElementById('login-password').value;

      if (!email || !password) {
        notify('Ingresa tu correo y contraseña.', 'red rounded');
        return;
      }

      try {
        await ensureSeedAdmin();
        const hash = await hashPassword(password);
        const users = getUsers();
        const found = users.find(
          (u) => u.email.toLowerCase() === email && u.passwordHash === hash
        );

        if (!found) {
          notify('Correo o contraseña incorrectos.', 'red rounded');
          return;
        }

        setCurrentUser(found);
        formLogin.reset();
        renderView();
        notify(`¡Bienvenido, ${escapeHTML(found.name)}!`, 'green rounded');
      } catch {
        notify('No se pudo verificar la contraseña en este navegador.', 'red rounded');
      }
    });

    formRegister.addEventListener('submit', async function (e) {
      e.preventDefault();
      const name = document.getElementById('reg-name').value.trim();
      const email = document.getElementById('reg-email').value.trim().toLowerCase();
      const password = document.getElementById('reg-password').value;
      const confirm = document.getElementById('reg-password-confirm').value;
      const captchaVal = parseInt(captchaInputEl.value, 10);

      if (name.length < 2) {
        notify('El nombre de jugador debe tener al menos 2 caracteres.', 'red rounded');
        return;
      }

      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        notify('Ingresa un correo electrónico válido.', 'red rounded');
        return;
      }

      if (password.length < 6) {
        notify('La contraseña debe tener al menos 6 caracteres.', 'red rounded');
        return;
      }

      if (password !== confirm) {
        notify('Las contraseñas no coinciden.', 'red rounded');
        return;
      }

      if (isNaN(captchaVal) || captchaVal !== captchaAnswer) {
        notify('Respuesta de verificación incorrecta. Intenta de nuevo.', 'red rounded');
        generateCaptcha();
        return;
      }

      try {
        await ensureSeedAdmin();
        const users = getUsers();
        if (users.some((u) => u.email.toLowerCase() === email)) {
          notify('Este correo ya está registrado.', 'orange darken-3 rounded');
          return;
        }

        const passwordHash = await hashPassword(password);
        const newUser = {
          id: 'usr-' + Date.now(),
          name,
          email,
          passwordHash,
          role: 'player',
          createdAt: new Date().toISOString()
        };

        users.push(newUser);
        saveUsers(users);
        setCurrentUser(newUser);
        formRegister.reset();
        renderView();
        notify(`¡Cuenta creada! Bienvenido, ${escapeHTML(newUser.name)}.`, 'green rounded');
      } catch {
        notify('Error al cifrar la contraseña. Usa localhost o HTTPS.', 'red rounded');
      }
    });

    if (btnDemoAdmin) {
      btnDemoAdmin.addEventListener('click', async function () {
        try {
          await ensureSeedAdmin();
        } catch {
          // Si Web Crypto no está disponible, usar sesión demo local sin bloquear la sustentación
        }
        const users = getUsers();
        let adminUser = users.find((u) => u.email.toLowerCase() === 'admin@leagueofgames.com');
        if (!adminUser) {
          adminUser = {
            id: 'usr-admin-1',
            name: 'Administrador LoG',
            email: 'admin@leagueofgames.com',
            role: 'admin',
            createdAt: new Date().toISOString()
          };
          users.push(adminUser);
          saveUsers(users);
        }
        setCurrentUser(adminUser);
        renderView();
        notify('Acceso Demo Admin activado. Redirigiendo al panel...', 'green rounded');
        setTimeout(function () {
          window.location.href = 'admin.html';
        }, 450);
      });
    }

    btnLogout.addEventListener('click', function () {
      localStorage.removeItem(SESSION_KEY);
      renderView();
      notify('Has cerrado sesión correctamente.', 'rounded');
    });

    renderView();
  });
})();
