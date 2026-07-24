/**
 * Memi Communication App - Frontend Logic
 * 
 * Handles button presses, sends requests to the backend,
 * and creates fun visual feedback for Memi.
 */

// Configuration
// When running via docker-compose + nginx, use "" (same origin).
// When running separately (dev mode), set to "http://localhost:8000".
const CONFIG = {
    backendUrl: "",
    confirmationDuration: 1500, // ms to show checkmark
    cooldownDuration: 2000,     // ms before button can be pressed again
};

// ============================================
// Language System (default: Spanish)
// ============================================

let currentLang = localStorage.getItem("memi-lang") || "es";
let currentRecipient = localStorage.getItem("memi-recipient") || "mama";
let kidName = "Memi";

// Recipient labels
const RECIPIENTS = {
    mama: { es: "Mamá", en: "Mommy", icon: "👩" },
    papa: { es: "Papá", en: "Daddy", icon: "👨" },
};

// Load config from backend
(async function loadConfig() {
    try {
        const res = await fetch(`${CONFIG.backendUrl}/api/config`);
        if (res.ok) {
            const data = await res.json();
            kidName = data.kidName || "Memi";
            if (data.defaultRecipient && !localStorage.getItem("memi-recipient")) {
                currentRecipient = data.defaultRecipient;
            }
            // Update title with kid name
            document.querySelector(".app-title").dataset.es = `La Voz de ${kidName}`;
            document.querySelector(".app-title").dataset.en = `${kidName}'s Voice`;
            setLanguage(currentLang);
        }
    } catch (e) { /* use defaults */ }
})();

function getRecipientText() {
    const r = RECIPIENTS[currentRecipient];
    return currentLang === "es" ? r.es : r.en;
}

function resolveMessage(template) {
    return template.replace(/\{R\}/g, getRecipientText());
}

function setRecipient(recipient) {
    currentRecipient = recipient;
    localStorage.setItem("memi-recipient", recipient);
    updateRecipientButton();
}

function updateRecipientButton() {
    const btn = document.getElementById("recipient-toggle");
    const r = RECIPIENTS[currentRecipient];
    btn.textContent = `${r.icon} ${currentLang === "es" ? r.es : r.en}`;
}

function setLanguage(lang) {
    currentLang = lang;
    localStorage.setItem("memi-lang", lang);

    // Update button labels
    document.querySelectorAll(".button-label").forEach((label) => {
        label.textContent = label.dataset[lang];
    });

    // Update submenu labels
    document.querySelectorAll(".submenu-label").forEach((label) => {
        label.textContent = label.dataset[lang];
    });

    // Update submenu title and close button
    document.querySelectorAll(".submenu-title, .submenu-close").forEach((el) => {
        if (el.dataset[lang]) el.textContent = el.dataset[lang];
    });

    // Update app title
    const appTitle = document.querySelector(".app-title");
    if (appTitle && appTitle.dataset[lang]) {
        appTitle.textContent = appTitle.dataset[lang];
    }

    // Update input placeholder
    const input = document.getElementById("custom-message");
    if (input) {
        input.placeholder = input.dataset[`placeholder${lang === "es" ? "Es" : "En"}`];
    }

    // Update toggle button text
    const toggle = document.getElementById("lang-toggle");
    toggle.textContent = lang === "es" ? "🌐 EN" : "🌐 ES";

    // Update recipient button text
    updateRecipientButton();
}

// Initialize language on load
document.addEventListener("DOMContentLoaded", () => {
    setLanguage(currentLang);

    document.getElementById("lang-toggle").addEventListener("click", () => {
        setLanguage(currentLang === "es" ? "en" : "es");
    });

    document.getElementById("recipient-toggle").addEventListener("click", () => {
        setRecipient(currentRecipient === "mama" ? "papa" : "mama");
    });
});

// ============================================
// Sparkle/Confetti System
// ============================================

const canvas = document.getElementById("sparkle-canvas");
const ctx = canvas.getContext("2d");
let particles = [];

function resizeCanvas() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
}
resizeCanvas();
window.addEventListener("resize", resizeCanvas);

class Particle {
    constructor(x, y, color) {
        this.x = x;
        this.y = y;
        this.color = color;
        this.size = Math.random() * 10 + 5;
        this.speedX = (Math.random() - 0.5) * 12;
        this.speedY = (Math.random() - 0.5) * 12 - 4;
        this.gravity = 0.3;
        this.life = 1;
        this.decay = Math.random() * 0.02 + 0.015;
        this.rotation = Math.random() * 360;
        this.rotationSpeed = (Math.random() - 0.5) * 10;
        this.shape = Math.random() > 0.5 ? "circle" : "star";
    }

