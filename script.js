// ==========================================
// ★ あなたの Supabase URL と API キーをここに貼り付けてください
// ==========================================
const SUPABASE_URL = "https://" + "gvaciooxqtpkkicgyzsp" + ".supabase.co";
const SUPABASE_ANON_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imd2YWNpb294cXRwa2tpY2d5enNwIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTYzMTU2NzIsImV4cCI6MjExMTg5MTY3Mn0.wBnzSen-ehvFV40btix42_13m0UssO-o8Eavunof3tU";
const supabaseClient = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

// ★ ゲーム設定・定数
let currentTimeLimit = 10;
let pendingGenre = "";
let currentDifficulty = "";
const DAILY_QUIZ_COUNT = 5;
const GENRE_QUIZ_COUNT = 10;

// ★ ファイルの一番上の外側に置く！
let isDailyMode = false;
let isBattleMode = false;
let currentBattleMode = "normal"; // "normal" / "minute" / "nomiss"
let isBattlePointMatch = false; // ★ trueなら勝敗で±3P変動する
const battlePointModeSelect = document.getElementById("battle-point-mode-select");
let minuteChallengeInterval = null;
let minuteTimeLeft = 60;

// ★ セキュリティ・復元・管理者設定
const IMPOSSIBLE_POINTS_LIMIT = 100000; // 10万P以上はチートとみなす
const SAFE_ALLOWANCE_LIMIT = 8000;      // 1,000P以下は誤作動防止で自動許可
const SECRET_RESTORE_CODE = "RESTORE-7749"; // 誤作動時の復元コード
// ★ 運営管理者リスト（ここに追加したメンバーだけが管理画面に入れます）
const ADMIN_ACCOUNTS = [
  { id: "owner",  pass: "THIS-IS-FAKE-ADMIN-CODE-LOL", label: "開発者（オーナー）" },
  { id: "sub1",   pass: "THIS-IS-NOT-AVAILABLE-CODE-XD", label: "運営スタッフ1" },
  { id: "sub2",   pass: "YOU-CANT-USE-THIS", label: "運営スタッフ2" }
];
let currentAdminLabel = "ADMIN-2026-ONLY-DEVS-c00l-lolXD";
let isCheatDetected = false;

// ★ 連続ログインボーナス報酬（1日目〜7日目以降）
const LOGIN_BONUS_REWARDS =[1,3,5,7,10,15,20];
let pendingLoginBonus = null;

// ★ アップデート情報（更新時はバージョンと一番上の内容を変えるだけ）
const CURRENT_APP_VERSION = "1.7";
const UPDATE_LOGS = [
  {
    version: "v1.7",
    date: "2026年12月15日",
    title: "クリスマスイベント・バトル・チート対策アップデート！",
    details: [
      "🎁 クリスマス限定のスキンを追加しました！",
      "⚔️ バトルで友達と戦うことができる機能を正式にリリースしました！",
      "🛡 localStorageから不正にデータを書き換えることをできなくしました！",
      "🐛 その他のバグ修正をしました！",
    ]
  },
  {
    version: "v1.6",
    date: "2026年12月4日",
    title: "ログインボーナス・フレンド・通報＆安全データベース移行！",
    details: [
      "🎁 毎日連続で報酬がアップする「連続ログインボーナス」を追加しました！",
      "👥 ランキングから申請して登録できる「フレンドリスト」機能を追加しました！",
      "🚨 不正行為を報告できる「通報機能」と誤作動時の「データ復元」を追加しました！",
      "🎯 毎日3つ更新される「デイリークエスト（全10種）」と効果音を追加しました！"
    ]
  }
];


// ★ 使用済みポイントの累計に応じたランク・称号リスト
const RANK_TIERS = [
  { requiredUsed: 0,   icon: "🌱", rankName: "ビギナー",   title: "芽生えのチャレンジャー" },
  { requiredUsed: 30,  icon: "🥉", rankName: "ブロンズ",   title: "コツコツ両替マスター" },
  { requiredUsed: 50,  icon: "🥈", rankName: "シルバー",   title: "知恵のコレクター" },
  { requiredUsed: 100,  icon: "🥇", rankName: "ゴールド",   title: "クイズ賢者" },
  { requiredUsed: 500, icon: "👑", rankName: "レジェンド", title: "伝説のクイズ王" },
  { requiredUsed: 1000, icon: "🌟", rankName: "アルティメット", title: "究極のクイズ王" }
];

// ★ ショップで販売する背景スキン一覧（※色や価格は自由に変更できます）
const SHOP_SKINS = [
  { id: "default",  name: "デフォルト（白グレー）", price: 0,  bg: "#f4f7f6" },
  { id: "skyblue",  name: "スカイブルー",           price: 5,  bg: "linear-gradient(135deg, #a1c4fd 0%, #c2e9fb 100%)" },
  { id: "sunset",   name: "サンセットオレンジ",     price: 10, bg: "linear-gradient(135deg, #f6d365 0%, #fda085 100%)" },
  { id: "forest",   name: "フォレストグリーン",     price: 15, bg: "linear-gradient(135deg, #84fab0 0%, #8fd3f4 100%)" },
  { id: "lavender", name: "ラベンダーミスト",       price: 25, bg: "linear-gradient(135deg, #e0c3fc 0%, #8ec5fc 100%)" },
  { id: "gold",     name: "ロイヤルゴールド",       price: 40, bg: "linear-gradient(135deg, #fddb92 0%, #d1fdff 100%)" },
  { id: "galaxy",   name: "ミッドナイトギャラクシー", price: 60, bg: "linear-gradient(135deg, #30cfd0 0%, #330867 100%)" },
  { id: "burn",   name: "バーンレッド", price: 80, bg: "linear-gradient(135deg, #ff7e7e 0%, #a32d2d 100%)" },
  { id: "ying",   name: "陰陽ブラック", price: 100, bg: "linear-gradient(135deg, #000000 0%, #a5a5a5 100%)" },
  { id: "R_sunset",   name: "ロイヤルサンセット", price: 150, bg: "linear-gradient(135deg, #ff5500 0%, #ff1111 100%)" },
  { id: "mythic",   name: "ミシックイエロー", price: 200, bg: "linear-gradient(135deg, #ffff00 0%, #fcff64 100%)" }
];

let selectedQuestions = [];
let currentQuestionIndex = 0;
let score = 0;
let timerInterval = null;
let cachedFriendIds = [];
let currentReportTarget = null;

// HTML要素の取得
const pointsHeader = document.getElementById("points-header");
const pointsDisplay = document.getElementById("points-display");
const usedPointsDisplay = document.getElementById("used-points-display");
const rankBadge = document.getElementById("rank-badge");
const titleName = document.getElementById("title-name");
const nextRankInfo = document.getElementById("next-rank-info");

const nameSetupScreen = document.getElementById("name-setup-screen");
const initialNameInput = document.getElementById("initial-name-input");
const confirmInitialNameBtn = document.getElementById("confirm-initial-name-btn");
const displayPlayerName = document.getElementById("display-player-name");
const changeNameBtn = document.getElementById("change-name-btn");

const nameChangeModal = document.getElementById("name-change-modal");
const newNameInput = document.getElementById("new-name-input");
const nameChangeError = document.getElementById("name-change-error");
const confirmNameChangeBtn = document.getElementById("confirm-name-change-btn");
const closeNameModalBtn = document.getElementById("close-name-modal-btn");

const startScreen = document.getElementById("start-screen");
const genreScreen = document.getElementById("genre-screen");
const difficultyScreen = document.getElementById("difficulty-screen");
const selectedGenreDisplay = document.getElementById("selected-genre-display");
const diffBtns = document.querySelectorAll(".diff-btn");
const backToGenreBtn = document.getElementById("back-to-genre-btn");
const quizScreen = document.getElementById("quiz-screen");
const resultScreen = document.getElementById("result-screen");

const startBtn = document.getElementById("start-btn");
const dailyBtn = document.getElementById("daily-btn");
const questBtn = document.getElementById("quest-btn");
const shopBtn = document.getElementById("shop-btn");
const skinBtn = document.getElementById("skin-btn");
const rankingBtn = document.getElementById("ranking-btn");
const friendsBtn = document.getElementById("friends-btn");
const feedbackBtn = document.getElementById("feedback-btn");
const aboutBtn = document.getElementById("about-btn");
const resetDataBtn = document.getElementById("reset-data-btn");
const genreButtonsContainer = document.getElementById("genre-buttons");
const backToStartBtn = document.getElementById("back-to-start-btn");

const timerBar = document.getElementById("timer-bar");
const questionProgress = document.getElementById("question-progress");
const genreLabel = document.getElementById("genre-label");
const questionText = document.getElementById("question-text");
const choiceBtns = document.querySelectorAll(".choice-btn");
const feedback = document.getElementById("feedback");
const nextBtn = document.getElementById("next-btn");
const quitQuizBtn = document.getElementById("quit-quiz-btn");
const scoreText = document.getElementById("score-text");
const pointRewardText = document.getElementById("point-reward-text");
const restartBtn = document.getElementById("restart-btn");

const exchangeModal = document.getElementById("exchange-modal");
const modalCurrentPoints = document.getElementById("modal-current-points");
const exchangeAmountInput = document.getElementById("exchange-amount");
const exchangeError = document.getElementById("exchange-error");
const confirmExchangeBtn = document.getElementById("confirm-exchange-btn");
const closeModalBtn = document.getElementById("close-modal-btn");

const rankingModal = document.getElementById("ranking-modal");
const rankingList = document.getElementById("ranking-list");
const closeRankingBtn = document.getElementById("close-ranking-btn");

const shopModal = document.getElementById("shop-modal");
const shopCurrentPoints = document.getElementById("shop-current-points");
const shopList = document.getElementById("shop-list");
const closeShopBtn = document.getElementById("close-shop-btn");

const skinModal = document.getElementById("skin-modal");
const skinList = document.getElementById("skin-list");
const closeSkinBtn = document.getElementById("close-skin-btn");

const feedbackModal = document.getElementById("feedback-modal");
const feedbackCategory = document.getElementById("feedback-category");
const feedbackMessage = document.getElementById("feedback-message");
const feedbackError = document.getElementById("feedback-error");
const sendFeedbackBtn = document.getElementById("send-feedback-btn");
const closeFeedbackBtn = document.getElementById("close-feedback-btn");

const aboutModal = document.getElementById("about-modal");
const closeAboutBtn = document.getElementById("close-about-btn");

const questModal = document.getElementById("quest-modal");
const questList = document.getElementById("quest-list");
const closeQuestBtn = document.getElementById("close-quest-btn");
const reshuffleQuestBtn = document.getElementById("reshuffle-quest-btn"); // ★ 追加

const menuDotsBtn = document.getElementById("menu-dots-btn");
const moreMenuModal = document.getElementById("more-menu-modal");
const closeMoreMenuBtn = document.getElementById("close-more-menu-btn");
const soundToggleBtn = document.getElementById("sound-toggle-btn");

const updateInfoBtn = document.getElementById("update-info-btn");
const updateModal = document.getElementById("update-modal");
const updateModalTitle = document.getElementById("update-modal-title");
const updateModalVersion = document.getElementById("update-modal-version");
const updateModalBody = document.getElementById("update-modal-body");
const closeUpdateBtn = document.getElementById("close-update-btn");

const cheatResetModal = document.getElementById("cheat-reset-modal");
const detectedCheatPoints = document.getElementById("detected-cheat-points");
const forceResetPointsBtn = document.getElementById("force-reset-points-btn");

const restoreMenuBtn = document.getElementById("restore-menu-btn");
const restoreModal = document.getElementById("restore-modal");
const backupStatusText = document.getElementById("backup-status-text");
const restoreCodeInput = document.getElementById("restore-code-input");
const restoreError = document.getElementById("restore-error");
const confirmRestoreBtn = document.getElementById("confirm-restore-btn");
const closeRestoreBtn = document.getElementById("close-restore-btn");

const reportModal = document.getElementById("report-modal");
const reportTargetName = document.getElementById("report-target-name");
const reportTargetPoints = document.getElementById("report-target-points");
const reportReason = document.getElementById("report-reason");
const reportDetail = document.getElementById("report-detail");
const reportError = document.getElementById("report-error");
const sendReportBtn = document.getElementById("send-report-btn");
const closeReportBtn = document.getElementById("close-report-btn");

const adminMenuBtn = document.getElementById("admin-menu-btn");
const adminLoggedInAs = document.getElementById("admin-logged-in-as");
const adminBannedList = document.getElementById("admin-banned-list");

// 通報リストの描画（「リセット」に加えて「🚫 BANする」ボタンも追加）
function loadReportsForAdmin() {
  adminReportList.innerHTML = "<p style='text-align:center;'>読み込み中...</p>";

  supabaseClient
    .from("reports")
    .select("*")
    .eq("status", "pending")
    .then(({ data, error }) => {
      adminReportList.innerHTML = "";
      if (error || !data || data.length === 0) {
        adminReportList.innerHTML = "<p style='text-align:center; color:#666;'>現在未対応の通報はありません。</p>";
        return;
      }

      data.forEach(rep => {
        const card = document.createElement("div");
        card.className = "admin-report-card";
        card.innerHTML =
          "<div><strong>対象：</strong>" + rep.target_name + "（" + rep.target_points + " P）</div>" +
          "<div><strong>理由：</strong>" + rep.reason + "</div>" +
          (rep.detail ? "<div><strong>詳細：</strong>" + rep.detail + "</div>" : "") +
          "<div style='font-size:11px; color:#666;'>通報者：" + rep.reporter_name + "</div>";

        const btnRow = document.createElement("div");
        btnRow.className = "admin-btn-row";

        // 1. ポイントリセットボタン
        const resetExecBtn = document.createElement("button");
        resetExecBtn.className = "admin-reset-exec-btn";
        resetExecBtn.style.backgroundColor = "#fd7e14";
        resetExecBtn.textContent = "🔄 0Pリセット";
        resetExecBtn.addEventListener("click", () => {
          if (!confirm("プレイヤー「" + rep.target_name + "」にポイントリセットをさせますか？")) return;
          executeRemotePointReset(rep.id, rep.target_uid, rep.target_name);
        });

        // 2. アクセス禁止（BAN）ボタン
        const banExecBtn = document.createElement("button");
        banExecBtn.className = "admin-reset-exec-btn";
        banExecBtn.textContent = "🚫 アクセス禁止";
        banExecBtn.addEventListener("click", () => {
          if (!confirm("【重要】\nプレイヤー「" + rep.target_name + "」をサイト閲覧禁止（BAN）にしますか？")) return;
          executeUserBan(rep.id, rep.target_uid, rep.target_name, rep.reason);
        });

        // 3. 却下ボタン
        const dismissBtn = document.createElement("button");
        dismissBtn.className = "admin-dismiss-btn";
        dismissBtn.textContent = "却下";
        dismissBtn.addEventListener("click", () => {
          supabaseClient.from("reports").update({ status: "dismissed" }).eq("id", rep.id).then(() => {
            loadReportsForAdmin();
          });
        });

        btnRow.appendChild(resetExecBtn);
        btnRow.appendChild(banExecBtn);
        btnRow.appendChild(dismissBtn);
        card.appendChild(btnRow);
        adminReportList.appendChild(card);
      });
    });
}

// 対象ユーザーをBANする関数
function executeUserBan(reportId, targetUid, targetName, reason) {
  Promise.all([
    supabaseClient.from("banned_users").upsert({
      user_id: targetUid,
      player_name: targetName,
      reason: reason || "繰り返しの違反行為",
      banned_by: currentAdminLabel
    }),
    supabaseClient.from("ranking").update({ points: 0, is_banned: true }).eq("user_id", targetUid),
    supabaseClient.from("reports").update({ status: "banned" }).eq("id", reportId)
  ]).then(() => {
    alert("🚫 「" + targetName + "」をアクセス禁止（BAN）にしました！");
    loadReportsForAdmin();
    loadBannedUsersForAdmin();
  });
}

// 現在BAN中のユーザー一覧を読み込み、解除できるようにする関数
function loadBannedUsersForAdmin() {
  if (!adminBannedList) return;
  adminBannedList.innerHTML = "<p style='text-align:center;'>読み込み中...</p>";

  supabaseClient
    .from("banned_users")
    .select("*")
    .then(({ data }) => {
      adminBannedList.innerHTML = "";
      if (!data || data.length === 0) {
        adminBannedList.innerHTML = "<p style='text-align:center; color:#666;'>現在BAN中のユーザーはいません。</p>";
        return;
      }

      data.forEach(user => {
        const card = document.createElement("div");
        card.className = "friend-card";
        card.innerHTML = "<div><strong>" + (user.player_name || "不明") + "</strong><br><span style='font-size:11px; color:#666;'>対応：" + (user.banned_by || "運営") + "</span></div>";

        const unbanBtn = document.createElement("button");
        unbanBtn.className = "friend-accept-btn";
        unbanBtn.textContent = "🔓 BAN解除";
        unbanBtn.addEventListener("click", () => {
          if (!confirm("「" + user.player_name + "」のアクセス禁止を解除しますか？")) return;
          Promise.all([
            supabaseClient.from("banned_users").delete().eq("user_id", user.user_id),
            supabaseClient.from("ranking").update({ is_banned: false }).eq("user_id", user.user_id)
          ]).then(() => {
            alert("「" + user.player_name + "」のBANを解除しました。");
            loadBannedUsersForAdmin();
          });
        });

        card.appendChild(unbanBtn);
        adminBannedList.appendChild(card);
      });
    });
}

const adminModal = document.getElementById("admin-modal");
const adminReportList = document.getElementById("admin-report-list");
const closeAdminBtn = document.getElementById("close-admin-btn");

const friendsModal = document.getElementById("friends-modal");
const friendRequestsList = document.getElementById("friend-requests-list");
const friendsListContainer = document.getElementById("friends-list-container");
const closeFriendsBtn = document.getElementById("close-friends-btn");
const loginBonusModal = document.getElementById("login-bonus-modal");
const loginStreakText = document.getElementById("login-streak-text");
const loginResetNotice = document.getElementById("login-reset-notice");
const loginStampGrid = document.getElementById("login-stamp-grid");
const claimLoginBonusBtn = document.getElementById("claim-login-bonus-btn");
// ==========================================
// 画面切り替え関数
// ==========================================
function showOnlyScreen(targetScreen) {
nameSetupScreen.classList.add("hidden");
startScreen.classList.add("hidden");
genreScreen.classList.add("hidden");
difficultyScreen.classList.add("hidden");
quizScreen.classList.add("hidden");
resultScreen.classList.add("hidden");
targetScreen.classList.remove("hidden");
}
// ==========================================
// 効果音システム（Web Audio API）
// ==========================================
let audioCtx = null;
function isSoundEnabled() {
return localStorage.getItem("quizSoundEnabled") !== "false";
}
function updateSoundButtonState() {
if (!soundToggleBtn) return;
if (isSoundEnabled()) {
soundToggleBtn.textContent = "🔊 効果音：ON";
soundToggleBtn.style.backgroundColor = "#28a745";
} else {
soundToggleBtn.textContent = "🔇 効果音：OFF";
soundToggleBtn.style.backgroundColor = "#6c757d";
}
}
function playCorrectSound() {
if (!isSoundEnabled()) return;
try {
if (!audioCtx) {
const AudioContextClass = window.AudioContext || window.webkitAudioContext;
audioCtx = new AudioContextClass();
}
if (audioCtx.state === "suspended") audioCtx.resume();
const now = audioCtx.currentTime;
const osc1 = audioCtx.createOscillator();
const gain1 = audioCtx.createGain();
osc1.type = "sine";
osc1.frequency.setValueAtTime(659.25, now);
gain1.gain.setValueAtTime(0.25, now);
gain1.gain.exponentialRampToValueAtTime(0.001, now + 0.25);
osc1.connect(gain1);
gain1.connect(audioCtx.destination);
osc1.start(now);
osc1.stop(now + 0.25);
const osc2 = audioCtx.createOscillator();
const gain2 = audioCtx.createGain();
osc2.type = "sine";
osc2.frequency.setValueAtTime(523.25, now + 0.18);
gain2.gain.setValueAtTime(0.25, now + 0.18);
gain2.gain.exponentialRampToValueAtTime(0.001, now + 0.65);
osc2.connect(gain2);
gain2.connect(audioCtx.destination);
osc2.start(now + 0.18);
osc2.stop(now + 0.65);
} catch (e) {}
}
function playWrongSound() {
if (!isSoundEnabled()) return;
try {
if (!audioCtx) {
const AudioContextClass = window.AudioContext || window.webkitAudioContext;
audioCtx = new AudioContextClass();
}
if (audioCtx.state === "suspended") audioCtx.resume();
const now = audioCtx.currentTime;
const osc1 = audioCtx.createOscillator();
const gain1 = audioCtx.createGain();
osc1.type = "sawtooth";
osc1.frequency.setValueAtTime(150, now);
gain1.gain.setValueAtTime(0.2, now);
gain1.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
osc1.connect(gain1);
gain1.connect(audioCtx.destination);
osc1.start(now);
osc1.stop(now + 0.18);
const osc2 = audioCtx.createOscillator();
const gain2 = audioCtx.createGain();
osc2.type = "sawtooth";
osc2.frequency.setValueAtTime(130, now + 0.22);
gain2.gain.setValueAtTime(0.2, now + 0.22);
gain2.gain.exponentialRampToValueAtTime(0.001, now + 0.55);
osc2.connect(gain2);
gain2.connect(audioCtx.destination);
osc2.start(now + 0.22);
osc2.stop(now + 0.55);
} catch (e) {}
}
updateSoundButtonState();
if (soundToggleBtn) {
soundToggleBtn.addEventListener("click", () => {
const nextState = !isSoundEnabled();
localStorage.setItem("quizSoundEnabled", String(nextState));
updateSoundButtonState();
if (nextState) playCorrectSound();
});
}
// ==========================================
// ポイント・セキュリティ・バックアップ・ランク管理
// ==========================================
// ★ 端末固有の指紋（Device Fingerprint）を生成する関数（localStorageを消しても同じ端末なら同じ値になる）
function getDeviceFingerprint() {
  const raw = [
    navigator.userAgent,
    navigator.language,
    screen.width + "x" + screen.height,
    screen.colorDepth,
    new Date().getTimezoneOffset(),
    navigator.hardwareConcurrency || "unknown"
  ].join("|");

  let hash = 0;
  for (let i = 0; i < raw.length; i++) {
    const ch = raw.charCodeAt(i);
    hash = ((hash << 5) - hash) + ch;
    hash = hash & hash;
  }
  return "DEV_" + Math.abs(hash).toString(16);
}

// ★ Supabase サーバー認証と連携した改ざん不可能なユーザーID管理
let verifiedServerUid = null;

async function initSecureAuthSession() {
  try {
    const { data: sessionData } = await supabaseClient.auth.getSession();
    if (sessionData && sessionData.session && sessionData.session.user) {
      verifiedServerUid = sessionData.session.user.id;
      localStorage.setItem("quizUserId", verifiedServerUid);
      return verifiedServerUid;
    }

    // 初回アクセス時は Supabase サーバーから暗号署名付きの匿名ユーザーIDを発行してもらう
    const { data: signData, error } = await supabaseClient.auth.signInAnonymously();
    if (!error && signData && signData.user) {
      verifiedServerUid = signData.user.id;
      localStorage.setItem("quizUserId", verifiedServerUid);
      return verifiedServerUid;
    }
  } catch (e) {
    console.warn("認証セッション取得フォールバック:", e);
  }
  return getUserId();
}

