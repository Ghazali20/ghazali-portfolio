document.addEventListener('DOMContentLoaded', () => {
  const config = window.GHAZALI_MEDIA_CONFIG || {
    youtubePlaylist: [],
    hobbyPhotos: {}
  };

  // =========================================================
  // 1. HELPER BINDING AUDIO & CUSTOM CURSOR
  // =========================================================
  const cursorDot = document.getElementById('cursor-dot');
  const cursorPill = document.getElementById('cursor-pill');

  const isTouchDevice = window.matchMedia('(hover: none) and (pointer: coarse)').matches;
  if (!isTouchDevice && (cursorDot || cursorPill)) {
    let mouseX = window.innerWidth / 2;
    let mouseY = window.innerHeight / 2;
    let pillX = mouseX;
    let pillY = mouseY;

    window.addEventListener('mousemove', (e) => {
      mouseX = e.clientX;
      mouseY = e.clientY;
      if (cursorDot) {
        cursorDot.style.transform = `translate3d(${mouseX}px, ${mouseY}px, 0)`;
      }
    });

    function animateCursorPill() {
      pillX += (mouseX - pillX) * 0.18;
      pillY += (mouseY - pillY) * 0.18;
      if (cursorPill) {
        cursorPill.style.transform = `translate3d(${pillX + 14}px, ${pillY + 14}px, 0)`;
      }
      requestAnimationFrame(animateCursorPill);
    }
    requestAnimationFrame(animateCursorPill);
  }

  function bindInteractive(root = document) {
    root.querySelectorAll('[data-sound]').forEach((el) => {
      if (el.dataset.soundBound) return;
      el.dataset.soundBound = '1';
      el.addEventListener('mouseenter', () => {
        if (window.soundEngine && el.dataset.sound === 'hover') {
          window.soundEngine.playHover();
        }
      });
      el.addEventListener('click', () => {
        if (window.soundEngine) {
          window.soundEngine.init();
          if (el.dataset.sound === 'card') window.soundEngine.playCard();
          else window.soundEngine.playClick();
        }
      });
    });

    root.querySelectorAll('[data-cursor]').forEach((el) => {
      if (el.dataset.cursorBound) return;
      el.dataset.cursorBound = '1';
      el.addEventListener('mouseenter', () => {
        if (cursorPill) {
          cursorPill.textContent = el.dataset.cursor;
          cursorPill.classList.add('active');
        }
      });
      el.addEventListener('mouseleave', () => {
        if (cursorPill) cursorPill.classList.remove('active');
      });
    });
  }
  bindInteractive(document);

  // =========================================================
  // 2. COVER DOCK SCENE SWITCHER
  // =========================================================
  const dockThumbs = document.querySelectorAll('.dock-thumb');
  const coverFrameImg = document.getElementById('cover-frame-img');
  dockThumbs.forEach((thumb) => {
    thumb.addEventListener('click', () => {
      dockThumbs.forEach((t) => t.classList.remove('active'));
      thumb.classList.add('active');
      const mode = thumb.getAttribute('data-filter-mode');
      if (!coverFrameImg) return;
      if (mode === 'noir') {
        coverFrameImg.style.filter = 'grayscale(1) contrast(1.35)';
      } else if (mode === 'thermal') {
        coverFrameImg.style.filter = 'hue-rotate(320deg) saturate(2.2) contrast(1.15)';
      } else {
        coverFrameImg.style.filter = 'none';
      }
    });
  });

  // =========================================================
  // 3. HEAT-SENSITIVE STAFF PASS CANVAS
  // =========================================================
  const heatWrap = document.getElementById('heat-photo-wrap');
  const heatCanvas = document.getElementById('heat-canvas');
  const resetInkBtn = document.getElementById('reset-ink-btn');

  function initHeatCanvas() {
    if (!heatWrap || !heatCanvas) return;
    const ctx = heatCanvas.getContext('2d');
    const rect = heatWrap.getBoundingClientRect();
    heatCanvas.width = rect.width || 220;
    heatCanvas.height = rect.height || 260;

    ctx.globalCompositeOperation = 'source-over';
    const grad = ctx.createLinearGradient(0, 0, heatCanvas.width, heatCanvas.height);
    grad.addColorStop(0, 'rgba(18, 18, 24, 0.96)');
    grad.addColorStop(0.5, 'rgba(120, 8, 16, 0.94)');
    grad.addColorStop(1, 'rgba(10, 10, 14, 0.97)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, heatCanvas.width, heatCanvas.height);

    ctx.fillStyle = 'rgba(255,255,255,0.65)';
    ctx.font = '700 10px "JetBrains Mono", monospace';
    ctx.textAlign = 'center';
    ctx.fillText('THERMAL INK LAYER', heatCanvas.width / 2, heatCanvas.height / 2 - 6);
    ctx.fillStyle = '#ff2a2a';
    ctx.fillText('RUB TO REVEAL ID', heatCanvas.width / 2, heatCanvas.height / 2 + 10);

    function eraseAt(clientX, clientY) {
      const r = heatCanvas.getBoundingClientRect();
      const x = clientX - r.left;
      const y = clientY - r.top;
      ctx.globalCompositeOperation = 'destination-out';
      const radial = ctx.createRadialGradient(x, y, 4, x, y, 34);
      radial.addColorStop(0, 'rgba(0,0,0,1)');
      radial.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = radial;
      ctx.beginPath();
      ctx.arc(x, y, 34, 0, Math.PI * 2);
      ctx.fill();
    }

    heatCanvas.addEventListener('mousemove', (e) => eraseAt(e.clientX, e.clientY));
    heatCanvas.addEventListener('touchmove', (e) => {
      if (e.touches[0]) eraseAt(e.touches[0].clientX, e.touches[0].clientY);
    }, { passive: true });
  }
  initHeatCanvas();
  if (resetInkBtn) resetInkBtn.addEventListener('click', initHeatCanvas);

  // =========================================================
  // 4. DESIGN & LEADERSHIP ARCHIVE: STICKY STACKING + 3D TILT + JUMP
  // =========================================================
  const stackCards = Array.from(document.querySelectorAll('.stack-card'));
  const jumpBtns = Array.from(document.querySelectorAll('.archive-jump-btn'));

  stackCards.forEach((card, idx) => {
    card.style.setProperty('--stack-idx', idx);

    card.addEventListener('mousemove', (e) => {
      if (window.innerWidth <= 960) return;
      const rect = card.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;

      card.style.setProperty('--spot-x', `${x}px`);
      card.style.setProperty('--spot-y', `${y}px`);

      const rotateY = ((x / rect.width) - 0.5) * 4.5;
      const rotateX = (0.5 - (y / rect.height)) * 4.5;
      card.style.transform = `perspective(1400px) rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg)`;
    });

    card.addEventListener('mouseleave', () => {
      card.style.transform = '';
    });
  });

  jumpBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const targetIdx = Number(btn.getAttribute('data-card-target'));
      const targetCard = stackCards[targetIdx];
      if (!targetCard) return;

      jumpBtns.forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');

      const yOffset = targetCard.getBoundingClientRect().top + window.scrollY - 110;
      window.scrollTo({ top: yOffset, behavior: 'smooth' });
    });
  });

  if (stackCards.length && 'IntersectionObserver' in window) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const activeIdx = stackCards.indexOf(entry.target);
            if (activeIdx !== -1) {
              jumpBtns.forEach((b, i) => b.classList.toggle('active', i === activeIdx));
            }
          }
        });
      },
      { threshold: 0.45 }
    );
    stackCards.forEach((card) => observer.observe(card));
  }

  // =========================================================
  // 5. GITHUB 3D INTERACTIVE SPINE SHELF (@Ghazali20)
  // =========================================================
  const repoGrid = document.getElementById('repo-grid');
  const ghSyncStatus = document.getElementById('gh-sync-status');

  const fallbackRepos = [
    { name: 'karsanusa-platform', description: 'SDG 8 web platform connecting local micro-UMKM businesses with daily workers and transparent wage tracking.', language: 'PHP / Laravel', stargazers_count: 6, html_url: 'https://github.com/Ghazali20', updated_at: '2026-11-28' },
    { name: 'glam-system', description: 'E-commerce & product catalog management system for GLAM BY RAMDIAH built with Laravel & Filament.', language: 'Laravel / Filament', stargazers_count: 5, html_url: 'https://github.com/Ghazali20', updated_at: '2026-11-26' },
    { name: 'antrisehat-devops', description: 'Containerized service architecture with Docker Compose, Minikube, and automated QA verification.', language: 'Docker / DevOps', stargazers_count: 5, html_url: 'https://github.com/Ghazali20', updated_at: '2026-11-25' },
    { name: 'imamisurabayaweb', description: 'Official web portal for Ikatan Mahasiswa Minang (IMAMI) Surabaya with Google OAuth integration.', language: 'Blade / Laravel', stargazers_count: 4, html_url: 'https://github.com/Ghazali20', updated_at: '2026-10-30' },
    { name: 'pasaku-marketplace', description: 'Multi-role web application for local traditional market delivery (Pasar Tiku), driver dashboard & admin.', language: 'PHP / JavaScript', stargazers_count: 4, html_url: 'https://github.com/Ghazali20', updated_at: '2026-08-20' },
    { name: 'football-hub-laravel', description: 'Real-time football fixtures & standings hub (UCL, Premier League, La Liga) powered by football-data.org API.', language: 'Laravel / REST API', stargazers_count: 4, html_url: 'https://github.com/Ghazali20', updated_at: '2026-04-18' },
    { name: 'library-api-client', description: 'Decoupled library management system pairing a Laravel REST API backend with a CodeIgniter 4 web client.', language: 'Laravel / CI4', stargazers_count: 3, html_url: 'https://github.com/Ghazali20', updated_at: '2026-04-10' },
    { name: 'ghostnet-hunter', description: 'Marine ghost-net detection & reporting system architecture with Project Charter & Requirements Traceability Matrix.', language: 'System Architecture', stargazers_count: 3, html_url: 'https://github.com/Ghazali20', updated_at: '2026-03-15' }
  ];

  function renderRepos(repos) {
    if (!repoGrid) return;
    repoGrid.innerHTML = repos.map((repo, idx) => {
      const dateStr = new Date(repo.updated_at).toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
      const volNum = String(idx + 1).padStart(2, '0');
      return `
        <div class="shelf-book ${idx === 0 ? 'active' : ''}" data-cursor="INSPECT VOLUME" data-sound="card">
          <div class="book-spine">
            <span class="spine-index">VOL.${volNum}</span>
            <span class="spine-title">${repo.name.toUpperCase()}</span>
            <span class="spine-lang-dot"></span>
          </div>
          <div class="book-cover-content">
            <div>
              <div class="book-meta-top">
                <span>${repo.language || 'SYSTEM / CODE'}</span>
                <span>★ ${repo.stargazers_count}</span>
              </div>
              <h3 class="book-full-title">${repo.name}</h3>
              <p class="book-full-desc">${repo.description || 'Software engineering & systems exploration repository by Muhammad Ghazali.'}</p>
            </div>
            <div class="book-actions-bottom">
              <span style="color: var(--text-muted);">UPDATED ${dateStr.toUpperCase()}</span>
              <a href="${repo.html_url}" target="_blank" rel="noopener" class="btn-red" style="padding: 0.45rem 0.85rem; font-size: 0.7rem;" data-sound="click">SOURCE CODE ↗</a>
            </div>
          </div>
        </div>
      `;
    }).join('');

    const books = repoGrid.querySelectorAll('.shelf-book');
    books.forEach((book) => {
      book.addEventListener('mouseenter', () => {
        books.forEach((b) => b.classList.remove('active'));
        book.classList.add('active');
        if (window.soundEngine) window.soundEngine.playHover();
      });
      book.addEventListener('click', () => {
        books.forEach((b) => b.classList.remove('active'));
        book.classList.add('active');
      });
    });

    bindInteractive(repoGrid);
  }

  async function loadGitHubRepos() {
    try {
      const res = await fetch('https://api.github.com/users/Ghazali20/repos?sort=updated&per_page=10');
      if (!res.ok) throw new Error('API Rate Limit');
      const data = await res.json();
      const filtered = data.filter((r) => !r.fork);
      if (filtered.length > 0) {
        renderRepos(filtered);
        if (ghSyncStatus) ghSyncStatus.textContent = `LIVE SYNCED: ${filtered.length} PUBLIC REPOSITORIES FROM @GHAZALI20`;
      } else {
        renderRepos(fallbackRepos);
        if (ghSyncStatus) ghSyncStatus.textContent = 'ARCHIVE LOADED: FEATURED SYSTEMS & REPOSITORIES (@GHAZALI20)';
      }
    } catch (err) {
      renderRepos(fallbackRepos);
      if (ghSyncStatus) ghSyncStatus.textContent = 'ARCHIVE MODE: FEATURED SYSTEMS & REPOSITORIES (@GHAZALI20)';
    }
  }
  loadGitHubRepos();

  // =========================================================
  // 6. TANJIDOR BRAND AMBASSADOR HORIZONTAL INFINITE MARQUEE
  // =========================================================
  const baContents = [
    { type: 'reel', cover: 'assets/ba-01.jpg', title: 'Tanjidor Campus Campaign #01', desc: 'Konten video reels promosi & kehidupan mahasiswa Telkom University Surabaya.', url: 'https://www.instagram.com/reel/DfW52U9NfEp/' },
    { type: 'reel', cover: 'assets/ba-02.jpg', title: 'Tanjidor Campus Campaign #02', desc: 'Storytelling visual seputar aktivitas akademik dan lingkungan kampus.', url: 'https://www.instagram.com/reel/Dey5UDItr3a/' },
    { type: 'post', cover: 'assets/ba-03.jpg', title: 'Official Ambassador Showcase #03', desc: 'Publikasi visual dan dokumentasi kegiatan resmi Brand Ambassador.', url: 'https://www.instagram.com/p/DerKTJbgcVc/' },
    { type: 'reel', cover: 'assets/ba-04.jpg', title: 'Student Life Highlight #04', desc: 'Reels kreatif memperkenalkan fasilitas dan kultur inovasi di Tel-U Surabaya.', url: 'https://www.instagram.com/reel/DealCsWgbv3/' },
    { type: 'post', cover: 'assets/ba-05.jpg', title: 'Campus Event Documentation #05', desc: 'Liputan foto dan narasi promosi agenda kampus bersama tim Tanjidor.', url: 'https://www.instagram.com/p/DdqqhJjAUgJ/' },
    { type: 'post', cover: 'assets/ba-06.jpg', title: 'Tanjidor Visual Series #06', desc: 'Konten feed informatif untuk calon mahasiswa baru Telkom University Surabaya.', url: 'https://www.instagram.com/p/Dbarh_JARjd/' },
    { type: 'post', cover: 'assets/ba-07.jpg', title: 'Ambassador Spotlight #07', desc: 'Publikasi kolaborasi kreatif dan representasi mahasiswa berprestasi.', url: 'https://www.instagram.com/p/DaMp6lFAX7X/' },
    { type: 'reel', cover: 'assets/ba-08.jpg', title: 'Creative Campus Reels #08', desc: 'Video singkat interaktif dengan pendekatan editing dinamis.', url: 'https://www.instagram.com/reel/DZJwBlehMuR/' },
    { type: 'reel', cover: 'assets/ba-09.jpg', title: 'Tanjidor Story & Insight #09', desc: 'Berbagi pengalaman kuliah di Sistem Informasi Telkom University Surabaya.', url: 'https://www.instagram.com/reel/DYkHdf4BwxT/' },
    { type: 'reel', cover: 'assets/ba-10.jpg', title: 'Campus Vibe & Energy #10', desc: 'Konten reels bertempo cepat menampilkan semangat kolaborasi mahasiswa.', url: 'https://www.instagram.com/reel/DYd3fhJBABU/' },
    { type: 'reel', cover: 'assets/ba-11.jpg', title: 'Tanjidor Activation Reels #11', desc: 'Video promosi event kampus dan ajakan partisipasi mahasiswa.', url: 'https://www.instagram.com/reel/DXbs3uLgdCD/' },
    { type: 'post', cover: 'assets/ba-12.jpg', title: 'Tanjidor Milestone Post #12', desc: 'Dokumentasi momen penting dalam perjalanan Brand Ambassador 2026.', url: 'https://www.instagram.com/p/DTj-eaIAUzn/' }
  ];

  const baGrid = document.getElementById('ba-grid');
  const baViewport = document.getElementById('ba-marquee-viewport');
  let baOffsetX = 0;
  let baSpeed = 0.85;
  let baTargetSpeed = 0.85;
  let isBaDragging = false;
  let baDragStartX = 0;
  let baDragMoved = false;

  function createBaCardHTML(item, idx) {
    const numLabel = String(idx + 1).padStart(2, '0');
    return `
      <a href="${item.url}" target="_blank" rel="noopener" class="ba-card" data-cursor="OPEN IG ↗" data-sound="card">
        <div>
          <div class="ba-cover-box">
            <img src="${item.cover}" alt="${item.title}" draggable="false" onerror="this.style.display='none'" />
            <div class="ba-cover-overlay">
              <span class="ba-cover-pill">${item.type === 'reel' ? '▶ REELS' : '◼ FEED POST'}</span>
              <span class="ba-cover-pill">#${numLabel}</span>
            </div>
            <div class="ba-cover-fallback-art">TANJIDOR<br>CAMPAIGN ${numLabel}</div>
          </div>
          <h3 class="ba-title">${item.title}</h3>
          <p class="ba-desc">${item.desc}</p>
        </div>
        <span class="ba-link">VIEW ON INSTAGRAM ↗</span>
      </a>
    `;
  }

  function renderBA(filter = 'all') {
    if (!baGrid) return;
    const filtered = filter === 'all' ? baContents : baContents.filter((item) => item.type === filter);
    const singleSetHTML = filtered.map((item, idx) => createBaCardHTML(item, idx)).join('');
    baGrid.innerHTML = singleSetHTML + singleSetHTML;
    baOffsetX = 0;
    bindInteractive(baGrid);
  }
  renderBA('all');

  document.querySelectorAll('#ba-filters .filter-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('#ba-filters .filter-btn').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      renderBA(btn.getAttribute('data-filter'));
    });
  });

  if (baViewport && baGrid) {
    baViewport.addEventListener('mouseenter', () => {
      if (!isBaDragging) baTargetSpeed = 0;
    });
    baViewport.addEventListener('mouseleave', () => {
      isBaDragging = false;
      baTargetSpeed = 0.85;
    });
    baViewport.addEventListener('pointerdown', (e) => {
      isBaDragging = true;
      baDragMoved = false;
      baDragStartX = e.clientX - baOffsetX;
      baTargetSpeed = 0;
    });
    window.addEventListener('pointermove', (e) => {
      if (!isBaDragging) return;
      const nextX = e.clientX - baDragStartX;
      if (Math.abs(nextX - baOffsetX) > 4) baDragMoved = true;
      baOffsetX = nextX;
    });
    window.addEventListener('pointerup', () => {
      if (!isBaDragging) return;
      isBaDragging = false;
      baTargetSpeed = 0.85;
    });
    baGrid.addEventListener('click', (e) => {
      if (baDragMoved) {
        e.preventDefault();
        baDragMoved = false;
      }
    }, true);

    function animateBaMarquee() {
      baSpeed += (baTargetSpeed - baSpeed) * 0.08;
      if (!isBaDragging) baOffsetX -= baSpeed;
      const halfWidth = baGrid.scrollWidth / 2;
      if (halfWidth > 0) {
        if (baOffsetX <= -halfWidth) baOffsetX += halfWidth;
        if (baOffsetX > 0) baOffsetX -= halfWidth;
      }
      baGrid.style.transform = `translate3d(${baOffsetX}px, 0, 0)`;
      requestAnimationFrame(animateBaMarquee);
    }
    requestAnimationFrame(animateBaMarquee);
  }

  // =========================================================
  // 7. YOUTUBE VINYL TURNTABLE PLAYER
  // =========================================================
  const playlist = config.youtubePlaylist && config.youtubePlaylist.length ? config.youtubePlaylist : [
    { title: 'Die For You', artist: 'The Weeknd', videoId: 'uPD0QOGTmMI' },
    { title: 'Best Part', artist: 'Daniel Caesar ft. H.E.R.', videoId: 'vBy7FaapGRo' },
    { title: 'seasons', artist: 'wave to earth', videoId: 'CnVVjLOGonel' },
    { title: 'Apocalypse', artist: 'Cigarettes After Sex', videoId: 'sElE_BfQ67s' }
  ];

  const trackPillsWrap = document.getElementById('track-pills');
  const ytContainer = document.getElementById('yt-player-container');
  const vinylDisc = document.getElementById('vinyl-disc');
  const tonearm = document.getElementById('tonearm');
  const nowPlayingLabel = document.getElementById('now-playing-label');
  const vinylArtistTag = document.getElementById('vinyl-artist-tag');
  const vinylSongTag = document.getElementById('vinyl-song-tag');
  let activeTrackIdx = 0;
  let isVinylPlaying = false;

  function loadYouTubeTrack(idx, autoplay = true) {
    const track = playlist[idx];
    if (!track || !ytContainer) return;
    activeTrackIdx = idx;

    document.querySelectorAll('.track-pill').forEach((p, i) => {
      p.classList.toggle('active', i === idx);
    });

    if (vinylArtistTag) vinylArtistTag.textContent = track.artist.toUpperCase().slice(0, 14);
    if (vinylSongTag) vinylSongTag.textContent = track.title.toUpperCase().slice(0, 18);
    if (nowPlayingLabel) {
      nowPlayingLabel.textContent = autoplay ? `▶ PLAYING: ${track.title.toUpperCase()}` : `● READY: ${track.title.toUpperCase()}`;
    }

    ytContainer.innerHTML = `
      <iframe
        width="100%"
        height="180"
        src="https://www.youtube-nocookie.com/embed/${track.videoId}?autoplay=${autoplay ? 1 : 0}&rel=0&modestbranding=1"
        title="${track.title} - ${track.artist}"
        frameborder="0"
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
        allowfullscreen>
      </iframe>
      <div style="margin-top:0.55rem; display:flex; justify-content:space-between; align-items:center; font-family:var(--font-mono); font-size:0.66rem; color:var(--text-muted);">
        <span>${track.artist} — ${track.title}</span>
        <a href="https://www.youtube.com/watch?v=${track.videoId}" target="_blank" rel="noopener" style="color:var(--accent-bright);">OPEN ON YOUTUBE ↗</a>
      </div>
    `;

    isVinylPlaying = autoplay;
    if (vinylDisc) vinylDisc.classList.toggle('spinning', autoplay);
    if (tonearm) tonearm.classList.toggle('engaged', autoplay);
  }

  if (trackPillsWrap) {
    trackPillsWrap.innerHTML = playlist.map((t, i) => `
      <button type="button" class="track-pill ${i === 0 ? 'active' : ''}" data-track-idx="${i}" data-sound="click">
        ▶ ${t.title} — ${t.artist}
      </button>
    `).join('');

    trackPillsWrap.querySelectorAll('.track-pill').forEach((btn) => {
      btn.addEventListener('click', () => {
        loadYouTubeTrack(Number(btn.getAttribute('data-track-idx')), true);
      });
    });
    bindInteractive(trackPillsWrap);
    loadYouTubeTrack(0, false);
  }

  const turntableStage = document.getElementById('turntable-stage');
  if (turntableStage) {
    turntableStage.addEventListener('click', () => {
      loadYouTubeTrack(activeTrackIdx, !isVinylPlaying);
    });
  }

  // =========================================================
  // 8. ATHLETIC HOBBY SLIDESHOWS (FUTSAL, VOLI, JOGGING)
  // =========================================================
  const verifiedHobbyPhotos = {
    futsal: ['assets/hobby-futsal.jpg', 'assets/futsal-2.jpg', 'assets/futsal-3.jpg'],
    voli: ['assets/hobby-voli.jpg', 'assets/voli-2.jpg'],
    jogging: ['assets/hobby-jogging.jpg', 'assets/profile.jpg']
  };

  function initHobbySlideshow(sportKey) {
    const container = document.getElementById(`slideshow-${sportKey}`);
    const dotsContainer = document.getElementById(`dots-${sportKey}`);
    if (!container) return;

    const fromConfig = (config.hobbyPhotos && config.hobbyPhotos[sportKey]) || [];
    const photos = fromConfig.length > 0 ? fromConfig : (verifiedHobbyPhotos[sportKey] || []);
    const imgEl = container.querySelector('img');

    if (imgEl && photos[0]) {
      imgEl.src = photos[0];
      imgEl.onerror = () => {
        imgEl.src = verifiedHobbyPhotos[sportKey][0] || 'assets/profile.jpg';
      };
    }

    if (photos.length <= 1) return;

    let currentIdx = 0;
    if (dotsContainer) {
      dotsContainer.innerHTML = photos.map((_, i) => `<span class="s-dot ${i === 0 ? 'active' : ''}"></span>`).join('');
    }

    setInterval(() => {
      currentIdx = (currentIdx + 1) % photos.length;
      if (imgEl) {
        imgEl.style.opacity = '0.4';
        setTimeout(() => {
          imgEl.src = photos[currentIdx];
          imgEl.style.opacity = '1';
        }, 200);
      }
      if (dotsContainer) {
        dotsContainer.querySelectorAll('.s-dot').forEach((d, i) => {
          d.classList.toggle('active', i === currentIdx);
        });
      }
    }, 3600);
  }
  ['futsal', 'voli', 'jogging'].forEach(initHobbySlideshow);

  // =========================================================
  // 9. INTERACTIVE MOUNTAIN SUMMIT TELEMETRY (MULTI-MEDIA PHOTO & VIDEO)
  // =========================================================
  const summitsData = [
    {
      title: 'MOUNT IJEN (2X SUMMITS)',
      locEn: 'BANYUWANGI — BONDOWOSO, EAST JAVA • 2,386 MDPL',
      locId: 'BANYUWANGI — BONDOWOSO, JAWA TIMUR • 2.386 MDPL',
      badge: '2X SUMMITS • CRATER RIM',
      countBadge: 'SUMMIT LOG: 2X ASCENTS',
      coords: '8°03\'30"S 114°14\'30"E',
      elevation: 2386,
      pinX: 485,
      media: [
        { type: 'image', src: 'assets/hobby-hiking.jpg', label: 'SUMMIT #1 • CRATER RIM' },
        { type: 'video', src: 'assets/ijen-video-1.mp4', label: 'SUNRISE TIMELAPSE • VIDEO' },
        { type: 'image', src: 'assets/ijen-2.jpg', label: 'SUMMIT #2 • BLUE FIRE TRAIL' }
      ],
      descEn: 'Completed two sunrise ascents to the turquoise crater rim of Mount Ijen—navigating steep volcanic trails in freezing pre-dawn temperatures.',
      descId: 'Menyelesaikan dua kali pendakian matahari terbit menuju bibir kawah Gunung Ijen—menembus jalur vulkanik terjal di suhu dini hari.'
    },
    {
      title: 'BUKIT BOKONG & MT. PANDERMAN',
      locEn: 'BATU, EAST JAVA • 2,045 MDPL',
      locId: 'KOTA BATU, JAWA TIMUR • 2.045 MDPL',
      badge: 'RIDGE & SUMMIT • BATU',
      countBadge: 'SUMMIT LOG: COMPLETED',
      coords: '7°54\'14"S 112°29\'48"E',
      elevation: 2045,
      pinX: 345,
      media: [
        { type: 'image', src: 'assets/hiking-1.jpg', label: 'MT. PANDERMAN SUMMIT' },
        { type: 'video', src: 'assets/panderman-video.mp4', label: 'BUKIT BOKONG RIDGE • VIDEO' },
        { type: 'image', src: 'assets/bokong-1.jpg', label: 'SAVANNA RIDGE VIEW' }
      ],
      descEn: 'Traversed the scenic grass ridge of Bukit Bokong leading up to the summit of Mount Panderman with panoramic views over Batu city.',
      descId: 'Menyusuri punggungan sabana Bukit Bokong hingga menjejak puncak Gunung Panderman dengan panorama lembah Kota Batu dari ketinggian.'
    },
    {
      title: 'BUKIT CENDONO',
      locEn: 'PACET, MOJOKERTO • 1,131 MDPL',
      locId: 'PACET, MOJOKERTO • 1.131 MDPL',
      badge: 'HIGHLAND TRAIL • MOJOKERTO',
      countBadge: 'SUMMIT LOG: COMPLETED',
      coords: '7°41\'12"S 112°33\'05"E',
      elevation: 1131,
      pinX: 195,
      media: [
        { type: 'image', src: 'assets/hiking-2.jpg', label: 'BUKIT CENDONO PEAK' },
        { type: 'video', src: 'assets/cendono-video.mp4', label: 'PINE RIDGE TRAIL • VIDEO' }
      ],
      descEn: 'Hiked through pine forests and steep ridgelines to reach the peak of Bukit Cendono, framed by Mount Welirang and Anjasmoro.',
      descId: 'Mendaki jalur hutan pinus dan tanjakan punggungan menuju puncak Bukit Cendono dengan latar megah Gunung Welirang dan Anjasmoro.'
    },
    {
      title: 'BUKIT PREMIUM',
      locEn: 'TRAWAS, MOJOKERTO • 1,005 MDPL',
      locId: 'TRAWAS, MOJOKERTO • 1.005 MDPL',
      badge: 'SCENIC RIDGE • TRAWAS',
      countBadge: 'SUMMIT LOG: COMPLETED',
      coords: '7°39\'45"S 112°35\'18"E',
      elevation: 1005,
      pinX: 95,
      media: [
        { type: 'image', src: 'assets/hiking-3.jpg', label: 'BUKIT PREMIUM RIDGE' },
        { type: 'video', src: 'assets/premium-video.mp4', label: 'MORNING CLOUDS • VIDEO' }
      ],
      descEn: 'An invigorating ridge hike at Bukit Premium overlooking Mount Penanggungan and morning cloud inversions across Trawas.',
      descId: 'Pendakian santai menyusuri punggungan Bukit Premium menghadap langsung gagahnya Gunung Penanggungan dan lautan awan pagi Trawas.'
    }
  ];

  let activeIdx = 0;
  let activeMediaIdx = 0;
  let currentElevation = 2386;
  let replayTimer = null;

  const counterEl = document.getElementById('elevation-counter');
  const titleEl = document.getElementById('summit-active-title');
  const locEl = document.getElementById('summit-active-loc');
  const descEl = document.getElementById('summit-active-desc');
  const badgeEl = document.getElementById('summit-badge-tag');
  const countBadgeEl = document.getElementById('summit-count-badge');
  const coordsEl = document.getElementById('summit-coords');
  const imgEl = document.getElementById('summit-active-img');
  const videoEl = document.getElementById('summit-active-video');
  const dotsWrap = document.getElementById('summit-media-dots');
  const stepEl = document.getElementById('summit-step-indicator');
  const photoTrigger = document.getElementById('summit-photo-trigger');

  function animateCounter(target) {
    if (!counterEl) return;
    if (window.gsap) {
      const obj = { val: currentElevation };
      window.gsap.to(obj, {
        val: target,
        duration: 0.65,
        ease: 'power2.out',
        onUpdate: () => { counterEl.textContent = Math.round(obj.val); }
      });
    } else {
      counterEl.textContent = target;
    }
    currentElevation = target;
  }

  function renderSummitMedia(mediaIdx) {
    const summit = summitsData[activeIdx];
    if (!summit || !summit.media || !summit.media.length) return;
    activeMediaIdx = (mediaIdx + summit.media.length) % summit.media.length;
    const mediaItem = summit.media[activeMediaIdx];

    if (badgeEl) {
      const prefix = mediaItem.type === 'video' ? '▶ VIDEO • ' : '';
      badgeEl.textContent = prefix + (mediaItem.label || summit.badge);
    }

    if (mediaItem.type === 'video') {
      if (imgEl) imgEl.style.display = 'none';
      if (videoEl) {
        videoEl.style.display = 'block';
        videoEl.src = mediaItem.src;
        videoEl.load();
        videoEl.play().catch(() => {});
        videoEl.onerror = () => {
          videoEl.style.display = 'none';
          if (imgEl) {
            imgEl.style.display = 'block';
            imgEl.src = summit.media[0].src || 'assets/profile.jpg';
          }
        };
      }
    } else {
      if (videoEl) {
        videoEl.pause();
        videoEl.style.display = 'none';
      }
      if (imgEl) {
        imgEl.style.display = 'block';
        imgEl.style.opacity = '0.35';
        setTimeout(() => {
          imgEl.src = mediaItem.src;
          imgEl.style.opacity = '1';
        }, 120);
      }
    }

    if (dotsWrap) {
      dotsWrap.innerHTML = summit.media.map((m, i) => `
        <button type="button" class="summit-media-dot ${i === activeMediaIdx ? 'active' : ''}"
                data-media-idx="${i}" title="${m.type === 'video' ? 'Video' : 'Photo'} ${i + 1}"></button>
      `).join('');
      dotsWrap.querySelectorAll('.summit-media-dot').forEach((dot) => {
        dot.addEventListener('click', (e) => {
          e.stopPropagation();
          renderSummitMedia(Number(dot.getAttribute('data-media-idx')));
        });
      });
    }
  }

  function selectSummit(idx, skipMediaReset = false) {
    activeIdx = (idx + summitsData.length) % summitsData.length;
    const item = summitsData[activeIdx];
    if (!item) return;

    const lang = localStorage.getItem('ghazali_lang') || 'en';
    document.querySelectorAll('.summit-pill-btn, .summit-pin-group').forEach((el) => {
      el.classList.toggle('active', Number(el.getAttribute('data-summit-idx')) === activeIdx);
    });

    if (titleEl) titleEl.textContent = item.title;
    if (locEl) locEl.textContent = lang === 'id' ? item.locId : item.locEn;
    if (descEl) descEl.textContent = lang === 'id' ? item.descId : item.descEn;
    if (countBadgeEl) countBadgeEl.textContent = item.countBadge;
    if (coordsEl) coordsEl.textContent = item.coords;
    if (stepEl) stepEl.textContent = `PEAK 0${activeIdx + 1} / 04`;

    if (!skipMediaReset) renderSummitMedia(0);
    animateCounter(item.elevation);
  }

  const mediaPrevBtn = document.getElementById('summit-media-prev');
  const mediaNextBtn = document.getElementById('summit-media-next');
  if (mediaPrevBtn) mediaPrevBtn.addEventListener('click', (e) => { e.stopPropagation(); renderSummitMedia(activeMediaIdx - 1); });
  if (mediaNextBtn) mediaNextBtn.addEventListener('click', (e) => { e.stopPropagation(); renderSummitMedia(activeMediaIdx + 1); });

  document.querySelectorAll('.summit-pill-btn, .summit-pin-group').forEach((el) => {
    const idx = Number(el.getAttribute('data-summit-idx'));
    el.addEventListener('click', () => { stopReplay(); selectSummit(idx); });
    el.addEventListener('mouseenter', () => {
      if (!replayTimer && idx !== activeIdx) {
        selectSummit(idx);
        if (window.soundEngine) window.soundEngine.playHover();
      }
    });
  });

  const prevBtn = document.getElementById('prev-summit-btn');
  const nextBtn = document.getElementById('next-summit-btn');
  if (prevBtn) prevBtn.addEventListener('click', () => { stopReplay(); selectSummit(activeIdx - 1); });
  if (nextBtn) nextBtn.addEventListener('click', () => { stopReplay(); selectSummit(activeIdx + 1); });

  const replayBtn = document.getElementById('replay-ascent-btn');
  function stopReplay() {
    if (replayTimer) { clearInterval(replayTimer); replayTimer = null; }
    if (replayBtn) {
      replayBtn.classList.remove('playing');
      replayBtn.textContent = '▶ REPLAY ASCENT';
    }
  }

  if (replayBtn) {
    replayBtn.addEventListener('click', () => {
      if (replayTimer) { stopReplay(); return; }
      const ascentOrder = [3, 2, 1, 0];
      let step = 0;
      replayBtn.classList.add('playing');
      replayBtn.textContent = '■ STOP REPLAY';
      selectSummit(ascentOrder[step]);
      replayTimer = setInterval(() => {
        step++;
        if (step >= ascentOrder.length) { stopReplay(); return; }
        selectSummit(ascentOrder[step]);
        if (window.soundEngine) window.soundEngine.playHover();
      }, 1500);
    });
  }

  // Altimeter Crosshair Scrubber
  const ridgeWrap = document.getElementById('ridge-svg-wrap');
  const altHud = document.getElementById('altimeter-hud');
  const altLine = document.getElementById('altimeter-vline');
  const altDot = document.getElementById('altimeter-dot');
  const altBox = document.getElementById('altimeter-box');
  const altText = document.getElementById('altimeter-text');
  const bgLayer = document.getElementById('ridge-bg-layer');
  const fgLayer = document.getElementById('ridge-fg-layer');

  const ridgePoints = [
    { x: 0, y: 210 }, { x: 95, y: 155 }, { x: 195, y: 142 },
    { x: 345, y: 74 }, { x: 485, y: 42 }, { x: 600, y: 135 }
  ];

  function getYOnRidge(x) {
    for (let i = 0; i < ridgePoints.length - 1; i++) {
      const p1 = ridgePoints[i], p2 = ridgePoints[i + 1];
      if (x >= p1.x && x <= p2.x) return p1.y + ((x - p1.x) / (p2.x - p1.x)) * (p2.y - p1.y);
    }
    return 150;
  }

  if (ridgeWrap && altHud) {
    ridgeWrap.addEventListener('mousemove', (e) => {
      const rect = ridgeWrap.getBoundingClientRect();
      const normX = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
      const svgX = normX * 600;
      const svgY = getYOnRidge(svgX);

      const shiftX = (normX - 0.5) * 14;
      if (bgLayer) bgLayer.style.transform = `translateX(${-shiftX}px)`;
      if (fgLayer) fgLayer.style.transform = `translateX(${shiftX * 0.45}px)`;

      altHud.style.opacity = '1';
      if (altLine) { altLine.setAttribute('x1', svgX); altLine.setAttribute('x2', svgX); }
      if (altDot) { altDot.setAttribute('cx', svgX); altDot.setAttribute('cy', svgY); }
      const clampedBoxX = Math.max(4, Math.min(520, svgX - 38));
      if (altBox) altBox.setAttribute('x', clampedBoxX);
      if (altText) {
        altText.setAttribute('x', clampedBoxX + 38);
        const estMdpl = Math.round(450 + ((210 - svgY) / 168) * 1936);
        altText.textContent = `${estMdpl} MDPL`;
      }

      if (!replayTimer) {
        const nearest = summitsData.findIndex((s) => Math.abs(s.pinX - svgX) < 26);
        if (nearest !== -1 && nearest !== activeIdx) selectSummit(nearest);
      }
    });

    ridgeWrap.addEventListener('mouseleave', () => {
      altHud.style.opacity = '0';
      if (bgLayer) bgLayer.style.transform = 'translateX(0)';
      if (fgLayer) fgLayer.style.transform = 'translateX(0)';
    });
  }

  // Lightbox untuk foto maupun video
  const lightboxModal = document.getElementById('lightbox-modal');
  const lightboxClose = document.getElementById('lightbox-close');
  const lightboxImg = document.getElementById('lightbox-img');
  const lightboxVid = document.getElementById('lightbox-video');
  const lightboxCap = document.getElementById('lightbox-caption');

  function closeLightbox() {
    if (!lightboxModal) return;
    lightboxModal.classList.remove('open');
    if (lightboxVid) { lightboxVid.pause(); lightboxVid.src = ''; }
  }
  if (lightboxClose) lightboxClose.addEventListener('click', closeLightbox);
  if (lightboxModal) {
    lightboxModal.addEventListener('click', (e) => { if (e.target === lightboxModal) closeLightbox(); });
  }
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeLightbox(); });

  document.querySelectorAll('.hobby-slideshow').forEach((slideBox) => {
    slideBox.style.cursor = 'pointer';
    slideBox.addEventListener('click', () => {
      const currentImg = slideBox.querySelector('img');
      if (!lightboxModal || !lightboxImg || !currentImg) return;
      if (lightboxVid) { lightboxVid.pause(); lightboxVid.style.display = 'none'; }
      lightboxImg.style.display = 'block';
      lightboxImg.src = currentImg.src;
      if (lightboxCap) lightboxCap.textContent = slideBox.getAttribute('data-caption') || '';
      lightboxModal.classList.add('open');
    });
  });

  document.querySelectorAll('[data-lightbox]').forEach((slot) => {
    slot.addEventListener('click', () => {
      if (!lightboxModal || !lightboxImg) return;
      if (lightboxVid) { lightboxVid.pause(); lightboxVid.style.display = 'none'; }
      lightboxImg.style.display = 'block';
      lightboxImg.src = slot.getAttribute('data-lightbox');
      if (lightboxCap) lightboxCap.textContent = slot.getAttribute('data-caption') || '';
      lightboxModal.classList.add('open');
    });
  });

  if (photoTrigger) {
    photoTrigger.addEventListener('click', () => {
      const summit = summitsData[activeIdx];
      const mediaItem = summit && summit.media[activeMediaIdx];
      if (!lightboxModal || !mediaItem) return;

      if (mediaItem.type === 'video' && lightboxVid && lightboxImg) {
        lightboxImg.style.display = 'none';
        lightboxVid.style.display = 'block';
        lightboxVid.src = mediaItem.src;
        lightboxVid.play().catch(() => {});
      } else if (lightboxImg && lightboxVid) {
        lightboxVid.pause();
        lightboxVid.style.display = 'none';
        lightboxImg.style.display = 'block';
        lightboxImg.src = mediaItem.src;
      }
      if (lightboxCap && titleEl) lightboxCap.textContent = `${titleEl.textContent} — ${mediaItem.label || ''}`;
      lightboxModal.classList.add('open');
    });
  }

  selectSummit(0);

  // =========================================================
  // 10. WHATSAPP DIRECT & AUTO-TEMPLATE EMAIL
  // =========================================================
  const waNumber = '6282128598690'; // <-- GANTI DENGAN NOMOR WHATSAPP KAMU (format 628xxx)
  const waMessage = 'Halo Ghazali! Saya melihat portofolio kamu dan tertarik untuk berdiskusi mengenai kolaborasi / project (Sistem / Desain Visual / Foto & Editing). Boleh kita ngobrol lebih lanjut?';
  const waUrl = `https://wa.me/${waNumber}?text=${encodeURIComponent(waMessage)}`;

  ['nav-wa-btn', 'contact-wa-btn'].forEach((id) => {
    const el = document.getElementById(id);
    if (el) el.setAttribute('href', waUrl);
  });

  const sendEmailBtn = document.getElementById('send-email-btn');
  if (sendEmailBtn) {
    const recipient = 'mhmdghzli20@gmail.com';
    const subject = 'Collaboration / Project Inquiry — [Your Name / Organization]';
    const body = `Hi Ghazali,\n\nI came across your portfolio and would love to discuss a potential collaboration / project:\n\n• Name / Organization: \n• Scope (Systems Engineering / Visual Design / Photography & Editing): \n• Brief Overview: \n• Target Timeline: \n\nBest regards,`;
    sendEmailBtn.setAttribute('href', `mailto:${recipient}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`);
  }

  const copyBtn = document.getElementById('copy-email-btn');
  if (copyBtn) {
    copyBtn.addEventListener('click', () => {
      navigator.clipboard.writeText('mhmdghzli20@gmail.com');
      const orig = copyBtn.textContent;
      copyBtn.textContent = 'COPIED TO CLIPBOARD ✓';
      setTimeout(() => { copyBtn.textContent = orig; }, 2200);
    });
  }

  // =========================================================
  // 11. BILINGUAL SWITCHER (ENGLISH DEFAULT <-> INDONESIAN)
  // =========================================================
  const translations = {
    en: {
      scrollCue: '[ SCROLL TO ENTER ↓ ]',
      specCampus: 'B.S. INFORMATION SYSTEMS — TELKOM UNIVERSITY SURABAYA',
      specActive: "VICE HEAD OF CREATIVE MEDIA DEPT — IMAMI '26/27",
      dossierBio: 'Bridging software engineering, student organization leadership, event photography, and cohesive visual direction.',
      roleImami: 'VICE HEAD OF CREATIVE MEDIA DEPARTMENT',
      yearPresent: '2026—PRESENT',
      rolePkkmb: 'COORDINATOR OF PDD DIVISION (PUBLICATION, DOCUMENTATION & DESIGN)',
      roleSuriang: 'VICE CHAIRPERSON OF THE ORGANIZING COMMITTEE',
      roleKms: 'VICE PRESIDENT 2026 (COMPLETED NOV 2026) • MC FIRST GATHERING • PDD DIVISION SUMATRAN CULTURAL FESTIVAL 2025 • EVENT DIVISION KMS VOLUNTEER',
      roleBem: 'PDD COORDINATOR RUNBAYA FEST 2026 • MC DIKLAT PKKMB DEWANGKARA MAETALA 2025 • EVENT DIVISION & MC PIM TUS 2025 • EVENT DIVISION INNOVATE FEST 2025 • PR DIVISION BEM GOES TO DESA',
      roleOsis: 'COORDINATOR OF NATIONAL DEFENSE DIVISION (TERM 2) • DIVISION MEMBER (TERM 1) • CHIEF ORGANIZER OF YOUTH PLEDGE & NATIONAL AWAKENING DAY',
      card1Meta: '01 / PDD DIVISION COORDINATOR',
      card1Desc: 'Led the core visual identity for welcoming incoming students at Telkom University Surabaya: crafting the Instagram grid system (<strong>@pkkmb.telusurabaya2026</strong>), <strong>Lanyard &amp; ID Card</strong> designs, committee uniforms (<strong>Korsa</strong>), the <strong>Freshmen Assignment Journal</strong>, and cross-division visual assets.',
      card2Meta: '02 / PDD DIVISION (DESIGN & BRANDING)',
      card2Desc: 'Focused on visual asset production and event branding for Keluarga Mahasiswa Sumatera 2025: designing the <strong>Main Stage Backdrop</strong>, <strong>Welcome Banner</strong>, and committee <strong>ID Cards &amp; Lanyards</strong>.',
      card3Desc: 'External event photography and visual post-processing (<em>color grading</em> &amp; <em>retouching</em>) for the <strong>Halloween</strong> night celebration at <strong>Merci Cafe</strong> (<strong>@mercicafe.id</strong>), capturing moody nocturnal ambiance and candid expressions.',
      btnViewIgPhoto: 'VIEW PHOTOS ON IG ↗',
      card4Meta: '04 / VICE CHAIRPERSON OF ORGANIZING COMMITTEE',
      card4Desc: 'Led cross-division operations and executive coordination as <strong>Vice Chairperson</strong> for the <strong>SURIANG 2026</strong> Sumatran Cultural Festival, successfully held on <strong>November 29, 2026</strong>.',
      card5Meta: '05 / VICE HEAD OF CREATIVE MEDIA',
      card5Desc: 'Continuing creative leadership at the regional student association level in Surabaya as <strong>Vice Head of the Creative Media Department</strong> for the <strong>2026/2027</strong> term.',
      btnOpenGithub: 'OPEN GITHUB PROFILE ↗',
      hobbyLabel: 'PHYSICAL & OUTDOOR ACTIVITIES',
      hobbyIntro: 'Away from code editors and design boards, balance is maintained through team sports and easy runs.',
      hobbyFutsalDesc: 'Regularly hitting the court with classmates and campus squads—sharpening quick reflexes, teamwork, and stamina under pressure.',
      hobbyVoliDesc: 'Playing volleyball in spare time as a rhythmic sport that builds court communication, coordination, and timing.',
      hobbyJoggingDesc: 'Casual runs to clear the mind while listening to <em>The Weeknd</em> &amp; R&amp;B rotations—staying consistent between lectures and events.',
      contactSub: 'Based in Surabaya, Indonesia — open for systems engineering, photography &amp; editing, visual direction, and creative collaborations.'
    },
    id: {
      scrollCue: '[ GULIR KE BAWAH ↓ ]',
      specCampus: 'S1 SISTEM INFORMASI — TELKOM UNIVERSITY KAMPUS SURABAYA',
      specActive: "WAKADEP MEDIA KREATIF — IMAMI '26/27",
      dossierBio: 'Menggabungkan rekayasa perangkat lunak, kepemimpinan organisasi daerah dan kampus, fotografi event, serta arahan visual kreatif.',
      roleImami: 'WAKIL KEPALA DEPARTEMEN (WAKADEP) DIVISI MEDIA KREATIF',
      yearPresent: '2026—SEKARANG',
      rolePkkmb: 'KOORDINATOR DIVISI PDD (PUBLIKASI, DOKUMENTASI & DESIGN)',
      roleSuriang: 'WAKIL KETUA PELAKSANA',
      roleKms: 'WAKIL KETUA UMUM 2026 (SELESAI & SERTIJAB NOV 2026) • MC FIRST GATHERING • DIVISI PDD FESTIVAL BUDAYA SUMATERA 2025 • DIVISI ACARA VOLUNTEER KMS',
      roleBem: 'KOORDINATOR PDD RUNBAYA FEST 2026 • MC DIKLAT PKKMB DEWANGKARA MAETALA 2025 • DIVISI ACARA & MC PIM TUS 2025 • DIVISI ACARA INNOVATE FEST 2025 • DIVISI HUMAS BEM GOES TO DESA',
      roleOsis: 'KOORDINATOR DIVISI BELA NEGARA (PERIODE 2) • ANGGOTA DIVISI BELA NEGARA (PERIODE 1) • KETUA PELAKSANA SUMPAH PEMUDA & HARI KEBANGKITAN NASIONAL',
      card1Meta: '01 / KOORDINATOR DIVISI PDD',
      card1Desc: 'Menangani kebutuhan desain visual utama untuk penyambutan mahasiswa baru Telkom University Surabaya: mulai dari grid feeds Instagram (<strong>@pkkmb.telusurabaya2026</strong>), desain <strong>Lanyard &amp; ID Card</strong>, kostum pakaian panitia (<strong>Korsa</strong>), <strong>Jurnal Penugasan Mahasiswa Baru</strong>, hingga membantu kebutuhan desain dari divisi lain.',
      card2Meta: '02 / DIVISI PDD (DESIGN & BRANDING)',
      card2Desc: 'Fokus pada pengerjaan aset desain dan publikasi acara budaya Keluarga Mahasiswa Sumatera 2025: merancang <strong>Stage Backdrop Utama</strong>, <strong>Welcome Banner</strong>, serta kebutuhan <strong>ID Card &amp; Lanyard</strong> panitia.',
      card3Desc: 'Proyek eksternal dokumentasi fotografi dan penyuntingan visual (<em>color grading</em> &amp; <em>retouching</em>) pada acara bertema <strong>Halloween</strong> di <strong>Merci Cafe</strong> (<strong>@mercicafe.id</strong>), menangkap atmosfer malam dan ekspresi pengunjung dengan nuansa sinematik.',
      btnViewIgPhoto: 'LIHAT HASIL FOTO DI IG ↗',
      card4Meta: '04 / WAKIL KETUA PELAKSANA',
      card4Desc: 'Mengemban tanggung jawab manajerial dan koordinasi lintas divisi sebagai <strong>Wakil Ketua Pelaksana</strong> dalam gelaran Festival Budaya Sumatera <strong>SURIANG 2026</strong>, yang telah sukses diselenggarakan pada <strong>29 November 2026</strong>.',
      card5Meta: '05 / WAKADEP MEDIA KREATIF',
      card5Desc: 'Melanjutkan kontribusi kreatif di tingkat ikatan mahasiswa daerah kota Surabaya sebagai <strong>Wakil Kepala Departemen (Wakadep) Divisi Media Kreatif</strong> untuk periode kepengurusan baru <strong>2026/2027</strong>.',
      btnOpenGithub: 'BUKA PROFIL GITHUB ↗',
      hobbyLabel: 'AKTIVITAS FISIK & OLAHRAGA',
      hobbyIntro: 'Di luar layar laptop dan desain event, keseimbangan energi dijaga lewat olahraga tim dan lari santai.',
      hobbyFutsalDesc: 'Rutin turun ke lapangan bareng teman kampus dan tim kelas—mengasah refleks cepat, kerja sama tim, dan stamina di bawah tekanan.',
      hobbyVoliDesc: 'Bermain voli di waktu luang sebagai olahraga ritmis yang melatih koordinasi, komunikasi lapangan, dan ketepatan momentum.',
      hobbyJoggingDesc: 'Lari santai untuk menyegarkan pikiran sambil mendengarkan playlist <em>The Weeknd</em> &amp; R&amp;B—menjaga kebugaran di sela jadwal kuliah dan kepanitiaan.',
      contactSub: 'Berbasis di Surabaya, Indonesia — terbuka untuk kolaborasi pengembangan sistem, fotografi &amp; editing, desain visual, maupun proyek kreatif lainnya.'
    }
  };

  function applyLanguage(lang) {
    const dict = translations[lang] || translations.en;
    document.documentElement.lang = lang;
    document.querySelectorAll('[data-i18n]').forEach((el) => {
      const key = el.getAttribute('data-i18n');
      if (dict[key]) el.innerHTML = dict[key];
    });
    document.querySelectorAll('.lang-btn').forEach((btn) => {
      btn.classList.toggle('active', btn.getAttribute('data-lang') === lang);
    });
    localStorage.setItem('ghazali_lang', lang);
    selectSummit(activeIdx, true);
  }

  document.querySelectorAll('.lang-btn').forEach((btn) => {
    btn.addEventListener('click', () => applyLanguage(btn.getAttribute('data-lang')));
  });

  applyLanguage(localStorage.getItem('ghazali_lang') || 'en');
});

