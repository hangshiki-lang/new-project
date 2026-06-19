import { firebaseConfig, hasFirebaseConfig } from "./firebase-config.js";

let createUserWithEmailAndPassword;
let onAuthStateChanged;
let signInWithEmailAndPassword;
let signOut;
let updateProfile;
let collection;
let doc;
let getDocs;
let getDoc;
let getFirestore;
let limit;
let onSnapshot;
let query;
let serverTimestamp;
let setDoc;
let updateDoc;
let firebaseAuth = null;
let db = null;

const seedClubs = [
  { id: "morning-pace-running", name: "새벽 페이스 러닝", category: "러닝", description: "대화보다 페이스에 집중하고, 마무리 스트레칭은 함께 챙기는 러닝 크루입니다." },
  { id: "boulder-line-club", name: "볼더 라인 클럽", category: "클라이밍", description: "문제 풀이와 베타 공유를 좋아하는 클라이머가 모이는 실내 클라이밍 모임입니다." },
  { id: "green-trail-hikers", name: "그린 트레일 하이커스", category: "등산", description: "느긋한 산행과 산 정상에서의 회복 시간을 중요하게 생각하는 등산 동호회입니다." },
  { id: "after-work-5k", name: "퇴근 후 5K", category: "러닝", description: "일정한 루틴과 가벼운 경쟁을 즐기는 직장인 중심 러닝 모임입니다." },
  { id: "rooftop-climbers", name: "루프탑 클라이머스", category: "클라이밍", description: "목표 난이도를 정하고 체계적으로 트레이닝하는 클라이밍 팀입니다." }
];

const members = [
  { name: "하린", mbti: "ENFP", sport: "등산", note: "긴 코스에서도 분위기를 밝게 이끄는 타입" },
  { name: "도윤", mbti: "ENTP", sport: "러닝", note: "새로운 훈련법을 빠르게 시도하는 페이스 메이커" },
  { name: "서준", mbti: "ISTP", sport: "클라이밍", note: "차분하게 루트를 분석하고 핵심 베타를 공유" },
  { name: "민서", mbti: "ISFJ", sport: "등산", note: "준비물과 회복 루틴을 꼼꼼하게 챙기는 파트너" },
  { name: "지우", mbti: "ESTP", sport: "클라이밍", note: "도전적인 문제와 즉흥 세션을 즐기는 에너지형" },
  { name: "태오", mbti: "ENFJ", sport: "러닝", note: "팀 목표를 만들고 꾸준히 참여를 이끄는 리더형" }
];

const mbtiTypes = ["INTJ", "INTP", "ENTJ", "ENTP", "INFJ", "INFP", "ENFJ", "ENFP", "ISTJ", "ISFJ", "ESTJ", "ESFJ", "ISTP", "ISFP", "ESTP", "ESFP"];
const compatibility = {
  INTJ: ["ENFP", "ENTP", "INFJ"], INTP: ["ENTJ", "ENFJ", "ENTP"], ENTJ: ["INTP", "INFP", "ISTP"], ENTP: ["INFJ", "INTJ", "ENFJ"],
  INFJ: ["ENTP", "ENFP", "ENFJ"], INFP: ["ENFJ", "ENTJ", "ENFP"], ENFJ: ["INFP", "INTP", "INFJ"], ENFP: ["INFJ", "INTJ", "ISFJ"],
  ISTJ: ["ESFP", "ESTP", "ISFJ"], ISFJ: ["ESFP", "ENFP", "ISTJ"], ESTJ: ["ISFP", "ISTP", "ESFJ"], ESFJ: ["ISFP", "ISTP", "ESTJ"],
  ISTP: ["ESFJ", "ESTJ", "ENTJ"], ISFP: ["ESFJ", "ESTJ", "ENFJ"], ESTP: ["ISFJ", "ISTJ", "ISTP"], ESFP: ["ISFJ", "ISTJ", "ENFP"]
};

const defaultProfile = { userId: "guest", name: "지민", sports: ["러닝", "등산"], mbti: "INFJ" };
const state = { category: "all", clubs: [], profile: { ...defaultProfile }, user: null, unsubUser: null, unsubClubs: null };

