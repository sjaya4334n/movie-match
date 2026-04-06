/* ===== MOVIE MATCH APP ===== */
const API = 'http://localhost:8080/api/movies';

/* ---- State ---- */
let allMovies = [];
let filteredMovies = [];
let currentMood = 'all';
let currentGenre = 'all';
let currentPage = 1;
const PAGE_SIZE = 12;
let watchlist = JSON.parse(localStorage.getItem('mm_watchlist') || '[]');
let heroMovies = [];

/* ---- DOM refs ---- */
const trendingGrid  = document.getElementById('trendingGrid');
const latestGrid    = document.getElementById('latestGrid');
const allGrid       = document.getElementById('allGrid');
const pagination    = document.getElementById('pagination');
const searchInput   = document.getElementById('searchInput');
const genreSelect   = document.getElementById('genreSelect');
const moodGrid      = document.getElementById('moodGrid');
const allTitle      = document.getElementById('allSectionTitle');
const toast         = document.getElementById('toast');
const modalOverlay  = document.getElementById('modalOverlay');
const modalInner    = document.getElementById('modalInner');
const modalClose    = document.getElementById('modalClose');
const watchlistFab  = document.getElementById('watchlistFab');
const watchlistPanel= document.getElementById('watchlistPanel');
const watchlistItems= document.getElementById('watchlistItems');
const fabCount      = document.getElementById('fabCount');
const randomBtn     = document.getElementById('randomBtn');
const navbar        = document.getElementById('navbar');

/* ===== INIT ===== */
(async function init() {
  setupNavScroll();
  setupMobileNav();
  await Promise.all([loadAll(), loadTrending(), loadLatest()]);
  loadGenres();
  updateHero();
  setupWatchlist();
})();

/* ===== API HELPERS ===== */
async function apiFetch(url) {
  try {
    const r = await fetch(url);
    if (!r.ok) throw new Error(`HTTP ${r.status}`);
    return r.json();
  } catch {
    return null;
  }
}

/* ===== LOADERS ===== */
async function loadAll() {
  const data = await apiFetch(API);
  allMovies = data || DEMO_MOVIES;
  filteredMovies = [...allMovies];
  renderAll();
}

async function loadTrending() {
  const data = await apiFetch(`${API}/trending`);
  const movies = data || allMovies.filter(m => m.isTrending || m.is_trending);
  renderGrid(trendingGrid, movies.length ? movies : allMovies.slice(0,6), true, false);
  heroMovies = movies.length ? movies : allMovies.slice(0,5);
}

async function loadLatest() {
  const data = await apiFetch(`${API}/latest`);
  const movies = data || allMovies.filter(m => m.isLatest || m.is_latest);
  renderGrid(latestGrid, movies.length ? movies : allMovies.slice(0,6), false, true);
}

async function loadGenres() {
  const data = await apiFetch(`${API}/genres`);
  const genres = data || [...new Set(allMovies.map(m => m.genre))].sort();
  genres.forEach(g => {
    const opt = document.createElement('option');
    opt.value = g; opt.textContent = g;
    genreSelect.appendChild(opt);
  });
}

/* ===== RENDER ===== */
function renderGrid(container, movies, showTrendingBadge = false, showNewBadge = false) {
  if (!movies || !movies.length) {
    container.innerHTML = `<div class="no-results"><div class="icon">🎬</div><p>No movies found.</p></div>`;
    return;
  }
  container.innerHTML = movies.map(m => movieCard(m, showTrendingBadge, showNewBadge)).join('');
  container.querySelectorAll('.movie-card').forEach(card => {
    card.addEventListener('click', () => openModal(+card.dataset.id));
  });
  container.querySelectorAll('.btn-watch').forEach(btn => {
    btn.addEventListener('click', e => { e.stopPropagation(); openModal(+btn.dataset.id); });
  });
  container.querySelectorAll('.btn-watchlist').forEach(btn => {
    btn.addEventListener('click', e => { e.stopPropagation(); toggleWatchlist(+btn.dataset.id, btn); });
  });
}

