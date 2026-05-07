/* ===== DATA ===== */
var STOPS = [
  {
    riddle: "Her first proper pay slip was earned on her feet,\nBalancing tankards and orders to meet.\nWhere woodland stripes meet countryside cheer,\nAnd Aussie cricketers might stop for a beer.",
    location: { name: "The Fat Badger", address: "2 Cold Bath Rd, Harrogate HG2 0NF" },
    coords: [53.9879, -1.5442],
    challenges: ["Pretend to be a group of Aussies when ordering"],
    food: "Prosecco \u{1F942}",
    letters: ["O"]
  },
  {
    riddle: "In corduroy colours of brown and cream,\nShe mastered the fiddle and dared to dream.\nGrimstitch, Fenwick and Young led the way,\nAnd 'Drowsy Maggie' stole hearts in the day.",
    location: { name: "Highfield Prep School", address: "Clarence Dr, Harrogate HG1 2QG" },
    coords: [53.9965, -1.5339],
    challenges: ["Mr and Mrs quiz — how well does Katharine know Dom?"],
    food: null,
    letters: ["L"]
  },
  {
    riddle: "Upon the stage in reception year,\nA small one declared, for all to hear,\nWith fuzzy down and feathers all wrong,\nShe felt she did not quite belong.\n“Me, beautiful? There must be some mistake!”\nShe cried beside the silver lake;\nBut seasons turned and waters shone,\nWho is she now, twenty-one years on?",
    location: { name: "The Old Swan Hotel", address: "Swan Rd, Harrogate HG1 2SR" },
    coords: [53.9937, -1.5295],
    challenges: ["After Eight challenge"],
    food: null,
    letters: ["I"]
  },
  {
    riddle: "With an audacious claim about global fame,\nThis local brand is in the frame.\nAs a refreshing treat on a summer’s day,\nIn a Harrogate park where children play.",
    location: { name: "Ripley Ice Cream & Cafe", address: "Valley Gardens Court, Valley Dr, Harrogate HG2 0JH" },
    coords: [53.9889, -1.5357],
    challenges: ["Buy an ice cream for someone else in the park — or do something kind for a stranger!"],
    food: null,
    letters: ["C", "C"]
  },
  {
    riddle: "Where lanterns float high in the midnight sky,\nAnd clownfish search through oceans wide.\nWhere hobbits and heroes and spies convene,\nFind velvet seats and the silver screen.",
    location: { name: "Everyman Harrogate", address: "Westgate House, Albert St, Station Parade, Harrogate HG1 1HQ" },
    coords: [53.9931, -1.5378],
    challenges: ["Ask for timoxyline barbabutenol at the bar"],
    food: "Johnny English themed cocktail \u{1F378}",
    letters: ["N"]
  },
  {
    riddle: "They queue all day around the block,\nFor tea and scones and posh hot choc,\nWhere Mum might take you, filled with pride,\nFor chocolate mice fit for the bride.",
    location: { name: "Bettys Café Tea Rooms", address: "1 Parliament St, Harrogate HG1 2QU" },
    coords: [53.9929, -1.5363],
    challenges: ["Each person must collect a piece of advice from a stranger — their best relationship advice"],
    food: "Chocolate éclair + hand out homemade chocolate mice \u{1F36B}",
    letters: ["I"]
  },
  {
    riddle: "Now to matters of work — but don’t be afraid,\nIt’s where she might go to ply her trade.\nWhere curtains rise and spotlights blaze,\nAnd standing ovations sound her praise.\nTo tread the boards and sing her songs,\nA place where Katharine truly belongs.",
    location: { name: "Harrogate Theatre", address: "3, Garrick Building, Oxford St, Harrogate HG1 5QF" },
    coords: [53.9920, -1.5393],
    challenges: ["Get a stranger to guess 3 things about the bride"],
    food: null,
    letters: ["P", "O"]
  }
];

