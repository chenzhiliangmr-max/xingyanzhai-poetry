const state = {
  data: null,
  poems: [],
  filtered: [],
  selectedSlug: "",
  category: "全部",
  query: "",
  musicPlaying: false
};

const els = {
  poemCount: document.querySelector("#poem-count"),
  categoryCount: document.querySelector("#category-count"),
  featured: document.querySelector("#featured-list"),
  catalog: document.querySelector("#catalog-list"),
  reader: document.querySelector("#poem-reader"),
  tabs: document.querySelector("#category-tabs"),
  search: document.querySelector("#search-input"),
  authorBio: document.querySelector("#author-bio"),
  musicToggles: document.querySelectorAll("[data-music-toggle]"),
  musicSelect: document.querySelector("[data-music-select]"),
  fontOptions: document.querySelectorAll("[data-font-option]")
};

const musicPresets = {
  guqin: {
    instrument: "guqin",
    compactLabel: "听琴",
    heroLabel: "听古琴",
    notes: [196, 220, 247, 294, 330, 392, 330, 294, 247, 220],
    bass: [98, 147, 110, 165],
    interval: 1450,
    melodyType: "triangle",
    bassType: "sine",
    melodyVolume: 0.066,
    bassVolume: 0.04,
    overtoneVolume: 0.034,
    masterVolume: 0.62,
    phrases: [
      {
        melody: [
          [196, 0, 1.55],
          [247, 0.58, 1.18, 0.75],
          [294, 1.18, 1.35, 0.85]
        ],
        bass: [[98, 0, 2.7]]
      },
      {
        melody: [
          [330, 0, 1.25],
          [294, 0.5, 1.35, 0.78],
          [247, 1.08, 1.55, 0.74]
        ],
        bass: [[147, 0, 2.4]]
      },
      {
        melody: [
          [220, 0, 1.45],
          [294, 0.64, 1.2, 0.72],
          [392, 1.22, 1.6, 0.65]
        ],
        bass: [[110, 0, 2.8]]
      }
    ]
  },
  xiao: {
    instrument: "xiao",
    compactLabel: "听箫",
    heroLabel: "听洞箫",
    notes: [147, 165, 196, 220, 247, 220, 196, 165],
    bass: [73.5, 98, 110, 82.4],
    interval: 1800,
    melodyType: "sine",
    bassType: "sine",
    melodyVolume: 0.088,
    bassVolume: 0.032,
    overtoneVolume: 0.02,
    masterVolume: 0.68,
    phrases: [
      {
        melody: [
          [147, 0, 1.9],
          [196, 0.75, 1.8, 0.78],
          [220, 1.45, 1.65, 0.72]
        ],
        bass: [[73.5, 0, 3.2]]
      },
      {
        melody: [
          [247, 0, 1.75],
          [220, 0.86, 1.85, 0.68],
          [196, 1.56, 1.9, 0.7]
        ],
        bass: [[98, 0, 3.1]]
      },
      {
        melody: [
          [165, 0, 1.8],
          [196, 0.82, 1.7, 0.78],
          [147, 1.62, 2.1, 0.74]
        ],
        bass: [[82.4, 0, 3.3]]
      }
    ]
  },
  pipa: {
    instrument: "pipa",
    compactLabel: "听琵琶",
    heroLabel: "听琵琶",
    notes: [330, 392, 440, 392, 330, 294, 330, 247, 294, 330],
    bass: [110, 147, 165, 196],
    interval: 1050,
    melodyType: "sawtooth",
    bassType: "triangle",
    melodyVolume: 0.036,
    bassVolume: 0.032,
    overtoneVolume: 0.02,
    masterVolume: 0.52,
    phrases: [
      {
        melody: [
          [330, 0, 0.42],
          [392, 0.22, 0.45, 0.86],
          [440, 0.48, 0.5, 0.75],
          [392, 0.78, 0.62, 0.72]
        ],
        bass: [[110, 0, 1.6]]
      },
      {
        melody: [
          [294, 0, 0.48],
          [330, 0.25, 0.5, 0.8],
          [247, 0.58, 0.58, 0.75],
          [294, 0.88, 0.7, 0.7]
        ],
        bass: [[147, 0, 1.55]]
      },
      {
        melody: [
          [392, 0, 0.4],
          [330, 0.2, 0.48, 0.78],
          [294, 0.48, 0.56, 0.72],
          [247, 0.84, 0.75, 0.68]
        ],
        bass: [[165, 0, 1.6]]
      }
    ]
  }
};

