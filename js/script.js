/**
 * VlinC Pomodoro - JavaScript
 * Timer Pomodoro + Tareas + Música
 */

(function () {
  "use strict";

  /* =====================================================
       POMODORO TIMER
       ===================================================== */
  var settings = { focus: 25, short: 5, long: 15, cycles: 4 };
  var mode = "focus";
  var sessionInCycle = 1;
  var totalSeconds = settings.focus * 60;
  var secondsLeft = totalSeconds;
  var running = false;
  var timerId = null;
  var muted = false;

  var MODE_LABELS = {
    focus: "MODO: ENFOQUE",
    short: "MODO: DESCANSO CORTO",
    long: "MODO: DESCANSO LARGO",
  };
  var MODE_COLORS = {
    focus: "var(--primary)",
    short: "var(--tertiary)",
    long: "var(--secondary)",
  };

  var timerCard = document.getElementById("timer-card");
  var modeLabel = document.getElementById("mode-label");
  var cycleLabel = document.getElementById("cycle-label");
  var digitM1 = document.getElementById("digit-m1");
  var digitM2 = document.getElementById("digit-m2");
  var digitS1 = document.getElementById("digit-s1");
  var digitS2 = document.getElementById("digit-s2");
  var runwayPlane = document.getElementById("runway-plane");
  var runwayEndLabel = document.getElementById("runway-end-label");
  var startPauseBtn = document.getElementById("startpause-btn");
  var resetBtn = document.getElementById("reset-btn");
  var muteBtn = document.getElementById("mute-btn");
  var settingsBtn = document.getElementById("settings-btn");

  var settingsOverlay = document.getElementById("settings-overlay");
  var inputFocus = document.getElementById("input-focus");
  var inputShort = document.getElementById("input-short");
  var inputLong = document.getElementById("input-long");
  var inputCycles = document.getElementById("input-cycles");
  var settingsCancel = document.getElementById("settings-cancel");
  var settingsSave = document.getElementById("settings-save");

  function clamp(v, min, max) {
    return Math.min(max, Math.max(min, v));
  }

  function modeDuration(m) {
    return settings[m] * 60;
  }

  function setDigits(s) {
    var m = Math.floor(s / 60);
    var sec = s % 60;
    var mm = String(m).padStart(2, "0");
    var ss = String(sec).padStart(2, "0");
    digitM1.textContent = mm[0];
    digitM2.textContent = mm[1];
    digitS1.textContent = ss[0];
    digitS2.textContent = ss[1];
  }

  function updateRunway() {
    var pct =
      totalSeconds > 0
        ? clamp((totalSeconds - secondsLeft) / totalSeconds, 0, 1)
        : 0;
    var displayPct = 3 + pct * 94;
    runwayPlane.style.left = displayPct + "%";
    runwayPlane.parentElement.style.setProperty("--runway-fill", pct * 100 + "%");
  }

  function updateRunwayEndLabel() {
    var mm = String(Math.floor(totalSeconds / 60)).padStart(2, "0");
    var ss = String(totalSeconds % 60).padStart(2, "0");
    runwayEndLabel.textContent = mm + ":" + ss;
  }

  function updateModeUI() {
    modeLabel.textContent = MODE_LABELS[mode];
    if (mode === "long") {
      cycleLabel.textContent = "¡CICLO COMPLETO!";
    } else {
      cycleLabel.textContent = "CICLO " + sessionInCycle + "/" + settings.cycles;
    }
    timerCard.style.borderTopColor = MODE_COLORS[mode];
    timerCard.dataset.mode = mode;
    startPauseBtn.textContent = running ? "Pausar" : "Iniciar";
  }

  function playChime() {
    if (muted) return;
    try {
      var Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return;
      var ctx = new Ctx();
      var now = ctx.currentTime;
      [0, 0.28, 0.56].forEach(function (offset, i) {
        var osc = ctx.createOscillator();
        var gain = ctx.createGain();
        osc.type = "sine";
        osc.frequency.value = i === 2 ? 880 : 659;
        gain.gain.setValueAtTime(0.0001, now + offset);
        gain.gain.exponentialRampToValueAtTime(0.28, now + offset + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + offset + 0.22);
        osc.connect(gain).connect(ctx.destination);
        osc.start(now + offset);
        osc.stop(now + offset + 0.26);
      });
    } catch (e) {
      /* silencioso */
    }
  }

  function startTimer() {
    if (running) return;
    running = true;
    startPauseBtn.textContent = "Pausar";
    timerId = setInterval(tick, 1000);
  }

  function pauseTimer() {
    running = false;
    startPauseBtn.textContent = "Iniciar";
    clearInterval(timerId);
  }

  function toggleStartPause() {
    running ? pauseTimer() : startTimer();
  }

  function resetTimer() {
    pauseTimer();
    secondsLeft = modeDuration(mode);
    totalSeconds = secondsLeft;
    setDigits(secondsLeft);
    updateRunway();
    updateRunwayEndLabel();
  }

  function advanceMode() {
    if (mode === "focus") {
      if (sessionInCycle >= settings.cycles) {
        mode = "long";
      } else {
        mode = "short";
      }
    } else if (mode === "short") {
      sessionInCycle += 1;
      mode = "focus";
    } else {
      sessionInCycle = 1;
      mode = "focus";
    }
    totalSeconds = modeDuration(mode);
    secondsLeft = totalSeconds;
    updateModeUI();
    setDigits(secondsLeft);
    updateRunway();
    updateRunwayEndLabel();
  }

  function tick() {
    if (secondsLeft > 0) {
      secondsLeft -= 1;
      setDigits(secondsLeft);
      updateRunway();
    }
    if (secondsLeft <= 0) {
      clearInterval(timerId);
      running = false;
      playChime();
      advanceMode();
      startTimer();
    }
  }

  var svgAlarmOn = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14"/></svg>';
  var svgAlarmOff = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><line x1="23" y1="9" x2="17" y2="15"/><line x1="17" y1="9" x2="23" y2="15"/></svg>';

  function toggleMute() {
    muted = !muted;
    muteBtn.innerHTML = muted ? svgAlarmOff : svgAlarmOn;
  }

  startPauseBtn.addEventListener("click", toggleStartPause);
  resetBtn.addEventListener("click", resetTimer);
  muteBtn.addEventListener("click", toggleMute);
  settingsBtn.addEventListener("click", openSettings);

  function openSettings() {
    inputFocus.value = settings.focus;
    inputShort.value = settings.short;
    inputLong.value = settings.long;
    inputCycles.value = settings.cycles;
    settingsOverlay.hidden = false;
  }

  function closeSettings() {
    settingsOverlay.hidden = true;
  }

  function saveSettings() {
    settings.focus = clamp(parseInt(inputFocus.value, 10) || 25, 1, 180);
    settings.short = clamp(parseInt(inputShort.value, 10) || 5, 1, 90);
    settings.long = clamp(parseInt(inputLong.value, 10) || 15, 1, 120);
    settings.cycles = clamp(parseInt(inputCycles.value, 10) || 4, 1, 12);
    if (sessionInCycle > settings.cycles) sessionInCycle = settings.cycles;

    totalSeconds = modeDuration(mode);
    if (!running || secondsLeft > totalSeconds) {
      secondsLeft = totalSeconds;
    }
    setDigits(secondsLeft);
    updateRunway();
    updateRunwayEndLabel();
    updateModeUI();
    closeSettings();
  }

  settingsCancel.addEventListener("click", closeSettings);
  settingsSave.addEventListener("click", saveSettings);
  settingsOverlay.addEventListener("click", function (e) {
    if (e.target === settingsOverlay) closeSettings();
  });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && !settingsOverlay.hidden) closeSettings();
  });

  // init
  updateModeUI();
  setDigits(secondsLeft);
  updateRunway();
  updateRunwayEndLabel();

  /* =====================================================
       TAREAS
       ===================================================== */
  var tasks = [];
  var taskInput = document.getElementById("task-input");
  var taskAddBtn = document.getElementById("task-add-btn");
  var taskList = document.getElementById("task-list");
  var taskEmpty = document.getElementById("task-empty");

  function renderTasks() {
    taskList.innerHTML = "";
    taskEmpty.style.display = tasks.length === 0 ? "block" : "none";
    tasks.forEach(function (t) {
      var li = document.createElement("li");
      li.className = "task-item" + (t.done ? " done" : "");

      var stampBtn = document.createElement("button");
      stampBtn.type = "button";
      stampBtn.className = "task-stamp";
      stampBtn.setAttribute(
        "aria-label",
        t.done ? "Marcar como pendiente" : "Marcar como completada",
      );
      stampBtn.addEventListener("click", function () {
        toggleTask(t.id);
      });

      var span = document.createElement("span");
      span.className = "task-text";
      span.textContent = t.text;

      var delBtn = document.createElement("button");
      delBtn.type = "button";
      delBtn.className = "task-delete";
      delBtn.setAttribute("aria-label", "Eliminar tarea");
      delBtn.textContent = "🗑";
      delBtn.addEventListener("click", function () {
        deleteTask(t.id);
      });

      li.appendChild(stampBtn);
      li.appendChild(span);
      li.appendChild(delBtn);
      taskList.appendChild(li);
    });
  }

  function addTask() {
    var val = taskInput.value.trim();
    if (!val) return;
    tasks.push({
      id: "t" + Date.now() + Math.floor(Math.random() * 1000),
      text: val,
      done: false,
    });
    taskInput.value = "";
    renderTasks();
    taskInput.focus();
  }

  function toggleTask(id) {
    var t = tasks.find(function (x) {
      return x.id === id;
    });
    if (!t) return;
    t.done = !t.done;
    renderTasks();
  }

  function deleteTask(id) {
    tasks = tasks.filter(function (x) {
      return x.id !== id;
    });
    renderTasks();
  }

  taskAddBtn.addEventListener("click", addTask);
  taskInput.addEventListener("keydown", function (e) {
    if (e.key === "Enter") addTask();
  });

  renderTasks();

  /* =====================================================
       MÚSICA - SoundCloud
       ===================================================== */
  var musicLinkInput = document.getElementById("music-link-input");
  var musicAddBtn = document.getElementById("music-add-btn");
  var playerEmptyState = document.getElementById("player-empty-state");
  var scEmbedWrap = document.getElementById("sc-embed-wrap");
  var scWidgetFrame = document.getElementById("sc-widget");
  var transportRow = document.getElementById("transport-row");
  var volumeRow = document.getElementById("volume-row");
  var prevBtn = document.getElementById("prev-btn");
  var playPauseBtn = document.getElementById("playpause-btn");
  var nextBtn = document.getElementById("next-btn");
  var volumePct = document.getElementById("volume-pct");
  var volumeSlider = document.getElementById("volume-slider");
  var nowPlaying = document.getElementById("now-playing");
  var queueInfo = document.getElementById("queue-info");

  var scWidget = null;
  var scWidgetReady = false;
  var scWidgetInited = false;

  var DEFAULT_SC_URL = "https://soundcloud.com/luvemenot/sets/lofi-pomodoro-study-session";

  var svgPlay = '<svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7z"/></svg>';
  var svgPause = '<svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor"><path d="M6 19h4V5H6v14zm8-14v14h4V5h-4z"/></svg>';

  function setPlayIcon() { playPauseBtn.innerHTML = svgPlay; }
  function setPauseIcon() { playPauseBtn.innerHTML = svgPause; }

  /* ---- Detección de URLs ---- */

  function isSoundCloudUrl(url) {
    return /soundcloud\.com\/[^\s]+/.test(url);
  }

  /* ---- Capa visual ---- */

  function showLayer(layer) {
    [playerEmptyState, scEmbedWrap].forEach(function (el) {
      if (el === layer) {
        el.classList.remove("stage-hidden");
      } else {
        el.classList.add("stage-hidden");
      }
    });
  }

  function updateVolumePct(v) {
    volumePct.textContent = v + "%";
  }

  /* ---- SoundCloud ---- */

  var scApiLoaded = false;
  var scApiLoading = false;
  var scApiLoadFailed = false;

  function loadScApi(cb) {
    if (scApiLoaded && window.SC && window.SC.Widget) {
      cb();
      return;
    }
    if (scApiLoading) {
      var wait = setInterval(function () {
        if (scApiLoaded && window.SC && window.SC.Widget) {
          clearInterval(wait);
          cb();
        }
      }, 100);
      return;
    }
    scApiLoading = true;
    var attempts = 0;
    var maxAttempts = 3;

    function tryLoad() {
      attempts++;
      var tag = document.createElement("script");
      tag.src = "https://w.soundcloud.com/player/api.js";
      tag.onload = function () {
        var wait = setInterval(function () {
          if (window.SC && window.SC.Widget) {
            scApiLoaded = true;
            scApiLoading = false;
            clearInterval(wait);
            cb();
          } else if (attempts >= maxAttempts) {
            scApiLoading = false;
            scApiLoadFailed = true;
            cb();
          }
        }, 100);
      };
      tag.onerror = function () {
        if (attempts >= maxAttempts) {
          scApiLoading = false;
          scApiLoadFailed = true;
          cb();
        } else {
          tryLoad();
        }
      };
      document.body.appendChild(tag);
    }

    tryLoad();
  }