const authPanel = document.querySelector("#authPanel");
const authForm = document.querySelector("#authForm");
const authName = document.querySelector("#authName");
const authEmail = document.querySelector("#authEmail");
const authPassword = document.querySelector("#authPassword");
const authStatus = document.querySelector("#authStatus");
const signUpButton = document.querySelector("#signUpButton");
const signOutButton = document.querySelector("#signOutButton");
const clubList = document.querySelector("#clubList");
const matchedClubList = document.querySelector("#matchedClubList");
const memberList = document.querySelector("#memberList");
const memberCount = document.querySelector("#memberCount");
const clubCount = document.querySelector("#clubCount");
const screenTitle = document.querySelector("#screenTitle");
const headerMbti = document.querySelector("#headerMbti");
const matchMbti = document.querySelector("#matchMbti");
const matchCopy = document.querySelector("#matchCopy");
const profileForm = document.querySelector("#profileForm");
const userName = document.querySelector("#userName");
const mbtiSelect = document.querySelector("#mbtiSelect");
const saveStatus = document.querySelector("#saveStatus");

function setStatus(target, message, isError = false) {
  target.textContent = message;
  target.classList.toggle("is-error", isError);
}

function normalizeClub(docId, data) {
  return {
    id: data.clubId || docId,
    name: data.name || data.clubName || "이름 없는 동호회",
    category: data.category || "러닝",
    ownerId: data.ownerId || "",
    description: data.description || "동호회 설명이 아직 없습니다."
  };
}

async function ensureDefaultClubs(ownerId) {
  const snapshot = await getDocs(query(collection(db, "clubs"), limit(1)));
  if (!snapshot.empty) return;

  await Promise.all(seedClubs.map((club) => setDoc(doc(db, "clubs", club.id), {
    clubId: club.id,
    clubName: club.name,
    name: club.name,
    category: club.category,
    ownerId,
    description: club.description,
    createdAt: serverTimestamp()
  })));
}

async function createUserDocument(user, name = "") {
  const userRef = doc(db, "users", user.uid);
  const snapshot = await getDoc(userRef);
  if (snapshot.exists()) return;

  const profile = {
    userId: user.uid,
    name: name || user.displayName || user.email.split("@")[0],
    mbti: defaultProfile.mbti,
    sports: defaultProfile.sports,
    preferredSports: defaultProfile.sports,
    updatedAt: serverTimestamp()
  };
  await setDoc(userRef, profile);
}

function subscribeUser(user) {
  state.unsubUser?.();
  state.unsubUser = onSnapshot(doc(db, "users", user.uid), (snapshot) => {
    if (!snapshot.exists()) return;
    const data = snapshot.data();
    state.profile = {
      userId: user.uid,
      name: data.name || defaultProfile.name,
      mbti: data.mbti || defaultProfile.mbti,
      sports: data.preferredSports || data.sports || defaultProfile.sports
    };
    renderProfileForm();
    renderMatches();
  }, (error) => setStatus(saveStatus, `프로필 동기화 실패: ${error.message}`, true));
}

function subscribeClubs() {
  state.unsubClubs?.();
  state.unsubClubs = onSnapshot(collection(db, "clubs"), (snapshot) => {
    state.clubs = snapshot.docs.map((item) => normalizeClub(item.id, item.data()));
    renderClubs();
    renderMatches();
  }, (error) => {
    clubList.innerHTML = `<p class="empty-state">동호회를 불러오지 못했습니다. ${error.message}</p>`;
  });
}

function getCompatibleTypes(mbti) {
  return compatibility[mbti] || compatibility.INFJ;
}

function getScore(targetMbti, preferredTypes) {
  if (preferredTypes.includes(targetMbti)) return 96;
  if (targetMbti[0] !== state.profile.mbti[0]) return 84;
  return 78;
}

