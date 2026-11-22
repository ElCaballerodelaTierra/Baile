/**
 * CoreoBaile - Catálogo y Práctica de Coreografías
 * Optimizado para móvil y GitHub Pages
 */

// Estado global de la aplicación
const state = {
  videos: [],
  selectedGenre: 'all',
  selectedStatus: 'all', // 'all', 'pending', 'mastered'
  searchQuery: '',
  sortOrder: 'desc', // 'desc' (recientes primero) o 'asc'
  currentVideo: null,
  isMirrored: false,
  isVertical: false,
  masteredIds: new Set(JSON.parse(localStorage.getItem('dance_mastered_ids') || '[]')),
  customVideos: JSON.parse(localStorage.getItem('dance_custom_videos') || '[]')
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

// ========================================================
// INICIALIZACIÓN
// ========================================================
document.addEventListener('DOMContentLoaded', async () => {
  setupEventListeners();
  setDefaultFormDate();
  await loadVideos();
});

/**
 * Carga los vídeos desde data/videos.json combinados con los añadidos localmente
 */
async function loadVideos() {
  try {
    const response = await fetch('data/videos.json');
    if (!response.ok) {
      throw new Error(`HTTP error: ${response.status}`);
    }
    const baseVideos = await response.json();
    
    // Combinar con los guardados en LocalStorage (evitando duplicados por id)
    const combined = [...baseVideos];
    state.customVideos.forEach(custom => {
      if (!combined.some(v => v.id === custom.id)) {
        combined.push(custom);
      }
    });

    state.videos = combined;
  } catch (error) {
    console.warn('No se pudo cargar data/videos.json, usando videos de almacenamiento local o iniciales:', error);
    state.videos = state.customVideos.length > 0 ? state.customVideos : getFallbackVideos();
  }

  updateStats();
  renderClasses();
}

/**
 * Datos de respaldo en caso de apertura directa sin servidor web
 */
function getFallbackVideos() {
  return [
    {
      id: "2026-11-20-salsa-cubana",
      fecha: "2026-11-20",
      ritmo: "Salsa Cubana",
      titulo: "Enchufla con Dile que no y Sombrero",
      nivel: "Intermedio",
      profesor: "Profe Carlos",
      figuras: ["Paso Básico Cubano", "Enchufla Doble", "Dile que no", "Sombrero"],
      notas: "Marcar bien el tiempo 1. No bajar el codo en el Sombrero.",
      videoUrl: "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
      tipoVideo: "youtube"
    },
    {
      id: "2026-11-18-bachata",
      fecha: "2026-11-18",
      ritmo: "Bachata",
      titulo: "Onda corporal y preparación a giro doble",
      nivel: "Intermedio",
      profesor: "Laura y Marco",
      figuras: ["Paso Básico", "Onda de Pecho a Cadera", "Giro con cambio"],
      notas: "Disociación del pecho del 1 al tap del 4.",
      videoUrl: "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
      tipoVideo: "youtube"
    }
  ];
}

// ========================================================
// RENDERIZADO Y FILTRADO
// ========================================================

function renderClasses() {
  const container = document.getElementById('classes-container');
  const emptyState = document.getElementById('empty-state');
  
  // 1. Filtrar por ritmo
  let filtered = state.videos.filter(v => {
    if (state.selectedGenre === 'all') return true;
    return v.ritmo.toLowerCase() === state.selectedGenre.toLowerCase();
  });

  // 2. Filtrar por estado (dominada o por repasar)
  if (state.selectedStatus === 'mastered') {
    filtered = filtered.filter(v => state.masteredIds.has(v.id));
  } else if (state.selectedStatus === 'pending') {
    filtered = filtered.filter(v => !state.masteredIds.has(v.id));
  }

  // 3. Filtrar por búsqueda de texto
  if (state.searchQuery.trim() !== '') {
    const q = state.searchQuery.toLowerCase().trim();
    filtered = filtered.filter(v => {
      const titleMatch = v.titulo?.toLowerCase().includes(q);
      const notesMatch = v.notas?.toLowerCase().includes(q);
      const teacherMatch = v.profesor?.toLowerCase().includes(q);
      const figuresMatch = v.figuras?.some(f => f.toLowerCase().includes(q));
      const dateMatch = v.fecha?.includes(q);
      const genreMatch = v.ritmo?.toLowerCase().includes(q);
      return titleMatch || notesMatch || teacherMatch || figuresMatch || dateMatch || genreMatch;
    });
  }

  // 4. Ordenar por fecha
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

  // Agregar eventos de clic a las tarjetas
  container.querySelectorAll('.card-dance').forEach(card => {
    card.addEventListener('click', () => {
      const videoId = card.getAttribute('data-id');
      const item = state.videos.find(v => v.id === videoId);
      if (item) openPlayer(item);
    });
  });
}

/**
 * Genera el HTML de una tarjeta de clase para móvil
 */
function createClassCardHTML(video) {
  const genreMeta = GENRE_CONFIG[video.ritmo] || {
    badgeClass: 'bg-white/10 text-white',
    icon: '💃',
    colorHex: '#ffffff'
  };

  const isMastered = state.masteredIds.has(video.id);
  const formattedDate = formatReadableDate(video.fecha);
  const figures = (video.figuras || []).slice(0, 3);
  const extraFiguresCount = (video.figuras || []).length - figures.length;

  return `
    <article 
      data-id="${video.id}" 
      class="card-dance bg-[#121826] border border-white/10 rounded-2xl p-4 cursor-pointer hover:border-white/20 hover:bg-[#151c2d] active:scale-[0.99] transition-all relative overflow-hidden"
    >
      <!-- Indicador lateral sutil de color según ritmo -->
      <div class="absolute left-0 top-0 bottom-0 w-1" style="background-color: ${genreMeta.colorHex}"></div>

      <div class="flex items-start justify-between gap-3 mb-2">
        <div class="flex items-center gap-2 flex-wrap">
          <span class="px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${genreMeta.badgeClass} flex items-center gap-1">
            <span>${genreMeta.icon}</span>
            <span>${video.ritmo}</span>
          </span>

          <span class="text-xs text-slate-400 flex items-center gap-1">
            <i data-lucide="calendar" class="w-3.5 h-3.5 text-slate-500"></i>
            ${formattedDate}
          </span>
        </div>

        <!-- Estado: Dominada o Pendiente -->
        <div>
          ${isMastered 
            ? `<span class="inline-flex items-center gap-1 text-[10px] font-semibold text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-full border border-emerald-500/20">
                <i data-lucide="check" class="w-3 h-3"></i> Dominada
               </span>`
            : `<span class="inline-flex items-center gap-1 text-[10px] font-medium text-amber-400/80 bg-amber-500/10 px-2 py-0.5 rounded-full border border-amber-500/20">
                <i data-lucide="clock" class="w-3 h-3"></i> Repasar
               </span>`
          }
        </div>
      </div>

      <!-- Título de la clase/combinación -->
      <h3 class="text-sm sm:text-base font-bold text-white mb-2 leading-snug">
        ${escapeHTML(video.titulo)}
      </h3>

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
          <span class="truncate">${video.profesor ? escapeHTML(video.profesor) : 'Clase regular'}</span>
        </div>

        <div class="flex items-center gap-1 text-rose-400 font-semibold text-xs flex-shrink-0 group">
          <span>Practicar</span>
          <i data-lucide="play-circle" class="w-4 h-4 text-rose-400"></i>
        </div>
      </div>
    </article>
  `;
}

// ========================================================
// REPRODUCTOR DE PRÁCTICA (MODAL & MODO ESPEJO)
// ========================================================

function openPlayer(video) {
  state.currentVideo = video;
  const modal = document.getElementById('player-modal');
  const titleEl = document.getElementById('player-title');
  const badgeEl = document.getElementById('player-badge');
  const dateEl = document.getElementById('player-date');
  const teacherEl = document.getElementById('player-teacher');
  const stepsEl = document.getElementById('player-steps');
  const notesEl = document.getElementById('player-notes');
  const videoWrapper = document.getElementById('video-wrapper');
  const masteredBtn = document.getElementById('btn-toggle-mastered');

  // Metadatos
  const genreMeta = GENRE_CONFIG[video.ritmo] || {
    badgeClass: 'bg-white/10 text-white',
    icon: '💃'
  };

  badgeEl.className = `px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${genreMeta.badgeClass}`;
  badgeEl.textContent = `${genreMeta.icon} ${video.ritmo}`;

  titleEl.textContent = video.titulo;
  dateEl.textContent = formatReadableDate(video.fecha);
  teacherEl.textContent = video.profesor ? `${video.profesor} (${video.nivel || 'General'})` : (video.nivel || 'General');

  // Pasos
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

  // Actualizar botón de dominio
  updateMasteredButtonState(video.id);

  // Inyectar reproductor de video adaptativo
  embedVideo(video.videoUrl, videoWrapper);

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
 * Convierte enlaces comunes (Google Drive, OneDrive, YouTube, MP4) en embebibles
 */
function embedVideo(rawUrl, container) {
  if (!rawUrl) {
    container.innerHTML = '<div class="p-8 text-center text-xs text-slate-400">Enlace de video no proporcionado.</div>';
    return;
  }

  const url = rawUrl.trim();

  // 1. YouTube (youtube.com o youtu.be)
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

  // 2. Google Drive (drive.google.com)
  // Formatos habituales:
  // - https://drive.google.com/file/d/FILE_ID/view?usp=sharing
  // - https://drive.google.com/open?id=FILE_ID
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

  // 3. OneDrive (onedrive.live.com / sharepoint)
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

  // 4. Video MP4 / WebM directo
  if (url.match(/\.(mp4|webm|mov)(\?.*)?$/i)) {
    container.innerHTML = `
      <video 
        controls 
        playsinline 
        class="w-full h-full object-contain absolute inset-0 bg-black">
        <source src="${url}" type="video/mp4">
        Tu navegador no soporta el reproductor de video.
      </video>
    `;
    return;
  }

  // 5. Fallback general: si ya viene como enlace incrustable o genérico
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

  const fecha = document.getElementById('form-date').value;
  const ritmo = document.getElementById('form-genre').value;
  const titulo = document.getElementById('form-title').value.trim();
  const rawUrl = document.getElementById('form-url').value.trim();
  const stepsInput = document.getElementById('form-steps').value.trim();
  const profesor = document.getElementById('form-teacher').value.trim();
  const nivel = document.getElementById('form-level').value;
  const notas = document.getElementById('form-notes').value.trim();

  const figuras = stepsInput 
    ? stepsInput.split(',').map(s => s.trim()).filter(Boolean)
    : [];

  const id = `${fecha}-${ritmo.toLowerCase().replace(/\s+/g, '-')}-${Date.now().toString().slice(-4)}`;

  const newClass = {
    id,
    fecha,
    ritmo,
    titulo,
    nivel,
    profesor: profesor || 'Instructor',
    figuras,
    notas,
    videoUrl: rawUrl,
    tipoVideo: detectVideoType(rawUrl)
  };

  // Guardar en la lista en memoria y en LocalStorage
  state.videos.unshift(newClass);
  state.customVideos.unshift(newClass);
  localStorage.setItem('dance_custom_videos', JSON.stringify(state.customVideos));

  // Reset y cerrar modal
  e.target.reset();
  setDefaultFormDate();
  closeAddModal();
  updateStats();
  renderClasses();

  // Abrir directamente la clase recién guardada para probarla
  openPlayer(newClass);
}

function detectVideoType(url) {
  if (url.includes('youtube.com') || url.includes('youtu.be')) return 'youtube';
  if (url.includes('drive.google.com')) return 'gdrive';
  if (url.includes('onedrive') || url.includes('1drv.ms') || url.includes('sharepoint')) return 'onedrive';
  return 'direct';
}

function openAddModal() {
  document.getElementById('add-modal').classList.remove('hidden');
  document.body.classList.add('overflow-hidden');
}

function closeAddModal() {
  document.getElementById('add-modal').classList.add('hidden');
  document.body.classList.remove('overflow-hidden');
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
  // 1. Selector de ritmo (pills horizontales)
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

  // 2. Buscador de texto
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

  // 3. Orden cronológico
  document.getElementById('sort-order').addEventListener('change', (e) => {
    state.sortOrder = e.target.value;
    renderClasses();
  });

  // 4. Filtro por estado (Todos, Por repasar, Dominadas)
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

  // 5. Controles del reproductor
  document.getElementById('btn-close-player').addEventListener('click', closePlayer);
  document.getElementById('btn-toggle-mirror').addEventListener('click', toggleMirrorMode);
  document.getElementById('btn-toggle-aspect').addEventListener('click', toggleAspectRatio);
  document.getElementById('btn-toggle-mastered').addEventListener('click', toggleMasteredCurrent);

  // Cerrar modal al hacer click fuera del contenedor
  document.getElementById('player-modal').addEventListener('click', (e) => {
    if (e.target === e.currentTarget) closePlayer();
  });

  // 6. Controles de formulario Agregar Clase
  document.getElementById('btn-open-add').addEventListener('click', openAddModal);
  document.getElementById('btn-close-add').addEventListener('click', closeAddModal);
  document.getElementById('add-modal').addEventListener('click', (e) => {
    if (e.target === e.currentTarget) closeAddModal();
  });
  document.getElementById('add-class-form').addEventListener('submit', handleAddClassSubmit);

  // 7. Modal de exportar JSON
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
