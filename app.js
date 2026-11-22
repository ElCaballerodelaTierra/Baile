/**
 * CoreoBaile - Catálogo y Práctica de Coreografías
 * Optimizado para móvil y GitHub Pages
 */

// Estudios y sus configuraciones
const STUDIOS_DATA = {
  'Ritmos Latinos Cihualpilli': {
    profesores: 'Tony',
    listaProfesores: ['Tony'],
    ritmos: ['Bachata', 'Salsa Lineal', 'Cumbia'],
    badgeClass: 'text-amber-400 bg-amber-500/10 border-amber-500/20',
    dotColor: '#f59e0b'
  },
  'Tlajo Baila': {
    profesores: 'Alan y Mich',
    listaProfesores: ['Alan y Mich', 'Alan', 'Mich'],
    ritmos: ['Salsa Cubana'],
    badgeClass: 'text-rose-400 bg-rose-500/10 border-rose-500/20',
    dotColor: '#ef4444'
  },
  'Baila Club': {
    profesores: 'Harry, Enzo y Sofi',
    listaProfesores: ['Harry, Enzo y Sofi', 'Harry', 'Enzo', 'Sofi'],
    ritmos: ['Salsa Cubana', 'Salsa Lineal', 'Cumbia', 'Bachata'],
    badgeClass: 'text-purple-400 bg-purple-500/10 border-purple-500/20',
    dotColor: '#a855f7'
  }
};

// Paleta de estilos por género
const GENRE_CONFIG = {
  'Bachata': {
    badgeClass: 'badge-bachata',
    icon: '🌸',
    colorHex: '#ec4899'
  },
  'Cumbia': {
    badgeClass: 'badge-cumbia',
    icon: '☀️',
    colorHex: '#f59e0b'
  },
  'Salsa Cubana': {
    badgeClass: 'badge-salsa-cubana',
    icon: '🔥',
    colorHex: '#ef4444'
  },
  'Salsa Lineal': {
    badgeClass: 'badge-salsa-lineal',
    icon: '⚡',
    colorHex: '#3b82f6'
  }
};

// Estado global de la aplicación
const state = {
  videos: [],
  selectedStudio: 'all',
  selectedGenre: 'all',
  selectedStatus: 'all', // 'all', 'pending', 'mastered'
  searchQuery: '',
  sortOrder: 'desc', // 'desc' o 'asc'
  currentVideo: null,
  deletingId: null,
  isMirrored: false,
  isVertical: false,
  playbackSpeed: 1.0,
  masteredIds: new Set(JSON.parse(localStorage.getItem('dance_mastered_ids') || '[]')),
  customVideos: JSON.parse(localStorage.getItem('dance_custom_videos') || '[]')
};

// ========================================================
// INICIALIZACIÓN
// ========================================================
document.addEventListener('DOMContentLoaded', async () => {
  setupEventListeners();
  setDefaultFormDate();
  await loadVideos();
});

/**
 * Carga los vídeos desde data/videos.json combinados con los añadidos o editados localmente
 */
async function loadVideos() {
  try {
    const response = await fetch('data/videos.json');
    if (!response.ok) {
      throw new Error(`HTTP error: ${response.status}`);
    }
    const baseVideos = await response.json();
    
    // Mapear los videos base
    const videoMap = new Map();
    baseVideos.forEach(v => videoMap.set(v.id, v));

    // Aplicar las modificaciones o nuevos agregados en LocalStorage (sobrescriben por ID)
    state.customVideos.forEach(custom => {
      videoMap.set(custom.id, custom);
    });

    // Excluir videos eliminados
    const deletedIds = new Set(JSON.parse(localStorage.getItem('dance_deleted_ids') || '[]'));
    state.videos = Array.from(videoMap.values()).filter(v => !deletedIds.has(v.id));
  } catch (error) {
    console.warn('No se pudo cargar data/videos.json, usando videos predefinidos:', error);
    state.videos = state.customVideos.length > 0 ? state.customVideos : getFallbackVideos();
  }

  updateStats();
  renderClasses();
}

/**
 * Datos de respaldo en caso de abrir el archivo sin servidor web
 */
function getFallbackVideos() {
  return [
    {
      id: "2026-11-19-bachata-cihualpilli",
      fecha: "2026-11-19",
      estudio: "Ritmos Latinos Cihualpilli",
      profesor: "Tony",
      ritmo: "Bachata",
      titulo: "Clase de Bachata - Secuencia de pareja",
      descripcion: "Secuencia de bachata sensual enfocada en la fluidez de giro con cambio de mano y remate suave en onda corporal.",
      nivel: "Intermedio",
      figuras: ["Paso Básico", "Giro con cambio de mano", "Onda y salida"],
      notas: "Marcar bien los tiempos del compás.",
      videoUrl: "videos/Clase_de_Bachata_19.11.26.mp4",
      tipoVideo: "direct"
    },
    {
      id: "2026-11-19-cumbia-cihualpilli",
      fecha: "2026-11-19",
      estudio: "Ritmos Latinos Cihualpilli",
      profesor: "Tony",
      ritmo: "Cumbia",
      titulo: "Clase de Cumbia - Vueltas y cruces",
      descripcion: "Combinación rítmica de cumbia con rebote dinámico, giros guiados por dentro y cruce lateral por la espalda.",
      nivel: "Básico - Intermedio",
      figuras: ["Paso Cumbia", "Giro por dentro", "Paseo lateral"],
      notas: "Rebote constante y peso en los metatarsos.",
      videoUrl: "videos/Clase_de_Cumbia_19.11.26.mp4",
      tipoVideo: "direct"
    },
    {
      id: "2026-11-18-salsa-tlajo-baila",
      fecha: "2026-11-18",
      estudio: "Tlajo Baila",
      profesor: "Alan y Mich",
      ritmo: "Salsa Cubana",
      titulo: "Clase de Salsa - Enchufla y combinaciones",
      descripcion: "Rutina de casino cubano con enchufla doble dinámica, desplazamiento circular y cierre en dile que no.",
      nivel: "Intermedio",
      figuras: ["Paso Cubano", "Enchufla", "Dile que no"],
      notas: "Pisar el tiempo 1 con firmeza hacia atrás.",
      videoUrl: "videos/Clase_de_Salsa_18.11.26.mp4",
      tipoVideo: "direct"
    }
  ];
}