// =========================================================
// ZERO-SHIFT KINETIC TEXT SCRAMBLE EFFECT (.scramble-text)
// =========================================================
document.addEventListener('DOMContentLoaded', () => {
  const scrambleChars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';

  function prepareScrambleElement(el) {
    if (el.dataset.scramblePrepared === '1') return;
    const originalText = (el.getAttribute('data-text') || el.textContent).trim();
    if (!originalText) return;

    el.setAttribute('data-text', originalText);
    el.classList.add('scramble-locked');
    el.innerHTML = `<span class="scramble-ghost">${originalText}</span><span class="scramble-live" aria-hidden="true">${originalText}</span>`;
    el.dataset.scramblePrepared = '1';
  }

  function runScramble(el) {
    if (!el) return;
    prepareScrambleElement(el);
    if (el.dataset.scrambling === '1') return;

    const originalText = el.getAttribute('data-text');
    const liveSpan = el.querySelector('.scramble-live');
    if (!originalText || !liveSpan) return;

    el.dataset.scrambling = '1';
    let iteration = 0;
    const totalLength = originalText.length;

    const interval = setInterval(() => {
      liveSpan.textContent = originalText
        .split('')
        .map((char, idx) => {
          if (char === ' ') return ' ';
          if (idx < iteration) return originalText[idx];
          return scrambleChars[Math.floor(Math.random() * scrambleChars.length)];
        })
        .join('');

      iteration += 0.48;
      if (iteration >= totalLength) {
        clearInterval(interval);
        liveSpan.textContent = originalText;
        el.dataset.scrambling = '0';
      }
    }, 24);
  }

  const scrambleElements = document.querySelectorAll('.scramble-text');
  scrambleElements.forEach(prepareScrambleElement);

  if ('IntersectionObserver' in window) {
    const scrambleObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) runScramble(entry.target);
        });
      },
      { threshold: 0.25 }
    );

    scrambleElements.forEach((el) => {
      scrambleObserver.observe(el);
      el.addEventListener('mouseenter', () => runScramble(el));
    });
  } else {
    scrambleElements.forEach((el) => {
      runScramble(el);
      el.addEventListener('mouseenter', () => runScramble(el));
    });
  }
});