function getUserId() {
  // サーバー認証済みのIDがあれば、localStorageが書き換えられても必ずサーバー側の本物のIDを返す！
  if (verifiedServerUid) {
    return verifiedServerUid;
  }
  let uid = localStorage.getItem("quizUserId");
  if (!uid) {
    uid = "user_" + Date.now() + "_" + Math.floor(Math.random() * 100000);
    localStorage.setItem("quizUserId", uid);
  }
  return uid;
}
function generatePointSignature(userId, points, usedPoints) {
const secretKey = "QuizSecret_2026_Hamamatsu_#9821";
const raw = userId + ":" + points + ":" + usedPoints + ":" + secretKey;
let hash = 0;
for (let i = 0; i < raw.length; i++) {
const char = raw.charCodeAt(i);
hash = ((hash << 5) - hash) + char;
hash = hash & hash;
}
return "SIG_" + Math.abs(hash).toString(16);
}
function createSafeBackup(points, usedPoints) {
if (points <= 0 && usedPoints <= 0) return;
if (points >= IMPOSSIBLE_POINTS_LIMIT || usedPoints >= IMPOSSIBLE_POINTS_LIMIT) return;
const backupObj = {
points: points,
usedPoints: usedPoints,
ownedSkins: getOwnedSkins(),
equippedSkin: getEquippedSkinId(),
sig: generatePointSignature(getUserId(), points, usedPoints),
savedAt: new Date().toLocaleString("ja-JP")
};
localStorage.setItem("quizSafeBackupData", JSON.stringify(backupObj));
}
function savePointsSecurely(points, usedPoints, skipBackup) {
const safePoints = Math.max(0, Math.floor(Number(points) || 0));
const safeUsed = Math.max(0, Math.floor(Number(usedPoints) || 0));
const sig = generatePointSignature(getUserId(), safePoints, safeUsed);
localStorage.setItem("quizUserPoints", safePoints);
localStorage.setItem("quizUsedPoints", safeUsed);
localStorage.setItem("quizPointSignature", sig);
if (!skipBackup) {
createSafeBackup(safePoints, safeUsed);
}
}
function checkImpossiblePoints() {
const rawPoints = Number(localStorage.getItem("quizUserPoints")) || 0;
const rawUsed = Number(localStorage.getItem("quizUsedPoints")) || 0;
const total = rawPoints + rawUsed;
if (rawPoints >= IMPOSSIBLE_POINTS_LIMIT || rawUsed >= IMPOSSIBLE_POINTS_LIMIT || total >= IMPOSSIBLE_POINTS_LIMIT) {
isCheatDetected = true;
if (detectedCheatPoints) detectedCheatPoints.textContent = total.toLocaleString() + " P";
if (cheatResetModal) cheatResetModal.classList.remove("hidden");
return true;
}
return false;
}
function verifyLocalPoints() {
if (checkImpossiblePoints()) return false;
const rawPoints = localStorage.getItem("quizUserPoints");
const rawUsed = localStorage.getItem("quizUsedPoints");
const savedSig = localStorage.getItem("quizPointSignature");
if (rawPoints === null && rawUsed === null) return true;
const points = Number(rawPoints) || 0;
const used = Number(rawUsed) || 0;
const total = points + used;
const expectedSig = generatePointSignature(getUserId(), points, used);
if (savedSig !== expectedSig) {
if (total <= SAFE_ALLOWANCE_LIMIT) {
savePointsSecurely(points, used, false);
return true;
}
isCheatDetected = true;
if (detectedCheatPoints) detectedCheatPoints.textContent = total.toLocaleString() + " P（不正な増加を検出）";
if (cheatResetModal) cheatResetModal.classList.remove("hidden");
return false;
}
return true;
}
function getPoints() {
verifyLocalPoints();
return Number(localStorage.getItem("quizUserPoints")) || 0;
}
function getUsedPoints() {
verifyLocalPoints();
return Number(localStorage.getItem("quizUsedPoints")) || 0;
}
function addPoints(amount) {
if (amount <= 0 || amount > 50) return;
const updatedPoints = getPoints() + amount;
const currentUsed = getUsedPoints();
savePointsSecurely(updatedPoints, currentUsed, false);
updatePointsDisplay();
syncScoreToCloud();
}
function getRankStatus(usedPoints) {
let currentIndex = 0;
for (let i = 0; i < RANK_TIERS.length; i++) {
if (usedPoints >= RANK_TIERS[i].requiredUsed) {
currentIndex = i;
}
}
const currentRank = RANK_TIERS[currentIndex];
const nextRank = RANK_TIERS[currentIndex + 1] || null;
return {
index: currentIndex,
current: currentRank,
next: nextRank,
pointsToNext: nextRank ? Math.max(0, nextRank.requiredUsed - usedPoints) : 0
};
}
function updateRankDisplay() {
const used = getUsedPoints();
const status = getRankStatus(used);
rankBadge.textContent = status.current.icon + " " + status.current.rankName;
titleName.textContent = "称号：「" + status.current.title + "」";
if (status.next) {
nextRankInfo.textContent = "次のランク（" + status.next.rankName + "）まで：あと " + status.pointsToNext + " P 使用";
} else {
nextRankInfo.textContent = "✨ 最高ランクに到達しました！";
}
}
function updatePointsDisplay() {
pointsDisplay.textContent = "🏆 " + getPoints() + " P";
usedPointsDisplay.textContent = getUsedPoints() + " P";
updateRankDisplay();
}
if (forceResetPointsBtn) {
forceResetPointsBtn.addEventListener("click", () => {
isCheatDetected = false;
savePointsSecurely(0, 0, true);
localStorage.removeItem("quizOwnedSkins");
localStorage.removeItem("quizEquippedSkin");
applySkin("default");
updatePointsDisplay();
syncScoreToCloud();
if (cheatResetModal) cheatResetModal.classList.add("hidden");
alert("ポイントとスキンを初期状態（0 P）にリセットしました。ルールを守って楽しく遊んでね！");
});
}
// ==========================================
// スキン管理機能
// ==========================================
function getOwnedSkins() {
const saved = localStorage.getItem("quizOwnedSkins");
return saved ? JSON.parse(saved) : ["default"];
}
function saveOwnedSkins(list) {
localStorage.setItem("quizOwnedSkins", JSON.stringify(list));
}
function getEquippedSkinId() {
return localStorage.getItem("quizEquippedSkin") || "default";
}
function applySkin(skinId) {
const target = SHOP_SKINS.find(s => s.id === skinId) || SHOP_SKINS[0];
document.body.style.background = target.bg;
localStorage.setItem("quizEquippedSkin", target.id);
}
function renderShop() {
const current = getPoints();
const owned = getOwnedSkins();
shopCurrentPoints.textContent = current + " P";
shopList.innerHTML = "";
SHOP_SKINS.forEach(skin => {
if (skin.price === 0) return;
const isOwned = owned.includes(skin.id);
const card = document.createElement("div");
card.className = "skin-card";
const info = document.createElement("div");
info.className = "skin-info";
const preview = document.createElement("div");
preview.className = "skin-preview";
preview.style.background = skin.bg;
const textWrap = document.createElement("div");
const title = document.createElement("div");
title.className = "skin-title";
title.textContent = skin.name;
const price = document.createElement("div");
price.className = "skin-price";
price.textContent = "価格：" + skin.price + " P";
textWrap.appendChild(title);
textWrap.appendChild(price);
info.appendChild(preview);
info.appendChild(textWrap);
const btn = document.createElement("button");
btn.className = "skin-action-btn";
if (isOwned) {
btn.textContent = "購入済み";
btn.classList.add("owned");
btn.disabled = true;
} else if (current < skin.price) {
btn.textContent = "ポイント不足";
btn.disabled = true;
} else {
btn.textContent = "購入する";
btn.addEventListener("click", () => buySkin(skin));
}
card.appendChild(info);
card.appendChild(btn);
shopList.appendChild(card);
});
}
function buySkin(skin) {
const current = getPoints();
if (current < skin.price) {
alert("ポイントが足りません！");
return;
}
const prevUsed = getUsedPoints();
const prevRankIndex = getRankStatus(prevUsed).index;
const owned = getOwnedSkins();
if (!owned.includes(skin.id)) {
owned.push(skin.id);
saveOwnedSkins(owned);
}
applySkin(skin.id);
savePointsSecurely(current - skin.price, prevUsed + skin.price, false);
updatePointsDisplay();
syncScoreToCloud();
renderShop();
const newRankStatus = getRankStatus(prevUsed + skin.price);
if (newRankStatus.index > prevRankIndex) {
alert(
"「" + skin.name + "」を購入して適用しました！（" + skin.price + " P 使用）\n" +
"🎉 ランクアップ＆新しい称号をゲット！\n" +
"ランク：" + newRankStatus.current.icon + " " + newRankStatus.current.rankName + "\n" +
"称号：「" + newRankStatus.current.title + "」"
);
} else {
alert("「" + skin.name + "」を購入して背景に適用しました！（使用済みポイント +" + skin.price + " P）");
}
}
function renderSkinSelector() {
const owned = getOwnedSkins();
const equippedId = getEquippedSkinId();
skinList.innerHTML = "";
SHOP_SKINS.forEach(skin => {
if (!owned.includes(skin.id)) return;
const isEquipped = (skin.id === equippedId);
const card = document.createElement("div");
card.className = "skin-card";
const info = document.createElement("div");
info.className = "skin-info";
const preview = document.createElement("div");
preview.className = "skin-preview";
preview.style.background = skin.bg;
const title = document.createElement("div");
title.className = "skin-title";
title.textContent = skin.name;
info.appendChild(preview);
info.appendChild(title);
const btn = document.createElement("button");
btn.className = "skin-action-btn";
if (isEquipped) {
btn.textContent = "適用中";
btn.classList.add("equipped");
btn.disabled = true;
} else {
btn.textContent = "選択する";
btn.addEventListener("click", () => {
applySkin(skin.id);
renderSkinSelector();
});
}
card.appendChild(info);
card.appendChild(btn);
skinList.appendChild(card);
});
}
shopBtn.addEventListener("click", () => {
renderShop();
shopModal.classList.remove("hidden");
});
closeShopBtn.addEventListener("click", () => shopModal.classList.add("hidden"));
skinBtn.addEventListener("click", () => {
renderSkinSelector();
skinModal.classList.remove("hidden");
});
closeSkinBtn.addEventListener("click", () => skinModal.classList.add("hidden"));
// ==========================================
// プレイヤー名管理・日付ヘルパー
// ==========================================
function getPlayerName() {
return localStorage.getItem("quizPlayerName") || "";
}
function getTodayString() {
const now = new Date();
const year = now.getFullYear();
const month = String(now.getMonth() + 1).padStart(2, "0");
const day = String(now.getDate()).padStart(2, "0");
return year + "-" + month + "-" + day;
}
function getYesterdayString() {
const d = new Date();
d.setDate(d.getDate() - 1);
const year = d.getFullYear();
const month = String(d.getMonth() + 1).padStart(2, "0");
const day = String(d.getDate()).padStart(2, "0");
return year + "-" + month + "-" + day;
}
function initScreenByPlayerName() {
const savedName = getPlayerName();
if (!savedName) {
showOnlyScreen(nameSetupScreen);
pointsHeader.classList.add("hidden");
} else {
displayPlayerName.textContent = savedName;
showOnlyScreen(startScreen);
pointsHeader.classList.remove("hidden");
syncScoreToCloud();
}
}
// ★ 同じ名前がすでに使われていないか Supabase でチェックする関数
async function isPlayerNameTaken(targetName) {
  const myUid = getUserId();
  const { data, error } = await supabaseClient
    .from("ranking")
    .select("user_id, name")
    .ilike("name", targetName); // 大文字・小文字を区別せず一致チェック

  if (error) {
    console.error("名前重複チェックエラー:", error);
    return false;
  }
  // 自分以外のユーザーで同じ名前があれば true（使用済み）
  return (data || []).some(row => row.user_id !== myUid);
}

// 最初の画面で「この名前ではじめる」を押したとき（重複チェック付き）
confirmInitialNameBtn.addEventListener("click", async () => {
  const name = initialNameInput.value.trim();
  if (!name) {
    alert("名前を入力してください！");
    return;
  }

  confirmInitialNameBtn.disabled = true;
  confirmInitialNameBtn.textContent = "確認中...";

  const taken = await isPlayerNameTaken(name);
  confirmInitialNameBtn.disabled = false;
  confirmInitialNameBtn.textContent = "この名前ではじめる";

  if (taken) {
    alert("⚠️ その名前「" + name + "」はすでに他のプレイヤーが使っています！別の名前を入力してください。");
    return;
  }

  localStorage.setItem("quizPlayerName", name);
  displayPlayerName.textContent = name;
  showOnlyScreen(startScreen);
  pointsHeader.classList.remove("hidden");
  syncScoreToCloud();
  checkDailyLoginBonus();
});

// ホーム画面の「✏️ 名前を変更」を押したとき
changeNameBtn.addEventListener("click", () => {
  newNameInput.value = getPlayerName();
  nameChangeError.textContent = "";
  nameChangeModal.classList.remove("hidden");
});

closeNameModalBtn.addEventListener("click", () => nameChangeModal.classList.add("hidden"));

// 名前変更モーダルで「変更する」を押したとき（重複チェック付き）
confirmNameChangeBtn.addEventListener("click", async () => {
  const newName = newNameInput.value.trim();
  if (!newName) {
    nameChangeError.textContent = "1文字以上の名前を入力してください。";
    return;
  }

  confirmNameChangeBtn.disabled = true;
  confirmNameChangeBtn.textContent = "確認中...";

  const taken = await isPlayerNameTaken(newName);
  confirmNameChangeBtn.disabled = false;
  confirmNameChangeBtn.textContent = "変更する";

  if (taken) {
    nameChangeError.textContent = "⚠️ その名前はすでに使われています。別の名前にしてください。";
    return;
  }

  localStorage.setItem("quizPlayerName", newName);
  displayPlayerName.textContent = newName;
  nameChangeModal.classList.add("hidden");
  syncScoreToCloud();
  alert("プレイヤー名を「" + newName + "」に変更しました！");
});
function updateDailyButtonState() {
const lastPlayedDate = localStorage.getItem("dailyQuizPlayedDate");
const today = getTodayString();
if (lastPlayedDate === today) {
dailyBtn.disabled = true;
dailyBtn.textContent = "✅ 本日のデイリークイズは挑戦済み（また明日！）";
} else {
dailyBtn.disabled = false;
dailyBtn.textContent = "📅 デイリークイズ（1日1回限定）";
}
}
// ==========================================
// クラウド同期・グローバルランキング（Supabase版）
// ==========================================
function syncScoreToCloud() {
  if (isCheatDetected || checkImpossiblePoints()) return;
  const name = getPlayerName();
  if (!name) return;
  const uid = getUserId();
  const totalPoints = getPoints() + getUsedPoints();
  const myAvatar = localStorage.getItem("quizUserAvatarUrl") || null;

  supabaseClient
    .from("ranking")
    .upsert({
      user_id: uid,
      name: name,
      points: totalPoints,
      avatar_url: myAvatar, // ★ プロフィールアイコンも消えないように同期
      device_hash: getDeviceFingerprint(),
      updated_at: new Date().toISOString()
    })
    .then(({ error }) => {
      if (error) console.error("ランキング同期エラー:", error);
    });
}

rankingBtn.addEventListener("click", () => {
  syncScoreToCloud();
  rankingModal.classList.remove("hidden");
  renderGlobalRanking();
});

closeRankingBtn.addEventListener("click", () => rankingModal.classList.add("hidden"));

function renderGlobalRanking() {
  rankingList.innerHTML = "ランキングを読み込み中...";
  const myUid = getUserId();

  // 初期アイコン（未設定時の人型プレースホルダー）
  const fallbackAvatar = (typeof DEFAULT_USER_AVATAR !== "undefined")
    ? DEFAULT_USER_AVATAR
    : "data:image/svg+xml;utf8," + encodeURIComponent(
        '<svg xmlns="http://w3.org" viewBox="0 0 64 64">' +
          '<rect width="64" height="64" rx="32" fill="#e2e8f0"/>' +
          '<circle cx="32" cy="24" r="12" fill="#94a3b8"/>' +
          '<path d="M12 56c0-11 9-18 20-18s20 7 20 18" fill="#94a3b8"/>' +
        '</svg>'
      );

  supabaseClient
    .from("ranking")
    .select("*")
    .lt("points", IMPOSSIBLE_POINTS_LIMIT)
    .order("points", { ascending: false })
    .limit(50)
    .then(({ data, error }) => {
      rankingList.innerHTML = "";
      if (error) {
        console.error("ランキング取得エラー:", error);
        rankingList.innerHTML = "ランキングの読み込みに失敗しました。Supabase設定を確認してください。";
        return;
      }
      if (!data || data.length === 0) {
        rankingList.innerHTML = "まだランキングデータがありません";
        return;
      }

      data.forEach((player, rankIndex) => {
        const isMe = (player.user_id === myUid);
        const li = document.createElement("li");
        li.classList.add("ranking-item");
        if (isMe) li.classList.add("is-me");

        const rankNum = rankIndex + 1;
        let rankDisplay = rankNum + "位";
        if (rankNum === 1) rankDisplay = "🥇 1位";
        if (rankNum === 2) rankDisplay = "🥈 2位";
        if (rankNum === 3) rankDisplay = "🥉 3位";

        const rankSpan = document.createElement("span");
        rankSpan.className = "ranking-rank";
        rankSpan.textContent = rankDisplay;

        // ★ プロフィールアイコン（未設定時は初期アイコンを表示）
        const avatarImg = document.createElement("img");
        avatarImg.className = "ranking-avatar";
        avatarImg.alt = "アイコン";
        const myLocalAvatar = isMe ? localStorage.getItem("quizUserAvatarUrl") : null;
        avatarImg.src = myLocalAvatar || player.avatar_url || fallbackAvatar;
        avatarImg.onerror = () => {
          avatarImg.src = fallbackAvatar;
        };
        avatarImg.style.cssText =
          "width: 30px; height: 30px; border-radius: 50%; object-fit: cover; margin-right: 6px; vertical-align: middle; flex-shrink: 0; border: 1px solid #cbd5e1; background: #f1f5f9;";

        const nameSpan = document.createElement("span");
        nameSpan.className = "ranking-name";
        nameSpan.textContent = (player.name || "ゲスト") + (isMe ? "（あなた）" : "");

        const pointsSpan = document.createElement("span");
        pointsSpan.className = "ranking-points";
        pointsSpan.textContent = (player.points || 0) + " P";

        li.appendChild(rankSpan);
        li.appendChild(avatarImg); // ★ 名前のすぐ左にアイコンを配置
        li.appendChild(nameSpan);
        li.appendChild(pointsSpan);

        if (!isMe) {
          const isAlreadyFriend = cachedFriendIds.includes(player.user_id);
          const friendAddBtn = document.createElement("button");
          friendAddBtn.className = "friend-mini-btn";
          if (isAlreadyFriend) {
            friendAddBtn.textContent = "🤝 フレンド済";
            friendAddBtn.disabled = true;
          } else {
            friendAddBtn.textContent = "🤝 フレンドになる";
            friendAddBtn.addEventListener("click", () => {
              sendFriendRequest(player.user_id, player.name || "ゲスト", friendAddBtn);
            });
          }
          li.appendChild(friendAddBtn);

          const repBtn = document.createElement("button");
          repBtn.className = "report-mini-btn";
          repBtn.textContent = "🚨 通報";
          repBtn.addEventListener("click", () => {
            openReportModal(player.user_id, player.name || "ゲスト", player.points || 0);
          });
          li.appendChild(repBtn);
        }

        rankingList.appendChild(li);
      });
    });
}
// ==========================================
// ポイント両替モーダル
// ==========================================
pointsDisplay.addEventListener("click", () => {
const current = getPoints();
modalCurrentPoints.textContent = current + " P";
exchangeAmountInput.value = "";
exchangeAmountInput.max = current;
exchangeError.textContent = "";
exchangeModal.classList.remove("hidden");
});
closeModalBtn.addEventListener("click", () => exchangeModal.classList.add("hidden"));
confirmExchangeBtn.addEventListener("click", () => {
const current = getPoints();
const amount = Math.floor(Number(exchangeAmountInput.value));
if (!amount || amount <= 0) {
exchangeError.textContent = "1以上の数字を入力してください。";
return;
}
if (amount > current) {
exchangeError.textContent = "所持ポイントが足りません！";
return;
}
const prevUsed = getUsedPoints();
const prevRankIndex = getRankStatus(prevUsed).index;
savePointsSecurely(current - amount, prevUsed + amount, false);
updatePointsDisplay();
syncScoreToCloud();
exchangeModal.classList.add("hidden");
const newRankStatus = getRankStatus(prevUsed + amount);
if (newRankStatus.index > prevRankIndex) {
alert(
amount + " P を両替しました！\n" +
"🎉 ランクアップ＆新しい称号をゲット！\n" +
"ランク：" + newRankStatus.current.icon + " " + newRankStatus.current.rankName + "\n" +
"称号：「" + newRankStatus.current.title + "」"
);
} else {
alert(amount + " P を両替しました！");
}
});
// ==========================================
// デイリークエストシステム（10種類）
// ==========================================
function shuffleArray(array) {
const copied = [...array];
for (let i = copied.length - 1; i > 0; i--) {
const j = Math.floor(Math.random() * (i + 1));
[copied[i], copied[j]] = [copied[j], copied[i]];
}
return copied;
}
function generateDailyQuests() {
const genres = Object.keys(quizDataByGenre);
const shuffledGenres = shuffleArray(genres);
const g1 = shuffledGenres[0] || genres[0];
const g2 = shuffledGenres[1] || genres[0];
const g3 = shuffledGenres[2] || genres[0];
const candidates = [
{ id: "q_master_perfect", type: "genre_diff_perfect", targetGenre: g1, targetDiff: "マスター", title: "「" + g1 + "」の難易度【マスター】で全問正解する", reward: 8, progress: 0, goal: 1, completed: false, claimed: false },
{ id: "q_hard_perfect", type: "genre_diff_perfect", targetGenre: g2, targetDiff: "難しい", title: "「" + g2 + "」の難易度【難しい】で全問正解する", reward: 6, progress: 0, goal: 1, completed: false, claimed: false },
{ id: "q_normal_up_perfect", type: "genre_normal_up_perfect", targetGenre: g3, title: "「" + g3 + "」の難易度【普通(中級)】以上で全問正解する", reward: 5, progress: 0, goal: 1, completed: false, claimed: false },
{ id: "q_genre_perfect", type: "genre_perfect", targetGenre: g1, title: "「" + g1 + "」のクイズで全問正解する（難易度自由）", reward: 4, progress: 0, goal: 1, completed: false, claimed: false },
{ id: "q_genre_play_2", type: "genre_play", targetGenre: g2, title: "「" + g2 + "」のクイズを2回最後までプレイする", reward: 4, progress: 0, goal: 2, completed: false, claimed: false },
{ id: "q_any_master_clear", type: "diff_exact_clear", targetDiff: "マスター", title: "どのジャンルでも難易度【マスター】を最後までクリアする", reward: 5, progress: 0, goal: 1, completed: false, claimed: false },
{ id: "q_hard_up_clear_2", type: "diff_hard_up_clear", title: "難易度【難しい】以上のクイズを2回クリアする", reward: 5, progress: 0, goal: 2, completed: false, claimed: false },
{ id: "q_any_perfect_2", type: "any_perfect", title: "どのクイズでも全問正解を2回達成する", reward: 6, progress: 0, goal: 2, completed: false, claimed: false },
{ id: "q_play_count_3", type: "play_count", title: "クイズを3回最後までプレイする", reward: 4, progress: 0, goal: 3, completed: false, claimed: false },
{ id: "q_daily_play", type: "daily_play", title: "本日のデイリークイズに挑戦する", reward: 3, progress: 0, goal: 1, completed: false, claimed: false }
];
return shuffleArray(candidates).slice(0, 3);
}
function getTodayQuests() {
const today = getTodayString();
const savedDate = localStorage.getItem("quizDailyQuestDate");
const savedData = localStorage.getItem("quizDailyQuestList");
if (savedDate === today && savedData) {
return JSON.parse(savedData);
}
const newQuests = generateDailyQuests();
localStorage.setItem("quizDailyQuestDate", today);
localStorage.setItem("quizDailyQuestList", JSON.stringify(newQuests));
return newQuests;
}
function saveTodayQuests(quests) {
localStorage.setItem("quizDailyQuestDate", getTodayString());
localStorage.setItem("quizDailyQuestList", JSON.stringify(quests));
updateQuestButtonBadge();
}
function updateQuestButtonBadge() {
const quests = getTodayQuests();
const claimableCount = quests.filter(q => q.completed && !q.claimed).length;
if (claimableCount > 0) {
questBtn.textContent = "🎯 デイリークエスト（🎁 報酬 " + claimableCount + "件 受取可！）";
} else {
questBtn.textContent = "🎯 デイリークエスト（毎日更新）";
}
}
function checkAndUpdateQuests(resultInfo) {
const quests = getTodayQuests();
let newlyCompletedNames = [];
quests.forEach(q => {
if (q.completed) return;
let matched = false;
if (q.type === "genre_diff_perfect") {
if (!resultInfo.isDaily && resultInfo.genre === q.targetGenre && resultInfo.difficulty === q.targetDiff && resultInfo.isPerfect) matched = true;
} else if (q.type === "genre_normal_up_perfect") {
const okDiffs = ["普通(中級)", "難しい", "マスター"];
if (!resultInfo.isDaily && resultInfo.genre === q.targetGenre && okDiffs.includes(resultInfo.difficulty) && resultInfo.isPerfect) matched = true;
} else if (q.type === "genre_perfect") {
if (!resultInfo.isDaily && resultInfo.genre === q.targetGenre && resultInfo.isPerfect) matched = true;
} else if (q.type === "genre_play") {
if (!resultInfo.isDaily && resultInfo.genre === q.targetGenre) matched = true;
} else if (q.type === "diff_exact_clear") {
if (!resultInfo.isDaily && resultInfo.difficulty === q.targetDiff) matched = true;
} else if (q.type === "diff_hard_up_clear") {
if (!resultInfo.isDaily && (resultInfo.difficulty === "難しい" || resultInfo.difficulty === "マスター")) matched = true;
} else if (q.type === "any_perfect") {
if (resultInfo.isPerfect) matched = true;
} else if (q.type === "play_count") {
matched = true;
} else if (q.type === "daily_play") {
if (resultInfo.isDaily) matched = true;
}
if (matched) {
q.progress = Math.min(q.goal, q.progress + 1);
if (q.progress >= q.goal) {
q.completed = true;
newlyCompletedNames.push(q.title);
}
}
});
saveTodayQuests(quests);
return newlyCompletedNames;
}
// ★ 本日のリシャッフル回数を取得する関数（日付が変わると0に戻る）
function getTodayReshuffleCount() {
  const today = getTodayString();
  const savedDate = localStorage.getItem("quizQuestReshuffleDate");
  if (savedDate !== today) {
    return 0;
  }
  return Number(localStorage.getItem("quizQuestReshuffleCount")) || 0;
}