// ========================================================
// RENDERIZADO Y FILTRADO
// ========================================================

function renderClasses() {
  const container = document.getElementById('classes-container');
  const emptyState = document.getElementById('empty-state');
  
  // 1. Filtrar por estudio
  let filtered = state.videos.filter(v => {
    if (state.selectedStudio === 'all') return true;
    return v.estudio === state.selectedStudio;
  });

  // 2. Filtrar por ritmo
  filtered = filtered.filter(v => {
    if (state.selectedGenre === 'all') return true;
    return v.ritmo.toLowerCase() === state.selectedGenre.toLowerCase();
  });

  // 3. Filtrar por estado (dominada o por repasar)
  if (state.selectedStatus === 'mastered') {
    filtered = filtered.filter(v => state.masteredIds.has(v.id));
  } else if (state.selectedStatus === 'pending') {
    filtered = filtered.filter(v => !state.masteredIds.has(v.id));
  }

  // 4. Filtrar por búsqueda de texto
  if (state.searchQuery.trim() !== '') {
    const q = state.searchQuery.toLowerCase().trim();
    filtered = filtered.filter(v => {
      const titleMatch = v.titulo?.toLowerCase().includes(q);
      const descMatch = v.descripcion?.toLowerCase().includes(q);
      const notesMatch = v.notas?.toLowerCase().includes(q);
      const teacherMatch = v.profesor?.toLowerCase().includes(q);
      const studioMatch = v.estudio?.toLowerCase().includes(q);
      const figuresMatch = v.figuras?.some(f => f.toLowerCase().includes(q));
      const dateMatch = v.fecha?.includes(q);
      const genreMatch = v.ritmo?.toLowerCase().includes(q);
      return titleMatch || descMatch || notesMatch || teacherMatch || studioMatch || figuresMatch || dateMatch || genreMatch;
    });
  }

  // 5. Ordenar por fecha
  filtered.sort((a, b) => {
    const dateA = new Date(a.fecha);
    const dateB = new Date(b.fecha);
    return state.sortOrder === 'desc' ? dateB - dateA : dateA - dateB;
  });

  // Renderizar o mostrar estado vacío
  if (filtered.length === 0) {
    container.innerHTML = '';
    emptyState.classList.remove('hidden');
    return;
  }

  emptyState.classList.add('hidden');
  container.innerHTML = filtered.map(video => createClassCardHTML(video)).join('');

  // Re-inicializar iconos de Lucide
  if (window.lucide) {
    window.lucide.createIcons();
  }

  // Evento de clic en tarjetas y botones de editar/borrar
  container.querySelectorAll('.card-dance').forEach(card => {
    card.addEventListener('click', () => {
      const videoId = card.getAttribute('data-id');
      const item = state.videos.find(v => v.id === videoId);
      if (item) openPlayer(item);
    });

    const editBtn = card.querySelector('.btn-card-edit');
    if (editBtn) {
      editBtn.addEventListener('click', (e) => {
        e.stopPropagation(); // Evitar abrir el reproductor
        const videoId = editBtn.getAttribute('data-id');
        const item = state.videos.find(v => v.id === videoId);
        if (item) openEditModal(item);
      });
    }

    const deleteBtn = card.querySelector('.btn-card-delete');
    if (deleteBtn) {
      deleteBtn.addEventListener('click', (e) => {
        e.stopPropagation(); // Evitar abrir el reproductor
        const videoId = deleteBtn.getAttribute('data-id');
        promptDeleteClass(videoId);
      });
    }
  });
}

/**
 * Genera el elemento de miniatura según el origen del video (Local, YouTube, Drive, etc.)
 */
function getThumbnailHTML(video) {
  const url = (video.videoUrl || '').trim();

  // 1. Si tiene miniatura explícita personalizada
  if (video.thumbnail) {
    return `<img src="${escapeHTML(video.thumbnail)}" alt="${escapeHTML(video.titulo)}" loading="lazy" class="w-full h-full object-cover">`;
  }

  // 2. YouTube
  const ytMatch = url.match(/(?:youtu\.be\/|youtube\.com\/(?:embed\/|v\/|watch\?v=|watch\?.+&v=))([\w-]{11})/);
  if (ytMatch) {
    const videoId = ytMatch[1];
    return `<img src="https://img.youtube.com/vi/${videoId}/hqdefault.jpg" alt="${escapeHTML(video.titulo)}" loading="lazy" class="w-full h-full object-cover">`;
  }

  // 3. Video local o directo (MP4, WebM, MOV)
  if (url.match(/\.(mp4|webm|mov)(\?.*)?$/i) || url.startsWith('videos/')) {
    return `
      <video 
        src="${escapeHTML(url)}#t=0.5" 
        preload="metadata" 
        muted 
        playsinline 
        class="w-full h-full object-cover pointer-events-none">
      </video>
    `;
  }

  // 4. Google Drive
  const gdriveMatch = url.match(/drive\.google\.com\/(?:file\/d\/|open\?id=)([a-zA-Z0-9_-]+)/);
  if (gdriveMatch) {
    const fileId = gdriveMatch[1];
    return `
      <img 
        src="https://drive.google.com/thumbnail?id=${fileId}&sz=w600" 
        alt="${escapeHTML(video.titulo)}" 
        loading="lazy" 
        class="w-full h-full object-cover"
        onerror="this.style.display='none'; this.nextElementSibling.style.display='flex';"
      >
      <div style="display:none;" class="w-full h-full bg-gradient-to-tr from-slate-900 to-indigo-950 items-center justify-center">
        <i data-lucide="video" class="w-8 h-8 text-slate-500"></i>
      </div>
    `;
  }

  // 5. Fallback decorativo según género
  const genreMeta = GENRE_CONFIG[video.ritmo] || { icon: '💃', colorHex: '#ec4899' };
  return `
    <div class="w-full h-full bg-gradient-to-br from-slate-900 via-[#161d2e] to-slate-950 flex flex-col items-center justify-center gap-1.5 p-4 text-center">
      <span class="text-3xl">${genreMeta.icon}</span>
      <span class="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">${escapeHTML(video.ritmo)}</span>
    </div>
  `;
}

/**
 * Genera el HTML de una tarjeta de clase para móvil con miniatura y descripción breve debajo
 */
