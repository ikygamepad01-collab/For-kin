const PIN_CODE = "aden";
const STORAGE_KEY = "tulip_pot_two_notes_v1";

const DEFAULT_NOTE_1 =
  "happy holiday dan semangat buat besok ujian nya, btw maaf ya beberapa bulan lalu suka cuekin kamu, marahin kamu sekarang aku sadar kalo aku ga layak untuk mu karna sifat ku kyk gitu andai kita bisa mengulang dari awal lg kalo kamu mau jadi ku akan tetap stay disini menunggu hati mu terbuka lagi kalo nggak juga gpp :)";
const DEFAULT_NOTE_2 =
  ":b ku bikin ini cmn biar hubungan teman kita ga asing aja";

const DEFAULT_PLANTS = [
  { seed: "🌱", sprout: "🌿", bloom: "🌷", label: "Tulip", stage: 0 }
];

const pinView = document.getElementById("pin-view");
const bucketView = document.getElementById("bucket-view");
const pinForm = document.getElementById("pin-form");
const pinInput = document.getElementById("pin-input");
const pinMsg = document.getElementById("pin-msg");

const bucketWrap = document.querySelector(".bucket-wrap");
const bucketFlowers = document.getElementById("bucket-flowers");
const waterEffect = document.getElementById("water-effect");
const waterBtn = document.getElementById("water-btn");
const summaryList = document.getElementById("summary-list");
const seedButtons = document.querySelectorAll("button[data-bloom]");
const resetBtn = document.getElementById("reset-btn");

const copyLinkBtn = document.getElementById("copy-link-btn");
const saveMsg = document.getElementById("save-msg");
const bloomMessageCard = document.getElementById("bloom-message-card");
const bloomMessage1 = document.getElementById("bloom-message-1");
const bloomMessage2 = document.getElementById("bloom-message-2");

let plants = DEFAULT_PLANTS.map((p) => ({ ...p }));
let note1 = DEFAULT_NOTE_1;
let note2 = DEFAULT_NOTE_2;
let waterTimer = null;

function createPlantFromBloom(bloomEmoji, customLabel) {
  const presets = {
    "🌷": { seed: "🌱", sprout: "🌿", bloom: "🌷", label: "Tulip" },
    "🍓": { seed: "🍓", sprout: "🍓", bloom: "🍓", label: "Stroberi" },
    "🎀": { seed: "🎀", sprout: "🎀", bloom: "🎀", label: "Pita" }
  };
  const chosen = presets[bloomEmoji] || {
    seed: "🌱",
    sprout: "🌿",
    bloom: "🌷",
    label: customLabel || "Tulip"
  };
  return { ...chosen, stage: 0 };
}

function getStageVisual(plant) {
  if (plant.stage <= 0) {
    return { icon: plant.seed, text: "Bibit" };
  }
  if (plant.stage === 1) {
    return { icon: plant.sprout, text: "Tumbuh" };
  }
  return { icon: plant.bloom, text: "Mekar" };
}

function hasAnyBloomed() {
  return plants.some((p) => p.stage >= 2);
}

function loadData() {
  const params = new URLSearchParams(window.location.search);
  const urlNote1 = params.get("note1") || params.get("note");
  const urlNote2 = params.get("note2");
  const urlItems = params.get("items");

  if (urlNote1 || urlNote2 || urlItems) {
    if (urlNote1 && urlNote1.trim()) note1 = urlNote1.trim();
    if (urlNote2 && urlNote2.trim()) note2 = urlNote2.trim();
    if (urlItems) {
      const parsed = urlItems.split(",").filter(Boolean).map((entry) => {
        const [emoji, stageStr] = entry.split(":");
        const p = createPlantFromBloom(emoji);
        const st = Number(stageStr);
        p.stage = Number.isFinite(st) ? Math.max(0, Math.min(2, st)) : 0;
        return p;
      });
      if (parsed.length) plants = parsed;
    }
    saveData();
  } else {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed.plants)) {
          plants = parsed.plants.map((p) => ({
            seed: p.seed || "🌱",
            sprout: p.sprout || "🌿",
            bloom: p.bloom || "🌷",
            label: p.label || "Tulip",
            stage: Math.max(0, Math.min(2, Number(p.stage) || 0))
          }));
        }
        if (typeof parsed.note1 === "string" && parsed.note1.trim()) {
          note1 = parsed.note1;
        }
        if (typeof parsed.note2 === "string" && parsed.note2.trim()) {
          note2 = parsed.note2;
        }
      }
    } catch (e) {
      console.error(e);
    }
  }
}