// ★ 次のリシャッフルに必要なポイント数を計算（最初は3P、以降+3Pずつ増加）
function getNextReshuffleCost() {
  const count = getTodayReshuffleCount();
  return 10 + (count * 10); // 0回目→3P, 1回目→6P, 2回目→9P...
}

// ★ リシャッフルボタンの表示と有効/無効を更新する関数
function updateReshuffleButtonState() {
  if (!reshuffleQuestBtn) return;
  const cost = getNextReshuffleCost();
  const currentPoints = getPoints();

  reshuffleQuestBtn.textContent = "🔄 クエストをリシャッフル（" + cost + " P）";
  reshuffleQuestBtn.disabled = (currentPoints < cost);
}

// クエスト一覧画面を描画する関数
function renderQuestModal() {
  const quests = getTodayQuests();
  questList.innerHTML = "";

  quests.forEach(q => {
    const card = document.createElement("div");
    card.className = "quest-card";
    if (q.completed && !q.claimed) card.classList.add("completed");

    const info = document.createElement("div");
    info.className = "quest-info";

    const title = document.createElement("div");
    title.className = "quest-title";
    title.textContent = q.title;

    const meta = document.createElement("div");
    meta.className = "quest-meta";

    const rewardSpan = document.createElement("span");
    rewardSpan.className = "quest-reward-tag";
    rewardSpan.textContent = "報酬：+" + q.reward + " P";

    const progSpan = document.createElement("span");
    progSpan.textContent = "進捗：" + q.progress + " / " + q.goal;

    meta.appendChild(rewardSpan);
    meta.appendChild(progSpan);
    info.appendChild(title);
    info.appendChild(meta);

    const btn = document.createElement("button");
    btn.className = "quest-claim-btn";

    if (q.claimed) {
      btn.textContent = "受取済み";
      btn.classList.add("claimed");
      btn.disabled = true;
    } else if (q.completed) {
      btn.textContent = "🎁 報酬をゲット";
      btn.addEventListener("click", () => claimQuestReward(q.id));
    } else {
      btn.textContent = "未達成";
      btn.classList.add("uncompleted");
      btn.disabled = true;
    }

    card.appendChild(info);
    card.appendChild(btn);
    questList.appendChild(card);
  });

  // ★ リシャッフルボタンの必要ポイント表示も更新する
  updateReshuffleButtonState();
}

function claimQuestReward(questId) {
  const quests = getTodayQuests();
  const target = quests.find(q => q.id === questId);
  if (!target || !target.completed || target.claimed) return;

  target.claimed = true;
  saveTodayQuests(quests);
  addPoints(target.reward);
  playCorrectSound();
  renderQuestModal();
  alert("🎉 クエスト報酬 +" + target.reward + " P をゲットしました！");
}

// ★ リシャッフルボタンを押したときの処理
if (reshuffleQuestBtn) {
  reshuffleQuestBtn.addEventListener("click", () => {
    const cost = getNextReshuffleCost();
    const currentPoints = getPoints();

    if (currentPoints < cost) {
      alert("ポイントが足りません！（必要ポイント：" + cost + " P）");
      return;
    }

    // 未受取の報酬がある場合は確認を出す
    const currentQuests = getTodayQuests();
    const hasUnclaimed = currentQuests.some(q => q.completed && !q.claimed);
    const confirmMsg = hasUnclaimed
      ? "⚠️ まだ受け取っていないクエスト報酬があります！\n" + cost + " P を使って本当に新しいクエストに入れ替えますか？"
      : cost + " P を使って新しいクエスト3つにリシャッフルしますか？\n（※リシャッフル後は次回 " + (cost + 3) + " P になります）";

    if (!confirm(confirmMsg)) return;

    // 1. 所持ポイントを減らし、使用済みポイントに加算（ランク経験値にもなる）
    const prevUsed = getUsedPoints();
    savePointsSecurely(currentPoints - cost, prevUsed + cost, false);

    // 2. 本日のリシャッフル回数を +1 記録
    const today = getTodayString();
    const nextCount = getTodayReshuffleCount() + 1;
    localStorage.setItem("quizQuestReshuffleDate", today);
    localStorage.setItem("quizQuestReshuffleCount", nextCount);

    // 3. 新しいクエスト3つを生成して保存
    const newQuests = generateDailyQuests();
    saveTodayQuests(newQuests);

    updatePointsDisplay();
    syncScoreToCloud();
    playCorrectSound();
    renderQuestModal();

    alert("🔄 クエストを新しく入れ替えました！（次回のリシャッフル：" + getNextReshuffleCost() + " P）");
  });
}

questBtn.addEventListener("click", () => {
  renderQuestModal();
  questModal.classList.remove("hidden");
});
closeQuestBtn.addEventListener("click", () => questModal.classList.add("hidden"));
// ==========================================
// クイズ進行ロジック（選択肢シャッフル・中断ボタン対応）
// ==========================================
function prepareShuffledQuestion(quizItem) {
const correctAnswerText = quizItem.choices[quizItem.correct];
const shuffledChoices = shuffleArray(quizItem.choices);
const newCorrectIndex = shuffledChoices.indexOf(correctAnswerText);
return {
...quizItem,
choices: shuffledChoices,
correct: newCorrectIndex
};
}
startBtn.addEventListener("click", () => {
showOnlyScreen(genreScreen);
renderGenreButtons();
});
if (backToStartBtn) {
backToStartBtn.addEventListener("click", () => {
showOnlyScreen(startScreen);
updateDailyButtonState();
updateQuestButtonBadge();
});
}
function renderGenreButtons() {
genreButtonsContainer.innerHTML = "";
const genres = Object.keys(quizDataByGenre);
genres.forEach(genre => {
const btn = document.createElement("button");
const count = quizDataByGenre[genre].length;
btn.textContent = genre + " (" + count + "問)";
btn.classList.add("btn");
btn.addEventListener("click", () => openDifficultyScreen(genre));
genreButtonsContainer.appendChild(btn);
});
}
function openDifficultyScreen(genre) {
pendingGenre = genre;
selectedGenreDisplay.textContent = "選択中のジャンル：" + genre;
showOnlyScreen(difficultyScreen);
}
if (backToGenreBtn) {
backToGenreBtn.addEventListener("click", () => {
showOnlyScreen(genreScreen);
});
}
diffBtns.forEach(btn => {
btn.addEventListener("click", () => {
currentTimeLimit = Number(btn.dataset.time);
currentDifficulty = btn.dataset.name;
startQuizByGenre(pendingGenre);
});
});
function startQuizByGenre(genre) {
isDailyMode = false;
selectedQuestions = shuffleArray(quizDataByGenre[genre])
.slice(0, GENRE_QUIZ_COUNT)
.map(prepareShuffledQuestion);
currentQuestionIndex = 0;
score = 0;
showOnlyScreen(quizScreen);
genreLabel.textContent = "ジャンル：" + genre + "【" + currentDifficulty + "・" + currentTimeLimit + "秒】";
showQuestion();
}
dailyBtn.addEventListener("click", () => {
if (localStorage.getItem("dailyQuizPlayedDate") === getTodayString()) {
updateDailyButtonState();
return;
}
isDailyMode = true;
currentTimeLimit = 10;
let allQuestions = [];
for (const genre in quizDataByGenre) {
const questionsWithGenre = quizDataByGenre[genre].map(q => ({
...q,
originalGenre: genre
}));
allQuestions = allQuestions.concat(questionsWithGenre);
}
selectedQuestions = shuffleArray(allQuestions)
.slice(0, DAILY_QUIZ_COUNT)
.map(prepareShuffledQuestion);
currentQuestionIndex = 0;
score = 0;
showOnlyScreen(quizScreen);
showQuestion();
});
function showQuestion() {
  feedback.textContent = "";
  nextBtn.classList.add("hidden");

  // ★ 友達対戦モード（isBattleMode === true）のときだけ VS バーを表示し、それ以外は必ず隠す！
  const sb = document.getElementById("battle-scoreboard");
  if (sb) {
    if (isBattleMode) {
      sb.classList.remove("hidden");
      if (typeof updateBattleScoreboardUI === "function") {
        updateBattleScoreboardUI();
      }
    } else {
      sb.classList.add("hidden");
    }
  }

  // ★ 友達対戦中は「途中でやめる」ボタンを隠して押せなくする！
  if (quitQuizBtn) {
    if (isBattleMode) {
      quitQuizBtn.classList.add("hidden");
    } else {
      quitQuizBtn.classList.remove("hidden");
    }
  }

  const currentQuiz = selectedQuestions[currentQuestionIndex];
  if (!currentQuiz) return;
if (questionProgress) {
  if (isBattleMode && currentBattleMode !== "normal") {
    // ★ ミニッツチャレンジ・ノーミスモードでは「第○/○問」を隠す！
    questionProgress.classList.add("hidden");
  } else {
    questionProgress.classList.remove("hidden");
    questionProgress.textContent = "第 " + (currentQuestionIndex + 1) + " / " + selectedQuestions.length + " 問";
  }
}
if (isDailyMode) {
genreLabel.textContent = "📅 デイリークイズ（" + currentQuiz.originalGenre + "）";
}
questionText.textContent = currentQuiz.question;
choiceBtns.forEach((btn, index) => {
btn.textContent = currentQuiz.choices[index];
btn.disabled = false;
btn.style.backgroundColor = "#e9ecef";
btn.style.color = "#333";
});
startTimer();
}
function startTimer() {
  clearInterval(timerInterval);
  // ★ ミニッツチャレンジ中は1問ごとの個別タイマーは動かさない（全体60秒タイマーを使う）
  if (isBattleMode && currentBattleMode === "minute") return;
let timeLeft = currentTimeLimit;
timerBar.style.width = "100%";
timerBar.style.backgroundColor = "#28a745";
const intervalMs = 50;
timerInterval = setInterval(() => {
timeLeft -= intervalMs / 1000;
const percentage = Math.max(0, (timeLeft / currentTimeLimit) * 100);
timerBar.style.width = percentage + "%";
if (percentage <= 25) {
timerBar.style.backgroundColor = "#dc3545";
} else if (percentage <= 50) {
timerBar.style.backgroundColor = "#ffc107";
}
if (timeLeft <= 0) {
clearInterval(timerInterval);
handleTimeUp();
// handleTimeUp() の末尾に以下を追加：
if (isBattleMode && currentBattleMode === "nomiss") {
  nextBtn.classList.add("hidden");
  feedback.textContent = "💀 時間切れ！ノーミス失敗で終了…";
  setTimeout(() => showResult(), 1200);
  return;
}

// 選択肢クリック時の不正解（else）の末尾にも以下を追加：
if (isBattleMode && currentBattleMode === "nomiss") {
  nextBtn.classList.add("hidden");
  feedback.textContent = "💀 不正解！ノーミス失敗で終了…";
  setTimeout(() => showResult(), 1200);
  return;
}
}
}, intervalMs);
}
function highlightAllChoices(correctIndex) {
choiceBtns.forEach((btn, i) => {
if (i === correctIndex) {
btn.style.backgroundColor = "#28a745";
btn.style.color = "white";
} else {
btn.style.backgroundColor = "#dc3545";
btn.style.color = "white";
}
});
}
// 時間切れになったときの処理
function handleTimeUp() {
  const currentQuiz = selectedQuestions[currentQuestionIndex];
  if (!currentQuiz) return;

  playWrongSound();
  choiceBtns.forEach(b => b.disabled = true);
  highlightAllChoices(currentQuiz.correct);

  // ★ ノーミスモードのときは時間切れでも即終了！
  if (isBattleMode && currentBattleMode === "nomiss") {
    feedback.textContent = "💀 時間切れ！ノーミス失敗で終了…";
    feedback.style.color = "red";
    nextBtn.classList.add("hidden");
    setTimeout(() => showResult(), 1200);
    return;
  }

  feedback.textContent = "⏰ 時間切れ！";
  feedback.style.color = "red";
  nextBtn.classList.remove("hidden");
}

// 選択肢ボタンを押したときの処理
// 選択肢ボタンを押したときの処理（btn.onclick にして2重反応を完全防止）
choiceBtns.forEach((btn, index) => {
  btn.onclick = () => {
    clearInterval(timerInterval);

    const currentQuiz = selectedQuestions[currentQuestionIndex];
    if (!currentQuiz) return;

    choiceBtns.forEach(b => b.disabled = true);

    if (index === currentQuiz.correct) {
      playCorrectSound();
      feedback.textContent = "⭕ 正解！";
      feedback.style.color = "green";
      btn.style.backgroundColor = "#28a745";
      btn.style.color = "white";
      score++;
      if (isBattleMode) syncMyBattleProgress(false);
    } else {
      playWrongSound();
      highlightAllChoices(currentQuiz.correct);

      // ノーミスモードのときは1回でも不正解になったら即終了
      if (isBattleMode && currentBattleMode === "nomiss") {
        feedback.textContent = "💀 不正解！ノーミス失敗で終了…";
        feedback.style.color = "red";
        nextBtn.classList.add("hidden");
        setTimeout(() => showResult(), 1200);
        return;
      }

      feedback.textContent = "❌ 不正解…";
      feedback.style.color = "red";
    }

    nextBtn.classList.remove("hidden");
  };
});
// ★ addEventListener ではなく onclick にすることで、絶対に1問ずつしか進まないようにする！
nextBtn.onclick = () => {
  currentQuestionIndex++;
  if (isBattleMode) {
    syncMyBattleProgress(false);
  }
  if (currentQuestionIndex < selectedQuestions.length) {
    showQuestion();
  } else {
    showResult();
  }
};
if (currentQuestionIndex < selectedQuestions.length) {
showQuestion();
} else {
showResult();
}
if (quitQuizBtn) {
quitQuizBtn.addEventListener("click", () => {
if (!confirm("クイズを途中でやめてホーム画面に戻りますか？\n（※今回のスコアやクエスト進捗は記録されません）")) return;
clearInterval(timerInterval);
selectedQuestions = [];
currentQuestionIndex = 0;
showOnlyScreen(startScreen);
updateDailyButtonState();
updateQuestButtonBadge();
});
}
function showResult() {
clearInterval(timerInterval);
showOnlyScreen(resultScreen);
scoreText.textContent = selectedQuestions.length + "問中、" + score + "問正解でした！";
if (isBattleMode) {
  syncMyBattleProgress(true);
  pointRewardText.style.whiteSpace = "pre-line";
  pointRewardText.textContent = "⏳ 相手の終了を待っています...（完了すると勝敗が出ます！）";
  restartBtn.textContent = "スタート画面に戻る";
  waitForBattleFinalResult();
  return;
}
const isPerfect = (score === selectedQuestions.length);
const completedQuests = checkAndUpdateQuests({
isDaily: isDailyMode,
genre: pendingGenre,
difficulty: currentDifficulty,
isPerfect: isPerfect
});
let rewardMessages = [];
if (isDailyMode) {
let earnedPoints = 0;
if (isPerfect) {
earnedPoints = 10;
rewardMessages.push("🎉 全問正解ボーナス！ +10 P 獲得！");
} else {
earnedPoints = 3;
rewardMessages.push("✨ 参加賞！ +3 P 獲得！");
}
addPoints(earnedPoints);
localStorage.setItem("dailyQuizPlayedDate", getTodayString());
updateDailyButtonState();
restartBtn.textContent = "スタート画面に戻る";
} else {
restartBtn.textContent = "ジャンル選びに戻る";
}
if (completedQuests.length > 0) {
rewardMessages.push("🎯 デイリークエスト達成！（ホームの「クエスト」から報酬を受け取れます）");
}
pointRewardText.style.whiteSpace = "pre-line";
pointRewardText.textContent = rewardMessages.join("\n");
}
restartBtn.addEventListener("click", () => {
  // ★ デイリークイズ後、または友達対戦後（「スタート画面に戻る」になっているとき）はホームへ戻る！
  if (isDailyMode || isBattleMode || restartBtn.textContent === "スタート画面に戻る") {
    isBattleMode = false;
    stopBattlePolling();
    if (battleScoreboard) battleScoreboard.classList.add("hidden");

    showOnlyScreen(startScreen);
    updateDailyButtonState();
    updateQuestButtonBadge();
  } else {
    showOnlyScreen(genreScreen);
    renderGenreButtons(); // ★ 念のためジャンルボタンも確実に再描画する
  }
});
// ==========================================
// ・・・メニュー・フィードバック・ゲーム説明・リセット
// ==========================================
if (menuDotsBtn) {
menuDotsBtn.addEventListener("click", () => moreMenuModal.classList.remove("hidden"));
}
if (closeMoreMenuBtn) {
closeMoreMenuBtn.addEventListener("click", () => moreMenuModal.classList.add("hidden"));
}
if (aboutBtn) {
aboutBtn.addEventListener("click", () => {
if (moreMenuModal) moreMenuModal.classList.add("hidden");
aboutModal.classList.remove("hidden");
});
}
if (closeAboutBtn) {
closeAboutBtn.addEventListener("click", () => aboutModal.classList.add("hidden"));
}
if (feedbackBtn) {
feedbackBtn.addEventListener("click", () => {
if (moreMenuModal) moreMenuModal.classList.add("hidden");
feedbackMessage.value = "";
feedbackError.textContent = "";
feedbackModal.classList.remove("hidden");
});
}
if (closeFeedbackBtn) {
closeFeedbackBtn.addEventListener("click", () => feedbackModal.classList.add("hidden"));
}
if (sendFeedbackBtn) {
sendFeedbackBtn.addEventListener("click", () => {
const message = feedbackMessage.value.trim();
const category = feedbackCategory.value;
if (!message) {
feedbackError.textContent = "メッセージを入力してください。";
return;
}
sendFeedbackBtn.disabled = true;
sendFeedbackBtn.textContent = "送信中...";
supabaseClient
.from("feedbacks")
.insert({
player_name: getPlayerName() || "ゲスト",
user_id: getUserId(),
category: category,
message: message
})
.then(({ error }) => {
sendFeedbackBtn.disabled = false;
sendFeedbackBtn.textContent = "送信する";
if (error) {
feedbackError.textContent = "送信に失敗しました。";
} else {
feedbackModal.classList.add("hidden");
alert("ご意見ありがとうございます！開発者に送信されました。");
}
});
});
}
if (resetDataBtn) {
resetDataBtn.addEventListener("click", () => {
localStorage.removeItem("dailyQuizPlayedDate");
localStorage.removeItem("quizUserPoints");
localStorage.removeItem("quizUsedPoints");
localStorage.removeItem("quizPointSignature");
localStorage.removeItem("quizSafeBackupData");
localStorage.removeItem("quizPlayerName");
localStorage.removeItem("quizOwnedSkins");
localStorage.removeItem("quizEquippedSkin");
localStorage.removeItem("quizDailyQuestDate");
localStorage.removeItem("quizDailyQuestList");
localStorage.removeItem("quizLastSeenVersion");
localStorage.removeItem("quizLastLoginClaimDate");
localStorage.removeItem("quizLoginStreak");
localStorage.removeItem("quizQuestReshuffleDate");
localStorage.removeItem("quizQuestReshuffleCount");
initialNameInput.value = "";
applySkin("default");
updatePointsDisplay();
updateDailyButtonState();
updateQuestButtonBadge();
if (moreMenuModal) moreMenuModal.classList.add("hidden");
initScreenByPlayerName();
alert("すべてのデータをリセットしました！");
});
}
// ==========================================
// データ復元（誤作動救済）システム
// ==========================================
if (restoreMenuBtn) {
restoreMenuBtn.addEventListener("click", () => {
if (moreMenuModal) moreMenuModal.classList.add("hidden");
restoreCodeInput.value = "";
restoreError.textContent = "";
const rawBackup = localStorage.getItem("quizSafeBackupData");
if (rawBackup) {
const backup = JSON.parse(rawBackup);
backupStatusText.textContent = "保存済みバックアップ：所持 " + backup.points + " P / 使用済 " + backup.usedPoints + " P（" + backup.savedAt + "）";
} else {
backupStatusText.textContent = "現在保存されているバックアップデータはありません。";
}
restoreModal.classList.remove("hidden");
});
}
if (closeRestoreBtn) {
closeRestoreBtn.addEventListener("click", () => restoreModal.classList.add("hidden"));
}
if (confirmRestoreBtn) {
confirmRestoreBtn.addEventListener("click", () => {
const inputCode = restoreCodeInput.value.trim();
if (inputCode !== SECRET_RESTORE_CODE) {
restoreError.textContent = "復元コードが正しくありません。";
return;
}
const rawBackup = localStorage.getItem("quizSafeBackupData");
if (!rawBackup) {
restoreError.textContent = "復元できるバックアップデータが見つかりません。";
return;
}
const backup = JSON.parse(rawBackup);
const expectedSig = generatePointSignature(getUserId(), backup.points, backup.usedPoints);
if (backup.sig !== expectedSig || backup.points >= IMPOSSIBLE_POINTS_LIMIT || backup.usedPoints >= IMPOSSIBLE_POINTS_LIMIT) {
restoreError.textContent = "バックアップデータが破損しているため復元できません。";
return;
}
isCheatDetected = false;
savePointsSecurely(backup.points, backup.usedPoints, true);
if (backup.ownedSkins) saveOwnedSkins(backup.ownedSkins);
if (backup.equippedSkin) applySkin(backup.equippedSkin);
updatePointsDisplay();
syncScoreToCloud();
restoreModal.classList.add("hidden");
alert("🎉 データを復元しました！（所持：" + backup.points + " P / 使用済：" + backup.usedPoints + " P）");
});
}
// ==========================================
// 通報（レポート）＆開発者リモートリセット（Supabase版）
// ==========================================
function openReportModal(targetUid, targetName, targetPoints) {
currentReportTarget = { uid: targetUid, name: targetName, points: targetPoints };
reportTargetName.textContent = targetName;
reportTargetPoints.textContent = targetPoints + " P";
reportDetail.value = "";
reportError.textContent = "";
if (rankingModal) rankingModal.classList.add("hidden");
reportModal.classList.remove("hidden");
}
if (closeReportBtn) {
closeReportBtn.addEventListener("click", () => reportModal.classList.add("hidden"));
}
if (sendReportBtn) {
sendReportBtn.addEventListener("click", () => {
if (!currentReportTarget) return;
sendReportBtn.disabled = true;
sendReportBtn.textContent = "送信中...";
supabaseClient
.from("reports")
.insert({
target_uid: currentReportTarget.uid,
target_name: currentReportTarget.name,
target_points: currentReportTarget.points,
reason: reportReason.value,
detail: reportDetail.value.trim(),
reporter_name: getPlayerName() || "ゲスト",
reporter_uid: getUserId(),
status: "pending"
})
.then(({ error }) => {
sendReportBtn.disabled = false;
sendReportBtn.textContent = "通報を送信する";
if (error) {
reportError.textContent = "送信に失敗しました。";
} else {
reportModal.classList.add("hidden");
alert("通報を開発者に送信しました。ご協力ありがとうございます！");
}
});
});
}