function renderClubs() {
  const filtered = state.category === "all" ? state.clubs : state.clubs.filter((club) => club.category === state.category);
  clubCount.textContent = String(state.clubs.length);

  if (!hasFirebaseConfig) {
    clubList.innerHTML = `<p class="empty-state">firebase-config.js에 Firebase 웹 앱 설정값을 입력하면 clubs 컬렉션이 실시간으로 표시됩니다.</p>`;
    return;
  }

  if (!filtered.length) {
    clubList.innerHTML = `<p class="empty-state">아직 표시할 동호회가 없습니다.</p>`;
    return;
  }

  clubList.innerHTML = filtered.map((club) => `
    <article class="club-card">
      <div class="club-top">
        <div>
          <h3>${club.name}</h3>
          <p class="club-description">${club.description}</p>
        </div>
        <span class="score-badge pill">LIVE</span>
      </div>
      <div class="club-meta">
        <span class="pill hot">${club.category}</span>
        <span class="pill">방장 ${club.ownerId.slice(0, 6) || "미정"}</span>
      </div>
    </article>
  `).join("");
}

function renderMatches() {
  const preferredTypes = getCompatibleTypes(state.profile.mbti);
  const preferredSports = state.profile.sports;
  const rankedMembers = members.map((member) => ({ ...member, score: getScore(member.mbti, preferredTypes) })).sort((a, b) => b.score - a.score).slice(0, 4);
  const sourceClubs = state.clubs.length ? state.clubs : seedClubs.map((club) => ({ ...club, ownerId: "seed" }));
  const rankedClubs = sourceClubs.map((club) => {
    const sportScore = preferredSports.includes(club.category) ? 16 : 0;
    const typeScore = preferredTypes.includes("ENFP") || preferredTypes.includes("ENTP") ? 6 : 0;
    return { ...club, score: 78 + sportScore + typeScore };
  }).sort((a, b) => b.score - a.score).slice(0, 3);

  matchMbti.textContent = state.profile.mbti;
  headerMbti.textContent = state.profile.mbti;
  matchCopy.textContent = `${state.profile.name}님에게는 ${preferredTypes.join(", ")} 유형과 호흡이 좋은 멤버를 우선 추천합니다.`;
  memberCount.textContent = `${rankedMembers.length}명`;

  memberList.innerHTML = rankedMembers.map((member) => `
    <article class="member-card">
      <div class="member-top">
        <div>
          <h3>${member.name}</h3>
          <p class="member-description">${member.note}</p>
        </div>
        <span class="score-badge pill">${member.score}%</span>
      </div>
      <div class="member-meta">
        <span class="pill hot">${member.mbti}</span>
        <span class="pill">${member.sport}</span>
      </div>
    </article>
  `).join("");

  matchedClubList.innerHTML = rankedClubs.map((club) => `
    <article class="member-card">
      <div class="member-top">
        <div>
          <h3>${club.name}</h3>
          <p class="member-description">${club.description}</p>
        </div>
        <span class="score-badge pill">${club.score}%</span>
      </div>
      <div class="member-meta">
        <span class="pill hot">${club.category}</span>
      </div>
    </article>
  `).join("");
}

function renderProfileForm() {
  mbtiSelect.innerHTML = mbtiTypes.map((type) => `<option value="${type}">${type}</option>`).join("");
  userName.value = state.profile.name;
  mbtiSelect.value = state.profile.mbti;
  document.querySelectorAll('input[name="sports"]').forEach((input) => {
    input.checked = state.profile.sports.includes(input.value);
  });
}

function switchScreen(targetId) {
  document.querySelectorAll(".screen").forEach((screen) => screen.classList.toggle("is-active", screen.id === targetId));
  document.querySelectorAll(".nav-button").forEach((button) => button.classList.toggle("is-active", button.dataset.target === targetId));
  screenTitle.textContent = document.querySelector(`#${targetId}`).dataset.title;
  window.scrollTo({ top: 0, behavior: "smooth" });
}

async function updateCurrentUserProfile(partial) {
  if (!state.user) {
    throw new Error("로그인 후 Firestore 프로필을 저장할 수 있습니다.");
  }

  await updateDoc(doc(db, "users", state.user.uid), {
    ...partial,
    updatedAt: serverTimestamp()
  });
}

document.querySelectorAll(".filter-button").forEach((button) => {
  button.addEventListener("click", () => {
    state.category = button.dataset.category;
    document.querySelectorAll(".filter-button").forEach((item) => item.classList.toggle("is-active", item === button));
    renderClubs();
  });
});

document.querySelectorAll(".nav-button").forEach((button) => {
  button.addEventListener("click", () => switchScreen(button.dataset.target));
});

authForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  if (!hasFirebaseConfig) {
    setStatus(authStatus, "firebase-config.js에 실제 설정값을 먼저 입력하세요.", true);
    return;
  }

  try {
    setStatus(authStatus, "로그인 중...");
    await signInWithEmailAndPassword(firebaseAuth, authEmail.value.trim(), authPassword.value);
    setStatus(authStatus, "로그인되었습니다.");
  } catch (error) {
    setStatus(authStatus, error.message, true);
  }
});

signUpButton.addEventListener("click", async () => {
  if (!hasFirebaseConfig) {
    setStatus(authStatus, "firebase-config.js에 실제 설정값을 먼저 입력하세요.", true);
    return;
  }

  try {
    setStatus(authStatus, "회원가입 중...");
    const credential = await createUserWithEmailAndPassword(firebaseAuth, authEmail.value.trim(), authPassword.value);
    if (authName.value.trim()) await updateProfile(credential.user, { displayName: authName.value.trim() });
    await createUserDocument(credential.user, authName.value.trim());
    await ensureDefaultClubs(credential.user.uid);
    setStatus(authStatus, "회원가입이 완료되었습니다.");
  } catch (error) {
    setStatus(authStatus, error.message, true);
  }
});

signOutButton.addEventListener("click", () => signOut(firebaseAuth));

profileForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  const sports = Array.from(document.querySelectorAll('input[name="sports"]:checked')).map((input) => input.value);
  const nextProfile = {
    name: userName.value.trim() || defaultProfile.name,
    mbti: mbtiSelect.value,
    sports: sports.length ? sports : defaultProfile.sports,
    preferredSports: sports.length ? sports : defaultProfile.sports
  };

  try {
    await updateCurrentUserProfile(nextProfile);
    setStatus(saveStatus, "Firestore에 프로필을 저장했습니다.");
  } catch (error) {
    setStatus(saveStatus, error.message, true);
  }
});

mbtiSelect.addEventListener("change", async () => {
  state.profile = { ...state.profile, mbti: mbtiSelect.value };
  renderMatches();

  if (!state.user) return;
  try {
    await updateCurrentUserProfile({ mbti: mbtiSelect.value });
    setStatus(saveStatus, "MBTI가 Firestore에 실시간 업데이트되었습니다.");
  } catch (error) {
    setStatus(saveStatus, error.message, true);
  }
});

async function bootFirebase() {
  if (!hasFirebaseConfig) {
    authPanel.hidden = false;
    state.clubs = seedClubs.map((club) => ({ ...club, ownerId: "demo" }));
    renderClubs();
    renderMatches();
    return;
  }

  const [appModule, authModule, firestoreModule] = await Promise.all([
    import("https://www.gstatic.com/firebasejs/10.12.5/firebase-app.js"),
    import("https://www.gstatic.com/firebasejs/10.12.5/firebase-auth.js"),
    import("https://www.gstatic.com/firebasejs/10.12.5/firebase-firestore.js")
  ]);

  const app = appModule.initializeApp(firebaseConfig);
  ({
    createUserWithEmailAndPassword,
    onAuthStateChanged,
    signInWithEmailAndPassword,
    signOut,
    updateProfile
  } = authModule);
  ({
    collection,
    doc,
    getDocs,
    getDoc,
    getFirestore,
    limit,
    onSnapshot,
    query,
    serverTimestamp,
    setDoc,
    updateDoc
  } = firestoreModule);

  firebaseAuth = authModule.getAuth(app);
  db = getFirestore(app);

  onAuthStateChanged(firebaseAuth, async (user) => {
    state.user = user;
    authPanel.hidden = Boolean(user);
    signOutButton.hidden = !user;

    if (!user) {
      state.profile = { ...defaultProfile };
      state.unsubUser?.();
      renderProfileForm();
      renderMatches();
      return;
    }

    await createUserDocument(user, user.displayName || authName.value.trim());
    await ensureDefaultClubs(user.uid);
    subscribeUser(user);
    subscribeClubs();
  });
}

renderProfileForm();
renderClubs();
renderMatches();
bootFirebase().catch((error) => {
  setStatus(authStatus, `Firebase 초기화 실패: ${error.message}`, true);
});