var FINALE = {
  riddle: "You’ve wandered through memories, laughter and cheer,\nAnd now the last chapter is drawing near.\nUnscramble the letters — the answer’s in sight,\nLet’s raise a glass to Katharine tonight.",
  location: { name: "Piccolino Harrogate", address: "46-48 Parliament St, Harrogate HG1 2RL" },
  coords: [53.9923, -1.5360],
  challenges: [
    "Get a whole table to toast to the bride!",
    "Get someone to teach you a toast in a different language"
  ],
  food: "Cocktails \u{1F378}"
};

var BONUS = [
  "If you spot another hen/stag do, get a photo with them! \u{1F4F8}",
  "Find a couple married longer than 25 years and ask their secret \u{1F48D}",
  "Find someone with the name “Dom” \u{1F50D}"
];

var ALL_LETTERS = STOPS.flatMap(function(s) { return s.letters; });
var SCRAMBLED_ORDER = [4, 1, 7, 0, 8, 3, 6, 2, 5];
var STATE_KEY = "kats-hen-do-v1";

/* ===== STATE ===== */
function defaultState() {
  return {
    stops: STOPS.map(function(s) {
      return { revealed: false, completed: false, challengesDone: s.challenges.map(function() { return false; }) };
    }),
    finaleRevealed: false,
    finaleCompleted: false,
    finaleChallengesDone: FINALE.challenges.map(function() { return false; }),
    bonusDone: BONUS.map(function() { return false; })
  };
}

function loadState() {
  try {
    var s = localStorage.getItem(STATE_KEY);
    if (s) return JSON.parse(s);
  } catch (e) {}
  return defaultState();
}

function saveState() {
  try { localStorage.setItem(STATE_KEY, JSON.stringify(state)); } catch (e) {}
}

var state = loadState();

/* ===== HELPERS ===== */
function getMapsUrl(address) {
  var encoded = encodeURIComponent(address);
  var isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent);
  return isIOS
    ? "https://maps.apple.com/?q=" + encoded
    : "https://www.google.com/maps/search/?api=1&query=" + encoded;
}

function getCollectedLetters() {
  var letters = [];
  state.stops.forEach(function(s, i) {
    if (s.revealed) letters = letters.concat(STOPS[i].letters);
  });
  return letters;
}

function getCompletedCount() {
  return state.stops.filter(function(s) { return s.completed; }).length
    + (state.finaleCompleted ? 1 : 0);
}

function getCurrentStop() {
  for (var i = 0; i < state.stops.length; i++) {
    if (!state.stops[i].completed) return i;
  }
  return state.stops.length;
}

function escapeHtml(text) {
  var div = document.createElement("div");
  div.textContent = text;
  return div.innerHTML;
}

/* ===== RENDER ===== */
function render() {
  renderProgress();
  renderLetters();
  renderStops();
  renderFinale();
  renderBonus();
  if (huntMap) updateMapMarkers();
}

function renderProgress() {
  var count = getCompletedCount();
  var total = STOPS.length + 1;
  document.getElementById("progressLabel").textContent = "Stop " + count + " of " + total;
  document.getElementById("progressFill").style.width = (count / total * 100) + "%";
}

function renderLetters() {
  var bar = document.getElementById("lettersBar");
  var html = "";
  for (var i = 0; i < STOPS.length; i++) {
    var stop = STOPS[i];
    for (var j = 0; j < stop.letters.length; j++) {
      var earned = state.stops[i].revealed;
      html += '<div class="letter-tile' + (earned ? " earned" : "") + '">'
        + (earned ? stop.letters[j] : "") + "</div>";
    }
  }
  bar.innerHTML = html;
  var current = getCurrentStop();
  if (current >= STOPS.length && !state.finaleRevealed) {
    bar.classList.add("letters-pulse");
  } else {
    bar.classList.remove("letters-pulse");
  }
}

