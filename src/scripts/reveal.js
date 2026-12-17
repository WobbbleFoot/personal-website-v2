(function () {
  if (!("IntersectionObserver" in window) || !matchMedia("(prefers-reduced-motion: no-preference)").matches) return;
  var first = true, io = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      var c = e.target.classList;
      if (e.isIntersecting) { if (c.contains("is-waiting")) { c.remove("is-waiting"); c.add("is-in"); } io.unobserve(e.target); }
      else if (first && e.boundingClientRect.top > 0) c.add("is-waiting");
      else if (first) io.unobserve(e.target);
    });
    first = false;
  });
  document.querySelectorAll(".reveal").forEach(function (el) { io.observe(el); });
})();