function renderAll() {
  const start = (currentPage - 1) * PAGE_SIZE;
  const page = filteredMovies.slice(start, start + PAGE_SIZE);
  renderGrid(allGrid, page);
  renderPagination();
}

function movieCard(m, trending, latest) {
  const id = m.id;
  const title = m.title || 'Unknown';
  const genre = m.genre || '';
  const mood  = m.mood || '';
  const rating = m.rating || 0;
  const img = m.imageUrl || m.image_url || `https://via.placeholder.com/300x450/141414/E50914?text=${encodeURIComponent(title)}`;
  const stars = ratingToStars(rating);
  const inList = watchlist.some(w => w.id === id);
  const badge = trending ? `<span class="card-trending-badge">🔥 HOT</span>` : latest ? `<span class="card-new-badge">✨ NEW</span>` : '';

  return `
  <div class="movie-card" data-id="${id}" title="${title}">
    <div class="card-poster">
      <img src="${img}" alt="${title}" loading="lazy" onerror="this.src='https://via.placeholder.com/300x450/141414/E50914?text=No+Image'"/>
      ${badge}
      <div class="card-overlay">
        <div class="overlay-actions">
          <button class="btn-watch" data-id="${id}">▶ Play</button>
          <button class="btn-watchlist ${inList ? 'in-list' : ''}" data-id="${id}">${inList ? '✓' : '+'} List</button>
        </div>
      </div>
    </div>
    <div class="card-info">
      <div class="card-title">${title}</div>
      <div class="card-meta">
        <span class="card-genre">${genre}</span>
        <span class="card-stars">${stars} ${rating}</span>
      </div>
    </div>
  </div>`;
}

function ratingToStars(r) {
  const full = Math.floor(r / 2);
  const half = (r / 2 - full) >= 0.5 ? 1 : 0;
  return '★'.repeat(full) + (half ? '½' : '') + '☆'.repeat(5 - full - half);
}

/* ===== PAGINATION ===== */
function renderPagination() {
  const total = Math.ceil(filteredMovies.length / PAGE_SIZE);
  if (total <= 1) { pagination.innerHTML = ''; return; }
  let html = '';
  for (let i = 1; i <= total; i++) {
    html += `<button class="page-btn ${i === currentPage ? 'active' : ''}" data-page="${i}">${i}</button>`;
  }
  pagination.innerHTML = html;
  pagination.querySelectorAll('.page-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      currentPage = +btn.dataset.page;
      renderAll();
      document.getElementById('allSection').scrollIntoView({ behavior: 'smooth' });
    });
  });
}

/* ===== MODAL ===== */
async function openModal(id) {
  const movie = allMovies.find(m => m.id === id) || await apiFetch(`${API}/${id}`);
  if (!movie) return;
  const img = movie.imageUrl || movie.image_url || '';
  const year = movie.releaseYear || movie.release_year || '';
  const inList = watchlist.some(w => w.id === id);
  modalInner.innerHTML = `
    <img class="modal-img" src="${img}" alt="${movie.title}" onerror="this.style.display='none'"/>
    <div class="modal-body">
      <div class="modal-badges">
        <span class="badge badge-genre">${movie.genre}</span>
        <span class="badge badge-mood">${movie.mood}</span>
        ${year ? `<span class="badge badge-year">${year}</span>` : ''}
      </div>
      <h2 class="modal-title">${movie.title}</h2>
      <div class="modal-rating">
        <span class="modal-stars">${ratingToStars(movie.rating)}</span>
        <span class="modal-score">${movie.rating} / 10</span>
      </div>
      <p class="modal-desc">${movie.description || 'No description available.'}</p>
      <div class="modal-actions">
        <button class="btn-primary">▶ Watch Now</button>
        <button class="btn-secondary modal-wl-btn" data-id="${id}">${inList ? '✓ In Watchlist' : '+ Add to Watchlist'}</button>
      </div>
    </div>`;
  modalOverlay.classList.add('open');
  document.body.style.overflow = 'hidden';
  modalInner.querySelector('.modal-wl-btn').addEventListener('click', function() {
    toggleWatchlist(id, this);
    this.textContent = watchlist.some(w => w.id === id) ? '✓ In Watchlist' : '+ Add to Watchlist';
  });
}