function renderStops() {
  var container = document.getElementById("stopsContainer");
  var current = getCurrentStop();
  var html = "";

  for (var i = 0; i < STOPS.length; i++) {
    var stop = STOPS[i];
    var ss = state.stops[i];
    var cardState = ss.completed ? "completed" : (i === current ? "active" : (i < current ? "active" : "locked"));

    html += '<div class="stop-card ' + cardState + '" data-stop="' + i + '">';
    html += '<div class="stop-header" onclick="toggleCard(' + i + ')">';
    html += '<span class="stop-number">Clue ' + (i + 1) + '</span>';

    if (ss.completed) {
      html += '<span class="stop-status stop-status-complete">✔ Complete <span class="expand-arrow">&#x25BC;</span></span>';
    } else if (i === current) {
      html += '<span class="stop-status">✨ Active</span>';
    } else {
      html += '<span class="stop-status">\u{1F512}</span>';
    }
    html += "</div>";

    if (ss.completed) {
      html += '<div class="stop-body hidden">';
      html += '<div class="riddle-text completed-riddle">' + escapeHtml(stop.riddle) + '</div>';
      html += '<div class="location-reveal">';
      html += '<div class="location-name">' + escapeHtml(stop.location.name) + '</div>';
      html += '<div class="location-address">' + escapeHtml(stop.location.address) + '</div>';
      html += '<a class="maps-btn" href="' + getMapsUrl(stop.location.address) + '" target="_blank" rel="noopener">\u{1F4CD} Open in Maps</a>';
      html += "</div>";
      html += '<div class="challenge-section">';
      html += '<div class="challenge-title">Challenges</div>';
      for (var c = 0; c < stop.challenges.length; c++) {
        html += '<div class="challenge-item done">';
        html += '<div class="challenge-checkbox checked"></div>';
        html += '<span class="challenge-label">' + escapeHtml(stop.challenges[c]) + '</span>';
        html += "</div>";
      }
      if (stop.food) {
        html += '<div class="food-note">\u{1F37D}️ ' + escapeHtml(stop.food) + '</div>';
      }
      html += "</div>";
      html += "</div>";
    } else if (i === current) {
      html += '<div class="stop-body">';
      html += '<div class="riddle-text">' + escapeHtml(stop.riddle) + '</div>';

      if (!ss.revealed) {
        html += '<button class="reveal-btn" onclick="revealStop(' + i + ')">Reveal Location \u{1F50D}</button>';
      } else {
        html += '<div class="location-reveal">';
        html += '<div class="location-name">' + escapeHtml(stop.location.name) + '</div>';
        html += '<div class="location-address">' + escapeHtml(stop.location.address) + '</div>';
        html += '<a class="maps-btn" href="' + getMapsUrl(stop.location.address) + '" target="_blank" rel="noopener">\u{1F4CD} Open in Maps</a>';
        html += "</div>";

        html += '<div class="challenge-section">';
        html += '<div class="challenge-title">Challenges</div>';
        for (var c = 0; c < stop.challenges.length; c++) {
          var done = ss.challengesDone[c];
          html += '<div class="challenge-item' + (done ? " done" : "") + '" onclick="toggleChallenge(' + i + ',' + c + ')">';
          html += '<div class="challenge-checkbox' + (done ? " checked" : "") + '"></div>';
          html += '<span class="challenge-label">' + escapeHtml(stop.challenges[c]) + '</span>';
          html += "</div>";
        }
        if (stop.food) {
          html += '<div class="food-note">\u{1F37D}️ ' + escapeHtml(stop.food) + '</div>';
        }
        html += "</div>";

        html += '<button class="complete-btn" onclick="completeStop(' + i + ')">Complete &amp; Next →</button>';
      }
      html += '<div class="skip-link" onclick="skipStop(' + i + ')">Skip this stop</div>';
      html += "</div>";
    } else {
      html += '<div class="stop-body hidden"></div>';
    }

    html += "</div>";
  }

  container.innerHTML = html;
}