musicPresets.gaoshan = {
  instrument: "guqin",
  compactLabel: "聽高山",
  heroLabel: "聽高山流水",
  audioSrc: "assets/music/gaoshan-liushui.mp3",
  interval: musicPresets.guqin.interval,
  melodyType: musicPresets.guqin.melodyType,
  bassType: musicPresets.guqin.bassType,
  melodyVolume: musicPresets.guqin.melodyVolume,
  bassVolume: musicPresets.guqin.bassVolume,
  overtoneVolume: musicPresets.guqin.overtoneVolume,
  masterVolume: 0.78,
  phrases: musicPresets.guqin.phrases
};

musicPresets.yuzhou = {
  instrument: "guzheng",
  compactLabel: "聽漁舟",
  heroLabel: "聽漁舟唱晚",
  audioSrc: "assets/music/yuzhou-changwan.mp3",
  interval: musicPresets.pipa.interval,
  melodyType: "triangle",
  bassType: musicPresets.pipa.bassType,
  melodyVolume: musicPresets.pipa.melodyVolume,
  bassVolume: musicPresets.pipa.bassVolume,
  overtoneVolume: musicPresets.pipa.overtoneVolume,
  masterVolume: 0.74,
  phrases: musicPresets.pipa.phrases
};

musicPresets.pingsha = {
  instrument: "xiao",
  compactLabel: "聽平沙",
  heroLabel: "聽平沙落雁",
  audioSrc: "assets/music/pingsha-luoyan.mp3",
  interval: musicPresets.xiao.interval,
  melodyType: musicPresets.xiao.melodyType,
  bassType: musicPresets.xiao.bassType,
  melodyVolume: musicPresets.xiao.melodyVolume,
  bassVolume: musicPresets.xiao.bassVolume,
  overtoneVolume: musicPresets.xiao.overtoneVolume,
  masterVolume: 0.8,
  phrases: musicPresets.xiao.phrases
};

const music = {
  context: null,
  master: null,
  timers: [],
  step: 0,
  preset: "gaoshan",
  audio: null,
  usingAudioFile: false
};

function normalize(text) {
  const pairs = {
    來: "来",
    峽: "峡",
    聖: "圣",
    師: "师",
    蘇: "苏",
    攬: "揽",
    勝: "胜",
    鼓: "鼓",
    媽: "妈",
    祖: "祖",
    奧: "奥",
    運: "运",
    齋: "斋",
    硯: "砚",
    詩: "诗",
    詞: "词",
    島: "岛",
    國: "国",
    華: "华",
    閩: "闽",
    壽: "寿",
    鄉: "乡",
    樓: "楼",
    臺: "台",
    台: "台",
    紀: "纪",
    念: "念",
    陳: "陈",
    義: "义",
    慶: "庆"
  };
  return String(text ?? "")
    .replace(/[來峽聖師蘇攬勝媽奧運齋硯詩詞島國華閩壽鄉樓臺紀陳義慶]/g, (char) => pairs[char] ?? char)
    .toLocaleLowerCase("zh-Hans-CN");
}

function excerpt(poem, count = 4) {
  return poem.body.filter(Boolean).slice(0, count).join("\n");
}

function setHash(slug) {
  if (!slug) return;
  history.replaceState(null, "", `#${slug}`);
}

function selectPoem(slug, updateHash = true) {
  const poem = state.poems.find((item) => item.slug === slug) ?? state.filtered[0] ?? state.poems[0];
  if (!poem) return;
  state.selectedSlug = poem.slug;
  if (updateHash) setHash(poem.slug);
  renderCatalog();
  renderReader(poem);
}

function createMusicContext() {
  if (music.context) return;
  const AudioContext = window.AudioContext || window.webkitAudioContext;
  if (!AudioContext) return;

  music.context = new AudioContext();
  music.master = music.context.createGain();
  music.master.gain.value = 0;
  music.master.connect(music.context.destination);
}

function envelopeGain(gain, instrument, start, duration, volume) {
  gain.gain.setValueAtTime(0.0001, start);
  if (instrument === "xiao") {
    gain.gain.exponentialRampToValueAtTime(volume, start + 0.28);
    gain.gain.setValueAtTime(volume * 0.88, start + duration * 0.62);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
    return;
  }
  if (instrument === "pipa") {
    gain.gain.exponentialRampToValueAtTime(volume, start + 0.018);
    gain.gain.exponentialRampToValueAtTime(volume * 0.28, start + duration * 0.22);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
    return;
  }
  gain.gain.exponentialRampToValueAtTime(volume, start + 0.035);
  gain.gain.exponentialRampToValueAtTime(volume * 0.36, start + duration * 0.42);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
}

