const state = {
  format: "image",
  mediaType: null,
  mediaName: "",
  mediaElement: null,
  mediaObjectUrl: "",
  latestCaption: "",
  recorderBusy: false
};

const canvas = document.querySelector("#canvas");
const ctx = canvas.getContext("2d");
const sourceVideo = document.querySelector("#sourceVideo");

const fileInput = document.querySelector("#fileInput");
const mediaStatus = document.querySelector("#mediaStatus");
const brandInput = document.querySelector("#brandInput");
const topicInput = document.querySelector("#topicInput");
const platformInput = document.querySelector("#platformInput");
const toneInput = document.querySelector("#toneInput");
const sizeInput = document.querySelector("#sizeInput");
const previewMeta = document.querySelector("#previewMeta");
const captionOutput = document.querySelector("#captionOutput");
const hashtagOutput = document.querySelector("#hashtagOutput");
const generateButton = document.querySelector("#generateButton");
const downloadImageButton = document.querySelector("#downloadImageButton");
const downloadVideoButton = document.querySelector("#downloadVideoButton");
const copyCaptionButton = document.querySelector("#copyCaptionButton");
const driveButton = document.querySelector("#driveButton");
const apiKeyInput = document.querySelector("#apiKey");
const clientIdInput = document.querySelector("#clientId");

const trendBank = {
  Instagram: ["POV", "soft launch", "save this", "behind the scenes", "small wins"],
  TikTok: ["POV", "wait for it", "things I wish I knew", "day in the life", "story time"],
  LinkedIn: ["lessons learned", "build in public", "operator notes", "practical framework", "what changed"],
  Facebook: ["new favorite", "community pick", "local love", "worth sharing", "quick update"],
  "YouTube Shorts": ["watch till the end", "quick tip", "before and after", "creator workflow", "mini tutorial"],
  X: ["hot take", "quick thread", "bookmark this", "one useful idea", "today's reminder"]
};

const platformTags = {
  Instagram: ["#contentcreator", "#socialmediamarketing", "#reelsideas", "#brandstory"],
  TikTok: ["#tiktokmarketing", "#creatorsoftiktok", "#contentideas", "#trendalert"],
  LinkedIn: ["#marketingstrategy", "#founderstory", "#contentmarketing", "#growth"],
  Facebook: ["#smallbusiness", "#community", "#socialcontent", "#newpost"],
  "YouTube Shorts": ["#shorts", "#youtubeshorts", "#creatortips", "#videomarketing"],
  X: ["#buildinpublic", "#marketing", "#creator", "#growthtips"]
};

function setCanvasSize() {
  const [width, height] = sizeInput.value.split("x").map(Number);
  canvas.width = width;
  canvas.height = height;
  canvas.style.aspectRatio = `${width} / ${height}`;
}

function roundedRect(context, x, y, width, height, radius) {
  const safeRadius = Math.min(radius, width / 2, height / 2);
  context.beginPath();
  context.moveTo(x + safeRadius, y);
  context.arcTo(x + width, y, x + width, y + height, safeRadius);
  context.arcTo(x + width, y + height, x, y + height, safeRadius);
  context.arcTo(x, y + height, x, y, safeRadius);
  context.arcTo(x, y, x + width, y, safeRadius);
  context.closePath();
}

function wrapText(text, maxWidth, font) {
  ctx.font = font;
  const words = text.trim().split(/\s+/);
  const lines = [];
  let line = "";

  words.forEach((word) => {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && line) {
      lines.push(line);
      line = word;
    } else {
      line = test;
    }
  });

  if (line) lines.push(line);
  return lines;
}

function fitMedia(element, width, height) {
  const sourceWidth = element.videoWidth || element.naturalWidth || width;
  const sourceHeight = element.videoHeight || element.naturalHeight || height;
  const scale = Math.max(width / sourceWidth, height / sourceHeight);
  const drawWidth = sourceWidth * scale;
  const drawHeight = sourceHeight * scale;
  return {
    x: (width - drawWidth) / 2,
    y: (height - drawHeight) / 2,
    width: drawWidth,
    height: drawHeight
  };
}

