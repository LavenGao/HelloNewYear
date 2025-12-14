// --- 元素引用 ---
const gate = document.getElementById('gate');
const startBtn = document.getElementById('startBtn');
const dd = document.getElementById('dd');
const hh = document.getElementById('hh');
const mm = document.getElementById('mm');
const ss = document.getElementById('ss');
const celebration = document.getElementById('celebration');
const chime = document.getElementById('chime');
const bgm = document.getElementById('bgm');
const replayChime = document.getElementById('replayChime');
const toggleBgm = document.getElementById('toggleBgm');
const giftCanvas = document.getElementById('giftCanvas');
const modal = document.getElementById('modal');
const modalContent = document.getElementById('modalContent');
const stage = document.getElementById('theaterStage');

let celebrated = false;

// 目标时间：本地时区 2025/12/31 23:59:59
const target = new Date(2025, 11, 31, 23, 59, 59);

function pad(n){ return String(n).padStart(2, '0'); }

function updateCountdown() {
  const now = new Date();
  let diff = Math.floor((target - now) / 1000);
  if (diff < 0) diff = 0;
  const d = Math.floor(diff / 86400);
  const h = Math.floor((diff % 86400) / 3600);
  const m = Math.floor((diff % 3600) / 60);
  const s = diff % 60;
  if (dd) dd.textContent = pad(d);
  if (hh) hh.textContent = pad(h);
  if (mm) mm.textContent = pad(m);
  if (ss) ss.textContent = pad(s);
  if (diff === 0 && !celebrated) {
    celebrated = true;
    onCelebrate();
  }
}

function onCelebrate() {
  celebration?.classList.remove('hidden');
  try { chime.currentTime = 0; chime.play(); } catch(_) {}
  fireworkBurst();
}

function fireworkBurst() {
  if (!window.confetti) return;
  const duration = 2000;
  const end = Date.now() + duration;
  (function frame() {
    window.confetti({ particleCount: 6, angle: 60, spread: 55, startVelocity: 60, origin: { x: 0 } });
    window.confetti({ particleCount: 6, angle: 120, spread: 55, startVelocity: 60, origin: { x: 1 } });
    if (Date.now() < end) requestAnimationFrame(frame);
  })();
}

// 启动门：解锁音频
startBtn?.addEventListener('click', () => {
  if (gate) gate.style.display = 'none';
  try { chime.load(); bgm.load(); } catch(_) {}
});

// 交互按钮
replayChime?.addEventListener('click', () => {
  try { chime.currentTime = 0; chime.play(); } catch(_) {}
  fireworkBurst();
});
toggleBgm?.addEventListener('click', () => {
  if (!bgm) return;
  if (bgm.paused) { bgm.play().catch(()=>{}); toggleBgm.textContent = '暂停 BGM'; }
  else { bgm.pause(); toggleBgm.textContent = '播放 BGM'; }
});

// 彩蛋元素
const gifts = [
  '一次由我全权安排、不许拒绝的火锅之约',
  '带你去看一场想看的比赛',
  '一次说走就走的小旅行（周末版）'
];

function spawnGifts() {
  if (!giftCanvas) return;
  const rect = giftCanvas.getBoundingClientRect();
  const W = rect.width, H = rect.height;
  gifts.forEach((text) => {
    const el = document.createElement('div');
    el.className = 'gift';
    el.textContent = '🎁';
    const x = Math.random() * Math.max(0, W - 40);
    const y = Math.random() * Math.max(0, H - 40);
    el.style.left = `${x}px`;
    el.style.top = `${y}px`;
    el.title = '点我有惊喜';
    el.addEventListener('click', () => {
      fireworkBurst();
      openModal(`<h3>礼物彩蛋</h3><p>${text}</p>`);
    });
    giftCanvas.appendChild(el);
  });
}

// 模态框
function openModal(html) {
  if (!modal || !modalContent) return;
  modalContent.innerHTML = html;
  modal.classList.remove('hidden');
}
function closeModal() { modal?.classList.add('hidden'); }
modal?.addEventListener('click', (e) => {
  const t = e.target;
  if (t.matches?.('[data-close]') || t === modal) closeModal();
});

// 小剧场（简版状态机）
const story = {
  step: 1,
  render() {
    if (!stage) return;
    if (this.step === 1) {
      stage.innerHTML = `
        <p>想看看你喜欢的人吗？</p>
        <div style="display:flex; gap:8px; margin-top:8px">
          <button class="btn primary" id="yesBtn">想</button>
          <button class="btn" id="noBtn">先不要</button>
        </div>`;
      document.getElementById('yesBtn').onclick = () => { this.step = 2; this.render(); };
      document.getElementById('noBtn').onclick = () => {
        stage.innerHTML = `<p>好嘛～先卖个关子。但我猜你还是想的 😄</p>
                           <button class="btn primary" id="goBtn">那就现在！</button>`;
        document.getElementById('goBtn').onclick = () => { this.step = 2; this.render(); };
      };
    } else if (this.step === 2) {
      stage.innerHTML = `
        <p>高光时刻（示例）：</p>
        <ul>
          <li>这一年我们看到过的精彩瞬间，值得回味</li>
          <li>坚持、热爱与成长，都是最美的注脚</li>
        </ul>
        <button class="btn primary" id="nextStep">继续</button>`;
      document.getElementById('nextStep').onclick = () => { this.step = 4; this.render(); };
    } else if (this.step === 4) {
      stage.innerHTML = `
        <p>应援（示例）：</p>
        <p>愿你在热爱的轨道上一路发光，我们都在为你加油！</p>
        <button class="btn" id="reset">回到开头</button>`;
      document.getElementById('reset').onclick = () => { this.step = 1; this.render(); };
    }
  }
};

// 初始化
function init() {
  updateCountdown();
  setInterval(updateCountdown, 1000);
  spawnGifts();
  story.render();
}
window.addEventListener('load', init);