modalClose.addEventListener('click', closeModal);
modalOverlay.addEventListener('click', e => { if (e.target === modalOverlay) closeModal(); });
document.addEventListener('keydown', e => { if (e.key === 'Escape') closeModal(); });
function closeModal() {
  modalOverlay.classList.remove('open');
  document.body.style.overflow = '';
}

/* ===== HERO ===== */
function updateHero() {
  const movies = heroMovies.length ? heroMovies : allMovies;
  if (!movies.length) return;
  const m = movies[Math.floor(Math.random() * Math.min(movies.length, 5))];
  const heroBg = document.getElementById('heroBg');
  const img = m.imageUrl || m.image_url || '';
  if (img) heroBg.style.backgroundImage = `url('${img}')`;
  document.getElementById('heroTitle').textContent = m.title;
  document.getElementById('heroDesc').textContent = m.description || 'An incredible journey awaits. Find your perfect match tonight.';
  document.getElementById('heroGenre').textContent = m.genre;
  document.getElementById('heroRating').textContent = `★ ${m.rating}`;
  document.getElementById('heroYear').textContent = m.releaseYear || m.release_year || '';
  document.getElementById('watchNowBtn').onclick = () => openModal(m.id);
  setInterval(() => {
    const next = movies[Math.floor(Math.random() * Math.min(movies.length, 5))];
    const nextImg = next.imageUrl || next.image_url || '';
    if (nextImg) heroBg.style.backgroundImage = `url('${nextImg}')`;
  }, 8000);
}

/* ===== RANDOM ===== */
randomBtn.addEventListener('click', async () => {
  randomBtn.textContent = '⏳ Finding...';
  const data = await apiFetch(`${API}/random`);
  const movie = data || allMovies[Math.floor(Math.random() * allMovies.length)];
  randomBtn.textContent = '🎲 Surprise Me';
  if (movie) openModal(movie.id);
});

/* ===== SEARCH ===== */
let searchTimeout;
searchInput.addEventListener('input', () => {
  clearTimeout(searchTimeout);
  searchTimeout = setTimeout(() => {
    const q = searchInput.value.trim().toLowerCase();
    applyFilters(q);
  }, 300);
});

/* ===== MOOD FILTER ===== */
moodGrid.addEventListener('click', e => {
  const btn = e.target.closest('.mood-btn');
  if (!btn) return;
  moodGrid.querySelectorAll('.mood-btn').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
  currentMood = btn.dataset.mood;
  currentPage = 1;
  applyFilters();
  document.getElementById('allSection').scrollIntoView({ behavior: 'smooth', block: 'start' });
});

/* ===== GENRE FILTER ===== */
genreSelect.addEventListener('change', () => {
  currentGenre = genreSelect.value;
  currentPage = 1;
  applyFilters();
});

/* ===== APPLY FILTERS ===== */
function applyFilters(search = searchInput.value.trim().toLowerCase()) {
  filteredMovies = allMovies.filter(m => {
    const matchMood  = currentMood === 'all' || (m.mood || '').toLowerCase() === currentMood.toLowerCase();
    const matchGenre = currentGenre === 'all' || (m.genre || '').toLowerCase() === currentGenre.toLowerCase();
    const matchSearch = !search || (m.title || '').toLowerCase().includes(search) || (m.genre || '').toLowerCase().includes(search);
    return matchMood && matchGenre && matchSearch;
  });

  let titleHtml = 'All <span class="accent">Movies</span>';
  if (currentMood !== 'all') titleHtml = `<span class="accent">${currentMood}</span> Movies`;
  if (currentGenre !== 'all') titleHtml += ` — ${currentGenre}`;
  if (search) titleHtml = `Results for "<span class="accent">${search}</span>"`;
  allTitle.innerHTML = titleHtml;

  currentPage = 1;
  renderAll();
}