function saveData() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ plants, note1, note2 }));
  } catch (e) {
    console.error(e);
  }
}

function showSaveNotice(text) {
  saveMsg.textContent = text;
  setTimeout(() => {
    if (saveMsg.textContent === text) saveMsg.textContent = "";
  }, 2400);
}

function triggerWaterSplash() {
  clearTimeout(waterTimer);
  waterEffect.classList.remove("hidden", "active");
  bucketWrap.classList.remove("watering");

  void waterEffect.offsetWidth;

  waterEffect.classList.add("active");
  bucketWrap.classList.add("watering");

  waterTimer = setTimeout(() => {
    waterEffect.classList.remove("active");
    waterEffect.classList.add("hidden");
    bucketWrap.classList.remove("watering");
  }, 1250);
}

function renderBloomMessages() {
  if (hasAnyBloomed()) {
    bloomMessage1.textContent = `"${note1}"`;
    bloomMessage2.textContent = `"${note2}"`;
    bloomMessageCard.classList.remove("hidden");
  } else {
    bloomMessageCard.classList.add("hidden");
  }
}

function renderAll() {
  bucketFlowers.innerHTML = "";
  summaryList.innerHTML = "";

  if (plants.length === 0) {
    bucketFlowers.innerHTML = '<span class="muted">Pot kosong. Tambah bibit tulip lalu klik Siram.</span>';
  } else {
    plants.forEach((plant, idx) => {
      const visual = getStageVisual(plant);

      const slot = document.createElement("div");
      slot.className = `plant-slot stage-${plant.stage}`;
      slot.title = `${plant.label} (${visual.text}) — klik untuk hapus`;

      const iconEl = document.createElement("span");
      iconEl.className = "plant-emoji";
      iconEl.textContent = visual.icon;

      const tagEl = document.createElement("span");
      tagEl.className = "stage-tag";
      tagEl.textContent = visual.text;

      slot.appendChild(iconEl);
      slot.appendChild(tagEl);

      slot.addEventListener("click", () => {
        plants.splice(idx, 1);
        saveData();
        renderAll();
      });

      bucketFlowers.appendChild(slot);
    });

    const totals = {};
    plants.forEach((plant) => {
      const visual = getStageVisual(plant);
      const key = `${visual.icon} ${plant.label} (${visual.text})`;
      totals[key] = (totals[key] || 0) + 1;
    });

    Object.entries(totals).forEach(([key, count]) => {
      const li = document.createElement("li");
      li.textContent = `${key} x${count}`;
      summaryList.appendChild(li);
    });
  }

  renderBloomMessages();
}

pinForm.addEventListener("submit", (e) => {
  e.preventDefault();
  const guess = pinInput.value.trim().toLowerCase();

  if (guess === PIN_CODE) {
    pinView.classList.add("hidden");
    bucketView.classList.remove("hidden");
    loadData();
    renderAll();
  } else {
    pinInput.value = "";
    pinMsg.textContent = "PIN belum cocok, coba lagi.";
    pinInput.focus();
  }
});

seedButtons.forEach((btn) => {
  btn.addEventListener("click", () => {
    const newPlant = createPlantFromBloom(btn.dataset.bloom, btn.dataset.label);
    plants.push(newPlant);
    saveData();
    renderAll();
  });
});

waterBtn.addEventListener("click", () => {
  if (plants.length === 0) {
    showSaveNotice("Tambahkan bibit dulu sebelum menyiram.");
    return;
  }

  triggerWaterSplash();
  plants = plants.map((p) => ({
    ...p,
    stage: Math.min(2, p.stage + 1)
  }));
  saveData();
  renderAll();

  if (hasAnyBloomed()) {
    showSaveNotice("Bunga mekar dan pesannya muncul.");
  } else {
    showSaveNotice("Disiram! Bibit mulai tumbuh.");
  }
});

resetBtn.addEventListener("click", () => {
  plants = [];
  saveData();
  renderAll();
});

copyLinkBtn.addEventListener("click", async () => {
  saveData();
  renderAll();

  const shareUrl = new URL(window.location.origin + window.location.pathname);
  shareUrl.searchParams.set("note1", note1);
  shareUrl.searchParams.set("note2", note2);
  if (plants.length) {
    shareUrl.searchParams.set("items", plants.map((p) => `${p.bloom}:${p.stage}`).join(","));
  }

  try {
    await navigator.clipboard.writeText(shareUrl.toString());
    showSaveNotice("Link tersalin.");
  } catch {
    prompt("Salin link ini:", shareUrl.toString());
  }
});