function createClassCardHTML(video) {
  const genreMeta = GENRE_CONFIG[video.ritmo] || {
    badgeClass: 'bg-white/10 text-white',
    icon: '💃',
    colorHex: '#ffffff'
  };

  const studioMeta = STUDIOS_DATA[video.estudio] || {
    badgeClass: 'text-slate-300 bg-white/5 border-white/10',
    dotColor: '#94a3b8'
  };

  const isMastered = state.masteredIds.has(video.id);
  const formattedDate = formatReadableDate(video.fecha);
  const figures = (video.figuras || []).slice(0, 3);
  const extraFiguresCount = (video.figuras || []).length - figures.length;
  const thumbnailHTML = getThumbnailHTML(video);
  const briefDesc = video.descripcion || video.notas || 'Secuencia practicada en clase.';

  return `
    <article 
      data-id="${video.id}" 
      class="card-dance bg-[#121826] border border-white/10 rounded-2xl p-3 sm:p-4 cursor-pointer hover:border-white/20 hover:bg-[#151c2d] active:scale-[0.99] transition-all relative overflow-hidden group shadow-lg shadow-black/20"
    >
      <!-- Indicador lateral sutil de color según ritmo -->
      <div class="absolute left-0 top-0 bottom-0 w-1" style="background-color: ${genreMeta.colorHex}"></div>

      <!-- Cabecera de la tarjeta: Ritmo, Estudio, Fecha y Estado -->
      <div class="flex items-center justify-between gap-2 mb-2.5">
        <div class="flex items-center gap-1.5 flex-wrap">
          <span class="px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${genreMeta.badgeClass} flex items-center gap-1">
            <span>${genreMeta.icon}</span>
            <span>${video.ritmo}</span>
          </span>

          ${video.estudio ? `
            <span class="inline-flex items-center gap-1 text-[10px] font-medium px-2 py-0.5 rounded-md border ${studioMeta.badgeClass}">
              <span class="w-1.5 h-1.5 rounded-full" style="background-color: ${studioMeta.dotColor}"></span>
              <span>${escapeHTML(video.estudio)}</span>
            </span>
          ` : ''}
        </div>

        <div class="flex items-center gap-1.5">
          <span class="text-xs text-slate-400 flex items-center gap-1">
            <i data-lucide="calendar" class="w-3.5 h-3.5 text-slate-500"></i>
            ${formattedDate}
          </span>

          <!-- Botón editar directo en la tarjeta -->
          <button class="btn-card-edit p-1 rounded-md text-slate-400 hover:text-amber-300 hover:bg-white/10 transition-colors" data-id="${video.id}" title="Editar información de la clase">
            <i data-lucide="pencil" class="w-3.5 h-3.5"></i>
          </button>

          <!-- Botón borrar directo en la tarjeta -->
          <button class="btn-card-delete p-1 rounded-md text-slate-400 hover:text-rose-400 hover:bg-rose-500/15 transition-colors" data-id="${video.id}" title="Eliminar clase">
            <i data-lucide="trash-2" class="w-3.5 h-3.5"></i>
          </button>

          <!-- Estado: Dominada o Pendiente -->
          ${isMastered 
            ? `<span class="inline-flex items-center gap-1 text-[10px] font-semibold text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-full border border-emerald-500/20" title="Dominada">
                <i data-lucide="check" class="w-3 h-3"></i>
               </span>`
            : `<span class="inline-flex items-center gap-1 text-[10px] font-medium text-amber-400/80 bg-amber-500/10 px-2 py-0.5 rounded-full border border-amber-500/20" title="Por repasar">
                <i data-lucide="clock" class="w-3 h-3"></i>
               </span>`
          }
        </div>
      </div>

      <!-- MINIATURA DEL VIDEO -->
      <div class="video-thumbnail-box relative w-full aspect-video rounded-xl overflow-hidden bg-black/80 border border-white/5 shadow-inner mb-3 group-hover:border-white/20 transition-all">
        ${thumbnailHTML}
        
        <!-- Sombreado inferior de contraste -->
        <div class="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent pointer-events-none"></div>

        <!-- Botón flotante Play central -->
        <div class="absolute inset-0 flex items-center justify-center pointer-events-none">
          <div class="w-11 h-11 rounded-full bg-black/60 backdrop-blur-md border border-white/25 flex items-center justify-center text-white shadow-xl group-hover:scale-110 group-hover:bg-rose-500/90 group-hover:border-rose-400 transition-all duration-200">
            <i data-lucide="play" class="w-5 h-5 fill-current ml-0.5"></i>
          </div>
        </div>

        <!-- Nivel en la esquina inferior izquierda -->
        <div class="absolute bottom-2 left-2.5 pointer-events-none flex items-center gap-1.5">
          <span class="px-2 py-0.5 rounded-md bg-black/75 backdrop-blur-sm text-[10px] font-semibold text-slate-200 border border-white/10">
            ${video.nivel || 'Intermedio'}
          </span>
        </div>
      </div>

      <!-- TÍTULO DE LA COMBINACIÓN -->
      <h3 class="text-sm sm:text-base font-bold text-white mb-1.5 leading-snug group-hover:text-rose-300 transition-colors">
        ${escapeHTML(video.titulo)}
      </h3>

      <!-- DESCRIPCIÓN BREVE DEBAJO DE LA MINIATURA -->
      <p class="text-xs text-slate-300/90 leading-relaxed line-clamp-2 mb-2.5 font-normal">
        ${escapeHTML(briefDesc)}
      </p>

      <!-- Figuras / Pasos (Pills) -->
      ${figures.length > 0 ? `
        <div class="flex flex-wrap gap-1.5 mb-2.5">
          ${figures.map(f => `
            <span class="text-[10px] bg-white/5 text-slate-300 px-2 py-0.5 rounded-md border border-white/5">
              ${escapeHTML(f)}
            </span>
          `).join('')}
          ${extraFiguresCount > 0 ? `
            <span class="text-[10px] text-slate-500 px-1 py-0.5">+${extraFiguresCount} más</span>
          ` : ''}
        </div>
      ` : ''}

      <!-- Pie de la tarjeta: Profesor y Botón de reproducción -->
      <div class="flex items-center justify-between pt-2 border-t border-white/5 text-xs text-slate-400">
        <div class="flex items-center gap-1.5 truncate pr-2">
          <i data-lucide="user" class="w-3.5 h-3.5 text-slate-500"></i>
          <span class="truncate">Prof. ${video.profesor ? escapeHTML(video.profesor) : 'Instructor'}</span>
        </div>

        <div class="flex items-center gap-1 text-rose-400 font-semibold text-xs flex-shrink-0 group-hover:translate-x-0.5 transition-transform">
          <span>Ver clase</span>
          <i data-lucide="chevron-right" class="w-4 h-4 text-rose-400"></i>
        </div>
      </div>
    </article>
  `;
}

