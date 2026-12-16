// =========================================
// Panel de Administración y Métricas (Chart.js) - League of Games
// =========================================

(function () {
  const USERS_KEY = 'log_users';
  const SESSION_KEY = 'log_current_user';
  const ROOMS_KEY = 'log_mc_rooms';
  const METRICS_KEY = 'log_metrics';
  const JOINED_KEY = 'log_mc_joined_room';

  const DEFAULT_ROOMS = [
    { id: 'mc-1', name: 'ValleCraft Survival', mode: 'Survival', version: '1.20.4', occupied: 4, maxSlots: 10, ip: 'play.vallecraft.local', visibility: 'Público', players: ['MiguelDev', 'RigoBoss', 'JoseCM', 'LunaMC'], messages: [], owner: 'admin@leagueofgames.com' },
    { id: 'mc-2', name: 'SkyWars Tuluá Arena', mode: 'SkyWars', version: '1.20.2', occupied: 7, maxSlots: 12, ip: 'sky.tulua-games.local', visibility: 'Público', players: ['SantiPvP', 'KiraMC', 'Andres99', 'NekoCraft', 'DaniX', 'LeoG', 'Vicky'], messages: [], owner: 'admin@leagueofgames.com' },
    { id: 'mc-3', name: 'Hypixel BedWars Squad', mode: 'BedWars', version: '1.8.9 - 1.20', occupied: 3, maxSlots: 4, ip: 'mc.hypixel.net', visibility: 'Público', players: ['CamilaBW', 'MateoRush', 'JuanBed'], messages: [], owner: 'admin@leagueofgames.com' },
    { id: 'mc-4', name: 'Arquitectos Creativo', mode: 'Creativo', version: '1.20.4', occupied: 5, maxSlots: 16, ip: 'build.leagueofgames.local', visibility: 'Público', players: ['SofiBuild', 'DavidArt', 'PaoVoxel', 'TomRed', 'EliPixel'], messages: [], owner: 'admin@leagueofgames.com' },
    { id: 'mc-5', name: 'Redstone Técnico Univalle', mode: 'Técnico', version: '1.20.1', occupied: 6, maxSlots: 6, ip: 'tech.univalle-mc.local', visibility: 'Privado', players: ['IngRedstone', 'ClockGen', 'AutoFarm', 'HopperPro', 'PistonX', 'LogicGate'], messages: [], owner: 'admin@leagueofgames.com' },
    { id: 'mc-6', name: 'CubeCraft PvP Duels', mode: 'PvP', version: '1.20.4', occupied: 2, maxSlots: 8, ip: 'play.cubecraft.net', visibility: 'Público', players: ['DuelMaster', 'CritHit'], messages: [], owner: 'admin@leagueofgames.com' }
  ];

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

  function notify(html, classes) {
    if (typeof M !== 'undefined') {
      M.toast({ html, classes: classes || 'rounded' });
    }
  }

  function getCurrentUser() {
    try {
      return JSON.parse(localStorage.getItem(SESSION_KEY));
    } catch {
      return null;
    }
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

  function getRooms() {
    const raw = localStorage.getItem(ROOMS_KEY);
    if (raw === null) {
      localStorage.setItem(ROOMS_KEY, JSON.stringify(DEFAULT_ROOMS));
      return JSON.parse(JSON.stringify(DEFAULT_ROOMS));
    }
    try {
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }

  function saveRooms(rooms) {
    localStorage.setItem(ROOMS_KEY, JSON.stringify(rooms));
  }

  function getMetrics() {
    const fallback = { totalJoins: 0, totalCopies: 0, joinsByMode: {}, copiesByMode: {} };
    try {
      const parsed = JSON.parse(localStorage.getItem(METRICS_KEY));
      return parsed && typeof parsed === 'object'
        ? {
            totalJoins: Number(parsed.totalJoins) || 0,
            totalCopies: Number(parsed.totalCopies) || 0,
            joinsByMode: parsed.joinsByMode || {},
            copiesByMode: parsed.copiesByMode || {}
          }
        : fallback;
    } catch {
      return fallback;
    }
  }

  function formatDate(iso) {
    if (!iso) return '—';
    const d = new Date(iso);
    if (isNaN(d.getTime())) return '—';
    return d.toLocaleDateString('es-CO', { year: 'numeric', month: 'short', day: 'numeric' });
  }

  document.addEventListener('DOMContentLoaded', function () {
    const deniedSection = document.getElementById('admin-denied');
    const dashboardSection = document.getElementById('admin-dashboard');
    if (!deniedSection || !dashboardSection) return;

    const currentUser = getCurrentUser();
    if (!currentUser || currentUser.role !== 'admin') {
      deniedSection.classList.remove('hide');
      dashboardSection.classList.add('hide');
      return;
    }

    deniedSection.classList.add('hide');
    dashboardSection.classList.remove('hide');

    const kpiUsers = document.getElementById('kpi-users');
    const kpiRooms = document.getElementById('kpi-rooms');
    const kpiOccupancy = document.getElementById('kpi-occupancy');
    const kpiEngagement = document.getElementById('kpi-engagement');
    const usersTbody = document.getElementById('admin-users-tbody');
    const roomsTbody = document.getElementById('admin-rooms-tbody');

    let adoptionChart = null;
    let occupancyChart = null;
    let engagementChart = null;

    function getChartPalette() {
      const isDark = document.body.classList.contains('dark-mode');
      return {
        textColor: isDark ? '#e8eaed' : '#263238',
        gridColor: isDark ? 'rgba(255, 255, 255, 0.12)' : 'rgba(0, 0, 0, 0.08)'
      };
    }

    function renderKPIs(users, rooms, metrics) {
      const occupiedSum = rooms.reduce((acc, r) => acc + (Number(r.occupied) || 0), 0);
      const maxSum = rooms.reduce((acc, r) => acc + (Number(r.maxSlots) || 0), 0);
      const totalEngagement = (metrics.totalJoins || 0) + (metrics.totalCopies || 0);

      kpiUsers.textContent = String(users.length);
      kpiRooms.textContent = String(rooms.length);
      kpiOccupancy.textContent = `${occupiedSum} / ${maxSum}`;
      kpiEngagement.textContent = String(totalEngagement);
    }

    function renderUsersTable(users) {
      if (!users.length) {
        usersTbody.innerHTML = '<tr><td colspan="5" class="center-align text-muted">No hay usuarios registrados.</td></tr>';
        return;
      }

      usersTbody.innerHTML = users
        .map((u) => {
          const isSelf = u.id === currentUser.id || u.email === currentUser.email;
          const isAdmin = u.role === 'admin';
          const roleClass = isAdmin ? 'role-badge-admin' : 'role-badge-player';
          const roleLabel = isAdmin ? 'Administrador' : 'Jugador';

          return `
            <tr>
              <td><strong>${escapeHTML(u.name || 'Sin nombre')}</strong></td>
              <td>${escapeHTML(u.email)}</td>
              <td><span class="role-badge ${roleClass}">${roleLabel}</span></td>
              <td>${escapeHTML(formatDate(u.createdAt))}</td>
              <td class="center-align">
                <button
                  type="button"
                  class="btn-small red darken-2 waves-effect waves-light btn-delete-user"
                  data-user-id="${escapeHTML(u.id)}"
                  aria-label="Eliminar usuario ${escapeHTML(u.name || u.email)}"
                  ${isSelf ? 'disabled title="No puedes eliminar tu propia sesión activa"' : ''}
                >
                  <i class="material-icons" aria-hidden="true">delete</i>
                </button>
              </td>
            </tr>`;
        })
        .join('');
    }

    function renderRoomsTable(rooms) {
      if (!rooms.length) {
        roomsTbody.innerHTML = '<tr><td colspan="7" class="center-align text-muted">No hay salas de Minecraft registradas.</td></tr>';
        return;
      }

      roomsTbody.innerHTML = rooms
        .map((room) => {
          const occupied = Number(room.occupied) || 0;
          const maxSlots = Number(room.maxSlots) || 0;
          return `
            <tr>
              <td><strong>${escapeHTML(room.name)}</strong></td>
              <td><span class="mc-badge mc-badge-mode">${escapeHTML(room.mode)}</span></td>
              <td>${occupied}/${maxSlots}</td>
              <td><code>${escapeHTML(room.ip)}</code></td>
              <td>${escapeHTML(room.visibility || 'Público')}</td>
              <td>${escapeHTML(room.owner || 'Sistema')}</td>
              <td class="center-align">
                <button
                  type="button"
                  class="btn-small red darken-2 waves-effect waves-light btn-delete-room"
                  data-room-id="${escapeHTML(room.id)}"
                  aria-label="Eliminar sala ${escapeHTML(room.name)}"
                >
                  <i class="material-icons" aria-hidden="true">delete</i>
                </button>
              </td>
            </tr>`;
        })
        .join('');
    }

    function renderCharts(users, rooms, metrics) {
      if (typeof Chart === 'undefined') return;

      const palette = getChartPalette();
      const baseScales = {
        x: {
          ticks: { color: palette.textColor },
          grid: { color: palette.gridColor }
        },
        y: {
          beginAtZero: true,
          ticks: { color: palette.textColor, precision: 0 },
          grid: { color: palette.gridColor }
        }
      };

      // Métrica 1: Adopción (Roles y nuevos registros últimos 7 días)
      const adminCount = users.filter((u) => u.role === 'admin').length;
      const playerCount = users.filter((u) => u.role !== 'admin').length;
      const sevenDaysAgo = Date.now() - 7 * 24 * 60 * 60 * 1000;
      const recentCount = users.filter((u) => {
        const ts = Date.parse(u.createdAt);
        return !isNaN(ts) && ts >= sevenDaysAgo;
      }).length;

      if (adoptionChart) adoptionChart.destroy();
      const ctxAdoption = document.getElementById('chart-adoption');
      if (ctxAdoption) {
        adoptionChart = new Chart(ctxAdoption, {
          type: 'bar',
          data: {
            labels: ['Administradores', 'Jugadores', 'Nuevos (7 días)'],
            datasets: [
              {
                label: 'Usuarios',
                data: [adminCount, playerCount, recentCount],
                backgroundColor: ['#d4af37', '#1e88e5', '#43a047'],
                borderRadius: 6
              }
            ]
          },
          options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
              legend: { display: false }
            },
            scales: baseScales
          }
        });
      }

      // Métrica 2: Ocupación (Cupos ocupados vs disponibles por sala)
      const roomLabels = rooms.length
        ? rooms.map((r) => (r.name.length > 16 ? r.name.slice(0, 15) + '…' : r.name))
        : ['Sin salas'];
      const occupiedData = rooms.length ? rooms.map((r) => Number(r.occupied) || 0) : [0];
      const availableData = rooms.length
        ? rooms.map((r) => Math.max(0, (Number(r.maxSlots) || 0) - (Number(r.occupied) || 0)))
        : [0];

      if (occupancyChart) occupancyChart.destroy();
      const ctxOccupancy = document.getElementById('chart-occupancy');
      if (ctxOccupancy) {
        occupancyChart = new Chart(ctxOccupancy, {
          type: 'bar',
          data: {
            labels: roomLabels,
            datasets: [
              {
                label: 'Ocupados',
                data: occupiedData,
                backgroundColor: '#d4af37',
                borderRadius: 4
              },
              {
                label: 'Disponibles',
                data: availableData,
                backgroundColor: '#90a4ae',
                borderRadius: 4
              }
            ]
          },
          options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
              legend: {
                labels: { color: palette.textColor }
              }
            },
            scales: {
              x: {
                stacked: true,
                ticks: { color: palette.textColor },
                grid: { color: palette.gridColor }
              },
              y: {
                stacked: true,
                beginAtZero: true,
                ticks: { color: palette.textColor, precision: 0 },
                grid: { color: palette.gridColor }
              }
            }
          }
        });
      }

      // Métrica 3: Interacción / Engagement (Unirme y Copiar IP por modo de juego)
      const baseModes = ['Survival', 'SkyWars', 'BedWars', 'Creativo', 'Técnico', 'PvP'];
      const extraModes = Object.keys(metrics.joinsByMode || {}).concat(
        Object.keys(metrics.copiesByMode || {})
      );
      const allModes = Array.from(new Set([...baseModes, ...extraModes]));
      const joinsData = allModes.map((m) => Number((metrics.joinsByMode || {})[m]) || 0);
      const copiesData = allModes.map((m) => Number((metrics.copiesByMode || {})[m]) || 0);

      if (engagementChart) engagementChart.destroy();
      const ctxEngagement = document.getElementById('chart-engagement');
      if (ctxEngagement) {
        engagementChart = new Chart(ctxEngagement, {
          type: 'bar',
          data: {
            labels: allModes,
            datasets: [
              {
                label: 'Clics «Unirme»',
                data: joinsData,
                backgroundColor: '#43a047',
                borderRadius: 4
              },
              {
                label: 'Copias de IP',
                data: copiesData,
                backgroundColor: '#1e88e5',
                borderRadius: 4
              }
            ]
          },
          options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
              legend: {
                labels: { color: palette.textColor }
              }
            },
            scales: baseScales
          }
        });
      }
    }

    function refreshAll() {
      const users = getUsers();
      const rooms = getRooms();
      const metrics = getMetrics();
      renderKPIs(users, rooms, metrics);
      renderUsersTable(users);
      renderRoomsTable(rooms);
      renderCharts(users, rooms, metrics);
    }

    usersTbody.addEventListener('click', function (e) {
      const btn = e.target.closest('.btn-delete-user');
      if (!btn || btn.disabled) return;

      const userId = btn.getAttribute('data-user-id');
      const users = getUsers();
      const target = users.find((u) => u.id === userId);
      if (!target) return;

      if (target.id === currentUser.id || target.email === currentUser.email) {
        notify('No puedes eliminar tu propia cuenta activa.', 'orange darken-3 rounded');
        return;
      }

      const updated = users.filter((u) => u.id !== userId);
      saveUsers(updated);
      refreshAll();
      notify(`Usuario eliminado: ${escapeHTML(target.name || target.email)}`, 'rounded');
    });

    roomsTbody.addEventListener('click', function (e) {
      const btn = e.target.closest('.btn-delete-room');
      if (!btn) return;

      const roomId = btn.getAttribute('data-room-id');
      const rooms = getRooms();
      const target = rooms.find((r) => r.id === roomId);
      if (!target) return;

      const updated = rooms.filter((r) => r.id !== roomId);
      saveRooms(updated);
      if (localStorage.getItem(JOINED_KEY) === roomId) {
        localStorage.removeItem(JOINED_KEY);
      }
      refreshAll();
      notify(`Sala eliminada: ${escapeHTML(target.name)}`, 'rounded');
    });

    document.querySelectorAll('.theme-toggle').forEach((btn) => {
      btn.addEventListener('click', function () {
        setTimeout(function () {
          renderCharts(getUsers(), getRooms(), getMetrics());
        }, 0);
      });
    });

    refreshAll();
  });
})();
