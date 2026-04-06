/* ===== ADMIN DASHBOARD JS ===== */
const API = 'http://localhost:8080/api/movies';
let movies = [];
let filteredMovies = [];
let deleteTargetId = null;

/* ---- Auth Guard ---- */
(function checkAuth() {
  const admin = sessionStorage.getItem('mm_admin');
  if (!admin) { window.location.href = 'login.html'; return; }
  const { username } = JSON.parse(admin);
  document.getElementById('sidebarUser').innerHTML = `👤 ${username}`;
})();

/* ---- DOM ---- */
const tbody        = document.getElementById('moviesTableBody');
const adminSearch  = document.getElementById('adminSearch');
const movieForm    = document.getElementById('movieForm');
const formTitle    = document.getElementById('formTitle');
const saveBtn      = document.getElementById('saveBtn');
const cancelBtn    = document.getElementById('cancelBtn');
const confirmOverlay = document.getElementById('confirmOverlay');
const confirmYes   = document.getElementById('confirmYes');
const confirmNo    = document.getElementById('confirmNo');
const toast        = document.getElementById('adminToast');

/* ---- Init ---- */
loadMovies();
setupTabs();
setupSearch();
setupForm();
setupConfirm();

/* ===== API HELPERS ===== */
async function apiFetch(url, options = {}) {
  try {
    const r = await fetch(url, { headers: { 'Content-Type': 'application/json' }, ...options });
    if (!r.ok) throw new Error(`HTTP ${r.status}`);
    return r.json();
  } catch {
    return null;
  }
}

/* ===== LOAD MOVIES ===== */
async function loadMovies() {
  tbody.innerHTML = `<tr><td colspan="9" class="loading-cell"><div class="mini-spinner"></div></td></tr>`;
  const data = await apiFetch(API);
  movies = data || DEMO_MOVIES;
  filteredMovies = [...movies];
  updateStats();
  renderTable(filteredMovies);
}

/* ===== STATS ===== */
function updateStats() {
  document.getElementById('statTotal').textContent = movies.length;
  document.getElementById('statTrending').textContent = movies.filter(m => m.isTrending || m.is_trending).length;
  document.getElementById('statLatest').textContent = movies.filter(m => m.isLatest || m.is_latest).length;
  const avg = movies.length ? (movies.reduce((s, m) => s + (m.rating || 0), 0) / movies.length).toFixed(1) : '–';
  document.getElementById('statAvgRating').textContent = avg;
}

/* ===== RENDER TABLE ===== */
function renderTable(list) {
  if (!list.length) {
    tbody.innerHTML = `<tr><td colspan="9" class="no-data">No movies found</td></tr>`;
    return;
  }
  tbody.innerHTML = list.map(m => {
    const img = m.imageUrl || m.image_url || '';
    const trending = m.isTrending || m.is_trending;
    const latest = m.isLatest || m.is_latest;
    return `
    <tr data-id="${m.id}">
      <td><img class="table-poster" src="${img}" alt="${m.title}" onerror="this.src='https://via.placeholder.com/42x58/141414/E50914?text=?'"/></td>
      <td><div class="table-title" title="${m.title}">${m.title}</div></td>
      <td><span class="table-badge badge-genre-tbl">${m.genre}</span></td>
      <td><span class="table-badge badge-mood-tbl">${m.mood}</span></td>
      <td class="rating-cell">★ ${m.rating}</td>
      <td>${m.releaseYear || m.release_year || '—'}</td>
      <td>
        <button class="toggle-btn ${trending ? 'on' : ''}" data-toggle="trending" data-id="${m.id}" title="Toggle Trending"></button>
      </td>
      <td>
        <button class="toggle-btn green ${latest ? 'on' : ''}" data-toggle="latest" data-id="${m.id}" title="Toggle Latest"></button>
      </td>
      <td>
        <div class="action-btns">
          <button class="btn-edit" data-edit="${m.id}">Edit</button>
          <button class="btn-delete" data-del="${m.id}">Delete</button>
        </div>
      </td>
    </tr>`;
  }).join('');

  /* Toggle buttons */
  tbody.querySelectorAll('.toggle-btn').forEach(btn => {
    btn.addEventListener('click', () => handleToggle(btn));
  });
  /* Edit buttons */
  tbody.querySelectorAll('.btn-edit').forEach(btn => {
    btn.addEventListener('click', () => openEditForm(+btn.dataset.edit));
  });
  /* Delete buttons */
  tbody.querySelectorAll('.btn-delete').forEach(btn => {
    btn.addEventListener('click', () => confirmDelete(+btn.dataset.del));
  });
}

