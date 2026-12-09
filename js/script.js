/* Мир театра — интерактивность */
(function () {
  "use strict";

  var header = document.querySelector(".site-header");
  var toggle = document.querySelector(".nav-toggle");
  var nav = document.getElementById("primaryNav");
  var toTop = document.querySelector(".to-top");

  /* --- Шапка при прокрутке --- */
  function onScroll() {
    var y = window.scrollY || window.pageYOffset;
    if (header) header.classList.toggle("is-scrolled", y > 30);
    if (toTop) toTop.classList.toggle("is-visible", y > 620);
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* --- Мобильное меню --- */
  function closeNav() {
    document.body.classList.remove("nav-open");
    if (toggle) {
      toggle.setAttribute("aria-expanded", "false");
      toggle.setAttribute("aria-label", "Открыть меню");
    }
  }

  if (toggle) {
    toggle.addEventListener("click", function () {
      var open = document.body.classList.toggle("nav-open");
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
      toggle.setAttribute("aria-label", open ? "Закрыть меню" : "Открыть меню");
    });
  }

  if (nav) {
    nav.addEventListener("click", function (e) {
      if (e.target.closest("a")) closeNav();
    });
  }

  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") {
      closeNav();
      closeLightbox();
    }
  });

  window.addEventListener("resize", function () {
    if (window.innerWidth > 900) closeNav();
  });

  /* --- Кнопка «наверх» --- */
  if (toTop) {
    toTop.addEventListener("click", function () {
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  }

  /* --- Появление блоков --- */
  var revealItems = document.querySelectorAll("[data-reveal]");

  if ("IntersectionObserver" in window) {
    var grouped = [".persons-grid", ".genres-grid", ".guide-grid", ".steps"];

    revealItems.forEach(function (el) {
      var parent = el.parentElement;
      if (!parent) return;
      grouped.forEach(function (sel) {
        if (parent.matches(sel)) {
          var index = Array.prototype.indexOf.call(parent.children, el);
          el.style.transitionDelay = Math.min(index % 4, 3) * 70 + "ms";
        }
      });
    });

    var observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.1, rootMargin: "0px 0px -40px 0px" }
    );

    revealItems.forEach(function (el) {
      observer.observe(el);
    });
  } else {
    revealItems.forEach(function (el) {
      el.classList.add("is-visible");
    });
  }

  /* --- Лайтбокс для фотографий --- */
  var lightbox = null;
  var lightboxImg = null;
  var lightboxCaption = null;
  var lastFocus = null;

  function buildLightbox() {
    if (lightbox) return;
    lightbox = document.createElement("div");
    lightbox.className = "lightbox";
    lightbox.setAttribute("role", "dialog");
    lightbox.setAttribute("aria-modal", "true");
    lightbox.setAttribute("aria-label", "Просмотр изображения");
    lightbox.innerHTML =
      '<button class="lightbox-close" type="button" aria-label="Закрыть">' +
      '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.4"><path d="M5 5l14 14M19 5L5 19"/></svg>' +
      "</button>" +
      '<img alt="">' +
      '<p class="lightbox-caption"></p>';
    document.body.appendChild(lightbox);
    lightboxImg = lightbox.querySelector("img");
    lightboxCaption = lightbox.querySelector(".lightbox-caption");
    lightbox.addEventListener("click", function (e) {
      if (e.target === lightbox || e.target.closest(".lightbox-close")) {
        closeLightbox();
      }
    });
  }

  function openLightbox(src, caption, alt) {
    buildLightbox();
    lastFocus = document.activeElement;
    lightboxImg.src = src;
    lightboxImg.alt = alt || "";
    lightboxCaption.textContent = caption || "";
    lightbox.classList.add("is-open");
    document.body.style.overflow = "hidden";
    var close = lightbox.querySelector(".lightbox-close");
    if (close) close.focus();
  }

  function closeLightbox() {
    if (!lightbox || !lightbox.classList.contains("is-open")) return;
    lightbox.classList.remove("is-open");
    document.body.style.overflow = "";
    if (lastFocus && typeof lastFocus.focus === "function") lastFocus.focus();
  }

  document.querySelectorAll("img.js-zoom").forEach(function (img) {
    img.style.cursor = "zoom-in";
    img.addEventListener("click", function () {
      var figure = img.closest("figure");
      var caption = "";
      if (figure) {
        var cap = figure.querySelector("figcaption");
        if (cap) caption = cap.textContent.trim();
      }
      if (img.dataset.caption) caption = img.dataset.caption;
      openLightbox(img.currentSrc || img.src, caption, img.alt);
    });
  });

  /* --- Год в подвале --- */
  document.querySelectorAll("[data-year]").forEach(function (el) {
    el.textContent = new Date().getFullYear();
  });

  /* --- Переключатель светлой/тёмной темы --- */
  var themeToggle = document.querySelector(".theme-toggle");
  if (themeToggle) {
    function syncThemeButton() {
      var dark = document.documentElement.classList.contains("theme-dark");
      themeToggle.setAttribute("aria-pressed", dark ? "true" : "false");
      themeToggle.setAttribute("aria-label", dark ? "Светлая тема" : "Тёмная тема");
    }
    themeToggle.addEventListener("click", function () {
      var dark = document.documentElement.classList.toggle("theme-dark");
      try {
        localStorage.setItem("theme", dark ? "dark" : "light");
      } catch (err) {}
      syncThemeButton();
    });
    syncThemeButton();
  }

  /* --- Форма обратной связи (валидация на клиенте) --- */
  var contactForm = document.getElementById("contactForm");
  if (contactForm) {
    var emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

    function setFieldError(field, message) {
      var wrap = field.closest(".form-field");
      var errorEl = wrap.querySelector(".form-error");
      wrap.classList.toggle("has-error", !!message);
      field.setAttribute("aria-invalid", message ? "true" : "false");
      if (errorEl) errorEl.textContent = message || "";
    }

    function validateField(field) {
      var value = field.value.trim();
      if (field.hasAttribute("required") && !value) {
        setFieldError(field, "Поле обязательно для заполнения");
        return false;
      }
      if (field.type === "email" && value && !emailRe.test(value)) {
        setFieldError(field, "Введите корректный адрес электронной почты");
        return false;
      }
      setFieldError(field, "");
      return true;
    }

    contactForm.querySelectorAll("input, textarea").forEach(function (field) {
      field.addEventListener("blur", function () {
        validateField(field);
      });
    });

    contactForm.addEventListener("submit", function (e) {
      e.preventDefault();
      var fields = Array.prototype.slice.call(
        contactForm.querySelectorAll("input, textarea")
      );
      var valid = fields.map(validateField).every(Boolean);
      if (!valid) {
        var firstError = contactForm.querySelector(".has-error input, .has-error textarea");
        if (firstError) firstError.focus();
        return;
      }
      var success = document.getElementById("contactSuccess");
      contactForm.hidden = true;
      if (success) {
        success.hidden = false;
        success.setAttribute("tabindex", "-1");
        success.focus();
      }
    });
  }

  /* --- Театральный занавес: открытие при загрузке, закрытие перед уходом --- */
  var curtain = document.querySelector(".curtain");
  var reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  if (curtain) {
    // Страница открывается под опущенным занавесом — он уходит вверх
    curtain.classList.add("is-down");
    requestAnimationFrame(function () {
      requestAnimationFrame(function () {
        curtain.classList.remove("is-down");
      });
    });
    // Страховка: убрать занавес, даже если что-то пошло не так
    setTimeout(function () {
      curtain.classList.remove("is-down");
    }, 2500);

    if (!reducedMotion) {
      document.addEventListener("click", function (e) {
        if (e.defaultPrevented || e.button !== 0) return;
        if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
        var link = e.target.closest("a");
        if (!link) return;
        var href = link.getAttribute("href") || "";
        if (link.target || link.hasAttribute("download")) return;
        // Только переходы между страницами сайта
        if (!/^(index|history|persons|genres|theatres)\.html$/.test(href)) return;
        e.preventDefault();
        curtain.classList.add("is-down");
        setTimeout(function () {
          window.location.href = href;
        }, 620);
      });
    }
  }

  /* --- Параллакс фона шапки --- */
  var parallaxBg = document.querySelector(".hero-bg img, .page-hero__bg img");
  if (parallaxBg && !reducedMotion) {
    var parallaxFrame = null;
    window.addEventListener("scroll", function () {
      if (parallaxFrame) return;
      parallaxFrame = requestAnimationFrame(function () {
        var y = window.scrollY || 0;
        if (y < window.innerHeight) {
          parallaxBg.style.transform = "translateY(" + y * 0.22 + "px) scale(1.06)";
        }
        parallaxFrame = null;
      });
    }, { passive: true });
  }

  /* --- Наклон карточек за курсором --- */
  if (window.matchMedia("(pointer: fine)").matches && !reducedMotion) {
    document.querySelectorAll("[data-tilt]").forEach(function (card) {
      var strength = 5;
      card.addEventListener("mousemove", function (e) {
        if (!card.classList.contains("is-visible")) return;
        var rect = card.getBoundingClientRect();
        var px = (e.clientX - rect.left) / rect.width - 0.5;
        var py = (e.clientY - rect.top) / rect.height - 0.5;
        card.style.transform =
          "perspective(900px) rotateX(" + (-py * strength).toFixed(2) + "deg) rotateY(" +
          (px * strength).toFixed(2) + "deg) translateY(-4px)";
      });
      card.addEventListener("mouseleave", function () {
        card.style.transform = "";
      });
    });
  }

  /* --- Тест «Какой жанр вам ближе?» --- */
  var quizRoot = document.getElementById("quizBox");
  if (quizRoot) {
    var quizData = [
      {
        q: "Вечер пятницы. Чем хочется наполнить его?",
        options: [
          { t: "Тихим разговором о главном, до самой ночи", g: "drama" },
          { t: "Смехом — чем больше, тем лучше", g: "comedy" },
          { t: "Музыкой, чтобы подпевать и отбивать ритм", g: "musical" },
          { t: "Красотой, от которой захватывает дух", g: "ballet" }
        ]
      },
      {
        q: "Герой, который вам ближе:",
        options: [
          { t: "Тот, кто ищет правду и готов за неё заплатить", g: "drama" },
          { t: "Тот, кто смеётся над собой и над миром", g: "comedy" },
          { t: "Тот, чьи чувства не помещаются в словах", g: "musical" },
          { t: "Тот, кто говорит без слов — жестом и взглядом", g: "ballet" }
        ]
      },
      {
        q: "Что для вас главное в спектакле?",
        options: [
          { t: "Чтобы о нём думалось на следующий день", g: "drama" },
          { t: "Чтобы уходили с улыбкой", g: "comedy" },
          { t: "Чтобы мурашки от музыки", g: "musical" },
          { t: "Чтобы дух захватило от одного движения", g: "ballet" }
        ]
      }
    ];
    var quizResults = {
      drama: {
        title: "Драма",
        text: "Вам важен разговор о человеке и его выборе. Ищите спектакли, где за словами стоит настоящая жизнь: такие не отпускают ещё долго после занавеса."
      },
      comedy: {
        title: "Комедия",
        text: "Вам близок театр, где смех — способ увидеть правду. Пробуйте комедии Поле-Леонтьева, Гоголя и современных авторов: добрых и не очень."
      },
      musical: {
        title: "Мюзикл",
        text: "Вам нужен театр, в котором чувства звучат. Мюзикл не прячет эмоции за текстом — он их поёт, танцует и выводит оркестром."
      },
      ballet: {
        title: "Балет",
        text: "Вам ближе театр без слов: история, рассказанная телом и музыкой. Балет доказывает, что самое точное бывает сказано молча."
      }
    };
    var quizStepEl = document.getElementById("quizStep");
    var quizQuestionEl = document.getElementById("quizQuestion");
    var quizOptionsEl = document.getElementById("quizOptions");
    var quizProgressEl = document.getElementById("quizProgressBar");
    var quizResultEl = document.getElementById("quizResult");
    var quizResultTitle = document.getElementById("quizResultTitle");
    var quizResultText = document.getElementById("quizResultText");
    var quizRestart = document.getElementById("quizRestart");
    var quizState = { step: 0, scores: { drama: 0, comedy: 0, musical: 0, ballet: 0 } };
    var letters = ["А", "Б", "В", "Г"];

    function quizRender() {
      var item = quizData[quizState.step];
      quizStepEl.textContent = "Вопрос " + (quizState.step + 1) + " из " + quizData.length;
      quizQuestionEl.textContent = item.q;
      quizProgressEl.style.width = Math.round((quizState.step / quizData.length) * 100) + "%";
      quizOptionsEl.innerHTML = "";
      item.options.forEach(function (opt, i) {
        var btn = document.createElement("button");
        btn.type = "button";
        btn.className = "quiz-option";
        btn.innerHTML =
          '<span class="quiz-option__letter">' + letters[i] + "</span><span>" + opt.t + "</span>";
        btn.addEventListener("click", function () {
          quizState.scores[opt.g] += 1;
          quizRoot.classList.add("is-fading");
          setTimeout(function () {
            quizRoot.classList.remove("is-fading");
            if (quizState.step < quizData.length - 1) {
              quizState.step += 1;
              quizRender();
            } else {
              quizFinish();
            }
          }, 300);
        });
        quizOptionsEl.appendChild(btn);
      });
    }

    function quizFinish() {
      var winner = Object.keys(quizState.scores).reduce(function (a, b) {
        return quizState.scores[a] >= quizState.scores[b] ? a : b;
      });
      var result = quizResults[winner];
      quizStepEl.textContent = "Готово";
      quizQuestionEl.style.display = "none";
      quizOptionsEl.style.display = "none";
      quizProgressEl.style.width = "100%";
      quizResultTitle.textContent = result.title;
      quizResultText.textContent = result.text;
      quizResultEl.hidden = false;
    }

    quizRestart.addEventListener("click", function () {
      quizState.step = 0;
      quizState.scores = { drama: 0, comedy: 0, musical: 0, ballet: 0 };
      quizResultEl.hidden = true;
      quizQuestionEl.style.display = "";
      quizOptionsEl.style.display = "";
      quizRender();
    });

    quizRender();
  }
})();
