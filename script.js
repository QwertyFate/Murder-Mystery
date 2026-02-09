const gameState = {
  currentScene: "beach",
  inventory: [],
  flags: {
    bodyExamined: false,
    starsExamined: false,
    starCodeKnown: false,
    drawerOpened: false,
    boardSolved: false,
  },
  soundOn: true,
};

function addToInventory(label) {
  if (!gameState.inventory.includes(label)) {
    gameState.inventory.push(label);
    renderInventory();
    playSfx("sfx-clue");
    nudgeInventoryPanel();
    vibrate(25);
  }
}

function renderInventory() {
  const ul = document.getElementById("inventory-list");
  ul.innerHTML = "";
  gameState.inventory.forEach((item) => {
    const li = document.createElement("li");
    li.textContent = item;
    ul.appendChild(li);
  });
}

function setScene(name) {
  gameState.currentScene = name;
  document.querySelectorAll(".scene").forEach((s) => {
    s.classList.toggle("active", s.id === `scene-${name}`);
  });
}

function showModal(text) {
  const modal = document.getElementById("modal");
  const modalText = document.getElementById("modal-text");
  modalText.textContent = text;
  modal.classList.remove("hidden");
}

function hideModal() {
  const modal = document.getElementById("modal");
  modal.classList.add("hidden");
}

function playSfx(id) {
  if (!gameState.soundOn) return;
  const audio = document.getElementById(id);
  if (audio && audio.src) {
    audio.currentTime = 0;
    audio.play().catch(() => {});
  }
}

function playSong() {
  if (!gameState.soundOn) return;
  const song = document.getElementById("song-yellow");
  if (song && song.src) {
    song.currentTime = 0;
    song.play().catch(() => {});
  }
}

function stopSong() {
  const song = document.getElementById("song-yellow");
  if (song) {
    song.pause();
    song.currentTime = 0;
  }
}

function appendLog(elementId, text) {
  const el = document.getElementById(elementId);
  if (!el) return;
  const p = document.createElement("p");
  p.textContent = text;
  el.appendChild(p);
}

function nudgeInventoryPanel() {
  const panel = document.querySelector(".inventory-panel");
  if (!panel) return;
  panel.classList.remove("shake");
  // Force reflow so animation can restart
  // eslint-disable-next-line no-unused-expressions
  panel.offsetHeight;
  panel.classList.add("shake");
}

function resetLogs() {
  ["beach-log", "drawer-log", "board-log"].forEach((id) => {
    const el = document.getElementById(id);
    if (el) el.innerHTML = "";
  });
}

function vibrate(ms) {
  if (navigator.vibrate) {
    navigator.vibrate(ms);
  }
}

function initBeachScene() {
  const body = document.getElementById("click-body");
  const stars = document.getElementById("click-stars");
  const toMansion = document.getElementById("to-mansion");

  body.addEventListener("click", () => {
    if (!gameState.flags.bodyExamined) {
      gameState.flags.bodyExamined = true;
      appendLog(
        "beach-log",
        "You kneel by the outline. The 'victim' is a heart, cracked but still glowing. Maybe it was stabbed by love itself."
      );
      addToInventory("Broken heart at the shore");
      appendLog(
        "beach-log",
        "Note: The wound lines match lyrics you know by heart."
      );
      checkBeachProgress();
    } else {
      appendLog(
        "beach-log",
        "You already studied the broken heart. It still looks painfully like yours."
      );
    }
  });

  stars.addEventListener("click", () => {
    if (!gameState.flags.starsExamined) {
      gameState.flags.starsExamined = true;
      appendLog(
        "beach-log",
        "You tilt your head back. The stars rearrange into a soft code: 4 • 2 • 7 • 1."
      );
      appendLog(
        "beach-log",
        "A whisper brushes your ear: “I’d shine for you in every universe.”"
      );
      addToInventory("Star code from the sky");
      gameState.flags.starCodeKnown = true;
      checkBeachProgress();
      showModal(
        "The stars gift you a code: 4271. You feel like you’ve seen those numbers hidden in a song before."
      );
      vibrate(35);
    } else {
      appendLog(
        "beach-log",
        "You already memorized the star code. 4-2-7-1 glows quietly in your chest."
      );
    }
  });

  toMansion.addEventListener("click", () => {
    setScene("mansion");
  });
}

function checkBeachProgress() {
  const toMansion = document.getElementById("to-mansion");
  if (gameState.flags.bodyExamined && gameState.flags.starsExamined) {
    toMansion.disabled = false;
    appendLog(
      "beach-log",
      "You’ve gathered enough from the scene. Time to head to the mansion study."
    );
  }
}

