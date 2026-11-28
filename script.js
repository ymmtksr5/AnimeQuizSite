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

// プレイヤー固有のIDを取得・生成する関数
function getUserId() {
  let uid = localStorage.getItem("quizUserId");
  if (!uid) {
    uid = "user_" + Date.now() + "_" + Math.floor(Math.random() * 100000);
    localStorage.setItem("quizUserId", uid);
  }
  return uid;
}

// クラウド（Firestore）に自分の最新スコアと名前を送信する関数
function syncScoreToCloud() {
  const name = getPlayerName();
  if (!name) return;

  const uid = getUserId();
  const points = getPoints();

  db.collection("ranking").doc(uid).set({
    name: name,
    points: points,
    updatedAt: firebase.firestore.FieldValue.serverTimestamp()
  }).catch(error => {
    console.error("ランキング同期エラー:", error);
  });
}

// プレイヤー名の取得
function getPlayerName() {
  return localStorage.getItem("quizPlayerName") || "";
}

// 初期画面の振り分け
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

// 最初の画面で「この名前ではじめる」を押したとき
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

// ホーム画面の「✏️ 名前を変更」を押したとき
changeNameBtn.addEventListener("click", () => {
  newNameInput.value = getPlayerName();
  nameChangeError.textContent = "";
  nameChangeModal.classList.remove("hidden");
});

closeNameModalBtn.addEventListener("click", () => {
  nameChangeModal.classList.add("hidden");
});

// 名前変更モーダルで「変更する」を押したとき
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

// 現在の所持ポイントを取得する関数
function getPoints() {
  return Number(localStorage.getItem("quizUserPoints")) || 0;
}

// 使用済みポイントを取得する関数
function getUsedPoints() {
  return Number(localStorage.getItem("quizUsedPoints")) || 0;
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

// ポイントを追加して保存・表示更新する関数
function addPoints(amount) {
  const updated = getPoints() + amount;
  localStorage.setItem("quizUserPoints", updated);
  updatePointsDisplay();
  syncScoreToCloud();
}

// 右上の所持ポイント・使用済みポイント・ランク表示を更新する関数
function updatePointsDisplay() {
  pointsDisplay.textContent = "🏆 " + getPoints() + " P";
  usedPointsDisplay.textContent = getUsedPoints() + " P";
  updateRankDisplay();
}

// 今日の日付を "YYYY-MM-DD" の文字列で取得する関数
function getTodayString() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return year + "-" + month + "-" + day;
}

// デイリークイズのボタン状態を更新する関数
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

// ページを開いたときに表示を初期化
initScreenByPlayerName();
updatePointsDisplay();
updateDailyButtonState();

// ランキングボタンを押したとき → クラウドから最新ランキングを取得して表示
rankingBtn.addEventListener("click", () => {
  rankingModal.classList.remove("hidden");
  renderGlobalRanking();
});

closeRankingBtn.addEventListener("click", () => {
  rankingModal.classList.add("hidden");
});

// クラウド（Firestore）から全プレイヤーのデータを取得してランキング表示する関数
function renderGlobalRanking() {
  rankingList.innerHTML = "<li style='text-align:center; padding:15px;'>ランキングを読み込み中...</li>";

  const myUid = getUserId();

  db.collection("ranking")
    .orderBy("points", "desc")
    .limit(50)
    .get()
    .then(snapshot => {
      rankingList.innerHTML = "";

      if (snapshot.empty) {
        rankingList.innerHTML = "<li style='text-align:center; padding:15px;'>まだランキングデータがありません</li>";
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
rankingList.innerHTML = "ランキングの読み込みに失敗しました。Firebase設定を確認してください。";
});
}
// 右上のポイントボタンを押したとき → 両替モーダルを開く
pointsDisplay.addEventListener("click", () => {
const current = getPoints();
modalCurrentPoints.textContent = current + " P";
exchangeAmountInput.value = "";
exchangeAmountInput.max = current;
exchangeError.textContent = "";
exchangeModal.classList.remove("hidden");
});
// 両替モーダルの「キャンセル」を押したとき
closeModalBtn.addEventListener("click", () => {
exchangeModal.classList.add("hidden");
});
// 両替モーダルの「両替する」を押したとき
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
// 配列をランダムに並び替える（シャッフル）関数
function shuffleArray(array) {
const copied = [...array];
for (let i = copied.length - 1; i > 0; i--) {
const j = Math.floor(Math.random() * (i + 1));
[copied[i], copied[j]] = [copied[j], copied[i]];
}
return copied;
}
// スタートボタンを押したとき → ジャンル選択画面へ
startBtn.addEventListener("click", () => {
startScreen.classList.add("hidden");
genreScreen.classList.remove("hidden");
renderGenreButtons();
});
// デイリークイズボタンを押したとき → 全ジャンルからランダム出題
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
// ジャンル選択画面の「戻る」ボタンを押したとき → スタート画面へ
backToStartBtn.addEventListener("click", () => {
genreScreen.classList.add("hidden");
startScreen.classList.remove("hidden");
updateDailyButtonState();
});
// ジャンルボタンを生成する関数
function renderGenreButtons() {
genreButtonsContainer.innerHTML = "";
const genres = Object.keys(quizDataByGenre);
genres.forEach(genre => {
const btn = document.createElement("button");
const count = quizDataByGenre[genre].length;
const playCount = Math.min(count, GENRE_QUIZ_COUNT);
btn.textContent = genre + "（" + playCount + "問出題 / 全" + count + "問）";
btn.classList.add("btn");
btn.addEventListener("click", () => startQuizByGenre(genre));
genreButtonsContainer.appendChild(btn);
});
}
// 選んだジャンルのクイズを開始する関数
function startQuizByGenre(genre) {
  isDailyMode = false;
  // ★ シャッフルしたあと、先頭から GENRE_QUIZ_COUNT（10問）だけを取り出す
  selectedQuestions = shuffleArray(quizDataByGenre[genre]).slice(0, GENRE_QUIZ_COUNT);
  currentQuestionIndex = 0;
  score = 0;

  genreScreen.classList.add("hidden");
  quizScreen.classList.remove("hidden");
  genreLabel.textContent = "ジャンル：" + genre;

  showQuestion();
}
// 問題を表示する関数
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
// タイマーを開始してゲージを減らす関数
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
// 正解を緑色、間違いの選択肢をすべて赤色にする関数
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
// 「次の問題へ」ボタンを押したとき
nextBtn.addEventListener("click", () => {
currentQuestionIndex++;
if (currentQuestionIndex < selectedQuestions.length) {
showQuestion();
} else {
showResult();
}
});
// 結果画面を表示する関数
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
// 結果画面のボタンを押したとき
restartBtn.addEventListener("click", () => {
resultScreen.classList.add("hidden");
if (isDailyMode) {
startScreen.classList.remove("hidden");
updateDailyButtonState();
} else {
genreScreen.classList.remove("hidden");
}
});
// テスト用リセットボタンが存在する場合のみ動作させる
if (resetDataBtn) {
resetDataBtn.addEventListener("click", () => {
localStorage.removeItem("dailyQuizPlayedDate");
localStorage.removeItem("quizUserPoints");
localStorage.removeItem("quizUsedPoints");
localStorage.removeItem("quizPlayerName");
initialNameInput.value = "";
updatePointsDisplay();
updateDailyButtonState();
initScreenByPlayerName();
alert("すべてのデータをリセットしました！");
});
}