// =========================================================
// MONOPO APERTURE OPENING & SUBTLE COVER PARALLAX
// =========================================================
document.addEventListener('DOMContentLoaded', () => {
  const introEl = document.getElementById('monopo-intro');
  const counterEl = document.getElementById('monopo-counter');
  const fillEl = document.getElementById('monopo-meter-fill');

  if (introEl && counterEl) {
    let val = 0;
    const timer = setInterval(() => {
      val += Math.floor(Math.random() * 14) + 8;
      if (val >= 100) {
        val = 100;
        counterEl.textContent = '100';
        if (fillEl) fillEl.style.width = '100%';
        clearInterval(timer);
        setTimeout(() => {
          introEl.classList.add('reveal');
          document.body.classList.add('monopo-opened');
        }, 320);
      } else {
        counterEl.textContent = String(val).padStart(3, '0');
        if (fillEl) fillEl.style.width = val + '%';
      }
    }, 45);
  } else {
    document.body.classList.add('monopo-opened');
  }

  const coverSection = document.getElementById('cover');
  const canvas = document.getElementById('hero-lusion-canvas');
  const coverFrame = document.getElementById('cover-frame');
  const coverTitle = document.getElementById('cover-title');

  if (!coverSection || !canvas) return;
  const ctx = canvas.getContext('2d');

  let width = (canvas.width = coverSection.offsetWidth);
  let height = (canvas.height = coverSection.offsetHeight);
  const mouse = { x: width * 0.5, y: height * 0.5, targetX: width * 0.5, targetY: height * 0.5 };

  window.addEventListener('resize', () => {
    width = canvas.width = coverSection.offsetWidth;
    height = canvas.height = coverSection.offsetHeight;
  });

  coverSection.addEventListener('mousemove', (e) => {
    const rect = coverSection.getBoundingClientRect();
    mouse.targetX = e.clientX - rect.left;
    mouse.targetY = e.clientY - rect.top;
  });

  const particles = Array.from({ length: 32 }, () => ({
    x: Math.random() * width,
    y: Math.random() * height,
    vx: (Math.random() - 0.5) * 0.18,
    vy: -Math.random() * 0.28 - 0.05,
    r: Math.random() * 1.4 + 0.4,
    alpha: Math.random() * 0.35 + 0.1,
    isCrimson: Math.random() > 0.6
  }));

  function animateCover() {
    mouse.x += (mouse.targetX - mouse.x) * 0.08;
    mouse.y += (mouse.targetY - mouse.y) * 0.08;

    const normX = (mouse.x / Math.max(1, width)) - 0.5;
    const normY = (mouse.y / Math.max(1, height)) - 0.5;

    if (document.body.classList.contains('monopo-opened') && coverFrame) {
      coverFrame.style.transform = `scale(1) translate3d(${(-normX * 15).toFixed(1)}px, ${(-normY * 11).toFixed(1)}px, 0)`;
    }
    if (coverTitle) {
      coverTitle.style.transform = `translate3d(${(normX * 9).toFixed(1)}px, ${(normY * 7).toFixed(1)}px, 0)`;
    }

    ctx.clearRect(0, 0, width, height);
    particles.forEach((p) => {
      p.x += p.vx;
      p.y += p.vy;
      if (p.y < -10) { p.y = height + 10; p.x = Math.random() * width; }
      if (p.x < -10) p.x = width + 10;
      if (p.x > width + 10) p.x = -10;

      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fillStyle = p.isCrimson
        ? `rgba(255, 45, 45, ${p.alpha})`
        : `rgba(242, 239, 233, ${p.alpha * 0.6})`;
      ctx.fill();
    });

    requestAnimationFrame(animateCover);
  }

  requestAnimationFrame(animateCover);
});


