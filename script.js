let gameStarted = false;
let gameEnded = false;
let timeRemaining = 90;
let timerInterval = null;
let lives = 2;
let sequence = [];
let playerIndex = 0;
let canPlayerInput = false;
let computerLoadingTimer = null;
let gameOverRevealTimer = null;
const ericRounds = [2, 4, 5];
let ericIsNearby = false;
let playerIsHiding = false;
let ericSequencePending = false;
let ericApproachTimer = null;
let ericSearchTimer = null;
let ericLeavingTimer = null;
const simonSpots = document.querySelectorAll(".simon-spot");
const ericFootsteps = document.getElementById("eric-footsteps");
const ericMusic = document.getElementById("eric-music");
const ericLeaving = document.getElementById("eric-leaving");
const buttonClickSound = document.getElementById("button-click-sound");
if (ericFootsteps) ericFootsteps.volume = 0.7;
if (ericMusic) ericMusic.volume = 0.35;
if (ericLeaving) ericLeaving.volume = 0.7;

function playButtonClick() {
  if (!buttonClickSound) return;

  buttonClickSound.currentTime = 0;

  buttonClickSound.play().catch((error) => {
    console.log("Button click audio error:", error);
  });
}

function playWrongAnswer() {
  if (!wrongAnswerSound) return;

  wrongAnswerSound.currentTime = 0;

  wrongAnswerSound.play().catch((error) => {
    console.log("Wrong answer audio error:", error);
  });
}

function syncOpenComputerButton() {
  const button = document.getElementById("open-computer-button");

  if (!button) return;

  const hideModalOpen =
    document.getElementById("myModal").style.display === "flex";

  const computerModalOpen =
    document.getElementById("myModal2").style.display === "flex";

  const shouldBeVisible =
    gameStarted &&
    !gameEnded &&
    !playerIsHiding &&
    !hideModalOpen &&
    !computerModalOpen;

  button.classList.toggle("is-hidden", !shouldBeVisible);
}

function showComputerHint() {
  const button = document.getElementById("open-computer-button");
  const hint = document.getElementById("open-computer-hint");

  if (!gameStarted || gameEnded || playerIsHiding) return;

  if (button) {
    button.classList.add("highlight-open");
  }

  if (hint) {
    hint.style.display = "block";
  }

  syncOpenComputerButton();
}

function hideComputerHint() {
  const button = document.getElementById("open-computer-button");
  const hint = document.getElementById("open-computer-hint");

  if (button) {
    button.classList.remove("highlight-open");
  }

  if (hint) {
    hint.style.display = "none";
  }
}

function startEricAudio() {
  if (!ericFootsteps || !ericMusic) return;

  ericFootsteps.currentTime = 0;

  ericFootsteps.play().catch((error) => {
    console.log("Approaching footsteps error:", error);
  });

  ericMusic.currentTime = 0;

  ericMusic.play().catch((error) => {
    console.log("Eric music error:", error);
  });
}

function stopEricAudio() {
  [ericFootsteps, ericMusic, ericLeaving].forEach((audio) => {
    if (!audio) return;

    audio.pause();
    audio.currentTime = 0;
  });
}

function clearEricTimers() {
  clearTimeout(ericApproachTimer);
  clearTimeout(ericSearchTimer);
  clearTimeout(ericLeavingTimer);

  ericApproachTimer = null;
  ericSearchTimer = null;
  ericLeavingTimer = null;
}

function showEricPeeking(show) {
  const ericImage = document.getElementById("eric-peeking");

  if (ericImage) {
    ericImage.style.display = show ? "block" : "none";
  }
}

function setEricDanger(active) {
  const overlay = document.getElementById("eric-danger-overlay");

  if (overlay) {
    overlay.classList.toggle("active", active);
  }
}

function hideComputerLoading() {
  clearTimeout(computerLoadingTimer);
  computerLoadingTimer = null;

  const loadingScreen = document.getElementById("computer-loading");

  if (loadingScreen) {
    loadingScreen.style.display = "none";
  }
}

let currentStoryScene = 0;

function nextStoryScene() {
  const scenes = document.querySelectorAll(".story-scene");

  scenes[currentStoryScene].classList.remove("active");
  currentStoryScene++;

  if (currentStoryScene >= scenes.length) {
    document.getElementById("storyModal").style.display = "none";
    document.getElementById("instructionsModal").style.display = "flex";
    return;
  }

  scenes[currentStoryScene].classList.add("active");
}