// ========================================================
// REPRODUCTOR DE PRÁCTICA (MODAL, MODO ESPEJO Y VELOCIDAD)
// ========================================================

function openPlayer(video) {
  state.currentVideo = video;
  const modal = document.getElementById('player-modal');
  const titleEl = document.getElementById('player-title');
  const badgeEl = document.getElementById('player-badge');
  const studioEl = document.getElementById('player-studio');
  const dateEl = document.getElementById('player-date');
  const teacherEl = document.getElementById('player-teacher');
  const stepsEl = document.getElementById('player-steps');
  const notesEl = document.getElementById('player-notes');
  const videoWrapper = document.getElementById('video-wrapper');

  // Metadatos de ritmo
  const genreMeta = GENRE_CONFIG[video.ritmo] || {
    badgeClass: 'bg-white/10 text-white',
    icon: '💃'
  };

  badgeEl.className = `px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${genreMeta.badgeClass}`;
  badgeEl.textContent = `${genreMeta.icon} ${video.ritmo}`;

  // Metadatos de estudio y profesor
  studioEl.textContent = video.estudio || 'Estudio de Baile';
  titleEl.textContent = video.titulo;
  dateEl.textContent = formatReadableDate(video.fecha);
  teacherEl.textContent = `Prof. ${video.profesor || 'Instructor'} • Nivel ${video.nivel || 'Intermedio'}`;

  // Descripción breve en el reproductor
  const descEl = document.getElementById('player-description');
  if (descEl) {
    if (video.descripcion) {
      descEl.textContent = video.descripcion;
      descEl.classList.remove('hidden');
    } else {
      descEl.classList.add('hidden');
    }
  }

  // Pasos y figuras
  if (video.figuras && video.figuras.length > 0) {
    stepsEl.innerHTML = video.figuras.map((step, idx) => `
      <span class="bg-white/10 text-slate-200 text-xs px-2.5 py-1 rounded-lg border border-white/10 flex items-center gap-1.5">
        <strong class="text-rose-400 text-[10px]">${idx + 1}.</strong> ${escapeHTML(step)}
      </span>
    `).join('');
  } else {
    stepsEl.innerHTML = '<span class="text-slate-500 text-xs italic">No hay desglose de figuras para esta clase.</span>';
  }

  // Notas
  notesEl.textContent = video.notas || 'Sin notas técnicas añadidas para esta clase.';

  // Estado de dominio
  updateMasteredButtonState(video.id);

  // Inyectar reproductor de video adaptativo
  embedVideo(video.videoUrl, videoWrapper);

  // Restablecer velocidad a 1.0x
  setPlaybackSpeed(1.0);

  // Restablecer o conservar estado de espejo
  applyMirrorState();

  // Abrir modal
  modal.classList.remove('hidden');
  document.body.classList.add('overflow-hidden');

  if (window.lucide) {
    window.lucide.createIcons();
  }
}

function closePlayer() {
  const modal = document.getElementById('player-modal');
  const videoWrapper = document.getElementById('video-wrapper');
  
  // Limpiar iframe/video para detener reproducción
  videoWrapper.innerHTML = '';
  modal.classList.add('hidden');
  document.body.classList.remove('overflow-hidden');
  state.currentVideo = null;
}

/**
 * Convierte enlaces comunes (Archivos locales, Google Drive, OneDrive, YouTube) en embebibles
 */
function embedVideo(rawUrl, container) {
  if (!rawUrl) {
    container.innerHTML = '<div class="p-8 text-center text-xs text-slate-400">Enlace de video no proporcionado.</div>';
    return;
  }

  const url = rawUrl.trim();

  // 1. Video Local, blob URL o directo MP4 / WebM / MOV
  if (url.startsWith('blob:') || url.match(/\.(mp4|webm|mov)(\?.*)?$/i) || url.startsWith('videos/')) {
    container.innerHTML = `
      <video 
        id="native-dance-video"
        controls 
        playsinline 
        class="w-full h-full object-contain absolute inset-0 bg-black">
        <source src="${url}" type="video/mp4">
        Tu navegador no soporta el reproductor de video.
      </video>
    `;
    const videoEl = container.querySelector('#native-dance-video');
    if (videoEl) {
      videoEl.playbackRate = state.playbackSpeed;
    }
    return;
  }

  // 2. YouTube (youtube.com o youtu.be)
  const ytMatch = url.match(/(?:youtu\.be\/|youtube\.com\/(?:embed\/|v\/|watch\?v=|watch\?.+&v=))([\w-]{11})/);
  if (ytMatch) {
    const videoId = ytMatch[1];
    container.innerHTML = `
      <iframe 
        src="https://www.youtube-nocookie.com/embed/${videoId}?enablejsapi=1&rel=0&playsinline=1" 
        title="Reproductor de YouTube" 
        class="w-full h-full border-0 absolute inset-0" 
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" 
        allowfullscreen>
      </iframe>
    `;
    return;
  }

  // 3. Google Drive (drive.google.com)
  const gdriveMatch = url.match(/drive\.google\.com\/(?:file\/d\/|open\?id=)([a-zA-Z0-9_-]+)/);
  if (gdriveMatch) {
    const fileId = gdriveMatch[1];
    const previewUrl = `https://drive.google.com/file/d/${fileId}/preview`;
    container.innerHTML = `
      <iframe 
        src="${previewUrl}" 
        title="Video en Google Drive" 
        class="w-full h-full border-0 absolute inset-0" 
        allow="autoplay" 
        allowfullscreen>
      </iframe>
    `;
    return;
  }

  // 4. OneDrive (onedrive.live.com / sharepoint)
  if (url.includes('onedrive.live.com') || url.includes('1drv.ms') || url.includes('sharepoint.com')) {
    container.innerHTML = `
      <iframe 
        src="${url}" 
        title="Video en OneDrive" 
        class="w-full h-full border-0 absolute inset-0" 
        allowfullscreen>
      </iframe>
    `;
    return;
  }

  // 5. Fallback general
  container.innerHTML = `
    <iframe 
      src="${url}" 
      title="Video de Práctica" 
      class="w-full h-full border-0 absolute inset-0" 
      allowfullscreen>
    </iframe>
  `;
}

