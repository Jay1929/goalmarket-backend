console.log("Home frontend javascript file");

(function () {
  const stage = document.querySelector(".football-stage");
  if (!stage) return;

  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  let frameId = null;

  function setStillBall() {
    stage.style.setProperty("--ball-y", "-8px");
    stage.style.setProperty("--ball-rotate", "0deg");
    stage.style.setProperty("--ball-scale-x", "1");
    stage.style.setProperty("--ball-scale-y", "1");
    stage.style.setProperty("--shadow-scale", "1");
    stage.style.setProperty("--shadow-opacity", "0.28");
  }

  function animateBall(startTime) {
    const duration = 1380;
    const lift = 42;

    function tick(now) {
      const elapsed = now - startTime;
      const progress = (elapsed % duration) / duration;
      const arc = Math.sin(progress * Math.PI);
      const landing = Math.pow(1 - arc, 7);

      const y = -8 - arc * lift;
      const rotate = (elapsed / duration) * 112;
      const scaleX = 1 + landing * 0.08;
      const scaleY = 1 - landing * 0.06;
      const shadowScale = 1 - arc * 0.32;
      const shadowOpacity = 0.3 - arc * 0.14;

      stage.style.setProperty("--ball-y", y.toFixed(2) + "px");
      stage.style.setProperty("--ball-rotate", rotate.toFixed(2) + "deg");
      stage.style.setProperty("--ball-scale-x", scaleX.toFixed(3));
      stage.style.setProperty("--ball-scale-y", scaleY.toFixed(3));
      stage.style.setProperty("--shadow-scale", shadowScale.toFixed(3));
      stage.style.setProperty("--shadow-opacity", shadowOpacity.toFixed(3));

      frameId = window.requestAnimationFrame(tick);
    }

    frameId = window.requestAnimationFrame(tick);
  }

  function syncMotionPreference() {
    if (frameId) {
      window.cancelAnimationFrame(frameId);
      frameId = null;
    }

    if (reducedMotion.matches) {
      setStillBall();
      return;
    }

    animateBall(performance.now());
  }

  syncMotionPreference();

  if (typeof reducedMotion.addEventListener === "function") {
    reducedMotion.addEventListener("change", syncMotionPreference);
  } else if (typeof reducedMotion.addListener === "function") {
    reducedMotion.addListener(syncMotionPreference);
  }
})();
