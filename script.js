let loadout = [];

/* =========================
   STARTUP
========================= */
window.onload = function () {

  const saved = localStorage.getItem("loadout");
  if (saved) loadout = JSON.parse(saved);

  const params = new URLSearchParams(window.location.search);
  const shared = params.get("data");

  if (shared) {
    try {
      loadout = JSON.parse(atob(shared));
    } catch (e) {
      loadout = [];
    }
  }

  render();
};

/* =========================
   ADD ITEM
========================= */
function addItem() {
  const weapon = document.getElementById("weapon").value;

  if (loadout.length >= 5) {
    alert("Max 5 items!");
    return;
  }

  loadout.push({
    name: weapon,
    rarity: "Common"
  });

  save();
  render();
}

/* =========================
   REMOVE
========================= */
function removeItem(index) {
  loadout.splice(index, 1);
  save();
  render();
}

/* =========================
   CLEAR
========================= */
function clearLoadout() {
  loadout = [];
  save();
  render();
}

/* =========================
   SAVE
========================= */
function save() {
  localStorage.setItem("loadout", JSON.stringify(loadout));
}

/* =========================
   🎲 GENERATOR
========================= */
function randomLoadout() {

  const pool = [
    { name: "Shotgun", rarity: "Epic", w: 4 },
    { name: "AR", rarity: "Rare", w: 6 },
    { name: "Sniper", rarity: "Legendary", w: 2 },
    { name: "SMG", rarity: "Common", w: 7 },
    { name: "Pistol", rarity: "Common", w: 5 }
  ];

  loadout = [];
  let used = {};

  for (let i = 0; i < 5; i++) {

    let total = 0;
    for (let item of pool) total += item.w;

    let r = Math.random() * total;

    for (let item of pool) {

      if (r < item.w) {

        if (used[item.name] && used[item.name] >= 2) break;

        loadout.push({
          name: item.name,
          rarity: item.rarity
        });

        used[item.name] = (used[item.name] || 0) + 1;

        break;
      }

      r -= item.w;
    }
  }

  save();
  render();
}

/* =========================
   📊 SCORE
========================= */
function getScore() {
  let score = 0;

  for (let item of loadout) {
    if (item.rarity === "Common") score += 10;
    if (item.rarity === "Rare") score += 20;
    if (item.rarity === "Epic") score += 35;
    if (item.rarity === "Legendary") score += 50;
  }

  return score;
}

/* =========================
   🏆 TIER
========================= */
function getTier(score) {
  if (score >= 180) return "S";
  if (score >= 140) return "A";
  if (score >= 100) return "B";
  if (score >= 60) return "C";
  return "D";
}

/* =========================
   ⭐ BEST ITEM
========================= */
function getBestItem() {

  let best = null;
  let bestValue = -1;

  for (let item of loadout) {

    let value = 0;

    if (item.rarity === "Common") value = 10;
    if (item.rarity === "Rare") value = 20;
    if (item.rarity === "Epic") value = 35;
    if (item.rarity === "Legendary") value = 50;

    if (value > bestValue) {
      bestValue = value;
      best = item;
    }
  }

  return best;
}

/* =========================
   📤 SHARE
========================= */
function shareLoadout() {

  if (loadout.length === 0) {
    alert("Nothing to share!");
    return;
  }

  let url =
    window.location.origin +
    window.location.pathname +
    "?data=" +
    btoa(JSON.stringify(loadout));

  navigator.clipboard.writeText(url);

  alert("Link copied!");
}

/* =========================
   🎨 RENDER
========================= */
function render() {

  const list = document.getElementById("list");
  list.innerHTML = "";

  if (loadout.length === 0) {
    list.innerHTML = "No loadout yet";
    return;
  }

  let score = getScore();
  let tier = getTier(score);
  let best = getBestItem();

  list.innerHTML =
    "<p><b>Score:</b> " + score + "</p>" +
    "<p><b>Rank:</b> " + tier + " Tier</p>" +
    "<p><b>Best:</b> " + (best ? best.name : "None") + "</p>";

  for (let i = 0; i < loadout.length; i++) {

    let item = loadout[i];

    let li = document.createElement("li");

    li.className = "card " + item.rarity.toLowerCase();

    // highlight best item
    if (best && item.name === best.name) {
      li.style.border = "2px solid gold";
      li.style.boxShadow = "0 0 10px gold";
      li.innerHTML =
        "<b>" + item.name + " ⭐ BEST</b><br><small>" + item.rarity + "</small>";
    } else {
      li.innerHTML =
        "<b>" + item.name + "</b><br><small>" + item.rarity + "</small>";
    }

    li.onclick = function () {
      removeItem(i);
    };

    list.appendChild(li);
  }
}