function initMansionScene() {
  const openDrawerBtn = document.getElementById("open-drawer");
  const toBoard = document.getElementById("to-board");

  openDrawerBtn.addEventListener("click", () => {
    if (!gameState.flags.starCodeKnown) {
      appendLog(
        "drawer-log",
        "The drawer rattles. A tiny brass plate reads: “Only starlight can open me.” Maybe you missed something outside."
      );
      return;
    }

    const attempt = window.prompt(
      "A small keypad glows softly. Enter the star code you remember:"
    );
    if (attempt === null) return;

    if (attempt.trim() === "4271") {
      if (!gameState.flags.drawerOpened) {
        gameState.flags.drawerOpened = true;
        appendLog(
          "drawer-log",
          "The drawer slides open with a soft sigh. Inside is a letter written in the margins of a thousand nights."
        );
        appendLog(
          "drawer-log",
          "“Somewhere between late-night calls, inside jokes, and that one song stuck on repeat… I realized you’d already stolen my heart.”"
        );
        addToInventory("Letter from the beach mansion");
        toBoard.disabled = false;
        playSfx("sfx-correct");
        vibrate(40);
      } else {
        appendLog(
          "drawer-log",
          "The drawer stays open. The confession inside is already yours."
        );
      }
    } else {
      appendLog(
        "drawer-log",
        "The keypad flashes red. Wrong code. The stars didn’t say that."
      );
    }
  });

  toBoard.addEventListener("click", () => {
    setScene("board");
  });
}

function initBoardScene() {
  const evidencePool = document.getElementById("evidence-pool");
  const drops = document.querySelectorAll(".suspect-drop");
  const accuseSection = document.getElementById("accuse-section");
  const accuseButtons = document.querySelectorAll(".accuse-btn");

  evidencePool.addEventListener("dragstart", (e) => {
    const target = e.target.closest(".evidence-card");
    if (!target) return;
    e.dataTransfer.setData("text/plain", target.dataset.id);
    e.dataTransfer.effectAllowed = "move";
  });

  drops.forEach((drop) => {
    drop.addEventListener("dragover", (e) => {
      e.preventDefault();
      drop.classList.add("drag-over");
    });
    drop.addEventListener("dragleave", () => {
      drop.classList.remove("drag-over");
    });
    drop.addEventListener("drop", (e) => {
      e.preventDefault();
      drop.classList.remove("drag-over");
      const id = e.dataTransfer.getData("text/plain");
      if (!id) return;
      const card = evidencePool.querySelector(`[data-id="${id}"]`);
      if (!card) return;

      const existing = drop.querySelector(".slot-evidence");
      if (existing) {
        evidencePool.appendChild(existing);
        existing.classList.remove("slot-evidence");
        existing.draggable = true;
      }

      card.classList.add("slot-evidence");
      card.draggable = true;
      drop.appendChild(card);

      checkBoardSolved();
    });

    drop.addEventListener("click", () => {
      const existing = drop.querySelector(".slot-evidence");
      if (existing) {
        evidencePool.appendChild(existing);
        existing.classList.remove("slot-evidence");
        existing.draggable = true;
        checkBoardSolved();
      }
    });
  });

  accuseButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const who = btn.dataset.accuse;
      handleAccusation(who);
    });
  });

  // Click-based "drag" fallback for touch
  evidencePool.addEventListener("click", (e) => {
    const card = e.target.closest(".evidence-card");
    if (!card) return;
    evidencePool.dataset.selectedId = card.dataset.id;
    appendLog(
      "board-log",
      `You hold the clue "${card.textContent.trim()}". Tap a suspect to pin it.`
    );
  });

  drops.forEach((drop) => {
    drop.addEventListener("click", () => {
      const selectedId = evidencePool.dataset.selectedId;
      if (!selectedId) return;
      const card = evidencePool.querySelector(`[data-id="${selectedId}"]`);
      if (!card) return;

      const existing = drop.querySelector(".slot-evidence");
      if (existing) {
        evidencePool.appendChild(existing);
        existing.classList.remove("slot-evidence");
      }

      card.classList.add("slot-evidence");
      drop.appendChild(card);
      evidencePool.dataset.selectedId = "";
      checkBoardSolved();
    });
  });

  function handleAccusation(who) {
    if (!gameState.flags.boardSolved && who !== "you") {
      appendLog(
        "board-log",
        "The board isn’t convinced yet. Try placing the clues where they truly belong."
      );
      return;
    }

    if (who === "you") {
      appendLog(
        "board-log",
        "You look at the board one last time and realize: every arrow points straight back to you."
      );
      setScene("ending");
      playSong();
      vibrate(70);
    } else {
      appendLog(
        "board-log",
        `You point at the ${who}, but the clues feel off. Your heart knows the answer is closer than that.`
      );
    }
  }

  function checkBoardSolved() {
    const mapping = {
      shine: "stars",
      swam: "ocean",
      bones: "bones",
    };
    let allPlaced = true;
    let allCorrect = true;

    Object.entries(mapping).forEach(([id, suspect]) => {
      const card = document.querySelector(`.slot-evidence[data-id="${id}"]`);
      if (!card) {
        allPlaced = false;
        return;
      }
      const parentDrop = card.closest(".suspect-drop");
      if (!parentDrop || parentDrop.dataset.suspect !== suspect) {
        allCorrect = false;
      }
    });

    if (allPlaced && allCorrect) {
      if (!gameState.flags.boardSolved) {
        gameState.flags.boardSolved = true;
        appendLog(
          "board-log",
          "Each clue settles into place. Stars shine, oceans swell, bones hum with melody… but every red string leads back to one person."
        );
        addToInventory("Board of suspects completed");
        const accuseSection = document.getElementById("accuse-section");
        accuseSection.classList.remove("hidden");
        playSfx("sfx-correct");
        vibrate(50);
      }
    }
  }
}

