let ytPlayer = null;
let ytApiReady = false;
let pendingTrack = null;

function playTrackInPlayer(track) {
  if (!track) return;
  const fallbackLink = document.getElementById('yt-direct-link');
  if (fallbackLink) {
    const q = encodeURIComponent(track.searchQuery || track.label);
    fallbackLink.href = track.videoId
      ? `https://www.youtube.com/watch?v=${track.videoId}`
      : `https://www.youtube.com/results?search_query=${q}`;
    fallbackLink.textContent = `BUKA "${track.label}" DI YOUTUBE ↗`;
  }

  if (!ytApiReady || !ytPlayer) {
    pendingTrack = track;
    return;
  }

  if (track.videoId) {
    ytPlayer.loadVideoById(track.videoId);
  } else {
    ytPlayer.loadPlaylist({
      listType: 'search',
      list: track.searchQuery || track.label
    });
  }
}

// Callback resmi YouTube IFrame API
window.onYouTubeIframeAPIReady = function () {
  ytApiReady = true;
  const tracks = (window.GHAZALI_MEDIA_CONFIG && window.GHAZALI_MEDIA_CONFIG.youtubeTracks) || [];
  const initialTrack = pendingTrack || tracks[0];

  ytPlayer = new YT.Player('yt-player-container', {
    height: '195',
    width: '100%',
    videoId: initialTrack && initialTrack.videoId ? initialTrack.videoId : 'fHI8X4OXluQ',
    playerVars: {
      autoplay: pendingTrack ? 1 : 0,
      rel: 0,
      modestbranding: 1
    },
    events: {
      onReady: () => {
        if (pendingTrack) {
          playTrackInPlayer(pendingTrack);
          pendingTrack = null;
        }
      },
      onError: () => {
        // Jika videoId diblokir embed-nya oleh label rekaman, otomatis fallback ke pencarian playlist YouTube
        const activeBtn = document.querySelector('.track-pill.active');
        const idx = activeBtn ? Number(activeBtn.getAttribute('data-track-index')) : 0;
        const currentTrack = tracks[idx];
        if (currentTrack && currentTrack.searchQuery && ytPlayer) {
          ytPlayer.loadPlaylist({
            listType: 'search',
            list: currentTrack.searchQuery
          });
        }
      },
      onStateChange: (event) => {
        const vinylDisc = document.getElementById('vinyl-disc');
        const tonearm = document.getElementById('tonearm');
        if (event.data === YT.PlayerState.PLAYING) {
          if (vinylDisc) vinylDisc.classList.add('spinning');
          if (tonearm) tonearm.classList.add('active');
        } else if (event.data === YT.PlayerState.PAUSED || event.data === YT.PlayerState.ENDED) {
          if (vinylDisc) vinylDisc.classList.remove('spinning');
          if (tonearm) tonearm.classList.remove('active');
        }
      }
    }
  });
};

// Muat script YouTube IFrame API
(function loadYouTubeAPI() {
  const tag = document.createElement('script');
  tag.src = 'https://www.youtube.com/iframe_api';
  const firstScriptTag = document.getElementsByTagName('script')[0];
  firstScriptTag.parentNode.insertBefore(tag, firstScriptTag);
})();