if (closeAdminBtn) {
closeAdminBtn.addEventListener("click", () => adminModal.classList.add("hidden"));
}
// 通報リストの描画（「🔄 0Pリセット」の隣に「🚫 BANする」ボタンを配置）
function loadReportsForAdmin() {
  adminReportList.innerHTML = "<p style='text-align:center;'>読み込み中...</p>";

  supabaseClient
    .from("reports")
    .select("*")
    .eq("status", "pending")
    .then(({ data, error }) => {
      adminReportList.innerHTML = "";
      if (error || !data || data.length === 0) {
        adminReportList.innerHTML = "<p style='text-align:center; color:#666;'>現在未対応の通報はありません。</p>";
        return;
      }

      data.forEach(rep => {
        const card = document.createElement("div");
        card.className = "admin-report-card";
        card.innerHTML =
          "<div><strong>対象：</strong>" + rep.target_name + "（" + rep.target_points + " P）</div>" +
          "<div><strong>理由：</strong>" + rep.reason + "</div>" +
          (rep.detail ? "<div><strong>詳細：</strong>" + rep.detail + "</div>" : "") +
          "<div style='font-size:11px; color:#666;'>通報者：" + rep.reporter_name + "</div>";

        const btnRow = document.createElement("div");
        btnRow.className = "admin-btn-row";

        // 1. 左側：「🔄 0Pリセット」ボタン
        const resetExecBtn = document.createElement("button");
        resetExecBtn.className = "admin-reset-exec-btn";
        resetExecBtn.style.backgroundColor = "#fd7e14";
        resetExecBtn.textContent = "🔄 0Pリセット";
        resetExecBtn.addEventListener("click", () => {
          if (!confirm("【確認】\nプレイヤー「" + rep.target_name + "」（" + rep.target_points + " P）\nこの人にポイントリセットをさせますか？")) return;
          executeRemotePointReset(rep.id, rep.target_uid, rep.target_name);
        });

        // 2. 隣：「🚫 BANする」ボタン
        const banExecBtn = document.createElement("button");
        banExecBtn.className = "admin-reset-exec-btn";
        banExecBtn.style.backgroundColor = "#dc3545";
        banExecBtn.textContent = "🚫 BANする";
        banExecBtn.addEventListener("click", () => {
          if (!confirm("【重要】\nプレイヤー「" + rep.target_name + "」をアクセス禁止（BAN）にしますか？\n（※サイトの閲覧およびプレイが禁止されます）")) return;
          executeUserBan(rep.id, rep.target_uid, rep.target_name, rep.reason);
        });

        // 3. 右端：「却下」ボタン
        const dismissBtn = document.createElement("button");
        dismissBtn.className = "admin-dismiss-btn";
        dismissBtn.textContent = "却下";
        dismissBtn.addEventListener("click", () => {
          supabaseClient.from("reports").update({ status: "dismissed" }).eq("id", rep.id).then(() => {
            loadReportsForAdmin();
          });
        });

        btnRow.appendChild(resetExecBtn);
        btnRow.appendChild(banExecBtn);
        btnRow.appendChild(dismissBtn);
        card.appendChild(btnRow);
        adminReportList.appendChild(card);
      });
    });
}
function executeRemotePointReset(reportId, targetUid, targetName) {
supabaseClient
.from("ranking")
.upsert({ user_id: targetUid, name: targetName, points: 0, force_reset: true })
.then(() => supabaseClient.from("reports").update({ status: "resolved" }).eq("id", reportId))
.then(() => {
alert("「" + targetName + "」のポイントを 0 P にリセットしました！");
loadReportsForAdmin();
});
}
// ★ 開発者からのリモートリセット命令を1回だけ確実に実行する関数
function checkRemoteResetOrder() {
  const uid = getUserId();
  if (!uid) return;

  supabaseClient
    .from("ranking")
    .select("force_reset")
    .eq("user_id", uid)
    .maybeSingle()
    .then(async ({ data }) => {
      if (data && data.force_reset === true) {
        // 1. 先に Supabase 側のリセット命令フラグ（force_reset）を確実に false に消す！
        await supabaseClient
          .from("ranking")
          .update({ points: 0, force_reset: false })
          .eq("user_id", uid);

        // 2. ローカルのデータと「署名」を 0 P の正規状態として上書き保存する
        isCheatDetected = false;
        savePointsSecurely(0, 0, true);
        localStorage.removeItem("quizOwnedSkins");
        localStorage.removeItem("quizEquippedSkin");
        applySkin("default");
        updatePointsDisplay();

        // 3. もし強制リセットモーダルが開いていたら閉じる
        if (cheatResetModal) {
          cheatResetModal.classList.add("hidden");
        }

        alert("⚠️ 運営によってポイントが 0 P にリセットされました。");
      }
    });
}
// ==========================================
// フレンド申請＆フレンドリスト管理（Supabase版）
// ==========================================
function loadMyFriends(renderUI) {
const myUid = getUserId();
if (!myUid) return;
supabaseClient
.from("friends")
.select("*")
.eq("user_id", myUid)
.then(({ data }) => {
cachedFriendIds = [];
const friendsData = data || [];
friendsData.forEach(f => cachedFriendIds.push(f.friend_uid));
if (renderUI) renderFriendsUI(friendsData);
});
}
function renderFriendsUI(friendsData) {
friendsListContainer.innerHTML = "";
if (friendsData.length === 0) {
friendsListContainer.innerHTML = "まだフレンドがいません。ランキングから申請してみよう！";
return;
}
friendsData.forEach(f => {
const card = document.createElement("div");
card.className = "friend-card";
const leftDiv = document.createElement("div");
leftDiv.innerHTML = "" + (f.friend_name || "ゲスト") + "";
const rightDiv = document.createElement("div");
rightDiv.style.fontWeight = "bold";
rightDiv.style.color = "#d97706";
rightDiv.textContent = "読込中...";
supabaseClient
.from("ranking")
.select("name, points")
.eq("user_id", f.friend_uid)
.maybeSingle()
.then(({ data }) => {
if (data) {
leftDiv.innerHTML = "" + (data.name || f.friend_name) + "";
rightDiv.textContent = (data.points || 0) + " P";
} else {
rightDiv.textContent = "0 P";
}
});
card.appendChild(leftDiv);
card.appendChild(rightDiv);
friendsListContainer.appendChild(card);
});
}
function loadIncomingFriendRequests(renderUI) {
const myUid = getUserId();
if (!myUid) return;
supabaseClient
.from("friend_requests")
.select("*")
.eq("to_uid", myUid)
.eq("status", "pending")
.then(({ data }) => {
const list = data || [];
if (friendsBtn) {
friendsBtn.textContent = list.length > 0
? "👥 フレンドリスト（📩 申請 " + list.length + "件！）"
: "👥 フレンドリスト";
}
if (renderUI) {
friendRequestsList.innerHTML = "";
if (list.length === 0) {
friendRequestsList.innerHTML = "届いている申請はありません";
return;
}
list.forEach(req => {
const card = document.createElement("div");
card.className = "friend-card";
const nameSpan = document.createElement("span");
nameSpan.innerHTML = "" + (req.from_name || "ゲスト") + " から申請";
const btnBox = document.createElement("div");
const acceptBtn = document.createElement("button");
acceptBtn.className = "friend-accept-btn";
acceptBtn.textContent = "許可";
acceptBtn.addEventListener("click", () => acceptFriendRequest(req.req_id, req.from_uid, req.from_name));
const rejectBtn = document.createElement("button");
rejectBtn.className = "friend-reject-btn";
rejectBtn.textContent = "拒否";
rejectBtn.addEventListener("click", () => {
supabaseClient.from("friend_requests").update({ status: "rejected" }).eq("req_id", req.req_id).then(() => {
loadIncomingFriendRequests(true);
});
});
btnBox.appendChild(acceptBtn);
btnBox.appendChild(rejectBtn);
card.appendChild(nameSpan);
card.appendChild(btnBox);
friendRequestsList.appendChild(card);
});
}
});
}
function sendFriendRequest(targetUid, targetName, btnElement) {
const myUid = getUserId();
const myName = getPlayerName() || "ゲスト";
if (myUid === targetUid) return;
btnElement.disabled = true;
btnElement.textContent = "送信中...";
const reqId = myUid + "to" + targetUid;
supabaseClient
.from("friend_requests")
.upsert({
req_id: reqId,
from_uid: myUid,
from_name: myName,
to_uid: targetUid,
to_name: targetName,
status: "pending"
})
.then(({ error }) => {
if (error) {
btnElement.disabled = false;
btnElement.textContent = "🤝 フレンドになる";
alert("申請の送信に失敗しました。");
} else {
btnElement.textContent = "申請済み";
alert("「" + targetName + "」にフレンド申請を送りました！相手が許可するとフレンドリストに追加されます。");
}
});
}
function acceptFriendRequest(reqId, fromUid, fromName) {
const myUid = getUserId();
const myName = getPlayerName() || "ゲスト";
Promise.all([
supabaseClient.from("friends").upsert({ user_id: myUid, friend_uid: fromUid, friend_name: fromName }),
supabaseClient.from("friends").upsert({ user_id: fromUid, friend_uid: myUid, friend_name: myName }),
supabaseClient.from("friend_requests").update({ status: "accepted" }).eq("req_id", reqId)
]).then(() => {
alert("🎉 「" + fromName + "」とフレンドになりました！");
loadIncomingFriendRequests(true);
loadMyFriends(true);
});
}
if (friendsBtn) {
friendsBtn.addEventListener("click", () => {
friendsModal.classList.remove("hidden");
loadIncomingFriendRequests(true);
loadMyFriends(true);
});
}
if (closeFriendsBtn) {
closeFriendsBtn.addEventListener("click", () => friendsModal.classList.add("hidden"));
}
// ==========================================
// アップデートお知らせシステム
// ==========================================
function openUpdateModal(markAsSeen) {
const latest = UPDATE_LOGS[0];
updateModalTitle.textContent = "🎉 アップデートしました！";
updateModalVersion.textContent = "最新バージョン：" + latest.version + "（" + latest.date + " 公開）";
updateModalBody.innerHTML = "";
UPDATE_LOGS.forEach((log, idx) => {
const heading = document.createElement("h4");
heading.textContent = (idx === 0 ? "🆕 " : "📌 ") + log.version + " - " + log.title;
updateModalBody.appendChild(heading);
const ul = document.createElement("ul");
log.details.forEach(item => {
const li = document.createElement("li");
li.textContent = item;
ul.appendChild(li);
});
updateModalBody.appendChild(ul);
});
updateModal.classList.remove("hidden");
if (markAsSeen) {
localStorage.setItem("quizLastSeenVersion", CURRENT_APP_VERSION);
}
}
function checkAppUpdateNotification() {
const seenVersion = localStorage.getItem("quizLastSeenVersion");
if (getPlayerName() && seenVersion !== CURRENT_APP_VERSION) {
openUpdateModal(true);
}
}
if (closeUpdateBtn) {
closeUpdateBtn.addEventListener("click", () => updateModal.classList.add("hidden"));
}
if (updateInfoBtn) {
updateInfoBtn.addEventListener("click", () => {
if (moreMenuModal) moreMenuModal.classList.add("hidden");
openUpdateModal(true);
});
}
// ==========================================
// 連続ログインボーナスシステム（1, 3, 5, 7, 10, 15, 20 P）
// ==========================================
function checkDailyLoginBonus() {
if (!getPlayerName()) return;
if (isCheatDetected) return;
const today = getTodayString();
const yesterday = getYesterdayString();
const lastClaimDate = localStorage.getItem("quizLastLoginClaimDate");
if (lastClaimDate === today) return;
const prevStreak = Number(localStorage.getItem("quizLoginStreak")) || 0;
let newStreak = 1;
let wasReset = false;
if (lastClaimDate === yesterday) {
newStreak = prevStreak + 1;
} else {
newStreak = 1;
if (prevStreak > 0) wasReset = true;
}
const rewardIndex = Math.min(newStreak - 1, LOGIN_BONUS_REWARDS.length - 1);
const rewardPoints = LOGIN_BONUS_REWARDS[rewardIndex];
pendingLoginBonus = {
today: today,
streak: newStreak,
reward: rewardPoints
};
loginStreakText.textContent = "🔥 連続ログイン " + newStreak + " 日目！（本日 +" + rewardPoints + " P）";
if (wasReset) {
loginResetNotice.textContent = "※連続ログインが途切れたため、1日目からのスタートになりました！";
} else if (newStreak >= LOGIN_BONUS_REWARDS.length) {
const maxPts = LOGIN_BONUS_REWARDS[LOGIN_BONUS_REWARDS.length - 1];
loginResetNotice.textContent = "✨ 連続ログイン最大ボーナス達成中！毎日 +" + maxPts + " P ゲット！";
} else {
loginResetNotice.textContent = "※明日も連続でログインすると報酬がアップします！";
}
renderLoginStamps(newStreak);
claimLoginBonusBtn.textContent = "🎁 +" + rewardPoints + " P を受け取る！";
loginBonusModal.classList.remove("hidden");
}
function renderLoginStamps(currentStreak) {
loginStampGrid.innerHTML = "";
const activeDay = Math.min(currentStreak, LOGIN_BONUS_REWARDS.length);
LOGIN_BONUS_REWARDS.forEach((pts, idx) => {
const dayNum = idx + 1;
const card = document.createElement("div");
card.className = "login-stamp-card";
if (dayNum < activeDay) {
card.classList.add("past");
} else if (dayNum === activeDay) {
card.classList.add("today");
}
const dayLabel = document.createElement("div");
dayLabel.className = "login-stamp-day";
dayLabel.textContent = dayNum === LOGIN_BONUS_REWARDS.length ? dayNum + "日目〜" : dayNum + "日目";
const rewardLabel = document.createElement("div");
rewardLabel.className = "login-stamp-reward";
if (dayNum < activeDay) {
rewardLabel.textContent = "✅ 済";
} else if (dayNum === activeDay) {
rewardLabel.textContent = "🎁 +" + pts + "P";
} else {
rewardLabel.textContent = "+" + pts + "P";
}
card.appendChild(dayLabel);
card.appendChild(rewardLabel);
loginStampGrid.appendChild(card);
});
}
if (claimLoginBonusBtn) {
claimLoginBonusBtn.addEventListener("click", () => {
if (!pendingLoginBonus) return;
localStorage.setItem("quizLastLoginClaimDate", pendingLoginBonus.today);
localStorage.setItem("quizLoginStreak", pendingLoginBonus.streak);
addPoints(pendingLoginBonus.reward);
playCorrectSound();
const gotPoints = pendingLoginBonus.reward;
const streakCount = pendingLoginBonus.streak;
pendingLoginBonus = null;
loginBonusModal.classList.add("hidden");
alert("🎉 連続ログイン " + streakCount + " 日目ボーナス！ +" + gotPoints + " P を獲得しました！");
});
}
// ==========================================
// 起動時の全体初期化
// ==========================================
applySkin(getEquippedSkinId());
initScreenByPlayerName();
updatePointsDisplay();
updateDailyButtonState();
updateQuestButtonBadge();
checkRemoteResetOrder();
loadMyFriends(false);
loadIncomingFriendRequests(false);
checkAppUpdateNotification();
checkDailyLoginBonus();

// ★ サイト観覧を完全にロックする関数（検証ツールで消せないようbody丸ごと書き換える）
function lockSiteForever(reason) {
  localStorage.setItem("quizUserBannedFlag", "true");
  localStorage.setItem("quizUserBanReason", reason || "繰り返しの違反行為が確認されたため");

  document.body.innerHTML =
    "<div style='min-height:100vh; width:100%; background:#111; color:#fff; display:flex; flex-direction:column; justify-content:center; align-items:center; text-align:center; padding:20px; box-sizing:border-box;'>" +
      "<div style='max-width:420px; border:3px solid #dc3545; border-radius:12px; padding:25px; background:#1e1e1e;'>" +
        "<h1 style='color:#dc3545; margin-top:0;'>🚫 アクセス禁止</h1>" +
        "<p style='font-size:15px; line-height:1.6;'>あなたは利用規約違反（チート・不正行為の繰り返し）により、このサイトの閲覧およびプレイが禁止されました。</p>" +
        "<p style='font-size:13px; color:#ffc107; background:#2c2c2c; padding:10px; border-radius:6px;'>理由：" + (reason || "不正行為の繰り返し") + "</p>" +
        "<p style='font-size:12px; color:#999; margin-bottom:0;'>※この画面はブラウザの操作では解除できません。</p>" +
      "</div>" +
    "</div>";
}

// ★ 起動時・操作時にBAN状態と違反回数をチェックする関数
function checkUserBanStatus() {
  const uid = getUserId();

  // 1. すでに端末にBANフラグがある場合は即座に画面を破壊
  if (localStorage.getItem("quizUserBannedFlag") === "true") {
    lockSiteForever(localStorage.getItem("quizUserBanReason"));
    return true;
  }

  // 2. クラウド（banned_users）に登録されていないか確認
  supabaseClient
    .from("banned_users")
    .select("*")
    .eq("user_id", uid)
    .maybeSingle()
    .then(({ data }) => {
      if (data) {
        lockSiteForever(data.reason);
      } else {
        // BAN解除されていた場合はローカルフラグも消す
        localStorage.removeItem("quizUserBannedFlag");
        localStorage.removeItem("quizUserBanReason");
      }
    });

  return false;
}

// ==========================================
// ★ 運営管理ログイン＆全端末ログイン状態リセットシステム
// ==========================================
const adminLoginModal = document.getElementById("admin-login-modal");
const adminIdInput = document.getElementById("admin-id-input");
const adminPassInput = document.getElementById("admin-pass-input");
const adminLoginError = document.getElementById("admin-login-error");
const confirmAdminLoginBtn = document.getElementById("confirm-admin-login-btn");
const closeAdminLoginBtn = document.getElementById("close-admin-login-btn");

const forceLogoutAllAdminsBtn = document.getElementById("force-logout-all-admins-btn");
const adminLoginHistoryList = document.getElementById("admin-login-history-list");

let activeAdminSessionVersion = null;

// ★ 起動時や操作時に「管理者ログイン状態が有効か」を全アカウントでチェックする関数
async function checkAndResetStaleAdminLogin() {
  // ブラウザに残っている古い管理者ログイン情報があれば一旦クリア（安全のため毎起動リセット）
  localStorage.removeItem("quizAdminSession");
  sessionStorage.removeItem("quizAdminSession");

  if (!currentAdminLabel || activeAdminSessionVersion === null) return;

  const { data } = await supabaseClient
    .from("admin_control")
    .select("session_version")
    .eq("id", 1)
    .maybeSingle();

  // サーバー側のバージョンが更新されていたら、この端末のログイン情報だけを即座にリセット！
  if (data && data.session_version !== activeAdminSessionVersion) {
    currentAdminLabel = "";
    activeAdminSessionVersion = null;
    if (adminModal) adminModal.classList.add("hidden");
    alert("🔒 オーナーによって全アカウントの管理者ログイン状態がリセットされました。再度ログインしてください。");
  }
}

// 「🛡️ 開発者管理」ボタンを押したとき
document.addEventListener("click", (e) => {
  if (e.target && e.target.id === "admin-menu-btn") {
    if (moreMenuModal) moreMenuModal.classList.add("hidden");
    adminIdInput.value = "";
    adminPassInput.value = "";
    adminLoginError.textContent = "";
    adminLoginModal.classList.remove("hidden");
  }
});

if (closeAdminLoginBtn) {
  closeAdminLoginBtn.addEventListener("click", () => {
    adminLoginModal.classList.add("hidden");
  });
}

if (confirmAdminLoginBtn) {
  confirmAdminLoginBtn.addEventListener("click", async () => {
    const cleanId = adminIdInput.value.trim();
    const cleanPass = adminPassInput.value.trim();

    if (!cleanId || !cleanPass) {
      adminLoginError.textContent = "IDとパスワードを入力してください。";
      return;
    }

    confirmAdminLoginBtn.disabled = true;
    confirmAdminLoginBtn.textContent = "サーバー認証中...";

    // ★ パスワード判定を Supabase サーバー側（RPC）に任せる！
    const { data, error } = await supabaseClient.rpc("verify_admin_login", {
      input_id: cleanId,
      input_pass: cleanPass
    });

    confirmAdminLoginBtn.disabled = false;
    confirmAdminLoginBtn.textContent = "ログインする";

    if (error || !data || !data.success) {
      adminLoginError.textContent = "❌ IDまたはパスワードが違います。";
      return;
    }

    // 認証成功！
    activeAdminSessionVersion = data.session_version;
    currentAdminLabel = data.label;

    await supabaseClient.from("admin_login_logs").insert({
      admin_id: cleanId,
      admin_label: data.label,
      user_id: getUserId(),
      player_name: getPlayerName() || "未登録"
    });

    const adminLoggedInAs = document.getElementById("admin-logged-in-as");
    if (adminLoggedInAs) {
      adminLoggedInAs.textContent = "ログイン中：" + currentAdminLabel;
    }

    adminLoginModal.classList.add("hidden");
    adminModal.classList.remove("hidden");
    loadReportsForAdmin();
    loadBannedUsersForAdmin();
    loadAdminLoginHistory();
  });
}

// ★ 「全アカウントの管理者ログイン状態をリセットする」ボタン（全員を強制ログアウト）
if (forceLogoutAllAdminsBtn) {
  forceLogoutAllAdminsBtn.addEventListener("click", async () => {
    if (!confirm("現在ログインしているすべての端末・アカウントの「管理者ログイン状態」だけをリセット（強制ログアウト）しますか？\n（※プレイヤーのポイントやデータは消えません）")) return;

    const { data: ctrlData } = await supabaseClient
      .from("admin_control")
      .select("session_version")
      .eq("id", 1)
      .maybeSingle();

    const nextVersion = (ctrlData ? ctrlData.session_version : 1) + 1;

    await supabaseClient
      .from("admin_control")
      .upsert({ id: 1, session_version: nextVersion, updated_at: new Date().toISOString() });

    // ログイン履歴もリセットしてクリアにする
    await supabaseClient.from("admin_login_logs").delete().neq("id", 0);

    // 自分自身のログイン情報もリセットする
    currentAdminLabel = "";
    activeAdminSessionVersion = null;
    adminModal.classList.add("hidden");
    alert("✅ 全アカウントの管理者ログイン情報と履歴をリセットしました！");
  });
}

