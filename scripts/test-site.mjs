import fs from "node:fs";

const data = JSON.parse(fs.readFileSync("data/poems.json", "utf8"));
const requiredTitles = ["迎來海西面貌新", "姑苏揽胜", "鼓山吟草"];
const haystack = data.poems.map((poem) => `${poem.title}\n${poem.source}\n${poem.body.join("\n")}`).join("\n");

if (data.meta.source.includes("醒砚斋吟草-简写.docx")) {
  throw new Error("Duplicate simplified source was imported.");
}

if (data.meta.excludedSources.includes("醒砚斋吟草-简写.docx") === false) {
  throw new Error("Excluded source is not recorded.");
}

for (const title of requiredTitles) {
  if (!haystack.includes(title)) {
    throw new Error(`Missing expected content: ${title}`);
  }
}

for (const term of ["鼓山", "妈祖", "奥运"]) {
  const traditionalFallbacks = { 妈祖: "媽祖", 奥运: "奧運" };
  if (!haystack.includes(term) && !haystack.includes(traditionalFallbacks[term] ?? term)) {
    throw new Error(`Search fixture term not found in content: ${term}`);
  }
}

if (data.poems.some((poem) => /^作者[:：]/.test(poem.title))) {
  throw new Error("Author byline was imported as a poem title.");
}

if (!fs.existsSync("index.html") || !fs.existsSync("styles.css") || !fs.existsSync("app.js")) {
  throw new Error("Site files are missing.");
}

const html = fs.readFileSync("index.html", "utf8");
const app = fs.readFileSync("app.js", "utf8");
if (!html.includes("data-music-toggle") || !html.includes("data-music-select") || !app.includes("AudioContext") || !app.includes("toggleMusic")) {
  throw new Error("Background music controls are missing.");
}
for (const musicOption of ['value="gaoshan"', 'value="yuzhou"', 'value="pingsha"']) {
  if (!html.includes(musicOption)) throw new Error(`Missing music option: ${musicOption}`);
}
if (!app.includes("musicPresets") || !app.includes("setMusicPreset") || !app.includes("xingyanzhai-music")) {
  throw new Error("Music preset behavior is missing.");
}
if (!app.includes("phrases") || !app.includes("phrase.melody")) {
  throw new Error("Richer music phrases are missing.");
}
for (const instrument of ['instrument: "guqin"', 'instrument: "xiao"', 'audioSrc: "assets/music/gaoshan-liushui.mp3"']) {
  if (!app.includes(instrument)) throw new Error(`Missing instrument-specific music: ${instrument}`);
}
if (!app.includes("playInstrumentTone") || !app.includes("envelopeGain") || !app.includes("filterTone")) {
  throw new Error("Instrument timbre behavior is missing.");
}
if (!app.includes("tryPlayAudioFile") || !app.includes("stopAudioFile")) {
  throw new Error("Real audio playback behavior is missing.");
}

const css = fs.readFileSync("styles.css", "utf8");
for (const fontOption of ['data-font-option="fangsong"', 'data-font-option="ming"', 'data-font-option="kai-song"']) {
  if (!html.includes(fontOption)) throw new Error(`Missing font option: ${fontOption}`);
}
if (!css.includes('body[data-font="ming"]') || !css.includes('body[data-font="kai-song"]')) {
  throw new Error("Font preview themes are missing.");
}
if (!css.includes("justify-content: center") || !css.includes("width: max-content")) {
  throw new Error("Featured poem card centering styles are missing.");
}
if (!app.includes("setFontChoice") || !app.includes("xingyanzhai-font")) {
  throw new Error("Font switch behavior is missing.");
}

if (!data.author.bio.includes("福建省美術家協會會員")) {
  throw new Error("Author bio is missing Fujian Artists Association membership.");
}
if (!data.author.bio.includes("號敖江散人")) {
  throw new Error("Author bio is missing pen name.");
}
if (JSON.stringify(data).includes("︽") || JSON.stringify(data).includes("︾")) {
  throw new Error("Vertical book title marks should be normalized.");
}

console.log(`Site test passed with ${data.poems.length} poems.`);
