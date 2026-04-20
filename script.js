const audio        = document.getElementById("audio");
const playBtn      = document.getElementById("playPauseBtn");
const playPauseIcon = document.getElementById("playPauseIcon");
const muteBtn      = document.getElementById("muteBtn");
const loopBtn      = document.getElementById("loopBtn");
const shuffleBtn   = document.getElementById("shuffleBtn");
const progress     = document.getElementById("progress");
const progressFill = document.getElementById("progressFill");
const volumeInput  = document.getElementById("volume");
const volumeFill   = document.getElementById("volumeFill");
const currentEl    = document.getElementById("current");
const durationEl   = document.getElementById("duration");

// ── Play / Pause ──────────────────────────────────────────────────────────
var PLAY_SHAPE  = '<polygon points="6,3 20,12 6,21"/>';
var PAUSE_SHAPE = '<rect x="5" y="3" width="4" height="18" rx="1"/><rect x="15" y="3" width="4" height="18" rx="1"/>';

function togglePlay() {
    if (audio.paused) {
        audio.play();
        playPauseIcon.innerHTML = PAUSE_SHAPE;
        playBtn.classList.add("playing");
    } else {
        audio.pause();
        playPauseIcon.innerHTML = PLAY_SHAPE;
        playBtn.classList.remove("playing");
    }
}

playBtn.addEventListener("click", togglePlay);

audio.addEventListener("error", function() {
    var err = audio.error;
    var msg = "Audio error";
    if (err) {
        switch (err.code) {
            case 1: msg = "Audio loading aborted"; break;
            case 2: msg = "Network error loading audio"; break;
            case 3: msg = "Audio decoding failed"; break;
            case 4: msg = "Audio file not found or unsupported format"; break;
        }
    }
    console.error(msg, err);
    var info = document.querySelector(".track-artist");
    if (info) info.textContent = "⚠ " + msg;
});

audio.addEventListener("ended", function() {
    if (!audio.loop) {
        playPauseIcon.innerHTML = PLAY_SHAPE;
        playBtn.classList.remove("playing");
    }
});

// ── Progress ──────────────────────────────────────────────────────────────
audio.addEventListener("timeupdate", function() {
    if (!audio.duration) return;
    var pct = (audio.currentTime / audio.duration) * 100;
    progress.value = pct;
    progressFill.style.width = pct + "%";
    currentEl.textContent = formatTime(audio.currentTime);
});

audio.addEventListener("loadedmetadata", function() {
    durationEl.textContent = formatTime(audio.duration);
});

progress.addEventListener("input", function() {
    audio.currentTime = (progress.value / 100) * audio.duration;
    progressFill.style.width = progress.value + "%";
});

// ── Volume ────────────────────────────────────────────────────────────────
volumeInput.addEventListener("input", function() {
    audio.volume = volumeInput.value;
    volumeFill.style.width = (volumeInput.value * 100) + "%";
    if (audio.muted) {
        audio.muted = false;
        muteBtn.classList.remove("active");
    }
    updateMuteIcon();
});

function updateMuteIcon() {
    if (audio.muted || audio.volume === 0) {
        muteBtn.textContent = "🔇";
    } else if (audio.volume < 0.5) {
        muteBtn.textContent = "🔉";
    } else {
        muteBtn.textContent = "🔊";
    }
}

// ── Mute ──────────────────────────────────────────────────────────────────
muteBtn.addEventListener("click", function() {
    audio.muted = !audio.muted;
    muteBtn.classList.toggle("active", audio.muted);
    updateMuteIcon();
});

// ── Loop ──────────────────────────────────────────────────────────────────
document.getElementById("restartBtn").addEventListener("click", function() {
    audio.currentTime = 0;
    if (audio.paused) {
        audio.play().catch(function(e) { console.error("Play failed:", e); });
        playPausePath.setAttribute("d", PAUSE_PATH);
        playBtn.classList.add("playing");
    }
});

// ── Shuffle (visual toggle only) ──────────────────────────────────────────
shuffleBtn.addEventListener("click", function() {
    shuffleBtn.classList.toggle("active");
});

// ── Skip ──────────────────────────────────────────────────────────────────
document.getElementById("skipBackBtn").addEventListener("click", function() {
    audio.currentTime = Math.max(0, audio.currentTime - 10);
});

document.getElementById("skipFwdBtn").addEventListener("click", function() {
    audio.currentTime = Math.min(audio.duration || 0, audio.currentTime + 10);
});

// ── Scroll to adjust volume ───────────────────────────────────────────────
document.getElementById("volumeWrap").addEventListener("wheel", function(e) {
    e.preventDefault();
    var step = e.deltaY < 0 ? 0.05 : -0.05;
    var newVol = Math.min(1, Math.max(0, audio.volume + step));
    audio.volume = newVol;
    volumeInput.value = newVol;
    volumeFill.style.width = (newVol * 100) + "%";
    updateMuteIcon();
}, { passive: false });

// ── Keyboard Shortcuts ────────────────────────────────────────────────────
document.addEventListener("keydown", function(e) {
    if (e.target.tagName === "INPUT") return;
    if (e.code === "Space") { e.preventDefault(); togglePlay(); }
    if (e.code === "KeyM")  { muteBtn.click(); }
    if (e.code === "KeyJ")  { document.getElementById("skipBackBtn").click(); }
    if (e.code === "KeyL")  { document.getElementById("skipFwdBtn").click(); }
});

// ── Helpers ───────────────────────────────────────────────────────────────
function formatTime(t) {
    if (isNaN(t)) return "0:00";
    var m = Math.floor(t / 60);
    var s = Math.floor(t % 60);
    return m + ":" + (s < 10 ? "0" + s : s);
}
