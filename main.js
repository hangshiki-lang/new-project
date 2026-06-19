const clubs = [
  { id: 1, name: "새벽 페이스 러닝", category: "running", categoryName: "러닝", mbti: ["ENFJ", "INFJ", "ENTP"], members: 128, schedule: "화/목 06:30", location: "한강 잠원", description: "대화보다 페이스에 집중하고, 마무리 스트레칭은 함께 챙기는 러닝 크루입니다." },
  { id: 2, name: "볼더 라인 클럽", category: "climbing", categoryName: "클라이밍", mbti: ["ISTP", "ESTP", "INTP"], members: 96, schedule: "수/토 19:30", location: "성수 암장", description: "문제 풀이와 베타 공유를 좋아하는 클라이머가 모이는 실내 클라이밍 모임입니다." },
  { id: 3, name: "그린 트레일 하이커스", category: "hiking", categoryName: "등산", mbti: ["ISFJ", "INFJ", "ENFP"], members: 142, schedule: "격주 일요일", location: "북한산", description: "느긋한 산행과 산 정상에서의 회복 시간을 중요하게 생각하는 등산 동호회입니다." },
  { id: 4, name: "퇴근 후 5K", category: "running", categoryName: "러닝", mbti: ["ESTJ", "ESFJ", "ENFP"], members: 88, schedule: "월/수 20:00", location: "서울숲", description: "일정한 루틴과 가벼운 경쟁을 즐기는 직장인 중심 러닝 모임입니다." },
  { id: 5, name: "루프탑 클라이머스", category: "climbing", categoryName: "클라이밍", mbti: ["INTJ", "ISTP", "ENTJ"], members: 73, schedule: "금 19:00", location: "홍대 암장", description: "목표 난이도를 정하고 체계적으로 트레이닝하는 클라이밍 팀입니다." }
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

const defaultProfile = { name: "지민", sports: ["러닝", "등산"], mbti: "INFJ" };
const state = { category: "all", profile: loadProfile() };

const clubList = document.querySelector("#clubList");
const matchedClubList = document.querySelector("#matchedClubList");
const memberList = document.querySelector("#memberList");
const memberCount = document.querySelector("#memberCount");
const screenTitle = document.querySelector("#screenTitle");
const headerMbti = document.querySelector("#headerMbti");
const matchMbti = document.querySelector("#matchMbti");
const matchCopy = document.querySelector("#matchCopy");
const profileForm = document.querySelector("#profileForm");
const userName = document.querySelector("#userName");
const mbtiSelect = document.querySelector("#mbtiSelect");
const saveStatus = document.querySelector("#saveStatus");

function loadProfile() {
  const saved = window.localStorage.getItem("fitmatch-profile");
  if (!saved) return defaultProfile;
  try { return { ...defaultProfile, ...JSON.parse(saved) }; } catch { return defaultProfile; }
}

function saveProfile(profile) {
  window.localStorage.setItem("fitmatch-profile", JSON.stringify(profile));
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
  const filtered = state.category === "all" ? clubs : clubs.filter((club) => club.category === state.category);
  clubList.innerHTML = filtered.map((club) => `
    <article class="club-card">
      <div class="club-top">
        <div>
          <h3>${club.name}</h3>
          <p class="club-description">${club.description}</p>
        </div>
        <span class="score-badge pill">${club.members}명</span>
      </div>
      <div class="club-meta">
        <span class="pill hot">${club.categoryName}</span>
        <span class="pill">${club.schedule}</span>
        <span class="pill">${club.location}</span>
      </div>
    </article>
  `).join("");
}

function renderMatches() {
  const preferredTypes = getCompatibleTypes(state.profile.mbti);
  const preferredSports = state.profile.sports;
  const rankedMembers = members.map((member) => ({ ...member, score: getScore(member.mbti, preferredTypes) })).sort((a, b) => b.score - a.score).slice(0, 4);
  const rankedClubs = clubs.map((club) => {
    const mbtiScore = club.mbti.some((type) => preferredTypes.includes(type)) ? 12 : 0;
    const sportScore = preferredSports.includes(club.categoryName) ? 8 : 0;
    return { ...club, score: 80 + mbtiScore + sportScore };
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
        <span class="pill hot">${club.categoryName}</span>
        <span class="pill">${club.location}</span>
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

profileForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const sports = Array.from(document.querySelectorAll('input[name="sports"]:checked')).map((input) => input.value);
  state.profile = { name: userName.value.trim() || defaultProfile.name, sports: sports.length ? sports : defaultProfile.sports, mbti: mbtiSelect.value };
  saveProfile(state.profile);
  saveStatus.textContent = "저장되었습니다. 매칭 추천을 새로 계산했어요.";
  renderMatches();
  window.setTimeout(() => { saveStatus.textContent = ""; }, 2600);
});

renderProfileForm();
renderClubs();
renderMatches();