    update() {
        this.x += this.speedX;
        this.y += this.speedY;
        this.speedY += this.gravity;
        this.speedX *= 0.98;
        this.life -= this.decay;
        this.rotation += this.rotationSpeed;
    }

    draw() {
        if (this.life <= 0) return;
        ctx.save();
        ctx.globalAlpha = this.life;
        ctx.translate(this.x, this.y);
        ctx.rotate((this.rotation * Math.PI) / 180);
        ctx.fillStyle = this.color;

        if (this.shape === "circle") {
            ctx.beginPath();
            ctx.arc(0, 0, this.size, 0, Math.PI * 2);
            ctx.fill();
        } else {
            // Star shape
            this.drawStar(0, 0, 5, this.size, this.size / 2);
        }

        ctx.restore();
    }

    drawStar(cx, cy, spikes, outerR, innerR) {
        let rot = (Math.PI / 2) * 3;
        const step = Math.PI / spikes;
        ctx.beginPath();
        ctx.moveTo(cx, cy - outerR);
        for (let i = 0; i < spikes; i++) {
            ctx.lineTo(cx + Math.cos(rot) * outerR, cy + Math.sin(rot) * outerR);
            rot += step;
            ctx.lineTo(cx + Math.cos(rot) * innerR, cy + Math.sin(rot) * innerR);
            rot += step;
        }
        ctx.closePath();
        ctx.fill();
    }
}

function createBurst(x, y, colors) {
    const count = 20 + Math.floor(Math.random() * 15);
    for (let i = 0; i < count; i++) {
        const color = colors[Math.floor(Math.random() * colors.length)];
        particles.push(new Particle(x, y, color));
    }
}

function animateParticles() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    particles = particles.filter((p) => p.life > 0);
    particles.forEach((p) => {
        p.update();
        p.draw();
    });
    if (particles.length > 0) {
        requestAnimationFrame(animateParticles);
    }
}

// ============================================
// Button Color Map (for particles)
// ============================================

// Unicorn rainbow palette for particles 🦄
const BUTTON_COLORS = {
    yes: ["#b8f0c8", "#7BED9F", "#4CAF50", "#ffffff", "#A78BFA"],
    no: ["#ffcdd2", "#FF6B6B", "#F472B6", "#ffffff", "#A78BFA"],
    water: ["#a8e6ff", "#c4f0ff", "#E0BBFF", "#ffffff", "#8B5CF6"],
    food: ["#ffd1f7", "#F472B6", "#E0BBFF", "#ffffff", "#A78BFA"],
    eat: ["#ffe0b2", "#FFA947", "#F472B6", "#ffffff", "#A78BFA"],
    hug: ["#ffb3de", "#F472B6", "#ffd1eb", "#C4B5FD", "#ffffff"],
    love: ["#ff8a8a", "#FF6B6B", "#F472B6", "#ffb3b3", "#ffffff"],
    pain: ["#d4a5ff", "#8B5CF6", "#E0BBFF", "#F472B6", "#ffffff"],
    bathroom: ["#b8f0e0", "#A78BFA", "#7BED9F", "#C4B5FD", "#ffffff"],
    tv: ["#b3d4ff", "#70A1FF", "#A78BFA", "#ffffff", "#8B5CF6"],
    play: ["#fff3a8", "#FFE066", "#F472B6", "#A78BFA", "#ffffff"],
    paint: ["#ffd6e8", "#F472B6", "#A78BFA", "#FF6B6B", "#ffffff"],
    joke: ["#ffe5b4", "#FFA947", "#FFE066", "#F472B6", "#ffffff"],
    sleep: ["#c4b8ff", "#8B5CF6", "#DDD6FE", "#F472B6", "#ffffff"],
    help: ["#ffaacc", "#F472B6", "#A78BFA", "#ffc8dd", "#ffffff"],
};

// Rainbow colors for extra celebration bursts
const RAINBOW_COLORS = ["#FF6B6B", "#FFA947", "#FFE066", "#7BED9F", "#70A1FF", "#A78BFA", "#F472B6"];

// ============================================
// Button Handlers
// ============================================

const buttons = document.querySelectorAll(".comm-button:not(.has-submenu)");

buttons.forEach((button) => {
    button.addEventListener("click", handleButtonPress);
    button.addEventListener("touchstart", (e) => {
        // Prevent double-firing on touch devices
        e.preventDefault();
        handleButtonPress.call(button, e);
    });
});

