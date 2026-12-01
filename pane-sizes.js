/* Ratios are measured inside the desk, excluding the two drag handles. */
(() => {
  const desk = document.querySelector(".desk");
  const handles = Array.from(desk.querySelectorAll('[role="separator"]'));
  const minimums = [170, 280, 260];
  const key = "margin.desk.proportions";
  let ratios = [0.22, 0.42];
  try {
    const saved = JSON.parse(localStorage.getItem(key));
    if (Array.isArray(saved) && saved.length === 2 && saved.every(n => Number.isFinite(n) && n > 0) && saved[0] + saved[1] < 1) {
      ratios = saved;
    }
  } catch { /* The layout also works without browser storage. */ }

  const clamp = (value, low, high) => Math.max(low, Math.min(high, value));
  function widths() {
    const total = desk.clientWidth - handles.reduce((sum, handle) => sum + handle.offsetWidth, 0);
    const left = clamp(total * ratios[0], minimums[0], total - minimums[1] - minimums[2]);
    const center = clamp(total * ratios[1], minimums[1], total - left - minimums[2]);
    return { total, left, center };
  }

  function render() {
    if (!handles[0].offsetWidth) return;
    const { total, left, center } = widths();
    desk.style.setProperty("--library-width", left + "px");
    desk.style.setProperty("--reader-width", center + "px");
    handles.forEach((handle, i) => {
      const boundary = i ? left + center : left;
      const low = i ? left + minimums[1] : minimums[0];
      const high = i ? total - minimums[2] : left + center - minimums[1];
      for (const [attr, value] of [["min", low], ["now", boundary], ["max", high]]) {
        handle.setAttribute("aria-value" + attr, String(Math.round(100 * value / total)));
      }
    });
  }

  function move(i, shift) {
    const { total, left, center } = widths();
    if (i === 0) {
      const next = clamp(left + shift, minimums[0], left + center - minimums[1]);
      ratios = [next / total, (left + center - next) / total];
    } else {
      ratios = [left / total, clamp(center + shift, minimums[1], total - left - minimums[2]) / total];
    }
    render();
  }
  function save() {
    try { localStorage.setItem(key, JSON.stringify(ratios)); } catch { /* unavailable */ }
  }
  handles.forEach((handle, i) => {
    let previousX = null;
    handle.addEventListener("pointerdown", event => {
      if (event.button !== 0 || !event.isPrimary) return;
      handle.setPointerCapture(event.pointerId);
      previousX = event.clientX;
    });
    handle.addEventListener("pointermove", event => {
      if (previousX === null || !handle.hasPointerCapture(event.pointerId)) return;
      move(i, event.clientX - previousX);
      previousX = event.clientX;
    });
    handle.addEventListener("lostpointercapture", () => {
      previousX = null;
      save();
    });
    handle.addEventListener("keydown", event => {
      if (!["ArrowLeft", "ArrowRight", "Home", "End"].includes(event.key)) return;
      event.preventDefault();
      const deltas = { ArrowLeft: -16, ArrowRight: 16, Home: -Infinity, End: Infinity };
      move(i, deltas[event.key]);
      save();
    });
  });
  new ResizeObserver(render).observe(desk);
  render();
})();