/**
 * Control de velocidad de reproducción (0.5x, 0.75x, 1.0x)
 */
function setPlaybackSpeed(speed) {
  state.playbackSpeed = speed;
  const videoEl = document.getElementById('native-dance-video');
  if (videoEl) {
    videoEl.playbackRate = speed;
  }

  document.querySelectorAll('.speed-btn').forEach(btn => {
    const btnSpeed = parseFloat(btn.getAttribute('data-speed'));
    if (btnSpeed === speed) {
      btn.className = 'speed-btn px-2 py-1 rounded text-[11px] font-bold bg-white text-slate-900 shadow-sm';
    } else {
      btn.className = 'speed-btn px-2 py-1 rounded text-[11px] text-slate-300 hover:bg-white/10';
    }
  });
}

/**
 * Activa / Desactiva el Modo Espejo (Flip Horizontal)
 */
function toggleMirrorMode() {
  state.isMirrored = !state.isMirrored;
  applyMirrorState();
}

function applyMirrorState() {
  const videoWrapper = document.getElementById('video-wrapper');
  const statusLabel = document.getElementById('mirror-status');
  const btnMirror = document.getElementById('btn-toggle-mirror');

  if (state.isMirrored) {
    videoWrapper.classList.add('mirror-mode');
    statusLabel.textContent = 'ACTIVADO';
    statusLabel.className = 'text-amber-400 font-bold';
    btnMirror.classList.add('bg-amber-500/20', 'border', 'border-amber-500/40');
  } else {
    videoWrapper.classList.remove('mirror-mode');
    statusLabel.textContent = 'Desactivado';
    statusLabel.className = 'text-slate-400 font-normal';
    btnMirror.classList.remove('bg-amber-500/20', 'border', 'border-amber-500/40');
  }
}

/**
 * Alterna entre relación de aspecto 16:9 y 9:16 (vertical para videos de smartphone)
 */
function toggleAspectRatio() {
  state.isVertical = !state.isVertical;
  const videoWrapper = document.getElementById('video-wrapper');
  const aspectLabel = document.getElementById('aspect-label');

  if (state.isVertical) {
    videoWrapper.classList.remove('aspect-video-custom');
    videoWrapper.classList.add('aspect-vertical-custom');
    aspectLabel.textContent = '9:16 (Vertical)';
  } else {
    videoWrapper.classList.remove('aspect-vertical-custom');
    videoWrapper.classList.add('aspect-video-custom');
    aspectLabel.textContent = '16:9';
  }
}

/**
 * Marca o desmarca un video como "Dominada"
 */
function toggleMasteredCurrent() {
  if (!state.currentVideo) return;
  const id = state.currentVideo.id;
  
  if (state.masteredIds.has(id)) {
    state.masteredIds.delete(id);
  } else {
    state.masteredIds.add(id);
  }

  localStorage.setItem('dance_mastered_ids', JSON.stringify(Array.from(state.masteredIds)));
  updateMasteredButtonState(id);
  updateStats();
  renderClasses();
}

function updateMasteredButtonState(id) {
  const isMastered = state.masteredIds.has(id);
  const btn = document.getElementById('btn-toggle-mastered');
  const label = document.getElementById('mastered-label');

  if (isMastered) {
    btn.className = 'w-full py-2.5 rounded-xl font-semibold flex items-center justify-center gap-2 border border-emerald-500/40 bg-emerald-500/15 text-emerald-300 text-xs transition-all';
    label.textContent = '✓ Coreografía Dominada (Toca para desmarcar)';
  } else {
    btn.className = 'w-full py-2.5 rounded-xl font-semibold flex items-center justify-center gap-2 border border-white/10 bg-white/5 hover:bg-white/10 text-slate-300 text-xs transition-all';
    label.textContent = 'Marcar como coreografía dominada';
  }
}

// ========================================================
// FORMULARIO: REGISTRAR NUEVA CLASE
// ========================================================

function handleAddClassSubmit(e) {
  e.preventDefault();

  const editId = document.getElementById('form-edit-id').value.trim();
  const estudio = document.getElementById('form-studio').value;
  const fecha = document.getElementById('form-date').value;
  const ritmo = document.getElementById('form-genre').value;
  
  // Obtener profesor desde lista desplegable o campo personalizado
  const teacherSelect = document.getElementById('form-teacher');
  const teacherCustom = document.getElementById('form-teacher-custom');
  let profesor = teacherSelect ? teacherSelect.value : '';
  if (profesor === 'Otro...' && teacherCustom && teacherCustom.value.trim()) {
    profesor = teacherCustom.value.trim();
  } else if (profesor === 'Otro...') {
    profesor = 'Instructor';
  }

  const nivel = document.getElementById('form-level').value;
  const titulo = document.getElementById('form-title').value.trim();
  const descripcion = document.getElementById('form-desc') ? document.getElementById('form-desc').value.trim() : '';
  const rawUrl = document.getElementById('form-url').value.trim();
  const stepsInput = document.getElementById('form-steps').value.trim();
  const notas = document.getElementById('form-notes').value.trim();

  const figuras = stepsInput 
    ? stepsInput.split(',').map(s => s.trim()).filter(Boolean)
    : [];

  if (editId) {
    // MODO EDICIÓN: Actualizar clase existente
    const index = state.videos.findIndex(v => v.id === editId);
    if (index !== -1) {
      const updated = {
        ...state.videos[index],
        fecha,
        estudio: estudio === 'Otro' ? '' : estudio,
        profesor: profesor || 'Instructor',
        ritmo,
        titulo,
        descripcion,
        nivel,
        figuras,
        notas,
        videoUrl: rawUrl,
        tipoVideo: detectVideoType(rawUrl)
      };
      state.videos[index] = updated;

      // Actualizar en LocalStorage
      const customIdx = state.customVideos.findIndex(v => v.id === editId);
      if (customIdx !== -1) {
        state.customVideos[customIdx] = updated;
      } else {
        state.customVideos.push(updated);
      }
      localStorage.setItem('dance_custom_videos', JSON.stringify(state.customVideos));

      // Si el reproductor estaba abierto con esta clase, refrescarlo
      if (state.currentVideo && state.currentVideo.id === editId) {
        openPlayer(updated);
      }
    }
  } else {
    // MODO CREACIÓN: Registrar nueva clase
    const id = `${fecha}-${ritmo.toLowerCase().replace(/\s+/g, '-')}-${Date.now().toString().slice(-4)}`;
    const newClass = {
      id,
      fecha,
      estudio: estudio === 'Otro' ? '' : estudio,
      profesor: profesor || 'Instructor',
      ritmo,
      titulo,
      descripcion,
      nivel,
      figuras,
      notas,
      videoUrl: rawUrl,
      tipoVideo: detectVideoType(rawUrl)
    };

    state.videos.unshift(newClass);
    state.customVideos.unshift(newClass);
    localStorage.setItem('dance_custom_videos', JSON.stringify(state.customVideos));
    openPlayer(newClass);
  }

  // Reset y cerrar modal
  closeAddModal();
  updateStats();
  renderClasses();
}