// ★ 管理者ログイン履歴を読み込んで表示する関数
function loadAdminLoginHistory() {
  if (!adminLoginHistoryList) return;
  adminLoginHistoryList.innerHTML = "<p style='text-align:center;'>読み込み中...</p>";

  supabaseClient
    .from("admin_login_logs")
    .select("*")
    .order("logged_in_at", { ascending: false })
    .limit(20)
    .then(({ data }) => {
      adminLoginHistoryList.innerHTML = "";
      if (!data || data.length === 0) {
        adminLoginHistoryList.innerHTML = "<p style='text-align:center; color:#666; font-size:12px;'>ログイン履歴はありません。</p>";
        return;
      }

      data.forEach(log => {
        const card = document.createElement("div");
        card.className = "friend-card";
        card.style.fontSize = "12px";
        const timeStr = new Date(log.logged_in_at).toLocaleString("ja-JP");
        card.innerHTML =
          "<div><strong>" + (log.admin_label || log.admin_id) + "</strong>（プレイヤー名：" + (log.player_name || "不明") + "）<br>" +
          "<span style='color:#666; font-size:11px;'>" + timeStr + "</span></div>";
        adminLoginHistoryList.appendChild(card);
      });
    });
}

// ランキング開いたときやBAN実行前にも「ログイン状態がリセットされていないか」自動チェック
rankingBtn.addEventListener("click", () => {
  checkAndResetStaleAdminLogin();
});

// 起動時に過去のログイン状態を必ずリセット
checkAndResetStaleAdminLogin();

// ==========================================
// ★ アクセス禁止（BAN）実行＆リアルタイム監視システム
// ==========================================

// 画面全体（body）を完全に破壊してアクセス禁止画面にする関数
function lockSiteForever(reason) {
  localStorage.setItem("quizUserBannedFlag", "true");
  localStorage.setItem("quizUserBanReason", reason || "利用規約違反が確認されたため");

  document.body.innerHTML =
    "<div style='min-height:100vh; width:100%; background:#111; color:#fff; display:flex; flex-direction:column; justify-content:center; align-items:center; text-align:center; padding:20px; box-sizing:border-box; font-family:sans-serif;'>" +
      "<div style='max-width:420px; border:3px solid #dc3545; border-radius:12px; padding:25px; background:#1e1e1e;'>" +
        "<h1 style='color:#dc3545; margin-top:0;'>🚫 アクセス禁止</h1>" +
        "<p style='font-size:15px; line-height:1.6;'>あなたは利用規約違反により、このサイトの閲覧およびプレイが禁止されました。</p>" +
        "<p style='font-size:13px; color:#ffc107; background:#2c2c2c; padding:10px; border-radius:6px;'>理由：" + (reason || "不正行為") + "</p>" +
        "<p style='font-size:12px; color:#999; margin-bottom:0;'>※この画面はブラウザの操作では解除できません。</p>" +
      "</div>" +
    "</div>";
}

// 自分がアクセス禁止（BAN）されているかサーバー（Supabase）を優先してチェックする関数
function checkUserBanStatus() {
  const uid = getUserId();

  // Supabase の banned_users テーブルに登録されているか直接確認する
  supabaseClient
    .from("banned_users")
    .select("*")
    .eq("user_id", uid)
    .maybeSingle()
    .then(({ data, error }) => {
      if (error) {
        // 通信エラー時のみローカルのフラグを保険として使う
        if (localStorage.getItem("quizUserBannedFlag") === "true") {
          lockSiteForever(localStorage.getItem("quizUserBanReason"));
        }
        return;
      }

      if (data) {
        // サーバーに登録されている ＝ 現在BAN中なので画面をロック
        lockSiteForever(data.reason);
      } else {
        // ★ サーバーから消えている ＝ BAN解除済み！
        const wasBanned = (localStorage.getItem("quizUserBannedFlag") === "true");
        localStorage.removeItem("quizUserBannedFlag");
        localStorage.removeItem("quizUserBanReason");
        localStorage.removeItem("quizCheatStrikes");

        // さっきまで真っ暗なBAN画面が出ていた場合は、自動でページを再読み込みしてゲームを復活させる！
        if (wasBanned) {
          alert("✅ 運営によってアクセス禁止（BAN）が解除されました！");
          location.reload();
        }
      }
    });
}

// 対象ユーザーをアクセス禁止（BAN）にする関数（ユーザーID ＋ 端末指紋の両方をBAN登録！）
async function executeUserBan(reportId, targetUid, targetName, reason) {
  // 対象ユーザーの端末指紋を ranking テーブルから取得
  const { data: targetRow } = await supabaseClient
    .from("ranking")
    .select("device_hash")
    .eq("user_id", targetUid)
    .maybeSingle();

  const targetDeviceHash = targetRow ? targetRow.device_hash : null;

  const tasks = [
    supabaseClient.from("banned_users").upsert({
      user_id: targetUid,
      player_name: targetName,
      reason: reason || "繰り返しの違反行為",
      banned_by: currentAdminLabel || "運営",
      device_hash: targetDeviceHash // ★ 端末指紋もBANリストへ登録！
    }),
    supabaseClient.from("ranking").update({ points: 0, is_banned: true }).eq("user_id", targetUid)
  ];

  if (reportId) {
    tasks.push(supabaseClient.from("reports").update({ status: "banned" }).eq("id", reportId));
  }

  const results = await Promise.all(tasks);
  const firstError = results.find(r => r && r.error);
  if (firstError) {
    alert("❌ アクセス禁止の登録に失敗しました：" + firstError.error.message);
    return;
  }

  alert("🚫 「" + targetName + "」をアクセス禁止（BAN）にしました！（端末ごとブロック完了）");
  if (typeof loadReportsForAdmin === "function") loadReportsForAdmin();
  if (typeof loadBannedUsersForAdmin === "function") loadBannedUsersForAdmin();
}

// 自分がBANされているかチェック（user_id または device_hash のどちらかが一致したら即ロック！）
function checkUserBanStatus() {
  const uid = getUserId();
  const myDeviceHash = getDeviceFingerprint();

  supabaseClient
    .from("banned_users")
    .select("*")
    .or("user_id.eq." + uid + ",device_hash.eq." + myDeviceHash)
    .limit(1)
    .then(({ data, error }) => {
      if (error) return;

      if (data && data.length > 0) {
        lockSiteForever(data[0].reason);
      } else {
        const wasBanned = (localStorage.getItem("quizUserBannedFlag") === "true");
        localStorage.removeItem("quizUserBannedFlag");
        localStorage.removeItem("quizUserBanReason");
        localStorage.removeItem("quizCheatStrikes");
        if (wasBanned) {
          alert("✅ 運営によってアクセス禁止（BAN）が解除されました！");
          location.reload();
        }
      }
    });
}

// ==========================================
// ★ 友達と勝負する！（4桁パスワード対戦システム）
// ==========================================
let currentBattleRoomCode = "";
let battleRole = ""; // "host" または "guest"
let battleOpponentName = "相手";
let battleOpponentScore = 0;
let battleOpponentQuestionNum = 1; // ★ 相手が今何問目かを保存
let battlePollInterval = null;

const battleMenuBtn = document.getElementById("battle-menu-btn");
const battleModal = document.getElementById("battle-modal");
const battleStepSelect = document.getElementById("battle-step-select");
const battleStepCreate = document.getElementById("battle-step-create");
const battleStepJoin = document.getElementById("battle-step-join");
const battleStepLobby = document.getElementById("battle-step-lobby");

const openCreateRoomBtn = document.getElementById("open-create-room-btn");
const openJoinRoomBtn = document.getElementById("open-join-room-btn");
const closeBattleModalBtn = document.getElementById("close-battle-modal-btn");

const battleGenreSelect = document.getElementById("battle-genre-select");
const battleDiffSelect = document.getElementById("battle-diff-select");
const confirmCreateRoomBtn = document.getElementById("confirm-create-room-btn");
const backBattleFromCreate = document.getElementById("back-battle-from-create");

const joinRoomCodeInput = document.getElementById("join-room-code-input");
const joinRoomError = document.getElementById("join-room-error");
const confirmJoinRoomBtn = document.getElementById("confirm-join-room-btn");
const backBattleFromJoin = document.getElementById("back-battle-from-join");

const lobbyRoomCode = document.getElementById("lobby-room-code");
const lobbyRoomRule = document.getElementById("lobby-room-rule");
const lobbyHostName = document.getElementById("lobby-host-name");
const lobbyGuestName = document.getElementById("lobby-guest-name");
const hostStartBattleBtn = document.getElementById("host-start-battle-btn");
const guestWaitMsg = document.getElementById("guest-wait-msg");
const leaveBattleLobbyBtn = document.getElementById("leave-battle-lobby-btn");

const battleScoreboard = document.getElementById("battle-scoreboard");
const battleMyStatus = document.getElementById("battle-my-status");
const battleOppStatus = document.getElementById("battle-opp-status");

function showBattleStep(stepEl) {
  battleStepSelect.classList.add("hidden");
  battleStepCreate.classList.add("hidden");
  battleStepJoin.classList.add("hidden");
  battleStepLobby.classList.add("hidden");
  stepEl.classList.remove("hidden");
}

function stopBattlePolling() {
  if (battlePollInterval) {
    clearInterval(battlePollInterval);
    battlePollInterval = null;
  }
}

// ホームの「⚔️ 友達と勝負する！」を押したとき
if (battleMenuBtn) {
  battleMenuBtn.addEventListener("click", () => {
    stopBattlePolling();
    isBattleMode = false;
    showBattleStep(battleStepSelect);
    battleModal.classList.remove("hidden");
  });
}

if (closeBattleModalBtn) {
  closeBattleModalBtn.addEventListener("click", () => {
    stopBattlePolling();
    battleModal.classList.add("hidden");
  });
}

// 「🏠 部屋を作る」を押したとき → ジャンル選択肢をセット
if (openCreateRoomBtn) {
  openCreateRoomBtn.addEventListener("click", () => {
    battleGenreSelect.innerHTML = "";
    Object.keys(quizDataByGenre).forEach(genre => {
      const opt = document.createElement("option");
      opt.value = genre;
      opt.textContent = genre;
      battleGenreSelect.appendChild(opt);
    });
    showBattleStep(battleStepCreate);
  });
}

if (backBattleFromCreate) {
  backBattleFromCreate.addEventListener("click", () => showBattleStep(battleStepSelect));
}

// 「🔑 クイズに参加する」を押したとき
if (openJoinRoomBtn) {
  openJoinRoomBtn.addEventListener("click", () => {
    joinRoomCodeInput.value = "";
    joinRoomError.textContent = "";
    showBattleStep(battleStepJoin);
  });
}

if (backBattleFromJoin) {
  backBattleFromJoin.addEventListener("click", () => showBattleStep(battleStepSelect));
}

// ランダムな4桁の数字パスワード（1000〜9999）を作る関数
function generate4DigitCode() {
  return String(Math.floor(1000 + Math.random() * 9000));
}

const battleModeSelect = document.getElementById("battle-mode-select");
const battleDiffWrapper = document.getElementById("battle-diff-wrapper");

// ミニッツチャレンジのときは1問ごとの制限時間選択を隠す（全体60秒固定のため）
if (battleModeSelect) {
  battleModeSelect.addEventListener("change", () => {
    if (battleDiffWrapper) {
      if (battleModeSelect.value === "minute") {
        battleDiffWrapper.classList.add("hidden");
      } else {
        battleDiffWrapper.classList.remove("hidden");
      }
    }
  });
}

function getBattleModeLabel(mode) {
  if (mode === "minute") return "⏱️ ミニッツチャレンジ(60秒)";
  if (mode === "nomiss") return "💀 ノーミスモード";
  return "⚔️ 普通モード(10問)";
}

if (confirmCreateRoomBtn) {
  confirmCreateRoomBtn.onclick = async () => {
    const selectedMode = battleModeSelect ? battleModeSelect.value : "normal";
    const selectedPointMatch = battlePointModeSelect ? (battlePointModeSelect.value === "true") : false;

    // ★ ポイントありモードのときは所持ポイントが 3 P 以上必要！
    if (selectedPointMatch && getPoints() < 3) {
      alert("⚠️ ポイントありモードで部屋を作るには、所持ポイントが 3 P 以上必要です！");
      return;
    }

    const selectedGenre = battleGenreSelect.value;
    const [timeStr, diffName] = battleDiffSelect.value.split("|");
    const timeSec = (selectedMode === "minute") ? 60 : (Number(timeStr) || 10);

    const rawList = shuffleArray(quizDataByGenre[selectedGenre]).map(prepareShuffledQuestion);
    const roomQuestions = (selectedMode === "normal") ? rawList.slice(0, GENRE_QUIZ_COUNT) : rawList;

    const code = generate4DigitCode();
    const myUid = getUserId();
    const myName = getPlayerName() || "ホスト";

    confirmCreateRoomBtn.disabled = true;
    confirmCreateRoomBtn.textContent = "部屋を作成中...";

// 対戦人数（2〜4人）を取得
// 書き換え後（ハイフン版のIDに合わせる）：
const maxPlayersEl = document.getElementById("battle-max-players-select");
    const selectedMaxPlayers = maxPlayersEl ? (parseInt(maxPlayersEl.value, 10) || 2) : 2;

    const { error } = await supabaseClient.from("battle_rooms").upsert({
      room_code: code,
      battle_mode: selectedMode,
      is_point_match: selectedPointMatch,
      max_players: selectedMaxPlayers,
      genre: selectedGenre,
      difficulty: (selectedMode === "minute") ? "60秒勝負" : diffName,
      time_limit: timeSec,
      questions: roomQuestions,
      status: "waiting",
      host_uid: myUid,
      host_name: myName,
      host_score: 0,
      host_finished: false,
      guest_uid: null,
      guest_name: null,
      guest_score: 0,
      guest_finished: false,
      guest2_uid: null,
      guest2_name: null,
      guest2_score: 0,
      guest2_finished: false,
      guest3_uid: null,
      guest3_name: null,
      guest3_score: 0,
      guest3_finished: false
    });

    confirmCreateRoomBtn.disabled = false;
    confirmCreateRoomBtn.textContent = "パスワードを発行して部屋を作る";

    if (error) {
      alert("部屋の作成に失敗しました。");
      return;
    }

    battleRole = "host";
    currentBattleRoomCode = code;
    currentBattleMode = selectedMode;
    isBattlePointMatch = selectedPointMatch;

    const ptLabel = getBattlePointRuleLabel(selectedPointMatch, selectedMaxPlayers);
    lobbyRoomCode.textContent = code;
    lobbyRoomRule.textContent =
      getBattleModeLabel(selectedMode) + "（最大" + selectedMaxPlayers + "人） " + ptLabel + "\n" +
      "ジャンル：" + selectedGenre + (selectedMode === "minute" ? "" : "（" + diffName + "・" + timeSec + "秒）");
    lobbyRoomRule.style.whiteSpace = "pre-line";

    lobbyHostName.textContent = myName + "（あなた）";
    lobbyGuestName.textContent = "参加者を待っています...（1/" + selectedMaxPlayers + "人）";
    hostStartBattleBtn.classList.add("hidden");
    guestWaitMsg.classList.add("hidden");

    showBattleStep(battleStepLobby);
    startLobbyPolling();
  };
}

// 参加人数・順位ごとのポイント変動を計算するヘルパー関数
function getBattleRankPointDelta(rank, totalPlayers, isDraw2Player) {
  if (totalPlayers <= 2) {
    if (isDraw2Player) return 0;
    return rank === 1 ? 3 : -3;
  }
  if (totalPlayers === 3) {
    // 3人対戦：1位 +5P、2位 +3P、3位 -3P
    if (rank === 1) return 5;
    if (rank === 2) return 3;
    return -3;
  }
  // 4人対戦：1位 +5P、2位 +3P、3位 -1P、4位 -5P
  if (rank === 1) return 5;
  if (rank === 2) return 3;
  if (rank === 3) return -1;
  return -5;
}

// ロビー表示用のポイントルール文字列
function getBattlePointRuleLabel(isPointMatch, maxPlayers) {
  if (!isPointMatch) return "【🕊️ポイントなし】";
  if (maxPlayers <= 2) return "【💰ポイントあり：±3P】";
  if (maxPlayers === 3) return "【💰ポイントあり：1位+5P / 2位+3P / 3位-3P】";
  return "【💰ポイントあり：1位+5P / 2位+3P / 3位-1P / 4位-5P】";
}

// 部屋から参加中の全プレイヤー一覧を取得するヘルパー
function getBattleRoomPlayers(room) {
  const list = [];
  if (room.host_uid) {
    list.push({
      role: "host",
      uid: room.host_uid,
      name: room.host_name || "ホスト",
      score: room.host_score || 0,
      qNum: room.host_question_num || 1,
      finished: Boolean(room.host_finished),
      lastSeen: Number(room.host_last_seen) || 0
    });
  }
  if (room.guest_uid) {
    list.push({
      role: "guest",
      uid: room.guest_uid,
      name: room.guest_name || "ゲスト1",
      score: room.guest_score || 0,
      qNum: room.guest_question_num || 1,
      finished: Boolean(room.guest_finished),
      lastSeen: Number(room.guest_last_seen) || 0
    });
  }
  if (room.guest2_uid) {
    list.push({
      role: "guest2",
      uid: room.guest2_uid,
      name: room.guest2_name || "ゲスト2",
      score: room.guest2_score || 0,
      qNum: room.guest2_question_num || 1,
      finished: Boolean(room.guest2_finished),
      lastSeen: Number(room.guest2_last_seen) || 0
    });
  }
  if (room.guest3_uid) {
    list.push({
      role: "guest3",
      uid: room.guest3_uid,
      name: room.guest3_name || "ゲスト3",
      score: room.guest3_score || 0,
      qNum: room.guest3_question_num || 1,
      finished: Boolean(room.guest3_finished),
      lastSeen: Number(room.guest3_last_seen) || 0
    });
  }
  return list;
}

// 最大4人同時にバトルクイズを開始する関数（3モード対応）
function beginBattleQuiz(room) {
  if (isBattleMode) return;
  isBattleMode = true;
  isDailyMode = false;
  currentBattleMode = room.battle_mode || "normal";
  battleOpponentScore = 0;
  battleOpponentQuestionNum = 1;
  window.latestBattlePlayers = getBattleRoomPlayers(room);

  currentTimeLimit = room.time_limit;
  selectedQuestions = room.questions;
  currentQuestionIndex = 0;
  score = 0;

  battleModal.classList.add("hidden");
  showOnlyScreen(quizScreen);
  genreLabel.textContent = getBattleModeLabel(currentBattleMode) + "：" + room.genre;

  // ★ ミニッツチャレンジ（60秒間タイムアタック）の全体タイマーを起動
  if (minuteChallengeInterval) clearInterval(minuteChallengeInterval);
  if (currentBattleMode === "minute") {
    minuteTimeLeft = 60;
    timerBar.style.width = "100%";
    timerBar.style.backgroundColor = "#28a745";

    minuteChallengeInterval = setInterval(() => {
      minuteTimeLeft -= 0.1;
      const pct = Math.max(0, (minuteTimeLeft / 60) * 100);
      timerBar.style.width = pct + "%";
      if (pct <= 25) timerBar.style.backgroundColor = "#dc3545";
      else if (pct <= 50) timerBar.style.backgroundColor = "#ffc107";

      genreLabel.textContent = "⏱️ ミニッツチャレンジ（残り " + Math.max(0, Math.ceil(minuteTimeLeft)) + " 秒！）";

      if (minuteTimeLeft <= 0) {
        clearInterval(minuteChallengeInterval);
        minuteChallengeInterval = null;
        showResult();
      }
    }, 100);
  }

  // ★ 試合開始時に「途中切断ペナルティ予約」を記録（ポイントありモードのとき）
  if (isBattlePointMatch) {
    const playersCount = getBattleRoomPlayers(room).length;
    const maxPenalty = (playersCount >= 4) ? 5 : 3;
    localStorage.setItem("quizPendingDisconnectPenalty", JSON.stringify({
      roomCode: currentBattleRoomCode,
      penaltyPoints: maxPenalty
    }));
  }

  sendBattleHeartbeat();

  // プレイ中も全員のスコア・進捗・生存確認を1.5秒おきに監視
  stopBattlePolling();
  battlePollInterval = setInterval(async () => {
    sendBattleHeartbeat();

    const { data } = await supabaseClient
      .from("battle_rooms")
      .select("*")
      .eq("room_code", currentBattleRoomCode)
      .maybeSingle();

    if (!data) return;

    const players = getBattleRoomPlayers(data);
    window.latestBattlePlayers = players;

    // 1. 誰かがブラウザを閉じる等で強制離脱した場合
    if (data.status === "aborted" && data.aborted_by && data.aborted_by !== battleRole) {
      handleOpponentDisconnected();
      return;
    }

    // 2. 他プレイヤーのいずれかの最終通信から12秒以上経過していたら「通信切断」とみなす
    const disconnectedOpp = players.find(p =>
      p.role !== battleRole && !p.finished && p.lastSeen > 0 && (Date.now() - p.lastSeen) > 12000
    );
    if (disconnectedOpp) {
      handleOpponentDisconnected();
      return;
    }

    // 3. 通常のスコア・問題番号の更新（最もスコアが高い相手も保持）
    const opponents = players.filter(p => p.role !== battleRole);
    if (opponents.length > 0) {
      opponents.sort((a, b) => b.score - a.score);
      battleOpponentName = opponents[0].name;
      battleOpponentScore = opponents[0].score;
      battleOpponentQuestionNum = opponents[0].qNum;
    }
    updateBattleScoreboardUI();
  }, 1500);

  showQuestion();
}

// ★ スコアバー表示：1P(あなた)○○pt  2P(名前)○○pt  3P(名前)○○pt
function updateBattleScoreboardUI() {
  if (!battleScoreboard) return;

  const players = window.latestBattlePlayers || [];
  const totalQ = selectedQuestions.length || 10;
  const roleOrder = { host: "1P", guest: "2P", guest2: "3P", guest3: "4P" };

  // 参加者がまだ取得できていない場合のフォールバック
  if (players.length === 0) {
    const myLabel = roleOrder[battleRole] || "1P";
    const unit = (currentBattleMode === "normal") ? "pt (" + Math.min(currentQuestionIndex + 1, totalQ) + "/" + totalQ + "問)" : "pt";
    if (battleMyStatus) battleMyStatus.textContent = myLabel + "(あなた)" + score + unit;
    if (battleOppStatus) battleOppStatus.textContent = "";
    return;
  }

  // 1P → 2P → 3P → 4P の順に並べて表示文字列を作る
  const statusList = players.map(p => {
    const pLabel = roleOrder[p.role] || "1P";
    const isMe = (p.role === battleRole);
    const displayName = isMe ? "あなた" : p.name;
    const currentScore = isMe ? score : (p.score || 0);
    const currentQ = isMe ? Math.min(currentQuestionIndex + 1, totalQ) : Math.min(p.qNum || 1, totalQ);

    if (currentBattleMode === "normal") {
      return pLabel + "(" + displayName + ")" + currentScore + "pt (" + currentQ + "/" + totalQ + "問)";
    } else {
      return pLabel + "(" + displayName + ")" + currentScore + "pt";
    }
  });

  if (battleMyStatus) {
    battleMyStatus.textContent = statusList.join("　");
  }
  if (battleOppStatus) {
    battleOppStatus.textContent = "";
  }
}

