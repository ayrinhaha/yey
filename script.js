/*
  CHRISTMAS GREETING WEBSITE
  --------------------------
  Personalize the asset paths in index.html:
    assets/penguin-santa.gif
    assets/penguin-sad.gif
    assets/couple-photo.jpg
    assets/christmas-song.mp3
  Replace the sample letter text in the #christmasLetter section in index.html.
*/

(() => {
  "use strict";

  const $ = (selector, parent = document) => parent.querySelector(selector);
  const $$ = (selector, parent = document) => [...parent.querySelectorAll(selector)];

  const introScreen = $("#introScreen");
  const mainScreen = $("#mainScreen");
  const yesButton = $("#yesButton");
  const noButton = $("#noButton");
  const noReaction = $("#noReaction");
  const noMessage = $("#noMessage");
  const giftModal = $("#giftModal");
  const modalPanel = $(".gift-modal");
  const closeModalButton = $("#closeModal");
  const songGift = $("#songGift");
  const letterGift = $("#letterGift");
  const songContent = $("#songContent");
  const letterContent = $("#letterContent");
  const letterPrelude = $("#letterPrelude");
  const christmasLetter = $("#christmasLetter");
  const snowfall = $("#snowfall");
  const sparkleLayer = $("#sparkleLayer");
  const audio = $("#christmasAudio");
  const playPauseButton = $("#playPauseButton");
  const audioProgress = $("#audioProgress");
  const currentTimeLabel = $("#currentTime");
  const durationLabel = $("#duration");
  const audioStatus = $("#audioStatus");
  const record = $("#record");
  const toast = $("#toast");

  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const isSmallScreen = () => window.matchMedia("(max-width: 600px)").matches;
  const normalSnowCount = () => (isSmallScreen() ? 24 : 43);
  const stormSnowCount = () => (isSmallScreen() ? 48 : 82);
  let snowMode = "normal";
  let noClickCount = 0;
  let letterTimers = [];
  let toastTimer = null;
  let lastFocusedElement = null;

  // --- Image placeholders: simple CSS fallbacks appear until the real files are added. ---
  function activateImageFallback(imageId, fallbackId) {
    const image = $(imageId);
    const fallback = $(fallbackId);
    if (!image || !fallback) return;

    const showFallback = () => {
      image.hidden = true;
      fallback.style.display = "grid";
    };

    image.addEventListener("error", showFallback);
    if (image.complete && image.naturalWidth === 0) showFallback();
  }

  activateImageFallback("#happyPenguin", "#happyPenguinFallback");
  activateImageFallback("#sadPenguin", "#sadPenguinFallback");
  activateImageFallback("#couplePhoto", "#couplePhotoFallback");

  // --- Continuous snowfall. Rebuild only when changing intensity or viewport size. ---
  function createSnowflakes(count) {
    if (!snowfall || prefersReducedMotion) return;
    const fragment = document.createDocumentFragment();

    for (let i = 0; i < count; i += 1) {
      const flake = document.createElement("span");
      flake.className = "snowflake";
      flake.style.setProperty("--left", `${Math.random() * 100}%`);
      flake.style.setProperty("--size", `${(Math.random() * 4 + (isSmallScreen() ? 1.5 : 2)).toFixed(1)}px`);
      flake.style.setProperty("--opacity", (Math.random() * 0.62 + 0.24).toFixed(2));
      flake.style.setProperty("--duration", `${(Math.random() * 8 + 8).toFixed(1)}s`);
      flake.style.setProperty("--delay", `${(Math.random() * -18).toFixed(1)}s`);
      flake.style.setProperty("--drift", `${(Math.random() * 100 - 50).toFixed(0)}px`);
      fragment.appendChild(flake);
    }
    snowfall.replaceChildren(fragment);
  }

  function setSnowIntensity(mode) {
    snowMode = mode;
    document.body.classList.toggle("snowstorm", mode === "storm");
    createSnowflakes(mode === "storm" ? stormSnowCount() : normalSnowCount());
  }

  function createSparkles(count = 16) {
    if (!sparkleLayer || prefersReducedMotion) return;
    const fragment = document.createDocumentFragment();
    for (let i = 0; i < count; i += 1) {
      const sparkle = document.createElement("span");
      sparkle.className = "sparkle";
      sparkle.textContent = Math.random() > 0.5 ? "✦" : "✧";
      sparkle.style.setProperty("--left", `${Math.random() * 100}%`);
      sparkle.style.setProperty("--top", `${Math.random() * 100}%`);
      sparkle.style.setProperty("--size", `${(Math.random() * 9 + 7).toFixed(0)}px`);
      sparkle.style.setProperty("--duration", `${(Math.random() * 2.5 + 2).toFixed(1)}s`);
      sparkle.style.setProperty("--delay", `${(Math.random() * -5).toFixed(1)}s`);
      fragment.appendChild(sparkle);
    }
    sparkleLayer.replaceChildren(fragment);
  }

  setSnowIntensity("normal");
  createSparkles(17);

  let resizeTimer = null;
  window.addEventListener("resize", () => {
    window.clearTimeout(resizeTimer);
    resizeTimer = window.setTimeout(() => {
      createSnowflakes(snowMode === "storm" ? stormSnowCount() : normalSnowCount());
    }, 180);
  });

  // --- Frame 1: playful NO interaction, with YES always available. ---
  const noMessages = [
    "Not curious yet?",
    "I'll take that as a maybe.",
    "The gift can wait.",
    "The penguin will keep watch until you're ready."
  ];
  const noLabels = ["NOT YET?", "STILL NO?", "ONE MORE TIME?", "LAST CHANCE"];

  noButton.addEventListener("click", () => {
    noClickCount += 1;
    noReaction.hidden = false;
    noMessage.textContent = noMessages[Math.min(noClickCount - 1, noMessages.length - 1)];
    noButton.innerHTML = `${noLabels[Math.min(noClickCount - 1, noLabels.length - 1)]} <span aria-hidden="true"></span>`;
    noButton.animate(
      [{ transform: "translateX(0) rotate(0)" }, { transform: "translateX(-5px) rotate(-2deg)" }, { transform: "translateX(5px) rotate(2deg)" }, { transform: "translateX(0) rotate(0)" }],
      { duration: 300, easing: "ease-out" }
    );
  });

  yesButton.addEventListener("click", () => {
    yesButton.disabled = true;
    createSparkles(28);
    if (!prefersReducedMotion) {
      introScreen.animate(
        [{ opacity: 1, transform: "scale(1)" }, { opacity: 0, transform: "scale(.96) translateY(-12px)" }],
        { duration: 420, easing: "ease-in", fill: "forwards" }
      );
    }
    window.setTimeout(() => {
      introScreen.hidden = true;
      mainScreen.hidden = false;
      mainScreen.classList.add("is-active");
      window.scrollTo({ top: 0, behavior: prefersReducedMotion ? "auto" : "smooth" });
      yesButton.disabled = false;
    }, prefersReducedMotion ? 0 : 390);
  });

  // --- Modal helpers ---
  function clearLetterTimers() {
    letterTimers.forEach((timer) => window.clearTimeout(timer));
    letterTimers = [];
  }

  function openModal(content) {
    lastFocusedElement = document.activeElement;
    giftModal.hidden = false;
    document.body.classList.add("modal-open");
    songContent.hidden = content !== "song";
    letterContent.hidden = content !== "letter";
    modalPanel.setAttribute("aria-labelledby", content === "song" ? "modalTitle" : "letterPreludeTitle");
    modalPanel.scrollTop = 0;

    if (content === "song") {
      stopAudio();
      window.setTimeout(() => playPauseButton.focus(), 40);
    } else {
      clearLetterTimers();
      letterPrelude.hidden = false;
      christmasLetter.hidden = true;
      setSnowIntensity("normal");
      // Give the present-opening animation a moment, then intensify the snow before the letter appears.
      letterTimers.push(window.setTimeout(() => {
        setSnowIntensity("storm");
        createSparkles(32);
      }, 850));
      letterTimers.push(window.setTimeout(() => {
        letterPrelude.hidden = true;
        christmasLetter.hidden = false;
        modalPanel.setAttribute("aria-labelledby", "letterTitle");
        modalPanel.scrollTo({ top: 0, behavior: prefersReducedMotion ? "auto" : "smooth" });
        closeModalButton.focus();
      }, prefersReducedMotion ? 50 : 2600));
      window.setTimeout(() => closeModalButton.focus(), 40);
    }
  }

  function closeModal() {
    if (giftModal.hidden) return;
    clearLetterTimers();
    stopAudio();
    giftModal.hidden = true;
    document.body.classList.remove("modal-open");
    setSnowIntensity("normal");
    if (lastFocusedElement && typeof lastFocusedElement.focus === "function") lastFocusedElement.focus();
  }

  songGift.addEventListener("click", () => openModal("song"));
  letterGift.addEventListener("click", () => openModal("letter"));
  closeModalButton.addEventListener("click", closeModal);
  giftModal.addEventListener("click", (event) => {
    if (event.target === giftModal) closeModal();
  });
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && !giftModal.hidden) closeModal();
  });

  // --- Song gift: custom controls wired to the real HTML audio element. ---
  function formatTime(seconds) {
    if (!Number.isFinite(seconds) || seconds < 0) return "0:00";
    const minutes = Math.floor(seconds / 60);
    const remainder = Math.floor(seconds % 60).toString().padStart(2, "0");
    return `${minutes}:${remainder}`;
  }

  function updateAudioProgress() {
    if (!audio) return;
    const duration = audio.duration;
    const current = audio.currentTime || 0;
    audioProgress.value = Number.isFinite(duration) && duration > 0 ? String((current / duration) * 100) : "0";
    currentTimeLabel.textContent = formatTime(current);
    durationLabel.textContent = formatTime(duration);
  }

  async function toggleAudio() {
    if (!audio) return;
    if (audio.paused) {
      try {
        await audio.play();
      } catch (error) {
        audioStatus.textContent = "Add the song file at assets/christmas-song.mp3, then press play again.";
        showToast("The song file is not in the assets folder yet.");
      }
    } else {
      audio.pause();
    }
  }

  function stopAudio() {
    if (!audio) return;
    audio.pause();
    try { audio.currentTime = 0; } catch (_) { /* Metadata may not have loaded yet. */ }
    playPauseButton.textContent = "▶";
    playPauseButton.setAttribute("aria-label", "Play song");
    record.classList.remove("is-playing");
    updateAudioProgress();
  }

  playPauseButton.addEventListener("click", toggleAudio);
  audio.addEventListener("play", () => {
    playPauseButton.textContent = "Ⅱ";
    playPauseButton.setAttribute("aria-label", "Pause song");
    audioStatus.textContent = "Playing The Best Thing I Ever Did by TWICE.";
    record.classList.add("is-playing");
  });
  audio.addEventListener("pause", () => {
    playPauseButton.textContent = "▶";
    playPauseButton.setAttribute("aria-label", "Play song");
    record.classList.remove("is-playing");
    if (audio.currentTime > 0 && !audio.ended) audioStatus.textContent = "Paused.";
  });
  audio.addEventListener("timeupdate", updateAudioProgress);
  audio.addEventListener("loadedmetadata", updateAudioProgress);
  audio.addEventListener("durationchange", updateAudioProgress);
  audio.addEventListener("ended", () => {
    record.classList.remove("is-playing");
    playPauseButton.textContent = "▶";
    playPauseButton.setAttribute("aria-label", "Play song");
    audioStatus.textContent = "The song has ended. You can play it again anytime.";
  });
  audio.addEventListener("error", () => {
    audioStatus.textContent = "Add the song file at assets/christmas-song.mp3 to play it here.";
  });
  audioProgress.addEventListener("input", () => {
    if (Number.isFinite(audio.duration) && audio.duration > 0) {
      audio.currentTime = (Number(audioProgress.value) / 100) * audio.duration;
      updateAudioProgress();
    }
  });

  function showToast(message) {
    toast.textContent = message;
    toast.classList.add("is-visible");
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => toast.classList.remove("is-visible"), 3000);
  }
})();
