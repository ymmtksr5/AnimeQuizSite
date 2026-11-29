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

// ★ 1問あたりの制限時間（秒）
const TIME_LIMIT = 10;

// ★ デイリークイズで出題する問題数
const DAILY_QUIZ_COUNT = 5;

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
const quizScreen = document.getElementById("quiz-screen");
const resultScreen = document.getElementById("result-screen");

const startBtn = document.getElementById("start-btn");
const dailyBtn = document.getElementById("daily-btn");
const shopBtn = document.getElementById("shop-btn");
const skinBtn = document.getElementById("skin-btn");
const rankingBtn = document.getElementById("ranking-btn");
const resetDataBtn = document.getElementById("reset-data-btn");
const genreButtonsContainer = document.getElementById("genre-buttons");
const backToStartBtn = document.getElementById("back-to-start-btn");
const timerBar = document.getElementById("timer-bar");
const genreLabel = document.getElementById("genre-label");
const questionText = document.getElementById("question-text");
const choiceBtns = document.querySelectorAll(".choice-btn");
const feedback = document.getElementById("feedback");
const nextBtn = document.getElementById("next-btn");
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

// ショップ＆スキンモーダルの要素
const shopModal = document.getElementById("shop-modal");
const shopCurrentPoints = document.getElementById("shop-current-points");
const shopList = document.getElementById("shop-list");
const closeShopBtn = document.getElementById("close-shop-btn");

const skinModal = document.getElementById("skin-modal");
const skinList = document.getElementById("skin-list");
const closeSkinBtn = document.getElementById("close-skin-btn");

