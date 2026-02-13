// ===========================
// Editable message CONFIG
// ===========================

// Intro message that appears with typewriter effect
const introLines = [
  "From the moment you came into my life, everything became brighter 💗",
  "You make ordinary days special, and special days unforgettable...",
  "So today I just want to ask you one thing..."
];

// Messages shown when the NO button is clicked (from 2nd–6th clicks)
const noButtonMessages = [
  "Think again 🥺",
  "Please? I even made a whole website for you 😭",
  "I’ll bring chocolates 🍫",
  "Pretty please 💞",
  "You have no choice 😌"
];

// Personal message shown on the final YES screen (you can also edit it directly in HTML)
const personalMessageText =
  "Thank you for saying yes. I feel so lucky to have you in my life, and I can’t wait to make even more memories with you. You are my favorite person, my comfort, and my happiest \"what if\" that came true. 💖";

// ===========================
// DOM references
// ===========================

const typewriterEl = document.getElementById("typewriter");
const questionEl = document.getElementById("question");
const buttonsRowEl = document.getElementById("buttonsRow");
const yesBtn = document.getElementById("yesBtn");
const noBtn = document.getElementById("noBtn");
const mainCard = document.getElementById("mainCard");
const yesCard = document.getElementById("yesCard");
const flashOverlay = document.getElementById("flashOverlay");
const heartExplosionContainer = document.getElementById(
  "heartExplosionContainer"
);
const floatingHeartsContainer = document.getElementById(
  "floatingHeartsContainer"
);
const dialog = document.getElementById("dialog");
const dialogText = document.getElementById("dialogText");
const musicToggleBtn = document.getElementById("musicToggle");
const bgMusic = document.getElementById("bg-music");
const personalMessageEl = document.getElementById("personalMessage");

// ===========================
// Typewriter logic
// ===========================

let currentLineIndex = 0;
let currentCharIndex = 0;
const typeSpeed = 45; // ms per character
const pauseBetweenLines = 700;

function typeNextChar() {
  if (currentLineIndex >= introLines.length) {
    // All lines finished
    setTimeout(showQuestionAndButtons, 800);
    return;
  }

  const currentLine = introLines[currentLineIndex];

  if (currentCharIndex < currentLine.length) {
    typewriterEl.innerHTML += currentLine.charAt(currentCharIndex);
    currentCharIndex += 1;
    setTimeout(typeNextChar, typeSpeed);
  } else {
    // Line finished, pause and move to next
    currentLineIndex += 1;
    currentCharIndex = 0;

    if (currentLineIndex < introLines.length) {
      typewriterEl.innerHTML += "<br><br>";
      setTimeout(typeNextChar, pauseBetweenLines);
    } else {
      setTimeout(showQuestionAndButtons, 800);
    }
  }
}

function showQuestionAndButtons() {
  questionEl.classList.remove("hidden");
  buttonsRowEl.classList.remove("hidden");
  // Trigger CSS transitions
  requestAnimationFrame(() => {
    questionEl.classList.add("show");
    buttonsRowEl.classList.add("show");
  });
}

// ===========================
// YES button behavior
// ===========================

function triggerFlash() {
  flashOverlay.classList.remove("flash");
  // Force reflow to restart animation
  void flashOverlay.offsetWidth;
  flashOverlay.classList.add("flash");
}

function createHeartExplosion() {
  const heartsCount = 26;
  for (let i = 0; i < heartsCount; i++) {
    const heart = document.createElement("div");
    heart.className = "heart-explosion-heart";

    // Random direction
    const angle = (Math.PI * 2 * i) / heartsCount + (Math.random() - 0.5) * 0.5;
    const distance = 120 + Math.random() * 80;
    const dx = Math.cos(angle) * distance;
    const dy = Math.sin(angle) * distance;

    heart.style.setProperty("--dx", `${dx}px`);
    heart.style.setProperty("--dy", `${dy}px`);

    heartExplosionContainer.appendChild(heart);

    heart.addEventListener(
      "animationend",
      () => {
        heart.remove();
      },
      { once: true }
    );
  }
}

function showYesScreen() {
  // Flash + hearts
  triggerFlash();
  createHeartExplosion();

  // Fill personal message from JS config
  if (personalMessageEl && personalMessageText) {
    personalMessageEl.textContent = personalMessageText;
  }

  // Transition from main card to YES card
  mainCard.classList.add("hidden");
  setTimeout(() => {
    yesCard.classList.remove("hidden");
  }, 300);
}

yesBtn.addEventListener("click", showYesScreen);

// ===========================
// NO button behavior
// ===========================

let noClickCount = 0;
let runawayEnabled = false;

// Make NO button "run away" when hovered after first click
function moveNoButtonRandomly() {
  if (!runawayEnabled) return;

  const containerRect = buttonsRowEl.getBoundingClientRect();
  const btnRect = noBtn.getBoundingClientRect();

  const maxOffsetX = containerRect.width / 2 - btnRect.width;
  const maxOffsetY = 30; // limit vertical movement to keep buttons visible

  const randomX = (Math.random() * 2 - 1) * maxOffsetX;
  const randomY = (Math.random() * 2 - 1) * maxOffsetY;

  noBtn.style.position = "relative";
  noBtn.style.left = `${randomX}px`;
  noBtn.style.top = `${randomY}px`;
}