function renderFinale() {
  var container = document.getElementById("stopsContainer");
  var current = getCurrentStop();
  var allDone = current >= STOPS.length;

  var html = "";
  var cardState = state.finaleCompleted ? "completed" : (allDone ? "active" : "locked");

  html += '<div class="stop-card ' + cardState + '" data-stop="finale">';
  html += '<div class="stop-header"' + (state.finaleCompleted ? ' onclick="toggleFinaleCard()"' : '') + '>';
  html += '<span class="stop-number">Final Clue</span>';
  if (state.finaleCompleted) {
    html += '<span class="stop-status stop-status-complete">✔ Complete <span class="expand-arrow">&#x25BC;</span></span>';
  } else if (allDone) {
    html += '<span class="stop-status">✨ Active</span>';
  } else {
    html += '<span class="stop-status">\u{1F512}</span>';
  }
  html += "</div>";

  if (state.finaleCompleted) {
    html += '<div class="stop-body hidden">';
    html += '<div class="riddle-text completed-riddle">' + escapeHtml(FINALE.riddle) + '</div>';
    html += '<div class="location-reveal">';
    html += '<div class="location-name">' + escapeHtml(FINALE.location.name) + '</div>';
    html += '<div class="location-address">' + escapeHtml(FINALE.location.address) + '</div>';
    html += '<a class="maps-btn" href="' + getMapsUrl(FINALE.location.address) + '" target="_blank" rel="noopener">\u{1F4CD} Open in Maps</a>';
    html += "</div>";
    html += '<div class="challenge-section">';
    html += '<div class="challenge-title">Final Challenges!</div>';
    for (var fc = 0; fc < FINALE.challenges.length; fc++) {
      html += '<div class="challenge-item done">';
      html += '<div class="challenge-checkbox checked"></div>';
      html += '<span class="challenge-label">' + escapeHtml(FINALE.challenges[fc]) + '</span>';
      html += "</div>";
    }
    html += '<div class="food-note">\u{1F37D}️ ' + escapeHtml(FINALE.food) + '</div>';
    html += "</div>";
    html += "</div>";
  } else if (allDone) {
    html += '<div class="stop-body">';
    html += '<div class="riddle-text">' + escapeHtml(FINALE.riddle) + '</div>';

    if (!state.finaleRevealed) {
      html += '<div class="unscramble-section">';
      html += '<p style="font-family:var(--font-display);font-size:14px;color:var(--gold-dark);margin-bottom:12px;font-weight:600;">UNSCRAMBLE THE LETTERS</p>';
      html += '<div class="scrambled-tiles">';
      var collected = getCollectedLetters();
      var scrambled = SCRAMBLED_ORDER.map(function(idx) { return collected[idx]; });
      for (var t = 0; t < scrambled.length; t++) {
        html += '<div class="scrambled-tile">' + scrambled[t] + '</div>';
      }
      html += "</div>";
      html += '<div class="unscramble-input-wrap">';
      html += '<input type="text" class="unscramble-input" id="unscrambleInput" placeholder="Type the answer..." maxlength="12" oninput="checkUnscramble()">';
      html += "</div>";
      html += '<p class="unscramble-hint">Hint: It\'s a restaurant name!</p>';
      html += "</div>";
    } else {
      html += '<div class="location-reveal unscramble-success">';
      html += '<div class="location-name">' + escapeHtml(FINALE.location.name) + '</div>';
      html += '<div class="location-address">' + escapeHtml(FINALE.location.address) + '</div>';
      html += '<a class="maps-btn" href="' + getMapsUrl(FINALE.location.address) + '" target="_blank" rel="noopener">\u{1F4CD} Open in Maps</a>';
      html += "</div>";

      html += '<div class="challenge-section">';
      html += '<div class="challenge-title">Final Challenges!</div>';
      for (var fc = 0; fc < FINALE.challenges.length; fc++) {
        var fdone = state.finaleChallengesDone[fc];
        html += '<div class="challenge-item' + (fdone ? " done" : "") + '" onclick="toggleFinaleChallenge(' + fc + ')">';
        html += '<div class="challenge-checkbox' + (fdone ? " checked" : "") + '"></div>';
        html += '<span class="challenge-label">' + escapeHtml(FINALE.challenges[fc]) + '</span>';
        html += "</div>";
      }
      html += '<div class="food-note">\u{1F37D}️ ' + escapeHtml(FINALE.food) + '</div>';
      html += "</div>";

      html += '<button class="complete-btn" onclick="completeFinale()">Finish the Hunt! \u{1F389}</button>';
    }
    html += "</div>";
  } else {
    html += '<div class="stop-body hidden"></div>';
  }

  html += "</div>";

  container.innerHTML += html;
}

