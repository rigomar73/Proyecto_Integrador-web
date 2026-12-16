// =========================================
// Internacionalización Dinámica ES / EN - League of Games
// =========================================

window.LoGi18n = (function () {
  const LANG_KEY = 'log_lang';

  const DICTIONARY = {
    es: {
      nav_home: 'Inicio',
      nav_minecraft: 'Minecraft',
      nav_about: 'Nosotros',
      nav_objectives: 'Objetivos',
      nav_progress: 'Avances',
      nav_wireframes: 'Wireframes',
      nav_contact: 'Contacto',
      nav_auth: 'Ingresar / Perfil',
      sidenav_games_title: 'Juegos',
      sidenav_active_badge: 'Activo',
      sidenav_nav_title: 'Navegación',
      hero_title: 'Encuentra tu partida ideal',
      hero_desc:
        'League of Games es tu plataforma centralizada para encontrar lobbies, servidores y completar equipos en tus videojuegos favoritos. Olvídate de buscar en múltiples redes sociales; aquí ves los cupos, modos y rangos en tiempo real. "Jugar solo no es un problema"',
      hero_btn_mc: 'Salas de Minecraft',
      hero_btn_more: 'Conoce más',
      soon_title_index: 'Juegos — Próximamente',
      soon_desc_index:
        'Mientras disfrutas de nuestras salas interactivas de Minecraft, estos juegos llegarán pronto:',
      soon_badge: 'Próximamente',
      soon_lol_desc: 'Lobbies por rol, cola flexible, Clash y partidas personalizadas por rango.',
      soon_val_desc: 'Escuadras competitivas, Premier y salas rápidas filtradas por rango y servidor.',
      soon_cs_desc: 'Salas 5v5, Wingman y servidores comunitarios de práctica y retake.',
      soon_btn_locked: 'Disponible pronto',
      mc_page_title: 'Servidores y Salas de Minecraft',
      mc_page_subtitle:
        'Busca por nombre o modo, filtra por disponibilidad, copia la IP o únete a una sala.',
      mc_btn_create: 'Crear Sala Ficticia',
      mc_search_label: 'Buscar servidor o modo',
      mc_search_placeholder: 'Ej. Survival, BedWars, ValleCraft...',
      mc_filter_mode_label: 'Modo de juego',
      mc_filter_mode_all: 'Todos los modos',
      mc_filter_status_label: 'Disponibilidad',
      mc_filter_status_available: 'Con cupos disponibles',
      mc_filter_status_all: 'Todas las salas',
      mc_soon_title: 'Otros juegos — Próximamente',
      mc_soon_desc:
        'Actualmente los lobbies interactivos están habilitados para Minecraft. Estos títulos se integrarán en próximas versiones:',
      contact_title: 'Contáctanos',
      contact_name: 'Nombre completo',
      contact_email: 'Correo electrónico',
      contact_message: 'Tu mensaje',
      contact_submit: 'Enviar Mensaje'
    },
    en: {
      nav_home: 'Home',
      nav_minecraft: 'Minecraft',
      nav_about: 'About Us',
      nav_objectives: 'Objectives',
      nav_progress: 'Progress',
      nav_wireframes: 'Wireframes',
      nav_contact: 'Contact',
      nav_auth: 'Sign In / Profile',
      sidenav_games_title: 'Games',
      sidenav_active_badge: 'Active',
      sidenav_nav_title: 'Navigation',
      hero_title: 'Find your ideal match',
      hero_desc:
        'League of Games is your centralized platform to find lobbies, servers, and complete squads in your favorite video games. Forget searching across multiple social networks; here you see slots, modes, and ranks in real time. "Playing alone is not a problem"',
      hero_btn_mc: 'Minecraft Rooms',
      hero_btn_more: 'Learn more',
      soon_title_index: 'Games — Coming Soon',
      soon_desc_index:
        'While you enjoy our interactive Minecraft rooms, these games are coming soon:',
      soon_badge: 'Coming Soon',
      soon_lol_desc: 'Role-based lobbies, flex queue, Clash, and rank-filtered custom matches.',
      soon_val_desc: 'Competitive squads, Premier, and quick rooms filtered by rank and server.',
      soon_cs_desc: '5v5 lobbies, Wingman, and community practice and retake servers.',
      soon_btn_locked: 'Available soon',
      mc_page_title: 'Minecraft Servers & Rooms',
      mc_page_subtitle:
        'Search by name or mode, filter by availability, copy the IP, or join a room.',
      mc_btn_create: 'Create Mock Room',
      mc_search_label: 'Search server or mode',
      mc_search_placeholder: 'E.g. Survival, BedWars, ValleCraft...',
      mc_filter_mode_label: 'Game mode',
      mc_filter_mode_all: 'All modes',
      mc_filter_status_label: 'Availability',
      mc_filter_status_available: 'Available slots',
      mc_filter_status_all: 'All rooms',
      mc_soon_title: 'Other games — Coming Soon',
      mc_soon_desc:
        'Interactive lobbies are currently enabled for Minecraft. These titles will be integrated in upcoming versions:',
      contact_title: 'Contact Us',
      contact_name: 'Full name',
      contact_email: 'Email address',
      contact_message: 'Your message',
      contact_submit: 'Send Message'
    }
  };

  function getLang() {
    const lang = localStorage.getItem(LANG_KEY);
    return lang === 'en' ? 'en' : 'es';
  }

  function t(key) {
    const lang = getLang();
    return (DICTIONARY[lang] && DICTIONARY[lang][key]) || (DICTIONARY.es && DICTIONARY.es[key]) || key;
  }

  function applyTranslations(langOverride) {
    const lang = langOverride === 'en' || langOverride === 'es' ? langOverride : getLang();
    const dict = DICTIONARY[lang] || DICTIONARY.es;

    document.querySelectorAll('[data-i18n]').forEach((el) => {
      const key = el.getAttribute('data-i18n');
      if (!dict[key]) return;

      // Preservar ícono hijo si existe (ej. sidenav links o botones con <i class="material-icons">)
      const icon = el.querySelector('i.material-icons');
      if (icon && el.childNodes.length <= 2) {
        const isRightIcon = icon.classList.contains('right');
        el.textContent = '';
        if (isRightIcon) {
          el.appendChild(document.createTextNode(dict[key] + ' '));
          el.appendChild(icon);
        } else {
          el.appendChild(icon);
          el.appendChild(document.createTextNode(dict[key]));
        }
      } else if (!icon) {
        el.textContent = dict[key];
      }
    });

    document.querySelectorAll('[data-i18n-placeholder]').forEach((el) => {
      const key = el.getAttribute('data-i18n-placeholder');
      if (dict[key]) {
        el.setAttribute('placeholder', dict[key]);
      }
    });

    if (window.LoGUtils && typeof window.LoGUtils.refreshNavSession === 'function') {
      window.LoGUtils.refreshNavSession();
    }
  }

  document.addEventListener('DOMContentLoaded', function () {
    applyTranslations();
  });

  document.addEventListener('log:langchange', function (e) {
    applyTranslations(e.detail && e.detail.lang);
  });

  return {
    applyTranslations,
    t,
    getLang
  };
})();
