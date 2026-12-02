const firebaseConfig = {
apiKey: "AIzaSyACcXGT3AgQN5Lka3vGJIy_t4zMiHtsXM4",
  authDomain: "ymmtksr5-8b3c2.firebaseapp.com",
  projectId: "ymmtksr5-8b3c2",
  storageBucket: "ymmtksr5-8b3c2.firebasestorage.app",
  messagingSenderId: "307014213561",
  appId: "1:307014213561:web:cf46bfe894c5e57a976068",
  measurementId: "G-QH0S69VKEC"
  }

  // ★ この2行が必ず必要です！（「db」を作る命令）
firebase.initializeApp(firebaseConfig);
const db = firebase.firestore();

// ★ 現在の1問あたりの制限時間（秒）※難易度によって変化する
let currentTimeLimit = 10;
let pendingGenre = "";       // 選択されたジャンルを一時保存
let currentDifficulty = "";  // 選択された難易度名

// ★ デイリークイズで出題する問題数
const DAILY_QUIZ_COUNT = 5;

  // ★ ありえないポイント数の上限ライン（100,000 P 以上はチートとみなす）
const IMPOSSIBLE_POINTS_LIMIT = 100000;
let isCheatDetected = false;

// ★ ジャンル別クイズで出題する最大問題数（※好きな数に変更できます）
const GENRE_QUIZ_COUNT = 10;

// ★ 使用済みポイントの累計に応じたランク・称号リスト
const RANK_TIERS = [
  { requiredUsed: 0,   icon: "🌱", rankName: "ビギナー",   title: "芽生えのチャレンジャー" },
  { requiredUsed: 20,  icon: "🥉", rankName: "ブロンズ",   title: "コツコツ両替マスター" },
  { requiredUsed: 50,  icon: "🥈", rankName: "シルバー",   title: "知恵のコレクター" },
  { requiredUsed: 100,  icon: "🥇", rankName: "ゴールド",   title: "クイズ賢者" },
  { requiredUsed: 300, icon: "👑", rankName: "レジェンド", title: "伝説のクイズ王" },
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
  { id: "galaxy",   name: "ミッドナイトギャラクシー", price: 60, bg: "linear-gradient(135deg, #30cfd0 0%, #330867 100%)" }
];

let selectedQuestions = [];
let currentQuestionIndex = 0;
let score = 0;
let timerInterval = null;
let isDailyMode = false;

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
const feedbackBtn = document.getElementById("feedback-btn");
const aboutBtn = document.getElementById("about-btn");
const resetDataBtn = document.getElementById("reset-data-btn");
const genreButtonsContainer = document.getElementById("genre-buttons");
const backToStartBtn = document.getElementById("back-to-start-btn");

const timerBar = document.getElementById("timer-bar");
const questionProgress = document.getElementById("question-progress"); // ★ 追加
const genreLabel = document.getElementById("genre-label");
const questionText = document.getElementById("question-text");
const choiceBtns = document.querySelectorAll(".choice-btn");
const feedback = document.getElementById("feedback");
const nextBtn = document.getElementById("next-btn");
const scoreText = document.getElementById("score-text");
const pointRewardText = document.getElementById("point-reward-text");
const restartBtn = document.getElementById("restart-btn");
const quitQuizBtn = document.getElementById("quit-quiz-btn"); // ★ 追加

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

// アップデートお知らせモーダルの要素
const updateInfoBtn = document.getElementById("update-info-btn");
const updateModal = document.getElementById("update-modal");
const updateModalTitle = document.getElementById("update-modal-title");
const updateModalVersion = document.getElementById("update-modal-version");
const updateModalBody = document.getElementById("update-modal-body");
const closeUpdateBtn = document.getElementById("close-update-btn");

// 不正ポイント強制リセットモーダルの要素
const cheatResetModal = document.getElementById("cheat-reset-modal");
const detectedCheatPoints = document.getElementById("detected-cheat-points");
const forceResetPointsBtn = document.getElementById("force-reset-points-btn");

// データ復元モーダルの要素
const restoreMenuBtn = document.getElementById("restore-menu-btn");
const restoreModal = document.getElementById("restore-modal");
const backupStatusText = document.getElementById("backup-status-text");
const restoreCodeInput = document.getElementById("restore-code-input");
const restoreError = document.getElementById("restore-error");
const confirmRestoreBtn = document.getElementById("confirm-restore-btn");
const closeRestoreBtn = document.getElementById("close-restore-btn");

// 通報モーダル＆開発者管理モーダルの要素
const reportModal = document.getElementById("report-modal");
const reportTargetName = document.getElementById("report-target-name");
const reportTargetPoints = document.getElementById("report-target-points");
const reportReason = document.getElementById("report-reason");
const reportDetail = document.getElementById("report-detail");
const reportError = document.getElementById("report-error");
const sendReportBtn = document.getElementById("send-report-btn");
const closeReportBtn = document.getElementById("close-report-btn");

const adminMenuBtn = document.getElementById("admin-menu-btn");
const adminModal = document.getElementById("admin-modal");
const adminReportList = document.getElementById("admin-report-list");
const closeAdminBtn = document.getElementById("close-admin-btn");

// フレンドモーダルの要素
const friendsBtn = document.getElementById("friends-btn");
const friendsModal = document.getElementById("friends-modal");
const friendRequestsList = document.getElementById("friend-requests-list");
const friendsListContainer = document.getElementById("friends-list-container");
const closeFriendsBtn = document.getElementById("close-friends-btn");

// ログインボーナスモーダルの要素
const loginBonusModal = document.getElementById("login-bonus-modal");
const loginStreakText = document.getElementById("login-streak-text");
const loginResetNotice = document.getElementById("login-reset-notice");
const loginStampGrid = document.getElementById("login-stamp-grid");
const claimLoginBonusBtn = document.getElementById("claim-login-bonus-btn");

const questModal = document.getElementById("quest-modal");
const questList = document.getElementById("quest-list");
const closeQuestBtn = document.getElementById("close-quest-btn");

// ・・・メニューモーダルの要素
const menuDotsBtn = document.getElementById("menu-dots-btn");
const moreMenuModal = document.getElementById("more-menu-modal");
const closeMoreMenuBtn = document.getElementById("close-more-menu-btn");