function filterTone(filter, instrument, start, duration) {
  filter.type = instrument === "xiao" ? "bandpass" : "lowpass";
  filter.Q.value = instrument === "xiao" ? 4.2 : instrument === "pipa" ? 1.6 : 0.9;
  const startFreq = instrument === "pipa" ? 2600 : instrument === "xiao" ? 820 : 1500;
  const endFreq = instrument === "pipa" ? 1100 : instrument === "xiao" ? 720 : 760;
  filter.frequency.setValueAtTime(startFreq, start);
  filter.frequency.exponentialRampToValueAtTime(endFreq, start + duration);
}

function playTone(frequency, start, duration, volume, type = "triangle", instrument = "guqin") {
  const context = music.context;
  if (!context || !music.master) return;

  const oscillator = context.createOscillator();
  const gain = context.createGain();
  const filter = context.createBiquadFilter();

  oscillator.type = type;
  oscillator.frequency.setValueAtTime(frequency, start);
  const drift = instrument === "xiao" ? 1.008 : instrument === "pipa" ? 0.986 : 0.992;
  oscillator.frequency.exponentialRampToValueAtTime(frequency * drift, start + duration);

  filterTone(filter, instrument, start, duration);
  envelopeGain(gain, instrument, start, duration, volume);

  oscillator.connect(filter);
  filter.connect(gain);
  gain.connect(music.master);
  oscillator.start(start);
  oscillator.stop(start + duration + 0.05);
}

function playInstrumentTone(frequency, start, duration, volume, type, instrument) {
  playTone(frequency, start, duration, volume, type, instrument);

  if (instrument === "guqin") {
    playTone(frequency * 2, start + 0.012, duration * 0.72, volume * 0.22, "sine", instrument);
    playTone(frequency * 3, start + 0.018, duration * 0.42, volume * 0.1, "sine", instrument);
  }

  if (instrument === "xiao") {
    playTone(frequency * 1.012, start + 0.18, duration * 0.86, volume * 0.18, "sine", instrument);
    playTone(frequency * 0.994, start + 0.36, duration * 0.62, volume * 0.1, "sine", instrument);
  }

  if (instrument === "pipa") {
    playTone(frequency * 1.006, start + 0.055, duration * 0.82, volume * 0.48, "triangle", instrument);
    playTone(frequency * 2, start + 0.012, duration * 0.38, volume * 0.16, "sine", instrument);
  }
}

function schedulePhrase() {
  if (!state.musicPlaying || !music.context) return;

  const preset = musicPresets[music.preset];
  const now = music.context.currentTime + 0.04;
  const phrase = preset.phrases[music.step % preset.phrases.length];

  phrase.melody.forEach(([frequency, offset, duration, accent = 1]) => {
    playInstrumentTone(frequency, now + offset, duration, preset.melodyVolume * accent, preset.melodyType, preset.instrument);
  });
  phrase.bass.forEach(([frequency, offset, duration, accent = 1]) => {
    playInstrumentTone(frequency, now + offset, duration, preset.bassVolume * accent, preset.bassType, preset.instrument);
  });

  const lastMelody = phrase.melody[phrase.melody.length - 1];
  if (music.step % 2 === 1 && lastMelody) {
    playInstrumentTone(lastMelody[0] * 1.5, now + lastMelody[1] + 0.3, 1.05, preset.overtoneVolume, "sine", preset.instrument);
  }

  music.step += 1;
}

function setMusicButtonState() {
  const preset = musicPresets[music.preset];
  els.musicToggles.forEach((button) => {
    button.setAttribute("aria-pressed", String(state.musicPlaying));
    button.textContent = state.musicPlaying
      ? button.classList.contains("compact")
        ? "停乐"
        : "暂停古乐"
      : button.classList.contains("compact")
        ? preset.compactLabel
        : preset.heroLabel;
  });
}

function startMusicLoop() {
  music.timers.forEach((timer) => window.clearInterval(timer));
  music.timers = [];
  stopAudioFile();
  music.step = 0;
  schedulePhrase();
  music.timers.push(window.setInterval(schedulePhrase, musicPresets[music.preset].interval));
}