function startGame() {
  if (gameEnded || gameStarted) return;

  gameStarted = true;

  document.getElementById("instructionsModal").style.display = "none";

  showComputerHint();
  syncOpenComputerButton();

  startTimer();
}

function updateTimerDisplay() {
  const minutes = Math.floor(timeRemaining / 60);
  const seconds = timeRemaining % 60;

  document.getElementById("timer-display").textContent =
    minutes + ":" + String(seconds).padStart(2, "0");
}

function startTimer() {
  if (timerInterval !== null || gameEnded) return;

  updateTimerDisplay();

  timerInterval = setInterval(() => {
    if (gameEnded) return;

    if (timeRemaining > 0) {
      timeRemaining--;
    }

    updateTimerDisplay();

    if (timeRemaining <= 0) {
      clearInterval(timerInterval);
      timerInterval = null;

      showGameOver("TIME RAN OUT!");
    }
  }, 1000);
}
function clearGameEffects() {
  clearInterval(timerInterval);
  timerInterval = null;
  clearEricTimers();
  hideComputerLoading();
  stopEricAudio();

  ericIsNearby = playerIsHiding = ericSequencePending = canPlayerInput = false;

  showEricPeeking(false);
  setEricDanger(false);
  hideComputerHint();

  ["myModal", "myModal2", "eric-warning"].forEach(id => {
    document.getElementById(id).style.display = "none";
  });
}
function endGame() {
  gameEnded = true;
  gameStarted = false;
  clearGameEffects();
}

function showEnding(isVictory, reason = "") {
  if (gameEnded) return;
  endGame();

  const gameOver = document.getElementById("gameOverModal");
  const victory = document.getElementById("victoryModal");

  gameOver.style.display = isVictory ? "none" : "flex";
  victory.style.display = isVictory ? "flex" : "none";

  if (isVictory) return;

  const details = document.getElementById("game-over-details");
  const sound = document.getElementById("jumpscareSound");

  document.getElementById("game-over-reason").textContent = reason;
  details.style.display = "none";

  if (sound) {
    sound.currentTime = 0;
    sound.play().catch(error => console.log("Jumpscare audio error:", error));
  }

  gameOverRevealTimer = setTimeout(() => {
    if (sound) {
      sound.pause();
      sound.currentTime = 0;
    }
    details.style.display = "block";
  }, 2500);
}

function showGameOver(reason) {
  showEnding(false, reason);
}

function showVictory() {
  showEnding(true);
}

function restartGame() {
  clearGameEffects();
  clearTimeout(gameOverRevealTimer);
  gameOverRevealTimer = null;

  gameStarted = gameEnded = false;
  timeRemaining = 90;
  lives = 2;
  sequence = [];
  playerIndex = 0;

  updateTimerDisplay();

  ["gameOverModal", "victoryModal", "game-over-details"].forEach(id => {
    document.getElementById(id).style.display = "none";
  });

  document.getElementById("instructionsModal").style.display = "flex";
  syncOpenComputerButton();
}

function showModal() {
  if (gameEnded || !gameStarted || playerIsHiding) return;

  document.getElementById("myModal").style.display = "flex";

  playerIsHiding = true;

  showEricPeeking(false);

  document.getElementById("eric-warning").style.display = "none";

  hideComputerHint();
  syncOpenComputerButton();
}

function hideModal() {
  if (gameEnded || !playerIsHiding) return;

  if (ericIsNearby) {
    showGameOver("ERIC CAUGHT YOU!");
    return;
  }

  document.getElementById("myModal").style.display = "none";

  playerIsHiding = false;

  showEricPeeking(false);

  syncOpenComputerButton();

  if (
    ericSequencePending &&
    document.getElementById("myModal2").style.display === "flex"
  ) {
    ericSequencePending = false;
    playSequence();
  }
}

function showModal2() {
  if (gameEnded || !gameStarted || playerIsHiding || ericIsNearby) return;

  hideComputerHint();
  document.getElementById("myModal2").style.display = "flex";
  syncOpenComputerButton();

  if (sequence.length === 0) {
    if (computerLoadingTimer !== null) return;

    canPlayerInput = false;
    document.getElementById("computer-loading").style.display = "flex";

    computerLoadingTimer = setTimeout(() => {
      computerLoadingTimer = null;

      if (gameEnded || document.getElementById("myModal2").style.display !== "flex") {
        hideComputerLoading();
        return;
      }

      hideComputerLoading();
      addToSequence();
      playSequence();
    }, 2000);

  } else if (ericSequencePending) {
    ericSequencePending = false;
    playSequence();
  }
}

