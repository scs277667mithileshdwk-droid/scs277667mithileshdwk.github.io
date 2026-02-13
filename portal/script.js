// Linear journey and anti-skip progress key.
const PROGRESS_KEY = "romanceProgress";
const SITE_PASSWORD_KEY = "romanceSiteUnlocked";
const SITE_PASSWORD = "200723032007";

// Page order and gating requirements.
const JOURNEY = {
  "index.html": { required: 0, set: 1, prev: null },
  "story.html": { required: 1, set: 2, prev: "index.html" },
  "card.html": { required: 2, set: 3, prev: "story.html" },
  "fun.html": { required: 3, set: 4, prev: "card.html" },
  "future.html": { required: 4, set: 5, prev: "fun.html" },
  "secret.html": { required: 5, set: 6, prev: "future.html" },
  "valentine.html": { required: 6, set: 7, prev: "secret.html" },
};

document.addEventListener("DOMContentLoaded", () => {
  if (!enforceSitePassword()) {
    return;
  }

  if (!enforceProgressGate()) {
    return;
  }

  initPageTransition();
  initFloatingHearts();
  initFlipBook();
  initQuiz();
  initCountdown();
  initSecret();
  initValentine();
});

function enforceSitePassword() {
  if (sessionStorage.getItem(SITE_PASSWORD_KEY) === "1") {
    return true;
  }

  const entered = window.prompt("Enter website password:");

  if (entered === SITE_PASSWORD) {
    sessionStorage.setItem(SITE_PASSWORD_KEY, "1");
    return true;
  }

  document.body.innerHTML = `
    <main class="page-wrap">
      <section class="panel secret-panel">
        <h1>Access Locked</h1>
        <p class="lead">Wrong password. Reload and try again.</p>
      </section>
    </main>
  `;
  document.body.classList.add("page-ready");
  return false;
}

function getFileName() {
  const raw = window.location.pathname.split("/").pop();
  return raw && raw.trim() ? raw : "index.html";
}

function getProgress() {
  return Number(localStorage.getItem(PROGRESS_KEY) || 0);
}

function setProgress(value) {
  const current = getProgress();
  if (value > current) {
    localStorage.setItem(PROGRESS_KEY, String(value));
  }
}

function enforceProgressGate() {
  const file = getFileName();
  const page = JOURNEY[file];

  if (!page) {
    return true;
  }

  const progress = getProgress();

  // Redirect locked pages to the immediate previous page in the flow.
  if (progress < page.required) {
    const fallback = page.prev || "index.html";
    window.location.replace(fallback);
    return false;
  }

  // Mark current page as completed/unlocked.
  setProgress(page.set);
  return true;
}

function initPageTransition() {
  requestAnimationFrame(() => {
    document.body.classList.add("page-ready");
  });

  document.querySelectorAll("a.page-link").forEach((link) => {
    link.addEventListener("click", (event) => {
      const href = link.getAttribute("href");

      if (!href || href.startsWith("#") || link.target === "_blank") {
        return;
      }

      event.preventDefault();
      document.body.classList.add("page-fade");

      setTimeout(() => {
        window.location.href = href;
      }, 240);
    });
  });
}

function initFloatingHearts() {
  const container = document.querySelector(".floating-hearts");
  if (!container) {
    return;
  }

  for (let i = 0; i < 12; i += 1) {
    setTimeout(() => spawnHeart(container), i * 280);
  }

  setInterval(() => {
    spawnHeart(container);
  }, 950);
}

function spawnHeart(container) {
  const heart = document.createElement("span");
  heart.className = "heart";
  heart.innerHTML = "&#10084;";
  heart.style.left = `${Math.random() * 100}%`;
  heart.style.fontSize = `${12 + Math.random() * 16}px`;
  heart.style.animationDuration = `${6 + Math.random() * 5}s`;
  container.appendChild(heart);

  setTimeout(() => {
    heart.remove();
  }, 12000);
}

function initFlipBook() {
  const pages = Array.from(document.querySelectorAll(".book-page"));
  if (!pages.length) {
    return;
  }

  applyBookZIndex(pages);

  pages.forEach((page) => {
    page.addEventListener("click", () => {
      page.classList.toggle("flipped");
      applyBookZIndex(pages);
    });
  });
}

function applyBookZIndex(pages) {
  const total = pages.length;

  pages.forEach((page, index) => {
    if (page.classList.contains("flipped")) {
      page.style.zIndex = String(index + 1);
    } else {
      page.style.zIndex = String(total - index);
    }
  });
}

