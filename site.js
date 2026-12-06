(function () {
  function titleForHash() {
    return location.hash === "#in" ? "Riken" : "Hello";
  }

  function syncTitle() {
    document.title = titleForHash();
  }

  window.addEventListener("hashchange", syncTitle);
  syncTitle();
})();