/* ===== TOGGLE TRENDING / LATEST ===== */
async function handleToggle(btn) {
  const id = +btn.dataset.id;
  const field = btn.dataset.toggle;
  const movie = movies.find(m => m.id === id);
  if (!movie) return;

  const isTrending = movie.isTrending || movie.is_trending;
  const isLatest   = movie.isLatest   || movie.is_latest;
  const updated = {
    ...movie,
    isTrending: field === 'trending' ? !isTrending : isTrending,
    isLatest:   field === 'latest'   ? !isLatest   : isLatest,
  };

  const result = await apiFetch(`${API}/${id}`, { method: 'PUT', body: JSON.stringify(mapToApi(updated)) });
  if (result) {
    Object.assign(movie, result);
  } else {
    // Demo fallback
    movie.isTrending = updated.isTrending;
    movie.isLatest   = updated.isLatest;
  }
  btn.classList.toggle('on');
  updateStats();
  showToast(`${field.charAt(0).toUpperCase() + field.slice(1)} updated!`, 'success');
}

/* ===== SEARCH ===== */
function setupSearch() {
  adminSearch.addEventListener('input', () => {
    const q = adminSearch.value.trim().toLowerCase();
    filteredMovies = q ? movies.filter(m => m.title.toLowerCase().includes(q) || m.genre.toLowerCase().includes(q)) : [...movies];
    renderTable(filteredMovies);
  });
}

/* ===== TABS ===== */
function setupTabs() {
  document.querySelectorAll('.nav-item[data-tab]').forEach(item => {
    item.addEventListener('click', e => {
      e.preventDefault();
      const tab = item.dataset.tab;
      document.querySelectorAll('.nav-item').forEach(n => n.classList.remove('active'));
      item.classList.add('active');
      document.querySelectorAll('.tab-content').forEach(t => t.classList.remove('active'));
      document.getElementById(`tab-${tab}`).classList.add('active');
      document.getElementById('dashTitle').textContent = tab === 'movies' ? 'Movie Management' : 'Add New Movie';
      document.getElementById('dashSub').textContent = tab === 'movies' ? 'Manage your movie catalog' : 'Add a new movie to the platform';
    });
  });
}

/* ===== FORM (ADD / EDIT) ===== */
function setupForm() {
  movieForm.addEventListener('submit', async e => {
    e.preventDefault();
    const id = document.getElementById('editId').value;
    const payload = getFormData();
    saveBtn.disabled = true;
    saveBtn.textContent = id ? 'Saving...' : 'Adding...';

    const url    = id ? `${API}/${id}` : API;
    const method = id ? 'PUT' : 'POST';

    const result = await apiFetch(url, { method, body: JSON.stringify(payload) });

    if (result) {
      if (id) {
        const idx = movies.findIndex(m => m.id === +id);
        if (idx !== -1) movies[idx] = result;
      } else {
        movies.unshift(result);
      }
      filteredMovies = [...movies];
    } else {
      // Demo fallback
      if (id) {
        const idx = movies.findIndex(m => m.id === +id);
        if (idx !== -1) movies[idx] = { ...movies[idx], ...payload, id: +id };
      } else {
        const newMovie = { ...payload, id: Date.now() };
        movies.unshift(newMovie);
      }
      filteredMovies = [...movies];
    }

    showToast(id ? 'Movie updated!' : 'Movie added!', 'success');
    resetForm();
    updateStats();
    renderTable(filteredMovies);
    switchToMoviesTab();

    saveBtn.disabled = false;
    saveBtn.textContent = 'Save Movie';
  });

  cancelBtn.addEventListener('click', () => {
    resetForm();
    switchToMoviesTab();
  });
}