function initQuiz() {
  const form = document.getElementById("loveQuiz");
  const result = document.getElementById("quizResult");

  if (!form || !result) {
    return;
  }

  form.addEventListener("submit", (event) => {
    event.preventDefault();

    const data = new FormData(form);
    const score =
      Number(data.get("q1")) +
      Number(data.get("q2")) +
      Number(data.get("q3")) +
      Number(data.get("q4")) +
      Number(data.get("q5")) +
      Number(data.get("q6"));

    if (score === 6) {
      result.textContent = "Perfect score. You know our love language.";
    } else if (score >= 4) {
      result.textContent = "Almost perfect. Still 100% adorable.";
    } else {
      result.textContent = "Cute try. You still win my heart.";
    }
  });
}

function initCountdown() {
  const days = document.getElementById("days");
  const hours = document.getElementById("hours");
  const mins = document.getElementById("mins");
  const secs = document.getElementById("secs");

  if (!days || !hours || !mins || !secs) {
    return;
  }

  const target = getNextDateNight();

  const tick = () => {
    const now = Date.now();
    const diff = target.getTime() - now;

    if (diff <= 0) {
      days.textContent = "00";
      hours.textContent = "00";
      mins.textContent = "00";
      secs.textContent = "00";
      return;
    }

    const d = Math.floor(diff / (1000 * 60 * 60 * 24));
    const h = Math.floor((diff / (1000 * 60 * 60)) % 24);
    const m = Math.floor((diff / (1000 * 60)) % 60);
    const s = Math.floor((diff / 1000) % 60);

    days.textContent = String(d).padStart(2, "0");
    hours.textContent = String(h).padStart(2, "0");
    mins.textContent = String(m).padStart(2, "0");
    secs.textContent = String(s).padStart(2, "0");
  };

  tick();
  setInterval(tick, 1000);
}

function getNextDateNight() {
  const date = new Date();
  const day = date.getDay();
  const daysUntilSaturday = (6 - day + 7) % 7 || 7;

  date.setDate(date.getDate() + daysUntilSaturday);
  date.setHours(19, 30, 0, 0);

  return date;
}

function initSecret() {
  const form = document.getElementById("secretForm");
  const input = document.getElementById("secretPassword");
  const feedback = document.getElementById("secretFeedback");
  const message = document.getElementById("secretMessage");

  if (!form || !input || !feedback || !message) {
    return;
  }

  // Password stored in JS as requested.
  const PASSWORD = "11-04-2025";

  form.addEventListener("submit", (event) => {
    event.preventDefault();

    if (input.value.trim().toLowerCase() === PASSWORD) {
      feedback.textContent = "Correct. Secret unlocked.";
      message.classList.remove("hidden");
    } else {
      feedback.textContent = "Not this one, cutie. Try again.";
      message.classList.add("hidden");
    }
  });
}

function initValentine() {
  const yesBtn = document.getElementById("valentineYes");
  const noBtn = document.getElementById("valentineNo");
  const result = document.getElementById("valentineResult");
  const actions = document.getElementById("valentineActions");

  if (!yesBtn || !noBtn || !result || !actions) {
    return;
  }

  yesBtn.addEventListener("click", () => {
    result.textContent = "Yay. You just made my whole life brighter ❤️";
  });

  let yesScale = 1;
  const growYesButton = () => {
    yesScale = Math.min(2.2, yesScale + 0.12);
    yesBtn.style.setProperty("--yes-scale", String(yesScale));
  };

  const dodgeNo = () => {
    moveNoButton(noBtn, actions);
    growYesButton();
    result.textContent = "No button is too shy to be clicked.";
  };

  noBtn.addEventListener("mouseenter", dodgeNo);
  noBtn.addEventListener("focus", dodgeNo);
  noBtn.addEventListener("click", (event) => {
    event.preventDefault();
    event.stopPropagation();
    dodgeNo();
  });
  noBtn.addEventListener(
    "touchstart",
    (event) => {
      event.preventDefault();
      dodgeNo();
    },
    { passive: false },
  );

  // First dodge keeps it away from easy tapping.
  setTimeout(dodgeNo, 350);
}

function moveNoButton(noBtn, actions) {
  const area = actions.getBoundingClientRect();
  const btn = noBtn.getBoundingClientRect();
  const padding = 8;

  const maxX = Math.max(padding, area.width - btn.width - padding);
  const maxY = Math.max(padding, area.height - btn.height - padding);
  const x = Math.random() * maxX;
  const y = Math.random() * maxY;

  noBtn.style.left = `${x}px`;
  noBtn.style.top = `${y}px`;
  noBtn.style.transform = "none";
  noBtn.setAttribute("aria-disabled", "true");
  noBtn.blur();
}