function showSoundCloudUI(url, autoPlay) {
    transportRow.hidden = false;
    volumeRow.hidden = false;
    queueInfo.textContent = "";
    setPlayIcon();

    function buildEmbedUrl(u, autoPlay) {
      return (
        "https://w.soundcloud.com/player/" +
        "?url=" + encodeURIComponent(u) +
        "&auto_play=" + (autoPlay ? "true" : "false") +
        "&show_artwork=false" +
        "&show_user=false" +
        "&show_reposts=false"
      );
    }

    function bindAllEvents(widget) {
      widget.bind(SC.Widget.Events.PLAY, function () {
        setPauseIcon();
        widget.getCurrentSound(function (sound) {
          if (sound) {
            var artist = sound.user ? sound.user.username : "";
            var title = sound.title || "";
            nowPlaying.textContent = artist
              ? artist + " - " + title
              : title;
          }
        });
      });
      widget.bind(SC.Widget.Events.PAUSE, function () {
        setPlayIcon();
      });
      widget.bind(SC.Widget.Events.FINISH, function () {
        setPlayIcon();
      });
      widget.bind(SC.Widget.Events.ERROR, function () {
        nowPlaying.textContent = "Error al reproducir";
        setPlayIcon();
      });
    }

    function createNewIframe(src) {
      var wrap = document.getElementById("sc-embed-wrap");
      wrap.innerHTML = "";
      var frame = document.createElement("iframe");
      frame.title = "Reproductor de SoundCloud";
      frame.scrolling = "no";
      frame.frameBorder = "no";
      frame.allow = "autoplay";
      frame.style.cssText = "width:100%;height:100%;border:none;";
      wrap.appendChild(frame);
      scWidgetFrame = frame;
      wrap.classList.remove("stage-hidden");
      return frame;
    }

    function initWidget(frame, shouldAutoPlay) {
      nowPlaying.textContent = "Inicializando widget...";
      try {
        var w = SC.Widget(frame);
        w.bind(SC.Widget.Events.READY, function () {
          scWidget = w;
          scWidgetReady = true;
          scWidgetInited = true;
          w.setVolume(Number(volumeSlider.value));
          updateVolumePct(Number(volumeSlider.value));
          bindAllEvents(w);
          if (shouldAutoPlay) {
            w.play();
          }
        });
      } catch (e) {
        nowPlaying.textContent = "Error: " + e.message;
      }
    }

    function switchViaPostMessage(newUrl, shouldAutoPlay) {
      nowPlaying.textContent = "Cambiando playlist...";
      try {
        scWidgetFrame.contentWindow.postMessage(
          {
            event: "command",
            method: "load",
            url: newUrl,
            autoPlay: shouldAutoPlay,
          },
          "https://w.soundcloud.com"
        );
      } catch (e) {
        nowPlaying.textContent = "Error al cambiar la URL";
      }
    }

    function setupIframe(src) {
      nowPlaying.textContent = "Cargando reproductor...";
      var frame;
      if (scWidgetFrame && scWidgetFrame.parentNode) {
        frame = scWidgetFrame;
        frame.src = src;
      } else {
        frame = createNewIframe(src);
      }
      frame.onload = function () {
        if (scApiLoaded && window.SC && window.SC.Widget) {
          initWidget(frame, autoPlay);
        } else {
          nowPlaying.textContent = url
            ? "Reproductor listo (controles del reproductor)"
            : "Nada sonando todavía";
        }
      };
    }

    loadScApi(function () {
      nowPlaying.textContent = "Cargando reproductor...";

      if (scWidget && scWidgetInited && scWidgetFrame && scWidgetFrame.parentNode) {
        switchViaPostMessage(url, autoPlay);
        return;
      }

      if (scApiLoadFailed || !(window.SC && window.SC.Widget)) {
        setupIframe(buildEmbedUrl(url, autoPlay));
        return;
      }

      var src = buildEmbedUrl(url, autoPlay);
      createNewIframe(src);
      scWidgetFrame.onload = function () {
        initWidget(scWidgetFrame, autoPlay);
      };
    });
  }

  function scPostMessage(method, data) {
    if (!scWidgetFrame || !scWidgetFrame.contentWindow) return;
    var msg = { event: "command", method: method };
    for (var key in data) {
      if (data.hasOwnProperty(key)) {
        msg[key] = data[key];
      }
    }
    try {
      scWidgetFrame.contentWindow.postMessage(msg, "https://w.soundcloud.com");
    } catch (e) {
      /* ignore */
    }
  }

  playPauseBtn.addEventListener("click", function () {
    if (scWidget && scWidgetReady) {
      scWidget.isPaused(function (paused) {
        if (paused) { scWidget.play(); } else { scWidget.pause(); }
      });
      return;
    }
    if (scWidgetReady) return;
    scPostMessage("toggle", {});
  });

  prevBtn.addEventListener("click", function () {
    if (scWidget && scWidgetReady) { scWidget.prev(); return; }
    if (scWidgetReady) return;
    scPostMessage("prev", {});
  });

  nextBtn.addEventListener("click", function () {
    if (scWidget && scWidgetReady) { scWidget.next(); return; }
    if (scWidgetReady) return;
    scPostMessage("next", {});
  });

  volumeSlider.addEventListener("input", function () {
    var v = Number(volumeSlider.value);
    updateVolumePct(v);
    if (scWidget && scWidgetReady) {
      scWidget.setVolume(v);
      return;
    }
    scPostMessage("setVolume", { volume: v });
  });

  /* ---- Manejador de enlaces ---- */

  function handleAddLink() {
    var url = musicLinkInput.value.trim();
    if (!url) return;

    if (isSoundCloudUrl(url)) {
      musicLinkInput.value = "";
      showSoundCloudUI(url, true);
      return;
    }

    window.alert(
      "No reconozco ese enlace. Pega un link válido de SoundCloud.",
    );
  }

  musicAddBtn.addEventListener("click", handleAddLink);
  musicLinkInput.addEventListener("keydown", function (e) {
    if (e.key === "Enter") handleAddLink();
  });

  updateVolumePct(Number(volumeSlider.value));

  showSoundCloudUI(DEFAULT_SC_URL, true);

  /* ---- Racha diaria ---- */

  var streakCount = document.getElementById("streak-count");

  function updateStreak() {
    var today = new Date().toISOString().slice(0, 10);
    var stored = localStorage.getItem("pomodoro_streak");
    var visits = stored ? JSON.parse(stored) : [];

    if (visits.length > 0 && visits[visits.length - 1] === today) {
      streakCount.textContent = visits.length;
      return;
    }

    var yesterday = new Date(Date.now() - 86400000).toISOString().slice(0, 10);
    if (visits.length > 0 && visits[visits.length - 1] === yesterday) {
      visits.push(today);
    } else {
      visits = [today];
    }

    localStorage.setItem("pomodoro_streak", JSON.stringify(visits));
    streakCount.textContent = visits.length;
  }

  updateStreak();
})();