// ★ ロビーで参加者の入室やホストの開始合図を1.5秒ごとに監視する関数（最大4人対応）
function startLobbyPolling() {
  stopBattlePolling();
  battlePollInterval = setInterval(async () => {
    const { data: room } = await supabaseClient
      .from("battle_rooms")
      .select("*")
      .eq("room_code", currentBattleRoomCode)
      .maybeSingle();

    if (!room) {
      stopBattlePolling();
      battleModal.classList.add("hidden");
      alert("部屋が解散されました。");
      return;
    }

    const players = getBattleRoomPlayers(room);
    const maxP = room.max_players || 2;
    const guestNames = players.filter(p => p.role !== "host").map(p => p.name);

    if (battleRole === "host") {
      if (guestNames.length > 0) {
        battleOpponentName = guestNames[0];
        lobbyGuestName.textContent =
          "参加者（" + players.length + "/" + maxP + "人）：" + guestNames.join("、");
        // 2人以上揃っていればいつでも開始可能（または設定人数に達したら強調）
        hostStartBattleBtn.classList.remove("hidden");
        hostStartBattleBtn.textContent = (players.length >= maxP)
          ? "🚀 全員集合！対戦スタート！"
          : "🚀 現在の" + players.length + "人で対戦スタート！";
      } else {
        lobbyGuestName.textContent = "参加者を待っています...（1/" + maxP + "人）";
        hostStartBattleBtn.classList.add("hidden");
      }
    } else {
      battleOpponentName = room.host_name;
      lobbyGuestName.textContent =
        "参加者（" + players.length + "/" + maxP + "人）：" + guestNames.join("、");
      if (room.status === "playing") {
        stopBattlePolling();
        beginBattleQuiz(room);
      }
    }
}, 1500);
}
// ==========================================
// ★ 部屋参加・対戦スタート・部屋退出ボタンの制御（最大4人対応）
// ==========================================
// 1. 「この部屋に参加する（ゲスト）」ボタンを押したとき
if (confirmJoinRoomBtn) {
confirmJoinRoomBtn.onclick = async () => {
const code = joinRoomCodeInput.value.trim();
if (!/^\d{4}$/.test(code)) {
joinRoomError.textContent = "4桁の数字パスワードを入力してください。";
return;
}
confirmJoinRoomBtn.disabled = true;
confirmJoinRoomBtn.textContent = "部屋を検索中...";
const { data: room, error } = await supabaseClient
.from("battle_rooms")
.select("*")
.eq("room_code", code)
.maybeSingle();
confirmJoinRoomBtn.disabled = false;
confirmJoinRoomBtn.textContent = "この部屋に参加する";
if (error || !room) {
joinRoomError.textContent = "❌ そのパスワードの部屋が見つかりません。";
return;
}
if (room.status !== "waiting") {
joinRoomError.textContent = "❌ この部屋はすでに対戦が始まっているか終了しています。";
return;
}
const maxP = room.max_players || 2;
const myUid = getUserId();
const myName = getPlayerName() || "ゲスト";
// ★ ポイントありモードなら必要最低ポイントを持っているかチェック
const requiredPts = (maxP >= 4) ? 5 : 3;
if (room.is_point_match && getPoints() < requiredPts) {
joinRoomError.textContent = "❌ この部屋は「ポイントありモード」のため、" + requiredPts + " P 以上必要です！";
return;
}
// 空いている枠（guest → guest2 → guest3）を探す
let assignedRole = "";
const updateFields = {};
if (!room.guest_uid || room.guest_uid === myUid) {
assignedRole = "guest";
updateFields.guest_uid = myUid;
updateFields.guest_name = myName;
} else if (maxP >= 3 && (!room.guest2_uid || room.guest2_uid === myUid)) {
assignedRole = "guest2";
updateFields.guest2_uid = myUid;
updateFields.guest2_name = myName;
} else if (maxP >= 4 && (!room.guest3_uid || room.guest3_uid === myUid)) {
assignedRole = "guest3";
updateFields.guest3_uid = myUid;
updateFields.guest3_name = myName;
} else {
joinRoomError.textContent = "❌ この部屋はすでに満員（" + maxP + "人）です。";
return;
}
await supabaseClient
.from("battle_rooms")
.update(updateFields)
.eq("room_code", code);
battleRole = assignedRole;
currentBattleRoomCode = code;
currentBattleMode = room.battle_mode || "normal";
isBattlePointMatch = Boolean(room.is_point_match);
battleOpponentName = room.host_name;
const ptLabel = getBattlePointRuleLabel(isBattlePointMatch, maxP);
lobbyRoomCode.textContent = code;
lobbyRoomRule.textContent =
getBattleModeLabel(currentBattleMode) + "（最大" + maxP + "人） " + ptLabel + "\n" +
"ジャンル：" + room.genre + (currentBattleMode === "minute" ? "" : "（" + room.difficulty + "・" + room.time_limit + "秒）");
lobbyRoomRule.style.whiteSpace = "pre-line";
lobbyHostName.textContent = room.host_name;
lobbyGuestName.textContent = myName + "（あなた）参加完了！";
hostStartBattleBtn.classList.add("hidden");
guestWaitMsg.classList.remove("hidden");
showBattleStep(battleStepLobby);
startLobbyPolling();
};
}
// 2. 「🚀 対戦スタート！（ホスト）」ボタンを押したとき
if (hostStartBattleBtn) {
hostStartBattleBtn.onclick = async () => {
stopBattlePolling();
const { data: room } = await supabaseClient
.from("battle_rooms")
.update({ status: "playing" })
.eq("room_code", currentBattleRoomCode)
.select()
.maybeSingle();
if (room) {
beginBattleQuiz(room);
}
};
}
// 3. 「部屋を出る」ボタンを押したとき（自分の枠だけを綺麗に空ける）
if (leaveBattleLobbyBtn) {
leaveBattleLobbyBtn.onclick = async () => {
stopBattlePolling();
if (currentBattleRoomCode) {
if (battleRole === "host") {
await supabaseClient.from("battle_rooms").delete().eq("room_code", currentBattleRoomCode);
} else if (battleRole === "guest") {
await supabaseClient
.from("battle_rooms")
.update({ guest_uid: null, guest_name: null })
.eq("room_code", currentBattleRoomCode);
} else if (battleRole === "guest2") {
await supabaseClient
.from("battle_rooms")
.update({ guest2_uid: null, guest2_name: null })
.eq("room_code", currentBattleRoomCode);
} else if (battleRole === "guest3") {
await supabaseClient
.from("battle_rooms")
.update({ guest3_uid: null, guest3_name: null })
.eq("room_code", currentBattleRoomCode);
}
}
currentBattleRoomCode = "";
battleRole = "";
battleModal.classList.add("hidden");
};
}
// ==========================================
// ★ 対戦スコア送信＆最終勝敗・順位判定関数（2〜4人対応）
// ==========================================
// 自分のスコアと進捗を Supabase へ確実に送信する関数
function syncMyBattleProgress(isFinished) {
if (!currentBattleRoomCode) return;
const totalQ = selectedQuestions.length || 10;
const currentQNum = isFinished ? totalQ : Math.min(currentQuestionIndex + 1, totalQ);
let updateObj = {};
if (battleRole === "host") {
updateObj = { host_score: score, host_question_num: currentQNum, host_finished: isFinished };
} else if (battleRole === "guest") {
updateObj = { guest_score: score, guest_question_num: currentQNum, guest_finished: isFinished };
} else if (battleRole === "guest2") {
updateObj = { guest2_score: score, guest2_question_num: currentQNum, guest2_finished: isFinished };
} else if (battleRole === "guest3") {
updateObj = { guest3_score: score, guest3_question_num: currentQNum, guest3_finished: isFinished };
}
supabaseClient
.from("battle_rooms")
.update(updateObj)
.eq("room_code", currentBattleRoomCode)
.then(({ error }) => {
if (error) {
console.error("対戦進行度送信エラー:", error);
}
});
updateBattleScoreboardUI();
}
// 結果画面で全員が終わるのを待って最終順位＆ポイント変動を表示する関数
function waitForBattleFinalResult() {
stopBattlePolling();
const waitingRoomCode = currentBattleRoomCode;
battlePollInterval = setInterval(async () => {
const { data: room } = await supabaseClient
.from("battle_rooms")
.select("*")
.eq("room_code", waitingRoomCode)
.maybeSingle();
if (!room) {
stopBattlePolling();
return;
}
const players = getBattleRoomPlayers(room);
const allFinished = players.length > 0 && players.every(p => p.finished);
if (allFinished) {
localStorage.removeItem("quizPendingDisconnectPenalty");
stopBattlePolling();
isBattleMode = false;
if (battleScoreboard) battleScoreboard.classList.add("hidden");
const totalPlayers = players.length;
// スコアが高い順にソート
players.sort((a, b) => b.score - a.score);
// 同点（タイ）を考慮した順位付け
let currentRank = 1;
for (let i = 0; i < players.length; i++) {
if (i > 0 && players[i].score < players[i - 1].score) {
currentRank = i + 1;
}
players[i].rank = currentRank;
const isDraw2 = (totalPlayers === 2 && players[0].score === players[1].score);
players[i].pointDelta = getBattleRankPointDelta(currentRank, totalPlayers, isDraw2);
}
const me = players.find(p => p.role === battleRole) || players[0];
const delta = me.pointDelta;
const isDraw2 = (totalPlayers === 2 && players[0].score === players[1].score);
// 効果音＆タイトルメッセージ
let headline = "";
if (totalPlayers <= 2) {
if (isDraw2) {
headline = "🤝 引き分け！";
} else if (me.rank === 1) {
headline = "🏆 あなたの勝ち！！";
playCorrectSound();
} else {
headline = "😢 あなたの負け…";
playWrongSound();
}
} else {
headline = (me.rank === 1)
? "👑 1位優勝！！おめでとう！！"
: "🎉 最終順位：第" + me.rank + "位（" + totalPlayers + "人中）";
if (me.rank <= 2) playCorrectSound();
else playWrongSound();
}
// ポイントありモードのときランキングポイントを反映（重複付与防止付き）
let pointChangeMsg = "";
const rewardKey = "battleRewardApplied_" + waitingRoomCode;
if (isBattlePointMatch) {
if (!localStorage.getItem(rewardKey)) {
localStorage.setItem(rewardKey, "true");
if (delta > 0) {
addPoints(delta);
} else if (delta < 0) {
const nextPts = Math.max(0, getPoints() + delta);
savePointsSecurely(nextPts, getUsedPoints(), false);
updatePointsDisplay();
syncScoreToCloud();
}
}
if (delta > 0) {
pointChangeMsg = "\n💰 順位ボーナス： +" + delta + " P 獲得！";
} else if (delta < 0) {
pointChangeMsg = "\n💸 順位ペナルティ： " + delta + " P 減少…";
} else {
pointChangeMsg = "\n⚖️ ポイント変動なし（±0 P）";
}
}
// 全員のスコア＆順位表を作成
const rankingLines = players.map(p => {
const rankText = (totalPlayers <= 2)
? (isDraw2 ? "引分" : (p.rank === 1 ? "勝ち" : "負け"))
: (p.rank + "位");
const meMark = (p.role === battleRole) ? "（あなた）" : "";
const ptText = isBattlePointMatch
? " [" + (p.pointDelta > 0 ? "+" : "") + p.pointDelta + "P]"
: "";
return rankText + "：" + p.name + meMark + "（" + p.score + "問正解）" + ptText;
}).join("\n");
pointRewardText.style.whiteSpace = "pre-line";
pointRewardText.textContent =
headline + "\n\n" +
rankingLines +
pointChangeMsg;
}
}, 1500);
}
// ★ プレイヤー名が登録済みなら「・・・」とポイントヘッダーを必ず表示する
if (getPlayerName() && pointsHeader) {
pointsHeader.classList.remove("hidden");
}
// ==========================================
// ★ 対戦中の通信切断検知＆ペナルティ処理（最大4人対応）
// ==========================================
// 自分の生存時刻（現在ミリ秒）をサーバーに送る関数
function sendBattleHeartbeat() {
if (!isBattleMode || !currentBattleRoomCode) return;
let field = {};
if (battleRole === "host") field = { host_last_seen: Date.now() };
else if (battleRole === "guest") field = { guest_last_seen: Date.now() };
else if (battleRole === "guest2") field = { guest2_last_seen: Date.now() };
else if (battleRole === "guest3") field = { guest3_last_seen: Date.now() };
supabaseClient.from("battle_rooms").update(field).eq("room_code", currentBattleRoomCode).then(() => {});
}
// 誰かが強制終了（切断）したとき、残っていた側のクイズを強制終了する関数（ポイント増減なし）
function handleOpponentDisconnected() {
if (!isBattleMode) return;
stopBattlePolling();
clearInterval(timerInterval);
if (minuteChallengeInterval) {
clearInterval(minuteChallengeInterval);
minuteChallengeInterval = null;
}
localStorage.removeItem("quizPendingDisconnectPenalty");
isBattleMode = false;
if (battleScoreboard) battleScoreboard.classList.add("hidden");
if (quitQuizBtn) quitQuizBtn.classList.remove("hidden");
alert("⚠️ 通信エラーが発生しました。\n（参加者の接続が切れたため試合を強制終了します。ポイントの増減はありません）");
showOnlyScreen(startScreen);
updateDailyButtonState();
updateQuestButtonBadge();
}
// 対戦中にタブを閉じたりページを離れたりした瞬間にサーバーへ「切断した」と記録
window.addEventListener("beforeunload", () => {
if (isBattleMode && currentBattleRoomCode) {
supabaseClient
.from("battle_rooms")
.update({ status: "aborted", aborted_by: battleRole })
.eq("room_code", currentBattleRoomCode)
.then(() => {});
}
});
// ★ サイトを開いた瞬間に「前回の対戦を強制終了して逃げた記録」がないかチェックする関数
function checkDisconnectPenaltyOnStartup() {
const rawPenalty = localStorage.getItem("quizPendingDisconnectPenalty");
if (!rawPenalty) return;
localStorage.removeItem("quizPendingDisconnectPenalty");
try {
const info = JSON.parse(rawPenalty);
const penalty = Number(info.penaltyPoints) || 3;
const nextPts = Math.max(0, getPoints() - penalty);
savePointsSecurely(nextPts, getUsedPoints(), false);
updatePointsDisplay();
syncScoreToCloud();
   alert("⚠️ 通信エラー（強制的な終了）が起こったため、負け判定となりました。\nポイントが " + penalty + " P 減少しました。");
  } catch (e) {}
}

// サイト起動時に切断ペナルティチェックを実行
checkDisconnectPenaltyOnStartup();

// エラーが出ないように安全に実行する書き方
if (typeof checkUserBanStatus === "function") {
  checkUserBanStatus();
  setInterval(checkUserBanStatus, 5000);
}

// ==========================================
// ★ 3人・4人対戦のロビー表示＆スコアバー完全修正パッチ
// ==========================================

// 対戦開始直後に全員のリストを取得して即座に 1P(あなた)0pt 2P(...)0pt 3P(...)0pt を描画
const _origBeginBattleQuiz = beginBattleQuiz;
beginBattleQuiz = function(room) {
  _origBeginBattleQuiz(room);
  window.latestBattlePlayers = getBattleRoomPlayers(room);
  // もし HTML 側に「vs」の span が残っていたら消す
  if (battleScoreboard) {
    battleScoreboard.querySelectorAll("span").forEach(sp => {
      if (sp.id !== "battleMyStatus" && sp.textContent.includes("vs")) {
        sp.remove();
      }
    });
  }
  updateBattleScoreboardUI();
};

// ==========================================
// ★ プロフィール設定（アイコン変更）＆ ランキングアイコン表示機能
// ==========================================

// 初期アイコン（画像未設定時に表示するシンプルな人型SVGデータ）
const DEFAULT_USER_AVATAR =
  "data:image/svg+xml;utf8," +
  encodeURIComponent(
    '<svg xmlns="http://w3.org" viewBox="0 0 64 64">' +
      '<rect width="64" height="64" rx="32" fill="#e2e8f0"/>' +
      '<circle cx="32" cy="24" r="12" fill="#94a3b8"/>' +
      '<path d="M12 56c0-11 9-18 20-18s20 7 20 18" fill="#94a3b8"/>' +
    '</svg>'
  );

// 自分の現在のアイコンURLを取得
function getMyAvatarUrl() {
  return localStorage.getItem("quizUserAvatarUrl") || DEFAULT_USER_AVATAR;
}

// 選んだ画像を 96x96px の軽量JPEG にリサイズ・圧縮する関数
function resizeImageToAvatarDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const img = new Image();
      img.onload = () => {
        const size = 96;
        const canvas = document.createElement("canvas");
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext("2d");

        // 中央を正方形に切り抜いて描画
        const minSide = Math.min(img.width, img.height);
        const sx = (img.width - minSide) / 2;
        const sy = (img.height - minSide) / 2;
        ctx.drawImage(img, sx, sy, minSide, minSide, 0, 0, size, size);

        resolve(canvas.toDataURL("image/jpeg", 0.8));
      };
      img.onerror = reject;
      img.src = e.target.result;
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

// プロフィールモーダルを作成して開く関数
function openProfileSettingsModal() {
  let modal = document.getElementById("user-profile-modal");
  if (!modal) {
    modal = document.createElement("div");
    modal.id = "user-profile-modal";
    modal.style.cssText =
      "position:fixed; inset:0; background:rgba(0,0,0,0.6); display:flex; align-items:center; justify-content:center; z-index:9999; padding:16px;";
    modal.innerHTML = `
      <div style="background:#fff; border-radius:14px; padding:22px; max-width:360px; width:100%; text-align:center; box-shadow:0 8px 24px rgba(0,0,0,0.2);">
        <h3 style="margin-top:0; margin-bottom:14px;">👤 プロフィール設定</h3>
        <img id="profile-avatar-preview" src="${getMyAvatarUrl()}" alt="アイコン"
          style="width:88px; height:88px; border-radius:50%; object-fit:cover; border:3px solid #007bff; margin-bottom:10px; background:#f1f5f9;">
        <div style="font-weight:bold; font-size:16px; margin-bottom:14px;" id="profile-player-name-label"></div>

        <label style="display:inline-block; background:#007bff; color:#fff; padding:8px 14px; border-radius:8px; cursor:pointer; font-size:14px; font-weight:bold; margin-bottom:8px;">
          📷 画像を選択する
          <input type="file" id="profile-avatar-file-input" accept="image/*" style="display:none;">
        </label>
        <br>
        <button type="button" id="profile-avatar-reset-btn"
          style="background:#6c757d; color:#fff; border:none; padding:6px 12px; border-radius:6px; cursor:pointer; font-size:12px; margin-bottom:14px;">
          初期アイコンに戻す
        </button>

        <div style="display:flex; gap:8px; justify-content:center; margin-top:6px;">
          <button type="button" id="profile-save-btn"
            style="flex:1; background:#28a745; color:#fff; border:none; padding:10px; border-radius:8px; font-weight:bold; cursor:pointer;">
            保存する
          </button>
          <button type="button" id="profile-close-btn"
            style="flex:1; background:#e2e8f0; color:#333; border:none; padding:10px; border-radius:8px; font-weight:bold; cursor:pointer;">
            閉じる
          </button>
        </div>
      </div>
    `;
    document.body.appendChild(modal);

    let pendingAvatarData = null;
    const fileInput = document.getElementById("profile-avatar-file-input");
    const previewImg = document.getElementById("profile-avatar-preview");
    const resetBtn = document.getElementById("profile-avatar-reset-btn");
    const saveBtn = document.getElementById("profile-save-btn");
    const closeBtn = document.getElementById("profile-close-btn");

    // 画像ファイルを選んだときのプレビュー処理
    fileInput.addEventListener("change", async (e) => {
      const file = e.target.files && e.target.files[0];
      if (!file) return;
      try {
        pendingAvatarData = await resizeImageToAvatarDataUrl(file);
        previewImg.src = pendingAvatarData;
      } catch (err) {
        alert("画像の読み込みに失敗しました。別の画像をお試しください。");
      }
    });

    // 初期アイコンに戻すボタン
    resetBtn.addEventListener("click", () => {
      pendingAvatarData = "";
      previewImg.src = DEFAULT_USER_AVATAR;
    });

    // 保存するボタン（localStorage ＆ Supabase の ranking テーブルに保存）
    saveBtn.addEventListener("click", async () => {
      saveBtn.disabled = true;
      saveBtn.textContent = "保存中...";

      if (pendingAvatarData !== null) {
        if (pendingAvatarData === "") {
          localStorage.removeItem("quizUserAvatarUrl");
        } else {
          localStorage.setItem("quizUserAvatarUrl", pendingAvatarData);
        }
      }

      const avatarToSave = localStorage.getItem("quizUserAvatarUrl") || null;
      const uid = getUserId();

      const { error } = await supabaseClient
        .from("ranking")
        .update({ avatar_url: avatarToSave })
        .eq("user_id", uid);

      saveBtn.disabled = false;
      saveBtn.textContent = "保存する";

      if (error) {
        alert("保存エラー：" + error.message);
        return;
      }

      alert("✅ プロフィールアイコンを保存しました！");
      modal.style.display = "none";
      if (typeof loadRanking === "function") loadRanking();
    });

    closeBtn.addEventListener("click", () => {
      modal.style.display = "none";
    });
  }

  // 開くたびに最新の名前とアイコンを反映
  const nameLabel = document.getElementById("profile-player-name-label");
  if (nameLabel) {
    nameLabel.textContent = (typeof getPlayerName === "function" ? getPlayerName() : "") || "ゲスト";
  }
  const preview = document.getElementById("profile-avatar-preview");
  if (preview) {
    preview.src = getMyAvatarUrl();
  }
  modal.style.display = "flex";
}

// 「・・・」メニュー内に「👤 プロフィール」ボタンを自動追加する関数
(function injectProfileButtonIntoMoreMenu() {
  // 「・・・」メニュー内のボタン群（お知らせ・お問い合わせなどが入っている箱）を探す
  const candidateContainers = [
    document.getElementById("more-menu-modal"),
    document.getElementById("moreModal"),
    document.getElementById("menu-modal"),
    document.getElementById("extra-menu-modal")
  ].filter(Boolean);

  // IDが違っても「お知らせ」または「お問い合わせ」ボタンの親要素から自動検出
  let targetParent = null;
  const allButtons = Array.from(document.querySelectorAll("button"));
  const refBtn = allButtons.find(
    (b) => b.textContent.includes("お知らせ") || b.textContent.includes("お問い合わせ") || b.textContent.includes("実績")
  );
  if (refBtn && refBtn.parentElement) {
    targetParent = refBtn.parentElement;
  } else if (candidateContainers[0]) {
    targetParent = candidateContainers[0].querySelector("div") || candidateContainers[0];
  }

  if (targetParent && !document.getElementById("open-profile-menu-btn")) {
    const profileBtn = document.createElement("button");
    profileBtn.id = "open-profile-menu-btn";
    profileBtn.type = "button";
    profileBtn.className = refBtn ? refBtn.className : "btn";
    profileBtn.style.cssText = "margin-bottom: 8px; background-color: #17a2b8; color: #fff; font-weight: bold;";
    profileBtn.textContent = "👤 プロフィール（アイコン設定）";
    profileBtn.onclick = () => {
      // 開いている「・・・」モーダルがあれば閉じる
      const parentModal = targetParent.closest("[id*='modal'], [class*='modal']");
      if (parentModal) parentModal.classList.add("hidden");
      openProfileSettingsModal();
    };
    targetParent.insertBefore(profileBtn, targetParent.firstChild);
  }
})();

// ==========================================
// ★ 1. 全 localStorage データの Supabase 完全クラウド同期システム
// ==========================================

// クラウド保存の対象にするキーの判定（不正フラグや一時タイマー以外をすべて保存）
function isSyncableSaveKey(key) {
  if (!key || typeof key !== "string") return false;
  const excludeKeys = ["quizUserBannedFlag", "quizUserBanReason", "quizPendingDisconnectPenalty"];
  if (excludeKeys.includes(key)) return false;
  return key.startsWith("quiz") || key.includes("Background") || key.includes("Quest") || key.includes("Ach");
}

// 現在の localStorage の全セーブデータをまとめてオブジェクト化
function collectAllLocalSaveData() {
  const payload = {};
  for (let i = 0; i < localStorage.length; i++) {
    const k = localStorage.key(i);
    if (isSyncableSaveKey(k)) {
      payload[k] = localStorage.getItem(k);
    }
  }
  return payload;
}

// Supabase（user_save_data）へ全データを保存する（連続呼び出しをまとめて負荷軽減）
let cloudSaveDebounceTimer = null;
function saveAllDataToSupabase() {
  if (typeof supabaseClient === "undefined" || typeof getUserId !== "function") return;
  const uid = getUserId();
  if (!uid) return;

  clearTimeout(cloudSaveDebounceTimer);
  cloudSaveDebounceTimer = setTimeout(async () => {
    const payload = collectAllLocalSaveData();
    const pName = (typeof getPlayerName === "function" ? getPlayerName() : "") || localStorage.getItem("quizPlayerName") || "";

    const { error } = await supabaseClient
      .from("user_save_data")
      .upsert({
        user_id: uid,
        player_name: pName,
        save_payload: payload,
        updated_at: new Date().toISOString()
      });

    if (error) {
      console.error("クラウド全データ保存エラー:", error);
    }
  }, 800);
}

