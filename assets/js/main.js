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
          rotY += 0.38;
          // Smoothly tilt to show top, bottom, and sides in an infinite seamless loop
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
  // 8. One-Time Scroll Lock & Auto-Open Veil -> Reveals Hero Section
  // ------------------------------------------------------------------------
  const heroTrack = document.getElementById("hero-reveal");

  if (heroTrack) {
    let openedOnce = false;
    let isLocking = false;

    const unlockScroll = () => {
      isLocking = false;
      window.removeEventListener("wheel", blockScrollWhileOpening);
      window.removeEventListener("touchmove", blockScrollWhileOpening);
      window.removeEventListener("scroll", clampTopWhileOpening);
      window.removeEventListener("keydown", blockKeysWhileOpening);
    };

    const blockScrollWhileOpening = (e) => {
      if (isLocking) {
        e.preventDefault();
      }
    };

    const clampTopWhileOpening = () => {
      if (isLocking && window.scrollY !== 0) {
        window.scrollTo(0, 0);
      }
    };

    const blockKeysWhileOpening = (e) => {
      if (isLocking && ["ArrowDown", "PageDown", "Space", " "].includes(e.key)) {
        e.preventDefault();
      }
    };

    const openVeilOnce = () => {
      if (openedOnce) return;
      openedOnce = true;

      window.removeEventListener("scroll", onFirstScroll);
      window.removeEventListener("wheel", onFirstWheel);
      window.removeEventListener("touchmove", onFirstTouch);
      window.removeEventListener("keydown", onFirstKey);

      const fromTop = window.scrollY < 120;
      if (fromTop) {
        isLocking = true;
        window.scrollTo(0, 0);
        window.addEventListener("wheel", blockScrollWhileOpening, { passive: false });
        window.addEventListener("touchmove", blockScrollWhileOpening, { passive: false });
        window.addEventListener("scroll", clampTopWhileOpening, { passive: true });
        window.addEventListener("keydown", blockKeysWhileOpening);
      }

      heroTrack.classList.add("is-open");

      if (fromTop) {
        setTimeout(unlockScroll, 950);
      }
    };

    const onFirstScroll = () => {
      if (window.scrollY > 2) {
        openVeilOnce();
      }
    };

    const onFirstWheel = (e) => {
      if (e.deltaY > 0) {
        e.preventDefault();
        openVeilOnce();
      }
    };

    const onFirstTouch = () => {
      openVeilOnce();
    };

    const onFirstKey = (e) => {
      if (["ArrowDown", "PageDown", "Space", " "].includes(e.key)) {
        e.preventDefault();
        openVeilOnce();
      }
    };

    window.addEventListener("scroll", onFirstScroll, { passive: true });
    window.addEventListener("wheel", onFirstWheel, { passive: false });
    window.addEventListener("touchmove", onFirstTouch, { passive: true });
    window.addEventListener("keydown", onFirstKey);

    const scrollHint = heroTrack.querySelector(".hero-scroll-hint");
    if (scrollHint) {
      scrollHint.addEventListener("click", (e) => {
        if (!openedOnce) {
          e.preventDefault();
          openVeilOnce();
        }
      });
    }
  }

  // ------------------------------------------------------------------------
  // 9. Whole-Site Slow Staggered Scroll Reveal (IntersectionObserver)
  // ------------------------------------------------------------------------
  const revealTargets = document.querySelectorAll(
    [
      "main > section:not(.hero):not(.hero-scroll-track) .section-header > *",
      "main > section:not(.hero):not(.hero-scroll-track) .split-grid > *",
      "main > section:not(.hero):not(.hero-scroll-track) .workshop-text-panel",
      "main > section:not(.hero):not(.hero-scroll-track) .quote-layout > *",
      "main > section:not(.hero):not(.hero-scroll-track) .fact-item",
      "main > section:not(.hero):not(.hero-scroll-track) .logos-strip",
      "main > section:not(.hero):not(.hero-scroll-track) .filter-bar",
      "main > section:not(.hero):not(.hero-scroll-track) .swatch-btn",
      "main > section:not(.hero):not(.hero-scroll-track) .card",
      "main > section:not(.hero):not(.hero-scroll-track) .spec-card",
      "main > section:not(.hero):not(.hero-scroll-track) .estimator-card",
      "main > section:not(.hero):not(.hero-scroll-track) .quote-form",
      ".site-footer .footer-cta",
      ".site-footer .footer-col"
    ].join(", ")
  );

  if (revealTargets.length > 0 && "IntersectionObserver" in window) {
    // Stagger sibling items within the same parent so content appears slowly one by one
    const parentCounts = new WeakMap();
    revealTargets.forEach((el) => {
      const parent = el.parentElement;
      const idx = parentCounts.get(parent) || 0;
      parentCounts.set(parent, idx + 1);
      const delay = Math.min(idx, 4) * 150;
      el.style.setProperty("--reveal-delay", `${delay}ms`);
      el.classList.add("reveal-on-scroll");
    });

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.14, rootMargin: "0px 0px -50px 0px" }
    );

    revealTargets.forEach((el) => observer.observe(el));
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

  // ------------------------------------------------------------------------
  // 11. Interactive Material & Finish Swatches
  // ------------------------------------------------------------------------
  const swatchDetail = document.getElementById("swatch-detail");
  const specCards = document.querySelectorAll("[data-spec-card]");
  document.querySelectorAll("[data-swatch]").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll("[data-swatch]").forEach((b) => {
        b.setAttribute("aria-pressed", String(b === btn));
      });
      if (swatchDetail) {
        swatchDetail.textContent = btn.getAttribute("data-swatch");
      }
      const targetIdx = btn.getAttribute("data-swatch-target");
      specCards.forEach((card) => {
        card.classList.toggle("is-highlighted", card.getAttribute("data-spec-card") === targetIdx);
      });
    });
  });

  // ------------------------------------------------------------------------
  // 12. Instant Price Estimator -> Auto-Fill Quote Form
  // ------------------------------------------------------------------------
  const estimator = document.querySelector("[data-estimator]");
  if (estimator) {
    const typeEl = document.getElementById("est-type");
    const finishEl = document.getElementById("est-finish");
    const qtyEl = document.getElementById("est-qty");
    const qtyLabel = estimator.querySelector("[data-est-qty-label]");
    const unitEl = estimator.querySelector("[data-est-unit]");
    const totalEl = estimator.querySelector("[data-est-total]");
    const applyBtn = estimator.querySelector("[data-est-apply]");

    const updateEstimate = () => {
      const base = Number(typeEl.selectedOptions[0].dataset.base);
      const finish = Number(finishEl.value);
      const qty = Number(qtyEl.value);
      const discount = qty >= 2000 ? 0.82 : qty >= 1000 ? 0.9 : 1;
      const unit = Math.round(base * finish * discount);
      const total = unit * qty;
      qtyLabel.textContent = qty.toLocaleString("en-IN");
      unitEl.innerHTML = `&#8377;${unit} / unit`;
      totalEl.innerHTML = `Total: &#8377;${total.toLocaleString("en-IN")} &middot; ${qty >= 2000 ? "10–12" : "7–9"} business days`;
    };

    [typeEl, finishEl, qtyEl].forEach((el) => el.addEventListener("input", updateEstimate));
    updateEstimate();

    if (applyBtn) {
      applyBtn.addEventListener("click", () => {
        const catField = document.getElementById("hq-category");
        const qtyField = document.getElementById("hq-qty");
        const notesField = document.getElementById("hq-notes");
        if (catField) catField.value = typeEl.value;
        if (qtyField) qtyField.value = qtyEl.value;
        if (notesField) {
          notesField.value = `Estimated ${typeEl.selectedOptions[0].text} with ${finishEl.selectedOptions[0].text} (${unitEl.textContent}).`;
        }
        document.getElementById("hq-name")?.focus();
      });
    }
  }
  // ------------------------------------------------------------------------
  // 13. Hero Multi-Slide Auto-Moveable Carousel + 3 Hyphen Indicators
  // ------------------------------------------------------------------------
  const heroSlider = document.querySelector("[data-hero-slider]");
  if (heroSlider) {
    const slides = heroSlider.querySelectorAll(".hero-slide");
    const dots = heroSlider.querySelectorAll("[data-hero-dot]");
    let current = 0;
    let timerId = null;

    const goToSlide = (idx) => {
      const next = (idx + slides.length) % slides.length;
      slides.forEach((s, i) => {
        const active = i === next;
        s.classList.toggle("is-active", active);
        s.setAttribute("aria-hidden", String(!active));
      });
      dots.forEach((d, i) => {
        const active = i === next;
        d.classList.toggle("is-active", active);
        d.setAttribute("aria-pressed", String(active));
      });
      current = next;
    };

    const startAuto = () => {
      stopAuto();
      timerId = setInterval(() => goToSlide(current + 1), 3000);
    };

    const stopAuto = () => {
      if (timerId) clearInterval(timerId);
      timerId = null;
    };

    dots.forEach((dot) => {
      dot.addEventListener("click", () => {
        goToSlide(Number(dot.getAttribute("data-hero-dot")));
        startAuto();
      });
    });

    // Click left half -> previous slide, right half -> next slide (no visible icons)
    heroSlider.addEventListener("click", (e) => {
      if (e.target.closest("a, button, .hero-underlay-content, .hero-slider-controls")) return;
      const rect = heroSlider.getBoundingClientRect();
      if (e.clientX < rect.left + rect.width / 2) {
        goToSlide(current - 1);
      } else {
        goToSlide(current + 1);
      }
      startAuto();
    });

    heroSlider.addEventListener("mouseenter", stopAuto);
    heroSlider.addEventListener("mouseleave", startAuto);

    startAuto();
  }
})();