function openEditForm(id) {
  const movie = movies.find(m => m.id === id);
  if (!movie) return;
  document.getElementById('editId').value = id;
  document.getElementById('fTitle').value  = movie.title || '';
  document.getElementById('fYear').value   = movie.releaseYear || movie.release_year || '';
  document.getElementById('fGenre').value  = movie.genre || '';
  document.getElementById('fMood').value   = movie.mood || '';
  document.getElementById('fRating').value = movie.rating || '';
  document.getElementById('fImage').value  = movie.imageUrl || movie.image_url || '';
  document.getElementById('fDesc').value   = movie.description || '';
  document.getElementById('fTrending').checked = !!(movie.isTrending || movie.is_trending);
  document.getElementById('fLatest').checked   = !!(movie.isLatest || movie.is_latest);
  formTitle.textContent = 'Edit Movie';
  saveBtn.textContent = 'Save Changes';
  switchToAddTab();
}

function getFormData() {
  return {
    title:       document.getElementById('fTitle').value.trim(),
    genre:       document.getElementById('fGenre').value,
    mood:        document.getElementById('fMood').value,
    rating:      parseFloat(document.getElementById('fRating').value),
    imageUrl:    document.getElementById('fImage').value.trim(),
    description: document.getElementById('fDesc').value.trim(),
    releaseYear: parseInt(document.getElementById('fYear').value) || null,
    isTrending:  document.getElementById('fTrending').checked,
    isLatest:    document.getElementById('fLatest').checked,
  };
}

function mapToApi(m) {
  return {
    title: m.title, genre: m.genre, mood: m.mood, rating: m.rating,
    imageUrl: m.imageUrl || m.image_url || '',
    description: m.description,
    releaseYear: m.releaseYear || m.release_year,
    isTrending: m.isTrending || m.is_trending || false,
    isLatest: m.isLatest || m.is_latest || false
  };
}

function resetForm() {
  movieForm.reset();
  document.getElementById('editId').value = '';
  formTitle.textContent = 'Add New Movie';
  saveBtn.textContent = 'Save Movie';
}

function switchToAddTab() {
  document.querySelectorAll('.tab-content').forEach(t => t.classList.remove('active'));
  document.getElementById('tab-add').classList.add('active');
  document.querySelectorAll('.nav-item').forEach(n => n.classList.remove('active'));
  document.querySelector('[data-tab="add"]').classList.add('active');
  document.getElementById('dashTitle').textContent = 'Edit Movie';
}

function switchToMoviesTab() {
  document.querySelectorAll('.tab-content').forEach(t => t.classList.remove('active'));
  document.getElementById('tab-movies').classList.add('active');
  document.querySelectorAll('.nav-item').forEach(n => n.classList.remove('active'));
  document.querySelector('[data-tab="movies"]').classList.add('active');
  document.getElementById('dashTitle').textContent = 'Movie Management';
}

/* ===== DELETE ===== */
function confirmDelete(id) {
  const movie = movies.find(m => m.id === id);
  document.getElementById('confirmMsg').textContent = `Delete "${movie?.title}"? This action cannot be undone.`;
  deleteTargetId = id;
  confirmOverlay.classList.add('open');
}

function setupConfirm() {
  confirmYes.addEventListener('click', async () => {
    confirmOverlay.classList.remove('open');
    if (!deleteTargetId) return;
    await apiFetch(`${API}/${deleteTargetId}`, { method: 'DELETE' });
    movies = movies.filter(m => m.id !== deleteTargetId);
    filteredMovies = filteredMovies.filter(m => m.id !== deleteTargetId);
    renderTable(filteredMovies);
    updateStats();
    showToast('Movie deleted.', 'error');
    deleteTargetId = null;
  });
  confirmNo.addEventListener('click', () => {
    confirmOverlay.classList.remove('open');
    deleteTargetId = null;
  });
  confirmOverlay.addEventListener('click', e => {
    if (e.target === confirmOverlay) { confirmOverlay.classList.remove('open'); deleteTargetId = null; }
  });
}

