(() => {
  "use strict";

  const CFG = window.WEDDING_CONFIG;
  if (!CFG) return;

  const STORAGE_KEY_RSVP = "aizat_amira_rsvp_v1";
  const STORAGE_KEY_WISHES = "aizat_amira_wishes_v1";

  // Elements
  const cardShell = document.getElementById("cardShell");
  const coverGate = document.getElementById("coverGate");
  const openCardBtn = document.getElementById("openCardBtn");
  const slidesViewport = document.getElementById("slidesViewport");
  const slides = Array.from(document.querySelectorAll(".slide"));
  const slideRail = document.getElementById("slideRail");
  const progressFill = document.getElementById("progressFill");
  const dockBtns = Array.from(document.querySelectorAll(".dock-btn"));
  const musicToggleBtn = document.getElementById("musicToggleBtn");
  const toastEl = document.getElementById("toast");

  let toastTimer = null;
  let activeSlideIndex = 0;

  // ------------------------------------------------------------------
  // 1. Toast Notification
  // ------------------------------------------------------------------
  function showToast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove("show"), 2600);
  }

  // ------------------------------------------------------------------
  // 2. Bind Config Data to DOM
  // ------------------------------------------------------------------
  function bindConfig() {
    const map = {
      title: CFG.title,
      groomShort: CFG.shortNames.groom,
      brideShort: CFG.shortNames.bride,
      groomFull: CFG.fullNames.groom,
      brideFull: CFG.fullNames.bride,
      greeting: CFG.greeting,
      displayDateShort: CFG.displayDateShort,
      displayDateFull: CFG.displayDateFull,
      displayDay: CFG.displayDay,
      displayTimeShort: CFG.displayTimeShort,
      displayTimeFull: CFG.displayTimeFull,
      venueName: CFG.venueName,
      venueArea: CFG.venueArea,
      dressCode: CFG.dressCode,
      hashtag: CFG.hashtag,
    };

    document.querySelectorAll("[data-bind]").forEach((el) => {
      const key = el.getAttribute("data-bind");
      if (map[key] !== undefined) el.textContent = map[key];
    });

    // Personalized guest name via ?to=Nama+Tetamu
    const params = new URLSearchParams(window.location.search);
    const guestParam = params.get("to") || params.get("kepada");
    if (guestParam && guestParam.trim()) {
      const cleanName = guestParam.trim().slice(0, 60);
      document.getElementById("guestNameDisplay").textContent = cleanName;
      document.getElementById("guestGreeting").hidden = false;
      const rsvpNameInput = document.getElementById("rsvpName");
      if (rsvpNameInput) rsvpNameInput.value = cleanName;
    }

    // Hosts blocks (with authentic ampersand.svg)
    renderHosts("hostsGroup1", CFG.hostsGroup1);
    renderHosts("hostsGroup2", CFG.hostsGroup2);

    // Programme (Atur Cara)
    const programmeList = document.getElementById("programmeList");
    programmeList.innerHTML = "";
    CFG.itinerary.forEach((item, i) => {
      const li = document.createElement("li");
      li.className = `programme-item reveal delay-${Math.min(i + 1, 4)}`;
      li.innerHTML = `
        <span class="programme-time">${escapeHtml(item.time)}</span>
        <span class="programme-name">${escapeHtml(item.title)}</span>
      `;
      programmeList.appendChild(li);
    });

    // Map & navigation links
    document.getElementById("mapIframe").src = CFG.mapEmbedUrl;
    document.getElementById("googleMapsBtn").href = CFG.googleMapsUrl;
    document.getElementById("mapLink").href = CFG.googleMapsUrl;
    document.getElementById("wazeBtn").href = CFG.wazeUrl;

    // Gift / Salam Kaut
    document.getElementById("giftNote").textContent = CFG.gift.note;
    document.getElementById("bankName").textContent = CFG.gift.bankName;
    document.getElementById("accountHolder").textContent = CFG.gift.accountHolder;
    document.getElementById("accountNumber").textContent = CFG.gift.accountNumber;

    const qrWrap = document.getElementById("giftQrWrap");
    if (CFG.gift.qrImagePath) {
      qrWrap.innerHTML = `<img src="${escapeAttr(CFG.gift.qrImagePath)}" alt="Kod QR DuitNow" class="gift-qr-img" />`;
    } else {
      qrWrap.innerHTML = `
        <svg viewBox="0 0 24 24" class="qr-placeholder-icon" aria-hidden="true">
          <rect x="3" y="3" width="7" height="7" rx="1" fill="none" stroke="currentColor" stroke-width="1.5"/>
          <rect x="14" y="3" width="7" height="7" rx="1" fill="none" stroke="currentColor" stroke-width="1.5"/>
          <rect x="3" y="14" width="7" height="7" rx="1" fill="none" stroke="currentColor" stroke-width="1.5"/>
          <path d="M14 14h3v3h-3zM18 18h3v3h-3zM14 20h2v1h-2zM20 14h1v2h-1z" fill="currentColor"/>
        </svg>
        <p class="qr-placeholder-title">Kod QR DuitNow</p>
        <p class="qr-placeholder-sub">Masukkan QR anda di js/config.js</p>
      `;
    }

    // Contacts (2-column layout matching updated wedding mock.pdf)
    renderContactsTwoCol();
  }

  function renderContactsTwoCol() {
    const wrap = document.getElementById("contactsColumns");
    const data = CFG.contactsBySide;
    if (!wrap || !data) return;

    const buildCol = (title, items) => `
      <div class="contact-side">
        <h3>${escapeHtml(title)}</h3>
        ${(items || [])
          .filter((c) => c.phoneRaw)
          .map((c) => {
            const waText = encodeURIComponent(
              `Assalamualaikum ${c.name}, saya ingin bertanya mengenai majlis perkahwinan ${CFG.shortNames.groom} & ${CFG.shortNames.bride}.`
            );
            const phone = escapeAttr(c.phoneRaw);
            const name = escapeAttr(c.name);
            return `
              <div class="contact-entry">
                <span class="contact-name">${escapeHtml(c.name)}</span>
                <a href="tel:+${phone}" class="contact-number" aria-label="Telefon ${name}">${escapeHtml(c.phoneDisplay)}</a>
                <a href="https://wa.me/${phone}?text=${waText}" target="_blank" rel="noopener noreferrer" class="text-link" aria-label="WhatsApp ${name}">WhatsApp</a>
              </div>`;
          })
          .join("")}
      </div>`;

    wrap.innerHTML =
      buildCol(data.groomTitle, data.groom) + buildCol(data.brideTitle, data.bride);
  }

  function renderHosts(containerId, names) {
    const box = document.getElementById(containerId);
    box.innerHTML = "";
    names.forEach((name, idx) => {
      const p = document.createElement("p");
      p.className = "host-name";
      p.textContent = name;
      box.appendChild(p);
      if (idx < names.length - 1) {
        const amp = document.createElement("img");
        amp.src = "assets/ampersand.svg";
        amp.alt = "&";
        amp.className = "ornate-amp";
        box.appendChild(amp);
      }
    });
  }

  // ------------------------------------------------------------------
  // 3. Calendar Grid & Save to Google Calendar
  // ------------------------------------------------------------------
  function buildCalendar() {
    // Read the date as written, so guests overseas see the same day
    const [year, monthNo, targetDay] = CFG.eventDateISO.slice(0, 10).split("-").map(Number);
    const month = monthNo - 1;

    const firstWeekday = new Date(year, month, 1).getDay(); // 0=Sun
    const daysInMonth = new Date(year, month + 1, 0).getDate();

    const calDays = document.getElementById("calDays");
    calDays.innerHTML = "";

    for (let i = 0; i < firstWeekday; i++) {
      const empty = document.createElement("span");
      empty.className = "cal-day empty";
      calDays.appendChild(empty);
    }

    for (let d = 1; d <= daysInMonth; d++) {
      const cell = document.createElement("span");
      cell.className = "cal-day" + (d === targetDay ? " wedding-day" : "");
      cell.textContent = String(d);
      if (d === targetDay) {
        // A pen-drawn ring around the day
        cell.insertAdjacentHTML(
          "beforeend",
          `<svg viewBox="0 0 48 44" aria-hidden="true"><path pathLength="1" d="M30 4.5C17 1.5 4.500 9 4 21.500 3.500 34 14.500 41 26 40 37.500 39 45 31 44.500 20.500 44 10 34.500 4 23.500 5 18 5.500 13 8 10 11.500"/></svg>`
        );
        cell.setAttribute("aria-label", `${d} Jun ${year} - Hari Majlis`);
      }
      calDays.appendChild(cell);
    }

    // Google Calendar URL
    const startUtc = toUtcStamp(new Date(CFG.eventDateISO));
    const endUtc = toUtcStamp(new Date(CFG.eventEndISO));
    const title = encodeURIComponent(
      `${CFG.title}: ${CFG.shortNames.groom} & ${CFG.shortNames.bride}`
    );
    const details = encodeURIComponent(CFG.calendarDescription);
    const location = encodeURIComponent(CFG.venueAddress);
    document.getElementById(
      "googleCalBtn"
    ).href = `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${title}&dates=${startUtc}/${endUtc}&details=${details}&location=${location}`;
  }

  function toUtcStamp(date) {
    return date.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
  }

  // ------------------------------------------------------------------
  // 4. Live Countdown Timer
  // ------------------------------------------------------------------
  function startCountdown() {
    const target = new Date(CFG.eventDateISO).getTime();
    const elBox = document.getElementById("countdown");
    const elDays = document.getElementById("cdDays");
    const elRest = document.getElementById("cdRest");

    function tick() {
      const diff = target - Date.now();
      if (diff <= 0) {
        elBox.hidden = true;
        elRest.textContent = "Hari yang dinanti telah tiba";
        return;
      }
      const d = Math.floor(diff / 86400000);
      const h = Math.floor((diff % 86400000) / 3600000);
      const m = Math.floor((diff % 3600000) / 60000);
      const s = Math.floor((diff % 60000) / 1000);

      elDays.textContent = String(d);
      elRest.textContent = `${h} jam, ${m} minit, ${s} saat`;
    }

    tick();
    setInterval(tick, 1000);
  }

  // ------------------------------------------------------------------
  // 5. Slide Navigation, Observer & Keyboard Support
  // ------------------------------------------------------------------
  function setupSlides() {
    // Build dot rail
    slideRail.innerHTML = "";
    slides.forEach((slide, idx) => {
      const dot = document.createElement("button");
      dot.type = "button";
      dot.className = "rail-dot" + (idx === 0 ? " active" : "");
      dot.setAttribute("aria-label", slide.dataset.label || `Slaid ${idx + 1}`);
      dot.title = slide.dataset.label || `Slaid ${idx + 1}`;
      dot.addEventListener("click", () => goToSlide(slide.id));
      slideRail.appendChild(dot);
    });

    const railDots = Array.from(slideRail.querySelectorAll(".rail-dot"));

    // Click handlers for [data-goto]
    document.querySelectorAll("[data-goto]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const targetId = btn.getAttribute("data-goto");
        if (targetId) goToSlide(targetId);
      });
    });

    // Intersection observer for reveal & active state
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("in-view");
            const idx = Number(entry.target.dataset.index || 0);
            activeSlideIndex = idx;
            railDots.forEach((d, i) => d.classList.toggle("active", i === idx));
            const navKey = entry.target.dataset.nav;
            dockBtns.forEach((b) =>
              b.classList.toggle("active", b.dataset.nav === navKey)
            );
          }
        });
      },
      // The slide crossing the middle of the screen is active, however tall it is
      { root: slidesViewport, rootMargin: "-50% 0px -50% 0px", threshold: 0 }
    );

    slides.forEach((s) => observer.observe(s));

    // Smooth top hairline scroll progress indicator
    const updateProgress = () => {
      if (!progressFill) return;
      const maxScroll = Math.max(
        1,
        slidesViewport.scrollHeight - slidesViewport.clientHeight
      );
      const ratio = Math.min(1, Math.max(0, slidesViewport.scrollTop / maxScroll));
      progressFill.style.transform = `scaleX(${ratio.toFixed(4)})`;
    };
    slidesViewport.addEventListener("scroll", updateProgress, { passive: true });
    updateProgress();

    // Keyboard slide navigation (ArrowDown / ArrowUp / PageDown / PageUp)
    window.addEventListener("keydown", (e) => {
      if (!cardShell.classList.contains("is-open")) return;
      const tag = (e.target && e.target.tagName) || "";
      if (["INPUT", "TEXTAREA", "SELECT"].includes(tag)) return;

      // On a slide taller than the screen, scroll through it before moving on
      const view = slidesViewport.getBoundingClientRect();
      const now = slides[activeSlideIndex].getBoundingClientRect();
      const down = e.key === "ArrowDown" || e.key === "PageDown";
      const up = e.key === "ArrowUp" || e.key === "PageUp";
      const hidden = down ? now.bottom - view.bottom : up ? view.top - now.top : 0;
      if (hidden > 4) {
        e.preventDefault();
        const step = Math.min(hidden, view.height * 0.7);
        slidesViewport.scrollBy({ top: down ? step : -step, behavior: "smooth" });
        return;
      }

      if (e.key === "ArrowDown" || e.key === "PageDown") {
        e.preventDefault();
        const next = Math.min(slides.length - 1, activeSlideIndex + 1);
        slides[next].scrollIntoView({ behavior: "smooth" });
      } else if (e.key === "ArrowUp" || e.key === "PageUp") {
        e.preventDefault();
        const prev = Math.max(0, activeSlideIndex - 1);
        slides[prev].scrollIntoView({ behavior: "smooth" });
      }
    });
  }

  // On phones the keyboard pushes the bottom bar up over the form, so hide the bar while typing
  function setupTyping() {
    if (!window.matchMedia("(pointer: coarse)").matches) return;
    const isField = (el) =>
      el instanceof Element && el.matches("textarea, input:not([type=radio])");
    cardShell.addEventListener("focusin", (e) =>
      cardShell.classList.toggle("is-typing", isField(e.target))
    );
    cardShell.addEventListener("focusout", () => cardShell.classList.remove("is-typing"));
  }

  function goToSlide(id) {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  // ------------------------------------------------------------------
  // 6. Copy Actions (Address & Account Number)
  // ------------------------------------------------------------------
  function setupCopyButtons() {
    document.getElementById("copyAddressBtn").addEventListener("click", () => {
      copyText(CFG.venueAddress, "Alamat berjaya disalin!");
    });

    document.getElementById("copyAccBtn").addEventListener("click", () => {
      copyText(CFG.gift.accountNumber, "Nombor akaun disalin!");
    });

    const shareBtn = document.getElementById("shareCardBtn");
    if (shareBtn) {
      shareBtn.addEventListener("click", async () => {
        const shareData = {
          title: `${CFG.title} — ${CFG.shortNames.groom} & ${CFG.shortNames.bride}`,
          text: `Jemputan ${CFG.title} ${CFG.shortNames.groom} & ${CFG.shortNames.bride} • ${CFG.displayDateFull} di ${CFG.venueName}`,
          url: window.location.href,
        };
        if (navigator.share) {
          try {
            await navigator.share(shareData);
            return;
          } catch {
            // User cancelled or share unsupported — fall back to copy
          }
        }
        copyText(window.location.href, "Pautan kad disalin!");
      });
    }
  }

  async function copyText(text, okMsg) {
    try {
      await navigator.clipboard.writeText(text);
      showToast(okMsg);
    } catch {
      const ta = document.createElement("textarea");
      ta.value = text;
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      ta.remove();
      showToast(okMsg);
    }
  }

  // ------------------------------------------------------------------
  // 7. RSVP & Ucapan (localStorage + optional webhook endpoint)
  // ------------------------------------------------------------------
  function readJson(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch {
      return fallback;
    }
  }

  function writeJson(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {
      // Ignore storage quota errors
    }
  }

  function setupRsvpAndWishes() {
    const form = document.getElementById("rsvpForm");
    const successBox = document.getElementById("rsvpSuccess");
    const successText = document.getElementById("rsvpSuccessText");
    const resetBtn = document.getElementById("rsvpResetBtn");
    const paxField = document.getElementById("paxField");
    const paxValEl = document.getElementById("paxValue");
    const paxMinus = document.getElementById("paxMinus");
    const paxPlus = document.getElementById("paxPlus");

    let pax = 1;

    // Wishes: one at a time. They fade by themselves; guests can also swipe or use the arrows
    const wishBox = document.getElementById("wish");
    const wishQuote = document.getElementById("wishQuote");
    const wishText = document.getElementById("wishText");
    const wishFrom = document.getElementById("wishFrom");
    const WISH_EVERY = 7000;
    const WISH_FADE = 300;
    let wishes = [];
    let wishIndex = 0;
    let wishTimer = null;
    let wishSwap = null;

    function showWish(i) {
      const w = wishes[i];
      wishBox.hidden = !w;
      wishBox.classList.toggle("is-single", wishes.length < 2);
      if (!w) return;
      wishIndex = i;
      wishText.textContent = w.message;
      wishFrom.textContent = w.name;
    }

    function placeWish(x, opacity, animate) {
      wishQuote.style.transition = animate ? "" : "none";
      wishQuote.style.transform = x ? `translateX(${x}px)` : "";
      wishQuote.style.opacity = opacity === 1 ? "" : String(opacity);
    }

    // step: 1 next, -1 previous. slide: how far it moves sideways (0 = fade only)
    function changeWish(step, slide) {
      if (wishes.length < 2) return;
      clearTimeout(wishSwap);
      placeWish(-step * slide, 0, true);
      wishSwap = setTimeout(() => {
        showWish((wishIndex + step + wishes.length) % wishes.length);
        placeWish(step * slide, 0, false);
        void wishQuote.offsetWidth; // apply the start position before animating in
        placeWish(0, 1, true);
      }, WISH_FADE);
      restartWishTimer();
    }

    function restartWishTimer() {
      clearInterval(wishTimer);
      wishTimer = setInterval(() => changeWish(1, 0), WISH_EVERY);
    }

    function renderWishes() {
      clearTimeout(wishSwap);
      wishes = [...readJson(STORAGE_KEY_WISHES, []), ...(CFG.starterWishes || [])];
      showWish(0);
      placeWish(0, 1, false);
      restartWishTimer();
    }

    document.getElementById("wishPrev").addEventListener("click", () => changeWish(-1, 60));
    document.getElementById("wishNext").addEventListener("click", () => changeWish(1, 60));

    // Sideways swipe. CSS touch-action leaves up/down swipes to the page itself
    let dragFrom = null;
    wishQuote.addEventListener("pointerdown", (e) => {
      if (wishes.length < 2 || !e.isPrimary || e.button !== 0) return;
      dragFrom = e.clientX;
      clearInterval(wishTimer);
      wishQuote.setPointerCapture(e.pointerId);
    });
    wishQuote.addEventListener("pointermove", (e) => {
      if (dragFrom === null) return;
      const dx = e.clientX - dragFrom;
      placeWish(dx, Math.max(0.25, 1 - Math.abs(dx) / 260), false);
    });
    const endDrag = (e) => {
      if (dragFrom === null) return;
      const dx = e.clientX - dragFrom;
      dragFrom = null;
      if (e.type === "pointerup" && Math.abs(dx) > 40) {
        changeWish(dx < 0 ? 1 : -1, Math.max(60, Math.abs(dx)));
      } else {
        placeWish(0, 1, true);
        restartWishTimer();
      }
    };
    wishQuote.addEventListener("pointerup", endDrag);
    wishQuote.addEventListener("pointercancel", endDrag);

    // Toggle pax field based on attendance
    form.querySelectorAll('input[name="status"]').forEach((radio) => {
      radio.addEventListener("change", () => {
        const isAttending = radio.value === "Hadir" && radio.checked;
        paxField.style.display = isAttending ? "" : "none";
      });
    });

    paxMinus.addEventListener("click", () => {
      pax = Math.max(1, pax - 1);
      paxValEl.textContent = String(pax);
    });

    paxPlus.addEventListener("click", () => {
      pax = Math.min(10, pax + 1);
      paxValEl.textContent = String(pax);
    });

    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      const name = document.getElementById("rsvpName").value.trim();
      const phone = document.getElementById("rsvpPhone").value.trim();
      const status =
        form.querySelector('input[name="status"]:checked')?.value || "Hadir";
      const wish = document.getElementById("rsvpWish").value.trim();

      if (!name) {
        showToast("Sila masukkan nama anda.");
        document.getElementById("rsvpName").focus();
        return;
      }

      const payload = {
        name,
        phone,
        status,
        pax: status === "Hadir" ? pax : 0,
        wish,
        submittedAt: new Date().toISOString(),
      };

      // Save locally
      const rsvps = readJson(STORAGE_KEY_RSVP, []);
      rsvps.unshift(payload);
      writeJson(STORAGE_KEY_RSVP, rsvps);

      // Save wish if provided
      if (wish) {
        const wishes = readJson(STORAGE_KEY_WISHES, []);
        wishes.unshift({ name, message: wish, status, time: "Baru sahaja" });
        writeJson(STORAGE_KEY_WISHES, wishes);
        renderWishes();
      }

      // Optional remote endpoint
      if (CFG.rsvpEndpointUrl) {
        try {
          await fetch(CFG.rsvpEndpointUrl, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(payload),
          });
        } catch {
          // Already saved locally
        }
      }

      form.hidden = true;
      successBox.hidden = false;
      successText.textContent =
        status === "Hadir"
          ? `Pengesahan kehadiran bagi ${name} (${pax} tetamu) telah direkodkan. Kami tidak sabar meraikan hari bahagia bersama anda!`
          : `Terima kasih ${name} atas maklum balas anda. Doa restu anda tetap amat kami hargai.`;
      showToast("Terima kasih!");
    });

    resetBtn.addEventListener("click", () => {
      form.reset();
      pax = 1;
      paxValEl.textContent = "1";
      paxField.style.display = "";
      successBox.hidden = true;
      form.hidden = false;
    });

    renderWishes();
  }

  // ------------------------------------------------------------------
  // 8. Background Music (MP3 if present, else gentle Web Audio music box)
  // ------------------------------------------------------------------
  const audioPlayer = {
    isPlaying: false,
    mode: "none",
    htmlAudio: null,
    ctx: null,
    synthTimer: null,
    step: 0,

    async start() {
      if (this.isPlaying) return;
      this.isPlaying = true;
      musicToggleBtn.classList.add("playing");

      // Try custom MP3 first (only once)
      if (this.mode === "none" && CFG.musicFilePath) {
        const audio = new Audio(CFG.musicFilePath);
        audio.loop = true;
        audio.volume = 0.42;
        try {
          await audio.play();
          if (!this.isPlaying) {
            audio.pause();
            return;
          }
          this.htmlAudio = audio;
          this.mode = "mp3";
          return;
        } catch {
          this.mode = "synth";
          if (!this.isPlaying) return;
        }
      }

      if (this.mode === "mp3" && this.htmlAudio) {
        try {
          await this.htmlAudio.play();
          return;
        } catch {
          this.mode = "synth";
        }
      }

      this.startSynth();
    },

    stop() {
      this.isPlaying = false;
      musicToggleBtn.classList.remove("playing");
      if (this.htmlAudio) this.htmlAudio.pause();
      if (this.synthTimer) {
        clearInterval(this.synthTimer);
        this.synthTimer = null;
      }
    },

    toggle() {
      if (this.isPlaying) {
        this.stop();
        showToast("Muzik dihentikan");
      } else {
        this.start();
        showToast("Muzik dipasang");
      }
    },

    startSynth() {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      if (!this.ctx) this.ctx = new AudioCtx();
      if (this.ctx.state === "suspended") this.ctx.resume();

      // Gentle romantic F-major arpeggio melody (music-box feel)
      const notes = [
        349.23, 440.0, 523.25, 659.25, 523.25, 440.0,
        293.66, 440.0, 523.25, 587.33, 523.25, 440.0,
        233.08, 349.23, 440.0, 523.25, 440.0, 349.23,
        261.63, 392.0, 440.0, 523.25, 440.0, 392.0,
      ];

      const playPluck = (freq) => {
        if (!this.ctx || !this.isPlaying) return;
        const now = this.ctx.currentTime;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(freq, now);
        gain.gain.setValueAtTime(0.0001, now);
        gain.gain.exponentialRampToValueAtTime(0.045, now + 0.04);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 1.65);
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(now);
        osc.stop(now + 1.7);
      };

      playPluck(notes[this.step % notes.length]);
      this.step += 1;

      this.synthTimer = setInterval(() => {
        if (!this.isPlaying) return;
        playPluck(notes[this.step % notes.length]);
        this.step += 1;
      }, 620);
    },
  };

  musicToggleBtn.addEventListener("click", () => audioPlayer.toggle());

  // ------------------------------------------------------------------
  // 9. Cover Gate Open Handler
  // ------------------------------------------------------------------
  openCardBtn.addEventListener("click", () => {
    coverGate.classList.add("opened");
    cardShell.classList.add("is-open");
    slides[0].classList.add("in-view");
    audioPlayer.start();
    setTimeout(() => {
      coverGate.setAttribute("aria-hidden", "true");
    }, 1350);
  });

  // ------------------------------------------------------------------
  // 10. Subtle Falling Cream/Bronze Petals Canvas
  // ------------------------------------------------------------------
  function startPetals() {
    const canvas = document.getElementById("petalsCanvas");
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) return;

    let w = 0;
    let h = 0;
    function resize() {
      w = canvas.width = canvas.offsetWidth;
      h = canvas.height = canvas.offsetHeight;
    }
    resize();
    window.addEventListener("resize", resize);

    const petals = Array.from({ length: 14 }, () => ({
      x: Math.random() * w,
      y: Math.random() * h,
      r: 2.5 + Math.random() * 4,
      speedY: 0.25 + Math.random() * 0.45,
      swayAmp: 0.4 + Math.random() * 0.7,
      phase: Math.random() * Math.PI * 2,
      rot: Math.random() * Math.PI,
      rotSpeed: (Math.random() - 0.5) * 0.015,
      alpha: 0.16 + Math.random() * 0.22,
      color: Math.random() > 0.45 ? "244, 238, 230" : "196, 164, 136",
    }));

    function draw() {
      ctx.clearRect(0, 0, w, h);
      petals.forEach((p) => {
        p.y += p.speedY;
        p.phase += 0.016;
        p.x += Math.sin(p.phase) * p.swayAmp;
        p.rot += p.rotSpeed;

        if (p.y > h + 16) {
          p.y = -16;
          p.x = Math.random() * w;
        }
        if (p.x > w + 16) p.x = -16;
        if (p.x < -16) p.x = w + 16;

        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.fillStyle = `rgba(${p.color}, ${p.alpha})`;
        ctx.beginPath();
        ctx.ellipse(0, 0, p.r, p.r * 0.58, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      });
      requestAnimationFrame(draw);
    }
    requestAnimationFrame(draw);
  }

  // ------------------------------------------------------------------
  // Helpers
  // ------------------------------------------------------------------
  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function escapeAttr(str) {
    return escapeHtml(str);
  }

  // ------------------------------------------------------------------
  // Boot
  // ------------------------------------------------------------------
  bindConfig();
  buildCalendar();
  startCountdown();
  setupSlides();
  setupTyping();
  setupCopyButtons();
  setupRsvpAndWishes();
  startPetals();
})();