const soundToggleBtn = document.getElementById("sound-toggle-btn");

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
// ★ デイリークエスト管理システム（毎日3つ自動更新）
// ==========================================
function generateDailyQuests() {
  const genres = Object.keys(quizDataByGenre);
  // 重複しないようにシャッフルしてジャンルを3つ取り出す
  const shuffledGenres = shuffleArray(genres);
  const g1 = shuffledGenres[0] || genres[0];
  const g2 = shuffledGenres[1] || genres[0];
  const g3 = shuffledGenres[2] || genres[0];

  // ★ クエストのバリエーション一覧（ここを増やすと種類がどんどん増えます！）
  const candidates = [
    // 1. 特定ジャンル × マスター全問正解（8P）
    {
      id: "q_master_perfect",
      type: "genre_diff_perfect",
      targetGenre: g1,
      targetDiff: "マスター",
      title: "「" + g1 + "」の難易度【マスター】で全問正解する",
      reward: 8,
      progress: 0,
      goal: 1,
      completed: false,
      claimed: false
    },
    // 2. 特定ジャンル × 難しい全問正解（6P）
    {
      id: "q_hard_perfect",
      type: "genre_diff_perfect",
      targetGenre: g2,
      targetDiff: "難しい",
      title: "「" + g2 + "」の難易度【難しい】で全問正解する",
      reward: 6,
      progress: 0,
      goal: 1,
      completed: false,
      claimed: false
    },
    // 3. 特定ジャンル × 普通(中級)以上で全問正解（5P）
    {
      id: "q_normal_up_perfect",
      type: "genre_normal_up_perfect",
      targetGenre: g3,
      title: "「" + g3 + "」の難易度【普通(中級)】以上で全問正解する",
      reward: 5,
      progress: 0,
      goal: 1,
      completed: false,
      claimed: false
    },
    // 4. 特定ジャンルで全問正解（難易度自由・4P）
    {
      id: "q_genre_perfect",
      type: "genre_perfect",
      targetGenre: g1,
      title: "「" + g1 + "」のクイズで全問正解する（難易度自由）",
      reward: 4,
      progress: 0,
      goal: 1,
      completed: false,
      claimed: false
    },
    // 5. 特定ジャンルを2回プレイする（4P）
    {
      id: "q_genre_play_2",
      type: "genre_play",
      targetGenre: g2,
      title: "「" + g2 + "」のクイズを2回最後までプレイする",
      reward: 4,
      progress: 0,
      goal: 2,
      completed: false,
      claimed: false
    },
    // 6. どのジャンルでも難易度【マスター】を1回クリア（5P）
    {
      id: "q_any_master_clear",
      type: "diff_exact_clear",
      targetDiff: "マスター",
      title: "どのジャンルでも難易度【マスター】を最後までクリアする",
      reward: 5,
      progress: 0,
      goal: 1,
      completed: false,
      claimed: false
    },
    // 7. 難易度【難しい】以上を2回クリア（5P）
    {
      id: "q_hard_up_clear_2",
      type: "diff_hard_up_clear",
      title: "難易度【難しい】以上のクイズを2回クリアする",
      reward: 5,
      progress: 0,
      goal: 2,
      completed: false,
      claimed: false
    },
    // 8. どのクイズでも全問正解を2回達成（6P）
    {
      id: "q_any_perfect_2",
      type: "any_perfect",
      title: "どのクイズでも全問正解を2回達成する",
      reward: 6,
      progress: 0,
      goal: 2,
      completed: false,
      claimed: false
    },
    // 9. クイズを3回最後までプレイする（4P）
    {
      id: "q_play_count_3",
      type: "play_count",
      title: "クイズを3回最後までプレイする",
      reward: 4,
      progress: 0,
      goal: 3,
      completed: false,
      claimed: false
    },
    // 10. 本日のデイリークイズに挑戦する（3P）
    {
      id: "q_daily_play",
      type: "daily_play",
      title: "本日のデイリークイズに挑戦する",
      reward: 3,
      progress: 0,
      goal: 1,
      completed: false,
      claimed: false
    }
  ];

  // 10種類の中から毎回ランダムに3つを選ぶ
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

// ★ クイズ終了時に10種類のクエスト条件をすべて判定する関数
function checkAndUpdateQuests(resultInfo) {
  const quests = getTodayQuests();
  let newlyCompletedNames = [];

  quests.forEach(q => {
    if (q.completed) return;

    let matched = false;

    if (q.type === "genre_diff_perfect") {
      if (!resultInfo.isDaily && resultInfo.genre === q.targetGenre && resultInfo.difficulty === q.targetDiff && resultInfo.isPerfect) {
        matched = true;
      }
    } else if (q.type === "genre_normal_up_perfect") {
      const okDiffs = ["普通(中級)", "難しい", "マスター"];
      if (!resultInfo.isDaily && resultInfo.genre === q.targetGenre && okDiffs.includes(resultInfo.difficulty) && resultInfo.isPerfect) {
        matched = true;
      }
    } else if (q.type === "genre_perfect") {
      if (!resultInfo.isDaily && resultInfo.genre === q.targetGenre && resultInfo.isPerfect) {
        matched = true;
      }
    } else if (q.type === "genre_play") {
      if (!resultInfo.isDaily && resultInfo.genre === q.targetGenre) {
        matched = true;
      }
    } else if (q.type === "diff_exact_clear") {
      if (!resultInfo.isDaily && resultInfo.difficulty === q.targetDiff) {
        matched = true;
      }
    } else if (q.type === "diff_hard_up_clear") {
      if (!resultInfo.isDaily && (resultInfo.difficulty === "難しい" || resultInfo.difficulty === "マスター")) {
        matched = true;
      }
    } else if (q.type === "any_perfect") {
      if (resultInfo.isPerfect) {
        matched = true;
      }
    } else if (q.type === "play_count") {
      matched = true;
    } else if (q.type === "daily_play") {
      if (resultInfo.isDaily) {
        matched = true;
      }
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
// クエスト一覧画面を描画する関数
function renderQuestModal() {
const quests = getTodayQuests();
questList.innerHTML = "";
quests.forEach(q => {
const card = document.createElement("div");
card.className = "quest-card";
if (q.completed && !q.claimed) {
card.classList.add("completed");
}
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
}
// クエスト報酬を受け取る処理
function claimQuestReward(questId) {
const quests = getTodayQuests();
const target = quests.find(q => q.id === questId);
if (!target || !target.completed || target.claimed) return;
target.claimed = true;
saveTodayQuests(quests);
addPoints(target.reward);
renderQuestModal();
alert("🎉 クエスト報酬 +" + target.reward + " P をゲットしました！");
}
questBtn.addEventListener("click", () => {
renderQuestModal();
questModal.classList.remove("hidden");
});
closeQuestBtn.addEventListener("click", () => {
questModal.classList.add("hidden");
});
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
const target = SHOP_SKINS.find(s => s.id === skinId) || SHOP_SKINS;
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
savePointsSecurely(current - skin.price, prevUsed + skin.price);
const owned = getOwnedSkins();
if (!owned.includes(skin.id)) {
owned.push(skin.id);
saveOwnedSkins(owned);
}
applySkin(skin.id);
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
closeShopBtn.addEventListener("click", () => {
shopModal.classList.add("hidden");
});
skinBtn.addEventListener("click", () => {
renderSkinSelector();
skinModal.classList.remove("hidden");
});
closeSkinBtn.addEventListener("click", () => {
skinModal.classList.add("hidden");
});
// ==========================================
// ユーザーID・クラウド同期・プレイヤー名管理
// ==========================================
function getUserId() {
let uid = localStorage.getItem("quizUserId");
if (!uid) {
uid = "user_" + Date.now() + "_" + Math.floor(Math.random() * 100000);
localStorage.setItem("quizUserId", uid);
}
return uid;
}
function syncScoreToCloud() {
  if (isCheatDetected || checkImpossiblePoints()) return; // ★ この1行を追加
  const name = getPlayerName();
if (!name) return;
const uid = getUserId();
const totalPoints = getPoints() + getUsedPoints();
db.collection("ranking").doc(uid).set({
name: name,
points: totalPoints,
updatedAt: firebase.firestore.FieldValue.serverTimestamp()
}).catch(error => {
console.error("ランキング同期エラー:", error);
});
}
function getPlayerName() {
return localStorage.getItem("quizPlayerName") || "";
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
confirmInitialNameBtn.addEventListener("click", () => {
  const name = initialNameInput.value.trim();
  if (!name) {
    alert("名前を入力してください！");
    return;
  }
  localStorage.setItem("quizPlayerName", name);
  displayPlayerName.textContent = name;
  showOnlyScreen(startScreen);
  pointsHeader.classList.remove("hidden");
  syncScoreToCloud();
  checkDailyLoginBonus(); // ★ 初回登録直後にも1日目ボーナスを出す！
});
changeNameBtn.addEventListener("click", () => {
newNameInput.value = getPlayerName();
nameChangeError.textContent = "";
nameChangeModal.classList.remove("hidden");
});
closeNameModalBtn.addEventListener("click", () => {
nameChangeModal.classList.add("hidden");
});
confirmNameChangeBtn.addEventListener("click", () => {
const newName = newNameInput.value.trim();
if (!newName) {
nameChangeError.textContent = "1文字以上の名前を入力してください。";
return;
}
localStorage.setItem("quizPlayerName", newName);
displayPlayerName.textContent = newName;
nameChangeModal.classList.add("hidden");
syncScoreToCloud();
alert("プレイヤー名を「" + newName + "」に変更しました！");
});
// ==========================================
// ポイント・ランク管理
// ==========================================
// ★ 改ざん検知用の秘密の署名（チェックサム）を作る関数
function generatePointSignature(userId, points, usedPoints) {
  const secretKey = "QuizSecret_2026_Hamamatsu_#9821"; // 秘密の合言葉
  const raw = userId + ":" + points + ":" + usedPoints + ":" + secretKey;
  let hash = 0;
  for (let i = 0; i < raw.length; i++) {
    const char = raw.charCodeAt(i);
    hash = ((hash << 5) - hash) + char;
    hash = hash & hash; // 32bit整数に変換
  }
  return "SIG_" + Math.abs(hash).toString(16);
}

// ★ 復元用の秘密コード（※好きな合言葉に変更できます）
const SECRET_RESTORE_CODE = "RESTORE-7749";

// ★ 正規データを安全なバックアップ領域に保存する関数
function createSafeBackup(points, usedPoints) {
  // 0Pリセット時や異常値（10万P以上）はバックアップを上書きしない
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

// ★ 保存するときに必ず署名もセットで保存し、正規バックアップも更新する関数
function savePointsSecurely(points, usedPoints, skipBackup) {
  const safePoints = Math.max(0, Math.floor(Number(points) || 0));
  const safeUsed = Math.max(0, Math.floor(Number(usedPoints) || 0));
  const sig = generatePointSignature(getUserId(), safePoints, safeUsed);

  localStorage.setItem("quizUserPoints", safePoints);
  localStorage.setItem("quizUsedPoints", safeUsed);
  localStorage.setItem("quizPointSignature", sig);

  // リセット時（skipBackup === true）以外は自動バックアップを更新
  if (!skipBackup) {
    createSafeBackup(safePoints, safeUsed);
  }
}

// ★ 不可能なポイント数を持っていないかチェックする関数
function checkImpossiblePoints() {
  const rawPoints = Number(localStorage.getItem("quizUserPoints")) || 0;
  const rawUsed = Number(localStorage.getItem("quizUsedPoints")) || 0;
  const total = rawPoints + rawUsed;

  if (rawPoints >= IMPOSSIBLE_POINTS_LIMIT || rawUsed >= IMPOSSIBLE_POINTS_LIMIT || total >= IMPOSSIBLE_POINTS_LIMIT) {
    isCheatDetected = true;
    if (detectedCheatPoints) {
      detectedCheatPoints.textContent = total.toLocaleString() + " P";
    }
    if (cheatResetModal) {
      cheatResetModal.classList.remove("hidden");
    }
    return true;
  }
  return false;
}

// ★ 許されるポイントの安全ライン（1,000 P までは一気に増えても誤作動防止のため許可する）
const SAFE_ALLOWANCE_LIMIT = 1000;

// ★ 改ざんされていないか検証する関数（1,000 P 以下は自動修復して許可）
function verifyLocalPoints() {
  // 1. 100,000 P 以上の明らかなチートチェック
  if (checkImpossiblePoints()) {
    return false;
  }

  const rawPoints = localStorage.getItem("quizUserPoints");
  const rawUsed = localStorage.getItem("quizUsedPoints");
  const savedSig = localStorage.getItem("quizPointSignature");

  if (rawPoints === null && rawUsed === null) {
    return true;
  }

  const points = Number(rawPoints) || 0;
  const used = Number(rawUsed) || 0;
  const total = points + used;
  const expectedSig = generatePointSignature(getUserId(), points, used);

  // 署名が一致しない場合
  if (savedSig !== expectedSig) {
    // ★ 合計 1,000 P 以下なら誤作動や旧データ移行とみなして「許す（署名を自動修復）」
    if (total <= SAFE_ALLOWANCE_LIMIT) {
      savePointsSecurely(points, used, false);
      return true;
    }

    // 1,000 P を超えていて、かつ署名が不正な場合のみ警告を出す
    isCheatDetected = true;
    if (detectedCheatPoints) {
      detectedCheatPoints.textContent = total.toLocaleString() + " P（不正な増加を検出）";
    }
    if (cheatResetModal) {
      cheatResetModal.classList.remove("hidden");
    }
    return false;
  }
  return true;
}

// ★ 強制リセットボタンを押したときの処理
if (forceResetPointsBtn) {
  forceResetPointsBtn.addEventListener("click", () => {
    isCheatDetected = false;
    isCheatDetected = false;
savePointsSecurely(0, 0, true); // ★ true を追加（バックアップは消さずに残す！）

    // 不正ポイントで買ったスキンも初期状態に戻す
    localStorage.removeItem("quizOwnedSkins");
    localStorage.removeItem("quizEquippedSkin");
    applySkin("default");

    updatePointsDisplay();
    syncScoreToCloud(); // クラウドのランキングも 0 P に上書き修正する

    if (cheatResetModal) {
      cheatResetModal.classList.add("hidden");
    }
    alert("ポイントとスキンを初期状態（0 P）にリセットしました。ルールを守って楽しく遊んでね！");
  });
}

// 現在の所持ポイントを取得する関数
function getPoints() {
  verifyLocalPoints();
  return Number(localStorage.getItem("quizUserPoints")) || 0;
}

// 使用済みポイントを取得する関数
function getUsedPoints() {
  verifyLocalPoints();
  return Number(localStorage.getItem("quizUsedPoints")) || 0;
}

// ポイントを追加して保存・表示更新する関数
function addPoints(amount) {
  // 1回の加算上限ガード（不正な大量加算を防ぐ）
  if (amount <= 0 || amount > 20) return;

  const updatedPoints = getPoints() + amount;
  const currentUsed = getUsedPoints();
  savePointsSecurely(updatedPoints, currentUsed);
  updatePointsDisplay();
  syncScoreToCloud();
}

// 累計使用済みポイントから現在のランクと次のランク情報を返す関数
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

// ランク・称号の表示を更新する関数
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

// 右上の所持ポイント・使用済みポイント・ランク表示を更新する関数
function updatePointsDisplay() {
  pointsDisplay.textContent = "🏆 " + getPoints() + " P";
  usedPointsDisplay.textContent = getUsedPoints() + " P";
  updateRankDisplay();
}

function getTodayString() {
const now = new Date();
const year = now.getFullYear();
const month = String(now.getMonth() + 1).padStart(2, "0");
const day = String(now.getDate()).padStart(2, "0");
return year + "-" + month + "-" + day;
}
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
// 初期化実行
applySkin(getEquippedSkinId());
initScreenByPlayerName();
updatePointsDisplay();
updateDailyButtonState();
updateQuestButtonBadge();
// ==========================================
// ランキング機能
// ==========================================
rankingBtn.addEventListener("click", () => {
syncScoreToCloud();
rankingModal.classList.remove("hidden");
renderGlobalRanking();
});
closeRankingBtn.addEventListener("click", () => {
rankingModal.classList.add("hidden");
});
function renderGlobalRanking() {
rankingList.innerHTML = "ランキングを読み込み中...";
const myUid = getUserId();
db.collection("ranking")
.orderBy("points", "desc")
.limit(50)
.get()
.then(snapshot => {
rankingList.innerHTML = "";
if (snapshot.empty) {
rankingList.innerHTML = "まだランキングデータがありません";
return;
}
let rankIndex = 0;
snapshot.forEach(doc => {
  const data = doc.data();
  if ((data.points || 0) >= IMPOSSIBLE_POINTS_LIMIT) return; // ★ 100,000P以上は表示から除外
const isMe = (doc.id === myUid);
const li = document.createElement("li");
li.classList.add("ranking-item");
if (isMe) li.classList.add("is-me");
const rankNum = rankIndex + 1;
let rankDisplay = rankNum + "位";
if (rankNum === 1) rankDisplay = "🥇 1位";
if (rankNum === 2) rankDisplay = "🥈 2位";
if (rankNum === 3) rankDisplay = "🥉 3位";
const meLabel = isMe ? "（あなた）" : "";
const rankSpan = document.createElement("span");
rankSpan.className = "ranking-rank";
rankSpan.textContent = rankDisplay;
const nameSpan = document.createElement("span");
nameSpan.className = "ranking-name";
nameSpan.textContent = (data.name || "ゲスト") + meLabel;
const pointsSpan = document.createElement("span");
pointsSpan.className = "ranking-points";
pointsSpan.textContent = (data.points || 0) + " P";
  li.appendChild(rankSpan);
        li.appendChild(nameSpan);
        li.appendChild(pointsSpan);

          // ★ 自分以外のプレイヤーには「🤝 フレンドになる」と「🚨 通報」ボタンを表示する
        if (!isMe) {
          const isAlreadyFriend = cachedFriendIds.includes(doc.id);

          const friendAddBtn = document.createElement("button");
          friendAddBtn.className = "friend-mini-btn";
          if (isAlreadyFriend) {
            friendAddBtn.textContent = "🤝 フレンド済";
            friendAddBtn.disabled = true;
          } else {
            friendAddBtn.textContent = "🤝 フレンドになる";
            friendAddBtn.addEventListener("click", () => {
              sendFriendRequest(doc.id, data.name || "ゲスト", friendAddBtn);
            });
          }
          li.appendChild(friendAddBtn);

          const repBtn = document.createElement("button");
          repBtn.className = "report-mini-btn";
          repBtn.textContent = "🚨 通報";
          repBtn.addEventListener("click", () => {
            openReportModal(doc.id, data.name || "ゲスト", data.points || 0);
          });
          li.appendChild(repBtn);
        }

        rankingList.appendChild(li);
rankingList.appendChild(li);
rankIndex++;
});
})
.catch(error => {
console.error("ランキング取得エラー:", error);
rankingList.innerHTML = "ランキングの読み込みに失敗しました。";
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
closeModalBtn.addEventListener("click", () => {
exchangeModal.classList.add("hidden");
});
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
// ✅ この1行にする
savePointsSecurely(current - amount, prevUsed + amount);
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
// ★ 効果音（ピンポーン♪）システム（Web Audio API）
// ==========================================
let audioCtx = null;

function isSoundEnabled() {
  return localStorage.getItem("quizSoundEnabled") !== "false"; // 初期状態はON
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

// 正解したときの「ピンポーン♪」音を鳴らす関数
function playCorrectSound() {
  if (!isSoundEnabled()) return;

  try {
    if (!audioCtx) {
      const AudioContextClass = window.AudioContext || window.webkitAudioContext;
      audioCtx = new AudioContextClass();
    }
    if (audioCtx.state === "suspended") {
      audioCtx.resume();
    }

    const now = audioCtx.currentTime;

    // 1音目：「ピン」（高いミ：659.25Hz）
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

    // 2音目：「ポーン」（高いド：523.25Hz）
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
  } catch (e) {
    console.warn("効果音の再生をスキップしました:", e);
  }
}

// 起動時にボタンの見た目を反映
updateSoundButtonState();

if (soundToggleBtn) {
  soundToggleBtn.addEventListener("click", () => {
    const nextState = !isSoundEnabled();
    localStorage.setItem("quizSoundEnabled", String(nextState));
    updateSoundButtonState();
    if (nextState) {
      playCorrectSound(); // ONにした瞬間にテストで音を鳴らす
    }
  });
}

// ★ 不正解・時間切れのときの「ブブー」音を鳴らす関数
function playWrongSound() {
  if (!isSoundEnabled()) return;

  try {
    if (!audioCtx) {
      const AudioContextClass = window.AudioContext || window.webkitAudioContext;
      audioCtx = new AudioContextClass();
    }
    if (audioCtx.state === "suspended") {
      audioCtx.resume();
    }

    const now = audioCtx.currentTime;

    // 1回目：「ブ」（低い音：150Hz・ノコギリ波）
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

    // 2回目：「ブー」（少し長めの低い音：130Hz）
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
  } catch (e) {
    console.warn("効果音の再生をスキップしました:", e);
  }
}

// ==========================================
// クイズ進行ロジック
// ==========================================
function shuffleArray(array) {
const copied = [...array];
for (let i = copied.length - 1; i > 0; i--) {
const j = Math.floor(Math.random() * (i + 1));
[copied[i], copied[j]] = [copied[j], copied[i]];
}
return copied;
}

// ★ 1問分の選択肢（3択）をシャッフルし、新しい正解番号（correct）を計算して返す関数
function prepareShuffledQuestion(quizItem) {
  // 元の正解の文字列を取得しておく
  const correctAnswerText = quizItem.choices[quizItem.correct];

  // 選択肢3つをシャッフルする
  const shuffledChoices = shuffleArray(quizItem.choices);

  // シャッフル後の配列の中で、正解の文字列が何番目（0, 1, 2）に移動したか探す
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
// ★ クイズ画面の「途中でやめる」ボタンを押したとき
if (quitQuizBtn) {
  quitQuizBtn.addEventListener("click", () => {
    const isConfirmed = confirm("クイズを途中でやめてホーム画面に戻りますか？\n（※今回のスコアやクエスト進捗は記録されません）");
    if (!isConfirmed) return;

    // 制限時間タイマーを確実に止める
    clearInterval(timerInterval);
    selectedQuestions = [];
    currentQuestionIndex = 0;

    // ホーム画面へ戻る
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
backToGenreBtn.addEventListener("click", () => {
showOnlyScreen(genreScreen);
});
diffBtns.forEach(btn => {
btn.addEventListener("click", () => {
currentTimeLimit = Number(btn.dataset.time);
currentDifficulty = btn.dataset.name;
startQuizByGenre(pendingGenre);
});
});
function startQuizByGenre(genre) {
  isDailyMode = false;
  // ★ 問題をシャッフルして10問選んだあと、各問題の選択肢もシャッフルする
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
 // ★ 全ジャンルからシャッフルして5問選んだあと、各問題の選択肢もシャッフルする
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

  const currentQuiz = selectedQuestions[currentQuestionIndex];
  if (!currentQuiz) return;

  // ★ 「第 1 / 10 問」のように進行状況を更新する
  if (questionProgress) {
    questionProgress.textContent = "第 " + (currentQuestionIndex + 1) + " / " + selectedQuestions.length + " 問";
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

  playWrongSound(); // ★ 時間切れのブザー音を鳴らす！
  choiceBtns.forEach(b => b.disabled = true);
  highlightAllChoices(currentQuiz.correct);

  feedback.textContent = "⏰ 時間切れ！";
  feedback.style.color = "red";
  nextBtn.classList.remove("hidden");
}

// 選択肢ボタンを押したときの処理
choiceBtns.forEach((btn, index) => {
  btn.addEventListener("click", () => {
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
    } else {
      playWrongSound(); // ★ 不正解のブザー音を鳴らす！
      feedback.textContent = "❌ 不正解…";
      feedback.style.color = "red";
      highlightAllChoices(currentQuiz.correct);
    }

    nextBtn.classList.remove("hidden");
  });
});
nextBtn.addEventListener("click", () => {
currentQuestionIndex++;
if (currentQuestionIndex < selectedQuestions.length) {
showQuestion();
} else {
showResult();
}
});
function showResult() {
clearInterval(timerInterval);
showOnlyScreen(resultScreen);
scoreText.textContent = selectedQuestions.length + "問中、" + score + "問正解でした！";
const isPerfect = (score === selectedQuestions.length);
// ★ クエストの達成判定を実行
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
if (isDailyMode) {
showOnlyScreen(startScreen);
updateDailyButtonState();
updateQuestButtonBadge();
} else {
showOnlyScreen(genreScreen);
}
});
// ==========================================
// テスト用リセット・フィードバック・ゲーム説明
// ==========================================
if (resetDataBtn) {
resetDataBtn.addEventListener("click", () => {
localStorage.removeItem("dailyQuizPlayedDate");
localStorage.removeItem("quizUserPoints");
localStorage.removeItem("quizUsedPoints");
localStorage.removeItem("quizPointSignature"); // ★ この1行も追加！
localStorage.removeItem("quizPlayerName");
localStorage.removeItem("quizOwnedSkins");
localStorage.removeItem("quizEquippedSkin");
localStorage.removeItem("quizDailyQuestDate");
localStorage.removeItem("quizDailyQuestList");
localStorage.removeItem("quizLastLoginClaimDate");
localStorage.removeItem("quizLoginStreak");
initialNameInput.value = "";
applySkin("default");
updatePointsDisplay();
updateDailyButtonState();
updateQuestButtonBadge();
initScreenByPlayerName();
alert("すべてのデータ（クエスト含む）をリセットしました！");
});
}
feedbackBtn.addEventListener("click", () => {
feedbackMessage.value = "";
feedbackError.textContent = "";
feedbackModal.classList.remove("hidden");
});
closeFeedbackBtn.addEventListener("click", () => {
feedbackModal.classList.add("hidden");
});
sendFeedbackBtn.addEventListener("click", () => {
const message = feedbackMessage.value.trim();
const category = feedbackCategory.value;
if (!message) {
feedbackError.textContent = "メッセージを入力してください。";
return;
}
sendFeedbackBtn.disabled = true;
sendFeedbackBtn.textContent = "送信中...";
db.collection("feedbacks").add({
playerName: getPlayerName() || "ゲスト",
userId: getUserId(),
category: category,
message: message,
createdAt: firebase.firestore.FieldValue.serverTimestamp()
})
.then(() => {
sendFeedbackBtn.disabled = false;
sendFeedbackBtn.textContent = "送信する";
feedbackModal.classList.add("hidden");
alert("ご意見ありがとうございます！開発者に送信されました。");
})
.catch(error => {
console.error("フィードバック送信エラー:", error);
sendFeedbackBtn.disabled = false;
sendFeedbackBtn.textContent = "送信する";
feedbackError.textContent = "送信に失敗しました。Firebaseのルール設定を確認してください。";
});
});
aboutBtn.addEventListener("click", () => {
aboutModal.classList.remove("hidden");
});
closeAboutBtn.addEventListener("click", () => {
aboutModal.classList.add("hidden");
});

// ==========================================
// ★ ・・・メニューモーダルの開閉
// ==========================================
if (menuDotsBtn) {
  menuDotsBtn.addEventListener("click", () => {
    moreMenuModal.classList.remove("hidden");
  });
}

if (closeMoreMenuBtn) {
  closeMoreMenuBtn.addEventListener("click", () => {
    moreMenuModal.classList.add("hidden");
  });
}

// メニュー内のボタンを押したとき、先に「・・・メニュー」を閉じる
if (aboutBtn) {
  aboutBtn.addEventListener("click", () => {
    moreMenuModal.classList.add("hidden");
  });
}

if (feedbackBtn) {
  feedbackBtn.addEventListener("click", () => {
    moreMenuModal.classList.add("hidden");
  });
}

// ★ ジャンル選択画面の「戻る」ボタンを押したとき → ホーム画面へ
if (backToStartBtn) {
  backToStartBtn.addEventListener("click", () => {
    showOnlyScreen(startScreen);
    updateDailyButtonState();
    updateQuestButtonBadge();
  });
}

// ==========================================
// ★ アップデートお知らせシステム
// 今後アップデートするときは、ここのバージョン番号と内容を書き換えるだけ！
// ==========================================
const CURRENT_APP_VERSION = "1.5";

const UPDATE_LOGS = [
  {
    version: "v1.5",
    date: "2026年12月1日",
    title: "セキュリティ強化アップデート！",
    details: [
      "📊 クイズ中に「第○ / ○問」の表示と「途中でやめる」ボタンを追加しました。",
      "🛡️ ポイントの不正改造（チート）を防ぐセキュリティ対策を強化するためにポイントを100000以上すでに持っている人のポイントのすべてのデータを削除して、ランキングにも表示させないようにするシステムを作りました。",
      "☁️ 誤作動でデータがリセットされてしまっても、・・・のボタンからデータ復元を押して、開発者から教えてもらったコードを打ち込むと、データが復元されるようにしました。",
      "📜 その他、ドラえもんのクイズの誤字、脱字を修正しました。また、ドラえもんのクイズの個数も増やしました。",
      "🔨 通報機能を追加しましたが、現在開発途中でFirebaseを読み込むことができません。"
    ]
  },
  {
    version: "v1.4",
    date: "2026年11月30日",
    title: "難易度選択＆ショップ・スキン着せ替え追加！",
    details: [
      "🌱 簡単(15秒)・普通(10秒)・難しい(5秒)・マスター(3秒)の難易度選択を追加しました。",
      "🛒 貯めたポイントで背景を買える「ショップ」と「スキン着せ替え」を追加しました。"
    ]
  }
];

// アップデート内容のHTMLを組み立ててモーダルに表示する関数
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

// ページを開いたときに未確認の新しいアップデートがあるかチェック
function checkAppUpdateNotification() {
  const seenVersion = localStorage.getItem("quizLastSeenVersion");
  // 名前登録が済んでいて、まだこのバージョンを見ていない場合だけ自動表示
  if (getPlayerName() && seenVersion !== CURRENT_APP_VERSION) {
    openUpdateModal(true);
  }
}

// 起動時にチェックを実行
checkAppUpdateNotification();

// 「確認してはじめる！」を押したとき
if (closeUpdateBtn) {
  closeUpdateBtn.addEventListener("click", () => {
    updateModal.classList.add("hidden");
  });
}

// 「・・・」メニューからいつでも見返せるようにする
if (updateInfoBtn) {
  updateInfoBtn.addEventListener("click", () => {
    if (moreMenuModal) moreMenuModal.classList.add("hidden");
    openUpdateModal(true);
  });
}

// ==========================================
// ★ データ復元（誤作動救済）システム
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
  closeRestoreBtn.addEventListener("click", () => {
    restoreModal.classList.add("hidden");
  });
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

    // バックアップ自体も改ざんされていないかチェック
    if (backup.sig !== expectedSig || backup.points >= IMPOSSIBLE_POINTS_LIMIT || backup.usedPoints >= IMPOSSIBLE_POINTS_LIMIT) {
      restoreError.textContent = "バックアップデータが破損しているため復元できません。";
      return;
    }

    // データを復元する
    isCheatDetected = false;
    savePointsSecurely(backup.points, backup.usedPoints, true);

    if (backup.ownedSkins) {
      saveOwnedSkins(backup.ownedSkins);
    }
    if (backup.equippedSkin) {
      applySkin(backup.equippedSkin);
    }

    updatePointsDisplay();
    syncScoreToCloud();
    restoreModal.classList.add("hidden");
    alert("🎉 データを復元しました！（所持：" + backup.points + " P / 使用済：" + backup.usedPoints + " P）");
  });
}

// ==========================================
// ★ ランキング通報（レポート）＆開発者リモートリセットシステム
// ==========================================
const ADMIN_SECRET_PASS = "ADMIN-2026"; // ★ 開発者専用パスワード（好きな文字に変更可能）
let currentReportTarget = null;

// 通報モーダルを開く関数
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
  closeReportBtn.addEventListener("click", () => {
    reportModal.classList.add("hidden");
  });
}

// 通報をFirebase（reportsコレクション）へ送信する
if (sendReportBtn) {
  sendReportBtn.addEventListener("click", () => {
    if (!currentReportTarget) return;

    sendReportBtn.disabled = true;
    sendReportBtn.textContent = "送信中...";

    db.collection("reports").add({
      targetUid: currentReportTarget.uid,
      targetName: currentReportTarget.name,
      targetPoints: currentReportTarget.points,
      reason: reportReason.value,
      detail: reportDetail.value.trim(),
      reporterName: getPlayerName() || "ゲスト",
      reporterUid: getUserId(),
      status: "pending",
      createdAt: firebase.firestore.FieldValue.serverTimestamp()
    })
    .then(() => {
      sendReportBtn.disabled = false;
      sendReportBtn.textContent = "通報を送信する";
      reportModal.classList.add("hidden");
      alert("通報を開発者に送信しました。ご協力ありがとうございます！");
    })
    .catch(error => {
      console.error("通報送信エラー:", error);
      sendReportBtn.disabled = false;
      sendReportBtn.textContent = "通報を送信する";
      reportError.textContent = "送信に失敗しました。Firebaseルールを確認してください。";
    });
  });
}

// 開発者管理メニューを開いたとき（パスワード確認）
if (adminMenuBtn) {
  adminMenuBtn.addEventListener("click", () => {
    if (moreMenuModal) moreMenuModal.classList.add("hidden");
    const pass = prompt("開発者パスワードを入力してください：");
    if (pass !== ADMIN_SECRET_PASS) {
      if (pass !== null) alert("パスワードが違います。");
      return;
    }
    adminModal.classList.remove("hidden");
    loadReportsForAdmin();
  });
}

if (closeAdminBtn) {
  closeAdminBtn.addEventListener("click", () => {
    adminModal.classList.add("hidden");
  });
}

// 開発者管理画面に通報リストを読み込む
function loadReportsForAdmin() {
  adminReportList.innerHTML = "<p style='text-align:center;'>読み込み中...</p>";

  db.collection("reports")
    .where("status", "==", "pending")
    .get()
    .then(snapshot => {
      adminReportList.innerHTML = "";
      if (snapshot.empty) {
        adminReportList.innerHTML = "<p style='text-align:center; color:#666;'>現在未対応の通報はありません。</p>";
        return;
      }

      snapshot.forEach(doc => {
        const rep = doc.data();
        const card = document.createElement("div");
        card.className = "admin-report-card";

        card.innerHTML =
          "<div><strong>対象：</strong>" + rep.targetName + "（" + rep.targetPoints + " P）</div>" +
          "<div><strong>理由：</strong>" + rep.reason + "</div>" +
          (rep.detail ? "<div><strong>詳細：</strong>" + rep.detail + "</div>" : "") +
          "<div style='font-size:11px; color:#666;'>通報者：" + rep.reporterName + "</div>";

        const btnRow = document.createElement("div");
        btnRow.className = "admin-btn-row";

        // 「ポイントリセットさせる」ボタン
        const resetExecBtn = document.createElement("button");
        resetExecBtn.className = "admin-reset-exec-btn";
        resetExecBtn.textContent = "⚠️ ポイントリセットさせる";
        resetExecBtn.addEventListener("click", () => {
          const ok = confirm(
            "【確認】\nプレイヤー「" + rep.targetName + "」（" + rep.targetPoints + " P）\nこの人にポイントリセットをさせますか？"
          );
          if (!ok) return;

          executeRemotePointReset(doc.id, rep.targetUid, rep.targetName);
        });

        // 「問題なし（却下）」ボタン
        const dismissBtn = document.createElement("button");
        dismissBtn.className = "admin-dismiss-btn";
        dismissBtn.textContent = "却下";
        dismissBtn.addEventListener("click", () => {
          db.collection("reports").doc(doc.id).update({ status: "dismissed" }).then(() => {
            loadReportsForAdmin();
          });
        });

        btnRow.appendChild(resetExecBtn);
        btnRow.appendChild(dismissBtn);
        card.appendChild(btnRow);
        adminReportList.appendChild(card);
      });
    })
    .catch(error => {
      console.error("通報一覧取得エラー:", error);
      adminReportList.innerHTML = "<p style='color:red;'>読み込みに失敗しました。</p>";
    });
}

// 対象プレイヤーのポイントをリモートでリセット実行する関数
function executeRemotePointReset(reportDocId, targetUid, targetName) {
  // 1. ランキング上のポイントを即座に 0 P に書き換え、リセット命令フラグを立てる
  db.collection("ranking").doc(targetUid).set({
    name: targetName,
    points: 0,
    forceResetOrdered: true,
    updatedAt: firebase.firestore.FieldValue.serverTimestamp()
  }, { merge: true })
  .then(() => {
    // 2. 通報のステータスを完了にする
    return db.collection("reports").doc(reportDocId).update({ status: "resolved" });
  })
  .then(() => {
    alert("「" + targetName + "」のポイントを 0 P にリセットしました！（相手がサイトを開いた際にも強制リセットが実行されます）");
    loadReportsForAdmin();
  })
  .catch(error => {
    console.error("リモートリセットエラー:", error);
    alert("リセットの実行に失敗しました。Firebaseルールを確認してください。");
  });
}

// ★ 起動時に「開発者から自分宛てにリセット命令が出ているか」をチェックする
function checkRemoteResetOrder() {
  const uid = getUserId();
  if (!uid) return;

  db.collection("ranking").doc(uid).get().then(doc => {
    if (doc.exists && doc.data().forceResetOrdered === true) {
      // リセット命令が来ていたら、ローカルのポイントとスキンを強制初期化してフラグを消す
      savePointsSecurely(0, 0, true);
      localStorage.removeItem("quizOwnedSkins");
      localStorage.removeItem("quizEquippedSkin");
      applySkin("default");
      updatePointsDisplay();

      db.collection("ranking").doc(uid).update({
        points: 0,
        forceResetOrdered: false
      });

      alert("⚠️ チート行為の通報が確認されたため、開発者によってポイントが 0 P にリセットされました。");
    }
  }).catch(() => {});
}

// ページ起動時にリモートリセット命令を確認
checkRemoteResetOrder();

// ==========================================
// ★ フレンド申請＆フレンドリスト管理システム
// ==========================================
let cachedFriendIds = [];

// 自分のフレンド一覧をクラウドから読み込む関数
function loadMyFriends(renderUI) {
  const myUid = getUserId();
  if (!myUid) return;

  db.collection("users").doc(myUid).collection("friends")
    .get()
    .then(snapshot => {
      cachedFriendIds = [];
      const friendsData = [];
      snapshot.forEach(doc => {
        cachedFriendIds.push(doc.id);
        friendsData.push({ uid: doc.id, ...doc.data() });
      });

      if (renderUI) {
        renderFriendsUI(friendsData);
      }
    })
    .catch(err => console.error("フレンド読み込みエラー:", err));
}

// フレンドリストのUIを描画し、最新のポイントをrankingから取得して表示
function renderFriendsUI(friendsData) {
  friendsListContainer.innerHTML = "";

  if (friendsData.length === 0) {
    friendsListContainer.innerHTML = "<p style='color:#666; font-size:13px; text-align:center;'>まだフレンドがいません。ランキングから申請してみよう！</p>";
    return;
  }

  friendsData.forEach(f => {
    const card = document.createElement("div");
    card.className = "friend-card";

    const leftDiv = document.createElement("div");
    leftDiv.innerHTML = "<strong>" + (f.name || "ゲスト") + "</strong>";

    const rightDiv = document.createElement("div");
    rightDiv.style.fontWeight = "bold";
    rightDiv.style.color = "#d97706";
    rightDiv.textContent = "読込中...";

    // フレンドの最新ポイントと最新名を ranking コレクションから取得
    db.collection("ranking").doc(f.uid).get().then(doc => {
      if (doc.exists) {
        const latest = doc.data();
        leftDiv.innerHTML = "<strong>" + (latest.name || f.name) + "</strong>";
        rightDiv.textContent = (latest.points || 0) + " P";
      } else {
        rightDiv.textContent = "0 P";
      }
    });

    card.appendChild(leftDiv);
    card.appendChild(rightDiv);
    friendsListContainer.appendChild(card);
  });
}

// 自分宛てに届いている未処理のフレンド申請を取得・バッジ更新
function loadIncomingFriendRequests(renderUI) {
  const myUid = getUserId();
  if (!myUid) return;

  db.collection("friendRequests")
    .where("toUid", "==", myUid)
    .where("status", "==", "pending")
    .get()
    .then(snapshot => {
      const count = snapshot.size;
      if (friendsBtn) {
        if (count > 0) {
          friendsBtn.textContent = "👥 フレンドリスト（📩 申請 " + count + "件！）";
        } else {
          friendsBtn.textContent = "👥 フレンドリスト";
        }
      }

      if (renderUI) {
        friendRequestsList.innerHTML = "";
        if (snapshot.empty) {
          friendRequestsList.innerHTML = "<p style='color:#666; font-size:12px; text-align:center;'>届いている申請はありません</p>";
          return;
        }

        snapshot.forEach(doc => {
          const req = doc.data();
          const card = document.createElement("div");
          card.className = "friend-card";

          const nameSpan = document.createElement("span");
          nameSpan.innerHTML = "<strong>" + (req.fromName || "ゲスト") + "</strong> から申請";

          const btnBox = document.createElement("div");

          // 「許可」ボタン
          const acceptBtn = document.createElement("button");
          acceptBtn.className = "friend-accept-btn";
          acceptBtn.textContent = "許可";
          acceptBtn.addEventListener("click", () => {
            acceptFriendRequest(doc.id, req.fromUid, req.fromName);
          });

          // 「拒否」ボタン
          const rejectBtn = document.createElement("button");
          rejectBtn.className = "friend-reject-btn";
          rejectBtn.textContent = "拒否";
          rejectBtn.addEventListener("click", () => {
            db.collection("friendRequests").doc(doc.id).update({ status: "rejected" }).then(() => {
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
    })
    .catch(err => console.error("フレンド申請取得エラー:", err));
}

// 相手へフレンド申請を送る関数
function sendFriendRequest(targetUid, targetName, btnElement) {
  const myUid = getUserId();
  const myName = getPlayerName() || "ゲスト";

  if (myUid === targetUid) return;

  btnElement.disabled = true;
  btnElement.textContent = "送信中...";

  // 同じ組み合わせのIDにして二重申請を防ぐ
  const reqId = myUid + "_to_" + targetUid;

  db.collection("friendRequests").doc(reqId).set({
    fromUid: myUid,
    fromName: myName,
    toUid: targetUid,
    toName: targetName,
    status: "pending",
    createdAt: firebase.firestore.FieldValue.serverTimestamp()
  })
  .then(() => {
    btnElement.textContent = "申請済み";
    alert("「" + targetName + "」にフレンド申請を送りました！相手が許可するとフレンドリストに追加されます。");
  })
  .catch(err => {
    console.error("フレンド申請送信エラー:", err);
    btnElement.disabled = false;
    btnElement.textContent = "🤝 フレンドになる";
    alert("申請の送信に失敗しました。Firebaseルールを確認してください。");
  });
}

// フレンド申請を「許可」して双方のフレンドリストに追加する関数
function acceptFriendRequest(reqDocId, fromUid, fromName) {
  const myUid = getUserId();
  const myName = getPlayerName() || "ゲスト";

  // 1. 自分のフレンドリストに相手を追加
  const addMine = db.collection("users").doc(myUid).collection("friends").doc(fromUid).set({
    name: fromName,
    addedAt: firebase.firestore.FieldValue.serverTimestamp()
  });

  // 2. 相手のフレンドリストにも自分を追加
  const addTheirs = db.collection("users").doc(fromUid).collection("friends").doc(myUid).set({
    name: myName,
    addedAt: firebase.firestore.FieldValue.serverTimestamp()
  });

  // 3. 申請のステータスを「accepted（承認済み）」に更新
  const updateReq = db.collection("friendRequests").doc(reqDocId).update({
    status: "accepted"
  });

  Promise.all([addMine, addTheirs, updateReq])
    .then(() => {
      alert("🎉 「" + fromName + "」とフレンドになりました！");
      loadIncomingFriendRequests(true);
      loadMyFriends(true);
    })
    .catch(err => {
      console.error("フレンド承認エラー:", err);
      alert("承認処理に失敗しました。Firebaseルールを確認してください。");
    });
}

// フレンドボタン＆閉じるボタンのイベント
if (friendsBtn) {
  friendsBtn.addEventListener("click", () => {
    friendsModal.classList.remove("hidden");
    loadIncomingFriendRequests(true);
    loadMyFriends(true);
  });
}

if (closeFriendsBtn) {
  closeFriendsBtn.addEventListener("click", () => {
    friendsModal.classList.add("hidden");
  });
}

// ページ起動時にフレンド情報と届いている申請をチェック
loadMyFriends(false);
loadIncomingFriendRequests(false);

// ==========================================
// ★ 連続ログインボーナスシステム（毎日連続で報酬UP）
// ==========================================
const LOGIN_BONUS_REWARDS = [1, 3, 5, 7, 10, 15, 20]; // 1日目〜7日目以降のもらえるポイント
let pendingLoginBonus = null;

// 「昨日」の日付文字列（YYYY-MM-DD）を取得する関数
function getYesterdayString() {
  const d = new Date();
  d.setDate(d.getDate() - 1);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return year + "-" + month + "-" + day;
}

// ログイン状態をチェックして、今日まだ受け取っていなければモーダルを表示
function checkDailyLoginBonus() {
  // 名前登録がまだ終わっていない場合は出さない
  if (!getPlayerName()) return;
  // チート検出ロック中も出さない
  if (isCheatDetected) return;

  const today = getTodayString();
  const yesterday = getYesterdayString();
  const lastClaimDate = localStorage.getItem("quizLastLoginClaimDate");

  // すでに今日の分を受け取り済みなら何もしない
  if (lastClaimDate === today) return;

  const prevStreak = Number(localStorage.getItem("quizLoginStreak")) || 0;
  let newStreak = 1;
  let wasReset = false;

  if (lastClaimDate === yesterday) {
    // 昨日もログインしていたので連続記録 +1！
    newStreak = prevStreak + 1;
  } else {
    // 初めてのログイン、または1日以上空いたので1日目に戻る
    newStreak = 1;
    if (prevStreak > 0) {
      wasReset = true;
    }
  }

  // 7日目以降は最大報酬（配列の最後：10P）を維持
  const rewardIndex = Math.min(newStreak - 1, LOGIN_BONUS_REWARDS.length - 1);
  const rewardPoints = LOGIN_BONUS_REWARDS[rewardIndex];

  pendingLoginBonus = {
    today: today,
    streak: newStreak,
    reward: rewardPoints
  };

  // 画面にテキストとスタンプを表示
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

// 1日目〜7日目のスタンプカードを描画する関数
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
    dayLabel.textContent = dayNum === 7 ? "7日目〜" : dayNum + "日目";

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

// 「🎁 ボーナスを受け取る！」ボタンを押したときの処理
if (claimLoginBonusBtn) {
  claimLoginBonusBtn.addEventListener("click", () => {
    if (!pendingLoginBonus) return;

    localStorage.setItem("quizLastLoginClaimDate", pendingLoginBonus.today);
    localStorage.setItem("quizLoginStreak", pendingLoginBonus.streak);

    addPoints(pendingLoginBonus.reward);
    if (typeof playCorrectSound === "function") {
      playCorrectSound();
    }

    const gotPoints = pendingLoginBonus.reward;
    const streakCount = pendingLoginBonus.streak;
    pendingLoginBonus = null;

    loginBonusModal.classList.add("hidden");
    alert("🎉 連続ログイン " + streakCount + " 日目ボーナス！ +" + gotPoints + " P を獲得しました！");
  });
}

// ページ起動時にログインボーナスをチェック
checkDailyLoginBonus();