function drawPlaceholder(width, height) {
  const gradient = ctx.createLinearGradient(0, 0, width, height);
  gradient.addColorStop(0, "#0f766e");
  gradient.addColorStop(0.45, "#f59e0b");
  gradient.addColorStop(1, "#ef4444");
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, width, height);

  ctx.fillStyle = "rgba(255,255,255,0.16)";
  for (let i = 0; i < 8; i += 1) {
    ctx.beginPath();
    ctx.arc(width * (0.12 + i * 0.13), height * (0.2 + (i % 3) * 0.18), width * 0.08, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawCreative(progress = 0) {
  setCanvasSize();
  const { width, height } = canvas;
  const brand = brandInput.value.trim() || "Your Brand";
  const topic = topicInput.value.trim() || "A fresh campaign worth sharing";
  const platform = platformInput.value;
  const tone = toneInput.value;
  const padding = Math.round(width * 0.07);
  const panelHeight = Math.round(height * 0.34);

  ctx.clearRect(0, 0, width, height);

  if (state.mediaElement) {
    const frame = fitMedia(state.mediaElement, width, height);
    ctx.drawImage(state.mediaElement, frame.x, frame.y, frame.width, frame.height);
  } else {
    drawPlaceholder(width, height);
  }

  const shade = ctx.createLinearGradient(0, 0, 0, height);
  shade.addColorStop(0, "rgba(0,0,0,0.05)");
  shade.addColorStop(0.48, "rgba(0,0,0,0.14)");
  shade.addColorStop(1, "rgba(0,0,0,0.72)");
  ctx.fillStyle = shade;
  ctx.fillRect(0, 0, width, height);

  const pulse = state.format === "video" ? Math.sin(progress * Math.PI * 2) * 10 : 0;
  const cardY = height - panelHeight - padding + pulse;
  ctx.fillStyle = "rgba(255,255,255,0.90)";
  roundedRect(ctx, padding, cardY, width - padding * 2, panelHeight, 26);
  ctx.fill();

  ctx.fillStyle = "#111827";
  ctx.font = `700 ${Math.max(28, Math.round(width * 0.038))}px Arial, sans-serif`;
  ctx.fillText(brand.toUpperCase(), padding * 1.35, cardY + padding * 0.92);

  const headlineFontSize = Math.max(48, Math.round(width * 0.07));
  const lines = wrapText(topic, width - padding * 2.7, `800 ${headlineFontSize}px Arial, sans-serif`).slice(0, 3);
  ctx.font = `800 ${headlineFontSize}px Arial, sans-serif`;
  ctx.fillStyle = "#0f172a";
  lines.forEach((line, index) => {
    ctx.fillText(line, padding * 1.35, cardY + padding * 1.75 + index * headlineFontSize * 1.05);
  });

  const chipY = cardY + panelHeight - padding * 0.95;
  const chipText = `${platform} | ${tone} campaign`;
  ctx.font = `700 ${Math.max(22, Math.round(width * 0.026))}px Arial, sans-serif`;
  const chipWidth = ctx.measureText(chipText).width + padding * 0.7;
  ctx.fillStyle = "#0f766e";
  roundedRect(ctx, padding * 1.35, chipY - padding * 0.48, chipWidth, padding * 0.72, 18);
  ctx.fill();
  ctx.fillStyle = "#ffffff";
  ctx.fillText(chipText, padding * 1.7, chipY);

  ctx.fillStyle = "#ffffff";
  ctx.font = `800 ${Math.max(32, Math.round(width * 0.045))}px Arial, sans-serif`;
  ctx.fillText("New post", padding, padding * 1.25);
}

function generateCaption() {
  const brand = brandInput.value.trim() || "This brand";
  const topic = topicInput.value.trim() || "this new idea";
  const platform = platformInput.value;
  const tone = toneInput.value.toLowerCase();
  const trends = trendBank[platform] || trendBank.Instagram;
  const tags = platformTags[platform] || platformTags.Instagram;
  const trend = trends[Math.floor(Math.random() * trends.length)];

  const openers = {
    trendy: `${trend}: ${topic} is having a moment.`,
    bold: `Stop scrolling. ${topic} is built for people who want the sharper version.`,
    friendly: `A little ${trend} for your feed: ${topic}.`,
    premium: `${brand} presents ${topic}, crafted with the kind of detail people remember.`,
    educational: `${trend}: here is why ${topic} belongs in your next content plan.`
  };

  const body = {
    Instagram: "Save this for your next creative sprint and share it with someone planning their next post.",
    TikTok: "Keep it fast, visual, and useful. The hook does the heavy lifting, but the payoff makes people stay.",
    LinkedIn: "The best content makes one useful point clearly, then gives people a reason to act on it today.",
    Facebook: "Made to feel easy to share, easy to remember, and useful enough to bring into the conversation.",
    "YouTube Shorts": "Open with the result, show the change, and make the final second worth replaying.",
    X: "Short version: make it specific, make it useful, make it easy to repeat."
  };

  const caption = `${openers[tone] || openers.trendy}\n\n${body[platform]}\n\n${brand}`;
  state.latestCaption = caption;
  captionOutput.textContent = caption;
  hashtagOutput.innerHTML = tags.map((tag) => `<span>${tag}</span>`).join("");
}

async function loadFile(file) {
  if (state.mediaObjectUrl) URL.revokeObjectURL(state.mediaObjectUrl);
  state.mediaObjectUrl = URL.createObjectURL(file);
  state.mediaName = file.name;
  state.mediaType = file.type.startsWith("video") ? "video" : "image";

  if (state.mediaType === "video") {
    sourceVideo.src = state.mediaObjectUrl;
    sourceVideo.currentTime = 0;
    sourceVideo.loop = true;
    sourceVideo.muted = true;
    await sourceVideo.play().catch(() => {});
    state.mediaElement = sourceVideo;
  } else {
    const image = new Image();
    image.src = state.mediaObjectUrl;
    await image.decode();
    state.mediaElement = image;
  }

  mediaStatus.textContent = file.name;
  previewMeta.textContent = `${state.mediaType === "video" ? "Video" : "Image"} selected: ${file.name}`;
  drawCreative();
}

async function fetchDriveFile(file, token) {
  const response = await fetch(`https://www.googleapis.com/drive/v3/files/${file.id}?alt=media`, {
    headers: { Authorization: `Bearer ${token}` }
  });
  const blob = await response.blob();
  return new File([blob], file.name, { type: file.mimeType || blob.type });
}

function connectGoogleDrive() {
  const apiKey = apiKeyInput.value.trim();
  const clientId = clientIdInput.value.trim();

  if (!apiKey || !clientId) {
    previewMeta.textContent = "Add your Google API key and OAuth client ID first.";
    return;
  }

  if (!window.google || !window.gapi) {
    previewMeta.textContent = "Google scripts are still loading. Try again in a moment.";
    return;
  }

  const tokenClient = google.accounts.oauth2.initTokenClient({
    client_id: clientId,
    scope: "https://www.googleapis.com/auth/drive.readonly",
    callback: (tokenResponse) => {
      gapi.load("picker", () => {
        const view = new google.picker.View(google.picker.ViewId.DOCS);
        view.setMimeTypes("image/png,image/jpeg,image/webp,video/mp4,video/webm");
        const picker = new google.picker.PickerBuilder()
          .setDeveloperKey(apiKey)
          .setOAuthToken(tokenResponse.access_token)
          .addView(view)
          .setCallback(async (data) => {
            if (data.action !== google.picker.Action.PICKED) return;
            const picked = data.docs[0];
            previewMeta.textContent = `Loading ${picked.name} from Google Drive...`;
            const driveFile = await fetchDriveFile(picked, tokenResponse.access_token);
            await loadFile(driveFile);
          })
          .build();
        picker.setVisible(true);
      });
    }
  });

  tokenClient.requestAccessToken({ prompt: "consent" });
}

function downloadBlob(blob, filename) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 500);
}