/* ===== TOAST ===== */
let toastTimeout;
function showToast(msg, type = 'success') {
  clearTimeout(toastTimeout);
  toast.textContent = msg;
  toast.className = `admin-toast show ${type}`;
  toastTimeout = setTimeout(() => toast.classList.remove('show'), 3000);
}

/* ===== DEMO DATA ===== */
const DEMO_MOVIES = [
  { id:1,  title:'Inception',            genre:'Sci-Fi',   mood:'Thriller', rating:9.0, imageUrl:'https://image.tmdb.org/t/p/w500/9gk7adHYeDvHkCSEqAvQNLV5Uge.jpg', description:'A thief who steals corporate secrets.', releaseYear:2010, isTrending:true,  isLatest:false },
  { id:2,  title:'The Dark Knight',      genre:'Action',   mood:'Action',   rating:9.0, imageUrl:'https://image.tmdb.org/t/p/w500/qJ2tW6WMUDux911r6m7haRef0WH.jpg', description:'Batman faces the Joker.',               releaseYear:2008, isTrending:true,  isLatest:false },
  { id:3,  title:'Interstellar',         genre:'Sci-Fi',   mood:'Happy',    rating:8.6, imageUrl:'https://image.tmdb.org/t/p/w500/gEU2QniE6E77NI6lCU6MxlNBvIx.jpg', description:'Explorers travel through a wormhole.',  releaseYear:2014, isTrending:true,  isLatest:false },
  { id:4,  title:'Parasite',             genre:'Thriller', mood:'Thriller', rating:8.5, imageUrl:'https://image.tmdb.org/t/p/w500/7IiTTgloJzvGI1TAYymCfbfl3vT.jpg', description:'A poor family infiltrates a rich one.',  releaseYear:2019, isTrending:true,  isLatest:true  },
  { id:5,  title:'Oppenheimer',          genre:'Drama',    mood:'Thriller', rating:8.5, imageUrl:'https://image.tmdb.org/t/p/w500/8Gxv8gSFCU0XGDykEGv7zR1n2ua.jpg', description:'Story of J. Robert Oppenheimer.',        releaseYear:2023, isTrending:true,  isLatest:true  },
  { id:6,  title:'Top Gun: Maverick',    genre:'Action',   mood:'Action',   rating:8.3, imageUrl:'https://image.tmdb.org/t/p/w500/62HCnUTziyWcpDaBO2i1DX17ljH.jpg', description:'Maverick trains new pilots.',            releaseYear:2022, isTrending:true,  isLatest:true  },
  { id:7,  title:'Dune',                 genre:'Sci-Fi',   mood:'Action',   rating:8.0, imageUrl:'https://image.tmdb.org/t/p/w500/d5NXSklpcvkCgnpLIOUh3p9WT9y.jpg', description:'War for the galaxy\'s top resource.',   releaseYear:2021, isTrending:true,  isLatest:true  },
  { id:8,  title:'Joker',                genre:'Drama',    mood:'Sad',      rating:8.4, imageUrl:'https://image.tmdb.org/t/p/w500/udDclJoHjfjb8Ekgsd4FDteOkCU.jpg', description:'Origin of Arthur Fleck.',               releaseYear:2019, isTrending:false, isLatest:false },
  { id:9,  title:'Avengers: Endgame',    genre:'Action',   mood:'Action',   rating:8.4, imageUrl:'https://image.tmdb.org/t/p/w500/or06FN3Dka5tukK1e9sl16pB3iy.jpg', description:'Avengers reverse Thanos\' actions.',    releaseYear:2019, isTrending:true,  isLatest:false },
  { id:10, title:'Shawshank Redemption', genre:'Drama',    mood:'Sad',      rating:9.3, imageUrl:'https://image.tmdb.org/t/p/w500/lyQBXzOQSuE59IsHyhrp0qIiPAz.jpg', description:'Two men find redemption in prison.',    releaseYear:1994, isTrending:false, isLatest:false },
];