// 起動時に Supabase から全データを復元する
async function restoreAllDataFromSupabase() {
  if (typeof supabaseClient === "undefined" || typeof getUserId !== "function") return;
  const uid = getUserId();
  if (!uid) return;

  const { data, error } = await supabaseClient
    .from("user_save_data")
    .select("save_payload")
    .eq("user_id", uid)
    .maybeSingle();

  if (error || !data || !data.save_payload) return;

  const payload = data.save_payload;
  let updatedAny = false;

  Object.keys(payload).forEach((k) => {
    if (isSyncableSaveKey(k) && payload[k] !== null && payload[k] !== undefined) {
      if (localStorage.getItem(k) !== String(payload[k])) {
        _rawLocalStorageSetItem.call(localStorage, k, String(payload[k]));
        updatedAny = true;
      }
    }
  });

  if (updatedAny) {
    if (typeof updatePointsDisplay === "function") updatePointsDisplay();
    if (typeof applySavedBackground === "function") applySavedBackground();
    if (typeof renderShopItems === "function") renderShopItems();
  }
}

// localStorage.setItem / removeItem をフックして、値が変わるたびに自動で Supabase へ送信
const _rawLocalStorageSetItem = localStorage.setItem;
const _rawLocalStorageRemoveItem = localStorage.removeItem;

localStorage.setItem = function (key, value) {
  _rawLocalStorageSetItem.apply(this, arguments);
  if (isSyncableSaveKey(key)) {
    saveAllDataToSupabase();
  }
};

localStorage.removeItem = function (key) {
  _rawLocalStorageRemoveItem.apply(this, arguments);
  if (isSyncableSaveKey(key)) {
    saveAllDataToSupabase();
  }
};

// 起動時に復元 ＋ 今のローカルデータも初回同期
restoreAllDataFromSupabase().then(() => {
  saveAllDataToSupabase();
});

// ==========================================
// ★ 2. 期間限定背景システム（閉じるボタンの上に配置 ＆ スキン画面インベントリ統合）
// ==========================================

const LIMITED_BACKGROUND_ARCHIVE = {
  "limited_winter_aurora_2026": {
    id: "limited_winter_aurora_2026",
    name: "❄️【期間限定】冬のオーロラ夜空",
    price: 50,
    cssBackground: "linear-gradient(135deg, #0f2027 0%, #203a43 45%, #2c5364 75%, #1abc9c 100%)",
    isLimited: true,
    isCurrentlyOnSale: false // ★ 販売終了にしたいときはここを false にするだけ！
  },
  "limited_sakura_night_2026": {
    id: "limited_sakura_night_2026",
    name: "🌸【期間限定】夜桜ライトアップ",
    price: 333,
    cssBackground: "linear-gradient(135deg, #1a103c 0%, #4a154b 50%, #ff758c 100%)",
    isLimited: true,
    isCurrentlyOnSale: true
  },
    "limited_IMPOSSIBLE_2026": {
    id: "limited_IMPOSSIBLE_2026",
    name: "❓【期間限定】ザ インポッシブル",
    price: 10000,
    cssBackground: "linear-gradient(135deg,　#1500ff 75%, #8400ff 75%, #ff00b3 75%,)",
    isLimited: true,
    isCurrentlyOnSale: true // ★ 販売終了にしたいときはここを false にするだけ！
  },
};

