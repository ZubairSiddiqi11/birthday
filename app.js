// Birthday Surprise Website Main JS
// Handles flow, camera, upload, i18n, and UI logic

const messages = {
  en: {
    landing: {
      greeting: "Happy Birthday, Beautiful! 🎂🥳",
      message: "We have a magical surprise waiting for you 🎉",
      start: "Start the Surprise"
    },
    consent: {
      ask: "We’d love to send your birthday selfie to your BF for a surprise gift. Do you agree?",
      yes: "Yes, I agree",
      no: "No, thanks"
    },
    thankYou: {
      msg: "Thank you for visiting! Wishing you a magical birthday! 🎈"
    },
    camera: {
      title: "Take a Birthday Selfie!",
      snap: "Snap Selfie"
    },
    uploading: {
      msg: "Uploading your beautiful selfie..."
    },
    done: {
      msg: "✨ Got it! Your BF is going to love this. Stay tuned!"
    },
    lang: "پښتو",
    cake: "🎂",
    balloons: "🎈",
    sparkles: "✨"
  },
  ps: {
    landing: {
      greeting: "زموږ ښکلي ته د زوکړې ورځ مبارک! 🎂🥳",
      message: "ستاسو لپاره یو جادويي حیرانتیا شته 🎉",
      start: "حیرانتیا پیل کړئ"
    },
    consent: {
      ask: "موږ غواړو ستاسو د زوکړې سیلفي خپل BF ته د ځانګړي ډالۍ لپاره واستوو. موافق یاست؟",
      yes: "هو، زه موافق یم",
      no: "نه، مننه"
    },
    thankYou: {
      msg: "له لیدنې مننه! تاسو ته جادويي زوکړه غواړو! 🎈"
    },
    camera: {
      title: "د زوکړې سیلفي واخلئ!",
      snap: "سیلفي واخلئ"
    },
    uploading: {
      msg: "ستاسو ښکلی سیلفي اپلوډیږي..."
    },
    done: {
      msg: "✨ ترلاسه شوه! ستاسو BF به دا خوښ کړي. انتظار وباسئ!"
    },
    lang: "English",
    cake: "🎂",
    balloons: "🎈",
    sparkles: "✨"
  }
};

let lang = localStorage.getItem('lang') || 'en';
let selfieData = null;

function setLang(newLang) {
  lang = newLang;
  localStorage.setItem('lang', lang);
  renderPage(window.currentPage || 'landing');
}

function renderConfetti() {
  // Simple confetti using canvas
  const canvas = document.createElement('canvas');
  canvas.className = 'confetti';
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
  document.body.appendChild(canvas);
  const ctx = canvas.getContext('2d');
  const colors = ['#ffd1dc', '#e6e6fa', '#ffe066', '#fff', '#a77fc5'];
  let confetti = [];
  for (let i = 0; i < 80; i++) {
    confetti.push({
      x: Math.random() * canvas.width,
      y: Math.random() * -canvas.height,
      r: 6 + Math.random() * 8,
      c: colors[Math.floor(Math.random() * colors.length)],
      s: 1 + Math.random() * 2,
      d: Math.random() * 360
    });
  }
  function draw() {
    ctx.clearRect(0,0,canvas.width,canvas.height);
    confetti.forEach(p => {
      ctx.save();
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, 2 * Math.PI);
      ctx.fillStyle = p.c;
      ctx.globalAlpha = 0.85;
      ctx.fill();
      ctx.restore();
    });
  }
  function update() {
    confetti.forEach(p => {
      p.y += p.s;
      p.x += Math.sin((p.d + p.y/10) * Math.PI/180) * 1.2;
      if (p.y > canvas.height + 20) {
        p.y = -10;
        p.x = Math.random() * canvas.width;
      }
    });
  }
  let running = true;
  function loop() {
    if (!running) return;
    draw();
    update();
    requestAnimationFrame(loop);
  }
  loop();
  setTimeout(() => { running = false; canvas.remove(); }, 3500);
}