function downloadImage() {
  drawCreative();
  canvas.toBlob((blob) => {
    if (blob) downloadBlob(blob, "social-studio-post.png");
  }, "image/png");
}

async function downloadVideo() {
  if (state.recorderBusy) return;
  state.recorderBusy = true;
  downloadVideoButton.textContent = "Rendering...";

  const stream = canvas.captureStream(30);
  const chunks = [];
  const recorder = new MediaRecorder(stream, { mimeType: "video/webm" });

  recorder.ondataavailable = (event) => {
    if (event.data.size) chunks.push(event.data);
  };

  recorder.onstop = () => {
    downloadBlob(new Blob(chunks, { type: "video/webm" }), "social-studio-video.webm");
    downloadVideoButton.textContent = "Download WebM";
    state.recorderBusy = false;
  };

  recorder.start();
  const startedAt = performance.now();
  function animate(now) {
    const elapsed = now - startedAt;
    drawCreative((elapsed % 5000) / 5000);
    if (elapsed < 5200) {
      requestAnimationFrame(animate);
    } else {
      recorder.stop();
    }
  }
  requestAnimationFrame(animate);
}

fileInput.addEventListener("change", async (event) => {
  const [file] = event.target.files;
  if (file) await loadFile(file);
});

document.querySelectorAll(".segmented button").forEach((button) => {
  button.addEventListener("click", () => {
    document.querySelectorAll(".segmented button").forEach((item) => item.classList.remove("active"));
    button.classList.add("active");
    state.format = button.dataset.format;
    drawCreative();
  });
});

[brandInput, topicInput, platformInput, toneInput, sizeInput].forEach((input) => {
  input.addEventListener("input", drawCreative);
  input.addEventListener("change", drawCreative);
});

generateButton.addEventListener("click", () => {
  generateCaption();
  drawCreative();
  previewMeta.textContent = `${state.format === "video" ? "Animated video" : "Image"} creative generated for ${platformInput.value}.`;
});

downloadImageButton.addEventListener("click", downloadImage);
downloadVideoButton.addEventListener("click", downloadVideo);
driveButton.addEventListener("click", connectGoogleDrive);

copyCaptionButton.addEventListener("click", async () => {
  const tags = Array.from(hashtagOutput.querySelectorAll("span")).map((tag) => tag.textContent).join(" ");
  await navigator.clipboard.writeText(`${state.latestCaption || captionOutput.textContent}\n\n${tags}`);
  copyCaptionButton.textContent = "Copied";
  setTimeout(() => {
    copyCaptionButton.textContent = "Copy";
  }, 1200);
});

setCanvasSize();
drawCreative();
generateCaption();
