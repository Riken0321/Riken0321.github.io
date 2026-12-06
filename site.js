(function () {
  var titles = {
    "#in": "Riken",
    "#blog": "Blog",
    "#projects": "Projects"
  };

  function titleForHash() {
    return Object.prototype.hasOwnProperty.call(titles, location.hash)
      ? titles[location.hash]
      : "Hello";
  }

  function syncTitle() {
    document.title = titleForHash();
  }

  window.addEventListener("hashchange", syncTitle);
  syncTitle();
})();