/**
 * Abre el diálogo de confirmación para eliminar una clase
 */
function promptDeleteClass(videoId) {
  if (!videoId) return;
  state.deletingId = videoId;
  const video = state.videos.find(v => v.id === videoId);
  const title = video ? `"${video.titulo}"` : 'esta clase';

  const msgEl = document.getElementById('delete-modal-msg');
  if (msgEl) {
    msgEl.innerHTML = `¿Seguro que deseas eliminar <strong>${escapeHTML(title)}</strong> de tu videoteca? Esta acción removerá la clase de tu catálogo.`;
  }

  const deleteModal = document.getElementById('delete-modal');
  if (deleteModal) {
    deleteModal.classList.remove('hidden');
    document.body.classList.add('overflow-hidden');
  }
  if (window.lucide) window.lucide.createIcons();
}

/**
 * Cierra el modal de confirmación de eliminación
 */
function closeDeleteModal() {
  const deleteModal = document.getElementById('delete-modal');
  if (deleteModal) {
    deleteModal.classList.add('hidden');
    document.body.classList.remove('overflow-hidden');
  }
  state.deletingId = null;
}

/**
 * Ejecuta la eliminación confirmada de la clase
 */
function confirmDeleteClass() {
  const id = state.deletingId;
  if (!id) return;

  // 1. Eliminar de la lista en memoria
  state.videos = state.videos.filter(v => v.id !== id);

  // 2. Eliminar de LocalStorage (customVideos)
  state.customVideos = state.customVideos.filter(v => v.id !== id);
  localStorage.setItem('dance_custom_videos', JSON.stringify(state.customVideos));

  // 3. Registrar en lista de eliminados para que no reaparezca de data/videos.json
  const deletedIds = JSON.parse(localStorage.getItem('dance_deleted_ids') || '[]');
  if (!deletedIds.includes(id)) {
    deletedIds.push(id);
    localStorage.setItem('dance_deleted_ids', JSON.stringify(deletedIds));
  }

  // 4. Si el reproductor estaba abierto con este video, cerrarlo
  if (state.currentVideo && state.currentVideo.id === id) {
    closePlayer();
  }

  // 5. Cerrar modal de edición si estaba abierto
  closeAddModal();
  closeDeleteModal();

  // 6. Actualizar contadores y tarjetas
  updateStats();
  renderClasses();
}

function detectVideoType(url) {
  if (url.startsWith('blob:')) return 'direct';
  if (url.includes('youtube.com') || url.includes('youtu.be')) return 'youtube';
  if (url.includes('drive.google.com')) return 'gdrive';
  if (url.includes('onedrive') || url.includes('1drv.ms') || url.includes('sharepoint')) return 'onedrive';
  return 'direct';
}

function resetFilePickerUI() {
  const fileInput = document.getElementById('form-video-file');
  if (fileInput) fileInput.value = '';
  const fileNameEl = document.getElementById('form-local-file-name');
  if (fileNameEl) { fileNameEl.textContent = ''; fileNameEl.classList.add('hidden'); }
  const hintEl = document.getElementById('form-url-hint');
  if (hintEl) hintEl.classList.remove('hidden');
}

function openAddModal() {
  document.getElementById('form-edit-id').value = '';
  document.getElementById('add-class-form').reset();
  resetFilePickerUI();
  
  const titleEl = document.getElementById('modal-form-title');
  if (titleEl) titleEl.textContent = 'Registrar Nueva Clase';

  const deleteBtn = document.getElementById('btn-delete-class');
  if (deleteBtn) deleteBtn.classList.add('hidden');

  const submitBtn = document.getElementById('btn-submit-form');
  if (submitBtn) submitBtn.textContent = 'Guardar en mi catálogo';

  setDefaultFormDate();
  syncStudioFormDefaults();

  document.getElementById('add-modal').classList.remove('hidden');
  document.body.classList.add('overflow-hidden');
  if (window.lucide) window.lucide.createIcons();
}

function openEditModal(video) {
  if (!video) return;
  resetFilePickerUI();

  document.getElementById('form-edit-id').value = video.id;
  document.getElementById('form-studio').value = video.estudio || 'Otro';
  syncStudioFormDefaults(video.profesor);

  document.getElementById('form-date').value = video.fecha || '';
  document.getElementById('form-genre').value = video.ritmo || 'Bachata';
  document.getElementById('form-level').value = video.nivel || 'Intermedio';
  document.getElementById('form-title').value = video.titulo || '';
  document.getElementById('form-desc').value = video.descripcion || '';
  document.getElementById('form-url').value = video.videoUrl || '';
  document.getElementById('form-steps').value = (video.figuras || []).join(', ');
  document.getElementById('form-notes').value = video.notas || '';

  const titleEl = document.getElementById('modal-form-title');
  if (titleEl) titleEl.textContent = 'Editar Información de la Clase';

  const deleteBtn = document.getElementById('btn-delete-class');
  if (deleteBtn) deleteBtn.classList.remove('hidden');

  const submitBtn = document.getElementById('btn-submit-form');
  if (submitBtn) submitBtn.textContent = 'Guardar Cambios';

  document.getElementById('add-modal').classList.remove('hidden');
  document.body.classList.add('overflow-hidden');
  if (window.lucide) window.lucide.createIcons();
}