function renderBonus() {
  var container = document.getElementById("bonusContainer");
  var html = "";
  for (var b = 0; b < BONUS.length; b++) {
    var done = state.bonusDone[b];
    html += '<div class="challenge-item' + (done ? " done" : "") + '" onclick="toggleBonus(' + b + ')">';
    html += '<div class="challenge-checkbox' + (done ? " checked" : "") + '"></div>';
    html += '<span class="challenge-label">' + BONUS[b] + '</span>';
    html += "</div>";
  }
  container.innerHTML = html;
}

/* ===== ACTIONS ===== */
var pendingRevealIdx = null;

function revealStop(idx) {
  pendingRevealIdx = idx;
  document.getElementById("confirmReveal").classList.remove("hidden");
}

function confirmReveal() {
  if (pendingRevealIdx === null) return;
  var idx = pendingRevealIdx;
  pendingRevealIdx = null;
  document.getElementById("confirmReveal").classList.add("hidden");
  state.stops[idx].revealed = true;
  saveState();
  render();
  scrollToCard(idx);
}

function cancelReveal() {
  pendingRevealIdx = null;
  document.getElementById("confirmReveal").classList.add("hidden");
}

document.getElementById("confirmRevealYes").addEventListener("click", confirmReveal);
document.getElementById("confirmRevealNo").addEventListener("click", cancelReveal);

function toggleChallenge(stopIdx, challengeIdx) {
  state.stops[stopIdx].challengesDone[challengeIdx] = !state.stops[stopIdx].challengesDone[challengeIdx];
  saveState();
  render();
}

function completeStop(idx) {
  state.stops[idx].completed = true;
  saveState();
  render();
  var next = getCurrentStop();
  if (next < STOPS.length) {
    setTimeout(function() { scrollToCard(next); }, 300);
  } else {
    setTimeout(function() { scrollToFinale(); }, 300);
  }
}

function skipStop(idx) {
  state.stops[idx].revealed = true;
  state.stops[idx].completed = true;
  state.stops[idx].challengesDone = state.stops[idx].challengesDone.map(function() { return true; });
  saveState();
  render();
  var next = getCurrentStop();
  if (next < STOPS.length) {
    setTimeout(function() { scrollToCard(next); }, 300);
  } else {
    setTimeout(function() { scrollToFinale(); }, 300);
  }
}

function checkUnscramble() {
  var input = document.getElementById("unscrambleInput");
  if (!input) return;
  var val = input.value.trim().toUpperCase();
  if (val === "PICCOLINO") {
    state.finaleRevealed = true;
    saveState();
    render();
    scrollToFinale();
  }
}

function toggleFinaleChallenge(idx) {
  state.finaleChallengesDone[idx] = !state.finaleChallengesDone[idx];
  saveState();
  render();
}

function completeFinale() {
  state.finaleCompleted = true;
  saveState();
  render();
  triggerCelebration();
}

function toggleBonus(idx) {
  state.bonusDone[idx] = !state.bonusDone[idx];
  saveState();
  render();
}

function toggleCard(idx) {
  if (state.stops[idx].completed) {
    var card = document.querySelector('[data-stop="' + idx + '"]');
    if (!card) return;
    var body = card.querySelector(".stop-body");
    if (body) body.classList.toggle("hidden");
    var arrow = card.querySelector(".expand-arrow");
    if (arrow) arrow.classList.toggle("open");
  }
}

function toggleFinaleCard() {
  if (state.finaleCompleted) {
    var card = document.querySelector('[data-stop="finale"]');
    if (!card) return;
    var body = card.querySelector(".stop-body");
    if (body) body.classList.toggle("hidden");
    var arrow = card.querySelector(".expand-arrow");
    if (arrow) arrow.classList.toggle("open");
  }
}

