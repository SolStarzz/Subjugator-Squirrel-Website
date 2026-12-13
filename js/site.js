(function () {
  var toggle = document.querySelector(".nav-toggle");
  var links = document.getElementById("nav-links");
  toggle.addEventListener("click", function () {
    toggle.setAttribute("aria-expanded", links.classList.toggle("open"));
  });

  var box = document.createElement("dialog");
  box.className = "lightbox";
  box.innerHTML = '<img alt=""><div class="lb-bar"><span></span>' +
    '<button class="lb-close" type="button">Close ✕</button></div>';
  document.body.appendChild(box);
  var boxImg = box.querySelector("img");
  var boxCap = box.querySelector("span");
  box.addEventListener("click", function (e) {
    if (e.target === box || e.target.className === "lb-close") box.close();
  });
  document.querySelectorAll("[data-full]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var alt = btn.querySelector("img").alt;
      boxImg.src = btn.getAttribute("data-full");
      boxImg.alt = alt;
      boxCap.textContent = btn.getAttribute("data-caption") || alt;
      box.showModal();
    });
  });

  var current = null, currentBtn = null;
  function stopCurrent() {
    if (current) current.pause();
    if (currentBtn) currentBtn.classList.remove("playing");
    current = currentBtn = null;
  }
  document.querySelectorAll("[data-sfx]").forEach(function (btn) {
    var url = btn.getAttribute("data-sfx"), audio = null;
    function load() {
      if (!audio) {
        var src = location.protocol === "file:" ? Promise.resolve(url) :
          fetch(url).then(function (r) { return r.blob(); })
            .then(function (b) { return URL.createObjectURL(b); }, function () { return url; });
        audio = src.then(function (s) {
          var a = new Audio(s);
          a.addEventListener("ended", function () { if (current === a) stopCurrent(); });
          return a;
        });
      }
      return audio;
    }
    btn.addEventListener("click", function () {
      stopCurrent();
      currentBtn = btn;
      btn.classList.add("playing");
      load().then(function (a) {
        if (currentBtn !== btn) return;
        current = a;
        a.currentTime = 0;
        a.play().catch(function () { if (current === a) stopCurrent(); });
      });
    });
  });
})();