noBtn.addEventListener("mouseenter", () => {
  if (runawayEnabled) {
    moveNoButtonRandomly();
  }
});

function showNoDialogMessage(message) {
  if (!dialog || !dialogText) return;
  dialogText.textContent = message;
  dialog.classList.add("show");

  // Hide dialog when clicking anywhere or after timeout
  const closeDialog = () => {
    dialog.classList.remove("show");
    window.removeEventListener("click", closeDialog);
  };

  setTimeout(closeDialog, 2500);
  // Add one-shot click listener
  setTimeout(() => {
    window.addEventListener("click", closeDialog, { once: true });
  }, 0);
}

function updateButtonScales(extraClicks) {
  const yesScale = Math.min(1 + extraClicks * 0.09, 1.7);
  const noScale = Math.max(1 - extraClicks * 0.12, 0.3);

  yesBtn.style.setProperty("--btn-scale", yesScale.toString());
  noBtn.style.setProperty("--btn-scale", noScale.toString());
}

noBtn.addEventListener("click", (event) => {
  event.preventDefault();
  noClickCount += 1;

  if (noClickCount === 1) {
    // First click: enable runaway
    runawayEnabled = true;
    moveNoButtonRandomly();
    return;
  }

  // 2nd–6th clicks: show cute messages from array
  if (noClickCount >= 2 && noClickCount <= 6) {
    const index = noClickCount - 2;
    const message =
      noButtonMessages[index] || noButtonMessages[noButtonMessages.length - 1];
    showNoDialogMessage(message);
    return;
  }

  // After many clicks: YES grows larger, NO gets smaller then disappears
  const extraClicks = noClickCount - 6;
  updateButtonScales(extraClicks);

  if (extraClicks >= 4) {
    // Start fading out NO button
    noBtn.style.transition = "opacity 0.4s ease, transform 0.4s ease";
    noBtn.style.opacity = "0";
    setTimeout(() => {
      noBtn.style.display = "none";
    }, 450);
  }
});

// ===========================
// Floating hearts background
// ===========================

function createFloatingHeart() {
  if (!floatingHeartsContainer) return;

  const heart = document.createElement("div");
  heart.className = "floating-heart";

  const size = 10 + Math.random() * 12;
  heart.style.width = `${size}px`;
  heart.style.height = `${size * 0.9}px`;
  heart.style.left = `${Math.random() * 100}%`;

  const duration = 9 + Math.random() * 6;
  heart.style.animationDuration = `${duration}s`;
  heart.style.opacity = `${0.4 + Math.random() * 0.4}`;

  floatingHeartsContainer.appendChild(heart);

  heart.addEventListener(
    "animationend",
    () => {
      heart.remove();
    },
    { once: true }
  );
}

// ===========================
// Music toggle
// ===========================

let isMusicPlaying = false;

function updateMusicToggleText() {
  musicToggleBtn.textContent = isMusicPlaying ? "🎵 Music On" : "🎵 Music Off";
}

musicToggleBtn.addEventListener("click", async () => {
  if (!bgMusic) return;

  try {
    if (!isMusicPlaying) {
      bgMusic.volume = 0.35;
      await bgMusic.play();
      isMusicPlaying = true;
    } else {
      bgMusic.pause();
      isMusicPlaying = false;
    }
    updateMusicToggleText();
  } catch (err) {
    console.error("Error playing music:", err);
  }
});

// ===========================
// Init on load
// ===========================

document.addEventListener("DOMContentLoaded", () => {
  // Start typewriter effect
  typewriterEl.textContent = "";
  typeNextChar();

  // Gentle background hearts
  createFloatingHeart();
  setInterval(createFloatingHeart, 900);

  // Ensure buttons start with default scale
  yesBtn.style.setProperty("--btn-scale", "1");
  noBtn.style.setProperty("--btn-scale", "1");

  // Ensure music text is in sync
  updateMusicToggleText();
});

/*
INSTRUCTIONS (JS)
=================
1. Change the messages:
   - Edit the `introLines` array at the top of this file for the typewriter message.
   - Edit the `noButtonMessages` array for what appears after each NO click (2nd–6th).
   - Edit `personalMessageText` for the final heartfelt paragraph after YES is clicked.

2. Button behavior:
   - The first NO click turns on "run away" mode (the button dodges the mouse).
   - Clicks 2–6 show messages from `noButtonMessages`.
   - After more clicks, the YES button grows and the NO button shrinks, then disappears.

3. Colors & appearance:
   - Most colors and animation styles are in style.css (see the instructions at the bottom of that file).

4. Music:
   - Replace the `src` of the <audio> tag in index.html with your own MP3 file.
   - Music is off by default and only starts after clicking the "Music" button (to respect browser autoplay rules).

5. After customizing:
   - Replace these placeholder messages with your real feelings.
   - Host the folder on GitHub Pages or Netlify.
   - Schedule or remember to send her the link right at 12:00 AM on Valentine’s Day. 💖
*/