function stopAudioFile() {
  if (!music.audio) return;
  music.audio.pause();
  music.audio.currentTime = 0;
  music.audio = null;
  music.usingAudioFile = false;
}

function tryPlayAudioFile(preset) {
  stopAudioFile();
  if (!preset.audioSrc) return false;

  const audio = new Audio(preset.audioSrc);
  audio.loop = true;
  audio.volume = Math.min(1, preset.masterVolume);
  audio.addEventListener("error", () => {
    if (!state.musicPlaying) return;
    music.usingAudioFile = false;
    startMusicLoop();
  }, { once: true });

  music.audio = audio;
  music.usingAudioFile = true;
  audio.play().catch(() => {
    if (!state.musicPlaying) return;
    music.usingAudioFile = false;
    startMusicLoop();
  });
  return true;
}

function setMusicPreset(presetName) {
  const legacyPresets = { guqin: "gaoshan", xiao: "pingsha", pipa: "yuzhou" };
  const resolvedName = legacyPresets[presetName] ?? presetName;
  music.preset = musicPresets[resolvedName] ? resolvedName : "gaoshan";
  window.localStorage.setItem("xingyanzhai-music", music.preset);
  if (els.musicSelect) els.musicSelect.value = music.preset;
  setMusicButtonState();
  if (state.musicPlaying) {
    music.timers.forEach((timer) => window.clearInterval(timer));
    music.timers = [];
    if (music.context && music.master) {
      const now = music.context.currentTime;
      music.master.gain.cancelScheduledValues(now);
      music.master.gain.setValueAtTime(music.master.gain.value, now);
      music.master.gain.linearRampToValueAtTime(musicPresets[music.preset].masterVolume, now + 0.45);
    }
    tryPlayAudioFile(musicPresets[music.preset]) || startMusicLoop();
  }
}

function collectionLabel(poem) {
  return poem.sourceType === "appendix" ? "附录诗作" : "卷中诗作";
}

function setFontChoice(fontName) {
  const nextFont = ["fangsong", "ming", "kai-song"].includes(fontName) ? fontName : "fangsong";
  document.body.dataset.font = nextFont;
  window.localStorage.setItem("xingyanzhai-font", nextFont);
  els.fontOptions.forEach((button) => {
    button.setAttribute("aria-pressed", String(button.dataset.fontOption === nextFont));
  });
}

async function toggleMusic() {
  createMusicContext();
  if (!music.context || !music.master) return;

  if (music.context.state === "suspended") await music.context.resume();

  state.musicPlaying = !state.musicPlaying;
  const now = music.context.currentTime;
  music.master.gain.cancelScheduledValues(now);
  music.master.gain.setValueAtTime(music.master.gain.value, now);

  if (state.musicPlaying) {
    music.master.gain.linearRampToValueAtTime(musicPresets[music.preset].masterVolume, now + 0.8);
    tryPlayAudioFile(musicPresets[music.preset]) || startMusicLoop();
  } else {
    music.master.gain.linearRampToValueAtTime(0, now + 0.5);
    music.timers.forEach((timer) => window.clearInterval(timer));
    music.timers = [];
    stopAudioFile();
  }

  setMusicButtonState();
}

function filterPoems() {
  const query = normalize(state.query.trim());
  state.filtered = state.poems.filter((poem) => {
    const categoryMatch = state.category === "全部" || poem.category === state.category;
    const haystack = normalize(`${poem.title}\n${poem.subtitle}\n${poem.category}\n${poem.source}\n${poem.body.join("\n")}\n${poem.notes.join("\n")}`);
    return categoryMatch && (!query || haystack.includes(query));
  });
}

function renderFeatured() {
  const picks = ["迎來海西面貌新", "鼓山吟草", "姑苏揽胜"]
    .map((title) => state.poems.find((poem) => poem.title.includes(title) || poem.source.includes(title)))
    .filter(Boolean);
  const fallback = state.poems.slice(0, 3);
  const featured = picks.length === 3 ? picks : fallback;

  els.featured.innerHTML = featured
    .map(
      (poem) => `
        <button class="poem-card" type="button" data-slug="${poem.slug}">
          <h3>${poem.title}</h3>
          <p>${excerpt(poem, 4)}</p>
        </button>
      `
    )
    .join("");

  els.featured.querySelectorAll("button").forEach((button) => {
    button.addEventListener("click", () => {
      selectPoem(button.dataset.slug);
      document.querySelector("#catalog").scrollIntoView({ behavior: "smooth" });
    });
  });
}