/* ===== NAVIGATION ===== */
function switchTab(tab) {
  var sections = ["welcome", "itinerary", "hunt"];
  sections.forEach(function(s) {
    document.getElementById(s).style.display = s === tab ? "" : "none";
  });
  document.querySelectorAll(".tab-btn").forEach(function(btn) {
    btn.classList.toggle("active", btn.dataset.tab === tab);
  });
  window.location.hash = tab;
  window.scrollTo(0, 0);
}

document.querySelectorAll(".tab-btn").forEach(function(btn) {
  btn.addEventListener("click", function() {
    switchTab(this.dataset.tab);
  });
});

if (window.location.hash) {
  var h = window.location.hash.slice(1);
  if (["welcome", "itinerary", "hunt"].indexOf(h) >= 0) switchTab(h);
}

/* ===== SCROLL HELPERS ===== */
function scrollToCard(idx) {
  var card = document.querySelector('[data-stop="' + idx + '"]');
  if (card) card.scrollIntoView({ behavior: "smooth", block: "center" });
}

function scrollToFinale() {
  var card = document.querySelector('[data-stop="finale"]');
  if (card) card.scrollIntoView({ behavior: "smooth", block: "center" });
}

/* ===== CELEBRATION ===== */
function triggerCelebration() {
  document.getElementById("celebration").classList.remove("hidden");
  launchConfetti();
}

function closeCelebration() {
  document.getElementById("celebration").classList.add("hidden");
  document.querySelectorAll(".confetti-piece").forEach(function(el) { el.remove(); });
}

function launchConfetti() {
  var colors = ["#D4A853", "#FFE4EC", "#F8C8DC", "#4A7C2E", "#F0D78C", "#B8860B", "#FF69B4", "#FFD700"];
  for (var i = 0; i < 80; i++) {
    var piece = document.createElement("div");
    piece.className = "confetti-piece";
    piece.style.left = Math.random() * 100 + "vw";
    piece.style.backgroundColor = colors[Math.floor(Math.random() * colors.length)];
    piece.style.width = (Math.random() * 8 + 4) + "px";
    piece.style.height = (Math.random() * 8 + 4) + "px";
    piece.style.animationDuration = (Math.random() * 2 + 2) + "s";
    piece.style.animationDelay = (Math.random() * 2) + "s";
    if (Math.random() > 0.5) piece.style.borderRadius = "50%";
    document.body.appendChild(piece);
  }
  setTimeout(function() {
    document.querySelectorAll(".confetti-piece").forEach(function(el) { el.remove(); });
  }, 6000);
}

/* ===== SETTINGS ===== */
function toggleSettings() {
  document.getElementById("settingsMenu").classList.toggle("hidden");
}

function resetProgress() {
  if (confirm("Reset all scavenger hunt progress? This cannot be undone!")) {
    state = defaultState();
    saveState();
    render();
  }
}


/* ===== MAP ===== */
var huntMap = null;
var mapMarkers = [];
var mapRoute = null;
var mapOpen = false;

function toggleMap() {
  mapOpen = !mapOpen;
  var container = document.getElementById("mapContainer");
  var btn = document.getElementById("mapToggleBtn");
  container.classList.toggle("open", mapOpen);
  btn.classList.toggle("open", mapOpen);
  if (mapOpen) {
    if (!huntMap) {
      setTimeout(initMap, 100);
    } else {
      huntMap.invalidateSize();
      updateMapMarkers();
    }
  }
}

function initMap() {
  if (typeof L === "undefined") return;
  huntMap = L.map("huntMap", { zoomControl: true, scrollWheelZoom: true }).setView([53.9915, -1.537], 14);
  L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
    attribution: '© OpenStreetMap',
    maxZoom: 18
  }).addTo(huntMap);
  updateMapMarkers();
}

