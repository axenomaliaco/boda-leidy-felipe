(() => {
  "use strict";

  gsap.registerPlugin(ScrollTrigger);

  const CONFIG = window.WEDDING_CONFIG || {};

  // =========================================================
  // 1. CANVAS DE PARTÍCULAS MÁGICAS DORADAS
  // =========================================================
  class MagicDust {
    constructor(canvas) {
      this.canvas = canvas;
      this.ctx = canvas.getContext("2d");
      this.ambient = [];
      this.sparks = [];
      this.resize();
      this.seedAmbient();
      window.addEventListener("resize", () => this.resize());
      this.loop();
    }

    resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.w = window.innerWidth;
      this.h = window.innerHeight;
      this.canvas.width = this.w * dpr;
      this.canvas.height = this.h * dpr;
      this.canvas.style.width = `${this.w}px`;
      this.canvas.style.height = `${this.h}px`;
      this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    seedAmbient() {
      this.ambient = [];
      const count = this.w < 600 ? 28 : 48;
      for (let i = 0; i < count; i++) {
        this.ambient.push({
          x: Math.random() * this.w,
          y: Math.random() * this.h,
          r: Math.random() * 2 + 0.7,
          vx: (Math.random() - 0.5) * 0.25,
          vy: -(Math.random() * 0.32 + 0.1),
          alpha: Math.random() * 0.55 + 0.15,
          phase: Math.random() * Math.PI * 2,
        });
      }
    }

    burst(x, y, count = 26, spread = 2.6) {
      for (let i = 0; i < count; i++) {
        const angle = Math.random() * Math.PI * 2;
        const speed = (Math.random() * 0.8 + 0.3) * spread;
        this.sparks.push({
          x,
          y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 0.6,
          r: Math.random() * 2.6 + 1,
          life: 1,
          decay: Math.random() * 0.018 + 0.012,
          hue: 40 + Math.random() * 14,
        });
      }
    }

    trail(x, y, count = 4) {
      for (let i = 0; i < count; i++) {
        this.sparks.push({
          x: x + (Math.random() - 0.5) * 26,
          y: y + (Math.random() - 0.5) * 14,
          vx: (Math.random() - 0.5) * 0.7,
          vy: -(Math.random() * 0.9 + 0.2),
          r: Math.random() * 2 + 0.8,
          life: 1,
          decay: Math.random() * 0.025 + 0.018,
          hue: 42 + Math.random() * 12,
        });
      }
    }

    loop() {
      const ctx = this.ctx;
      ctx.clearRect(0, 0, this.w, this.h);

      // Polvo dorado ambiental
      for (const p of this.ambient) {
        p.x += p.vx;
        p.y += p.vy;
        p.phase += 0.02;

        if (p.y < -10) p.y = this.h + 10;
        if (p.x < -10) p.x = this.w + 10;
        if (p.x > this.w + 10) p.x = -10;

        const twinkle = (Math.sin(p.phase) * 0.35 + 0.65) * p.alpha;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(246, 224, 156, ${twinkle})`;
        ctx.fill();
      }

      // Chispas activas (clic en sello y escritura mágica)
      for (let i = this.sparks.length - 1; i >= 0; i--) {
        const s = this.sparks[i];
        s.x += s.vx;
        s.y += s.vy;
        s.vy += 0.015;
        s.life -= s.decay;

        if (s.life <= 0) {
          this.sparks.splice(i, 1);
          continue;
        }

        const grad = ctx.createRadialGradient(s.x, s.y, 0, s.x, s.y, s.r * 2.5);
        grad.addColorStop(0, `hsla(${s.hue}, 90%, 84%, ${s.life})`);
        grad.addColorStop(1, `hsla(${s.hue}, 85%, 60%, 0)`);
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r * 2.5, 0, Math.PI * 2);
        ctx.fillStyle = grad;
        ctx.fill();
      }

      requestAnimationFrame(() => this.loop());
    }
  }

  const magicCanvas = document.getElementById("magic-canvas");
  const dust = new MagicDust(magicCanvas);

  // =========================================================
  // 2. ENLACES DE GOOGLE MAPS DESDE config.js
  // =========================================================
  function buildMapsUrl(loc) {
    if (!loc) return "#";
    if (loc.customUrl && loc.customUrl.trim() !== "") {
      return loc.customUrl.trim();
    }
    if (typeof loc.lat === "number" && typeof loc.lng === "number") {
      return `https://www.google.com/maps/search/?api=1&query=${loc.lat},${loc.lng}`;
    }
    const query = encodeURIComponent(`${loc.name || ""} ${loc.address || ""}`.trim());
    return `https://www.google.com/maps/search/?api=1&query=${query}`;
  }

  const mapCeremonyBtn = document.getElementById("map-ceremony");
  const mapCelebrationBtn = document.getElementById("map-celebration");
  if (mapCeremonyBtn && CONFIG.locations?.ceremony) {
    mapCeremonyBtn.href = buildMapsUrl(CONFIG.locations.ceremony);
  }
  if (mapCelebrationBtn && CONFIG.locations?.celebration) {
    mapCelebrationBtn.href = buildMapsUrl(CONFIG.locations.celebration);
  }

  // =========================================================
  // 3. MÚSICA OPCIONAL (assets/musica.mp3)
  // =========================================================
  const audioEl = document.getElementById("bg-music");
  const musicBtn = document.getElementById("music-toggle");
  let musicAvailable = false;

  function tryStartMusic() {
    const musicCfg = CONFIG.music;
    if (!musicCfg || !musicCfg.src || !audioEl) return;

    audioEl.src = musicCfg.src;
    audioEl.loop = musicCfg.loop !== false;
    audioEl.volume = typeof musicCfg.volume === "number" ? musicCfg.volume : 0.45;

    const onCanPlay = () => {
      musicAvailable = true;
      musicBtn.classList.remove("is-hidden");
    };

    const onError = () => {
      musicAvailable = false;
      musicBtn.classList.add("is-hidden");
    };

    audioEl.addEventListener("canplay", onCanPlay, { once: true });
    audioEl.addEventListener("error", onError, { once: true });

    const playPromise = audioEl.play();
    if (playPromise && typeof playPromise.then === "function") {
      playPromise
        .then(() => {
          musicAvailable = true;
          musicBtn.classList.remove("is-hidden");
          musicBtn.classList.add("is-playing");
        })
        .catch(() => {
          // Si el archivo aún no existe o el navegador bloqueó el audio, no interrumpimos la experiencia
        });
    }
  }

  if (musicBtn && audioEl) {
    musicBtn.addEventListener("click", () => {
      if (!musicAvailable) return;
      if (audioEl.paused) {
        audioEl.play().then(() => musicBtn.classList.add("is-playing")).catch(() => {});
      } else {
        audioEl.pause();
        musicBtn.classList.remove("is-playing");
      }
    });
  }

  // =========================================================
  // 4. PREPARACIÓN DE PALABRAS PARA ESCRITURA MÁGICA
  // =========================================================
  function splitWordsForMagicInk() {
    const inkBlocks = document.querySelectorAll(".magic-ink");
    inkBlocks.forEach((el) => {
      if (el.dataset.splitDone === "true") return;
      const text = el.textContent.trim();
      const words = text.split(/\s+/);
      el.innerHTML = words
        .map((w) => `<span class="magic-word">${w}</span>`)
        .join(" ");
      el.dataset.splitDone = "true";
    });
  }

  splitWordsForMagicInk();

  // =========================================================
  // 5. ANIMACIÓN 3D DE APERTURA DEL SOBRE
  // =========================================================
  const envelopeStage = document.getElementById("envelope-stage");
  const envelope3d = document.getElementById("envelope-3d");
  const envFlap = document.getElementById("env-flap");
  const flapShadeFront = document.getElementById("flap-shade-front");
  const flapShadeBack = document.getElementById("flap-shade-back");
  const flapCastShadow = document.getElementById("env-flap-cast-shadow");
  const waxSeal = document.getElementById("wax-seal");
  const envLetterPreview = document.getElementById("env-letter-preview");
  const stageEyebrow = document.getElementById("stage-eyebrow");
  const tapPrompt = document.getElementById("tap-prompt");
  const letterExperience = document.getElementById("letter-experience");
  const letterCard = document.getElementById("letter-card");
  const scrollCue = document.getElementById("scroll-cue");
  const blankOpening = document.getElementById("blank-opening");
  const replayBtn = document.getElementById("replay-btn");

  let isOpened = false;
  let scrollMagicInitialized = false;

  // Inclinación 3D sutil con el movimiento del mouse (desktop)
  envelopeStage.addEventListener("mousemove", (e) => {
    if (isOpened) return;
    const rx = ((e.clientY / window.innerHeight) - 0.5) * -12;
    const ry = ((e.clientX / window.innerWidth) - 0.5) * 14;
    gsap.to(envelope3d, {
      rotateX: rx,
      rotateY: ry,
      duration: 0.6,
      ease: "power2.out",
      overwrite: "auto",
    });
  });

  function openEnvelope() {
    if (isOpened) return;
    isOpened = true;
    envelope3d.classList.add("is-opening");

    // Intenta reproducir música si el usuario ya subió assets/musica.mp3
    tryStartMusic();

    // Estallido de polvo dorado en el sello de lacre al tocarlo
    const sealRect = waxSeal.getBoundingClientRect();
    dust.burst(
      sealRect.left + sealRect.width / 2,
      sealRect.top + sealRect.height / 2,
      34,
      3.2
    );

    const tl = gsap.timeline();

    // 1. Ocultar textos guía y acomodar el sobre en perspectiva 3D para que luzca el doblez
    tapPrompt.style.animation = "none";
    tl.to([stageEyebrow, tapPrompt], {
      opacity: 0,
      y: 10,
      duration: 0.28,
      ease: "power2.out",
    }, 0);

    tl.to(envelope3d, {
      rotateX: 8,
      rotateY: 0,
      y: 48,
      scale: 1.03,
      duration: 0.65,
      ease: "power2.out",
    }, 0);

    // 2. Pulso sutil del lacre al despegarse (se mantiene unido a la solapa mientras se levanta)
    tl.to(waxSeal, {
      scale: 1.08,
      duration: 0.22,
      ease: "power2.out",
      yoyo: true,
      repeat: 1,
    }, 0.05);

    // 3. Doblez 3D realista de la solapa (0° -> 180°) con pivote exacto en la bisagra superior
    tl.to(envFlap, {
      rotateX: 180,
      transformOrigin: "50% 0%",
      duration: 1.35,
      ease: "power2.inOut",
      onUpdate: function () {
        const p = this.progress();
        // Al cruzar 90°, la solapa pasa detrás de la carta para que pueda salir del bolsillo
        if (p >= 0.48) {
          envFlap.style.zIndex = "1";
        }

        // Iluminación dinámica de la cara frontal (se oscurece al levantarse hacia 90°)
        if (flapShadeFront) {
          const frontDark = p < 0.5 ? Math.min(1, p * 1.45) : 1;
          flapShadeFront.style.opacity = frontDark.toFixed(3);
        }

        // Iluminación dinámica de la cara interior (muy oscura a 95°, cálida al abrirse a 180°)
        if (flapShadeBack) {
          const backDark = p < 0.5 ? 0.92 : Math.max(0.06, 0.92 - (p - 0.5) * 1.72);
          flapShadeBack.style.opacity = backDark.toFixed(3);
        }

        // Sombra proyectada dentro del bolsillo
        if (flapCastShadow) {
          const castOpacity = Math.max(0, 0.72 * (1 - p * 1.18));
          const castScaleY = Math.max(0.15, 1 - p * 0.85);
          flapCastShadow.style.opacity = castOpacity.toFixed(3);
          flapCastShadow.style.transform = `scaleY(${castScaleY.toFixed(3)})`;
        }
      },
    }, 0.24);

    // 4. La carta se asoma dentro del sobre abierto (momento exacto de la referencia 2)
    tl.to(envLetterPreview, {
      yPercent: -18,
      scale: 0.99,
      duration: 0.95,
      ease: "power3.out",
      onStart: () => {
        const envRect = envelope3d.getBoundingClientRect();
        dust.burst(envRect.left + envRect.width / 2, envRect.top + envRect.height * 0.22, 24, 2.3);
      },
    }, 1.38);

    // Suave nivelación del sobre mientras admiramos la carta saliendo
    tl.to(envelope3d, {
      rotateX: 2,
      duration: 0.8,
      ease: "power2.out",
    }, 1.45);

    // 5. La carta termina de salir hacia arriba mientras el sobre desciende
    tl.to(envLetterPreview, {
      yPercent: -88,
      scale: 1.18,
      opacity: 0,
      duration: 0.85,
      ease: "power2.inOut",
    }, 2.65);

    tl.to(envelopeStage, {
      opacity: 0,
      scale: 0.96,
      duration: 0.8,
      ease: "power2.inOut",
      onComplete: () => {
        envelopeStage.style.display = "none";
      },
    }, 2.72);

    // 6. Entra la carta real EN BLANCO y se desbloquea el scroll
    tl.fromTo(
      letterExperience,
      { opacity: 0 },
      {
        opacity: 1,
        duration: 0.85,
        ease: "power2.out",
        onStart: () => {
          letterExperience.classList.add("is-visible");
          letterExperience.setAttribute("aria-hidden", "false");
          window.scrollTo(0, 0);
        },
      },
      2.85
    );

    tl.fromTo(
      letterCard,
      { y: 42, scale: 0.96 },
      {
        y: 0,
        scale: 1,
        duration: 0.95,
        ease: "power3.out",
        onComplete: () => {
          document.body.classList.remove("is-locked");
          scrollCue.classList.add("is-active");
          initScrollMagic();
        },
      },
      2.85
    );
  }

  envelope3d.addEventListener("click", openEnvelope);
  envelope3d.addEventListener("keydown", (e) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      openEnvelope();
    }
  });

  // =========================================================
  // 6. ESCRITURA MÁGICA CONTROLADA POR SCROLL
  // =========================================================
  function initScrollMagic() {
    if (scrollMagicInitialized) {
      ScrollTrigger.refresh();
      return;
    }
    scrollMagicInitialized = true;

    // Ocultar el aviso de scroll apenas el invitado empieza a deslizar
    window.addEventListener("scroll", handleFirstScroll, { passive: true });

    // 6.1 Títulos caligráficos: revelado tipo pluma de izquierda a derecha + chispas
    document.querySelectorAll(".magic-script").forEach((el) => {
      let lastSpark = 0;
      const inClosing = Boolean(el.closest(".closing-block"));

      gsap.fromTo(
        el,
        {
          clipPath: "inset(0 100% 0 0)",
          opacity: 0.25,
          filter: "blur(5px)",
          y: 12,
        },
        {
          clipPath: "inset(0 0% 0 0)",
          opacity: 1,
          filter: "blur(0px)",
          y: 0,
          duration: inClosing ? 1.35 : undefined,
          ease: inClosing ? "power2.out" : "none",
          scrollTrigger: {
            trigger: el,
            start: inClosing ? "top 95%" : "top 86%",
            end: inClosing ? undefined : "top 48%",
            scrub: inClosing ? false : 0.9,
            toggleActions: inClosing ? "play none none reverse" : undefined,
            onUpdate: (self) => {
              const now = performance.now();
              if (self.progress > 0.05 && self.progress < 0.95 && now - lastSpark > 75) {
                lastSpark = now;
                const rect = el.getBoundingClientRect();
                const sparkX = rect.left + rect.width * self.progress;
                const sparkY = rect.top + rect.height * 0.55;
                dust.trail(sparkX, sparkY, 3);
              }
            },
          },
        }
      );
    });

    // 6.2 Párrafos y nombres: escritura mágica palabra por palabra
    document.querySelectorAll(".magic-ink").forEach((el) => {
      const words = el.querySelectorAll(".magic-word");
      let lastSpark = 0;
      const inClosing = Boolean(el.closest(".closing-block"));

      gsap.fromTo(
        words,
        {
          opacity: 0,
          y: 10,
          filter: "blur(6px)",
        },
        {
          opacity: 1,
          y: 0,
          filter: "blur(0px)",
          duration: inClosing ? 0.75 : undefined,
          stagger: 0.08,
          ease: "power2.out",
          scrollTrigger: {
            trigger: el,
            start: inClosing ? "top 95%" : "top 88%",
            end: inClosing ? undefined : "top 52%",
            scrub: inClosing ? false : 0.85,
            toggleActions: inClosing ? "play none none reverse" : undefined,
            onUpdate: (self) => {
              const now = performance.now();
              if (self.progress > 0.08 && self.progress < 0.92 && now - lastSpark > 110) {
                lastSpark = now;
                const rect = el.getBoundingClientRect();
                dust.trail(rect.left + rect.width * Math.random(), rect.top + rect.height * 0.5, 2);
              }
            },
          },
        }
      );
    });

    // 6.3 Líneas cortas, íconos y botones
    document.querySelectorAll(".magic-line").forEach((el) => {
      const inClosing = Boolean(el.closest(".closing-block"));

      gsap.fromTo(
        el,
        {
          opacity: 0,
          y: 18,
          filter: "blur(4px)",
        },
        {
          opacity: 1,
          y: 0,
          filter: "blur(0px)",
          duration: inClosing ? 0.8 : undefined,
          ease: "power2.out",
          scrollTrigger: {
            trigger: el,
            start: inClosing ? "top 96%" : "top 89%",
            end: inClosing ? undefined : "top 62%",
            scrub: inClosing ? false : 0.7,
            toggleActions: inClosing ? "play none none reverse" : undefined,
          },
        }
      );
    });

    // 6.4 Ornamentos SVG que se dibujan con el scroll
    document.querySelectorAll(".magic-draw").forEach((container) => {
      const paths = container.querySelectorAll(".draw-path");
      paths.forEach((path) => {
        const length = path.getTotalLength ? path.getTotalLength() : 200;
        gsap.set(path, {
          strokeDasharray: length,
          strokeDashoffset: length,
        });
      });

      gsap.to(paths, {
        strokeDashoffset: 0,
        ease: "none",
        stagger: 0.1,
        scrollTrigger: {
          trigger: container,
          start: "top 88%",
          end: "top 56%",
          scrub: 0.8,
        },
      });
    });

    ScrollTrigger.refresh();
  }

  function handleFirstScroll() {
    if (window.scrollY > 36) {
      scrollCue.classList.remove("is-active");
      blankOpening.style.opacity = "0.18";
    } else if (isOpened) {
      scrollCue.classList.add("is-active");
      blankOpening.style.opacity = "1";
    }
  }

  // =========================================================
  // 7. REPETIR LA EXPERIENCIA DEL SOBRE
  // =========================================================
  if (replayBtn) {
    replayBtn.addEventListener("click", () => {
      window.scrollTo({ top: 0, behavior: "smooth" });
      setTimeout(() => {
        isOpened = false;
        document.body.classList.add("is-locked");
        scrollCue.classList.remove("is-active");
        blankOpening.style.opacity = "1";
        letterExperience.classList.remove("is-visible");
        letterExperience.setAttribute("aria-hidden", "true");
        gsap.set(letterExperience, { opacity: 0 });

        envelopeStage.style.display = "flex";
        envelope3d.classList.remove("is-opening");
        envFlap.style.zIndex = "6";

        tapPrompt.style.animation = "";
        gsap.set([stageEyebrow, tapPrompt], { opacity: 1, y: 0 });
        gsap.set(envelopeStage, { opacity: 1, scale: 1 });
        gsap.set(envelope3d, { rotateX: 0, rotateY: 0, y: 0, scale: 1 });
        gsap.set(waxSeal, { scale: 1, y: 0, opacity: 1, rotation: 0 });
        gsap.set(envFlap, { rotateX: 0, transformOrigin: "50% 0%" });
        gsap.set(envLetterPreview, { yPercent: 28, scale: 0.96, opacity: 1 });
        if (flapShadeFront) flapShadeFront.style.opacity = "0";
        if (flapShadeBack) flapShadeBack.style.opacity = "0.85";
        if (flapCastShadow) {
          flapCastShadow.style.opacity = "0.45";
          flapCastShadow.style.transform = "scaleY(1)";
        }
      }, 450);
    });
  }
})();