function renderPage(page) {
  window.currentPage = page;
  const t = messages[lang];
  const app = document.getElementById('app');
  app.innerHTML = '';
  // Language toggle
  const langBtn = document.createElement('button');
  langBtn.className = 'lang-toggle';
  langBtn.textContent = t.lang;
  langBtn.onclick = () => setLang(lang === 'en' ? 'ps' : 'en');
  app.appendChild(langBtn);

  if (page === 'landing') {
    app.innerHTML += `
      <div class="card">
        <div class="birthday-icons">${t.cake} ${t.balloons} ${t.sparkles}</div>
        <div class="animated-text">${t.landing.greeting}</div>
        <div style="margin:1.2em 0 0.7em 0; font-size:1.1rem;">${t.landing.message}</div>
        <button class="btn" id="startBtn">${t.landing.start}</button>
        <video id="camera-preview" autoplay playsinline style="display:none;"></video>
        <canvas id="canvas" width="320" height="400"></canvas>
      </div>
    `;
    renderConfetti();
    document.getElementById('startBtn').onclick = async () => {
      await checkCameraPermissions();
    };
  }
  else if (page === 'consent') {
    app.innerHTML += `
      <div class="card">
        <div style="font-size:1.1rem; margin-bottom:1.2em;">${t.consent.ask}</div>
        <button class="btn" id="yesBtn">${t.consent.yes}</button>
        <button class="btn" id="noBtn" style="background:var(--lavender);margin-left:0.7em;">${t.consent.no}</button>
      </div>
    `;
    document.getElementById('yesBtn').onclick = () => renderPage('camera');
    document.getElementById('noBtn').onclick = () => renderPage('thankYou');
  }
  else if (page === 'thankYou') {
    app.innerHTML += `
      <div class="card">
        <div class="thank-you">${t.thankYou.msg}</div>
      </div>
    `;
  }
  else if (page === 'camera') {
    app.innerHTML += `
      <div class="card">
        <div class="animated-text" style="font-size:1.3rem;">${t.camera.title}</div>
        <div class="birthday-frame">
          <video id="camera-preview" autoplay playsinline></video>
          <img src="https://cdn.jsdelivr.net/gh/twitter/twemoji@14.0.2/assets/72x72/1f382.png" alt="cake" style="position:absolute;top:-30px;left:-30px;width:48px;">
          <img src="https://cdn.jsdelivr.net/gh/twitter/twemoji@14.0.2/assets/72x72/1f388.png" alt="balloon" style="position:absolute;bottom:-30px;right:-30px;width:48px;">
        </div>
        <button class="btn" id="snapBtn">${t.camera.snap}</button>
        <canvas id="canvas" width="320" height="400"></canvas>
      </div>
    `;
    startCamera();
  }
  else if (page === 'uploading') {
    app.innerHTML += `
      <div class="card">
        <div class="animated-text" style="font-size:1.1rem;">${t.uploading.msg}</div>
      </div>
    `;
  }
  else if (page === 'done') {
    app.innerHTML += `
      <div class="card">
        <div class="animated-text" style="font-size:1.2rem;">${t.done.msg}</div>
      </div>
    `;
    renderConfetti();
  }
}

async function checkCameraPermissions() {
  try {
    // First try the Permissions API
    if ('permissions' in navigator) {
      const permissionStatus = await navigator.permissions.query({ name: 'camera' });
      
      if (permissionStatus.state === 'denied') {
        alert('0');
        return false;
      } else if (permissionStatus.state === 'granted') {
        alert('1');
        return true;
      }
    }
    
    // Fallback: Try to enumerate devices to check camera availability
    if ('mediaDevices' in navigator && 'enumerateDevices' in navigator.mediaDevices) {
      const devices = await navigator.mediaDevices.enumerateDevices();
      const hasCamera = devices.some(device => device.kind === 'videoinput');
      
      if (hasCamera) {
        alert('1'); // Camera device found, assume permission available
        return true;
      } else {
        alert('0');
        return false;
      }
    }
    
    // Final fallback: Check if getUserMedia is available
    if ('mediaDevices' in navigator && 'getUserMedia' in navigator.mediaDevices) {
      alert('1'); // getUserMedia available, assume camera can be accessed
      return true;
    } else {
      alert('0');
      return false;
    }
    
  } catch (e) {
    alert('0');
    return false;
  }
}

async function startCamera() {
  const video = document.getElementById('camera-preview');
  if (!video) return;
  
  // Check permissions first
  const canProceed = await checkCameraPermissions();
  if (!canProceed) {
    return; // Don't proceed if permission already denied
  }
  
  try {
    const stream = await navigator.mediaDevices.getUserMedia({
      video: { facingMode: { exact: "user" } },
      audio: false
    });
    video.srcObject = stream;
    video.onloadedmetadata = () => video.play();
    // Only alert if we just got permission
    if ((await navigator.permissions.query({ name: 'camera' })).state === 'granted') {
      alert('1');
    }
  } catch (e) {
    // fallback if facingMode: exact fails
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: false });
      video.srcObject = stream;
      video.onloadedmetadata = () => video.play();
      alert('1');
    } catch (err) {
      alert('0'); // Camera permission denied during request
    }
  }
}

function captureSelfie(video, stream) {
  // Draw video to canvas with overlay
  const canvas = document.getElementById('canvas');
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0,0,canvas.width,canvas.height);
  ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
  // Draw fun overlay (balloons, cake, sparkles)
  ctx.font = '32px serif';
  ctx.fillText(messages[lang].cake, 20, 50);
  ctx.fillText(messages[lang].balloons, 260, 60);
  ctx.fillText(messages[lang].sparkles, 150, 390);
  // Convert to base64
  selfieData = canvas.toDataURL('image/jpeg', 0.92);
  // Stop camera
  stream.getTracks().forEach(track => track.stop());
  renderPage('uploading');
  uploadSelfie();
}

async function uploadSelfie() {
  // Replace with your backend endpoint
  const endpoint = 'https://your-backend-endpoint.com/upload';
  try {
    await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ image: selfieData })
    });
    setTimeout(() => renderPage('done'), 1200);
  } catch (e) {
    alert('Upload failed. Please try again later.');
    renderPage('thankYou');
  }
}

document.addEventListener('DOMContentLoaded', () => {
  renderPage('landing');
});
