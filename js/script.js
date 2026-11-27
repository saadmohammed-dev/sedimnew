/* ===== جامعة سديم - السكربت الرئيسي ===== */
(function () {
  "use strict";

  /* تبديل الوضع الفاتح والداكن مع حفظ الاختيار */
  var root = document.documentElement;
  var savedTheme = null;
  try { savedTheme = localStorage.getItem("sadeem-theme"); } catch (e) { savedTheme = null; }
  if (savedTheme === "light" || savedTheme === "dark") {
    root.setAttribute("data-theme", savedTheme);
  }
  var themeToggle = document.getElementById("themeToggle");
  if (themeToggle) {
    themeToggle.addEventListener("click", function () {
      var next = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
      root.setAttribute("data-theme", next);
      try { localStorage.setItem("sadeem-theme", next); } catch (e) { /* ignore */ }
    });
  }

  /* قائمة الجوال */
  var menuToggle = document.getElementById("menuToggle");
  var navLinks = document.getElementById("navLinks");
  if (menuToggle && navLinks) {
    menuToggle.addEventListener("click", function () {
      var open = navLinks.classList.toggle("open");
      menuToggle.classList.toggle("open", open);
      menuToggle.setAttribute("aria-expanded", open ? "true" : "false");
    });
    navLinks.addEventListener("click", function (e) {
      if (e.target.tagName === "A") {
        navLinks.classList.remove("open");
        menuToggle.classList.remove("open");
        menuToggle.setAttribute("aria-expanded", "false");
      }
    });
  }

  /* سماء النجوم في قسم البطل */
  var canvas = document.getElementById("starsCanvas");
  if (canvas && canvas.getContext) {
    var ctx = canvas.getContext("2d");
    var stars = [];
    var STAR_COUNT = 110;
    function resizeCanvas() {
      canvas.width = canvas.offsetWidth;
      canvas.height = canvas.offsetHeight;
      stars = [];
      for (var i = 0; i < STAR_COUNT; i++) {
        stars.push({
          x: Math.random() * canvas.width,
          y: Math.random() * canvas.height,
          r: Math.random() * 1.6 + 0.4,
          speed: Math.random() * 0.25 + 0.05,
          alpha: Math.random() * 0.6 + 0.2
        });
      }
    }
    function drawStars() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      for (var i = 0; i < stars.length; i++) {
        var s = stars[i];
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fillStyle = "rgba(255,255,255," + s.alpha + ")";
        ctx.fill();
        s.y -= s.speed;
        if (s.y < -4) { s.y = canvas.height + 4; s.x = Math.random() * canvas.width; }
      }
      requestAnimationFrame(drawStars);
    }
    resizeCanvas();
    window.addEventListener("resize", resizeCanvas);
    drawStars();
  }

  /* حركة الظهور عند التمرير */
  var revealEls = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window && revealEls.length) {
    var revealObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("visible");
          revealObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });
    revealEls.forEach(function (el) { revealObserver.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add("visible"); });
  }

  /* العدّادات المتحركة */
  var counters = document.querySelectorAll(".counter");
  function runCounter(el) {
    var target = parseInt(el.getAttribute("data-target"), 10) || 0;
    var duration = 1800;
    var start = null;
    function step(ts) {
      if (!start) start = ts;
      var p = Math.min((ts - start) / duration, 1);
      var eased = 1 - Math.pow(1 - p, 3);
      el.textContent = Math.round(target * eased).toLocaleString("en-US");
      if (p < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }
  if ("IntersectionObserver" in window && counters.length) {
    var counterObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          runCounter(entry.target);
          counterObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.4 });
    counters.forEach(function (el) { counterObserver.observe(el); });
  } else {
    counters.forEach(runCounter);
  }

  /* سلايدر الصور */
  var track = document.getElementById("sliderTrack");
  if (track) {
    var slides = track.children.length;
    var index = 0;
    var dotsWrap = document.getElementById("sliderDots");
    var prevBtn = document.getElementById("sliderPrev");
    var nextBtn = document.getElementById("sliderNext");
    var timer = null;

    function goTo(i) {
      index = (i + slides) % slides;
      track.style.transform = "translateX(-" + index * 100 + "%)";
      if (dotsWrap) {
        var dots = dotsWrap.children;
        for (var d = 0; d < dots.length; d++) {
          dots[d].classList.toggle("active", d === index);
        }
      }
    }
    function startAuto() {
      stopAuto();
      timer = setInterval(function () { goTo(index + 1); }, 5000);
    }
    function stopAuto() {
      if (timer) { clearInterval(timer); timer = null; }
    }
    if (dotsWrap) {
      for (var d = 0; d < slides; d++) {
        var dot = document.createElement("button");
        dot.type = "button";
        dot.setAttribute("aria-label", "الشريحة " + (d + 1));
        (function (n) {
          dot.addEventListener("click", function () { goTo(n); startAuto(); });
        })(d);
        dotsWrap.appendChild(dot);
      }
    }
    if (prevBtn) prevBtn.addEventListener("click", function () { goTo(index - 1); startAuto(); });
    if (nextBtn) nextBtn.addEventListener("click", function () { goTo(index + 1); startAuto(); });
    var sliderEl = document.getElementById("slider");
    if (sliderEl) {
      sliderEl.addEventListener("mouseenter", stopAuto);
      sliderEl.addEventListener("mouseleave", startAuto);
    }
    goTo(0);
    startAuto();
  }

  /* زر اقرأ المزيد */
  var readMoreBtns = document.querySelectorAll(".read-more");
  readMoreBtns.forEach(function (btn) {
    btn.addEventListener("click", function () {
      var more = btn.parentElement.querySelector(".news-more");
      if (!more) return;
      var isOpen = more.classList.toggle("visible");
      btn.textContent = isOpen ? "عرض أقل" : "اقرأ المزيد";
    });
  });

  /* بحث الكليات */
  var searchInput = document.getElementById("programSearch");
  var programsGrid = document.getElementById("programsGrid");
  var programsEmpty = document.getElementById("programsEmpty");
  if (searchInput && programsGrid) {
    searchInput.addEventListener("input", function () {
      var term = searchInput.value.trim();
      var cards = programsGrid.querySelectorAll(".prog-card");
      var shown = 0;
      cards.forEach(function (card) {
        var match = card.textContent.indexOf(term) !== -1;
        card.style.display = match ? "" : "none";
        if (match) shown++;
      });
      if (programsEmpty) programsEmpty.hidden = shown !== 0;
    });
  }

  /* التحقق من نموذج التواصل */
  var form = document.getElementById("contactForm");
  function setError(inputEl, errorEl, message) {
    if (errorEl) {
      if (message) {
        errorEl.textContent = message;
        errorEl.hidden = false;
      } else {
        errorEl.textContent = "";
        errorEl.hidden = true;
      }
    }
    if (inputEl) inputEl.setAttribute("aria-invalid", message ? "true" : "false");
  }
  function isValidName(value) {
    var v = value.trim();
    if (!v) return "من فضلك أدخل الاسم";
    if (!/^[ء-يa-zA-Z\s]+$/.test(v)) {
      return "الاسم يقبل الحروف العربية أو الإنجليزية والمسافات فقط";
    }
    return "";
  }
  function isValidEmail(value) {
    var v = value.trim();
    if (!v) return "من فضلك أدخل البريد الإلكتروني";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) return "صيغة البريد الإلكتروني غير صحيحة";
    return "";
  }
  function isValidMessage(value) {
    if (!value.trim()) return "من فضلك اكتب رسالتك قبل الإرسال";
    return "";
  }
  if (form) {
    var nameInput = document.getElementById("name");
    var emailInput = document.getElementById("email");
    var messageInput = document.getElementById("message");
    var nameError = document.getElementById("nameError");
    var emailError = document.getElementById("emailError");
    var messageError = document.getElementById("messageError");
    var formSuccess = document.getElementById("formSuccess");

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var nameMsg = isValidName(nameInput.value);
      var emailMsg = isValidEmail(emailInput.value);
      var messageMsg = isValidMessage(messageInput.value);
      setError(nameInput, nameError, nameMsg);
      setError(emailInput, emailError, emailMsg);
      setError(messageInput, messageError, messageMsg);
      if (nameMsg || emailMsg || messageMsg) {
        if (formSuccess) formSuccess.hidden = true;
        return;
      }
      if (formSuccess) formSuccess.hidden = false;
      form.reset();
      [nameInput, emailInput, messageInput].forEach(function (el) {
        el.setAttribute("aria-invalid", "false");
      });
    });

    [[nameInput, nameError, isValidName],
     [emailInput, emailError, isValidEmail],
     [messageInput, messageError, isValidMessage]].forEach(function (pair) {
      pair[0].addEventListener("input", function () {
        setError(pair[0], pair[1], pair[2](pair[0].value));
      });
    });
  }

  /* زر العودة إلى الأعلى */
  var backToTop = document.getElementById("backToTop");
  if (backToTop) {
    window.addEventListener("scroll", function () {
      backToTop.classList.toggle("visible", window.scrollY > 500);
    });
    backToTop.addEventListener("click", function () {
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  }

  /* سنة الفوتر */
  var yearEl = document.getElementById("year");
  if (yearEl) yearEl.textContent = new Date().getFullYear();
})();