function closeAddModal() {
  document.getElementById('add-modal').classList.add('hidden');
  document.body.classList.remove('overflow-hidden');
}

function syncStudioFormDefaults(teacherToSelect = null) {
  const studioSelect = document.getElementById('form-studio');
  const teacherSelect = document.getElementById('form-teacher');
  const customTeacherInput = document.getElementById('form-teacher-custom');
  const genreSelect = document.getElementById('form-genre');

  const selectedStudio = studioSelect.value;
  const studioInfo = STUDIOS_DATA[selectedStudio];

  let teacherOptions = [];
  if (studioInfo && studioInfo.listaProfesores) {
    teacherOptions = [...studioInfo.listaProfesores];
  } else {
    teacherOptions = ['Instructor'];
  }

  // Si se pasa un profesor que no esté en la lista predefinida y no sea 'Otro...'
  if (teacherToSelect && !teacherOptions.includes(teacherToSelect) && teacherToSelect !== 'Otro...') {
    teacherOptions.push(teacherToSelect);
  }

  teacherOptions.push('Otro...');

  teacherSelect.innerHTML = teacherOptions.map(t => {
    return `<option value="${escapeHTML(t)}">${escapeHTML(t)}</option>`;
  }).join('');

  // Asignar selección
  if (teacherToSelect && teacherOptions.includes(teacherToSelect)) {
    teacherSelect.value = teacherToSelect;
    if (customTeacherInput) {
      customTeacherInput.classList.add('hidden');
      customTeacherInput.value = '';
    }
  } else if (teacherToSelect && teacherToSelect !== 'Otro...') {
    teacherSelect.value = 'Otro...';
    if (customTeacherInput) {
      customTeacherInput.value = teacherToSelect;
      customTeacherInput.classList.remove('hidden');
    }
  } else {
    teacherSelect.value = teacherOptions[0];
    if (customTeacherInput) {
      customTeacherInput.classList.add('hidden');
      customTeacherInput.value = '';
    }
  }

  // En modo creación, pre-seleccionar el primer ritmo característico
  const isEditing = Boolean(document.getElementById('form-edit-id').value);
  if (!isEditing && studioInfo && studioInfo.ritmos && studioInfo.ritmos.length > 0) {
    genreSelect.value = studioInfo.ritmos[0];
  }
}

function openExportModal() {
  const jsonPreview = document.getElementById('json-preview');
  jsonPreview.value = JSON.stringify(state.videos, null, 2);
  document.getElementById('export-modal').classList.remove('hidden');
}

function closeExportModal() {
  document.getElementById('export-modal').classList.add('hidden');
}

function copyExportJson() {
  const jsonPreview = document.getElementById('json-preview');
  jsonPreview.select();
  navigator.clipboard.writeText(jsonPreview.value).then(() => {
    const copyBtn = document.getElementById('btn-copy-json');
    const originalText = copyBtn.innerHTML;
    copyBtn.innerHTML = '<span>¡Copiado al portapapeles! ✓</span>';
    setTimeout(() => {
      copyBtn.innerHTML = originalText;
    }, 2000);
  });
}

// ========================================================
// CONTADORES Y EVENT LISTENERS
// ========================================================

function updateStats() {
  const total = state.videos.length;
  const mastered = state.masteredIds.size;
  const counterEl = document.getElementById('stats-counter');
  
  if (counterEl) {
    counterEl.textContent = `${total} clases registradas • ${mastered} dominadas`;
  }

  // Contadores por género
  const counts = { all: total, Bachata: 0, Cumbia: 0, 'Salsa Cubana': 0, 'Salsa Lineal': 0 };
  state.videos.forEach(v => {
    if (counts[v.ritmo] !== undefined) {
      counts[v.ritmo]++;
    }
  });

  const countAll = document.getElementById('count-all');
  const countBachata = document.getElementById('count-bachata');
  const countCumbia = document.getElementById('count-cumbia');
  const countCubana = document.getElementById('count-cubana');
  const countLineal = document.getElementById('count-lineal');

  if (countAll) countAll.textContent = counts.all;
  if (countBachata) countBachata.textContent = counts['Bachata'];
  if (countCumbia) countCumbia.textContent = counts['Cumbia'];
  if (countCubana) countCubana.textContent = counts['Salsa Cubana'];
  if (countLineal) countLineal.textContent = counts['Salsa Lineal'];
}

