import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";

const root = process.cwd();
const data = JSON.parse(fs.readFileSync(path.join(root, "data", "poems.json"), "utf8"));
const videoDir = path.join(root, "video");
const distDir = path.join(root, "dist");
const assPath = path.join(videoDir, "xingyanzhai-storyboard.ass");
const outputPath = path.join(distDir, "xingyanzhai-short.mp4");
const heroPath = path.join(root, "assets", "hero-ink.png");
const musicPath = path.join(root, "assets", "music", "gaoshan-liushui.mp3");
const hasMusic = fs.existsSync(musicPath);
const cleanMusicPath = path.join(distDir, "xingyanzhai-clean-audio.m4a");

fs.mkdirSync(videoDir, { recursive: true });
fs.mkdirSync(distDir, { recursive: true });

if (hasMusic) {
  const cleanAudio = spawnSync(
    "ffmpeg",
    [
      "-y",
      "-i",
      musicPath,
      "-vn",
      "-map_metadata",
      "-1",
      "-map_chapters",
      "-1",
      "-metadata",
      "title=",
      "-metadata",
      "artist=",
      "-metadata",
      "album=",
      "-metadata",
      "comment=",
      "-metadata:s:a:0",
      "title=",
      "-metadata:s:a:0",
      "artist=",
      "-metadata:s:a:0",
      "album=",
      "-metadata:s:a:0",
      "comment=",
      "-metadata:s:a:0",
      "handler_name=Audio",
      "-c:a",
      "aac",
      "-b:a",
      "128k",
      cleanMusicPath
    ],
    { encoding: "utf8" }
  );

  if (cleanAudio.status !== 0) {
    console.error(cleanAudio.stderr);
    process.exit(cleanAudio.status ?? 1);
  }
}

function assEscape(text) {
  return String(text)
    .replace(/\\/g, "\\\\")
    .replace(/\{/g, "\\{")
    .replace(/\}/g, "\\}")
    .replace(/\r?\n/g, "\\N");
}

function time(seconds) {
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = (seconds % 60).toFixed(2).padStart(5, "0");
  return `${h}:${String(m).padStart(2, "0")}:${s}`;
}

function dialogue(start, end, style, text, x, y) {
  const position = x && y ? `{\\pos(${x},${y})}` : "";
  return `Dialogue: 0,${time(start)},${time(end)},${style},,0,0,0,,${position}${assEscape(text)}`;
}

const featured = [
  data.poems.find((poem) => poem.title === "迎來海西面貌新"),
  data.poems.find((poem) => poem.title === "鼓山吟草"),
  data.poems.find((poem) => poem.source?.includes("姑苏揽胜")) ?? data.poems.find((poem) => poem.title.includes("同里"))
].filter(Boolean);