/* ===== WATCHLIST ===== */
function toggleWatchlist(id, btn) {
  const movie = allMovies.find(m => m.id === id);
  if (!movie) return;
  const idx = watchlist.findIndex(w => w.id === id);
  if (idx === -1) {
    watchlist.push(movie);
    if (btn) { btn.classList.add('in-list'); btn.textContent = '✓ List'; }
    showToast(`"${movie.title}" added to watchlist`, 'success');
  } else {
    watchlist.splice(idx, 1);
    if (btn) { btn.classList.remove('in-list'); btn.textContent = '+ List'; }
    showToast(`"${movie.title}" removed from watchlist`, 'error');
  }
  localStorage.setItem('mm_watchlist', JSON.stringify(watchlist));
  updateFabCount();
  renderWatchlistPanel();
}

function setupWatchlist() {
  updateFabCount();
  renderWatchlistPanel();
  watchlistFab.addEventListener('click', () => {
    watchlistPanel.classList.toggle('open');
  });
  document.getElementById('closeWatchlist').addEventListener('click', () => {
    watchlistPanel.classList.remove('open');
  });
}

function updateFabCount() {
  fabCount.textContent = watchlist.length;
}

function renderWatchlistPanel() {
  if (!watchlist.length) {
    watchlistItems.innerHTML = `<div class="watchlist-empty"><div style="font-size:2.5rem;margin-bottom:1rem">🎬</div><p>Your watchlist is empty.<br>Add movies you want to watch!</p></div>`;
    return;
  }
  watchlistItems.innerHTML = watchlist.map(m => {
    const img = m.imageUrl || m.image_url || '';
    return `
    <div class="watchlist-item">
      <img src="${img}" alt="${m.title}" onerror="this.src='https://via.placeholder.com/52x72/141414/E50914?text=?'"/>
      <div class="watchlist-item-info">
        <div class="watchlist-item-title">${m.title}</div>
        <div class="watchlist-item-meta">${m.genre} · ★ ${m.rating}</div>
      </div>
      <button class="watchlist-item-remove" data-id="${m.id}">✕</button>
    </div>`;
  }).join('');
  watchlistItems.querySelectorAll('.watchlist-item-remove').forEach(btn => {
    btn.addEventListener('click', () => toggleWatchlist(+btn.dataset.id, null));
  });
}

/* ===== TOAST ===== */
let toastTimeout;
function showToast(msg, type = 'success') {
  clearTimeout(toastTimeout);
  toast.textContent = msg;
  toast.className = `toast show ${type}`;
  toastTimeout = setTimeout(() => { toast.classList.remove('show'); }, 3000);
}

/* ===== NAV SCROLL ===== */
function setupNavScroll() {
  window.addEventListener('scroll', () => {
    navbar.classList.toggle('scrolled', window.scrollY > 50);
  });
  document.querySelectorAll('.nav-link').forEach(link => {
    link.addEventListener('click', e => {
      e.preventDefault();
      document.querySelectorAll('.nav-link').forEach(l => l.classList.remove('active'));
      link.classList.add('active');
      const section = link.dataset.section;
      const sectionMap = {
        home: 'hero', trending: 'trendingSection',
        latest: 'latestSection', genres: 'allSection'
      };
      document.getElementById(sectionMap[section])?.scrollIntoView({ behavior: 'smooth' });
    });
  });
}

/* ===== MOBILE NAV ===== */
function setupMobileNav() {
  const toggle = document.getElementById('navToggle');
  const mobileNav = document.createElement('div');
  mobileNav.className = 'mobile-nav';
  mobileNav.innerHTML = `
    <a href="#" data-section="home">Home</a>
    <a href="#" data-section="trending">Trending</a>
    <a href="#" data-section="latest">Latest</a>
    <a href="#" data-section="genres">Genres</a>
    <a href="admin/login.html" style="color:var(--red)">Admin Panel</a>`;
  navbar.after(mobileNav);
  toggle.addEventListener('click', () => mobileNav.classList.toggle('open'));
  mobileNav.querySelectorAll('a[data-section]').forEach(link => {
    link.addEventListener('click', e => {
      e.preventDefault();
      mobileNav.classList.remove('open');
      const sectionMap = {
        home: 'hero', trending: 'trendingSection',
        latest: 'latestSection', genres: 'allSection'
      };
      document.getElementById(sectionMap[link.dataset.section])?.scrollIntoView({ behavior: 'smooth' });
    });
  });
}