function initEndingScene() {
  const replay = document.getElementById("replay-button");
  replay.addEventListener("click", () => {
    stopSong();
    gameState.currentScene = "beach";
    gameState.inventory = [];
    gameState.flags = {
      bodyExamined: false,
      starsExamined: false,
      starCodeKnown: false,
      drawerOpened: false,
      boardSolved: false,
    };
    renderInventory();
    resetLogs();
    const accuseSection = document.getElementById("accuse-section");
    accuseSection.classList.add("hidden");
    document
      .querySelectorAll(".slot-evidence")
      .forEach((el) => el.classList.remove("slot-evidence"));
    const pool = document.getElementById("evidence-pool");
    ["shine", "swam", "bones"].forEach((id) => {
      const card = document.querySelector(`.evidence-card[data-id="${id}"]`);
      if (card && card.parentElement !== pool) {
        pool.appendChild(card);
      }
    });
    document.getElementById("to-mansion").disabled = true;
    document.getElementById("to-board").disabled = true;
    setScene("beach");
  });
}

function initAudioToggle() {
  const btn = document.getElementById("audio-toggle");
  const statusSpan = document.getElementById("audio-toggle-status");
  if (!btn || !statusSpan) return;

  btn.addEventListener("click", () => {
    gameState.soundOn = !gameState.soundOn;
    statusSpan.textContent = gameState.soundOn ? "On" : "Off";
    if (!gameState.soundOn) {
      stopSong();
      ["sfx-clue", "sfx-correct", "song-yellow"].forEach((id) => {
        const a = document.getElementById(id);
        if (a) a.pause();
      });
    }
  });
}

function attachRipples() {
  const interactiveSelectors = [
    "#click-body",
    "#click-stars",
    "#open-drawer",
    "#to-mansion",
    "#to-board",
    ".accuse-btn",
    "#replay-button",
  ];
  const elements = document.querySelectorAll(interactiveSelectors.join(","));
  elements.forEach((el) => {
    el.addEventListener("click", (e) => {
      createRipple(e, el);
    });
  });
}

function createRipple(event, element) {
  const rect = element.getBoundingClientRect();
  const ripple = document.createElement("span");
  ripple.className = "ripple";
  const size = Math.max(rect.width, rect.height);
  const x = event.clientX - rect.left - size / 2;
  const y = event.clientY - rect.top - size / 2;
  ripple.style.width = ripple.style.height = `${size}px`;
  ripple.style.left = `${x}px`;
  ripple.style.top = `${y}px`;
  element.appendChild(ripple);
  ripple.addEventListener("animationend", () => {
    ripple.remove();
  });
}

function initModal() {
  const closeBtn = document.getElementById("modal-close");
  const modal = document.getElementById("modal");
  closeBtn.addEventListener("click", hideModal);
  modal.addEventListener("click", (e) => {
    if (e.target === modal || e.target.classList.contains("modal-backdrop")) {
      hideModal();
    }
  });
}

window.addEventListener("DOMContentLoaded", () => {
  renderInventory();
  initBeachScene();
  initMansionScene();
  initBoardScene();
  initEndingScene();
  initAudioToggle();
  attachRipples();
  initModal();
});