function getOwnedLimitedBackgroundIds() {
  try {
    const raw = localStorage.getItem("quizOwnedLimitedBgs");
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch (e) {
    return [];
  }
}

function buyLimitedBackground(bgId) {
  const item = LIMITED_BACKGROUND_ARCHIVE[bgId];
  if (!item) return;

  const owned = getOwnedLimitedBackgroundIds();
  if (owned.includes(bgId)) {
    equipLimitedBackground(bgId);
    return;
  }

  const currentPts = (typeof getPoints === "function") ? getPoints() : 0;
  if (currentPts < item.price) {
    alert("❌ ポイントが足りません！（必要：" + item.price + " P）");
    return;
  }

  if (!confirm("「" + item.name + "」を " + item.price + " P で購入しますか？\n（※期間限定品のため、販売終了後もスキン画面からいつでも装備できます）")) {
    return;
  }

  if (typeof savePointsSecurely === "function" && typeof getUsedPoints === "function") {
    savePointsSecurely(currentPts - item.price, getUsedPoints() + item.price, false);
    if (typeof updatePointsDisplay === "function") updatePointsDisplay();
    if (typeof syncScoreToCloud === "function") syncScoreToCloud();
  }

  owned.push(bgId);
  localStorage.setItem("quizOwnedLimitedBgs", JSON.stringify(owned));
  equipLimitedBackground(bgId);
  alert("🎉 「" + item.name + "」を購入して装備しました！\n販売終了後も「スキン」画面からいつでも変更できます。");
  renderLimitedShopSection();
  renderLimitedSkinInventory();
}

// 期間限定背景を画面全体（html と body のみ）へ適用し、内側のカード枠は元のまま保つ
function applyLimitedCssToScreen(cssBg) {
  document.documentElement.style.setProperty("background", cssBg, "important");
  document.documentElement.style.setProperty("background-attachment", "fixed", "important");
  document.body.className = "";
  document.body.style.setProperty("background", cssBg, "important");
  document.body.style.setProperty("background-attachment", "fixed", "important");
}

// 期間限定背景を解除するヘルパー
function clearLimitedCssFromScreen() {
  document.documentElement.style.removeProperty("background");
  document.documentElement.style.removeProperty("background-attachment");
  document.body.style.removeProperty("background");
  document.body.style.removeProperty("background-attachment");
}

// 期間限定背景を適用（所持している通常スキンは消さずに、見た目だけを期間限定に切り替える）
function equipLimitedBackground(bgId) {
  const item = LIMITED_BACKGROUND_ARCHIVE[bgId];
  if (!item) return;

  // ※ 所持スキン一覧が消えるため、localStorage.removeItem は行わない

  // body に付いている通常背景用の CSS クラスを画面上だけ外す
  document.body.className = "";

  // 期間限定背景を保存＆画面全体へ適用
  localStorage.setItem("quizEquippedLimitedBg", bgId);
  applyLimitedCssToScreen(item.cssBackground);

  renderLimitedShopSection();
  renderLimitedSkinInventory();
}

// 期間限定背景を解除
function unequipLimitedBackground() {
  localStorage.removeItem("quizEquippedLimitedBg");
  clearLimitedCssFromScreen();
  if (typeof applySavedBackground === "function") applySavedBackground();
  renderLimitedShopSection();
  renderLimitedSkinInventory();
}

// 起動時に装備中の期間限定背景を自動適用
(function applyEquippedLimitedBackgroundOnLoad() {
  const equippedId = localStorage.getItem("quizEquippedLimitedBg");
  if (equippedId && LIMITED_BACKGROUND_ARCHIVE[equippedId]) {
    applyLimitedCssToScreen(LIMITED_BACKGROUND_ARCHIVE[equippedId].cssBackground);
  }
})();

// 通常のスキン（背景）ボタンを押したときだけ期間限定背景を解除する（限定ボタン自体は除外）
document.addEventListener("click", function (e) {
  const btn = e.target.closest("button");
  if (!btn) return;
  const oc = btn.getAttribute("onclick") || "";
  if (
    oc.includes("LimitedBackground") ||
    btn.closest("#limited-skin-inventory-section") ||
    btn.closest("#limited-bg-section")
  ) {
    return;
  }

  const txt = btn.textContent || "";
  if (txt.includes("装備") || txt.includes("適用") || txt.includes("変更") || txt.includes("デフォルト")) {
    if (localStorage.getItem("quizEquippedLimitedBg")) {
      localStorage.removeItem("quizEquippedLimitedBg");
      clearLimitedCssFromScreen();
      setTimeout(renderLimitedSkinInventory, 50);
    }
  }
});

// 1. ショップ画面：「閉じる」ボタンのすぐ上に「⏳ 期間限定ショップ」だけを配置
function renderLimitedShopSection() {
  const shopModal =
    document.getElementById("shop-modal") ||
    document.getElementById("shopModal") ||
    Array.from(document.querySelectorAll("[id*='shop'], [class*='shop']")).find(function (el) {
      return el.querySelector("button");
    });

  if (!shopModal) return;

  const innerBox = shopModal.querySelector(".modal-content") || shopModal.firstElementChild || shopModal;

  // ショップ内の「閉じる」ボタンを探す
  const closeBtn = Array.from(innerBox.querySelectorAll("button")).find(function (btn) {
    const txt = (btn.textContent || "").trim();
    const idStr = (btn.id || "").toLowerCase();
    return txt.includes("閉じる") || idStr.includes("close");
  });

  let container = document.getElementById("limited-bg-section");
  if (!container) {
    container = document.createElement("div");
    container.id = "limited-bg-section";
    container.style.cssText =
      "margin: 14px 0; padding: 14px; border: 2px solid #f59e0b; border-radius: 12px; background: #fffbeb; text-align: left;";
  }

  // 「閉じる」ボタンがあればそのすぐ上に挿入（なければ末尾に挿入）
  if (closeBtn && closeBtn.parentElement) {
    closeBtn.parentElement.insertBefore(container, closeBtn);
  } else {
    innerBox.appendChild(container);
  }

  const ownedIds = getOwnedLimitedBackgroundIds();
  const onSaleItems = Object.values(LIMITED_BACKGROUND_ARCHIVE).filter(function (item) {
    return item.isCurrentlyOnSale;
  });

  let saleHtml = "";
  if (onSaleItems.length > 0) {
    saleHtml = onSaleItems.map(function (item) {
      const isOwned = ownedIds.includes(item.id);
      const btnBg = isOwned ? "#6c757d" : "#f59e0b";
      const btnText = isOwned ? "購入済み" : "購入する";
      return (
        '<div style="display:flex; align-items:center; justify-content:space-between; gap:8px; padding:8px; margin-bottom:6px; background:#fff; border-radius:8px; border:1px solid #fde68a;">' +
          '<div style="display:flex; align-items:center; gap:8px;">' +
            '<span style="width:28px; height:28px; border-radius:6px; background:' + item.cssBackground + '; display:inline-block; border:1px solid #ccc; flex-shrink:0;"></span>' +
            '<div>' +
              '<div style="font-weight:bold; font-size:13px;">' + item.name + '</div>' +
              '<div style="font-size:12px; color:#b45309;">' + item.price + ' P</div>' +
            '</div>' +
          '</div>' +
          '<button type="button" onclick="buyLimitedBackground(\'' + item.id + '\')" ' +
            'style="padding:6px 10px; border:none; border-radius:6px; font-weight:bold; font-size:12px; cursor:pointer; background:' + btnBg + '; color:#fff;">' +
            btnText +
          '</button>' +
        '</div>'
      );
    }).join("");
  } else {
    saleHtml = '<div style="font-size:12px; color:#666;">現在販売中の期間限定背景はありません。</div>';
  }

  container.innerHTML =
    '<h4 style="margin:0 0 8px 0; color:#b45309; font-size:14px;">⏳ 期間限定ショップ</h4>' +
    saleHtml;
}

// 2. スキン（着せ替え）画面内に所持中の期間限定背景を表示（販売終了後も永続保持）
function renderLimitedSkinInventory() {
  const skinModal =
    document.getElementById("skin-modal") ||
    document.getElementById("skinModal") ||
    Array.from(document.querySelectorAll("[id*='skin'], [class*='skin']")).find(function (el) {
      return el.querySelector("button") && (el.textContent || "").includes("スキン");
    });

  if (!skinModal) return;

  const innerBox = skinModal.querySelector(".modal-content") || skinModal.firstElementChild || skinModal;

  const closeBtn = Array.from(innerBox.querySelectorAll("button")).find(function (btn) {
    const txt = (btn.textContent || "").trim();
    const idStr = (btn.id || "").toLowerCase();
    return txt.includes("閉じる") || idStr.includes("close");
  });

  let invBox = document.getElementById("limited-skin-inventory-section");
  if (!invBox) {
    invBox = document.createElement("div");
    invBox.id = "limited-skin-inventory-section";
    invBox.style.cssText =
      "margin: 14px 0; padding: 14px; border: 2px solid #3b82f6; border-radius: 12px; background: #eff6ff; text-align: left;";
  }

  if (closeBtn && closeBtn.parentElement) {
    closeBtn.parentElement.insertBefore(invBox, closeBtn);
  } else {
    innerBox.appendChild(invBox);
  }

  const ownedIds = getOwnedLimitedBackgroundIds();
  const equippedId = localStorage.getItem("quizEquippedLimitedBg");

  let inventoryHtml = "";
  if (ownedIds.length > 0) {
    inventoryHtml = ownedIds.map(function (id) {
      const item = LIMITED_BACKGROUND_ARCHIVE[id];
      if (!item) return "";
      const isEquipped = (equippedId === id);
      const actionAttr = isEquipped ? "unequipLimitedBackground()" : "equipLimitedBackground('" + item.id + "')";
      const btnBg = isEquipped ? "#dc3545" : "#28a745";
      const btnText = isEquipped ? "装備解除" : "装備する";
      return (
        '<div style="display:flex; align-items:center; justify-content:space-between; gap:8px; padding:8px; margin-bottom:6px; background:#fff; border-radius:8px; border:1px solid #bfdbfe;">' +
          '<div style="display:flex; align-items:center; gap:8px;">' +
            '<span style="width:28px; height:28px; border-radius:6px; background:' + item.cssBackground + '; display:inline-block; border:1px solid #ccc; flex-shrink:0;"></span>' +
            '<span style="font-weight:bold; font-size:13px;">' + item.name + '</span>' +
          '</div>' +
          '<button type="button" onclick="' + actionAttr + '" ' +
            'style="padding:6px 10px; border:none; border-radius:6px; font-weight:bold; font-size:12px; cursor:pointer; background:' + btnBg + '; color:#fff;">' +
            btnText +
          '</button>' +
        '</div>'
      );
    }).join("");
  } else {
    inventoryHtml = '<div style="font-size:12px; color:#666;">所持している期間限定スキンはまだありません。</div>';
  }

  invBox.innerHTML =
    '<h4 style="margin:0 0 8px 0; color:#1d4ed8; font-size:14px;">✨ 所持中の期間限定背景</h4>' +
    inventoryHtml;
}

// ショップボタン・スキンボタンが押されたときにそれぞれの画面を更新
document.addEventListener("click", function (e) {
  const btn = e.target.closest("button");
  if (!btn) return;
  const txt = btn.textContent || "";
  const idStr = btn.id || "";
  if (idStr.includes("shop") || txt.includes("ショップ")) {
    setTimeout(renderLimitedShopSection, 50);
  }
  if (idStr.includes("skin") || txt.includes("スキン")) {
    setTimeout(renderLimitedSkinInventory, 50);
  }
});

renderLimitedShopSection();
renderLimitedSkinInventory();

// ==========================================
// ★ 手動セーブデータ「ファイル保存・復元」＆ 不正データ検知システム
// ==========================================

// 改ざん検知用の署名（ハッシュ）を計算する関数
function computeSaveFileSignature(dataObj) {
  const secretSalt = "AnimeQuizSafeBackup_v2_2026";
  const rawStr = secretSalt + "|" + JSON.stringify(dataObj);
  let h1 = 0x811c9dc5;
  let h2 = 0x1b873593;
  for (let i = 0; i < rawStr.length; i++) {
    const ch = rawStr.charCodeAt(i);
    h1 ^= ch;
    h1 = Math.imul(h1, 0x01000193);
    h2 ^= ch;
    h2 = Math.imul(h2, 0x85ebca6b);
  }
  return (h1 >>> 0).toString(16) + "-" + (h2 >>> 0).toString(16);
}

// 1. セーブデータをファイル（.json）としてダウンロード保存する関数
function exportSaveDataToFile() {
  const payload = {};
  for (let i = 0; i < localStorage.length; i++) {
    const k = localStorage.key(i);
    if (!k) continue;
    // 一時的なBAN画面フラグや切断予約フラグ以外はすべて安全にパック
    if (k === "quizUserBannedFlag" || k === "quizUserBanReason" || k === "quizPendingDisconnectPenalty") continue;
    if (
      k.startsWith("quiz") ||
      k.includes("Background") ||
      k.includes("Skin") ||
      k.includes("Quest") ||
      k.includes("Ach")
    ) {
      payload[k] = localStorage.getItem(k);
    }
  }

  const currentPts = (typeof getPoints === "function") ? getPoints() : 0;
  const currentUsed = (typeof getUsedPoints === "function") ? getUsedPoints() : 0;
  const playerName = (typeof getPlayerName === "function" ? getPlayerName() : "") || "guest";

  const metaInfo = {
    version: 2,
    exportedAt: new Date().toISOString(),
    playerName: playerName,
    snapshotPoints: currentPts,
    snapshotUsedPoints: currentUsed
  };

  const signature = computeSaveFileSignature({ meta: metaInfo, data: payload });

  const fileObject = {
    app: "AnimeQuizSaveFile",
    meta: metaInfo,
    data: payload,
    signature: signature
  };

  const jsonText = JSON.stringify(fileObject, null, 2);
  const blob = new Blob([jsonText], { type: "application/json" });
  const url = URL.createObjectURL(blob);

  const dateStr = new Date().toISOString().slice(0, 10).replace(/-/g, "");
  const safeName = playerName.replace(/[\\/:*?"<>|]/g, "_");
  const a = document.createElement("a");
  a.href = url;
  a.download = "anime_quiz_save_" + safeName + "_" + dateStr + ".json";
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);

  alert("✅ セーブデータをファイルに保存しました！\n（ファイル名：" + a.download + "）\n※ファイルの中身を編集すると復元できなくなります。");
}

// 2. ファイルからセーブデータを復元する関数（コード不要・不正データ検知付き）
function importSaveDataFromFile(file) {
  if (!file) return;

  const reader = new FileReader();
  reader.onload = async function (e) {
    try {
      const parsed = JSON.parse(e.target.result);

      // 基本フォーマットチェック
      if (!parsed || parsed.app !== "AnimeQuizSaveFile" || !parsed.meta || !parsed.data || !parsed.signature) {
        alert("🚨 不正なデータを検知しました！\n正しいセーブデータファイルではありません。");
        return;
      }

      // ① 改ざん検知チェック（1文字でも書き換えられていたら即ブロック）
      const expectedSig = computeSaveFileSignature({ meta: parsed.meta, data: parsed.data });
      if (parsed.signature !== expectedSig) {
        alert("🚨 不正なデータを検知しました！\nセーブデータファイルが改ざんされているため復元できません。");
        return;
      }

      // ② ポイントの急激な増加（+10,000P以上）チェック
      const nowPts = (typeof getPoints === "function") ? getPoints() : 0;
      const nowUsed = (typeof getUsedPoints === "function") ? getUsedPoints() : 0;
      const nowTotal = nowPts + nowUsed;

      const filePts = Number(parsed.meta.snapshotPoints) || 0;
      const fileUsed = Number(parsed.meta.snapshotUsedPoints) || 0;
      const fileTotal = filePts + fileUsed;

      const maxLimit = (typeof IMPOSSIBLE_POINTS_LIMIT !== "undefined") ? IMPOSSIBLE_POINTS_LIMIT : 100000;

      if (
        filePts < 0 ||
        fileUsed < 0 ||
        fileTotal >= maxLimit ||
        (filePts - nowPts) >= 10000 ||
        (fileTotal - nowTotal) >= 10000
      ) {
        alert(
          "🚨 不正なデータを検知しました！\n" +
          "ポイントが急激に 10,000 P 以上増加するデータ（または異常値）のため、復元を中止しました。"
        );
        return;
      }

      // ③ 現在のユーザーID（user_id）は維持したまま、セーブ中身だけを安全に復元
      const currentUid = (typeof getUserId === "function") ? getUserId() : localStorage.getItem("quizUserId");

      Object.keys(parsed.data).forEach(function (k) {
        if (k === "quizUserId" || k === "quizUserBannedFlag" || k === "quizUserBanReason") return;
        const val = parsed.data[k];
        if (val !== null && val !== undefined) {
          localStorage.setItem(k, String(val));
        }
      });

      if (currentUid) {
        localStorage.setItem("quizUserId", currentUid);
      }

      // ★ ポイントと使用済みポイントを正規のセキュリティ関数で確実に復元・署名再発行する
      if (typeof savePointsSecurely === "function") {
        savePointsSecurely(filePts, fileUsed, false);
      } else {
        localStorage.setItem("quizPoints", String(filePts));
        localStorage.setItem("quizUsedPoints", String(fileUsed));
      }

      // 画面・背景・ポイント・クラウドを即時更新
      if (typeof updatePointsDisplay === "function") updatePointsDisplay();
      if (typeof applySavedBackground === "function") applySavedBackground();
      if (typeof syncScoreToCloud === "function") syncScoreToCloud();
      if (typeof saveAllDataToSupabase === "function") saveAllDataToSupabase();

      alert(
        "🎉 セーブデータの復元が完了しました！\n" +
        "プレイヤー名：" + (parsed.meta.playerName || "ゲスト") + "\n" +
        "所持ポイント：" + filePts + " P（使用済み：" + fileUsed + " P）\n" +
        "最新の状態を反映するため画面を再読み込みします。"
      );
      location.reload();
    } catch (err) {
      alert("🚨 不正なデータを検知しました！\nファイルの読み込みに失敗しました（壊れているか不正な形式です）。");
    }
  };
  reader.readAsText(file);
}

// 3. ファイル保存・復元モーダルを開く関数
function openSaveFileManagerModal() {
  let modal = document.getElementById("save-file-manager-modal");
  if (!modal) {
    modal = document.createElement("div");
    modal.id = "save-file-manager-modal";
    modal.style.cssText =
      "position:fixed; inset:0; background:rgba(0,0,0,0.6); display:flex; align-items:center; justify-content:center; z-index:9999; padding:16px;";
    modal.innerHTML =
      '<div style="background:#fff; border-radius:14px; padding:22px; max-width:380px; width:100%; text-align:center; box-shadow:0 8px 24px rgba(0,0,0,0.2);">' +
        '<h3 style="margin-top:0; margin-bottom:10px;">💾 セーブデータの保存・復元</h3>' +
        '<p style="font-size:13px; color:#555; line-height:1.6; margin-bottom:16px;">' +
          '現在のポイント・スキン・実績などのデータをファイルとして端末に保存できます。<br>' +
          '復元するときは保存したファイルを選ぶだけでOKです（コード入力は不要です）。' +
        '</p>' +
        '<button type="button" id="btn-export-save-file" ' +
          'style="width:100%; padding:12px; margin-bottom:12px; border:none; border-radius:8px; background:#007bff; color:#fff; font-weight:bold; font-size:15px; cursor:pointer;">' +
          '📥 セーブデータをファイルに保存する' +
        '</button>' +
        '<label style="display:block; width:100%; box-sizing:border-box; padding:12px; margin-bottom:14px; border-radius:8px; background:#28a745; color:#fff; font-weight:bold; font-size:15px; cursor:pointer;">' +
          '📂 ファイルからデータを復元する' +
          '<input type="file" id="input-import-save-file" accept=".json,application/json" style="display:none;">' +
        '</label>' +
        '<div style="font-size:11px; color:#dc3545; background:#fff5f5; border:1px solid #feb2b2; border-radius:6px; padding:8px; margin-bottom:14px; text-align:left;">' +
          '🛡️ セキュリティ保護：ファイルの改ざんや、10,000 P 以上の急激なポイント増加が検知された場合は自動的に復元がブロックされます。' +
        '</div>' +
        '<button type="button" id="btn-close-save-file-modal" ' +
          'style="width:100%; padding:10px; border:none; border-radius:8px; background:#e2e8f0; color:#333; font-weight:bold; cursor:pointer;">' +
          '閉じる' +
        '</button>' +
      '</div>';
    document.body.appendChild(modal);

    document.getElementById("btn-export-save-file").addEventListener("click", exportSaveDataToFile);

    document.getElementById("input-import-save-file").addEventListener("change", function (e) {
      const f = e.target.files && e.target.files[0];
      if (f) {
        importSaveDataFromFile(f);
        e.target.value = "";
      }
    });

    document.getElementById("btn-close-save-file-modal").addEventListener("click", function () {
      modal.style.display = "none";
    });
  }
  modal.style.display = "flex";
}

// 4. 「・・・」メニュー内に「💾 データ保存・復元」ボタンを自動追加する
(function injectSaveFileButtonIntoMoreMenu() {
  const allButtons = Array.from(document.querySelectorAll("button"));
  const refBtn = allButtons.find(function (b) {
    const txt = b.textContent || "";
    return txt.includes("プロフィール") || txt.includes("お知らせ") || txt.includes("お問い合わせ") || txt.includes("実績");
  });

  if (refBtn && refBtn.parentElement && !document.getElementById("open-save-file-menu-btn")) {
    const saveMenuBtn = document.createElement("button");
    saveMenuBtn.id = "open-save-file-menu-btn";
    saveMenuBtn.type = "button";
    saveMenuBtn.className = refBtn.className || "btn";
    saveMenuBtn.style.cssText = "margin-bottom: 8px; background-color: #6f42c1; color: #fff; font-weight: bold;";
    saveMenuBtn.textContent = "💾 データ保存・復元（ファイル）";
    saveMenuBtn.onclick = function () {
      const parentModal = refBtn.parentElement.closest("[id*='modal'], [class*='modal']");
      if (parentModal) parentModal.classList.add("hidden");
      openSaveFileManagerModal();
    };
    refBtn.parentElement.insertBefore(saveMenuBtn, refBtn.nextSibling);
  }
})();

// ==========================================
// ★ 「・・・」メニューのプロフィール＆データ保存・復元ボタンの動作設定
// ==========================================
(function bindMoreMenuCustomButtons() {
  const moreMenuModal = document.getElementById("more-menu-modal");
  const profileBtn = document.getElementById("open-profile-menu-btn");
  const saveFileBtn = document.getElementById("open-save-file-menu-btn");

  if (profileBtn) {
    profileBtn.addEventListener("click", function () {
      if (moreMenuModal) moreMenuModal.classList.add("hidden");
      if (typeof openProfileSettingsModal === "function") openProfileSettingsModal();
    });
  }

  if (saveFileBtn) {
    saveFileBtn.addEventListener("click", function () {
      if (moreMenuModal) moreMenuModal.classList.add("hidden");
      if (typeof openSaveFileManagerModal === "function") openSaveFileManagerModal();
    });
  }
})();

// ==========================================
// ★ 1000P以上のランキング同期を確実にするパッチ
// ==========================================
const _origSyncScoreToCloud = syncScoreToCloud;
syncScoreToCloud = function () {
  if (typeof _origSyncScoreToCloud === "function") {
    _origSyncScoreToCloud();
  }
  const name = (typeof getPlayerName === "function") ? getPlayerName() : "";
  if (!name) return;
  const totalPoints = getPoints() + getUsedPoints();
  if (totalPoints >= 1000 && totalPoints < 1000000) {
    supabaseClient
      .from("ranking")
      .update({ points: totalPoints, updated_at: new Date().toISOString() })
      .eq("user_id", getUserId())
      .then(() => {});
  }
};

// ==========================================
// ★ イベント達成報酬スキンのマスター定義（スキン画面のインベントリと自動連携）
// ==========================================
const EVENT_REWARD_SKINS = {
  "event_reward_holynight_2026": {
    id: "event_reward_holynight_2026",
    name: "🎁【イベント達成報酬】聖夜のゴールドイルミネーション",
    price: 0,
    cssBackground: "linear-gradient(135deg, #0b132b 0%, #1c2541 45%, #b5838d 80%, #ffd166 100%)",
    isLimited: true,
    isCurrentlyOnSale: false // ショップには並ばないイベント限定非売品
  },
  "event_reward_sunrise_2027": {
    id: "event_reward_sunrise_2027",
    name: "🌅【イベント達成報酬】初日の出プレミアムゴールド",
    price: 0,
    cssBackground: "linear-gradient(135deg, #2b1055 0%, #d90429 45%, #ff9f1c 80%, #fff3b0 100%)",
    isLimited: true,
    isCurrentlyOnSale: false
  }
};

// LIMITED_BACKGROUND_ARCHIVE にもイベント報酬スキンを合流させ、スキン画面から装備できるようにする
if (typeof LIMITED_BACKGROUND_ARCHIVE !== "undefined") {
  Object.assign(LIMITED_BACKGROUND_ARCHIVE, EVENT_REWARD_SKINS);
}

// ==========================================
// ★ みんなで協力！開催中イベント一覧 ＆ 寄付・達成報酬配布システム
// ==========================================

let selectedCoopEventId = null;

// 1. ホーム画面の一番下に「イベント」ボタンを配置
(function injectCoopEventButtonOnHome() {
  const startContainer =
    document.getElementById("start-screen") ||
    document.getElementById("startScreen") ||
    document.querySelector(".start-screen") ||
    Array.from(document.querySelectorAll("div")).find(function (el) {
      const txt = el.textContent || "";
      return txt.includes("クイズスタート") || txt.includes("ランキング") || txt.includes("ショップ");
    });

  if (!startContainer || document.getElementById("open-coop-event-btn")) return;

  const eventBtn = document.createElement("button");
  eventBtn.id = "open-coop-event-btn";
  eventBtn.type = "button";
  eventBtn.className = "btn";
  eventBtn.style.cssText =
    "width: 100%; margin-top: 12px; background: linear-gradient(135deg, #ff6b6b 0%, #f06595 100%); color: #fff; font-weight: bold; font-size: 16px; box-shadow: 0 4px 10px rgba(240,101,149,0.3);";
  eventBtn.textContent = "🎪 イベント";
  eventBtn.addEventListener("click", openCoopEventModal);

  startContainer.appendChild(eventBtn);
})();

// 2. イベントモーダルを初期化・表示
async function openCoopEventModal() {
  let modal = document.getElementById("coop-event-modal");
  if (!modal) {
    modal = document.createElement("div");
    modal.id = "coop-event-modal";
    modal.style.cssText =
      "position:fixed; inset:0; background:rgba(0,0,0,0.65); display:flex; align-items:center; justify-content:center; z-index:9999; padding:16px;";
    modal.innerHTML =
      '<div style="background:#fff; border-radius:16px; padding:22px; max-width:420px; width:100%; max-height:85vh; overflow-y:auto; text-align:center; box-shadow:0 10px 28px rgba(0,0,0,0.25);">' +

        // ▼ 画面A：開催中のイベント一覧ビュー
        '<div id="coop-event-list-view">' +
          '<div style="display:inline-block; background:#fff0f6; color:#d6336c; font-weight:bold; font-size:12px; padding:4px 10px; border-radius:999px; margin-bottom:6px;">EVENTS</div>' +
          '<h3 style="margin:0 0 12px 0; font-size:18px;">🎪 開催中のイベント一覧</h3>' +
          '<p style="font-size:12px; color:#666; margin:0 0 14px 0;">一度でも寄付して目標達成すると限定スキンがもらえます！</p>' +
          '<div id="coop-event-list-container" style="text-align:left; margin-bottom:16px;">読み込み中...</div>' +
          '<button type="button" id="coop-list-close-btn" ' +
            'style="width:100%; padding:10px; border:none; border-radius:8px; background:#e9ecef; color:#333; font-weight:bold; cursor:pointer;">' +
            '閉じる' +
          '</button>' +
        '</div>' +

        // ▼ 画面B：選択したイベントの詳細・参加（寄付）ビュー
        '<div id="coop-event-detail-view" style="display:none;">' +
          '<div id="coop-event-badge" style="display:inline-block; background:#fff0f6; color:#d6336c; font-weight:bold; font-size:12px; padding:4px 10px; border-radius:999px; margin-bottom:8px;">開催中</div>' +
          '<h3 id="coop-event-title" style="margin:0 0 8px 0; font-size:18px;">読み込み中...</h3>' +
          '<p id="coop-event-desc" style="font-size:13px; color:#555; margin:0 0 12px 0; line-height:1.5;"></p>' +

          // 達成報酬スキンプレビュー枠
          '<div id="coop-event-reward-box" style="display:none; background:#fff9db; border:1px solid #fcc419; border-radius:10px; padding:10px; margin-bottom:14px; text-align:left;">' +
            '<div style="font-size:11px; font-weight:bold; color:#e67700; margin-bottom:4px;">🏆 目標達成報酬（1回以上寄付した参加者全員に配布）</div>' +
            '<div style="display:flex; align-items:center; gap:8px;">' +
              '<span id="coop-reward-preview-swatch" style="width:28px; height:28px; border-radius:6px; border:1px solid #ccc; flex-shrink:0;"></span>' +
              '<span id="coop-reward-preview-name" style="font-size:13px; font-weight:bold; color:#212529;"></span>' +
            '</div>' +
          '</div>' +

          // 進捗ゲージ枠
          '<div style="background:#f8f9fa; border:2px solid #fcc2d7; border-radius:12px; padding:14px; margin-bottom:16px;">' +
            '<div style="font-size:12px; color:#868e96; font-weight:bold; margin-bottom:4px;">みんなの合計寄付ポイント</div>' +
            '<div id="coop-event-progress-text" style="font-size:24px; font-weight:bold; color:#d6336c; margin-bottom:8px;">0 / 1000 P</div>' +
            '<div style="width:100%; height:16px; background:#e9ecef; border-radius:999px; overflow:hidden;">' +
              '<div id="coop-event-progress-bar" style="width:0%; height:100%; background:linear-gradient(90deg, #ff6b6b, #f06595); transition:width 0.4s ease;"></div>' +
            '</div>' +
            '<div id="coop-event-status-badge" style="margin-top:8px; font-size:13px; font-weight:bold; color:#495057;"></div>' +
            '<div id="coop-my-donation-status" style="margin-top:6px; font-size:12px; color:#0b7285; font-weight:bold;"></div>' +
          '</div>' +

          '<div style="margin-bottom:14px;">' +
            '<div style="font-size:12px; color:#555; margin-bottom:6px;">あなたの所持ポイント：<strong id="coop-event-my-points">0</strong> P</div>' +
            '<div style="display:flex; gap:8px; justify-content:center;">' +
              '<select id="coop-donate-amount-select" style="padding:10px; border-radius:8px; border:1px solid #ced4da; font-size:15px; font-weight:bold;">' +
                '<option value="10">10 P</option>' +
                '<option value="50">50 P</option>' +
                '<option value="100">100 P</option>' +
                '<option value="500">500 P</option>' +
              '</select>' +
              '<button type="button" id="coop-donate-submit-btn" ' +
                'style="flex:1; padding:10px 14px; border:none; border-radius:8px; background:#e64980; color:#fff; font-weight:bold; font-size:15px; cursor:pointer;">' +
                '💝 ポイントを寄付する' +
              '</button>' +
            '</div>' +
          '</div>' +

          '<div style="display:flex; gap:8px;">' +
            '<button type="button" id="coop-back-to-list-btn" ' +
              'style="flex:1; padding:10px; border:none; border-radius:8px; background:#dee2e6; color:#333; font-weight:bold; cursor:pointer;">' +
              '← 一覧に戻る' +
            '</button>' +
            '<button type="button" id="coop-detail-close-btn" ' +
              'style="flex:1; padding:10px; border:none; border-radius:8px; background:#e9ecef; color:#333; font-weight:bold; cursor:pointer;">' +
              '閉じる' +
            '</button>' +
          '</div>' +
        '</div>' +

      '</div>';
    document.body.appendChild(modal);

    document.getElementById("coop-donate-submit-btn").addEventListener("click", handleCoopPointDonation);
    document.getElementById("coop-back-to-list-btn").addEventListener("click", showCoopEventListView);
    document.getElementById("coop-list-close-btn").addEventListener("click", function () {
      modal.style.display = "none";
    });
    document.getElementById("coop-detail-close-btn").addEventListener("click", function () {
      modal.style.display = "none";
    });
  }

  modal.style.display = "flex";
  await showCoopEventListView();
}

// 3. 目標達成かつ自分が1回以上寄付している場合に、限定スキンを自動付与するチェック関数
async function checkAndGrantCoopEventRewards() {
  if (typeof supabaseClient === "undefined" || typeof getUserId !== "function") return;
  const uid = getUserId();
  if (!uid) return;

  // 自分が寄付したことのあるイベント一覧を取得
  const { data: myDonations } = await supabaseClient
    .from("coop_event_donors")
    .select("event_id, donated_points")
    .eq("user_id", uid)
    .gt("donated_points", 0);

  if (!myDonations || myDonations.length === 0) return;

  const donatedEventIds = myDonations.map(function (d) { return d.event_id; });

  // 該当イベントの現在進捗・目標・報酬スキンIDを取得
  const { data: events } = await supabaseClient
    .from("coop_events")
    .select("event_id, title, current_points, target_points, reward_skin_id")
    .in("event_id", donatedEventIds);

  if (!events || events.length === 0) return;

  const ownedIds = (typeof getOwnedLimitedBackgroundIds === "function") ? getOwnedLimitedBackgroundIds() : [];
  let newlyGrantedNames = [];

  events.forEach(function (ev) {
    const cur = Number(ev.current_points) || 0;
    const tgt = Math.max(1, Number(ev.target_points) || 1000);
    const skinId = ev.reward_skin_id;

    // 目標達成済み ＆ 報酬スキンが存在 ＆ まだ未所持なら自動配布！
    if (cur >= tgt && skinId && EVENT_REWARD_SKINS[skinId] && !ownedIds.includes(skinId)) {
      ownedIds.push(skinId);
      newlyGrantedNames.push(EVENT_REWARD_SKINS[skinId].name);
    }
  });

  if (newlyGrantedNames.length > 0) {
    localStorage.setItem("quizOwnedLimitedBgs", JSON.stringify(ownedIds));
    if (typeof renderLimitedSkinInventory === "function") renderLimitedSkinInventory();
    alert(
      "🎉 イベント目標達成報酬が届きました！！\n\n" +
      "寄付へのご参加ありがとうございます！以下の限定スキンが「スキン」画面に配布されました：\n" +
      newlyGrantedNames.join("\n")
    );
  }
}

// 4. 開催中のイベント一覧を表示する関数
// 4. 開催中のイベント一覧を表示する関数
async function showCoopEventListView() {
  selectedCoopEventId = null;
  document.getElementById("coop-event-list-view").style.display = "block";
  document.getElementById("coop-event-detail-view").style.display = "none";

  // 一覧を開いたタイミングでも達成報酬を自動チェック＆配布
  await checkAndGrantCoopEventRewards();

  const listContainer = document.getElementById("coop-event-list-container");
  listContainer.innerHTML = '<div style="text-align:center; padding:20px; color:#666;">開催中のイベントを読み込み中...</div>';

  const { data: events, error } = await supabaseClient
    .from("coop_events")
    .select("*")
    .eq("is_active", true)
    .order("updated_at", { ascending: false });

  if (error) {
    listContainer.innerHTML = '<div style="color:#dc3545; padding:12px;">イベントの読み込みに失敗しました。</div>';
    return;
  }

  if (!events || events.length === 0) {
    listContainer.innerHTML = '<div style="text-align:center; padding:20px; color:#666;">現在開催中のイベントはありません。</div>';
    return;
  }

  listContainer.innerHTML = events.map(function (ev) {
    const cur = Number(ev.current_points) || 0;
    const tgt = Math.max(1, Number(ev.target_points) || 1000);
    const pct = Math.min(100, Math.floor((cur / tgt) * 100));
    const isCleared = cur >= tgt;
    const badge = isCleared ? "✅ 達成済み" : (ev.badge_text || "開催中");
    const rewardSkin = ev.reward_skin_id ? EVENT_REWARD_SKINS[ev.reward_skin_id] : null;
    const rewardLine = rewardSkin
      ? '<div style="font-size:11px; color:#e67700; font-weight:bold; margin-bottom:8px;">🎁 達成報酬：' + rewardSkin.name + '</div>'
      : '';

    return (
      '<div style="border:2px solid ' + (isCleared ? "#8ce99a" : "#fcc2d7") + '; border-radius:12px; padding:14px; margin-bottom:10px; background:' + (isCleared ? "#f4fce3" : "#fff9db") + ';">' +
        '<div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:6px;">' +
          '<span style="background:' + (isCleared ? "#2b8a3e" : "#e64980") + '; color:#fff; font-size:11px; font-weight:bold; padding:2px 8px; border-radius:999px;">' + badge + '</span>' +
          '<span style="font-size:12px; font-weight:bold; color:#d6336c;">' + cur + ' / ' + tgt + ' P（' + pct + '%）</span>' +
        '</div>' +
        '<div style="font-weight:bold; font-size:15px; color:#212529; margin-bottom:4px;">' + ev.title + '</div>' +
        '<div style="font-size:12px; color:#555; margin-bottom:6px;">' + (ev.description || "") + '</div>' +
        rewardLine +
        '<div style="width:100%; height:8px; background:#e9ecef; border-radius:999px; overflow:hidden; margin-bottom:10px;">' +
          '<div style="width:' + pct + '%; height:100%; background:' + (isCleared ? "#40c057" : "#f06595") + ';"></div>' +
        '</div>' +
        '<button type="button" onclick="openCoopEventDetail(\'' + ev.event_id + '\')" ' +
          'style="width:100%; padding:9px; border:none; border-radius:8px; background:#e64980; color:#fff; font-weight:bold; font-size:14px; cursor:pointer;">' +
          '🎯 このイベントに参加する' +
        '</button>' +
      '</div>'
    );
  }).join("");
}
// 5. 選択したイベントの詳細画面を開く関数
async function openCoopEventDetail(eventId) {
selectedCoopEventId = eventId;
document.getElementById("coop-event-list-view").style.display = "none";
document.getElementById("coop-event-detail-view").style.display = "block";
await refreshCoopEventProgress();
}
// 6. 選択中イベントの最新進捗＆自分の参加状況を取得して画面に反映
async function refreshCoopEventProgress() {
if (!selectedCoopEventId) return;
const uid = getUserId();
const myPts = (typeof getPoints === "function") ? getPoints() : 0;
const myPtsEl = document.getElementById("coop-event-my-points");
if (myPtsEl) myPtsEl.textContent = myPts;
const { data, error } = await supabaseClient
.from("coop_events")
.select("*")
.eq("event_id", selectedCoopEventId)
.maybeSingle();
if (error || !data) {
document.getElementById("coop-event-title").textContent = "⚠️ イベント情報の取得に失敗しました";
return;
}
// 自分の累計寄付額を取得して参加資格を表示
const { data: myDonorRow } = await supabaseClient
.from("coop_event_donors")
.select("donated_points")
.eq("event_id", selectedCoopEventId)
.eq("user_id", uid)
.maybeSingle();
const myDonated = myDonorRow ? (Number(myDonorRow.donated_points) || 0) : 0;
const myStatusEl = document.getElementById("coop-my-donation-status");
if (myStatusEl) {
myStatusEl.textContent = (myDonated > 0)
? "✅ 参加済み（あなたの累計寄付：" + myDonated + " P ／ 報酬配布対象）"
: "⚠️ 未参加（1回以上寄付すると達成報酬の対象になります）";
myStatusEl.style.color = (myDonated > 0) ? "#2b8a3e" : "#e67700";
}
// 報酬スキンプレビューを表示
const rewardBox = document.getElementById("coop-event-reward-box");
const rewardSkin = data.reward_skin_id ? EVENT_REWARD_SKINS[data.reward_skin_id] : null;
if (rewardBox && rewardSkin) {
rewardBox.style.display = "block";
document.getElementById("coop-reward-preview-swatch").style.background = rewardSkin.cssBackground;
document.getElementById("coop-reward-preview-name").textContent = rewardSkin.name;
} else if (rewardBox) {
rewardBox.style.display = "none";
}
const current = Number(data.current_points) || 0;
const target = Math.max(1, Number(data.target_points) || 1000);
const pct = Math.min(100, Math.floor((current / target) * 100));
document.getElementById("coop-event-badge").textContent = data.badge_text || "開催中";
document.getElementById("coop-event-title").textContent = data.title;
document.getElementById("coop-event-desc").textContent = data.description || "";
document.getElementById("coop-event-progress-text").textContent = current + " / " + target + " P";
document.getElementById("coop-event-progress-bar").style.width = pct + "%";
const badgeEl = document.getElementById("coop-event-status-badge");
if (current >= target) {
badgeEl.textContent = "🎉 目標達成おめでとうございます！！（100%完了）";
badgeEl.style.color = "#2b8a3e";
} else {
badgeEl.textContent = "達成率：" + pct + "%（あと " + (target - current) + " P で目標達成！）";
badgeEl.style.color = "#495057";
}
// 達成済みなら報酬付与チェックを実行
await checkAndGrantCoopEventRewards();
}
// 7. 「ポイントを寄付する」ボタンを押したときの処理（参加者記録＋達成時の即時報酬配布）
async function handleCoopPointDonation() {
if (!selectedCoopEventId) return;
const selectEl = document.getElementById("coop-donate-amount-select");
const donateAmount = selectEl ? (parseInt(selectEl.value, 10) || 10) : 10;
const currentPts = (typeof getPoints === "function") ? getPoints() : 0;
if (currentPts < donateAmount) {
alert("❌ 所持ポイントが足りません！（現在：" + currentPts + " P）");
return;
}
if (!confirm("このイベントに " + donateAmount + " P を寄付しますか？\n（※目標達成時に限定スキンが配布されます）")) {
return;
}
const submitBtn = document.getElementById("coop-donate-submit-btn");
submitBtn.disabled = true;
submitBtn.textContent = "寄付中...";
const uid = getUserId();
const pName = (typeof getPlayerName === "function" ? getPlayerName() : "") || "ゲスト";
// 1) 参加者テーブル（coop_event_donors）に自分の寄付実績を記録（upsert）
const { data: prevDonor } = await supabaseClient
.from("coop_event_donors")
.select("donated_points")
.eq("event_id", selectedCoopEventId)
.eq("user_id", uid)
.maybeSingle();
const nextUserDonated = (prevDonor ? (Number(prevDonor.donated_points) || 0) : 0) + donateAmount;
const { error: donorErr } = await supabaseClient
.from("coop_event_donors")
.upsert(
{
event_id: selectedCoopEventId,
user_id: uid,
player_name: pName,
donated_points: nextUserDonated,
updated_at: new Date().toISOString()
},
{ onConflict: "event_id,user_id" }
);
if (donorErr) {
submitBtn.disabled = false;
submitBtn.textContent = "💝 ポイントを寄付する";
alert("参加記録の保存に失敗しました：" + donorErr.message);
return;
}
// 2) イベント全体の合計進捗を加算
const { data: latestEvent, error: fetchErr } = await supabaseClient
.from("coop_events")
.select("current_points, target_points")
.eq("event_id", selectedCoopEventId)
.maybeSingle();
if (fetchErr || !latestEvent) {
submitBtn.disabled = false;
submitBtn.textContent = "💝 ポイントを寄付する";
alert("通信エラーが発生しました。もう一度お試しください。");
return;
}
const newTotal = (Number(latestEvent.current_points) || 0) + donateAmount;
const { error: updateErr } = await supabaseClient
.from("coop_events")
.update({
current_points: newTotal,
updated_at: new Date().toISOString()
})
.eq("event_id", selectedCoopEventId);
submitBtn.disabled = false;
submitBtn.textContent = "💝 ポイントを寄付する";
if (updateErr) {
alert("寄付の送信に失敗しました：" + updateErr.message);
return;
}
// 3) 自分の所持ポイントを減らし、使用済みポイントへ加算
if (typeof savePointsSecurely === "function" && typeof getUsedPoints === "function") {
savePointsSecurely(currentPts - donateAmount, getUsedPoints() + donateAmount, false);
if (typeof updatePointsDisplay === "function") updatePointsDisplay();
if (typeof syncScoreToCloud === "function") syncScoreToCloud();
}
alert("💝 " + donateAmount + " P を寄付しました！\n参加資格が登録されました！");
await refreshCoopEventProgress();
}
// サイト起動時にも、自分が寄付したイベントが達成されていたら自動で限定スキンを配布！
checkAndGrantCoopEventRewards();