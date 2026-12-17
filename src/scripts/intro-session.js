try {
  var s = sessionStorage, k = "wf-intro";
  if (s.getItem(k) && !/[?&]intro=1(&|$)/.test(location.search)) document.documentElement.classList.add("no-intro");
  s.setItem(k, "1");
} catch (e) {}
