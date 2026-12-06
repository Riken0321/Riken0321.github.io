(function () {
  var titles = {
    en: {
      "#in": "Riken",
      "#blog": "Blog",
      "#projects": "Projects"
    },
    zh: {
      "#in": "Riken",
      "#blog": "博客",
      "#projects": "项目"
    }
  };
  var hello = document.querySelector(".hello");
  var cover = document.querySelector(".screen--cover");
  var strokes = hello ? [].slice.call(hello.querySelectorAll(".hello-stroke")) : [];
  var animations = [];
  var enterTimer = 0;
  var writing = false;
  var autoEntered = false;
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function langCode() {
    return document.documentElement.lang === "zh-Hans" ? "zh" : "en";
  }

  function titleForHash() {
    var table = titles[langCode()];
    return Object.prototype.hasOwnProperty.call(table, location.hash)
      ? table[location.hash]
      : "Hello";
  }

  function syncTitle() {
    var node = document.querySelector("title");
    if (node && node.hasAttribute("data-title-en")) {
      document.title = langCode() === "zh"
        ? node.getAttribute("data-title-zh")
        : node.getAttribute("data-title-en");
      return;
    }
    document.title = titleForHash();
  }

  function applyLocale() {
    var code = langCode();
    document.querySelectorAll("[data-aria-en]").forEach(function (el) {
      el.setAttribute(
        "aria-label",
        code === "zh" ? el.getAttribute("data-aria-zh") : el.getAttribute("data-aria-en")
      );
    });
    document.querySelectorAll("meta[data-en]").forEach(function (el) {
      el.setAttribute("content", code === "zh" ? el.getAttribute("data-zh") : el.getAttribute("data-en"));
    });
    document.querySelectorAll("[data-set-lang]").forEach(function (btn) {
      btn.setAttribute("aria-pressed", btn.getAttribute("data-set-lang") === code ? "true" : "false");
    });
    syncTitle();
  }

  function setLang(code) {
    if (code !== "zh" && code !== "en") return;
    try {
      localStorage.setItem("riken-lang", code);
    } catch (err) {}
    document.documentElement.lang = code === "zh" ? "zh-Hans" : "en";
    applyLocale();
  }

  document.querySelectorAll("[data-set-lang]").forEach(function (btn) {
    btn.addEventListener("click", function (event) {
      event.preventDefault();
      event.stopPropagation();
      setLang(btn.getAttribute("data-set-lang"));
    });
  });

  function onCover() {
    return !location.hash || location.hash === "#cover";
  }

  function goIn() {
    autoEntered = true;
    writing = false;
    if (onCover()) location.hash = "#in";
  }

  function clearWriting() {
    clearTimeout(enterTimer);
    animations.forEach(function (animation) {
      animation.cancel();
    });
    animations = [];
  }

  function showWritten() {
    clearWriting();
    writing = false;
    if (!hello) return;
    if (reduceMotion) {
      hello.classList.remove("is-writing");
      return;
    }
    hello.classList.add("is-writing");
    strokes.forEach(function (path) {
      path.style.strokeDasharray = "none";
      path.style.strokeDashoffset = "0";
    });
  }

  function finishAndEnter() {
    if (!writing && autoEntered) {
      goIn();
      return;
    }
    showWritten();
    goIn();
  }

  function startWriting() {
    if (!hello) return;
    var groups = [];
    strokes.forEach(function (path) {
      var name = path.getAttribute("data-group");
      var last = groups[groups.length - 1];
      if (last && last.name === name) {
        last.paths.push(path);
      } else {
        groups.push({ name: name, paths: [path] });
      }
    });

    var weight = 0;
    var budget = 1280;
    var gap = 26;
    var clock = 0;
    hello.classList.add("is-writing");
    writing = true;
    void hello.offsetWidth;
    groups.forEach(function (group) {
      group.lengths = group.paths.map(function (path) {
        return path.getTotalLength();
      });
      group.span = Math.max.apply(null, group.lengths);
      weight += group.span;
    });

    groups.forEach(function (group) {
      var duration = Math.max(120, (budget * group.span) / weight);
      group.paths.forEach(function (path, index) {
        var length = group.lengths[index];
        path.style.strokeDasharray = String(length);
        path.style.strokeDashoffset = String(length);
        animations.push(path.animate(
          [{ strokeDashoffset: length }, { strokeDashoffset: 0 }],
          {
            duration: duration,
            delay: clock,
            easing: "cubic-bezier(0.33, 0.02, 0.18, 1)",
            fill: "forwards"
          }
        ));
      });
      clock += duration + gap;
    });

    enterTimer = setTimeout(finishAndEnter, clock + 30);
  }

  function beginEntrance() {
    if (!hello || !onCover() || autoEntered) return;
    if (reduceMotion) {
      writing = true;
      enterTimer = setTimeout(finishAndEnter, 140);
      return;
    }
    startWriting();
  }

  if (cover && hello) {
    cover.addEventListener("click", function (event) {
      if (event.target.closest(".lang-switch")) return;
      if (!writing) {
        autoEntered = true;
        return;
      }
      event.preventDefault();
      finishAndEnter();
    });
  }

  window.addEventListener("hashchange", function () {
    syncTitle();
    if (hello && onCover() && autoEntered) showWritten();
  });

  applyLocale();
  if (!onCover()) autoEntered = true;
  beginEntrance();
})();