function goldIcon(mState) {
  if (mState === "completed") {
    return L.divIcon({
      className: "",
      html: '<svg width="24" height="32" viewBox="0 0 24 32" style="filter:drop-shadow(0 2px 3px rgba(0,0,0,0.3))"><line x1="5" y1="4" x2="5" y2="30" stroke="#B8860B" stroke-width="2" stroke-linecap="round"/><path d="M7 4 C7 4 20 6 18 10 C16 14 7 12 7 16" fill="#FF69B4" stroke="#e05595" stroke-width="0.5"/><circle cx="5" cy="3" r="2" fill="#FFD700"/></svg>',
      iconSize: [24, 32],
      iconAnchor: [5, 30]
    });
  }
  if (mState === "active") {
    return L.divIcon({
      className: "",
      html: '<div style="width:16px;height:16px;background:#D4A853;border:3px solid white;border-radius:50%;box-shadow:0 0 0 3px rgba(212,168,83,0.4),0 2px 6px rgba(0,0,0,0.3);animation:gentle-pulse 1.5s infinite;"></div>',
      iconSize: [16, 16],
      iconAnchor: [8, 8]
    });
  }
  return L.divIcon({
    className: "",
    html: '<div style="width:10px;height:10px;background:#ccc;border:2px solid white;border-radius:50%;box-shadow:0 2px 4px rgba(0,0,0,0.2);"></div>',
    iconSize: [10, 10],
    iconAnchor: [5, 5]
  });
}

function updateMapMarkers() {
  if (!huntMap) return;
  mapMarkers.forEach(function(m) { huntMap.removeLayer(m); });
  mapMarkers = [];
  if (mapRoute) { huntMap.removeLayer(mapRoute); mapRoute = null; }

  var current = getCurrentStop();
  var routeCoords = [];
  var allStops = STOPS.concat([{ location: FINALE.location, coords: FINALE.coords }]);
  var allState = state.stops.concat([{ revealed: state.finaleRevealed, completed: state.finaleCompleted }]);

  for (var i = 0; i < allStops.length; i++) {
    var s = allStops[i];
    var ss = allState[i];
    var mState = ss.completed ? "completed" : (i === current || (i === STOPS.length && current >= STOPS.length)) ? "active" : "locked";

    if (mState === "locked" && !ss.revealed) continue;

    var marker = L.marker(s.coords, { icon: goldIcon(mState) }).addTo(huntMap);
    marker.bindPopup("<b style='font-family:Playfair Display,serif'>" + s.location.name + "</b>");
    mapMarkers.push(marker);
    routeCoords.push(s.coords);
  }

  if (routeCoords.length > 1) {
    mapRoute = L.polyline(routeCoords, {
      color: "#D4A853", weight: 3,
      dashArray: "8, 12", opacity: 0.7
    }).addTo(huntMap);
  }

  if (routeCoords.length > 0) {
    huntMap.fitBounds(routeCoords, { padding: [30, 30], maxZoom: 15 });
  }
}

/* ===== HUNT PASSWORD ===== */
var HUNT_PASSWORD = "bingbangbood";
var HUNT_UNLOCK_KEY = "kats-hen-do-hunt-unlocked";

function isHuntUnlocked() {
  try { return localStorage.getItem(HUNT_UNLOCK_KEY) === "true"; } catch (e) { return false; }
}

function checkHuntPassword() {
  var input = document.getElementById("huntPasswordInput");
  var error = document.getElementById("huntLockError");
  if (input.value.trim().toLowerCase() === HUNT_PASSWORD) {
    try { localStorage.setItem(HUNT_UNLOCK_KEY, "true"); } catch (e) {}
    document.getElementById("huntLock").classList.add("hidden");
  } else {
    error.textContent = "Wrong password, try again!";
    input.classList.add("shake");
    setTimeout(function() { input.classList.remove("shake"); }, 400);
  }
}

document.getElementById("huntPasswordInput").addEventListener("keydown", function(e) {
  if (e.key === "Enter") checkHuntPassword();
});

if (isHuntUnlocked()) {
  document.getElementById("huntLock").classList.add("hidden");
}

/* ===== INIT ===== */
render();

if ("serviceWorker" in navigator) {
  navigator.serviceWorker.register("sw.js").catch(function() {});
}
