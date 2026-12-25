/* ==========================================================================
   Print Today — Interactive Site Scripts
   ========================================================================== */

(() => {
  // ------------------------------------------------------------------------
  // 1. Dynamic Responsive Header (Modern Web Guidance `navbar` pattern)
  // ------------------------------------------------------------------------
  const header = document.querySelector(".site-header");
  const inner = document.querySelector(".header-inner");
  const menu = document.getElementById("site-menu");

  if (header && inner && menu) {
    let lastWidth = inner.clientWidth;

    const updateScrolled = () => {
      header.classList.toggle("is-scrolled", window.scrollY > 12);
    };
    updateScrolled();
    window.addEventListener("scroll", updateScrolled, { passive: true });

    const updateNavLayout = () => {
      const wasOpen = menu.matches(":popover-open");
      header.classList.add("is-measuring");
      header.classList.add("is-wide");

      const fits = inner.scrollWidth <= inner.clientWidth;
      header.classList.toggle("is-wide", fits);

      if (fits) {
        menu.removeAttribute("popover");
      } else {
        menu.setAttribute("popover", "auto");
        if (wasOpen && typeof menu.showPopover === "function") {
          try {
            menu.showPopover();
          } catch {
            // Ignore if already open or unsupported
          }
        }
      }

      requestAnimationFrame(() => {
        header.classList.remove("is-measuring");
      });
    };

    updateNavLayout();

    const ro = new ResizeObserver(() => {
      const currentWidth = inner.clientWidth;
      if (header.classList.contains("is-wide") || currentWidth > lastWidth) {
        updateNavLayout();
      }
      lastWidth = currentWidth;
    });

    ro.observe(header);
    ro.observe(menu);
  }

  // ------------------------------------------------------------------------
  // 2. Interactive 3D Packaging Box Controller (Rotate, Zoom, Open/Close)
  // ------------------------------------------------------------------------
  function initBoxViewer(root) {
    const viewport = root.querySelector("[data-box-viewport]");
    const box = root.querySelector("[data-box-3d]");
    if (!viewport || !box) return;

    let rotX = -22;
    let rotY = -32;
    let scale = 1;
    let dragging = false;
    let autoRotate = true;
    let startX = 0;
    let startY = 0;

    const autoBtn = root.querySelector("[data-box-autorotate]");

    const render = () => {
      box.style.transform = `scale(${scale}) rotateX(${rotX}deg) rotateY(${rotY}deg)`;
    };

    const updateAutoBtn = () => {
      if (autoBtn) {
        autoBtn.setAttribute("aria-pressed", String(autoRotate));
        autoBtn.textContent = autoRotate ? "Auto-Rotate: On" : "Auto-Rotate: Off";
      }
    };

    render();
    updateAutoBtn();

    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!prefersReducedMotion) {
      let phase = 0;
      const tick = () => {
        if (autoRotate && !dragging) {
          phase += 0.012;
          rotY = (rotY + 0.38) % 360;
          // Smoothly tilt to show top, bottom, and casually return to sides in a continuous loop
          rotX = -14 + Math.sin(phase) * 38;
          render();
        }
        requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    }

    if (autoBtn) {
      autoBtn.addEventListener("click", () => {
        autoRotate = !autoRotate;
        updateAutoBtn();
      });
    }

    viewport.addEventListener("pointerdown", (e) => {
      dragging = true;
      startX = e.clientX;
      startY = e.clientY;
      viewport.setPointerCapture(e.pointerId);
    });

    viewport.addEventListener("pointermove", (e) => {
      if (!dragging) return;
      const dx = e.clientX - startX;
      const dy = e.clientY - startY;
      startX = e.clientX;
      startY = e.clientY;
      rotY += dx * 0.65;
      rotX = Math.max(-75, Math.min(45, rotX - dy * 0.55));
      render();
    });

    const stopDrag = () => {
      dragging = false;
    };
    viewport.addEventListener("pointerup", stopDrag);
    viewport.addEventListener("pointercancel", stopDrag);

    // State buttons: Closed / Open / Detail
    root.querySelectorAll("[data-box-state]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const state = btn.getAttribute("data-box-state");
        root.querySelectorAll("[data-box-state]").forEach((b) => {
          b.setAttribute("aria-pressed", String(b === btn));
        });

        if (state === "open") {
          box.classList.add("is-open");
          rotX = -30;
          rotY = -28;
          scale = 1.05;
        } else if (state === "detail") {
          box.classList.remove("is-open");
          rotX = -14;
          rotY = -48;
          scale = 1.32;
        } else {
          box.classList.remove("is-open");
          rotX = -22;
          rotY = -32;
          scale = 1;
        }
        render();
      });
    });

    // Finish buttons: Kraft / Forest / Cream
    root.querySelectorAll("[data-box-finish]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const finish = btn.getAttribute("data-box-finish");
        box.setAttribute("data-finish", finish);
        root.querySelectorAll("[data-box-finish]").forEach((b) => {
          b.setAttribute("aria-pressed", String(b === btn));
        });
      });
    });

    // Zoom buttons
    const zoomIn = root.querySelector("[data-box-zoom='in']");
    const zoomOut = root.querySelector("[data-box-zoom='out']");
    const resetBtn = root.querySelector("[data-box-reset]");

    if (zoomIn) {
      zoomIn.addEventListener("click", () => {
        scale = Math.min(1.5, +(scale + 0.15).toFixed(2));
        render();
      });
    }
    if (zoomOut) {
      zoomOut.addEventListener("click", () => {
        scale = Math.max(0.75, +(scale - 0.15).toFixed(2));
        render();
      });
    }
    if (resetBtn) {
      resetBtn.addEventListener("click", () => {
        rotX = -22;
        rotY = -32;
        scale = 1;
        autoRotate = true;
        updateAutoBtn();
        box.classList.remove("is-open");
        render();
      });
    }
  }

  document.querySelectorAll("[data-box-viewer]").forEach(initBoxViewer);

  // ------------------------------------------------------------------------
  // 3. Product Card "Closed / Open / Detail" Switcher
  // ------------------------------------------------------------------------
  document.querySelectorAll("[data-card-views]").forEach((card) => {
    const caption = card.querySelector("[data-view-caption]");
    const img = card.querySelector(".card-media img");

    card.querySelectorAll("[data-view-btn]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const view = btn.getAttribute("data-view-btn");
        const text = btn.getAttribute("data-view-text");
        const src = btn.getAttribute("data-view-src");

        card.querySelectorAll("[data-view-btn]").forEach((b) => {
          b.setAttribute("aria-pressed", String(b === btn));
        });

        if (caption && text) {
          caption.textContent = text;
        }
        if (img && src) {
          img.src = src;
          img.dataset.currentView = view;
        }
      });
    });
  });

  // ------------------------------------------------------------------------
  // 4. Category Filtering (Products & Our Work)
  // ------------------------------------------------------------------------
  document.querySelectorAll("[data-filter-group]").forEach((group) => {
    const targetSelector = group.getAttribute("data-filter-group");
    const items = document.querySelectorAll(targetSelector);

    group.querySelectorAll("[data-filter]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const filter = btn.getAttribute("data-filter");
        group.querySelectorAll("[data-filter]").forEach((b) => {
          b.setAttribute("aria-pressed", String(b === btn));
        });

        items.forEach((item) => {
          const cat = item.getAttribute("data-category");
          const show = filter === "all" || cat === filter;
          item.hidden = !show;
        });
      });
    });
  });

  // ------------------------------------------------------------------------
  // 5. Product 3D Inspector Modal (<dialog>)
  // ------------------------------------------------------------------------
  const dialog = document.getElementById("product-3d-dialog");
  if (dialog) {
    const dialogTitle = dialog.querySelector("[data-dialog-title]");
    const dialogDesc = dialog.querySelector("[data-dialog-desc]");
    const dialogSpecs = dialog.querySelector("[data-dialog-specs]");

    document.querySelectorAll("[data-open-3d]").forEach((trigger) => {
      trigger.addEventListener("click", () => {
        if (dialogTitle) dialogTitle.textContent = trigger.getAttribute("data-product-title") || "Custom Packaging";
        if (dialogDesc) dialogDesc.textContent = trigger.getAttribute("data-product-desc") || "";
        if (dialogSpecs) dialogSpecs.textContent = trigger.getAttribute("data-product-specs") || "";
        dialog.showModal();
      });
    });

    const closeBtn = dialog.querySelector("[data-dialog-close]");
    if (closeBtn) {
      closeBtn.addEventListener("click", () => dialog.close());
    }
    dialog.addEventListener("click", (e) => {
      if (e.target === dialog) dialog.close();
    });
  }

  // ------------------------------------------------------------------------
  // 6. Accessible Quotation Form Validation (blur + input + submit)
  // ------------------------------------------------------------------------
  document.querySelectorAll("form[data-quote-form]").forEach((form) => {
    const status = form.querySelector("[data-form-status]");
    const fields = form.querySelectorAll("input[required], select[required], textarea[required]");

    const validateField = (field) => {
      const errorEl = form.querySelector(`#${field.id}-error`);
      if (!field.checkValidity()) {
        field.setAttribute("aria-invalid", "true");
        if (errorEl) errorEl.textContent = field.validationMessage;
        return false;
      }
      field.removeAttribute("aria-invalid");
      if (errorEl) errorEl.textContent = "";
      return true;
    };

    fields.forEach((field) => {
      field.addEventListener("blur", () => {
        if (field.value.trim() !== "") {
          validateField(field);
        }
      });
      field.addEventListener("input", () => {
        if (field.getAttribute("aria-invalid") === "true") {
          validateField(field);
        }
      });
    });

    form.addEventListener("submit", (e) => {
      e.preventDefault();
      let firstInvalid = null;

      fields.forEach((field) => {
        const ok = validateField(field);
        if (!ok && !firstInvalid) {
          firstInvalid = field;
        }
      });

      if (firstInvalid) {
        firstInvalid.focus();
        return;
      }

      if (status) {
        status.hidden = false;
        status.className = "form-status form-status--success";
        status.textContent = "Thank you! Your packaging enquiry has been recorded. Our Chennai print team will respond within 1 business day.";
      }
      form.reset();
    });
  });

  // ------------------------------------------------------------------------
  // 7. Back to Top Smooth Link
  // ------------------------------------------------------------------------
  document.querySelectorAll("[data-back-to-top]").forEach((link) => {
    link.addEventListener("click", (e) => {
      e.preventDefault();
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  });

  // ------------------------------------------------------------------------
  // 8. Scroll-Driven Split-Door Reveal -> Hero Section -> Home Page
  // ------------------------------------------------------------------------
  const heroTrack = document.getElementById("hero-reveal");

  if (heroTrack) {
    const updateHeroScroll = () => {
      const scrollable = Math.max(1, heroTrack.offsetHeight - window.innerHeight);
      const rect = heroTrack.getBoundingClientRect();
      const scrolled = Math.min(scrollable, Math.max(0, -rect.top));
      const progress = scrolled / scrollable;

      // Doors part from 0% to 105% in the first 75% of the sticky track
      const doorProgress = Math.min(1, progress / 0.75);
      const shift = doorProgress * 105;
      const veilOpacity = Math.max(0, 1 - doorProgress * 1.8);
      const heroOpacity = Math.min(1, Math.max(0, (doorProgress - 0.25) / 0.55));

      heroTrack.style.setProperty("--pane-shift", `${shift.toFixed(1)}%`);
      heroTrack.style.setProperty("--veil-opacity", veilOpacity.toFixed(3));
      heroTrack.style.setProperty("--hero-reveal-opacity", heroOpacity.toFixed(3));
    };

    updateHeroScroll();
    window.addEventListener("scroll", updateHeroScroll, { passive: true });
    window.addEventListener("resize", updateHeroScroll, { passive: true });
  }

  // ------------------------------------------------------------------------
  // 9. Whole-Site Scroll Reveal (IntersectionObserver)
  // ------------------------------------------------------------------------
  const revealTargets = document.querySelectorAll(
    "main > section:not(.hero):not(.hero-scroll-track), .card, .spec-card, .fact-item, .site-footer .footer-cta, .site-footer .footer-grid"
  );

  if (revealTargets.length > 0 && "IntersectionObserver" in window) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.1, rootMargin: "0px 0px -30px 0px" }
    );

    revealTargets.forEach((el) => {
      el.classList.add("reveal-on-scroll");
      observer.observe(el);
    });
  }
  // ------------------------------------------------------------------------
  // 10. Imagery Crossfade Loop (Detail -> Top View -> Collection)
  // ------------------------------------------------------------------------
  document.querySelectorAll("[data-imagery-loop]").forEach((frame) => {
    const slides = frame.querySelectorAll("img");
    if (slides.length < 2) return;
    let index = 0;

    setInterval(() => {
      slides[index].classList.remove("is-active");
      index = (index + 1) % slides.length;
      slides[index].classList.add("is-active");
    }, 3200);
  });
})();