function setupEventListeners() {
  // 0. File picker para seleccionar video desde el celular
  const videoFileInput = document.getElementById('form-video-file');
  if (videoFileInput) {
    videoFileInput.addEventListener('change', (e) => {
      const file = e.target.files[0];
      if (!file) return;

      // Crear URL temporal de blob para reproducción en esta sesión
      const blobUrl = URL.createObjectURL(file);
      const urlField = document.getElementById('form-url');
      if (urlField) urlField.value = blobUrl;

      // Mostrar nombre del archivo elegido
      const fileNameEl = document.getElementById('form-local-file-name');
      if (fileNameEl) {
        fileNameEl.textContent = `📱 Archivo seleccionado: ${file.name}`;
        fileNameEl.classList.remove('hidden');
      }
      // Ocultar hint original
      const hintEl = document.getElementById('form-url-hint');
      if (hintEl) hintEl.classList.add('hidden');
    });
  }

  // 1. Selector de Estudio de Baile (Pills)
  const studioHint = document.getElementById('active-studio-hint');
  document.querySelectorAll('.filter-studio-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.filter-studio-btn').forEach(b => {
        b.classList.remove('active', 'bg-white', 'text-slate-900');
        b.classList.add('bg-[#121826]', 'text-slate-300');
      });
      btn.classList.add('active', 'bg-white', 'text-slate-900');
      btn.classList.remove('bg-[#121826]', 'text-slate-300');

      const studio = btn.getAttribute('data-studio');
      state.selectedStudio = studio;
      if (studioHint) {
        studioHint.textContent = studio === 'all' ? 'Todos los estudios' : studio;
      }
      renderClasses();
    });
  });

  // 2. Selector de Ritmo (Pills)
  document.querySelectorAll('.filter-genre-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.filter-genre-btn').forEach(b => {
        b.classList.remove('active', 'bg-white', 'text-slate-900');
        b.classList.add('bg-[#121826]', 'text-slate-300');
      });
      btn.classList.add('active', 'bg-white', 'text-slate-900');
      btn.classList.remove('bg-[#121826]', 'text-slate-300');

      state.selectedGenre = btn.getAttribute('data-genre');
      renderClasses();
    });
  });

  // 3. Buscador de texto
  const searchInput = document.getElementById('search-input');
  const clearSearchBtn = document.getElementById('clear-search');

  searchInput.addEventListener('input', (e) => {
    state.searchQuery = e.target.value;
    if (state.searchQuery.trim() !== '') {
      clearSearchBtn.classList.remove('hidden');
    } else {
      clearSearchBtn.classList.add('hidden');
    }
    renderClasses();
  });

  clearSearchBtn.addEventListener('click', () => {
    searchInput.value = '';
    state.searchQuery = '';
    clearSearchBtn.classList.add('hidden');
    renderClasses();
  });

  // 4. Orden cronológico
  document.getElementById('sort-order').addEventListener('change', (e) => {
    state.sortOrder = e.target.value;
    renderClasses();
  });

  // 5. Filtro por estado (Todos, Por repasar, Dominadas)
  const statusBtns = [
    { id: 'filter-status-all', val: 'all' },
    { id: 'filter-status-pending', val: 'pending' },
    { id: 'filter-status-mastered', val: 'mastered' }
  ];
  statusBtns.forEach(item => {
    const el = document.getElementById(item.id);
    el.addEventListener('click', () => {
      statusBtns.forEach(b => {
        const btnEl = document.getElementById(b.id);
        btnEl.className = 'px-2 py-0.5 rounded text-[11px] font-medium text-slate-400 hover:text-white';
      });
      el.className = 'px-2 py-0.5 rounded text-[11px] font-medium bg-white/10 text-white';
      state.selectedStatus = item.val;
      renderClasses();
    });
  });

  // 6. Controles del reproductor
  document.getElementById('btn-close-player').addEventListener('click', closePlayer);
  document.getElementById('btn-toggle-mirror').addEventListener('click', toggleMirrorMode);
  document.getElementById('btn-toggle-aspect').addEventListener('click', toggleAspectRatio);
  document.getElementById('btn-toggle-mastered').addEventListener('click', toggleMasteredCurrent);

  // Botón Editar dentro del reproductor
  const btnEditPlayer = document.getElementById('btn-edit-player');
  if (btnEditPlayer) {
    btnEditPlayer.addEventListener('click', () => {
      if (state.currentVideo) {
        openEditModal(state.currentVideo);
      }
    });
  }

  // Botón Eliminar dentro del reproductor
  const btnDeletePlayer = document.getElementById('btn-delete-player');
  if (btnDeletePlayer) {
    btnDeletePlayer.addEventListener('click', () => {
      if (state.currentVideo) {
        promptDeleteClass(state.currentVideo.id);
      }
    });
  }

  // Botones de velocidad de reproducción
  document.querySelectorAll('.speed-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const speed = parseFloat(btn.getAttribute('data-speed'));
      setPlaybackSpeed(speed);
    });
  });

  // Cerrar modal al tocar fondo
  document.getElementById('player-modal').addEventListener('click', (e) => {
    if (e.target === e.currentTarget) closePlayer();
  });

  // 7. Controles de formulario Agregar / Editar Clase
  document.getElementById('btn-open-add').addEventListener('click', openAddModal);
  document.getElementById('btn-close-add').addEventListener('click', closeAddModal);
  document.getElementById('btn-delete-class').addEventListener('click', () => {
    const editId = document.getElementById('form-edit-id').value.trim();
    if (editId) {
      promptDeleteClass(editId);
    }
  });
  document.getElementById('form-studio').addEventListener('change', () => syncStudioFormDefaults());

  // Selector de profesor y campo personalizado
  const teacherSelect = document.getElementById('form-teacher');
  if (teacherSelect) {
    teacherSelect.addEventListener('change', () => {
      const customTeacherInput = document.getElementById('form-teacher-custom');
      if (customTeacherInput) {
        if (teacherSelect.value === 'Otro...') {
          customTeacherInput.classList.remove('hidden');
          customTeacherInput.focus();
        } else {
          customTeacherInput.classList.add('hidden');
          customTeacherInput.value = '';
        }
      }
    });
  }

  document.getElementById('add-modal').addEventListener('click', (e) => {
    if (e.target === e.currentTarget) closeAddModal();
  });
  document.getElementById('add-class-form').addEventListener('submit', handleAddClassSubmit);

  // 8. Controles de confirmación para eliminar
  const btnCancelDelete = document.getElementById('btn-cancel-delete');
  if (btnCancelDelete) {
    btnCancelDelete.addEventListener('click', closeDeleteModal);
  }

  const btnConfirmDelete = document.getElementById('btn-confirm-delete');
  if (btnConfirmDelete) {
    btnConfirmDelete.addEventListener('click', confirmDeleteClass);
  }

  const deleteModal = document.getElementById('delete-modal');
  if (deleteModal) {
    deleteModal.addEventListener('click', (e) => {
      if (e.target === e.currentTarget) closeDeleteModal();
    });
  }

  // 9. Modal de exportar JSON
  document.getElementById('btn-export-json').addEventListener('click', openExportModal);
  document.getElementById('btn-close-export').addEventListener('click', closeExportModal);
  document.getElementById('btn-copy-json').addEventListener('click', copyExportJson);
  document.getElementById('export-modal').addEventListener('click', (e) => {
    if (e.target === e.currentTarget) closeExportModal();
  });
}

// ========================================================
// UTILIDADES
// ========================================================

function setDefaultFormDate() {
  const dateInput = document.getElementById('form-date');
  if (dateInput) {
    const today = new Date().toISOString().split('T')[0];
    dateInput.value = today;
  }
}

function formatReadableDate(dateString) {
  if (!dateString) return '';
  try {
    const parts = dateString.split('-');
    if (parts.length === 3) {
      const year = parseInt(parts[0], 10);
      const month = parseInt(parts[1], 10) - 1;
      const day = parseInt(parts[2], 10);
      const date = new Date(year, month, day);
      return date.toLocaleDateString('es-ES', {
        day: 'numeric',
        month: 'short',
        year: 'numeric'
      });
    }
    return dateString;
  } catch (e) {
    return dateString;
  }
}

function escapeHTML(str) {
  if (!str) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}