function hideModal2() {
  document.getElementById("myModal2").style.display = "none";

  hideComputerLoading();

  syncOpenComputerButton();
}

function lightUpSpot(spot) {
  if (!spot) return;

  spot.classList.add("active");

  setTimeout(() => {
    spot.classList.remove("active");
  }, 300);
}

function addToSequence() {
  if (gameEnded) return;

  sequence.push(Math.floor(Math.random() * 9));

}
function canPlaySequence() {
  if (gameEnded) return false;

  if (
    ericIsNearby ||
    playerIsHiding ||
    document.getElementById("myModal2").style.display !== "flex"
  ) {
    ericSequencePending = true;
    return false;
  }

  return true;
}
function playSequence() {
  if (sequence.length === 0 || !canPlaySequence()) return;

  canPlayerInput = false;
  playerIndex = 0;

  let index = 0;

  function playNext() {
    if (!canPlaySequence()) return;

    if (index >= sequence.length) {
      playerIndex = 0;
      canPlayerInput = true;
      return;
    }

    lightUpSpot(document.getElementById("display" + sequence[index++]));
    setTimeout(playNext, 850);
  }

  playNext();
}

simonSpots.forEach((spot) => {
  spot.addEventListener("click", () => {
    if (gameEnded || !canPlayerInput) return;

    if (document.getElementById("myModal2").style.display !== "flex") {
      return;
    }

    const number = Number(spot.dataset.spot);
    lightUpSpot(spot);
    playButtonClick();
    checkPlayerInput(number);
  });
});

function checkPlayerInput(number) {
  if (gameEnded || !canPlayerInput) return;

  if (number !== sequence[playerIndex]) {
    canPlayerInput = false;
    playerIndex = 0;

    loseLife();

    return;
  }

  playerIndex++;

  if (playerIndex === sequence.length) {
    canPlayerInput = false;

    if (sequence.length === 5) {
      showVictory();
      return;
    }

    setTimeout(() => {
      if (!gameEnded) {
        startNextRound();
      }
    }, 1100);
  }
}

function startNextRound() {
  if (gameEnded) return;

  addToSequence();

  if (ericRounds.includes(sequence.length)) {
    triggerEric();
  } else {
    playSequence();
  }
}


function triggerEric() {
  if (gameEnded) return;

  ericIsNearby = true;
  ericSequencePending = true;
  canPlayerInput = false;
  setEricDanger(true);

  if (!playerIsHiding) {
    document.getElementById("eric-warning").style.display = "block";
  }

  startEricAudio();

  ericApproachTimer = setTimeout(() => {
    if (gameEnded) return;

    if (ericFootsteps) {
      ericFootsteps.pause();
      ericFootsteps.currentTime = 0;
    }

    if (!playerIsHiding) {
      showGameOver("ERIC CAUGHT YOU!");
      return;
    }

    showEricPeeking(true);

    ericSearchTimer = setTimeout(() => {
      if (gameEnded) return;

      showEricPeeking(false);

      if (ericLeaving) {
        ericLeaving.currentTime = 0;
        ericLeaving.play().catch((error) => {
          console.log("Leaving footsteps error:", error);
        });
      }

      ericLeavingTimer = setTimeout(() => {
        if (gameEnded) return;

        stopEricAudio();
        ericIsNearby = false;
        setEricDanger(false);
        document.getElementById("eric-warning").style.display = "none";
        const safeMessage = document.getElementById("eric-safe-message");
        safeMessage.style.display = "block";
        
        setTimeout(() => {
          safeMessage.style.display = "none";
        }, 3000);

        if (!playerIsHiding) {
          ericSequencePending = false;

          if (document.getElementById("myModal2").style.display === "flex") {
            playSequence();
          }
        }
      }, 3000);
    }, 5000);
  }, 3000);
}

function loseLife() {
  if (gameEnded) return;

  lives--;

  if (lives <= 0) {
    showGameOver("You alerted Eric: Out of Lives!!");
    return;
  }

  playerIndex = 0;
  canPlayerInput = false;

  document.getElementById("myModal2").style.display = "flex";

  setTimeout(() => {
    if (gameEnded) return;

    canPlayerInput = true;
    playSequence();
  }, 1000);
}
