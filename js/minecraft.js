// =========================================
// Núcleo funcional de Minecraft - League of Games
// =========================================

(function () {
  const ROOMS_KEY = 'log_mc_rooms';
  const METRICS_KEY = 'log_metrics';
  const SESSION_KEY = 'log_current_user';
  const JOINED_KEY = 'log_mc_joined_room';

  const DEFAULT_ROOMS = [
    {
      id: 'mc-1',
      name: 'ValleCraft Survival',
      mode: 'Survival',
      version: '1.20.4',
      occupied: 4,
      maxSlots: 10,
      ip: 'play.vallecraft.local',
      visibility: 'Público',
      players: ['MiguelDev', 'RigoBoss', 'JoseCM', 'LunaMC'],
      messages: [
        { author: 'MiguelDev', text: '¡Bienvenidos al spawn! Hay granja comunitaria al norte.' }
      ],
      owner: 'admin@leagueofgames.com'
    },
    {
      id: 'mc-2',
      name: 'SkyWars Tuluá Arena',
      mode: 'SkyWars',
      version: '1.20.2',
      occupied: 7,
      maxSlots: 12,
      ip: 'sky.tulua-games.local',
      visibility: 'Público',
      players: ['SantiPvP', 'KiraMC', 'Andres99', 'NekoCraft', 'DaniX', 'LeoG', 'Vicky'],
      messages: [
        { author: 'SantiPvP', text: 'Faltan 5 para iniciar torneo rápido.' }
      ],
      owner: 'admin@leagueofgames.com'
    },
    {
      id: 'mc-3',
      name: 'Hypixel BedWars Squad',
      mode: 'BedWars',
      version: '1.8.9 - 1.20',
      occupied: 3,
      maxSlots: 4,
      ip: 'mc.hypixel.net',
      visibility: 'Público',
      players: ['CamilaBW', 'MateoRush', 'JuanBed'],
      messages: [
        { author: 'CamilaBW', text: 'Buscamos 1 jugador para 4v4v4v4 con Discord.' }
      ],
      owner: 'admin@leagueofgames.com'
    },
    {
      id: 'mc-4',
      name: 'Arquitectos Creativo',
      mode: 'Creativo',
      version: '1.20.4',
      occupied: 5,
      maxSlots: 16,
      ip: 'build.leagueofgames.local',
      visibility: 'Público',
      players: ['SofiBuild', 'DavidArt', 'PaoVoxel', 'TomRed', 'EliPixel'],
      messages: [
        { author: 'SofiBuild', text: 'Parcelas abiertas para el concurso de castillos.' }
      ],
      owner: 'admin@leagueofgames.com'
    },
    {
      id: 'mc-5',
      name: 'Redstone Técnico Univalle',
      mode: 'Técnico',
      version: '1.20.1',
      occupied: 6,
      maxSlots: 6,
      ip: 'tech.univalle-mc.local',
      visibility: 'Privado',
      players: ['IngRedstone', 'ClockGen', 'AutoFarm', 'HopperPro', 'PistonX', 'LogicGate'],
      messages: [
        { author: 'IngRedstone', text: 'Sala llena por hoy, abrimos más cupos mañana.' }
      ],
      owner: 'admin@leagueofgames.com'
    },
    {
      id: 'mc-6',
      name: 'CubeCraft PvP Duels',
      mode: 'PvP',
      version: '1.20.4',
      occupied: 2,
      maxSlots: 8,
      ip: 'play.cubecraft.net',
      visibility: 'Público',
      players: ['DuelMaster', 'CritHit'],
      messages: [
        { author: 'DuelMaster', text: 'Practicando combos 1v1, ¡únete!' }
      ],
      owner: 'admin@leagueofgames.com'
    }
  ];

  function escapeHTML(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function getRooms() {
    const raw = localStorage.getItem(ROOMS_KEY);
    if (!raw) {
      localStorage.setItem(ROOMS_KEY, JSON.stringify(DEFAULT_ROOMS));
      return JSON.parse(JSON.stringify(DEFAULT_ROOMS));
    }
    try {
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) && parsed.length ? parsed : JSON.parse(JSON.stringify(DEFAULT_ROOMS));
    } catch {
      return JSON.parse(JSON.stringify(DEFAULT_ROOMS));
    }
  }

  function saveRooms(rooms) {
    localStorage.setItem(ROOMS_KEY, JSON.stringify(rooms));
  }

  function getMetrics() {
    const fallback = { totalJoins: 0, totalCopies: 0, joinsByMode: {}, copiesByMode: {} };
    try {
      const parsed = JSON.parse(localStorage.getItem(METRICS_KEY));
      return parsed && typeof parsed === 'object' ? { ...fallback, ...parsed } : fallback;
    } catch {
      return fallback;
    }
  }

  function recordMetric(type, mode) {
    const metrics = getMetrics();
    if (type === 'join') {
      metrics.totalJoins += 1;
      metrics.joinsByMode[mode] = (metrics.joinsByMode[mode] || 0) + 1;
    } else if (type === 'copy') {
      metrics.totalCopies += 1;
      metrics.copiesByMode[mode] = (metrics.copiesByMode[mode] || 0) + 1;
    }
    localStorage.setItem(METRICS_KEY, JSON.stringify(metrics));
  }

  function getCurrentUser() {
    try {
      return JSON.parse(localStorage.getItem(SESSION_KEY));
    } catch {
      return null;
    }
  }

  function getPlayerDisplayName() {
    const user = getCurrentUser();
    return user && user.name ? user.name : 'JugadorInvitado';
  }

  function copyIpToClipboard(ip, mode) {
    const onSuccess = () => {
      recordMetric('copy', mode);
      if (typeof M !== 'undefined') {
        M.toast({ html: `IP copiada: ${escapeHTML(ip)}`, classes: 'green rounded' });
      }
    };

    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(ip).then(onSuccess).catch(() => {
        fallbackCopy(ip, onSuccess);
      });
    } else {
      fallbackCopy(ip, onSuccess);
    }
  }

  function fallbackCopy(text, callback) {
    const temp = document.createElement('textarea');
    temp.value = text;
    temp.setAttribute('readonly', '');
    temp.style.position = 'absolute';
    temp.style.left = '-9999px';
    document.body.appendChild(temp);
    temp.select();
    document.execCommand('copy');
    document.body.removeChild(temp);
    callback();
  }

  document.addEventListener('DOMContentLoaded', function () {
    const grid = document.getElementById('mc-servers-grid');
    if (!grid) return;

    const searchInput = document.getElementById('mc-search');
    const modeSelect = document.getElementById('mc-filter-mode');
    const statusSelect = document.getElementById('mc-filter-status');
    const resultsCount = document.getElementById('mc-results-count');

    const modalJoinEl = document.getElementById('modal-join-room');
    const modalCreateEl = document.getElementById('modal-create-room');
    const modalJoin = typeof M !== 'undefined' ? M.Modal.init(modalJoinEl) : null;
    const modalCreate = typeof M !== 'undefined' ? M.Modal.init(modalCreateEl) : null;

    let activeRoomId = null;
    const liveStatusCache = {};

    function isPublicServerIp(ip) {
      return Boolean(ip && !ip.endsWith('.local') && ip.includes('.'));
    }

    function renderLiveStatusBadge(room) {
      if (!isPublicServerIp(room.ip)) {
        return `<li class="mc-live-status mc-live-fallback"><i class="material-icons" aria-hidden="true">lan</i><strong>Estado API:</strong> Simulado (sala local)</li>`;
      }

      const cached = liveStatusCache[room.ip];
      if (!cached) {
        return `<li class="mc-live-status" data-live-ip="${escapeHTML(room.ip)}"><i class="material-icons" aria-hidden="true">sync</i><strong>Estado API:</strong> Consultando mcsrvstat.us...</li>`;
      }

      if (cached.online) {
        const onlinePlayers = cached.players ?? '?';
        const liveVersion = cached.version ? ` (${escapeHTML(cached.version)})` : '';
        return `<li class="mc-live-status mc-live-online"><i class="material-icons" aria-hidden="true">public</i><strong>En vivo:</strong> Online &bull; ${escapeHTML(String(onlinePlayers))} jugadores${liveVersion}</li>`;
      }

      return `<li class="mc-live-status mc-live-fallback"><i class="material-icons" aria-hidden="true">cloud_off</i><strong>Estado API:</strong> ${escapeHTML(cached.label)}</li>`;
    }

    async function fetchLiveServerStatus(ip) {
      if (!isPublicServerIp(ip) || liveStatusCache[ip]) return;

      const controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
      const timer = controller ? setTimeout(() => controller.abort(), 4500) : null;

      try {
        const res = await fetch(`https://api.mcsrvstat.us/3/${encodeURIComponent(ip)}`, {
          signal: controller ? controller.signal : undefined
        });
        if (!res.ok) throw new Error('HTTP ' + res.status);
        const data = await res.json();

        if (data && data.online) {
          liveStatusCache[ip] = {
            online: true,
            players: data.players && typeof data.players.online === 'number' ? data.players.online : '?',
            version: data.version || ''
          };
        } else {
          liveStatusCache[ip] = {
            online: false,
            label: 'Offline (respaldo local)'
          };
        }
      } catch {
        liveStatusCache[ip] = {
          online: false,
          label: 'Sin conexión (modo simulado)'
        };
      } finally {
        if (timer) clearTimeout(timer);
      }

      renderRooms();
    }

    function getFilteredRooms() {
      const rooms = getRooms();
      const query = (searchInput.value || '').trim().toLowerCase();
      const mode = modeSelect.value;
      const status = statusSelect.value;

      return rooms.filter((room) => {
        const matchesQuery =
          !query ||
          room.name.toLowerCase().includes(query) ||
          room.mode.toLowerCase().includes(query) ||
          room.ip.toLowerCase().includes(query);
        const matchesMode = mode === 'all' || room.mode === mode;
        const hasSlots = room.occupied < room.maxSlots;
        const matchesStatus = status === 'all' || hasSlots;
        return matchesQuery && matchesMode && matchesStatus;
      });
    }

    function renderRooms() {
      const filtered = getFilteredRooms();
      const joinedId = localStorage.getItem(JOINED_KEY);
      resultsCount.textContent = `Mostrando ${filtered.length} ${filtered.length === 1 ? 'sala' : 'salas'} de Minecraft`;

      if (!filtered.length) {
        grid.innerHTML = `
          <div class="col s12">
            <div class="card center-align" style="padding: 28px;">
              <p style="margin: 0;">No se encontraron salas con esos filtros. Prueba con otro modo o búsqueda.</p>
            </div>
          </div>`;
        return;
      }

      grid.innerHTML = filtered
        .map((room) => {
          const isFull = room.occupied >= room.maxSlots;
          const isJoined = joinedId === room.id;
          const statusClass = isFull && !isJoined ? 'mc-badge-full' : 'mc-badge-open';
          const statusLabel = isJoined ? 'Conectado' : isFull ? 'Lleno' : 'Disponible';

          return `
            <div class="col s12 m6 l4">
              <article class="card mc-server-card">
                <div class="card-content">
                  <div class="mc-card-top">
                    <span class="mc-badge mc-badge-mode">${escapeHTML(room.mode)}</span>
                    <span class="mc-badge ${statusClass}">${statusLabel}</span>
                  </div>
                  <h2 class="card-title" style="font-size: 1.25rem; margin-top: 12px;">${escapeHTML(room.name)}</h2>
                  <ul class="mc-meta-list">
                    <li><i class="material-icons" aria-hidden="true">layers</i><strong>Versión:</strong> ${escapeHTML(room.version)}</li>
                    <li><i class="material-icons" aria-hidden="true">group</i><strong>Cupos:</strong> ${room.occupied}/${room.maxSlots}</li>
                    <li><i class="material-icons" aria-hidden="true">lock_open</i><strong>Acceso:</strong> ${escapeHTML(room.visibility)}</li>
                    <li><i class="material-icons" aria-hidden="true">dns</i><strong>IP:</strong> <code>${escapeHTML(room.ip)}</code></li>
                    ${renderLiveStatusBadge(room)}
                  </ul>
                </div>
                <div class="card-action mc-card-actions">
                  <button type="button" class="btn-small btn-copy-ip waves-effect waves-light" data-id="${escapeHTML(room.id)}" aria-label="Copiar IP de ${escapeHTML(room.name)}">
                    <i class="material-icons left" aria-hidden="true">content_copy</i>Copiar IP
                  </button>
                  <button type="button" class="btn-small btn-join-room waves-effect waves-light" data-id="${escapeHTML(room.id)}" ${isFull && !isJoined ? 'disabled' : ''} aria-label="Unirme a ${escapeHTML(room.name)}">
                    <i class="material-icons left" aria-hidden="true">login</i>${isJoined ? 'Ver sala' : 'Unirme'}
                  </button>
                </div>
              </article>
            </div>`;
        })
        .join('');

      filtered.forEach((room) => {
        if (isPublicServerIp(room.ip) && !liveStatusCache[room.ip]) {
          fetchLiveServerStatus(room.ip);
        }
      });
    }

    function openRoomModal(roomId) {
      const rooms = getRooms();
      const room = rooms.find((r) => r.id === roomId);
      if (!room) return;

      const playerName = getPlayerDisplayName();
      const previousJoinedId = localStorage.getItem(JOINED_KEY);

      if (previousJoinedId !== room.id) {
        if (room.occupied >= room.maxSlots) {
          M.toast({ html: 'Esta sala ya está llena.', classes: 'red rounded' });
          return;
        }
        // Salir de sala anterior si estaba en otra
        if (previousJoinedId) {
          const prev = rooms.find((r) => r.id === previousJoinedId);
          if (prev) {
            prev.occupied = Math.max(0, prev.occupied - 1);
            prev.players = prev.players.filter((p) => p !== playerName);
          }
        }
        room.occupied += 1;
        if (!room.players.includes(playerName)) {
          room.players.push(playerName);
        }
        saveRooms(rooms);
        localStorage.setItem(JOINED_KEY, room.id);
        recordMetric('join', room.mode);
        renderRooms();
        if (window.LoGNotifications) {
          window.LoGNotifications.sendNotification(
            'Te uniste a una sala de Minecraft',
            `${room.name} (${room.mode}) — Cupos: ${room.occupied}/${room.maxSlots}`
          );
        }
      }

      activeRoomId = room.id;
      populateRoomModal(room);
      if (modalJoin) modalJoin.open();
    }

    function populateRoomModal(room) {
      document.getElementById('modal-room-title').textContent = room.name;
      document.getElementById('modal-room-meta').textContent = `${room.mode} • Versión ${room.version} • ${room.visibility}`;
      document.getElementById('modal-room-slots').textContent = `${room.occupied}/${room.maxSlots} jugadores`;
      document.getElementById('modal-room-ip').textContent = room.ip;

      const playersList = document.getElementById('modal-players-list');
      playersList.innerHTML = room.players
        .map((p) => `<li><i class="material-icons" aria-hidden="true">person</i>${escapeHTML(p)}</li>`)
        .join('');

      const chatBox = document.getElementById('modal-chat-messages');
      chatBox.innerHTML = (room.messages || [])
        .map((m) => `<p><strong>${escapeHTML(m.author)}:</strong> ${escapeHTML(m.text)}</p>`)
        .join('');
      chatBox.scrollTop = chatBox.scrollHeight;
    }

    // Delegación de eventos en el grid
    grid.addEventListener('click', function (e) {
      const copyBtn = e.target.closest('.btn-copy-ip');
      if (copyBtn) {
        const room = getRooms().find((r) => r.id === copyBtn.dataset.id);
        if (room) copyIpToClipboard(room.ip, room.mode);
        return;
      }

      const joinBtn = e.target.closest('.btn-join-room');
      if (joinBtn) {
        openRoomModal(joinBtn.dataset.id);
      }
    });

    // Copiar IP desde el modal
    document.getElementById('modal-copy-ip').addEventListener('click', function () {
      const room = getRooms().find((r) => r.id === activeRoomId);
      if (room) copyIpToClipboard(room.ip, room.mode);
    });

    // Enviar mensaje rápido en la sala
    document.getElementById('modal-chat-form').addEventListener('submit', function (e) {
      e.preventDefault();
      const input = document.getElementById('modal-chat-input');
      const text = input.value.trim();
      if (!text || !activeRoomId) return;

      const rooms = getRooms();
      const room = rooms.find((r) => r.id === activeRoomId);
      if (!room) return;

      room.messages = room.messages || [];
      room.messages.push({ author: getPlayerDisplayName(), text });
      saveRooms(rooms);
      input.value = '';
      populateRoomModal(room);
    });

    // Salir de la sala
    document.getElementById('btn-leave-room').addEventListener('click', function () {
      if (!activeRoomId) return;
      const rooms = getRooms();
      const room = rooms.find((r) => r.id === activeRoomId);
      const playerName = getPlayerDisplayName();

      if (room) {
        room.occupied = Math.max(0, room.occupied - 1);
        room.players = room.players.filter((p) => p !== playerName);
        saveRooms(rooms);
      }
      localStorage.removeItem(JOINED_KEY);
      activeRoomId = null;
      if (modalJoin) modalJoin.close();
      renderRooms();
      if (typeof M !== 'undefined') {
        M.toast({ html: 'Has salido de la sala.', classes: 'rounded' });
      }
    });

    // Botón Crear Sala Ficticia (requiere sesión iniciada)
    document.getElementById('btn-abrir-crear-sala').addEventListener('click', function () {
      const user = getCurrentUser();
      if (!user) {
        if (typeof M !== 'undefined') {
          M.toast({
            html: 'Debes iniciar sesión en "Ingresar / Perfil" para crear una sala.',
            classes: 'orange darken-3 rounded'
          });
        }
        return;
      }
      if (modalCreate) modalCreate.open();
    });

    // Guardar nueva sala ficticia
    document.getElementById('form-create-room').addEventListener('submit', function (e) {
      e.preventDefault();
      const user = getCurrentUser();
      if (!user) return;

      const name = document.getElementById('new-room-name').value.trim();
      const mode = document.getElementById('new-room-mode').value;
      const version = document.getElementById('new-room-version').value.trim();
      const maxSlots = parseInt(document.getElementById('new-room-max').value, 10);
      const ip = document.getElementById('new-room-ip').value.trim();
      const visibility = document.getElementById('new-room-visibility').value;

      if (!name || !version || !ip || isNaN(maxSlots) || maxSlots < 2) {
        M.toast({ html: 'Completa todos los campos correctamente.', classes: 'red rounded' });
        return;
      }

      const rooms = getRooms();
      const ownerName = user.name || 'Anfitrión';
      rooms.unshift({
        id: 'mc-' + Date.now(),
        name,
        mode,
        version,
        occupied: 1,
        maxSlots,
        ip,
        visibility,
        players: [ownerName],
        messages: [{ author: ownerName, text: '¡Sala creada! Únanse para jugar.' }],
        owner: user.email || ownerName
      });

      saveRooms(rooms);
      e.target.reset();
      if (modalCreate) modalCreate.close();
      renderRooms();
      M.toast({ html: '¡Sala ficticia creada con éxito!', classes: 'green rounded' });
      if (window.LoGNotifications) {
        window.LoGNotifications.sendNotification(
          'Nueva sala ficticia creada',
          `${name} (${mode}) ya está disponible en League of Games.`
        );
      }
    });

    // Filtros en tiempo real
    searchInput.addEventListener('input', renderRooms);
    modeSelect.addEventListener('change', renderRooms);
    statusSelect.addEventListener('change', renderRooms);

    renderRooms();
  });
})();
