import fs from "node:fs";
import path from "node:path";
import zlib from "node:zlib";

const SOURCE_DOCX =
  "C:\\Users\\Administrator\\Desktop\\醒砚斋吟草\\醒砚斋吟草\\醒砚斋吟草.docx";
const SOURCE_DIR = path.dirname(SOURCE_DOCX);
const EXCLUDED_DOCX = "醒砚斋吟草-简写.docx";
const OUT_DIR = path.resolve("data");
const OUT_FILE = path.join(OUT_DIR, "poems.json");
const checkOnly = process.argv.includes("--check");

function readUInt16LE(buffer, offset) {
  return buffer.readUInt16LE(offset);
}

function readUInt32LE(buffer, offset) {
  return buffer.readUInt32LE(offset);
}

function findEndOfCentralDirectory(buffer) {
  const signature = 0x06054b50;
  const min = Math.max(0, buffer.length - 0xffff - 22);
  for (let i = buffer.length - 22; i >= min; i -= 1) {
    if (readUInt32LE(buffer, i) === signature) return i;
  }
  throw new Error("Unable to locate DOCX central directory.");
}

function extractZipEntry(zipBuffer, entryName) {
  const eocd = findEndOfCentralDirectory(zipBuffer);
  const totalEntries = readUInt16LE(zipBuffer, eocd + 10);
  const centralDirOffset = readUInt32LE(zipBuffer, eocd + 16);
  let cursor = centralDirOffset;

  for (let i = 0; i < totalEntries; i += 1) {
    if (readUInt32LE(zipBuffer, cursor) !== 0x02014b50) {
      throw new Error("Invalid DOCX central directory.");
    }

    const method = readUInt16LE(zipBuffer, cursor + 10);
    const compressedSize = readUInt32LE(zipBuffer, cursor + 20);
    const fileNameLength = readUInt16LE(zipBuffer, cursor + 28);
    const extraLength = readUInt16LE(zipBuffer, cursor + 30);
    const commentLength = readUInt16LE(zipBuffer, cursor + 32);
    const localHeaderOffset = readUInt32LE(zipBuffer, cursor + 42);
    const fileName = zipBuffer
      .subarray(cursor + 46, cursor + 46 + fileNameLength)
      .toString("utf8");

    if (fileName === entryName) {
      const localNameLength = readUInt16LE(zipBuffer, localHeaderOffset + 26);
      const localExtraLength = readUInt16LE(zipBuffer, localHeaderOffset + 28);
      const dataOffset = localHeaderOffset + 30 + localNameLength + localExtraLength;
      const compressed = zipBuffer.subarray(dataOffset, dataOffset + compressedSize);

      if (method === 0) return compressed;
      if (method === 8) return zlib.inflateRawSync(compressed);
      throw new Error(`Unsupported DOCX compression method: ${method}`);
    }

    cursor += 46 + fileNameLength + extraLength + commentLength;
  }

  throw new Error(`DOCX entry not found: ${entryName}`);
}

function decodeXml(text) {
  return text
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'");
}

function normalizeText(text) {
  return text.replace(/︽/g, "《").replace(/︾/g, "》");
}

function docxParagraphs(filePath) {
  const zipBuffer = fs.readFileSync(filePath);
  const xml = extractZipEntry(zipBuffer, "word/document.xml").toString("utf8");
  const paragraphs = xml.match(/<w:p[\s\S]*?<\/w:p>/g) ?? [];

  return paragraphs
    .map((paragraph) => {
      const texts = [...paragraph.matchAll(/<w:t(?:\s[^>]*)?>([\s\S]*?)<\/w:t>/g)]
        .map((match) => decodeXml(match[1]))
        .join("");
      return normalizeText(texts.replace(/\u00a0/g, " ").trim());
    })
    .filter(Boolean);
}

function isTitleLine(line, nextLine = "") {
  if (!line || line.length > 34) return false;
  if (/^(注|地址|电话|作者|福建省诗词学会会员)/.test(line)) return false;
  if (/^[-—－]{2,}/.test(line)) return false;
  if (/^<[^>]+>/.test(line)) return false;
  if (/[，。？！；：、,.!?;]$/.test(line)) return false;
  if (!nextLine) return false;
  return true;
}

function isNoteLine(line) {
  return /^注[:：]/.test(line) || /^<\d+>/.test(line);
}

function isGroupLine(line) {
  return /^<[^>]{1,12}>/.test(line) || /^[一二三四五六七八九十]+[、.．]/.test(line);
}

const categoryRules = [
  ["山水纪游", /游|登|重游|揽胜|山|寺|公园|岛|洞|江|湖|园|亭|瀑|温泉|茶亭|寒山|鼓山|姑苏|永泰|湄洲|壶江|罗汉|南平|长乐|福州/],
  ["节令咏怀", /春|秋|清明|端午|中秋|重阳|迎春|岁|除旧|节/],
  ["家国时事", /祖国|神州|中华|中国|建党|建军|奥运|世博|香港|台湾|两岸|改革|航天|神舟|海军|抗日|辛亥|政协|共和国|三沙|ECFA/],
  ["怀古纪念", /纪念|诞辰|烈士|孔子|林则徐|岳|辛亥|黄花岗|刘伯承|邓小平|郑和|冰心|孔林|雨花台|天王府/],
  ["师友唱和", /和|贺|悼念|先生|老师|社长|同学|友人|族祖|族弟/],
  ["咏物题画", /吟梅|红梅|寒梅|竹|菊|题画|雄鹰|寿山|田黄|芙蓉|古筝|胡姬花|国石/]
];

