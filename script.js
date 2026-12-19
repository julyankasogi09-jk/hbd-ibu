/* =========================================================
   KONFIGURASI MUDAH DIEDIT
   =========================================================
   Ganti nomor WhatsApp di bawah dengan nomor Anda sendiri.
   Format wajib internasional tanpa tanda "+" atau spasi,
   diawali kode negara 62 (contoh: "6281234567890").
========================================================= */
const WHATSAPP_NUMBER = "6285609250338";

// Pesan pembuka otomatis saat menekan tombol "Kirim ke WhatsApp"
const WHATSAPP_MESSAGE_PREFIX =
  "Halo buk, ini adalah doa dan ucapan dari anakmu di hari ulang tahun ibukk\n\n";

document.addEventListener("DOMContentLoaded", () => {
  /* =========================================================
     1. THEME SWITCHER (3 SUASANA WARNA LEMBUT)
  ========================================================= */
  const htmlEl = document.documentElement;
  const themeButtons = document.querySelectorAll("[data-theme-choice]");
  const VALID_THEMES = ["krem", "sage", "rose"];
  const THEME_STORAGE_KEY = "ibu_letter_theme";

  function applyTheme(themeName) {
    const safeTheme = VALID_THEMES.includes(themeName) ? themeName : "krem";
    htmlEl.setAttribute("data-theme", safeTheme);

    themeButtons.forEach((btn) => {
      const isMatch = btn.getAttribute("data-theme-choice") === safeTheme;
      btn.classList.toggle("is-active", isMatch);
      btn.setAttribute("aria-pressed", String(isMatch));
    });

    try {
      localStorage.setItem(THEME_STORAGE_KEY, safeTheme);
    } catch (_) {
      // Abaikan jika penyimpanan lokal tidak tersedia
    }
  }

  let savedTheme = "krem";
  try {
    savedTheme = localStorage.getItem(THEME_STORAGE_KEY) || "krem";
  } catch (_) {
    savedTheme = "krem";
  }
  applyTheme(savedTheme);

  themeButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      applyTheme(btn.getAttribute("data-theme-choice"));
    });
  });

  /* =========================================================
     2. AMPLOP PEMBUKA & KONTROL MUSIK LATAR
  ========================================================= */
  const welcomeScreen = document.getElementById("welcome-screen");
  const openLetterBtn = document.getElementById("open-letter-btn");
  const letterPage = document.getElementById("letter-page");
  const bgMusic = document.getElementById("bg-music");
  const audioToggleBtn = document.getElementById("audio-toggle");
  const audioToggleText = document.getElementById("audio-toggle-text");

  let userPausedMusic = false;
  let wasMusicPlayingBeforeVideo = false;

  function updateAudioButtonUI(isPlaying) {
    audioToggleBtn.classList.toggle("is-playing", isPlaying);
    audioToggleBtn.setAttribute("aria-pressed", String(isPlaying));
    audioToggleText.textContent = isPlaying ? "Musik: Hidup" : "Musik: Jeda";
  }

  function tryPlayMusic() {
    if (!bgMusic) return Promise.resolve(false);
    bgMusic.muted = false;
    const playPromise = bgMusic.play();
    if (playPromise !== undefined) {
      return playPromise
        .then(() => {
          updateAudioButtonUI(true);
          return true;
        })
        .catch(() => {
          // Terjadi jika file audio belum diisi atau diblokir browser
          updateAudioButtonUI(false);
          return false;
        });
    }
    updateAudioButtonUI(!bgMusic.paused);
    return Promise.resolve(!bgMusic.paused);
  }

  function pauseMusic() {
    if (!bgMusic) return;
    bgMusic.pause();
    updateAudioButtonUI(false);
  }

  updateAudioButtonUI(false);

  if (openLetterBtn) {
    openLetterBtn.addEventListener("click", () => {
      welcomeScreen.classList.add("is-leaving");
      userPausedMusic = false;
      tryPlayMusic();

      window.setTimeout(() => {
        welcomeScreen.classList.add("is-hidden");
        letterPage.classList.remove("is-hidden");

        // Trigger reflow agar animasi fade-in berjalan halus
        void letterPage.offsetWidth;
        letterPage.classList.add("is-visible");
        document.documentElement.scrollTop = 0;
        document.body.scrollTop = 0;

        // Pastikan bagian pertama langsung terlihat setelah terbuka
        observeRevealSections();
      }, 550);
    });
  }

  if (audioToggleBtn) {
    audioToggleBtn.addEventListener("click", () => {
      if (!bgMusic) return;
      if (bgMusic.paused) {
        userPausedMusic = false;
        wasMusicPlayingBeforeVideo = false;
        tryPlayMusic();
      } else {
        userPausedMusic = true;
        wasMusicPlayingBeforeVideo = false;
        pauseMusic();
      }
    });
  }

  /* =========================================================
     3. SCROLL ANIMATION (FADE-UP HALUS PER SECTION)
  ========================================================= */
  const revealElements = document.querySelectorAll(".reveal");
  let revealObserver = null;

  function observeRevealSections() {
    if (!("IntersectionObserver" in window)) {
      revealElements.forEach((el) => el.classList.add("is-in-view"));
      return;
    }

    if (revealObserver) {
      revealObserver.disconnect();
    }

    revealObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-in-view");
            revealObserver.unobserve(entry.target);
          }
        });
      },
      {
        threshold: 0.12,
        rootMargin: "0px 0px -30px 0px",
      }
    );

    revealElements.forEach((el) => {
      if (!el.classList.contains("is-in-view")) {
        revealObserver.observe(el);
      }
    });
  }

  /* =========================================================
     4. SLIDER GALERI FOTO & KENANGAN (POLAROID CAROUSEL)
  ========================================================= */
  const carousel = document.getElementById("memory-carousel");
  const viewport = document.getElementById("carousel-viewport");
  const track = document.getElementById("carousel-track");
  const slides = track ? Array.from(track.querySelectorAll(".carousel-slide")) : [];
  const prevBtn = document.getElementById("carousel-prev");
  const nextBtn = document.getElementById("carousel-next");
  const dotsContainer = document.getElementById("carousel-dots");

  let currentSlide = 0;
  let dotButtons = [];

  function buildCarouselDots() {
    if (!dotsContainer || slides.length === 0) return;
    dotsContainer.innerHTML = "";
    dotButtons = slides.map((_, index) => {
      const dot = document.createElement("button");
      dot.type = "button";
      dot.className = "carousel-dot";
      dot.setAttribute("role", "tab");
      dot.setAttribute("aria-label", `Lihat foto kenangan ${index + 1}`);
      dot.addEventListener("click", () => goToSlide(index));
      dotsContainer.appendChild(dot);
      return dot;
    });
  }

  function goToSlide(index) {
    if (slides.length === 0 || !track) return;
    const total = slides.length;
    currentSlide = ((index % total) + total) % total;
    track.style.transform = `translateX(-${currentSlide * 100}%)`;

    dotButtons.forEach((dot, idx) => {
      const active = idx === currentSlide;
      dot.classList.toggle("is-active", active);
      dot.setAttribute("aria-selected", String(active));
    });
  }

  if (slides.length > 0) {
    buildCarouselDots();
    goToSlide(0);

    if (prevBtn) {
      prevBtn.addEventListener("click", () => goToSlide(currentSlide - 1));
    }
    if (nextBtn) {
      nextBtn.addEventListener("click", () => goToSlide(currentSlide + 1));
    }

    // Dukungan tombol panah keyboard saat fokus di area galeri
    if (carousel) {
      carousel.addEventListener("keydown", (event) => {
        if (event.key === "ArrowLeft") {
          goToSlide(currentSlide - 1);
        } else if (event.key === "ArrowRight") {
          goToSlide(currentSlide + 1);
        }
      });
    }

    // Dukungan swipe sentuh di layar HP
    if (viewport) {
      let touchStartX = 0;
      let touchStartY = 0;
      let isSwiping = false;

      viewport.addEventListener(
        "touchstart",
        (event) => {
          if (event.touches.length !== 1) return;
          touchStartX = event.touches[0].clientX;
          touchStartY = event.touches[0].clientY;
          isSwiping = true;
        },
        { passive: true }
      );

      viewport.addEventListener(
        "touchend",
        (event) => {
          if (!isSwiping || event.changedTouches.length === 0) return;
          isSwiping = false;

          const deltaX = event.changedTouches[0].clientX - touchStartX;
          const deltaY = event.changedTouches[0].clientY - touchStartY;

          // Hanya ganti slide jika gerakan dominan horizontal
          if (Math.abs(deltaX) > 45 && Math.abs(deltaX) > Math.abs(deltaY)) {
            if (deltaX < 0) {
              goToSlide(currentSlide + 1);
            } else {
              goToSlide(currentSlide - 1);
            }
          }
        },
        { passive: true }
      );
    }
  }

  /* =========================================================
     5. SLIDE VIDEO: JEDA MUSIK OTOMATIS SAAT VIDEO DIPUTAR
  ========================================================= */
  const specialVideo = document.getElementById("special-video");
  const videoAudioNote = document.getElementById("video-audio-note");

  function resumeMusicAfterVideo() {
    if (!wasMusicPlayingBeforeVideo) return;
    wasMusicPlayingBeforeVideo = false;

    if (!userPausedMusic) {
      tryPlayMusic().then((played) => {
        if (videoAudioNote) {
          videoAudioNote.textContent = played
            ? "Musik latar dilanjutkan kembali."
            : "Musik latar siap diputar kembali.";
        }
      });
    }
  }

  if (specialVideo) {
    specialVideo.addEventListener("play", () => {
      if (bgMusic && !bgMusic.paused) {
        wasMusicPlayingBeforeVideo = true;
        pauseMusic();
        if (videoAudioNote) {
          videoAudioNote.textContent =
            "Musik latar dijeda sementara selama video diputar.";
        }
      }
    });

    specialVideo.addEventListener("pause", resumeMusicAfterVideo);
    specialVideo.addEventListener("ended", resumeMusicAfterVideo);
  }

  /* =========================================================
     6. TOMBOL "PELUK DARI JAUH" + PARTIKEL + PENGHITUNG
  ========================================================= */
  const hugBtn = document.getElementById("hug-btn");
  const hugCounterEl = document.getElementById("hug-counter");
  const hugMessageEl = document.getElementById("hug-message");
  const hugParticleLayer = document.getElementById("hug-particle-layer");

  const HUG_STORAGE_KEY = "ibu_hug_count";
  const HUG_PARTICLES = ["🤍", "✨", "♡", "✦", "🌸"];
  const HUG_MESSAGES = [
    "Pelukan hangat sudah terkirim untuk Ibukk. Semoga Ibukk selalu merasa disayang.",
    "Satu pelukan erat dari jauh untuk Ibukk tercinta. Sehat dan bahagia selalu ya, Bu.",
    "Pelukan ini membawa banyak doa dan rasa terima kasih untuk Ibukk hari ini.",
  ];

  let hugCount = 0;
  try {
    hugCount = parseInt(localStorage.getItem(HUG_STORAGE_KEY) || "0", 10) || 0;
  } catch (_) {
    hugCount = 0;
  }

  function renderHugCounter() {
    if (!hugCounterEl) return;
    if (hugCount === 0) {
      hugCounterEl.textContent =
        "Belum ada pelukan yang dikirim — ketuk tombol di atas ya, Bu.";
    } else {
      hugCounterEl.textContent = `Pelukan hangat sudah dikirim ${hugCount} kali 🤍`;
    }
  }

  function spawnHugParticles() {
    if (!hugParticleLayer) return;
    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (prefersReducedMotion) return;

    const particleCount = 11;
    for (let i = 0; i < particleCount; i++) {
      const particle = document.createElement("span");
      particle.className = "hug-particle";
      particle.textContent =
        HUG_PARTICLES[Math.floor(Math.random() * HUG_PARTICLES.length)];

      const startLeft = 20 + Math.random() * 60; // % di sekitar tombol
      const driftX = Math.round((Math.random() - 0.5) * 110);
      const floatY = -Math.round(95 + Math.random() * 75);
      const delayMs = Math.round(Math.random() * 240);

      particle.style.left = `${startLeft}%`;
      particle.style.setProperty("--drift-x", `${driftX}px`);
      particle.style.setProperty("--float-y", `${floatY}px`);
      particle.style.animationDelay = `${delayMs}ms`;

      hugParticleLayer.appendChild(particle);

      window.setTimeout(() => {
        particle.remove();
      }, 2400);
    }
  }

  renderHugCounter();

  if (hugBtn) {
    hugBtn.addEventListener("click", () => {
      hugCount += 1;
      try {
        localStorage.setItem(HUG_STORAGE_KEY, String(hugCount));
      } catch (_) {
        // Abaikan jika penyimpanan lokal tidak tersedia
      }

      renderHugCounter();
      spawnHugParticles();

      if (hugMessageEl) {
        const msgIndex = (hugCount - 1) % HUG_MESSAGES.length;
        hugMessageEl.textContent = HUG_MESSAGES[msgIndex];
      }
    });
  }

  /* =========================================================
     7. KARTU "BALAS / KIRIM DOA UNTUK IBUKK"
  ========================================================= */
  const wishInput = document.getElementById("wish-input");
  const replyError = document.getElementById("reply-error");
  const saveCardBtn = document.getElementById("save-card-btn");
  const sendWaBtn = document.getElementById("send-wa-btn");
  const savedWishCard = document.getElementById("saved-wish-card");
  const savedWishText = document.getElementById("saved-wish-text");

  const WISH_STORAGE_KEY = "ibu_saved_wish";

  function showSavedWish(text) {
    if (!savedWishCard || !savedWishText) return;
    savedWishText.textContent = `"${text}"`;
    savedWishCard.classList.remove("is-hidden");
    try {
      localStorage.setItem(WISH_STORAGE_KEY, text);
    } catch (_) {
      // Abaikan jika penyimpanan lokal tidak tersedia
    }
  }

  function validateWishText() {
    if (!wishInput) return null;
    const trimmed = wishInput.value.trim();
    if (!trimmed) {
      if (replyError) {
        replyError.textContent =
          "Silakan tuliskan doa atau harapan Ibukk terlebih dahulu ya.";
      }
      wishInput.focus();
      return null;
    }
    if (replyError) {
      replyError.textContent = "";
    }
    return trimmed;
  }

  // Muat doa yang pernah disimpan sebelumnya jika ada
  try {
    const previousWish = localStorage.getItem(WISH_STORAGE_KEY);
    if (previousWish) {
      showSavedWish(previousWish);
    }
  } catch (_) {
    // Abaikan jika penyimpanan lokal tidak tersedia
  }

  if (wishInput) {
    wishInput.addEventListener("input", () => {
      if (replyError && wishInput.value.trim()) {
        replyError.textContent = "";
      }
    });
  }

  if (saveCardBtn) {
    saveCardBtn.addEventListener("click", () => {
      const wish = validateWishText();
      if (!wish) return;
      showSavedWish(wish);
    });
  }

  if (sendWaBtn) {
    sendWaBtn.addEventListener("click", () => {
      const wish = validateWishText();
      if (!wish) return;

      // Simpan juga di layar agar Ibukk tetap melihat kartu balasannya
      showSavedWish(wish);

      const cleanNumber = WHATSAPP_NUMBER.replace(/[^\d]/g, "");
      const fullMessage = `${WHATSAPP_MESSAGE_PREFIX}${wish}`;
      const waUrl = `https://wa.me/${cleanNumber}?text=${encodeURIComponent(
        fullMessage
      )}`;
      window.open(waUrl, "_blank", "noopener,noreferrer");
    });
  }
});