async function handleButtonPress(event) {
    const button = this;
    const category = button.dataset.category;
    const rawMessage = button.dataset[`message${currentLang === "es" ? "Es" : "En"}`];
    const message = resolveMessage(rawMessage);

    // Prevent double-tapping
    if (button.classList.contains("sending") || button.classList.contains("confirmed")) {
        return;
    }

    // Lock all buttons
    const appContainer = document.querySelector(".app-container");
    appContainer.classList.add("app-locked");

    // Visual feedback: bounce
    button.classList.add("pressed", "sending");

    // Create particle burst at button center
    const rect = button.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;
    createBurst(centerX, centerY, BUTTON_COLORS[category] || ["#FFD700", "#FF69B4"]);
    requestAnimationFrame(animateParticles);

    try {
        // Send request to backend
        const response = await fetch(`${CONFIG.backendUrl}/api/request`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ category, message, lang: currentLang }),
        });

        if (response.ok) {
            // Show confirmation
            button.classList.remove("sending");
            button.classList.add("confirmed");

            // Extra rainbow celebration burst 🌈
            setTimeout(() => {
                createBurst(centerX, centerY, RAINBOW_COLORS);
                requestAnimationFrame(animateParticles);
            }, 200);
        } else {
            // Error - subtle red flash
            button.classList.remove("sending");
            button.style.boxShadow = "0 0 20px rgba(255, 0, 0, 0.5)";
            setTimeout(() => {
                button.style.boxShadow = "";
            }, 1000);
        }
    } catch (error) {
        console.error("Failed to send request:", error);
        // Network error - still show some feedback so Memi isn't confused
        button.classList.remove("sending");
        button.classList.add("confirmed");
    }

    // Unlock after cooldown
    setTimeout(() => {
        button.classList.remove("pressed", "confirmed", "sending");
        appContainer.classList.remove("app-locked");
    }, CONFIG.cooldownDuration);
}

// ============================================
// Submenus (Pain & Bathroom)
// ============================================

function setupSubmenu(buttonId, submenuId, closeId, category) {
    const button = document.getElementById(buttonId);
    const submenu = document.getElementById(submenuId);
    const closeBtn = document.getElementById(closeId);

    button.addEventListener("click", (e) => {
        e.preventDefault();
        e.stopPropagation();
        submenu.classList.add("active");
    });

    button.addEventListener("touchstart", (e) => {
        e.preventDefault();
        e.stopPropagation();
        submenu.classList.add("active");
    });

    closeBtn.addEventListener("click", () => {
        submenu.classList.remove("active");
    });

    submenu.addEventListener("click", (e) => {
        if (e.target === submenu) {
            submenu.classList.remove("active");
        }
    });

    submenu.querySelectorAll(".submenu-btn").forEach((btn) => {
        btn.addEventListener("click", async (e) => {
            e.preventDefault();
            if (btn.classList.contains("sent")) return;

            const rawMessage = btn.dataset[`message${currentLang === "es" ? "Es" : "En"}`];
            const message = resolveMessage(rawMessage);
            btn.classList.add("sent");

            // Particle burst from the parent button
            const rect = button.getBoundingClientRect();
            createBurst(rect.left + rect.width / 2, rect.top + rect.height / 2, BUTTON_COLORS[category] || RAINBOW_COLORS);
            requestAnimationFrame(animateParticles);

            try {
                await fetch(`${CONFIG.backendUrl}/api/request`, {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ category, message, lang: currentLang }),
                });
            } catch (error) {
                console.error(`Failed to send ${category} request:`, error);
            }

            setTimeout(() => {
                btn.classList.remove("sent");
                submenu.classList.remove("active");
            }, 1200);
        });

        btn.addEventListener("touchstart", (e) => {
            e.preventDefault();
            btn.click();
        });
    });
}

setupSubmenu("pain-button", "pain-submenu", "pain-submenu-close", "pain");
setupSubmenu("bathroom-button", "bathroom-submenu", "bathroom-submenu-close", "bathroom");

// ============================================
// Joke Submenu (special handling)
// ============================================