document.addEventListener('DOMContentLoaded', () => {
  const cursorDot = document.getElementById('cursor-dot');
  const cursorPill = document.getElementById('cursor-pill');

  // 1. Custom Cursor
  window.addEventListener('mousemove', (e) => {
    gsap.to(cursorDot, { x: e.clientX, y: e.clientY, duration: 0.08 });
    gsap.to(cursorPill, { x: e.clientX, y: e.clientY - 26, duration: 0.18 });
  });

  function bindInteractive(root = document) {
    root.querySelectorAll('[data-cursor]').forEach((el) => {
      el.addEventListener('mouseenter', () => {
        cursorPill.textContent = el.getAttribute('data-cursor');
        cursorPill.classList.add('active');
      });
      el.addEventListener('mouseleave', () => {
        cursorPill.classList.remove('active');
      });
    });

    root.querySelectorAll('[data-sound]').forEach((el) => {
      const type = el.getAttribute('data-sound');
      el.addEventListener('mouseenter', () => {
        if (type === 'hover' || type === 'card') window.soundEngine.playHover();
      });
      el.addEventListener('click', () => window.soundEngine.playClick());
    });
  }
  bindInteractive();

  // 2. Bessinski Cover Scene Switcher
  const frameImg = document.getElementById('cover-frame-img');
  document.querySelectorAll('.dock-thumb').forEach((thumb) => {
    thumb.addEventListener('click', () => {
      document.querySelectorAll('.dock-thumb').forEach((t) => t.classList.remove('active'));
      thumb.classList.add('active');
      const mode = thumb.getAttribute('data-filter-mode');
      if (mode === 'crimson') {
        frameImg.style.filter = 'contrast(1.12) brightness(0.82)';
      } else if (mode === 'noir') {
        frameImg.style.filter = 'grayscale(1) contrast(1.45) brightness(0.85)';
      } else if (mode === 'thermal') {
        frameImg.style.filter = 'sepia(1) hue-rotate(-50deg) saturate(3) contrast(1.2)';
      }
    });
  });

  // 3. Seifrinat Heat-Sensitive Ink Canvas
  const heatCanvas = document.getElementById('heat-canvas');
  const heatWrap = document.getElementById('heat-photo-wrap');
  const resetInkBtn = document.getElementById('reset-ink-btn');

  if (heatCanvas && heatWrap) {
    const ctx = heatCanvas.getContext('2d');
    function fillThermalInk() {
      heatCanvas.width = heatWrap.offsetWidth;
      heatCanvas.height = heatWrap.offsetHeight;
      const grad = ctx.createLinearGradient(0, 0, heatCanvas.width, heatCanvas.height);
      grad.addColorStop(0, 'rgba(229, 9, 20, 0.88)');
      grad.addColorStop(0.5, 'rgba(155, 5, 14, 0.85)');
      grad.addColorStop(1, 'rgba(255, 30, 30, 0.9)');
      ctx.globalCompositeOperation = 'source-over';
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, heatCanvas.width, heatCanvas.height);
    }

    function eraseInk(x, y) {
      ctx.globalCompositeOperation = 'destination-out';
      const brush = ctx.createRadialGradient(x, y, 4, x, y, 36);
      brush.addColorStop(0, 'rgba(0,0,0,1)');
      brush.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = brush;
      ctx.beginPath();
      ctx.arc(x, y, 36, 0, Math.PI * 2);
      ctx.fill();
    }

    heatCanvas.addEventListener('mousemove', (e) => {
      const rect = heatCanvas.getBoundingClientRect();
      eraseInk(e.clientX - rect.left, e.clientY - rect.top);
    });
    heatCanvas.addEventListener('touchmove', (e) => {
      e.preventDefault();
      const rect = heatCanvas.getBoundingClientRect();
      const touch = e.touches[0];
      eraseInk(touch.clientX - rect.left, touch.clientY - rect.top);
    }, { passive: false });

    if (resetInkBtn) resetInkBtn.addEventListener('click', fillThermalInk);
    window.addEventListener('resize', fillThermalInk);
    setTimeout(fillThermalInk, 150);
  }

  // 4. 3D Tilt pada Staff Pass Card
  const passCard = document.getElementById('staff-pass-card');
  if (passCard) {
    passCard.addEventListener('mousemove', (e) => {
      const rect = passCard.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width - 0.5;
      const y = (e.clientY - rect.top) / rect.height - 0.5;
      gsap.to(passCard, { rotateY: x * 8, rotateX: -y * 8, duration: 0.3 });
    });
    passCard.addEventListener('mouseleave', () => {
      gsap.to(passCard, { rotateY: 0, rotateX: 0, duration: 0.5 });
    });
  }

  // 5. Lightbox Preview
  const lightbox = document.getElementById('lightbox-modal');
  const lightboxImg = document.getElementById('lightbox-img');
  const lightboxCap = document.getElementById('lightbox-caption');
  const lightboxClose = document.getElementById('lightbox-close');

  function openLightbox(src, cap) {
    lightboxImg.src = src;
    lightboxCap.textContent = cap;
    lightbox.classList.add('open');
  }

  document.querySelectorAll('[data-lightbox]').forEach((slot) => {
    slot.addEventListener('click', () => {
      openLightbox(slot.getAttribute('data-lightbox'), slot.getAttribute('data-caption'));
    });
  });

  function closeLightbox() {
    lightbox.classList.remove('open');
  }
  if (lightboxClose) lightboxClose.addEventListener('click', closeLightbox);
  if (lightbox) {
    lightbox.addEventListener('click', (e) => {
      if (e.target === lightbox) closeLightbox();
    });
  }
  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeLightbox();
  });

  // 6. Live GitHub Repository Fetcher (@Ghazali20)
  const repoGrid = document.getElementById('repo-grid');
  const ghStatus = document.getElementById('gh-sync-status');

  const fallbackRepos = [
    { name: 'karsanusa-platform', description: 'Platform web selaras SDG 8 yang menghubungkan UMKM lokal dengan pekerja harian & sistem pelacakan upah transparan.', language: 'PHP / Laravel', stargazers_count: 6, html_url: 'https://github.com/Ghazali20', updated_at: '2026-11-28' },
    { name: 'glam-system', description: 'Sistem e-commerce & dashboard manajemen katalog produk GLAM BY RAMDIAH berbasis Laravel dan Filament.', language: 'Laravel / Filament', stargazers_count: 5, html_url: 'https://github.com/Ghazali20', updated_at: '2026-11-26' },
    { name: 'antrisehat-devops', description: 'Implementasi arsitektur layanan terkontainerisasi dengan Docker Compose, Minikube, dan otomasi pengujian.', language: 'Docker / DevOps', stargazers_count: 5, html_url: 'https://github.com/Ghazali20', updated_at: '2026-11-25' },
    { name: 'imamisurabayaweb', description: 'Portal web resmi Ikatan Mahasiswa Minang (IMAMI) Surabaya dengan integrasi Google OAuth dan manajemen konten.', language: 'Blade / Laravel', stargazers_count: 4, html_url: 'https://github.com/Ghazali20', updated_at: '2026-10-30' },
    { name: 'pasaku-marketplace', description: 'Aplikasi web multi-role layanan titip belanja pasar tradisional (Pasar Tiku), pengiriman lokal, dan dashboard admin.', language: 'PHP / JavaScript', stargazers_count: 4, html_url: 'https://github.com/Ghazali20', updated_at: '2026-08-20' },
    { name: 'football-hub-laravel', description: 'Aplikasi jadwal & klasemen sepak bola real-time (UCL, Premier League, La Liga) terintegrasi football-data.org API.', language: 'Laravel / REST API', stargazers_count: 4, html_url: 'https://github.com/Ghazali20', updated_at: '2026-04-18' },
    { name: 'library-api-client', description: 'Arsitektur terpisah antara backend REST API (Laravel) dan klien web (CodeIgniter 4) untuk manajemen perpustakaan.', language: 'Laravel / CI4', stargazers_count: 3, html_url: 'https://github.com/Ghazali20', updated_at: '2026-04-10' },
    { name: 'ghostnet-hunter', description: 'Perancangan arsitektur sistem deteksi & pelaporan jaring hantu laut beserta Requirements Traceability Matrix.', language: 'System Architecture', stargazers_count: 3, html_url: 'https://github.com/Ghazali20', updated_at: '2026-03-15' }
  ];

  function renderRepos(repos) {
    if (!repoGrid) return;
    repoGrid.innerHTML = repos.map((repo, idx) => {
      const dateStr = new Date(repo.updated_at).toLocaleDateString('id-ID', { month: 'short', year: 'numeric' });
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
              <p class="book-full-desc">${repo.description || 'Repository pengembangan perangkat lunak & eksplorasi sistem oleh Muhammad Ghazali.'}</p>
            </div>
            <div class="book-actions-bottom">
              <span style="color: var(--text-muted);">UPDATED ${dateStr.toUpperCase()}</span>
              <a href="${repo.html_url}" target="_blank" rel="noopener" class="btn-red" style="padding: 0.45rem 0.85rem; font-size: 0.7rem;" data-sound="click">SOURCE CODE ↗</a>
            </div>
          </div>
        </div>
      `;
    }).join('');

    // Interaksi hover / klik untuk mengunci jilid yang terbuka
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
      if (!res.ok) throw new Error('GitHub API limit');
      const data = await res.json();
      if (Array.isArray(data) && data.length > 0) {
        renderRepos(data);
        if (ghStatus) ghStatus.textContent = `LIVE SYNCED: ${data.length} REPOSITORIES TERBARU DARI @GHAZALI20`;
      } else {
        throw new Error('Empty repos');
      }
    } catch (err) {
      renderRepos(fallbackRepos);
      if (ghStatus) ghStatus.textContent = 'FEATURED CODING PROJECTS // GITHUB.COM/GHAZALI20';
    }
  }
  loadGitHubRepos();

  // 7. 12 Bukti Konten Brand Ambassador Tanjidor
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
    const filtered = filter === 'all' ? baContents : baContents.filter(item => item.type === filter);
    const singleSetHTML = filtered.map((item, idx) => createBaCardHTML(item, idx)).join('');
    // Duplikasi 2 set agar loop berjalan mulus tanpa jeda kosong
    baGrid.innerHTML = singleSetHTML + singleSetHTML;
    baOffsetX = 0;
    bindInteractive(baGrid);
  }
  renderBA('all');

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

    // Mencegah link terbuka tidak sengaja saat pengguna menggeser (drag)
    baGrid.addEventListener('click', (e) => {
      if (baDragMoved) {
        e.preventDefault();
        baDragMoved = false;
      }
    }, true);

    function animateBaMarquee() {
      baSpeed += (baTargetSpeed - baSpeed) * 0.08;
      if (!isBaDragging) {
        baOffsetX -= baSpeed;
      }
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

  document.querySelectorAll('.filter-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      renderBA(btn.getAttribute('data-filter'));
    });
  });

  // 8. Auto-Template Email & Copy Email
  const sendEmailBtn = document.getElementById('send-email-btn');
  if (sendEmailBtn) {
    const recipient = 'mhmdghzli20@gmail.com';
    const subject = 'Kolaborasi / Project Inquiry — [Nama / Instansi Anda]';
    const body = `Halo Ghazali,

Saya tertarik untuk berdiskusi mengenai kerja sama / proyek. Berikut detail singkatnya:

• Nama / Instansi: 
• Kebutuhan (Sistem / Desain Visual / Foto & Editing): 
• Deskripsi Singkat: 
• Estimasi Waktu: 

Terima kasih!`;

    sendEmailBtn.setAttribute(
      'href',
      `mailto:${recipient}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`
    );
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

  // 9. Spotlight, Scramble, Magnetic & Holo
  const coverSection = document.getElementById('cover');
  const spotlight = document.getElementById('cover-spotlight');
  if (coverSection && spotlight) {
    coverSection.addEventListener('mousemove', (e) => {
      const rect = coverSection.getBoundingClientRect();
      spotlight.style.background = `radial-gradient(circle 360px at ${e.clientX - rect.left}px ${e.clientY - rect.top}px, rgba(255, 30, 30, 0.28), transparent 75%)`;
    });
  }

  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ';
  document.querySelectorAll('.scramble-text').forEach((el) => {
    const originalText = el.getAttribute('data-text') || el.textContent.trim();
    el.setAttribute('data-text', originalText);

    // Bungkus teks asli sebagai penahan dimensi (ghost) & lapisan animasi absolut (live)
    el.innerHTML = `<span class="scramble-ghost">${originalText}</span><span class="scramble-live">${originalText}</span>`;
    const liveSpan = el.querySelector('.scramble-live');
    let interval = null;

    el.addEventListener('mouseenter', () => {
      let iteration = 0;
      clearInterval(interval);
      interval = setInterval(() => {
        liveSpan.textContent = originalText
          .split('')
          .map((letter, idx) => {
            if (letter === ' ') return ' ';
            if (idx < iteration) return originalText[idx];
            return chars[Math.floor(Math.random() * chars.length)];
          })
          .join('');
        if (iteration >= originalText.length) {
          liveSpan.textContent = originalText;
          clearInterval(interval);
        }
        iteration += 1 / 2;
      }, 24);
    });
  });

  document.querySelectorAll('.magnetic-btn').forEach((btn) => {
    btn.addEventListener('mousemove', (e) => {
      const rect = btn.getBoundingClientRect();
      gsap.to(btn, { x: (e.clientX - rect.left - rect.width / 2) * 0.28, y: (e.clientY - rect.top - rect.height / 2) * 0.28, duration: 0.25 });
    });
    btn.addEventListener('mouseleave', () => {
      gsap.to(btn, { x: 0, y: 0, duration: 0.4, ease: 'elastic.out(1, 0.4)' });
    });
  });

  document.querySelectorAll('.holo-card').forEach((card) => {
    card.addEventListener('mousemove', (e) => {
      const rect = card.getBoundingClientRect();
      card.style.setProperty('--mx', `${e.clientX - rect.left}px`);
      card.style.setProperty('--my', `${e.clientY - rect.top}px`);
    });
  });

  // 10. Render YouTube Music Pills & Auto-Play Controller
  const trackPillsWrap = document.getElementById('track-pills');
  const ytWrap = document.querySelector('.yt-player-wrap');
  const turntable = document.getElementById('turntable-stage');
  const vinylDisc = document.getElementById('vinyl-disc');
  const tonearm = document.getElementById('tonearm');
  const nowPlayingLabel = document.getElementById('now-playing-label');
  const vinylArtistTag = document.getElementById('vinyl-artist-tag');
  const vinylSongTag = document.getElementById('vinyl-song-tag');

  // Tambahkan bar tombol direct YouTube di bawah player agar 100% bisa dibuka kapan saja
  if (ytWrap && !document.getElementById('yt-direct-link')) {
    const directBar = document.createElement('div');
    directBar.style.cssText = 'padding: 0.55rem 0.85rem; background: #0b0b0f; border-top: 1px solid rgba(255,30,30,0.28); display: flex; justify-content: flex-end;';
    directBar.innerHTML = `<a id="yt-direct-link" href="https://www.youtube.com/watch?v=fHI8X4OXluQ" target="_blank" rel="noopener" style="font-family: var(--font-mono); font-size: 0.68rem; color: var(--accent-bright);">BUKA DI YOUTUBE ↗</a>`;
    ytWrap.appendChild(directBar);
  }

  const tracks = (window.GHAZALI_MEDIA_CONFIG && window.GHAZALI_MEDIA_CONFIG.youtubeTracks) || [];

  if (trackPillsWrap && tracks.length > 0) {
    trackPillsWrap.innerHTML = tracks.map((t, idx) => `
      <button class="track-pill ${idx === 0 ? 'active' : ''}" data-track-index="${idx}" data-sound="click">
        ▶ ${t.title}
      </button>
    `).join('');
    bindInteractive(trackPillsWrap);

    trackPillsWrap.querySelectorAll('.track-pill').forEach((btn) => {
      btn.addEventListener('click', () => {
        trackPillsWrap.querySelectorAll('.track-pill').forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');

        const track = tracks[Number(btn.getAttribute('data-track-index'))];
        if (!track) return;

        playTrackInPlayer(track);

        if (vinylDisc) vinylDisc.classList.add('spinning');
        if (tonearm) tonearm.classList.add('active');
        if (vinylArtistTag) vinylArtistTag.textContent = track.artist;
        if (vinylSongTag) vinylSongTag.textContent = track.song;
        if (nowPlayingLabel) nowPlayingLabel.textContent = `● PLAYING: ${track.label}`;
      });
    });
  }

  if (turntable) {
    turntable.addEventListener('click', () => {
      if (ytPlayer && typeof ytPlayer.getPlayerState === 'function') {
        const state = ytPlayer.getPlayerState();
        if (state === YT.PlayerState.PLAYING) {
          ytPlayer.pauseVideo();
        } else {
          ytPlayer.playVideo();
        }
      }
    });
  }

  // 11. Multi-Photo Auto-Slideshow untuk Hobi (Futsal, Voli, Jogging)
  function initHobbySlideshow(sportKey) {
    const container = document.getElementById(`slideshow-${sportKey}`);
    const dotsWrap = document.getElementById(`dots-${sportKey}`);
    if (!container || !dotsWrap) return;

    const imgEl = container.querySelector('img');
    const candidates = (window.GHAZALI_MEDIA_CONFIG && window.GHAZALI_MEDIA_CONFIG.hobbyPhotos[sportKey]) || [];
    const validPhotos = [];

    let checked = 0;
    candidates.forEach((src) => {
      const tester = new Image();
      tester.onload = () => {
        validPhotos.push(src);
        checked++;
        if (checked === candidates.length) startSlideshow();
      };
      tester.onerror = () => {
        checked++;
        if (checked === candidates.length) startSlideshow();
      };
      tester.src = src;
    });

    function startSlideshow() {
      if (validPhotos.length === 0) return;
      let currentIndex = 0;
      imgEl.src = validPhotos[0];

      container.addEventListener('click', () => {
        openLightbox(validPhotos[currentIndex], container.getAttribute('data-caption'));
      });

      if (validPhotos.length <= 1) return;

      dotsWrap.innerHTML = validPhotos.map((_, i) => `<span class="slide-dot ${i === 0 ? 'active' : ''}"></span>`).join('');
      const dots = dotsWrap.querySelectorAll('.slide-dot');

      setInterval(() => {
        currentIndex = (currentIndex + 1) % validPhotos.length;
        imgEl.classList.add('fading');
        setTimeout(() => {
          imgEl.src = validPhotos[currentIndex];
          imgEl.classList.remove('fading');
          dots.forEach((d, idx) => d.classList.toggle('active', idx === currentIndex));
        }, 320);
      }, 3200);
    }
  }

  ['futsal', 'voli', 'jogging'].forEach(initHobbySlideshow);

  // 12. Direct WhatsApp Link (LET'S WORK) dengan Template Pesan Otomatis
  const waNumber = '6282128598690';
  const waMessage = `Halo Ghazali! Saya melihat portofolio kamu dan tertarik untuk berdiskusi mengenai kolaborasi / project (Sistem / Desain Visual / Foto & Editing). Boleh kita ngobrol lebih lanjut?`;
  const waUrl = `https://wa.me/${waNumber}?text=${encodeURIComponent(waMessage)}`;

  ['nav-wa-btn', 'contact-wa-btn'].forEach((id) => {
    const el = document.getElementById(id);
    if (el) el.setAttribute('href', waUrl);
  });

});