function renderTabs() {
  const categories = ["全部", ...state.data.meta.categories];
  els.tabs.innerHTML = categories
    .map((category) => {
      const count = category === "全部" ? state.poems.length : state.poems.filter((poem) => poem.category === category).length;
      return `<button class="tab ${category === state.category ? "active" : ""}" type="button" data-category="${category}">${category} ${count}</button>`;
    })
    .join("");

  els.tabs.querySelectorAll("button").forEach((button) => {
    button.addEventListener("click", () => {
      state.category = button.dataset.category;
      filterPoems();
      renderTabs();
      renderCatalog();
      selectPoem(state.filtered[0]?.slug ?? state.poems[0]?.slug);
    });
  });
}

function renderCatalog() {
  if (!state.filtered.length) {
    els.catalog.innerHTML = '<p class="catalog-empty">未找到相合诗作</p>';
    return;
  }

  els.catalog.innerHTML = state.filtered
    .map(
      (poem) => `
        <button class="catalog-item ${poem.slug === state.selectedSlug ? "active" : ""}" type="button" data-slug="${poem.slug}">
          <span>${poem.order}. ${poem.title}</span>
          <small>${poem.category}</small>
        </button>
      `
    )
    .join("");

  els.catalog.querySelectorAll("button").forEach((button) => {
    button.addEventListener("click", () => selectPoem(button.dataset.slug));
  });
}

function renderReader(poem) {
  const currentIndex = state.poems.findIndex((item) => item.slug === poem.slug);
  const prev = state.poems[currentIndex - 1];
  const next = state.poems[currentIndex + 1];

  els.reader.innerHTML = `
    <div class="reader-meta">
      <span class="badge">${poem.category}</span>
      <span>第 ${poem.order} 首</span>
      <span>${collectionLabel(poem)}</span>
    </div>
    <h3>${poem.title}</h3>
    ${poem.subtitle ? `<p class="reader-subtitle">${poem.subtitle}</p>` : ""}
    <div class="poem-body">${poem.body.join("\n")}</div>
    ${
      poem.notes.length
        ? `<div class="poem-notes">${poem.notes.map((note) => `<p>${note}</p>`).join("")}</div>`
        : ""
    }
    <div class="reader-actions">
      <button type="button" data-nav="${prev?.slug ?? ""}" ${prev ? "" : "disabled"}>上一篇</button>
      <button type="button" data-nav="${next?.slug ?? ""}" ${next ? "" : "disabled"}>下一篇</button>
    </div>
  `;

  els.reader.querySelectorAll("[data-nav]").forEach((button) => {
    button.addEventListener("click", () => {
      if (button.dataset.nav) selectPoem(button.dataset.nav);
    });
  });
}

async function init() {
  const response = await fetch("data/poems.json");
  state.data = await response.json();
  state.poems = state.data.poems;
  state.filtered = state.poems;

  els.poemCount.textContent = state.poems.length;
  els.categoryCount.textContent = state.data.meta.categories.length;
  els.authorBio.textContent = state.data.author.bio;

  renderFeatured();
  renderTabs();
  filterPoems();
  const hashSlug = location.hash.replace("#", "");
  selectPoem(state.poems.find((poem) => poem.slug === hashSlug)?.slug ?? state.poems[0]?.slug, false);

  els.search.addEventListener("input", (event) => {
    state.query = event.target.value;
    filterPoems();
    renderCatalog();
    if (!state.filtered.some((poem) => poem.slug === state.selectedSlug)) {
      selectPoem(state.filtered[0]?.slug ?? state.poems[0]?.slug);
    }
  });

  els.musicToggles.forEach((button) => {
    button.addEventListener("click", toggleMusic);
  });
  els.musicSelect?.addEventListener("change", (event) => setMusicPreset(event.target.value));
  setMusicPreset(window.localStorage.getItem("xingyanzhai-music"));

  els.fontOptions.forEach((button) => {
    button.addEventListener("click", () => setFontChoice(button.dataset.fontOption));
  });
  setFontChoice(window.localStorage.getItem("xingyanzhai-font"));
}

init().catch((error) => {
  els.reader.innerHTML = `<p>诗集载入失败：${error.message}</p>`;
});