(function() {
    const button = document.getElementById("joke-button");
    const submenu = document.getElementById("joke-submenu");
    const closeBtn = document.getElementById("joke-submenu-close");

    button.addEventListener("click", (e) => {
        e.preventDefault();
        e.stopPropagation();
        submenu.classList.add("active");
    });

    button.addEventListener("touchstart", (e) => {
        e.preventDefault();
        e.stopPropagation();
        submenu.classList.add("active");
    });

    closeBtn.addEventListener("click", () => {
        submenu.classList.remove("active");
    });

    submenu.addEventListener("click", (e) => {
        if (e.target === submenu) submenu.classList.remove("active");
    });

    submenu.querySelectorAll(".submenu-btn").forEach((btn) => {
        btn.addEventListener("click", async (e) => {
            e.preventDefault();
            if (btn.classList.contains("sent")) return;

            const action = btn.dataset.messageEs; // "joke-local" or "joke-alexa"
            btn.classList.add("sent");

            const rect = button.getBoundingClientRect();
            createBurst(rect.left + rect.width / 2, rect.top + rect.height / 2, BUTTON_COLORS.joke);
            requestAnimationFrame(animateParticles);

            try {
                await fetch(`${CONFIG.backendUrl}/api/request`, {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({
                        category: "joke",
                        message: action,
                        lang: currentLang,
                    }),
                });
            } catch (error) {
                console.error("Failed to send joke request:", error);
            }

            setTimeout(() => {
                btn.classList.remove("sent");
                submenu.classList.remove("active");
            }, 1200);
        });

        btn.addEventListener("touchstart", (e) => {
            e.preventDefault();
            btn.click();
        });
    });
})();

// ============================================
// Fullscreen Toggle (for Android tablets)
// ============================================

const fullscreenBtn = document.getElementById("fullscreen-toggle");

fullscreenBtn.addEventListener("click", toggleFullscreen);

function toggleFullscreen() {
    if (!document.fullscreenElement) {
        document.documentElement.requestFullscreen().catch(() => {});
        fullscreenBtn.textContent = "✕";
    } else {
        document.exitFullscreen().catch(() => {});
        fullscreenBtn.textContent = "⛶";
    }
}

document.addEventListener("fullscreenchange", () => {
    fullscreenBtn.textContent = document.fullscreenElement ? "✕" : "⛶";
});

// ============================================
// Custom Message Input
// ============================================

const messageInput = document.getElementById("custom-message");
const sendButton = document.getElementById("send-message");

sendButton.addEventListener("click", sendCustomMessage);
messageInput.addEventListener("keydown", (e) => {
    if (e.key === "Enter") {
        e.preventDefault();
        sendCustomMessage();
    }
});

// Scroll input into view when keyboard opens on tablet
messageInput.addEventListener("focus", () => {
    document.querySelector(".app-container").classList.add("typing-mode");
    setTimeout(() => {
        messageInput.scrollIntoView({ behavior: "smooth", block: "end" });
    }, 300);
});

messageInput.addEventListener("blur", () => {
    document.querySelector(".app-container").classList.remove("typing-mode");
});

// Listen for viewport resize (virtual keyboard open/close)
if (window.visualViewport) {
    window.visualViewport.addEventListener("resize", () => {
        if (document.activeElement === messageInput) {
            setTimeout(() => {
                messageInput.scrollIntoView({ behavior: "smooth", block: "end" });
            }, 100);
        }
    });
}

async function sendCustomMessage() {
    const text = messageInput.value.trim();
    if (!text || sendButton.classList.contains("sent")) return;

    const appContainer = document.querySelector(".app-container");
    appContainer.classList.add("app-locked");
    sendButton.classList.add("sent");

    // Particle burst from send button
    const rect = sendButton.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;
    createBurst(centerX, centerY, RAINBOW_COLORS);
    requestAnimationFrame(animateParticles);

    try {
        await fetch(`${CONFIG.backendUrl}/api/request`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ category: "custom", message: text, lang: currentLang }),
        });
    } catch (error) {
        console.error("Failed to send custom message:", error);
    }

    messageInput.value = "";
    setTimeout(() => {
        sendButton.classList.remove("sent");
        appContainer.classList.remove("app-locked");
    }, CONFIG.cooldownDuration);
}

// ============================================
// Prevent zoom and scroll on mobile
// ============================================

document.addEventListener("gesturestart", (e) => e.preventDefault());
document.addEventListener("gesturechange", (e) => e.preventDefault());

// Prevent pull-to-refresh
document.body.addEventListener("touchmove", (e) => {
    if (e.touches.length > 1) {
        e.preventDefault();
    }
}, { passive: false });

// ============================================
// Startup animation + rainbow wave every 10s
// ============================================

function playRainbowWave() {
    const allButtons = document.querySelectorAll(".comm-button");
    allButtons.forEach((btn, i) => {
        setTimeout(() => {
            btn.classList.add("rainbow-wave");
            setTimeout(() => btn.classList.remove("rainbow-wave"), 800);
        }, i * 100);
    });
}

window.addEventListener("load", () => {
    // Initial wave on load
    playRainbowWave();

    // Repeat every 10 seconds
    setInterval(playRainbowWave, 10000);
});