// =========================================================
// MACOS FROSTED GLASS NAVBAR SCROLL STATE
// =========================================================
window.addEventListener('scroll', () => {
  const nav = document.getElementById('main-navbar') || document.querySelector('.navbar');
  if (!nav) return;
  if (window.scrollY > 24) {
    nav.classList.add('scrolled');
  } else {
    nav.classList.remove('scrolled');
  }
}, { passive: true });




// =========================================================
// UNIVERSAL ANCHOR NAVIGATION UNTUK SELURUH MENU NAVBAR
// =========================================================
document.addEventListener('click', (e) => {
  const anchor = e.target.closest('.navbar a[href^="#"]');
  if (!anchor) return;

  const hash = anchor.getAttribute('href');
  if (!hash || hash === '#') return;

  const targetEl = document.querySelector(hash);
  if (!targetEl) return;

  e.preventDefault();
  const offsetTop = targetEl.getBoundingClientRect().top + window.scrollY - 76;

  if (window.lenis && typeof window.lenis.scrollTo === 'function') {
    window.lenis.scrollTo(targetEl, { offset: -76 });
  } else {
    window.scrollTo({ top: Math.max(0, offsetTop), behavior: 'smooth' });
  }
});

window.addEventListener('load', () => {
  const coverSection = document.getElementById('cover') || document.querySelector('.bessinski-cover');
  if (coverSection && window.THREE && !document.getElementById('webgl-3d-hero-canvas')) {
    const canvas = document.createElement('canvas');
    canvas.id = 'webgl-3d-hero-canvas';
    coverSection.prepend(canvas);
    const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(coverSection.offsetWidth, coverSection.offsetHeight);
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(45, coverSection.offsetWidth / Math.max(1, coverSection.offsetHeight), 0.1, 100);
    camera.position.z = 7.5;
    const group = new THREE.Group();
    scene.add(group);
    const coreMesh = new THREE.Mesh(new THREE.IcosahedronGeometry(2.15, 1), new THREE.MeshBasicMaterial({ color: 0xe50914, wireframe: true, transparent: true, opacity: 0.28 }));
    const innerMesh = new THREE.Mesh(new THREE.OctahedronGeometry(1.25, 0), new THREE.MeshBasicMaterial({ color: 0xff3b3b, wireframe: true, transparent: true, opacity: 0.42 }));
    const ring1 = new THREE.Mesh(new THREE.TorusGeometry(3.1, 0.014, 12, 100), new THREE.MeshBasicMaterial({ color: 0xff2a2a, transparent: true, opacity: 0.35 }));
    ring1.rotation.set(Math.PI * 0.34, Math.PI * 0.18, 0);
    const ring2 = new THREE.Mesh(new THREE.TorusGeometry(3.65, 0.01, 12, 100), new THREE.MeshBasicMaterial({ color: 0xf2efe9, transparent: true, opacity: 0.16 }));
    ring2.rotation.set(-Math.PI * 0.28, -Math.PI * 0.22, 0);
    group.add(coreMesh, innerMesh, ring1, ring2);
    const starCount = window.innerWidth < 768 ? 140 : 280;
    const starPos = new Float32Array(starCount * 3);
    for (let i = 0; i < starCount * 3; i++) starPos[i] = (Math.random() - 0.5) * 18;
    const starGeo = new THREE.BufferGeometry();
    starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
    const stars = new THREE.Points(starGeo, new THREE.PointsMaterial({ color: 0xff4d4d, size: 0.045, transparent: true, opacity: 0.65 }));
    scene.add(stars);
    let mx = 0, my = 0;
    window.addEventListener('mousemove', (e) => { mx = (e.clientX / window.innerWidth - 0.5) * 2; my = (e.clientY / window.innerHeight - 0.5) * 2; }, { passive: true });
    window.addEventListener('resize', () => {
      camera.aspect = coverSection.offsetWidth / Math.max(1, coverSection.offsetHeight);
      camera.updateProjectionMatrix();
      renderer.setSize(coverSection.offsetWidth, coverSection.offsetHeight);
    });
    const animate3D = () => {
      const sr = Math.min(1.5, window.scrollY / Math.max(1, window.innerHeight));
      coreMesh.rotation.y += 0.0035 + sr * 0.012;
      coreMesh.rotation.x += 0.002;
      innerMesh.rotation.y -= 0.006;
      ring1.rotation.z += 0.0045;
      ring2.rotation.z -= 0.003;
      stars.rotation.y += 0.0008;
      group.rotation.y += (mx * 0.45 - group.rotation.y) * 0.05;
      group.rotation.x += (-my * 0.35 - group.rotation.x) * 0.05;
      camera.position.z = 7.5 - sr * 2.2;
      if (window.scrollY < window.innerHeight * 1.4) renderer.render(scene, camera);
      requestAnimationFrame(animate3D);
    };
    animate3D();
  }

  const card = document.getElementById('staff-pass-card');
  const lanyard = document.querySelector('.lanyard-svg');
  if (card && card.dataset.exact3d !== '1') {
    card.dataset.exact3d = '1';
    let dragging = false, hovering = false, rubbing = false;
    let sx = 0, sy = 0, tx = 0, ty = 0, cx = 0, cy = 0, trx = 0, try_ = 0, crx = 0, cry = 0, phase = 0;
    card.addEventListener('pointermove', (e) => {
      const r = card.getBoundingClientRect();
      const px = e.clientX - r.left, py = e.clientY - r.top;
      card.style.setProperty('--card-gx', px + 'px');
      card.style.setProperty('--card-gy', py + 'px');
      card.style.setProperty('--card-gop', '0.9');
      rubbing = Boolean(e.target.closest('#heat-photo-wrap'));
      if (dragging) {
        tx = Math.max(-85, Math.min(85, e.clientX - sx));
        ty = Math.max(-60, Math.min(60, e.clientY - sy));
        try_ = tx * 0.28; trx = -ty * 0.28;
      } else {
        const nx = (px - r.width / 2) / Math.max(1, r.width / 2);
        const ny = (py - r.height / 2) / Math.max(1, r.height / 2);
        const f = rubbing ? 0 : 15;
        try_ = Math.max(-18, Math.min(18, nx * f));
        trx = Math.max(-18, Math.min(18, -ny * f));
      }
    });
    card.addEventListener('pointerenter', () => { hovering = true; });
    card.addEventListener('pointerdown', (e) => {
      if (e.target.closest('#heat-photo-wrap') || e.target.closest('button') || e.target.closest('a')) return;
      dragging = true; sx = e.clientX - tx; sy = e.clientY - ty;
      card.setPointerCapture(e.pointerId);
    });
    const release = () => { dragging = false; tx = 0; ty = 0; trx = 0; try_ = 0; card.style.setProperty('--card-gop', '0.35'); };
    card.addEventListener('pointerup', release);
    card.addEventListener('pointercancel', release);
    card.addEventListener('pointerleave', () => { hovering = false; rubbing = false; if (!dragging) release(); });
    const tick = () => {
      phase += 0.038;
      const sway = (dragging || rubbing) ? 0 : (hovering ? 0.7 : 1);
      const idleZ = Math.sin(phase) * 2.4 * sway;
      const idleY = Math.cos(phase * 0.85) * 3.2 * sway;
      cx += (tx - cx) * 0.14; cy += (ty - cy) * 0.14;
      crx += (trx - crx) * 0.14; cry += (try_ - cry) * 0.14;
      const totalZ = cx * 0.11 + idleZ, totalY = cy + idleY;
      card.style.setProperty('transform', 'perspective(1200px) translate3d(' + cx.toFixed(1) + 'px, ' + totalY.toFixed(1) + 'px, 0) rotateX(' + crx.toFixed(2) + 'deg) rotateY(' + cry.toFixed(2) + 'deg) rotateZ(' + totalZ.toFixed(2) + 'deg)', 'important');
      if (lanyard) lanyard.style.setProperty('transform', 'translate3d(' + (cx * 0.35).toFixed(1) + 'px, 0, 0) rotateZ(' + (-totalZ * 0.7).toFixed(2) + 'deg) scaleY(' + (1 + cy * 0.0025).toFixed(3) + ')', 'important');
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }

  document.querySelectorAll('#creative-vault article, #creative-vault .stack-card, #repo-grid > *, #ba-grid > *, #off-duty .bento-card').forEach((c) => {
    if (c.id === 'staff-pass-card') return;
    c.classList.add('card-3d-tilt');
    c.addEventListener('mousemove', (e) => {
      const r = c.getBoundingClientRect();
      const x = e.clientX - r.left, y = e.clientY - r.top;
      const rx = (((y - r.height / 2) / Math.max(1, r.height / 2)) * -5.5).toFixed(2);
      const ry = (((x - r.width / 2) / Math.max(1, r.width / 2)) * 5.5).toFixed(2);
      c.style.setProperty('--spot-x', x + 'px');
      c.style.setProperty('--spot-y', y + 'px');
      c.style.transform = 'perspective(900px) rotateX(' + rx + 'deg) rotateY(' + ry + 'deg) translateY(-4px)';
    });
    c.addEventListener('mouseleave', () => { c.style.transform = ''; });
  });
});

window.addEventListener("load",()=>{const w=document.getElementById("heat-photo-wrap"),c=document.getElementById("staff-pass-card");if(w&&c){w.addEventListener("pointerenter",()=>{c.dataset.rubLock="1"});w.addEventListener("pointerleave",()=>{delete c.dataset.rubLock});const o=c.style.setProperty.bind(c.style);c.style.setProperty=(p,v,pr)=>{if(p==="transform"&&c.dataset.rubLock==="1"){o(p,"perspective(1200px) translate3d(0px,0px,0) rotateX(0deg) rotateY(0deg) rotateZ(0deg)","important");return;}o(p,v,pr);};}});
window.addEventListener("load",()=>{const d=document.querySelector(".cursor-dot"),p=document.querySelector(".cursor-pill");if(d&&p){document.addEventListener("mousemove",(e)=>{d.style.left=e.clientX+"px";d.style.top=e.clientY+"px";p.style.left=e.clientX+"px";p.style.top=(e.clientY-26)+"px";const t=e.target.closest("[data-cursor]");if(t){p.textContent=t.getAttribute("data-cursor");p.classList.add("active");}else{p.classList.remove("active");}},{passive:true});}});
window.addEventListener("load",()=>{let d=document.querySelector(".cursor-dot"),p=document.querySelector(".cursor-pill");if(!d){d=document.createElement("div");d.className="cursor-dot";document.body.appendChild(d);}if(!p){p=document.createElement("div");p.className="cursor-pill";document.body.appendChild(p);}Object.assign(d.style,{position:"fixed",width:"8px",height:"8px",borderRadius:"50%",background:"#ff2a2a",boxShadow:"0 0 12px #ff2a2a",pointerEvents:"none",zIndex:"999999",transform:"translate(-50%,-50%)",display:"block"});Object.assign(p.style,{position:"fixed",padding:"4px 10px",borderRadius:"999px",background:"rgba(15,15,20,0.92)",border:"1px solid rgba(255,42,42,0.55)",color:"#f5f3ee",fontSize:"10px",fontFamily:"monospace",letterSpacing:"0.14em",pointerEvents:"none",zIndex:"999999",transform:"translate(-50%,-150%)",transition:"opacity 0.15s ease",opacity:"0",whiteSpace:"nowrap"});document.addEventListener("mousemove",(e)=>{d.style.left=e.clientX+"px";d.style.top=e.clientY+"px";p.style.left=e.clientX+"px";p.style.top=e.clientY+"px";const t=e.target.closest("[data-cursor]");if(t){p.textContent=t.getAttribute("data-cursor");p.classList.add("active");p.style.setProperty("opacity","1","important");p.style.setProperty("display","block","important");}else{p.classList.remove("active");p.style.setProperty("opacity","0","important");}},{passive:true});});
window.addEventListener("load",()=>{document.querySelectorAll(".hobby-slideshow").forEach((box)=>{box.addEventListener("click",(e)=>{const activeImg=box.querySelector("img.active")||box.querySelector("img");const modal=document.getElementById("lightbox-modal")||document.querySelector(".lightbox-modal,[id*=lightbox]");const modalImg=modal&&modal.querySelector("img");const modalCap=modal&&modal.querySelector("[id*=caption],.lightbox-caption,p,span");if(activeImg&&modal&&modalImg){e.stopPropagation();modalImg.src=activeImg.src;if(modalCap)modalCap.textContent=box.getAttribute("data-caption")||activeImg.alt||"";modal.classList.add("active","open");modal.style.display="flex";modal.style.opacity="1";modal.style.pointerEvents="auto";}});});});
window.addEventListener("load",()=>{document.querySelectorAll(".hobby-slideshow").forEach((box)=>{box.style.cursor="zoom-in";box.addEventListener("click",(e)=>{e.stopImmediatePropagation();const imgs=Array.from(box.querySelectorAll("img"));let targetImg=imgs.find(im=>im.classList.contains("active")||getComputedStyle(im).opacity==="1"&&getComputedStyle(im).display!=="none")||imgs[0];let src=targetImg?targetImg.src:"";if(!src){const bgEl=[box,...box.querySelectorAll("*")].find(el=>getComputedStyle(el).backgroundImage&&getComputedStyle(el).backgroundImage!=="none");if(bgEl)src=getComputedStyle(bgEl).backgroundImage.replace(/^url\(["']?|["']?\)$/g,"");}if(!src)return;const cap=box.getAttribute("data-caption")||(targetImg&&targetImg.alt)||"";const existingModal=document.querySelector("#lightbox,#lightbox-modal,.lightbox,.media-lightbox,[id*=lightbox]");if(existingModal){const mImg=existingModal.querySelector("img");const mCap=existingModal.querySelector("p,figcaption,[id*=caption],[class*=caption]");if(mImg)mImg.src=src;if(mCap)mCap.textContent=cap;existingModal.classList.add("active","open","show");existingModal.style.display="flex";existingModal.style.opacity="1";existingModal.style.visibility="visible";existingModal.style.pointerEvents="auto";}else{let ov=document.getElementById("ghazali-zoom-overlay");if(!ov){ov=document.createElement("div");ov.id="ghazali-zoom-overlay";Object.assign(ov.style,{position:"fixed",inset:"0",background:"rgba(5,5,8,0.92)",backdropFilter:"blur(10px)",display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",zIndex:"999998",padding:"24px",cursor:"zoom-out"});ov.innerHTML="<img style=\"max-width:90vw;max-height:80vh;border-radius:12px;border:1px solid rgba(255,42,42,0.45);box-shadow:0 24px 60px rgba(0,0,0,0.85);object-fit:contain\"><p style=\"margin-top:14px;color:#f4f2ed;font-family:monospace;font-size:12px;letter-spacing:0.08em;text-align:center\"></p>";ov.addEventListener("click",()=>ov.style.display="none");document.body.appendChild(ov);}ov.querySelector("img").src=src;ov.querySelector("p").textContent=cap;ov.style.display="flex";}},true);});});
window.addEventListener("load",()=>{const syncRepoIdx=()=>{document.querySelectorAll("#repo-grid > *").forEach((el,i)=>el.style.setProperty("--repo-idx",i));};syncRepoIdx();setTimeout(syncRepoIdx,800);});