const firstPoem = featured[0] ?? data.poems[0];
const lines = [
  "[Script Info]",
  "ScriptType: v4.00+",
  "PlayResX: 1920",
  "PlayResY: 1080",
  "ScaledBorderAndShadow: yes",
  "",
  "[V4+ Styles]",
  "Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding",
  "Style: Seal,FangSong,38,&H00322F9B,&H000000FF,&H00F4EEE2,&H00000000,0,0,0,0,100,100,0,0,1,0,0,7,120,120,90,1",
  "Style: Title,KaiTi,128,&H001F1712,&H000000FF,&H00F4EEE2,&H00000000,0,0,0,0,100,100,3,0,1,0,0,7,120,120,90,1",
  "Style: Large,KaiTi,78,&H00242D36,&H000000FF,&H00F4EEE2,&H00000000,0,0,0,0,100,100,2,0,1,0,0,5,100,100,60,1",
  "Style: Body,FangSong,42,&H00352B22,&H000000FF,&H00F4EEE2,&H00000000,0,0,0,0,100,100,1,0,1,0,0,7,120,120,80,1",
  "Style: Poem,FangSong,46,&H00251E18,&H000000FF,&H00F4EEE2,&H00000000,0,0,0,0,100,100,1,0,1,0,0,7,120,120,80,1",
  "Style: PoemCenter,FangSong,46,&H00251E18,&H000000FF,&H00F4EEE2,&H00000000,0,0,0,0,100,100,1,0,1,0,0,5,120,120,80,1",
  "Style: Small,FangSong,34,&H005A4D41,&H000000FF,&H00F4EEE2,&H00000000,0,0,0,0,100,100,1,0,1,0,0,7,120,120,80,1",
  "",
  "[Events]",
  "Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text",
  dialogue(0.7, 5.4, "Seal", "敖江散人  詩詞集", 140, 180),
  dialogue(1.0, 5.8, "Title", "醒硯齋吟草", 140, 300),
  dialogue(2.7, 6.0, "Body", "墨淡處見山河，題詠間存歲月。", 145, 510),
  dialogue(6.2, 10.0, "Large", "卷中詩作 151 首", 960, 245),
  dialogue(6.8, 10.2, "Body", "家國時事・山水紀游・節令咏懷\n師友唱和・咏物題畫", 680, 420),
  dialogue(10.4, 15.2, "Large", firstPoem.title, 960, 285),
  dialogue(11.5, 16.5, "PoemCenter", firstPoem.body.slice(0, 4).join("\n"), 960, 515),
  dialogue(16.8, 20.8, "Large", "作者小傳", 230, 260),
  dialogue(17.7, 21.8, "Body", "陳義慶，福建連江人，號敖江散人。\n福建省美術家協會會員，福建省詩詞學會會員。", 245, 420),
  dialogue(21.9, 25.3, "Large", "一卷清吟，半生山河", 960, 405),
  dialogue(22.8, 25.6, "Small", "醒硯齋吟草", 960, 540)
];

fs.writeFileSync(assPath, `${lines.join("\n")}\n`, "utf8");

const filter = [
  "scale=1920:1080:force_original_aspect_ratio=increase",
  "crop=1920:1080",
  "zoompan=z='min(1.08,1+0.00010*on)':x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':d=780:s=1920x1080:fps=30",
  `ass='${assPath.replace(/\\/g, "/").replace(/:/g, "\\:")}'`,
  "fade=t=in:st=0:d=0.8",
  "fade=t=out:st=25.2:d=0.8",
  "format=yuv420p"
].join(",");

const result = spawnSync(
  "ffmpeg",
  [
    "-y",
    "-loop",
    "1",
    "-i",
    heroPath,
    ...(hasMusic
      ? ["-stream_loop", "-1", "-i", cleanMusicPath]
      : ["-f", "lavfi", "-t", "26", "-i", "anullsrc=channel_layout=stereo:sample_rate=44100"]),
    "-filter_complex",
    `[0:v]${filter}[v]`,
    "-map",
    "[v]",
    "-map",
    "1:a",
    "-t",
    "26",
    "-map_metadata",
    "-1",
    "-map_chapters",
    "-1",
    "-metadata",
    "title=",
    "-metadata",
    "artist=",
    "-metadata",
    "album=",
    "-metadata",
    "comment=",
    "-metadata:s:v:0",
    "title=",
    "-metadata:s:v:0",
    "handler_name=Video",
    "-metadata:s:a:0",
    "title=",
    "-metadata:s:a:0",
    "artist=",
    "-metadata:s:a:0",
    "album=",
    "-metadata:s:a:0",
    "comment=",
    "-metadata:s:a:0",
    "handler_name=Audio",
    "-c:v",
    "libx264",
    "-pix_fmt",
    "yuv420p",
    "-c:a",
    "aac",
    "-af",
    hasMusic ? "afade=t=in:st=0:d=1,afade=t=out:st=24.5:d=1.5,volume=0.72" : "volume=0",
    "-shortest",
    outputPath
  ],
  { encoding: "utf8" }
);

if (result.status !== 0) {
  console.error(result.stderr);
  process.exit(result.status ?? 1);
}

console.log(`Created ${outputPath}`);