// ==========================================
// ★ スキン管理機能（購入・所持・背景適用）
// ==========================================
function getOwnedSkins() {
  const saved = localStorage.getItem("quizOwnedSkins");
  if (!saved) {
    return ["default"];
  }
  return JSON.parse(saved);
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

// ショップ画面を描画する関数
function renderShop() {
  const current = getPoints();
  const owned = getOwnedSkins();
  shopCurrentPoints.textContent = current + " P";
  shopList.innerHTML = "";

  SHOP_SKINS.forEach(skin => {
    if (skin.price === 0) return; // 無料デフォルトはショップに表示しない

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

// スキンを購入する処理（所持Pを減らし、使用済みPを増やす）
function buySkin(skin) {
  const current = getPoints();
  if (current < skin.price) {
    alert("ポイントが足りません！");
    return;
  }

  const prevUsed = getUsedPoints();
  const prevRankIndex = getRankStatus(prevUsed).index;

  const newCurrent = current - skin.price;
  const newUsed = prevUsed + skin.price;

  localStorage.setItem("quizUserPoints", newCurrent);
  localStorage.setItem("quizUsedPoints", newUsed);

  const owned = getOwnedSkins();
  if (!owned.includes(skin.id)) {
    owned.push(skin.id);
    saveOwnedSkins(owned);
  }

  // 買ったスキンをすぐに適用する
  applySkin(skin.id);
  updatePointsDisplay();
  syncScoreToCloud();
  renderShop();

  const newRankStatus = getRankStatus(newUsed);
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

// スキン着せ替え画面を描画する関数
function renderSkinSelector() {
  const owned = getOwnedSkins();
  const equippedId = getEquippedSkinId();
  skinList.innerHTML = "";

  SHOP_SKINS.forEach(skin => {
    if (!owned.includes(skin.id)) return; // 持っているスキンだけ表示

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
// ショップ＆スキンボタンの開閉イベント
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
// クラウド（Firestore）に合計ポイント（所持＋使用）と名前を送信する関数
function syncScoreToCloud() {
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
nameSetupScreen.classList.remove("hidden");
startScreen.classList.add("hidden");
pointsHeader.classList.add("hidden");
} else {
displayPlayerName.textContent = savedName;
nameSetupScreen.classList.add("hidden");
startScreen.classList.remove("hidden");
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
nameSetupScreen.classList.add("hidden");
startScreen.classList.remove("hidden");
pointsHeader.classList.remove("hidden");
syncScoreToCloud();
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
function getPoints() {
return Number(localStorage.getItem("quizUserPoints")) || 0;
}
function getUsedPoints() {
return Number(localStorage.getItem("quizUsedPoints")) || 0;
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
function addPoints(amount) {
const updated = getPoints() + amount;
localStorage.setItem("quizUserPoints", updated);
updatePointsDisplay();
syncScoreToCloud();
}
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
// ページを開いたときに表示とスキンを初期化
applySkin(getEquippedSkinId());
initScreenByPlayerName();
updatePointsDisplay();
updateDailyButtonState();
// ランキングボタンを押したとき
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
const isMe = (doc.id === myUid);
const li = document.createElement("li");
li.classList.add("ranking-item");
if (isMe) {
li.classList.add("is-me");
}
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
rankingList.appendChild(li);
rankIndex++;
});
})
.catch(error => {
console.error("ランキング取得エラー:", error);
rankingList.innerHTML = "ランキングの読み込みに失敗しました。";
});
}
// ポイント両替モーダル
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
const newCurrent = current - amount;
const newUsed = prevUsed + amount;
localStorage.setItem("quizUserPoints", newCurrent);
localStorage.setItem("quizUsedPoints", newUsed);
updatePointsDisplay();
syncScoreToCloud();
exchangeModal.classList.add("hidden");
const newRankStatus = getRankStatus(newUsed);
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
startBtn.addEventListener("click", () => {
startScreen.classList.add("hidden");
genreScreen.classList.remove("hidden");
renderGenreButtons();
});
dailyBtn.addEventListener("click", () => {
if (localStorage.getItem("dailyQuizPlayedDate") === getTodayString()) {
updateDailyButtonState();
return;
}
isDailyMode = true;
let allQuestions = [];
for (const genre in quizDataByGenre) {
const questionsWithGenre = quizDataByGenre[genre].map(q => ({
...q,
originalGenre: genre
}));
allQuestions = allQuestions.concat(questionsWithGenre);
}
selectedQuestions = shuffleArray(allQuestions).slice(0, DAILY_QUIZ_COUNT);
currentQuestionIndex = 0;
score = 0;
startScreen.classList.add("hidden");
quizScreen.classList.remove("hidden");
showQuestion();
});
backToStartBtn.addEventListener("click", () => {
genreScreen.classList.add("hidden");
startScreen.classList.remove("hidden");
updateDailyButtonState();
});
function renderGenreButtons() {
genreButtonsContainer.innerHTML = "";
const genres = Object.keys(quizDataByGenre);
genres.forEach(genre => {
const btn = document.createElement("button");
const count = quizDataByGenre[genre].length;
btn.textContent = genre + " (" + count + "問)";
btn.classList.add("btn");
btn.addEventListener("click", () => startQuizByGenre(genre));
genreButtonsContainer.appendChild(btn);
});
}
function startQuizByGenre(genre) {
isDailyMode = false;
selectedQuestions = shuffleArray(quizDataByGenre[genre]).slice(0, GENRE_QUIZ_COUNT);
currentQuestionIndex = 0;
score = 0;
genreScreen.classList.add("hidden");
quizScreen.classList.remove("hidden");
genreLabel.textContent = "ジャンル：" + genre;
showQuestion();
}
function showQuestion() {
feedback.textContent = "";
nextBtn.classList.add("hidden");
const currentQuiz = selectedQuestions[currentQuestionIndex];
if (isDailyMode) {
genreLabel.textContent = "📅 デイリークイズ（" + currentQuiz.originalGenre + "） - " + (currentQuestionIndex + 1) + " / " + selectedQuestions.length + "問目";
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
let timeLeft = TIME_LIMIT;
timerBar.style.width = "100%";
timerBar.style.backgroundColor = "#28a745";
const intervalMs = 50;
timerInterval = setInterval(() => {
timeLeft -= intervalMs / 1000;
const percentage = Math.max(0, (timeLeft / TIME_LIMIT) * 100);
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
function handleTimeUp() {
const currentQuiz = selectedQuestions[currentQuestionIndex];
choiceBtns.forEach(b => b.disabled = true);
highlightAllChoices(currentQuiz.correct);
feedback.textContent = "⏰ 時間切れ！";
feedback.style.color = "red";
nextBtn.classList.remove("hidden");
}
choiceBtns.forEach((btn, index) => {
btn.addEventListener("click", () => {
clearInterval(timerInterval);
const currentQuiz = selectedQuestions[currentQuestionIndex];
choiceBtns.forEach(b => b.disabled = true);
if (index === currentQuiz.correct) {
feedback.textContent = "⭕ 正解！";
feedback.style.color = "green";
btn.style.backgroundColor = "#28a745";
btn.style.color = "white";
score++;
} else {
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
quizScreen.classList.add("hidden");
resultScreen.classList.remove("hidden");
scoreText.textContent = selectedQuestions.length + "問中、" + score + "問正解でした！";
if (isDailyMode) {
let earnedPoints = 0;
if (score === selectedQuestions.length) {
earnedPoints = 10;
pointRewardText.textContent = "🎉 全問正解ボーナス！ +10 P 獲得！";
} else {
earnedPoints = 3;
pointRewardText.textContent = "✨ 参加賞！ +3 P 獲得！";
}
addPoints(earnedPoints);
localStorage.setItem("dailyQuizPlayedDate", getTodayString());
updateDailyButtonState();
restartBtn.textContent = "スタート画面に戻る";
} else {
pointRewardText.textContent = "";
restartBtn.textContent = "ジャンル選びに戻る";
}
}
restartBtn.addEventListener("click", () => {
resultScreen.classList.add("hidden");
if (isDailyMode) {
startScreen.classList.remove("hidden");
updateDailyButtonState();
} else {
genreScreen.classList.remove("hidden");
}
});
if (resetDataBtn) {
resetDataBtn.addEventListener("click", () => {
localStorage.removeItem("dailyQuizPlayedDate");
localStorage.removeItem("quizUserPoints");
localStorage.removeItem("quizUsedPoints");
localStorage.removeItem("quizPlayerName");
localStorage.removeItem("quizOwnedSkins");
localStorage.removeItem("quizEquippedSkin");
initialNameInput.value = "";
applySkin("default");
updatePointsDisplay();
updateDailyButtonState();
initScreenByPlayerName();
alert("すべてのデータをリセットしました！");
});
}