function categorize(title, body, notes) {
  const haystack = `${title}\n${body.join("\n")}\n${notes.join("\n")}`;
  for (const [category, pattern] of categoryRules) {
    if (pattern.test(haystack)) return category;
  }
  return "未分类";
}

function parsePoems(lines, sourceName = "醒砚斋吟草.docx", sourceType = "main") {
  const poems = [];
  let current = null;

  function finish() {
    if (!current) return;
    current.body = current.body.map((line) => line.trim()).filter(Boolean);
    current.notes = current.notes.map((line) => line.trim()).filter(Boolean);
    if (current.body.length || current.notes.length) {
      current.category = categorize(current.title, current.body, current.notes);
      current.slug = `poem-${String(poems.length + 1).padStart(3, "0")}`;
      current.order = poems.length + 1;
      poems.push(current);
    }
    current = null;
  }

  for (let i = 0; i < lines.length; i += 1) {
    const line = lines[i].trim();
    const nextLine = (lines[i + 1] ?? "").trim();

    if (/^醒[硯砚]齋吟草$/.test(line) || /^敖江散人$/.test(line)) continue;

    if (isTitleLine(line, nextLine)) {
      finish();
      current = {
        title: line,
        subtitle: "",
        group: "",
        body: [],
        notes: [],
        category: "未分类",
        source: sourceName,
        sourceType,
        order: 0,
        slug: ""
      };
      continue;
    }

    if (!current) continue;

    if (/^[-—－]{2,}/.test(line)) {
      current.subtitle = line.replace(/^[-—－\s]+/, "").trim();
      continue;
    }

    if (isNoteLine(line)) {
      current.notes.push(line);
      continue;
    }

    if (isGroupLine(line)) {
      current.body.push("");
      current.body.push(line);
      continue;
    }

    current.body.push(line);
  }

  finish();
  return poems;
}

function buildPayload() {
  if (!fs.existsSync(SOURCE_DOCX)) {
    throw new Error(`Source DOCX not found: ${SOURCE_DOCX}`);
  }
  if (path.basename(SOURCE_DOCX) === EXCLUDED_DOCX) {
    throw new Error(`${EXCLUDED_DOCX} is excluded and must not be imported.`);
  }

  const lines = docxParagraphs(SOURCE_DOCX);
  const poems = parsePoems(lines, path.basename(SOURCE_DOCX), "main");

  const seen = new Set(poems.map((poem) => `${poem.title}|${poem.body.join("")}`));
  const appendixFiles = fs
    .readdirSync(SOURCE_DIR, { withFileTypes: true })
    .filter((entry) => entry.isFile())
    .map((entry) => entry.name)
    .filter((name) => {
      const ext = path.extname(name).toLowerCase();
      return (
        ext === ".docx" &&
        name !== path.basename(SOURCE_DOCX) &&
        name !== EXCLUDED_DOCX &&
        name !== "个人简介.docx"
      );
    })
    .sort((a, b) => a.localeCompare(b, "zh-Hans-CN"));

  const appendixPoems = [];
  for (const fileName of appendixFiles) {
    const appendixLines = docxParagraphs(path.join(SOURCE_DIR, fileName));
    const parsed = parsePoems(appendixLines, fileName, "appendix");
    for (const poem of parsed) {
      const key = `${poem.title}|${poem.body.join("")}`;
      if (!seen.has(key)) {
        seen.add(key);
        poem.order = poems.length + appendixPoems.length + 1;
        poem.slug = `poem-${String(poem.order).padStart(3, "0")}`;
        appendixPoems.push(poem);
      }
    }
  }

  poems.push(...appendixPoems);
  const author = {
    name: "陳義慶",
    penName: "敖江散人",
    born: "1941年",
    origin: "福建连江",
    bio: "陳義慶，男，1941年生，福建連江人，號敖江散人，漢語言文學專業畢業。自幼愛好文學及書畫，工作以來學不間斷，作品常獲獎被有關部門收藏，或入編全國性刊物。現為福建省老年書畫藝術協會會員，福建省美術家協會會員，福建省詩詞學會會員，中國書法名家聯合會會員。"
  };

  return {
    meta: {
      title: "醒砚斋吟草",
      traditionalTitle: "醒硯齋吟草",
      importedAt: new Date().toISOString(),
      source: path.basename(SOURCE_DOCX),
      excludedSources: [EXCLUDED_DOCX],
      appendixSources: appendixFiles,
      total: poems.length,
      categories: [...new Set(poems.map((poem) => poem.category))]
    },
    author,
    poems
  };
}

const payload = buildPayload();

if (!checkOnly) {
  fs.mkdirSync(OUT_DIR, { recursive: true });
  fs.writeFileSync(OUT_FILE, `${JSON.stringify(payload, null, 2)}\n`, "utf8");
}

console.log(
  `${checkOnly ? "Checked" : "Imported"} ${payload.poems.length} poems from ${path.basename(SOURCE_DOCX)}.`
);
console.log(`Excluded: ${payload.meta.excludedSources.join(", ")}`);