/* ===== DEMO DATA (fallback when backend is offline) ===== */
const DEMO_MOVIES = [
  { id:1, title:'Inception', genre:'Sci-Fi', mood:'Thriller', rating:9.0, imageUrl:'https://image.tmdb.org/t/p/w500/9gk7adHYeDvHkCSEqAvQNLV5Uge.jpg', description:'A thief who steals corporate secrets through dream-sharing technology is given the inverse task of planting an idea.', releaseYear:2010, isTrending:true, isLatest:false },
  { id:2, title:'The Dark Knight', genre:'Action', mood:'Action', rating:9.0, imageUrl:'https://image.tmdb.org/t/p/w500/qJ2tW6WMUDux911r6m7haRef0WH.jpg', description:'Batman faces the Joker, a criminal mastermind who plunges Gotham into chaos.', releaseYear:2008, isTrending:true, isLatest:false },
  { id:3, title:'Interstellar', genre:'Sci-Fi', mood:'Happy', rating:8.6, imageUrl:'https://image.tmdb.org/t/p/w500/gEU2QniE6E77NI6lCU6MxlNBvIx.jpg', description:'A team of explorers travel through a wormhole in space in an attempt to ensure humanity\'s survival.', releaseYear:2014, isTrending:true, isLatest:false },
  { id:4, title:'Titanic', genre:'Romance', mood:'Romantic', rating:7.8, imageUrl:'https://image.tmdb.org/t/p/w500/9xjZS2rlVxm8SFx8kPC3aIGCOYQ.jpg', description:'A love story aboard the ill-fated R.M.S. Titanic.', releaseYear:1997, isTrending:false, isLatest:false },
  { id:5, title:'The Shawshank Redemption', genre:'Drama', mood:'Sad', rating:9.3, imageUrl:'https://image.tmdb.org/t/p/w500/lyQBXzOQSuE59IsHyhrp0qIiPAz.jpg', description:'Two imprisoned men bond over a number of years, finding solace and eventual redemption.', releaseYear:1994, isTrending:false, isLatest:false },
  { id:6, title:'Avengers: Endgame', genre:'Action', mood:'Action', rating:8.4, imageUrl:'https://image.tmdb.org/t/p/w500/or06FN3Dka5tukK1e9sl16pB3iy.jpg', description:'The Avengers assemble once more to reverse Thanos actions.', releaseYear:2019, isTrending:true, isLatest:false },
  { id:7, title:'Parasite', genre:'Thriller', mood:'Thriller', rating:8.5, imageUrl:'https://image.tmdb.org/t/p/w500/7IiTTgloJzvGI1TAYymCfbfl3vT.jpg', description:'A poor family schemes to become employed by a wealthy family.', releaseYear:2019, isTrending:true, isLatest:true },
  { id:8, title:'Dune', genre:'Sci-Fi', mood:'Action', rating:8.0, imageUrl:'https://image.tmdb.org/t/p/w500/d5NXSklpcvkCgnpLIOUh3p9WT9y.jpg', description:'A noble family becomes embroiled in a war for control over the galaxy\'s most valuable asset.', releaseYear:2021, isTrending:true, isLatest:true },
  { id:9, title:'Oppenheimer', genre:'Drama', mood:'Thriller', rating:8.5, imageUrl:'https://image.tmdb.org/t/p/w500/8Gxv8gSFCU0XGDykEGv7zR1n2ua.jpg', description:'The story of J. Robert Oppenheimer and his role in the development of the atomic bomb.', releaseYear:2023, isTrending:true, isLatest:true },
  { id:10, title:'Top Gun: Maverick', genre:'Action', mood:'Action', rating:8.3, imageUrl:'https://image.tmdb.org/t/p/w500/62HCnUTziyWcpDaBO2i1DX17ljH.jpg', description:'Maverick must confront his deepest fears while training a new generation of pilots.', releaseYear:2022, isTrending:true, isLatest:true },
  { id:11, title:'Joker', genre:'Drama', mood:'Sad', rating:8.4, imageUrl:'https://image.tmdb.org/t/p/w500/udDclJoHjfjb8Ekgsd4FDteOkCU.jpg', description:'The origin story of Arthur Fleck, a man disregarded by society who becomes the infamous Joker.', releaseYear:2019, isTrending:true, isLatest:false },
  { id:12, title:'La La Land', genre:'Musical', mood:'Happy', rating:8.0, imageUrl:'https://image.tmdb.org/t/p/w500/uDO8zWDhfWwoFdKS4fzkUJt0Rf0.jpg', description:'While navigating their careers in Los Angeles, a pianist and an actress fall in love.', releaseYear:2016, isTrending:false, isLatest:false },
  { id:13, title:'Forrest Gump', genre:'Drama', mood:'Happy', rating:8.8, imageUrl:'https://image.tmdb.org/t/p/w500/arw2vcBveWOVZr6pxd9XTd1TdQa.jpg', description:'The presidencies of Kennedy and Johnson through the eyes of Forrest Gump.', releaseYear:1994, isTrending:false, isLatest:false },
  { id:14, title:'Get Out', genre:'Horror', mood:'Thriller', rating:7.7, imageUrl:'https://image.tmdb.org/t/p/w500/tFXcEccSQMf3lfhfXKSU9iRBpa3.jpg', description:'A young African-American man visits his white girlfriend\'s family estate for a weekend getaway.', releaseYear:2017, isTrending:false, isLatest:false },
  { id:15, title:'The Notebook', genre:'Romance', mood:'Romantic', rating:7.8, imageUrl:'https://image.tmdb.org/t/p/w500/rNzQyW4f8B8cQeg7Dgj3n6eT5k9.jpg', description:'A poor yet passionate young man falls in love with a rich young woman.', releaseYear:2004, isTrending:false, isLatest:false },
  { id:16, title:'Barbie', genre:'Comedy', mood:'Happy', rating:7.0, imageUrl:'https://image.tmdb.org/t/p/w500/iuFNMS8vlzmfa58EpLyMd5MoDo5.jpg', description:'Barbie and Ken go on a journey of self-discovery after being expelled from Barbieland.', releaseYear:2023, isTrending:true, isLatest:true },
  { id:17, title:'Spider-Man: No Way Home', genre:'Action', mood:'Happy', rating:8.2, imageUrl:'https://image.tmdb.org/t/p/w500/uJYYizSuA9Y3DCs0qS4qWvHfZg4.jpg', description:'Peter Parker\'s identity is revealed and he asks Doctor Strange for help.', releaseYear:2021, isTrending:true, isLatest:true },
  { id:18, title:'Mad Max: Fury Road', genre:'Action', mood:'Action', rating:8.1, imageUrl:'https://image.tmdb.org/t/p/w500/8tZYtuWezp8JbcsvHYO0O46tFbo.jpg', description:'In a post-apocalyptic world, a woman rebels against a tyrannical ruler in the desert wasteland.', releaseYear:2015, isTrending:false, isLatest:false },
  { id:19, title:'Pride & Prejudice', genre:'Romance', mood:'Romantic', rating:7.8, imageUrl:'https://image.tmdb.org/t/p/w500/bwAMQaMhFpgX4Q8Wv79d5Rma13f.jpg', description:'Sparks fly when spirited Elizabeth Bennet meets the proud Mr. Darcy.', releaseYear:2005, isTrending:false, isLatest:false },
  { id:20, title:'Schindler\'s List', genre:'Drama', mood:'Sad', rating:9.0, imageUrl:'https://image.tmdb.org/t/p/w500/sF1U4EUQS8YHUYjNl3pMGNIQyr0.jpg', description:'Oskar Schindler saves Polish-Jewish refugees during the Holocaust.', releaseYear:1993, isTrending:false, isLatest:false }
];
