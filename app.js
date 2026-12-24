// ─────────────────────────────────────────────
// 꽃밥워크 — 사내 업무공유·소통 앱
//  · PC(웹사이트 버전)와 휴대폰(미니 버전) 모두 이 파일 하나로 돌아가요.
//    화면 폭이 760px 이하이면 자동으로 휴대폰 화면(아래 탭 메뉴)으로 바뀌어요.
//  · 실제 모드: 업무일지와 같은 Firebase 계정으로 로그인, 데이터는 work_* 칸에 저장
//  · 체험판: 데이터가 내 브라우저에만 저장돼요 (다른 사람과 공유되지 않음)
// ─────────────────────────────────────────────
(() => {
"use strict";
const CFG = self.WORK_CONFIG || {};
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const pad = (n) => String(n).padStart(2, "0");
const ymd = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const TODAY = () => ymd(new Date());
const addDays = (s, n) => { const d = new Date(s + "T00:00:00"); d.setDate(d.getDate() + n); return ymd(d); };
const num = (v) => { if (v == null || v === "") return 0; const n = Number(String(v).replace(/[,\s]/g, "")); return isNaN(n) ? 0 : n; };
const won = (n) => `${Math.round(n || 0).toLocaleString("ko-KR")}원`;
const man = (n) => (n >= 10000 ? `${(Math.round(n / 1000) / 10).toLocaleString("ko-KR")}만` : Math.round(n || 0).toLocaleString("ko-KR"));
const rid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
const DOW = ["일", "월", "화", "수", "목", "금", "토"];
const fmtDate = (s) => { const d = new Date(s + "T00:00:00"); return `${d.getMonth() + 1}월 ${d.getDate()}일 (${DOW[d.getDay()]})`; };
const fmtTime = (ts) => {
  const d = new Date(ts); const hm = `${pad(d.getHours())}:${pad(d.getMinutes())}`;
  if (ymd(d) === TODAY()) return `오늘 ${hm}`;
  if (ymd(d) === addDays(TODAY(), -1)) return `어제 ${hm}`;
  if (d.getFullYear() === new Date().getFullYear()) return `${d.getMonth() + 1}월 ${d.getDate()}일 ${hm}`;
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${hm}`;
};
const clean = (o) => JSON.parse(JSON.stringify(o, (k, v) => (v === undefined ? null : v)));
const lsGet = (k, d) => { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } };
const lsSet = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* 무시 */ } };

// ── 아이콘 ──
const IC = {
  home: '<path d="M3 10.5 12 3l9 7.5"/><path d="M5 9.5V21h14V9.5"/>',
  folder: '<path d="M3 6a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>',
  sales: '<path d="M3 20h18"/><path d="M6 16v-5M11 16V7M16 16v-8M20 16V5"/>',
  cal: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>',
  book: '<path d="M4 5a2 2 0 0 1 2-2h12v18H6a2 2 0 0 1-2-2z"/><path d="M8 8h6M8 12h6M18 17H6a2 2 0 0 0-2 2"/>',
  appr: '<path d="M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z"/><path d="M14 3v6h6M9 15l2 2 4-4"/>',
  chat: '<path d="M21 12a8 8 0 0 1-11.6 7.1L4 20.5l1.4-4.6A8 8 0 1 1 21 12z"/>',
  bell: '<path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10 21h4"/>',
  search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  users: '<circle cx="9" cy="8" r="4"/><path d="M2 21a7 7 0 0 1 14 0M16 4a4 4 0 0 1 0 8M22 21a7 7 0 0 0-4-6.3"/>',
  more: '<circle cx="5" cy="12" r="1.6"/><circle cx="12" cy="12" r="1.6"/><circle cx="19" cy="12" r="1.6"/>',
  back: '<path d="m15 18-6-6 6-6"/>',
  next: '<path d="m9 6 6 6-6 6"/>',
  out: '<path d="M15 4h4a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1h-4M10 17l5-5-5-5M15 12H3"/>',
  ext: '<path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/>',
  pin: '<path d="M12 17v5M8 3h8l-1 6 3 4H6l3-4z"/>',
  text: '<path d="M4 6h16M4 12h16M4 18h10"/>',
  task: '<rect x="3" y="3" width="18" height="18" rx="3"/><path d="m8 12 3 3 5-6"/>',
  list: '<path d="M9 6h12M9 12h12M9 18h12M4 6h.01M4 12h.01M4 18h.01"/>',
  side: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M9 4v16"/>',
  grid: '<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
  copy: '<rect x="8" y="8" width="13" height="13" rx="2"/><path d="M16 8V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h3"/>',
  lock: '<rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>',
  building: '<rect x="4" y="3" width="16" height="18" rx="1.5"/><path d="M9 7h1M14 7h1M9 11h1M14 11h1M9 15h1M14 15h1"/>',
  user: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
  file: '<path d="M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z"/><path d="M14 3v6h6"/>',
  chev: '<path d="m6 9 6 6 6-6"/>',
};
const ic = (n) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${IC[n] || ""}</svg>`;
const starIc = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="m12 2.8 2.9 5.9 6.4.9-4.7 4.5 1.1 6.4L12 17.5l-5.7 3 1.1-6.4-4.7-4.5 6.4-.9z"/></svg>';

const COLORS = ["#e5484d", "#f76b15", "#f5b400", "#1aa37a", "#12a5b8", "#3e63dd", "#8e4ec6", "#d6409f", "#6f6460", "#c9c2bd"];
const AV_COLORS = ["#1f9d55", "#f07c1a", "#7c3aed", "#0ea5e9", "#db2777", "#2563eb", "#b3542f", "#0f766e", "#9333ea"];
const ROLE_L = { admin: "관리자", exec: "임원", staff: "직원", guest: "외부" };
const STATUS = ["요청", "진행", "완료", "보류"];
const STATUS_CHIP = { 요청: "gray", 진행: "accent", 완료: "good", 보류: "warn" };
const PRIO = ["긴급", "높음", "보통", "낮음"]; const PRIO_CHIP = { 긴급: "bad", 높음: "warn", 보통: "gray", 낮음: "gray" };
const prioChip = (x) => (x.kind === "task" && x.prio && x.prio !== "보통" ? `<span class="chip ${PRIO_CHIP[x.prio]} prio">${x.prio === "긴급" ? "🔥 " : ""}${esc(x.prio)}</span>` : "");
// 반응 (좋아요 / 확인했어요) · 보관함
const REACTS = [["like", "👍", "좋아요"], ["check", "✅", "확인했어요"]];
const RX_FIELD = { like: "likes", check: "checks" };
const reactUsers = (x, k) => Object.entries(x[RX_FIELD[k]] || {}).filter(([, v]) => v).map(([u]) => u);
const isSaved = (id) => !!(((NOTI.reads || {}).bm || {})[id]);

// ─────────────────────────────────────────────
// 데이터: 화면은 항상 D(메모리)만 보고 그려요. 저장은 Store가 맡아요.
// ─────────────────────────────────────────────
const COLLS = ["projects", "posts", "events", "approvals", "msgs", "rooms", "forms"];
const D = { forms: {}, rooms: {}, users: {}, allUsers: {}, projects: {}, posts: {}, events: {}, approvals: {}, msgs: {}, sales: {}, invites: {} };
let ME = null; // { uid, name, role, storeId }
let MODE = null; // "fb" | "demo"
let authReady = !CFG.firebase; // Firebase 로그인 상태를 확인하기 전에는 로그인 화면을 띄우지 않아요
const blocked = new Set(); // 권한이 없어 못 읽은 칸
const blockInfo = {}; // 칸별 오류 내용 (원인 확인용)

// 사업장별 하루 매출 (업무일지 daily_YYYY-MM-DD 문서에서 계산 — 업무일지 계산식과 같아요)
function salesOf(sid, d) {
  if (!d) return null;
  const has = (...ks) => ks.some((k) => d[k] != null && d[k] !== "");
  if (sid === "bojagi") {
    const ks = ["kiosk", "posCard", "posCash", "delivery", "svc", "disc"];
    if (!has(...ks)) return null;
    const total = ks.reduce((a, k) => a + num(d[k]), 0);
    return { total, net: total - num(d.svc) - num(d.disc), guests: num(d.kioskG) + num(d.posG) };
  }
  if (!has("total")) return null;
  const total = num(d.total);
  if (sid === "pida") return { total, net: total - num(d.svc) - num(d.disc), guests: num(d.resvG) + num(d.walkG) };
  return { total, net: has("net") ? num(d.net) : total, guests: 0 };
}

const Demo = {
  key: "goodbab-work-demo-v6",
  start() {
    let saved = null;
    try { Object.keys(localStorage).filter((k) => /^goodbab-work-demo-v[1-5]\b/.test(k)).forEach((k) => localStorage.removeItem(k)); } catch (e) { /* 무시 */ }
    try { saved = JSON.parse(localStorage.getItem(this.key) || "null"); } catch (e) { /* 무시 */ }
    Object.assign(D, saved || seed());
    D.invites = D.invites || {}; if (!Object.keys(D.allUsers || {}).length) D.allUsers = { ...D.users };
    D.rooms = D.rooms || {}; D.forms = D.forms || {};
    let me = null;
    try { me = localStorage.getItem(this.key + "-me"); } catch (e) { /* 무시 */ }
    ME = D.users[me] || D.users.u2; this.loadReads(); loadDrafts();
  },
  loadReads() { let v = null; try { v = JSON.parse(localStorage.getItem(this.key + "-reads-" + ME.uid) || "null"); } catch (e) { /* 무시 */ } Object.assign(NOTI, { reads: v || { allAt: 0, r: {} }, known: null, ready: false, pill: 0 }); setTimeout(() => { NOTI.ready = true; }, 1000); },
  save() { try { localStorage.setItem(this.key, JSON.stringify(D)); } catch (e) { /* 무시 */ } },
  async put(c, id, data) { D[c][id] = { ...clean(data), id }; this.save(); schedule(); return true; },
  async patch(c, id, p) {
    if (!D[c][id]) return false; const x = { ...D[c][id] };
    Object.entries(clean(p)).forEach(([k, v]) => { // "todo.abc.d" 처럼 점이 있으면 그 칸만 (Firestore와 같은 방식)
      const ps = k.split("."); let o = x; while (ps.length > 1) { const h = ps.shift(); o = o[h] = { ...(o[h] || {}) }; } o[ps[0]] = v;
    });
    D[c][id] = x; this.save(); schedule(); return true;
  },
  async del(c, id) { delete D[c][id]; this.save(); schedule(); return true; },
  switchUser(uid) { ME = D.users[uid]; this.loadReads(); loadDrafts(); try { localStorage.setItem(this.key + "-me", uid); } catch (e) { /* 무시 */ } schedule(); },
  reset() { try { localStorage.removeItem(this.key); } catch (e) { /* 무시 */ } Object.assign(D, seed(), { invites: {} }); D.allUsers = { ...D.users }; ME = D.users[ME.uid] || D.users.u2; schedule(); },
};

const FB = {
  unsubs: [],
  loadScript(src) { return new Promise((res, rej) => { const s = document.createElement("script"); s.src = src; s.onload = res; s.onerror = () => rej(new Error("스크립트를 불러오지 못했어요")); document.head.appendChild(s); }); },
  async init() {
    if (this.ready) return;
    const b = "https://www.gstatic.com/firebasejs/10.12.5/firebase-";
    await this.loadScript(b + "app-compat.js");
    await Promise.all([this.loadScript(b + "auth-compat.js"), this.loadScript(b + "firestore-compat.js")]);
    firebase.initializeApp(CFG.firebase);
    this.auth = firebase.auth(); this.fs = firebase.firestore();
    this.ready = true;
  },
  col(c) { return this.fs.collection("work_" + c); },
  put(c, id, data) { return saved(this.col(c).doc(id).set(clean(data))); },
  patch(c, id, p) { return saved(this.col(c).doc(id).update(clean(p))); },
  del(c, id) { return saved(this.col(c).doc(id).delete()); },
  // 업무일지와 같은 방식으로 로그인 (아이디 → loginIndex → 이메일)
  async login(name, pw) {
    const key = [...new TextEncoder().encode(String(name).normalize("NFC").trim())].map((b) => b.toString(16).padStart(2, "0")).join("");
    let idx = null;
    try { const s = await this.fs.doc("loginIndex/" + key).get(); idx = s.exists ? s.data() : null; } catch (e) { console.warn(e); }
    const low = String(name).normalize("NFC").trim().toLowerCase();
    if (!idx && low !== String(name).normalize("NFC").trim()) { // 휴대폰이 첫 글자를 대문자로 바꾼 경우
      const k2 = [...new TextEncoder().encode(low)].map((b) => b.toString(16).padStart(2, "0")).join("");
      try { const s = await this.fs.doc("loginIndex/" + k2).get(); idx = s.exists ? s.data() : null; } catch (e) { console.warn(e); }
    }
    if (!idx) throw new Error("아이디 또는 비밀번호가 맞지 않아요.");
    try { await this.auth.signInWithEmailAndPassword(idx.email, pw); } catch (e) {
      throw new Error(/network/.test(e.code || "") ? "네트워크 연결을 확인해 주세요." : "아이디 또는 비밀번호가 맞지 않아요.");
    }
  },
  // 비밀번호 바꾸기. 처음 로그인(임시 비밀번호)이면 바꾸기 전에는 앱을 쓸 수 없어요
  async changePw(old, pw) {
    const u = this.auth.currentUser;
    try { await u.reauthenticateWithCredential(firebase.auth.EmailAuthProvider.credential(u.email, old)); } catch (e) { throw new Error(/network/.test(e.code || "") ? "네트워크 연결을 확인해 주세요." : /too-many/.test(e.code || "") ? "여러 번 틀려서 잠시 막혔어요. 조금 뒤에 다시 해 주세요." : "지금 비밀번호가 맞지 않아요."); }
    try { await u.updatePassword(pw); } catch (e) { throw new Error(e.code === "auth/weak-password" ? "비밀번호가 너무 쉬워요. 다른 것으로 정해 주세요." : "비밀번호를 바꾸지 못했어요. 다시 해 주세요."); }
    try { await this.fs.doc("users/" + u.uid).update({ mustChangePw: false }); } catch (e) { console.error(e); throw new Error("비밀번호는 바뀌었는데 마무리가 안 됐어요. 새로고침한 뒤 새 비밀번호로 다시 로그인해 주세요."); }
    ME = { ...ME, mustChangePw: false };
  },
  // 초대 링크로 가입: 업무일지와 같은 형식의 계정을 만들어요 (아이디 → u{16진수}.1@도메인)
  async join(token, id, pw) {
    const s = await this.fs.doc("work_invites/" + token).get(); const v = s.exists ? s.data() : null;
    if (!v || v.used || v.expiresAt < Date.now()) throw new Error("초대 링크를 쓸 수 없어요. 관리자에게 다시 받아 주세요.");
    const name = String(id).normalize("NFC").trim();
    if (!name) throw new Error("아이디를 적어 주세요.");
    if (/[\/\s]/.test(name)) throw new Error("아이디에 공백이나 / 는 쓸 수 없어요.");
    const key = [...new TextEncoder().encode(name)].map((b) => b.toString(16).padStart(2, "0")).join("");
    if (key.length > 60) throw new Error("아이디는 한글 10자, 영어 30자 이내로 해 주세요.");
    if (pw.length < 6) throw new Error("비밀번호는 6자 이상이어야 해요.");
    const ex = await this.fs.doc("loginIndex/" + key).get().catch(() => null);
    if (ex && ex.exists) throw new Error("이미 누가 쓰고 있는 아이디예요. 다른 아이디로 해 주세요.");
    const email = "u" + key + ".1" + (CFG.emailDomain || "");
    this.joining = true;
    try {
      let c;
      try { c = await this.auth.createUserWithEmailAndPassword(email, pw); } catch (e) {
        throw new Error(e.code === "auth/email-already-in-use" ? "이미 누가 쓰고 있는 아이디예요." : e.code === "auth/weak-password" ? "비밀번호가 너무 쉬워요. 6자 이상으로 해 주세요." : "가입하지 못했어요. 잠시 후 다시 해 주세요.");
      }
      const uid = c.user.uid; const b = this.fs.batch();
      b.set(this.fs.doc("users/" + uid), { name, displayName: v.displayName, title: v.title || "", role: v.role, storeId: v.storeId || null, empType: v.empType || null, active: true, mustChangePw: false, createdAt: firebase.firestore.FieldValue.serverTimestamp(), _invite: token });
      b.set(this.fs.doc("loginIndex/" + key), { email, ver: 1, uid });
      b.update(this.fs.doc("work_invites/" + token), { used: true, usedBy: uid, usedAt: Date.now() });
      if (v.role === "guest" && v.projectId) b.update(this.fs.doc("work_projects/" + v.projectId), { members: firebase.firestore.FieldValue.arrayUnion(uid), _inv: token });
      try { await b.commit(); } catch (e) { console.error(e); await c.user.delete().catch(() => {}); throw new Error("가입하지 못했어요. 관리자에게 Firebase 규칙을 확인해 달라고 해 주세요."); }
    } finally { this.joining = false; }
    await onUser(this.auth.currentUser);
  },
  // 지난 달 매출 (이번 달은 실시간으로 받고 있어요)
  loaded: {},
  async loadSalesMonth(ym) {
    if (this.loaded[ym]) return; this.loaded[ym] = true;
    const id = firebase.firestore.FieldPath.documentId(); const all = ME.role === "admin" || ME.role === "exec";
    for (const st of (CFG.stores || []).filter((x) => all || x.id === ME.storeId)) {
      try {
        const qs = await this.fs.collection(`stores/${st.id}/data`).where(id, ">=", `daily_${ym}-01`).where(id, "<=", `daily_${ym}-31`).get();
        qs.forEach((d) => { const v = salesOf(st.id, d.data()); if (v) D.sales[st.id + "|" + d.id.slice(6)] = v; });
      } catch (e) { blocked.add("sales:" + st.id); }
    }
    schedule();
  },
  logout() { this.stop(); this.loaded = {}; return this.auth.signOut(); },
  stop() { this.unsubs.forEach((u) => u()); this.unsubs = []; Object.values(this.projSubs || {}).forEach((l) => l.forEach((u) => u())); this.projSubs = {}; this.parts = {}; },
  // 여러 조회 결과를 한 칸(D[c])으로 합쳐요
  parts: {}, projSubs: {},
  sub(c, key, query, after) {
    return query.onSnapshot((qs) => {
      const m = {}; qs.forEach((d) => { m[d.id] = { ...d.data(), id: d.id }; });
      (this.parts[c] = this.parts[c] || {})[key] = m; blocked.delete(c); this.merge(c); if (after) after();
    }, (e) => { console.warn(c, key, e); if (c !== "invites") { blocked.add(c); blockInfo[c] = e.code + (/https:\/\/\S+/.test(e.message || "") ? " " + e.message.match(/https:\/\/\S+/)[0] : ""); } schedule(); });
  },
  merge(c) { D[c] = Object.assign({}, ...Object.values(this.parts[c] || {})); schedule(); },
  // 내가 구성원인 프로젝트마다 글·채팅을 받아요 (구성원이 아니면 Firebase 규칙이 막아요)
  syncProjectSubs() {
    const mine = new Set(Object.values(D.projects).filter((p) => (p.members || []).includes(ME.uid)).map((p) => p.id));
    for (const pid in this.projSubs) if (!mine.has(pid)) {
      this.projSubs[pid].forEach((u) => u()); delete this.projSubs[pid];
      if (this.parts.posts) delete this.parts.posts[pid]; if (this.parts.msgs) delete this.parts.msgs["p:" + pid]; this.merge("posts"); this.merge("msgs");
    }
    // 1:1·여러 명 대화방 메시지
    const rs = new Set(Object.values(D.rooms).filter((r) => (r.members || []).includes(ME.uid)).map((r) => "r:" + r.id));
    for (const k in this.projSubs) if (k.startsWith("r:") && !rs.has(k)) { this.projSubs[k].forEach((u) => u()); delete this.projSubs[k]; if (this.parts.msgs) delete this.parts.msgs[k]; this.merge("msgs"); }
    rs.forEach((k) => { if (!this.projSubs[k]) this.projSubs[k] = [this.sub("msgs", k, this.col("msgs").where("kind", "==", "room").where("roomId", "==", k.slice(2)))]; });
    mine.forEach((pid) => { if (!this.projSubs[pid]) this.projSubs[pid] = [this.sub("posts", pid, this.col("posts").where("projectId", "==", pid)), this.sub("msgs", "p:" + pid, this.col("msgs").where("kind", "==", "proj").where("projectId", "==", pid))]; });
  },
  listen() {
    this.stop();
    const uid = ME.uid; const all = ME.role === "admin" || ME.role === "exec"; const ws = [ME.storeId || "none", "every"];
    const add = (...a) => this.unsubs.push(this.sub(...a));
    const sync = () => this.syncProjectSubs();
    // 알림 읽음 표시 (처음 쓰는 계정은 지금까지 것을 모두 읽음으로)
    Object.assign(NOTI, { reads: null, known: null, ready: false, pill: 0 });
    const rref = this.fs.doc("work_reads/" + uid);
    this.unsubs.push(rref.onSnapshot((d) => { if (!d.exists) { const v = { allAt: Date.now(), r: {} }; NOTI.reads = v; rref.set(v).catch(() => {}); } else NOTI.reads = d.data(); schedule(); }, () => { NOTI.reads = { allAt: Date.now(), r: {} }; schedule(); }));
    setTimeout(() => { NOTI.ready = true; }, 4000);
    add("rooms", "mine", this.col("rooms").where("members", "array-contains", uid), sync);
    if (ME.role === "guest") { // 외부(거래처): 초대받은 프로젝트만
      add("projects", "mine", this.col("projects").where("members", "array-contains", uid), sync);
      this.listenUsers(); return;
    }
    // 프로젝트: 내가 구성원인 것 + 회사 공개 (관리자·임원은 목록 전체)
    if (all) add("projects", "all", this.col("projects"), sync);
    else { add("projects", "mine", this.col("projects").where("members", "array-contains", uid), sync); add("projects", "open", this.col("projects").where("open", "==", true), sync); }
    // 일정: 사업장 단체 일정 + 내 개인 일정
    add("events", "team", all ? this.col("events").where("scope", "==", "team") : this.col("events").where("scope", "==", "team").where("sid", "in", ws));
    add("events", "mine", this.col("events").where("owner", "==", uid).where("scope", "==", "personal"));
    // 전자결재: 내가 올렸거나 결재선에 있는 문서 (관리자·임원은 전체)
    if (all) add("approvals", "all", this.col("approvals"));
    else { add("approvals", "author", this.col("approvals").where("author", "==", uid)); add("approvals", "line", this.col("approvals").where("approvers", "array-contains", uid)); }
    // 관리자가 등록한 결재 양식
    add("forms", "all", this.col("forms"));
    // 사업장 전체방 채팅
    add("msgs", "ws", all ? this.col("msgs").where("kind", "==", "ws") : this.col("msgs").where("kind", "==", "ws").where("sid", "in", ws));
    this.listenUsers();
    // 내가 만든 초대 (관리자는 전체)
    this.unsubs.push(this.sub("invites", "x", all ? this.fs.collection("work_invites") : this.fs.collection("work_invites").where("createdBy", "==", uid)));
    this.listenSales(all);
  },
  listenUsers() {
    this.unsubs.push(this.fs.collection("users").onSnapshot((qs) => {
      const all = {}; qs.forEach((d) => { all[d.id] = { ...d.data(), uid: d.id, id: d.id }; });
      D.allUsers = all; const m = {}; Object.values(all).forEach((u) => { if (u.active !== false) m[u.uid] = u; });
      D.users = m;
      if (!m[ME.uid]) { toast("사용 중지된 계정이에요."); A.logout(null, { preventDefault() {} }); return; }
      ME = { ...ME, ...m[ME.uid] }; schedule();
    }, () => { D.users = { [ME.uid]: ME }; schedule(); }));
  },
  listenSales(all) {
    // 매출: 이번 달 1일(또는 7일 전)부터 오늘까지
    const t = TODAY(); const from = [t.slice(0, 8) + "01", addDays(t, -7)].sort()[0];
    const id = firebase.firestore.FieldPath.documentId();
    (CFG.stores || []).filter((st) => all || st.id === ME.storeId).forEach((st) => {
      this.unsubs.push(this.fs.collection(`stores/${st.id}/data`).where(id, ">=", "daily_" + from).where(id, "<=", "daily_" + t)
        .onSnapshot((qs) => {
          Object.keys(D.sales).forEach((k) => { if (k.startsWith(st.id + "|")) delete D.sales[k]; });
          qs.forEach((d) => { const v = salesOf(st.id, d.data()); if (v) D.sales[st.id + "|" + d.id.slice(6)] = v; });
          schedule();
        }, () => { blocked.add("sales:" + st.id); schedule(); }));
    });
  },
};
function fbErr(e) { console.error(e); toast(e && e.code === "permission-denied" ? "권한이 없어요. 관리자에게 Firebase 규칙을 확인해 달라고 해 주세요." : "저장하지 못했어요."); }
// 저장이 끝났는지 알려 줘요: true 저장됨 / false 실패(이미 안내함) / "late" 연결이 느려서 기다리는 중(연결되면 저장돼요)
function saved(p) {
  let t; const late = new Promise((r) => { t = setTimeout(() => { toast("인터넷 연결이 느려요. 화면을 닫지 말고 기다려 주세요. 연결되면 저장돼요."); r("late"); }, 10000); });
  return Promise.race([p.then(() => true, (e) => { fbErr(e); return false; }), late]).finally(() => clearTimeout(t));
}
// 저장된 것을 확인한 뒤에만 완료 문구를 띄워요
const okToast = async (p, msg) => { const ok = await p; if (ok === true) toast(msg); return ok !== false; };
const Store = {
  put: (...a) => (MODE === "fb" ? FB : Demo).put(...a), patch: (...a) => (MODE === "fb" ? FB : Demo).patch(...a), del: (...a) => (MODE === "fb" ? FB : Demo).del(...a),
  // 직원 계정(users)은 업무일지와 같이 써요. 관리자만 고칠 수 있어요.
  async user(uid, p) {
    if (MODE === "fb") return saved(FB.fs.doc("users/" + uid).update(clean(p)));
    D.allUsers[uid] = { ...D.allUsers[uid], ...clean(p) }; D.users = Object.fromEntries(Object.entries(D.allUsers).filter(([, u]) => u.active !== false)); if (ME.uid === uid) ME = D.allUsers[uid]; Demo.save(); schedule(); return true;
  },
  // 임시 비밀번호 만들기: 서버 기능(functions/resetStaffPassword)이 무작위로 만들어 한 번만 돌려줘요
  async resetPw(uids) {
    if (MODE !== "fb") { const done = uids.map((uid) => { const u = D.allUsers[uid]; D.allUsers[uid] = { ...u, active: true, mustChangePw: true, pwHold: false }; return { uid, name: dn(u), id: u.name, pw: "체험판" + rid().slice(-5) }; }); D.users = Object.fromEntries(Object.entries(D.allUsers).filter(([, u]) => u.active !== false)); Demo.save(); schedule(); return { done, failed: [] }; }
    try {
      if (!firebase.functions) await FB.loadScript("https://www.gstatic.com/firebasejs/10.12.5/firebase-functions-compat.js");
      return (await firebase.app().functions("asia-northeast3").httpsCallable("resetStaffPassword")({ uids })).data;
    } catch (e) { console.error(e); throw new Error(/not-found|internal|unavailable/.test(e.code || "") ? "임시 비밀번호를 만드는 서버 기능에 연결하지 못했어요. 서버 기능을 올렸는지 확인해 주세요." : e.message || "만들지 못했어요. 다시 해 주세요."); }
  },
  // 결재 상태 바꾸기: 저장하는 순간의 문서를 다시 읽고 판단해요 (둘이 동시에 눌러도 서로 덮어쓰지 않게). fn이 글자를 돌려주면 그 안내만 띄우고 멈춰요
  async apprTx(id, fn) {
    if (MODE !== "fb") { const a = D.approvals[id]; const p = a ? fn(a) : "문서를 찾을 수 없어요"; if (typeof p === "string") { toast(p); return false; } return Demo.patch("approvals", id, p); }
    const ref = FB.col("approvals").doc(id); let stop = "";
    const ok = await saved(FB.fs.runTransaction(async (tx) => { const s = await tx.get(ref); const p = s.exists ? fn({ ...s.data(), id }) : "문서를 찾을 수 없어요"; if (typeof p === "string") { stop = p; return; } tx.update(ref, clean(p)); }));
    if (stop) { toast(stop); return false; } return ok;
  },
  // 목록 칸에 하나 더하기, 빼기 (다른 사람이 동시에 바꾼 것을 지우지 않아요)
  arr(c, id, field, add, val, more) {
    if (MODE === "fb") { const V = firebase.firestore.FieldValue; return saved(FB.col(c).doc(id).update({ [field]: add ? V.arrayUnion(clean(val)) : V.arrayRemove(clean(val)), ...(more ? clean(more) : {}) })); }
    const l = (D[c][id] || {})[field] || []; const s = JSON.stringify(clean(val)); const rest = l.filter((v) => JSON.stringify(v) !== s); return Demo.patch(c, id, { [field]: add ? [...rest, val] : rest, ...(more || {}) });
  },
  // 알림 읽음 표시 (계정마다 work_reads/{uid})
  async reads(patch, replace) {
    if (MODE === "fb") { const ref = FB.fs.doc("work_reads/" + ME.uid); return (replace ? ref.set(patch) : ref.update(patch)).catch(() => ref.set({ allAt: 0, r: {} }, { merge: true }).then(() => ref.update(patch)).catch(() => {})); }
    try { localStorage.setItem(Demo.key + "-reads-" + ME.uid, JSON.stringify(NOTI.reads)); } catch (e) { /* 무시 */ }
  },
  async invite(id, data) {
    if (MODE === "fb") return saved(data ? FB.fs.doc("work_invites/" + id).set(clean(data)) : FB.fs.doc("work_invites/" + id).delete());
    if (data) D.invites[id] = { ...data, id }; else delete D.invites[id]; Demo.save(); schedule(); return true;
  },
};

// ── 체험판 예시 데이터 ── (이 저장소는 누구나 볼 수 있어서 모두 지어낸 이름과 내용이에요)
function seed() {
  const t = TODAY(); const now = Date.now(); const H = 3600e3;
  const users = {
    u1: { name: "한가온", role: "admin", title: "대표", dept: "경영지원" },
    u2: { name: "이새봄", role: "admin", title: "사원", dept: "경영지원" },
    u3: { name: "정다온", role: "staff", title: "매니저", dept: "인사동 홀", storeId: "pida" },
    u4: { name: "강한결", role: "staff", title: "팀장", dept: "북촌 주방", storeId: "bojagi" },
    u5: { name: "윤서율", role: "exec", title: "이사", dept: "경영지원" },
    u6: { name: "문아람", role: "staff", title: "사원", dept: "마켓", storeId: "market" },
    u7: { name: "고은솔", role: "guest", title: "예시디자인" },
  };
  Object.keys(users).forEach((k) => { users[k].uid = k; users[k].id = k; });
  const all = Object.keys(users).filter((k) => users[k].role !== "guest");
  const P = (id, name, color, members, fav, desc, open = false, ago = 1) => ({ id, name, color, members, fav, desc, open, owner: members[0], createdAt: now - 40 * 24 * H, lastAt: now - ago * H });
  const projects = {};
  [
    P("p2", "[공지] 전체 공지", COLORS[0], ["u1", "u2", "u3", "u4", "u5", "u6"], ["u2", "u1", "u3", "u4"], "모두가 보는 공지", true, 2),
    P("p9", "[업무방] 인사동 식당", COLORS[2], ["u1", "u2", "u3", "u5"], ["u3"], "예약, 홀, 주방 소식", true, 3),
    P("p11", "[업무방] 북촌 식당", COLORS[1], ["u1", "u2", "u4", "u5"], ["u4"], "단체 예약과 주방 소식", true, 9),
    P("p6", "[업무방] 마켓", COLORS[3], ["u2", "u4", "u6"], ["u6"], "발주와 진열", true, 20),
    P("p1", "[회계] 월말 정산", COLORS[5], ["u1", "u2", "u5"], ["u2"], "영수증과 정산 자료", false, 2),
    P("p4", "[기획] 봄 신메뉴", COLORS[6], ["u1", "u2", "u3", "u4"], [], "시식 일정과 레시피", false, 8),
    P("p7", "[협업] 선물세트 포장 디자인", COLORS[7], ["u1", "u2", "u3", "u6", "u7"], [], "시안을 함께 보는 방", false, 5),
    P("p3", "[회의] 리더 회의", COLORS[4], ["u1", "u2", "u4", "u5"], [], "회의록", false, 30),
  ].forEach((p) => { p.sid = { p6: "market", p9: "pida", p11: "bojagi" }[p.id] || "hq"; projects[p.id] = p; });
  const posts = {};
  const add = (projectId, kind, title, body, author, agoH, extra = {}) => { const id = "s" + Object.keys(posts).length; posts[id] = { id, projectId, sid: projects[projectId].sid, kind, title, body, author, at: now - agoH * H, pinned: false, comments: [], ...extra }; };
  const cm = (id, uid, text, agoH) => ({ id, uid, text, at: now - agoH * H });
  add("p2", "post", "연말 영업시간 안내", "12월 31일은 저녁 8시까지, 1월 1일은 모두 쉬어요.\n손님께 안내할 때 꼭 확인해 주세요.", "u1", 2, { must: true, pinned: true, checks: { u5: now - H } });
  add("p2", "event", "연말 모임", "장소는 북촌 식당이에요.", "u1", 6, { date: addDays(t, 5), time: "18:30" });
  add("p2", "post", "겨울 유니폼 신청", "사이즈를 댓글로 남겨 주세요.", "u2", 40, { comments: [cm("c1", "u3", "저는 M이요!", 30), cm("c2", "u4", "L로 부탁드려요", 28)] });
  add("p9", "post", "토요일 12시 단체 20명", "2층을 모두 써요. 한 분은 견과류를 못 드세요.", "u3", 3, { comments: [cm("c3", "u5", "@정다온 자리 배치도도 올려 주세요", 1)] });
  add("p9", "task", "인사동 오픈 점검", "문 열기 전에 하나씩 눌러 주세요.", "u5", 20, { status: "요청", prog: 0, assignee: "u3", due: t, prio: "보통", repeat: "day", todo: { a: { o: 1, t: "냉장고 온도 적기", d: 0 }, b: { o: 2, t: "예약 확인하기", d: 0 }, c: { o: 3, t: "화장실 점검", d: 0 }, d: { o: 4, t: "테이블 세팅", d: 0 } } });
  add("p9", "task", "2층 조명 수리 알아보기", "깜빡이는 등이 두 개예요.", "u1", 70, { status: "진행", prog: 50, assignee: "u3", due: addDays(t, -1), prio: "높음" });
  add("p11", "task", "들기름 발주", "다음 주 월요일 입고로 부탁해요.", "u5", 9, { status: "요청", assignee: "u4", due: t, prio: "긴급" });
  add("p11", "post", "새 접시가 들어왔어요", "선반 두 번째 칸에 정리해 두었어요.", "u4", 26);
  add("p6", "task", "선반 가격표 바꾸기", "", "u2", 50, { status: "완료", prog: 100, assignee: "u6", due: addDays(t, -1) });
  add("p6", "post", "이번 주 잘 나간 상품", "된장, 들기름, 쌀 순서예요.", "u6", 20);
  add("p1", "task", "법인카드 영수증 모으기", "매장마다 한 묶음으로 정리해 주세요.", "u5", 26, { status: "진행", prog: 30, assignee: "u2", due: t, prio: "보통", repeat: "month", repDay: Number(t.slice(8)), todo: { a: { o: 1, t: "인사동 식당", d: now - 5 * H, by: "u2" }, b: { o: 2, t: "북촌 식당", d: 0 }, c: { o: 3, t: "마켓", d: 0 } } });
  add("p1", "post", "영수증은 이렇게 올려 주세요", "사진 한 장에 영수증 하나씩, 글씨가 보이게 찍어 주세요.", "u2", 48);
  add("p4", "event", "신메뉴 시식", "세 가지를 준비해요.", "u4", 8, { date: addDays(t, 3), time: "15:00" });
  add("p4", "task", "레시피 표로 정리하기", "재료와 양을 적어 주세요.", "u1", 30, { status: "요청", assignee: "u4", due: addDays(t, 4) });
  add("p7", "post", "포장 시안 두 가지", "첫 번째는 보자기, 두 번째는 상자예요. 어느 쪽이 좋은지 댓글로 알려 주세요.", "u7", 5, { comments: [cm("c4", "u6", "저는 보자기가 좋아요", 4)] });
  add("p7", "task", "상세페이지 사진 찍기", "선물세트 세 종류", "u1", 20, { status: "진행", prog: 40, assignee: "u3", due: addDays(t, 3) });
  add("p3", "post", "이번 주 회의록", "1. 연말 영업시간\n2. 봄 신메뉴 시식\n3. 선물세트 일정", "u5", 30);
  const events = {};
  const ev = (title, date, scope, owner, time = "", memo = "", endDate = "") => { const id = "e" + Object.keys(events).length; events[id] = { id, title, date, endDate, time, scope, owner, memo, at: now, sid: (users[owner].storeId || "hq") }; };
  ev("월간 마감 회의", addDays(t, 2), "team", "u1", "15:00", "인사동 2층");
  ev("치과", addDays(t, 4), "personal", "u2", "11:00");
  ev("북촌 정기 휴무", addDays(t, 7), "team", "u4");
  ev("은행 방문", t, "personal", "u2", "10:00");
  ev("소방 점검", t, "team", "u3", "14:00", "인사동 식당");
  const approvals = {
    a1: { id: "a1", sid: "bojagi", formId: "expense", kind: "expense", type: "지출결의서", title: "주방 소모품 구입", data: { title: "주방 소모품 구입", name: "강한결", place: "보자기꽃밥", reason: "랩, 위생장갑, 세제를 샀어요." }, rows: [{ item: "위생장갑", qty: 10, price: 12000, supply: 120000, vat: 0, amount: 120000 }, { item: "랩", qty: 6, price: 15000, supply: 90000, vat: 0, amount: 90000 }, { item: "세제", qty: 4, price: 19000, supply: 76000, vat: 0, amount: 76000 }], amount: 286000, handlers: ["u2"], refs: [], author: "u4", at: now - 20 * H, status: "pending", line: [{ uid: "u2", status: "wait" }, { uid: "u1", status: "wait" }] },
    a2: { id: "a2", sid: "pida", formId: "leave", kind: "leave", type: "휴가 신청서", title: "연차 신청", data: { title: "연차 신청", name: "정다온", place: "꽃밥에피다", applyType: "신청", leaveType: "연차", from: addDays(t, 9), to: addDays(t, 10), reason: "개인 일정" }, rows: [], from: addDays(t, 9), to: addDays(t, 10), author: "u3", at: now - 48 * H, status: "approved", line: [{ uid: "u5", status: "ok", at: now - 40 * H }, { uid: "u1", status: "ok", at: now - 30 * H }] },
    a3: { id: "a3", sid: "hq", formId: "purchaseVat", kind: "purchase", type: "구매요청서 (공급가액·부가세 구분)", title: "인사동 카드단말기 교체", data: { title: "인사동 카드단말기 교체", name: "이새봄", place: "본사", vatMode: true, vatFixed: true, reason: "자주 멈춰서 바꾸려고 해요." }, rows: [{ item: "카드단말기", qty: 1, price: 320000, supply: 320000, vat: 32000, amount: 352000 }], amount: 352000, author: "u2", at: now - 5 * H, status: "pending", line: [{ uid: "u5", status: "ok", at: now - 3 * H, comment: "확인했습니다" }, { uid: "u1", status: "wait" }] },
    a4: { id: "a4", sid: "pida", formId: "expense", kind: "expense", type: "지출결의서 (합계 금액)", title: "2층 전등 교체", data: { title: "2층 전등 교체", name: "정다온", place: "꽃밥에피다", reason: "깜빡이는 등 두 개를 바꿔요." }, rows: [{ item: "LED 전등", qty: 2, price: 45000, supply: 90000, vat: 0, amount: 90000 }], amount: 90000, handlers: ["u2"], author: "u3", at: now - 70 * H, status: "rejected", line: [{ uid: "u5", status: "no", at: now - 60 * H, comment: "견적서를 붙여서 다시 올려 주세요" }] },
  };
  const msgs = {};
  const m = (room, uid, text, agoMin) => { const id = "m" + Object.keys(msgs).length; msgs[id] = { id, room, ...(room.startsWith("all:") ? { kind: "ws", sid: room.slice(4) } : { kind: "proj", projectId: room }), uid, text, at: now - agoMin * 60e3 }; };
  const rooms = { r1: { id: "r1", members: ["u1", "u2", "u4", "u5"], name: "", createdBy: "u1", at: now - 3 * 864e5, lastAt: now - 2 * 864e5, lastText: "", lastUid: "" } };
  const rm = (rid, uid, text, agoMin) => { const id = "m" + Object.keys(msgs).length; msgs[id] = { id, room: "r:" + rid, kind: "room", roomId: rid, uid, text, at: now - agoMin * 60e3 }; };
  rm("r1", "u4", "내일은 30분 늦게 도착해요.", 2 * 1440);
  rm("r1", "u1", "네, 천천히 오세요 😊", 2 * 1440 - 5);
  m("all:every", "u1", "오늘도 모두 수고 많으셨어요 😊", 200);
  m("p11", "u4", "대파가 거의 떨어졌어요. 내일 두 단 부탁드려요", 95);
  m("p11", "u5", "네, 주문할게요", 90);
  m("p9", "u3", "점심 예약 두 팀 더 들어왔어요", 60);
  m("p9", "u5", "좋아요. 2층도 열어 주세요", 55);
  m("p7", "u7", "시안 수정본은 내일 오전에 올릴게요", 90);
  // 매출 예시 (최근 40일)
  const sales = {}; let r = 7;
  const rnd = () => { r = (r * 9301 + 49297) % 233280; return r / 233280; };
  for (let i = 40; i >= 0; i--) {
    const d = addDays(t, -i); const dow = new Date(d + "T00:00:00").getDay(); const wk = dow === 0 || dow === 6 ? 1.35 : 1;
    [["pida", 1650000], ["bojagi", 1250000], ["market", 420000]].forEach(([sid, base]) => {
      if (i === 0 && sid === "market") return; // 오늘 아직 미입력 예시
      const total = Math.round((base * wk * (0.75 + rnd() * 0.5)) / 100) * 100;
      sales[sid + "|" + d] = { total, net: Math.round(total * 0.97 / 100) * 100, guests: sid === "market" ? 0 : Math.round(total / 21000) };
    });
  }
  Object.values(approvals).forEach((a) => { a.approvers = a.line.map((l) => l.uid); });
  const forms = { _line: { id: "_line", line: [{ uid: "u5", kind: "approve" }], handlers: ["u2"], refs: [], overseers: ["u1"], lock: true } };
  return { users, projects, posts, events, approvals, msgs, sales, rooms, forms };
}

// ─────────────────────────────────────────────
// 화면 상태
// ─────────────────────────────────────────────
const ui = {
  sideOpen: true, projView: (() => { try { return localStorage.getItem("gw-projView") || "grid"; } catch (e) { return "grid"; } })(), feedView: "list", feedFilter: "all", projTab: "feed", taskFilter: "all", taskScope: "mine", taskView: lsGet("gw-taskView", "list"),
  composeOpen: false, drafts: {}, attachs: {}, feedN: {}, calMonth: TODAY().slice(0, 7), calSel: TODAY(), calFilter: "all",
  apprTab: "todo", room: null, ws: "all", adminTab: "users", pop: null, salesDate: TODAY(), q: "", openComments: {},
};
const isMobile = () => window.matchMedia("(max-width: 760px)").matches;
const route = () => { const [name = "home", id = ""] = location.hash.replace(/^#\/?/, "").split("/"); return { name: name || "home", id: decodeURIComponent(id) }; };
const go = (h) => { location.hash = h; };

// 사람
const user = (uid) => D.users[uid] || (D.allUsers || {})[uid] || { name: "알 수 없음", uid }; // 사용 중지한 사람도 이름은 보여요
const dn = (u) => (u && (u.displayName || u.name)) || "알 수 없음"; // 표시 이름 (없으면 아이디)
const uName = (uid) => dn(user(uid));
const firstName = (n) => (/^[가-힣]{3}$/.test(n) ? n.slice(1) : n); // 홍길동 → 길동
const avText = (n) => { n = String(n || "?"); return /[가-힣]/.test(n) && n.length >= 3 ? n.slice(-2) : n.slice(0, 2); };
const avColor = (uid) => { let h = 0; String(uid).split("").forEach((c) => { h = (h * 31 + c.charCodeAt(0)) >>> 0; }); return AV_COLORS[h % AV_COLORS.length]; };
const avatar = (uid, cls = "") => `<span class="avatar ${cls}" style="background:${avColor(uid)}" title="${esc(uName(uid))}">${esc(avText(uName(uid)))}</span>`;
// 플로우에서 옮긴 글은 원래 쓴 사람 이름으로 보여요 (글 문서의 flow.author)
const flowBy = (x) => { const a = x && x.flow && x.flow.author; const n = a && typeof a === "object" ? a.name : a; return typeof n === "string" ? n.trim() : ""; };
const flowUser = (n) => Object.values(D.users).find((u) => dn(u) === n);
const byName = (x) => flowBy(x) || uName(x.author);
const byAvatar = (x, cls = "") => { const n = flowBy(x); if (!n) return avatar(x.author, cls); const u = flowUser(n); return u ? avatar(u.uid, cls) : `<span class="avatar ${cls}" style="background:${avColor(n)}" title="${esc(n)}">${esc(avText(n))}</span>`; };
const bodyOf = (x) => { const n = flowBy(x); const b = String(x.body || ""); if (!n) return b; const h = `작성자: ${n}`; return b.startsWith(h) && (b.length === h.length || b[h.length] === "\n") ? b.slice(h.length).replace(/^\n+/, "") : b; };
const storeName = (sid) => ((CFG.stores || []).find((s) => s.id === sid) || {}).name || "";
const roleText = (u) => (u.role === "guest" ? ["외부", u.title].filter(Boolean).join(" · ") : [u.title || ROLE_L[u.role] || "", u.dept || storeName(u.storeId)].filter(Boolean).join(" · "));
const isRealAdmin = () => ME && ME.role === "admin";
// ── 사업장(공유 범위) ──
// 관리자·임원은 모든 사업장을 보고, 직원은 자기 사업장 것만 봐요. 서버(Firebase 규칙)에서도 똑같이 막아요.
const HQ = { id: "hq", name: "본사", sub: "관리자·임원만" };
const EVERY = { id: "every", name: "전 사업장 공통", sub: "모든 직원" };
const WS_LIST = () => [EVERY, HQ, ...(CFG.stores || [])];
const wsName = (sid) => (WS_LIST().find((w) => w.id === (sid || "hq")) || { name: sid }).name;
const myWs = () => (isAdmin() ? ui.ws : ME.storeId || "none"); // "all" | 사업장 id
// "전 사업장 공통" 공간(공지 등)은 모든 직원이 봐요
// 사업장으로 나뉘는 것(사업장 일정·전체방·매출)
const wsOK = (sid) => { sid = sid || "hq"; return sid === "every" || (isAdmin() ? ui.ws === "all" || sid === ui.ws : sid === ME.storeId); };
const isMember = (p) => !!p && (p.members || []).includes(ME.uid);
// 프로젝트 관리자: 만든 사람 + 지정된 관리자 (회사 관리자 계정은 모든 프로젝트에서 관리자)
const isMgrOf = (p, uid) => !!p && (p.owner === uid || (p.managers || []).includes(uid));
const isManager = (p) => !!p && !isGuest() && (isMgrOf(p, ME.uid) || isRealAdmin());
// 프로젝트는 사업장과 상관없이 구성원이 봐요. 결재는 기안자·결재자가 봐요.
const SEE = {
  projects: (p) => isMember(p) || (p.open && !isGuest()) || isAdmin(),
  posts: (x) => isMember(D.projects[x.projectId]),
  events: (e) => (e.scope === "personal" ? e.owner === ME.uid : wsOK(e.sid)),
  approvals: (a) => isAdmin() || a.author === ME.uid || (a.line || []).some((l) => l.uid === ME.uid) || [...(a.approvers || []), ...(a.refs || []), ...(a.handlers || [])].includes(ME.uid),
  msgs: (m) => (m.kind === "room" ? !!D.rooms[m.roomId] && (D.rooms[m.roomId].members || []).includes(ME.uid) : m.projectId ? isMember(D.projects[m.projectId]) : wsOK(m.sid)),
  rooms: (r) => (r.members || []).includes(ME.uid),
  forms: () => !isGuest(),
};
const vis = (c) => Object.values(D[c]).filter(SEE[c]);
const canJoin = (u, sid) => sid === "every" || u.role !== "staff" || u.storeId === sid;
const roomSid = (room) => (room.startsWith("all:") ? room.slice(4) : null);
const newSid = (chosen) => (isAdmin() ? chosen || (ui.ws !== "all" ? ui.ws : "hq") : ME.storeId);
// 함께 일할 수 있는 사람: 같은 사업장 직원 + 관리자·임원
const peopleFor = (sid) => Object.values(D.users).filter((u) => u.active !== false && (u.role !== "staff" || sid === "every" || isAdmin() && (sid === "all" || !sid) || u.storeId === sid)).sort((a, b) => dn(a).localeCompare(dn(b), "ko"));
const wsSelect = (name, val, withAll) => `<select name="${name}" ${name === "ws" ? 'data-act-change="setWs"' : ""} class="input">${withAll ? `<option value="all" ${val === "all" ? "selected" : ""}>전체 사업장</option>` : ""}${WS_LIST().map((w) => `<option value="${w.id}" ${val === w.id ? "selected" : ""}>${esc(w.name)}${w.sub ? " · " + esc(w.sub) : ""}</option>`).join("")}</select>`;
const isAdmin = () => ME && (ME.role === "admin" || ME.role === "exec");
// 외부(거래처) 계정: 초대받은 프로젝트와 그 채팅만 볼 수 있어요
const isGuest = () => ME && ME.role === "guest";
const GUEST_PAGES = ["projects", "project", "chat", "more", "search", "join"];

// 프로젝트
const myProjects = () => vis("projects").filter((p) => (p.members || []).includes(ME.uid));
const isFav = (p) => (p.fav || []).includes(ME.uid);
const canSee = (p) => p && ((p.members || []).includes(ME.uid) || p.open || isAdmin());
const projPosts = (pid) => vis("posts").filter((x) => x.projectId === pid).sort((a, b) => b.at - a.at);
// 한 번 그리는 동안 여러 번 쓰는 계산은 한 번만 해요 (글이 많아도 빠르게)
let RC = null; const once = (k, f) => (RC ? (k in RC ? RC[k] : (RC[k] = f())) : f());
const visiblePosts = () => once("vp", () => { const mine = new Set(myProjects().map((p) => p.id)); return vis("posts").filter((x) => mine.has(x.projectId)); }).slice();

// 일정 (개인 일정은 본인만, 프로젝트 일정은 참여한 프로젝트만)
function allEvents() {
  const list = vis("events").filter((e) => e.scope === "team" || e.owner === ME.uid).map((e) => ({ ...e, src: "cal" }));
  visiblePosts().filter((x) => x.kind === "event" && x.date).forEach((x) => {
    const p = D.projects[x.projectId];
    list.push({ id: x.id, title: x.title, date: x.date, endDate: "", time: x.time || "", scope: "team", owner: x.author, memo: x.body, src: "post", projectId: x.projectId, color: p && p.color });
  });
  return list;
}
const eventsOn = (list, day) => list.filter((e) => e.date <= day && day <= (e.endDate || e.date)).sort((a, b) => (a.time || "99").localeCompare(b.time || "99"));

// 전자결재
const curStep = (a) => (a.status === "pending" ? (a.line || []).findIndex((s) => s.status === "wait") : -1);
const myTurn = (a) => { const i = curStep(a); return i >= 0 && a.line[i].uid === ME.uid; };
const APPR_ST = { pending: ["진행중", "accent"], approved: ["승인", "good"], rejected: ["반려", "bad"], withdrawn: ["회수", "gray"] };

// 매출
// 매출은 관리자·임원은 모든 매장(사업장을 고르면 그 매장만), 직원은 자기 매장만
const salesStores = () => (CFG.stores || []).filter((st) => (isAdmin() ? ["all", "hq", "every"].includes(ui.ws) || ui.ws === st.id : st.id === ME.storeId));
const daySales = (date) => salesStores().map((st) => ({ ...st, v: D.sales[st.id + "|" + date] || null }));
const dayTotal = (date) => daySales(date).reduce((a, s) => a + (s.v ? s.v.total : 0), 0);

// ─────────────────────────────────────────────
// 그리기
// ─────────────────────────────────────────────
const app = $("#app");
let rafId = 0;
let composing = false, lateDraw = false; // 한글을 조합하는 중에 화면을 다시 그리면 글자가 깨져서, 다 쓴 뒤에 그려요
function schedule() { if (composing) { lateDraw = true; return; } cancelAnimationFrame(rafId); rafId = requestAnimationFrame(render); }
const composeEnd = () => { composing = false; if (lateDraw) { lateDraw = false; schedule(); } };
document.addEventListener("compositionstart", () => { composing = true; });
document.addEventListener("compositionend", composeEnd);
document.addEventListener("focusout", () => { if (composing) composeEnd(); });
// 쓰던 글은 프로젝트마다 따로, 이 기기에 저장해 둬요 (올리면 지워져요)
const draftKey = () => "gw-drafts-" + (MODE || "") + "-" + ME.uid;
function loadDrafts() { const d = lsGet(draftKey(), {}); const min = Date.now() - 14 * 864e5; ui.drafts = Object.fromEntries(Object.entries(d || {}).filter(([, v]) => v && v.at > min)); ui.attachs = {}; ui.composeOpen = false; }
const draftOf = (pid) => ui.drafts[pid] || (ui.drafts[pid] = {});
const hasDraft = (pid) => { const d = ui.drafts[pid]; return !!(d && (d.title || d.body || d.todo)) || !!(ui.attachs[pid] || []).length; };
function saveDrafts() { clearTimeout(saveDrafts.t); saveDrafts.t = setTimeout(() => { if (ME) lsSet(draftKey(), Object.fromEntries(Object.entries(ui.drafts).filter(([k, v]) => k !== "_quick" && v && (v.title || v.body || v.todo)))); }, 400); }
let lastHash = null;
// ─────────────────────────────────────────────
// 알림: 내가 구성원인 프로젝트의 새 글·댓글 (내가 쓴 것 제외)
// 읽음 표시는 계정마다 저장돼서 PC·휴대폰 어디서 봐도 같아요.
// ─────────────────────────────────────────────
const NOTI = { reads: null, known: null, ready: false, pill: 0, tab: "unread", filter: "" };
const mentionsMe = (t) => { t = String(t || ""); return t.includes("@" + dn(ME)) || t.includes("@" + ME.name) || (firstName(dn(ME)) !== dn(ME) && t.includes("@" + firstName(dn(ME)))); };
const notiItems = () => once("ni", notiItems0).slice();
function notiItems0() {
  const items = []; const since = Date.now() - 30 * 864e5;
  visiblePosts().forEach((x) => {
    if (x.author !== ME.uid && x.at > since) items.push({ key: "p_" + x.id, at: x.at, uid: x.author, x, must: !!x.must, pid: x.projectId, postId: x.id, what: x.kind === "task" ? "업무" : x.kind === "event" ? "일정" : "글", text: x.title || x.body || "", mine: false, mention: mentionsMe(`${x.title} ${x.body}`) || (x.kind === "task" && x.assignee === ME.uid) });
    (x.comments || []).forEach((c) => { if (c.uid !== ME.uid && c.at > since) items.push({ key: "c_" + c.id, at: c.at, uid: c.uid, pid: x.projectId, postId: x.id, what: "댓글", text: c.text, mine: x.author === ME.uid, mention: mentionsMe(c.text) }); });
  });
  vis("msgs").forEach((m) => { if (m.uid !== ME.uid && m.at > since && mentionsMe(m.text)) items.push({ key: "m_" + m.id, at: m.at, uid: m.uid, pid: m.projectId || "", room: m.room, what: "채팅 멘션", text: m.text, mine: false, mention: true }); });
  return items.sort((a, b) => b.at - a.at);
}
const isRead = (it) => !NOTI.reads || it.at <= (NOTI.reads.allAt || 0) || !!(NOTI.reads.r || {})[it.key];
const unreadItems = () => notiItems().filter((it) => !isRead(it));
const unreadByProject = () => { const m = {}; unreadItems().forEach((it) => { if (it.pid && !it.room) m[it.pid] = (m[it.pid] || 0) + 1; }); return m; };
function markRead(keys) {
  keys = keys.filter((k) => !(NOTI.reads.r || {})[k]); if (!keys.length) return;
  const now = Date.now(); NOTI.reads.r = { ...(NOTI.reads.r || {}) }; keys.forEach((k) => { NOTI.reads.r[k] = now; });
  Store.reads(Object.fromEntries(keys.map((k) => ["r." + k, now])));
}
function markAllRead() { const keep = {}; ["bm", "favForms", "myLine", "awDrafts"].forEach((k) => { if (NOTI.reads && NOTI.reads[k] !== undefined) keep[k] = NOTI.reads[k]; }); NOTI.reads = { allAt: Date.now(), r: {}, ...keep }; Store.reads(clean(NOTI.reads), true); }
// 새로 들어온 알림: "새 글 업데이트" 표시 + PC·휴대폰 알림창
function checkNew() {
  if (!ME || !NOTI.reads) return;
  const items = unreadItems(); const keys = new Set(items.map((it) => it.key));
  if (NOTI.ready && NOTI.known) {
    const fresh = items.filter((it) => !NOTI.known.has(it.key) && Date.now() - it.at < 10 * 60e3);
    if (fresh.length) { NOTI.pill += fresh.length; fresh.slice(0, 3).forEach(osNotify); }
  }
  NOTI.known = keys;
}
// ── 앱을 닫아도 오는 알림(푸시): 이 기기를 등록해 두면 서버(Cloud Functions)가 보내요 ──
const PUSH = { on: false, token: null };
async function enablePush(ask) {
  if (MODE !== "fb" || !CFG.vapidKey || !("serviceWorker" in navigator) || !("Notification" in window)) return false;
  try {
    if (ask && Notification.permission === "default") await Notification.requestPermission();
    if (Notification.permission !== "granted") return false;
    if (!firebase.messaging) await FB.loadScript("https://www.gstatic.com/firebasejs/10.12.5/firebase-messaging-compat.js");
    if (!(await firebase.messaging.isSupported())) return false;
    const reg = await navigator.serviceWorker.register("sw.js"); await navigator.serviceWorker.ready;
    const token = await firebase.messaging().getToken({ vapidKey: CFG.vapidKey, serviceWorkerRegistration: reg });
    if (!token) return false;
    await FB.fs.doc("work_tokens/" + ME.uid).set({ list: firebase.firestore.FieldValue.arrayUnion(token), at: Date.now() }, { merge: true });
    Object.assign(PUSH, { on: true, token }); schedule(); return true;
  } catch (e) { console.warn("push", e); return false; }
}
async function disablePush() { // 로그아웃하면 이 기기로는 더 이상 안 와요
  if (!PUSH.token || MODE !== "fb") return;
  try { await FB.fs.doc("work_tokens/" + ME.uid).update({ list: firebase.firestore.FieldValue.arrayRemove(PUSH.token) }); } catch (e) { /* 무시 */ }
  Object.assign(PUSH, { on: false, token: null });
}
// ── 파일 첨부 (Firebase Storage: work_files/{프로젝트}/{글}/{파일}) ──
const MAX_FILE = 50 * 1024 * 1024; // 파일 하나 50MB까지
const fsize = (n) => (n >= 1048576 ? (n / 1048576).toFixed(1) + "MB" : Math.max(1, Math.round(n / 1024)) + "KB");
const isImg = (f) => /^image\//.test(f.type || "") || /\.(png|jpe?g|gif|webp|heic)$/i.test(f.name || "");
const fileIc = (f) => (isImg(f) ? "🖼️" : /pdf/i.test(f.type || f.name) ? "📕" : /sheet|excel|xlsx?$|csv$/i.test(f.type + f.name) ? "📗" : /word|docx?$|hwp/i.test(f.type + f.name) ? "📘" : /zip|rar|7z/i.test(f.type + f.name) ? "🗜️" : "📄");
async function storageApi() {
  if (!firebase.storage) await FB.loadScript("https://www.gstatic.com/firebasejs/10.12.5/firebase-storage-compat.js");
  return firebase.storage();
}
const dropFiles = (fs) => { if (MODE === "fb") (fs || []).forEach((f) => { if (f.path) storageApi().then((st) => st.ref(f.path).delete()).catch(() => {}); }); };
async function uploadFiles(pid, postId, files, onProgress) {
  const out = []; let done = 0; const total = files.reduce((a, f) => a + f.size, 0) || 1;
  for (const f of files) {
    if (MODE !== "fb") { out.push({ name: f.name, size: f.size, type: f.type, url: URL.createObjectURL(f), path: "" }); continue; } // 체험판: 이 화면에서만
    const st = await storageApi();
    const safe = f.name.replace(/[\\/#?[\]*]/g, "_").slice(-120);
    const path = `work_files/${pid}/${postId}/${Date.now().toString(36)}_${safe}`;
    const task = st.ref(path).put(f, { contentType: f.type || "application/octet-stream", customMetadata: { name: f.name, by: ME.uid } });
    await new Promise((res, rej) => task.on("state_changed", (snap) => onProgress && onProgress(Math.round(((done + snap.bytesTransferred) / total) * 100)), rej, res));
    done += f.size;
    out.push({ name: f.name, size: f.size, type: f.type || "", path, url: await task.snapshot.ref.getDownloadURL() });
  }
  return out;
}
function filesView(files) {
  if (!files || !files.length) return "";
  const imgs = files.filter(isImg), docs = files.filter((f) => !isImg(f));
  return `${imgs.length ? `<div class="att-imgs">${imgs.map((f) => `<a href="${esc(f.url)}" target="_blank" rel="noopener"><img src="${esc(f.url)}" alt="${esc(f.name)}" loading="lazy"></a>`).join("")}</div>` : ""}
    ${docs.map((f) => `<a class="att" href="${esc(f.url)}" target="_blank" rel="noopener" download="${esc(f.name)}"><span class="ai">${fileIc(f)}</span><span class="grow ellipsis">${esc(f.name)}</span><span class="muted" style="font-size:12px">${fsize(f.size || 0)}</span><span class="muted" style="font-size:12px">받기</span></a>`).join("")}`;
}
function osNotify(it) {
  if (PUSH.on) return; // 푸시가 켜져 있으면 서버가 보내는 알림으로 충분해요
  try {
    if (!("Notification" in window) || Notification.permission !== "granted") return;
    const p = D.projects[it.pid] || {}; const title = p.name || CFG.appName;
    const body = `${uName(it.uid)}님의 ${it.what} 등록\n${String(it.text).slice(0, 80)}`; const url = `${location.pathname}#/project/${it.pid}`;
    const opt = { body, icon: "icon-192.png", badge: "icon-192.png", tag: it.key, data: { url } };
    if (navigator.serviceWorker && navigator.serviceWorker.controller) navigator.serviceWorker.ready.then((r) => r.showNotification(title, opt)).catch(() => {});
    else { const n = new Notification(title, opt); n.onclick = () => { window.focus(); location.hash = `#/project/${it.pid}`; n.close(); }; }
  } catch (e) { /* 알림을 못 띄우는 기기 */ }
}
function notiPanel() {
  const all = notiItems(); const un = all.filter((it) => !isRead(it));
  let list = NOTI.tab === "unread" ? un : all;
  if (NOTI.filter === "mention") list = list.filter((it) => it.mention); else if (NOTI.filter === "mine") list = list.filter((it) => it.mine);
  const appr = vis("approvals").filter((a) => myTurn(a) || myHandle(a));
  const perm = "Notification" in window ? Notification.permission : "unsupported";
  return `<div class="card dropdown noti">
    <div class="row" style="padding:4px 8px 0"><b style="font-size:17px" class="grow">알림</b>${un.length ? `<button class="link" data-act="readAll">모두읽음</button>` : ""}</div>
    <div class="tabs" style="margin:6px 4px 8px"><button class="${NOTI.tab === "unread" ? "on" : ""}" data-act="notiTab" data-v="unread">미확인 ${un.length || ""}</button><button class="${NOTI.tab === "all" ? "on" : ""}" data-act="notiTab" data-v="all">전체</button></div>
    <div class="row" style="gap:6px;padding:0 6px 8px;flex-wrap:wrap">${[["mention", "나를 언급"], ["mine", "내 게시물"]].map(([k, l]) => `<button class="chip ${NOTI.filter === k ? "accent" : ""}" style="cursor:pointer" data-act="notiFilter" data-v="${k}">${l}</button>`).join("")}</div>
    <div class="noti-list">
      ${(NOTI.filter ? [] : appr).map((a) => `<a class="noti-it unread" href="#/approval" data-act="openAppr" data-id="${a.id}"><span class="avatar" style="background:#1aa37a">결재</span><div class="grow"><div class="t">${myHandle(a) ? "전자결재 · 확인할 문서" : "전자결재 · 내 차례"}</div><div class="s"><b>${esc(uName(a.author))}</b>님의 ${esc(a.type)}</div><div class="x">${esc(a.title)}</div></div></a>`).join("")}
      ${list.slice(0, 80).map((it) => `<a class="noti-it ${isRead(it) ? "" : "unread"}" href="#/project/${it.pid}" data-act="openNoti" data-key="${it.key}" data-pid="${it.pid}" data-post="${it.postId || ""}" data-room="${esc(it.room || "")}">${avatar(it.uid)}<div class="grow"><div class="t ellipsis">${esc(it.room ? roomName(it.room) : (D.projects[it.pid] || {}).name || "")}</div><div class="s">${esc(uName(it.uid))}${it.room ? "님이 채팅에서 언급했어요" : `님의 ${it.what} 등록`}${it.mention ? ' <span class="chip accent" style="font-size:10.5px;padding:0 6px">나</span>' : ""}</div><div class="x">${esc(String(it.text).slice(0, 90))}</div></div><span class="muted" style="font-size:11.5px;white-space:nowrap">${ago(it.at)}</span></a>`).join("") || (appr.length ? "" : `<div class="empty">${NOTI.tab === "unread" ? "새 알림이 없어요" : "알림이 없어요"}</div>`)}
    </div>
    ${perm === "default" || (perm === "granted" && CFG.vapidKey && MODE === "fb" && !PUSH.on) ? `<button class="btn sm" style="margin:8px 6px 4px;width:calc(100% - 12px);justify-content:center" data-act="osPerm">🔔 이 기기에서 알림 받기${CFG.vapidKey ? " (앱을 닫아도)" : ""}</button>` : perm === "denied" ? `<p class="muted" style="font-size:12px;margin:8px 8px 2px">이 기기에서 알림이 꺼져 있어요. 브라우저(또는 휴대폰) 설정에서 이 사이트 알림을 허용해 주세요.</p>` : PUSH.on ? `<p class="muted" style="font-size:12px;margin:8px 8px 2px">✅ 이 기기로 알림이 와요 (앱을 닫아도)</p>` : ""}
  </div>`;
}
const ago = (ts) => { const m = Math.floor((Date.now() - ts) / 60e3); if (m < 1) return "방금 전"; if (m < 60) return `${m}분 전`; const h = Math.floor(m / 60); if (h < 24) return `${h}시간 전`; const d = Math.floor(h / 24); return d < 7 ? `${d}일 전` : fmtDate(ymd(new Date(ts))); };

function render() { RC = {}; try { render0(); } finally { RC = null; } }
function render0() {
  if (ME && NOTI.reads) {
    // 프로젝트를 열어 보면 그 프로젝트 알림은 읽음
    const rr = route(); if (rr.name === "project" && isMember(D.projects[rr.id])) markRead(unreadItems().filter((it) => it.pid === rr.id && !it.room).map((it) => it.key));
    if (rr.name === "chat" && ui.room && !document.hidden) markChatSeen(ui.room);
    checkNew();
  }
  if (!ME) { app.innerHTML = route().name === "join" ? joinView(route().id) : authReady ? loginView() : '<div class="boot">불러오는 중…</div>'; syncWorklog(); return; }
  if (mustPw()) { if (!$("#pwForce", app)) { modalRoot.innerHTML = ""; app.innerHTML = pwForceView(); } syncWorklog(); return; }
  const r = route();
  // 다시 그려도 입력 중인 글자·커서가 사라지지 않게
  const act = document.activeElement; const focusId = act && act.id && app.contains(act) ? act.id : null;
  const sel = focusId && act.selectionStart != null ? [act.selectionStart, act.selectionEnd] : null;
  const vals = {}; $$("input[id],textarea[id],select[id]", app).forEach((el) => { if (el.type !== "checkbox") vals[el.id] = el.value; });
  const content = $(".content", app); const sc = content ? content.scrollTop : 0; const wsc = window.scrollY;
  // 채팅: 지난 대화를 올려 보는 중이면 새 메시지가 와도 보던 자리를 지켜요
  const cm = $(".chat-msgs", app); const cs = cm && { room: cm.dataset.room, top: cm.scrollTop, end: cm.scrollHeight - cm.scrollTop - cm.clientHeight < 80, n: cm.dataset.n };
  const lists = {}; [".chat-list", ".noti-list"].forEach((k) => { const e = $(k, app); if (e) lists[k] = e.scrollTop; });
  app.innerHTML = shell(r);
  Object.entries(lists).forEach(([k, v]) => { const e = $(k, app); if (e) e.scrollTop = v; });
  const same = lastHash === location.hash; lastHash = location.hash;
  Object.entries(vals).forEach(([id, v]) => { const el = document.getElementById(id); if (el && same && !el.dataset.fresh) el.value = v; });
  if (focusId) { const el = document.getElementById(focusId); if (el) { el.focus(); if (sel && el.setSelectionRange) try { el.setSelectionRange(...sel); } catch (e) { /* 무시 */ } } }
  if (same) { const c = $(".content", app); if (c) c.scrollTop = sc; window.scrollTo(0, wsc); } else { window.scrollTo(0, 0); }
  const msgsEl = $(".chat-msgs", app);
  if (msgsEl) {
    const keep = cs && cs.room === msgsEl.dataset.room && !cs.end && !ui.chatEnd; msgsEl.scrollTop = keep ? cs.top : msgsEl.scrollHeight; ui.chatEnd = false;
    if (keep && Number(msgsEl.dataset.n) > Number(cs.n)) ui.chatNew = msgsEl.dataset.room; else if (!keep) ui.chatNew = null;
    const nb = $("#chatNew", app); if (nb) nb.hidden = ui.chatNew !== msgsEl.dataset.room;
    if (!keep) $$("img", msgsEl).forEach((im) => { im.onload = () => { if (msgsEl.scrollHeight - msgsEl.scrollTop - msgsEl.clientHeight < 400) msgsEl.scrollTop = msgsEl.scrollHeight; }; });
    if (ui.scrollMsg) { const t = document.getElementById("msg-" + ui.scrollMsg); ui.scrollMsg = null; if (t) { t.scrollIntoView({ block: "center" }); t.classList.add("flash"); } }
  }
  attDraw();
  if (ui.modalPost) { const m = document.getElementById("post-modal"); const x = D.posts[ui.modalPost]; if (m && x) { const ae = document.activeElement; const fid = ae && m.contains(ae) && ae.id; const kv = $$("input[id],textarea[id]", m).filter((e) => e.type !== "checkbox" && e.type !== "file").map((e) => [e.id, e.value]); m.innerHTML = postView(x); kv.forEach(([id, v]) => { const el = document.getElementById(id); if (el && v) el.value = v; }); const fe = fid && document.getElementById(fid); if (fe) fe.focus(); attDraw(); } else if (!m) ui.modalPost = null; else if (!x) closeModal(); }
  if (ui.scrollPost) { const t = document.getElementById("post-" + ui.scrollPost); ui.scrollPost = null; if (t) { t.scrollIntoView({ block: "center" }); t.classList.add("flash"); } }
  syncWorklog();
}

const NAV = [
  { k: "home", t: "홈", i: "home", h: "#/" },
  { k: "projects", t: "프로젝트", i: "folder", h: "#/projects" },
  { k: "worklog", t: "업무일지", i: "book", h: "#/worklog" },
  { k: "sales", t: "매출", i: "sales", h: "#/sales" },
  { k: "calendar", t: "캘린더", i: "cal", h: "#/calendar" },
  { k: "approval", t: "전자결재", i: "appr", h: "#/approval" },
  { k: "chat", t: "채팅", i: "chat", h: "#/chat" },
];
const TITLES = { admin: "직원 관리", join: "가입", home: "홈", projects: "내 프로젝트", project: "프로젝트", tasks: "전체 업무", saved: "내 보관함", mentions: "나를 언급한 글", files: "전체 파일", sales: "금일 매출", calendar: "캘린더", approval: "전자결재", chat: "채팅", more: "더보기", search: "검색", worklog: "업무일지" };
const worklogLink = (cls, inner) => (isGuest() ? "" : `<a class="${cls}" href="#/worklog">${inner}</a>`);
const navOn = (k, r) => (r.name === k || (k === "projects" && r.name === "project") ? "on" : "");

function shell(r) {
  const apprCount = vis("approvals").filter(myTurn).length;
  const unreadN = NOTI.reads ? unreadItems().length : 0; const notifCount = apprCount + unreadN;
  const proj = r.name === "project" ? D.projects[r.id] : null;
  const mTitle = proj ? proj.name : r.name === "chat" && ui.room && isMobile() ? roomName(ui.room) : TITLES[r.name] || CFG.appName;
  const mBack = !!proj || (r.name === "chat" && ui.room && isMobile());
  const nav = isGuest() ? NAV.filter((n) => ["projects", "chat"].includes(n.k)) : NAV;
  const mnav = isGuest() ? [NAV[1], NAV[6], { k: "more", t: "더보기", i: "more", h: "#/more" }] : [NAV[0], NAV[1], NAV[2], NAV[6], { k: "more", t: "더보기", i: "more", h: "#/more" }];
  const chatN = NOTI.reads ? chatUnreadTotal() : 0;
  return `
  <div class="shell ${r.name === "chat" && ui.room && isMobile() ? "chatting " : ""}${(r.name === "worklog" ? ui.wlSide : ui.sideOpen) ? "" : "side-closed"}">
    <nav class="rail">
      <a class="rail-logo" href="#/" title="${esc(CFG.appName)}"><img src="icon-192.png" alt=""></a>
      ${nav.map((n) => `<a href="${n.h}" class="${navOn(n.k, r)}">${ic(n.i)}<span>${n.t}</span>${n.k === "approval" && apprCount ? `<span class="badge" style="top:4px;right:8px">${apprCount}</span>` : n.k === "projects" && unreadN ? `<span class="badge" style="top:4px;right:8px">${unreadN > 99 ? "99+" : unreadN}</span>` : n.k === "chat" && chatN ? `<span class="badge" style="top:4px;right:8px">${chatN > 99 ? "99+" : chatN}</span>` : ""}</a>`).join("")}
      <span class="spacer"></span>
      <a href="#/" data-act="logout" title="로그아웃">${ic("out")}<span>로그아웃</span></a>
    </nav>
    <aside class="side">${sideView(r)}</aside>
    <div class="main">
      <header class="topbar">
        <button class="icon-btn" data-act="toggleSide" title="메뉴 접기/펴기">${ic("side")}</button>
        <form class="search" data-form="search">${ic("search")}<input id="q" name="q" placeholder="글, 채팅, 파일, 사람 검색" value="${esc(ui.q)}" autocomplete="off"></form>
        ${isGuest() ? "" : `<button class="btn sm mk-btn" data-act="quickNew">${ic("plus")} 만들기</button>`}
        <button class="icon-btn" data-act="pop" data-pop="notif" title="알림">${ic("bell")}${notifCount ? `<span class="badge">${notifCount}</span>` : ""}</button>
        <button class="me-chip" data-act="pop" data-pop="me">${avatar(ME.uid, "sm")}<b style="font-size:14px">${esc(dn(ME))}</b><span class="ver">v${esc(CFG.version)}</span></button>
      </header>
      <header class="mtop">
        ${mBack ? `<button class="icon-btn back" aria-label="뒤로" data-act="mback">${ic("back")}</button>` : ""}
        <h1>${esc(mTitle)}</h1>
        <button class="icon-btn" aria-label="검색" data-act="go" data-h="#/search">${ic("search")}</button>
        <button class="icon-btn" aria-label="알림" data-act="pop" data-pop="notif">${ic("bell")}${notifCount ? `<span class="badge">${notifCount}</span>` : ""}</button>
        <button class="icon-btn" aria-label="내 메뉴" data-act="pop" data-pop="me">${avatar(ME.uid, "sm")}</button>
      </header>
      ${ui.pop ? popView() : ""}
      ${NOTI.pill ? `<button class="new-pill" data-act="pillClick">↑ 새 글 업데이트</button>` : ""}
      <div class="content">${MODE === "demo" ? `<div class="demo-bar">체험판이에요. 데이터는 이 브라우저에만 저장되고 다른 사람과 공유되지 않아요. <button class="link" data-act="logout">로그인 화면으로</button></div>` : ""}${blockedNote()}${pageView(r)}</div>
    </div>
  </div>
  ${isMobile() && !isGuest() && (["home", "projects", "tasks"].includes(r.name) || (proj && isMember(proj))) && !(proj && ui.composeOpen) ? `<button class="fab" data-act="quickNew" data-id="${proj ? proj.id : ""}" title="만들기">${ic("plus")}</button>` : ""}
  <nav class="mnav" style="grid-template-columns:repeat(${mnav.length},1fr)">
    ${mnav.map((n) => `<a href="${n.h}" class="${navOn(n.k, r) || (n.k === "more" && ["approval", "tasks", "more", "calendar", "admin", "sales", "mentions", "saved", "files", "search"].includes(r.name) ? "on" : "")}">${ic(n.i)}<span>${n.t}</span>${n.k === "more" && apprCount ? `<span class="badge">${apprCount}</span>` : n.k === "chat" && chatN ? `<span class="badge">${chatN > 99 ? "99+" : chatN}</span>` : n.k === "projects" && unreadN ? `<span class="badge">${unreadN > 99 ? "99+" : unreadN}</span>` : ""}</a>`).join("")}
  </nav>`;
}

// ── 업무일지: 꽃밥워크 안에 그대로 띄워요 ──
// 화면을 다시 그릴 때마다 새로 불러오지 않도록 iframe은 #app 밖에 한 번만 만들고 위치만 맞춰요.
function worklogView() {
  if (MODE === "demo") return `<div class="empty" style="padding:60px 10px">체험판에서는 업무일지를 열 수 없어요.<br>실제 계정으로 로그인하면 이 자리에 업무일지가 바로 보여요.</div>`;
  return `<div class="wl-ph"></div>`;
}
let wlHost = null, wlTimer = null;
const wlAllowed = () => ME && MODE === "fb" && !isGuest() && !mustPw();
function wlMake() {
  if (wlHost || !wlAllowed()) return;
  wlHost = document.createElement("div"); wlHost.id = "wl-host";
  wlHost.innerHTML = `<iframe src="${esc(CFG.worklogUrl || "worklog/")}?embed=1&v=${esc(CFG.version)}" title="업무일지" allow="clipboard-write"></iframe>`;
  document.body.insertBefore(wlHost, $("#modal-root"));
  syncWorklog();
}
function syncWorklog() {
  if (!wlAllowed()) { clearTimeout(wlTimer); wlTimer = null; if (wlHost) { wlHost.remove(); wlHost = null; } document.documentElement.classList.remove("wl-on"); return; }
  const on = route().name === "worklog";
  // 로그인 후 몇 초 뒤 미리 불러 두면 업무일지 탭이 바로 열려요
  if (!wlHost) { if (on) wlMake(); else if (!wlTimer) wlTimer = setTimeout(wlMake, 4000); if (!wlHost) return; }
  document.documentElement.classList.toggle("wl-on", on);
  const vis = (sel) => { const el = $(sel, app); return el && getComputedStyle(el).display !== "none" ? el.getBoundingClientRect() : null; };
  const head = vis(".mtop") || vis(".topbar"); const nav = vis(".mnav"); const c = $(".content", app);
  const top = head ? head.bottom : 0; const bottom = nav ? nav.top : window.innerHeight;
  const left = isMobile() || !c ? 0 : c.getBoundingClientRect().left;
  Object.assign(wlHost.style, { visibility: on ? "visible" : "hidden", top: top + "px", left: left + "px", height: Math.max(0, bottom - top) + "px" });
}

function blockedNote() {
  const cs = COLLS.filter((c) => blocked.has(c) && c !== "forms");
  if (!cs.length) return "";
  const idx = cs.map((c) => blockInfo[c] || "").find((v) => v.startsWith("failed-precondition") && v.includes("https://"));
  if (idx) return `<div class="warn-bar">⚠️ Firebase에 조회용 색인이 하나 더 필요해요. <a href="${esc(idx.split(" ")[1])}" target="_blank" rel="noopener" style="text-decoration:underline">여기를 눌러 색인 만들기</a> → 만들기 버튼 → 몇 분 뒤 <button class="link" data-act="relisten">다시 불러오기</button></div>`;
  return `<div class="warn-bar">⚠️ 데이터를 읽을 권한이 없어요 (${cs.map((c) => "work_" + c).join(", ")} · ${esc(cs.map((c) => (blockInfo[c] || "").split(" ")[0]).filter(Boolean).join(", "))}). 최신 Firebase 규칙을 게시했는지 확인하고 <button class="link" data-act="relisten">다시 불러오기</button>를 눌러 주세요.</div>`;
}

function sideView(r) {
  const favs = myProjects().filter(isFav); const unb = NOTI.reads ? unreadByProject() : {};
  const recent = myProjects().sort((a, b) => (b.lastAt || 0) - (a.lastAt || 0)).slice(0, 6);
  const item = (h, i, t, on, extra = "") => `<a href="${h}" class="${on ? "on" : ""}">${ic(i)}<span class="grow">${t}</span>${extra}</a>`;
  const apprCount = vis("approvals").filter(myTurn).length;
  return `
    <div class="side-brand"><b>${esc(CFG.appName)}</b><span>${esc(CFG.company || "")}</span></div>
    ${isGuest() ? `<div class="chip" style="margin:0 6px 10px;align-self:flex-start">외부 · ${esc(ME.title || "협력사")}</div>` : isAdmin() ? `<div style="margin:0 0 10px">${wsSelect("ws", ui.ws, true)}</div>` : `<div class="chip" style="margin:0 6px 10px;align-self:flex-start">${esc(wsName(ME.storeId))}</div>`}
    ${isGuest() ? "" : `<button class="btn-new" data-act="newProject">${ic("plus")} 새 프로젝트</button>`}
    ${isGuest() ? `<nav class="side-menu">${item("#/projects", "folder", "내 프로젝트", r.name === "projects")}${item("#/chat", "chat", "채팅", r.name === "chat")}</nav>` : `<nav class="side-menu">
      ${item("#/", "home", "대시보드", r.name === "home")}
      ${item("#/projects", "folder", "내 프로젝트", r.name === "projects")}
      ${item("#/tasks", "list", "전체 업무", r.name === "tasks")}
      ${item("#/mentions", "chat", "나를 언급한 글", r.name === "mentions")}
      ${item("#/saved", "pin", "내 보관함", r.name === "saved")}
      ${item("#/files", "file", "전체 파일", r.name === "files")}
      ${item("#/sales", "sales", "금일 매출", r.name === "sales")}
      ${item("#/calendar", "cal", "캘린더", r.name === "calendar")}
      ${item("#/approval", "appr", "전자결재", r.name === "approval", apprCount ? `<span class="chip bad">${apprCount}</span>` : "")}
      ${item("#/chat", "chat", "채팅", r.name === "chat")}
      ${isRealAdmin() ? item("#/admin", "users", "직원 관리", r.name === "admin") : ""}
      ${isGuest() ? "" : item("#/worklog", "book", "업무일지", r.name === "worklog")}
    </nav>`}
    ${favs.length ? `<div class="side-sec">즐겨찾기</div><nav class="side-proj">${favs.map((p) => `<a href="#/project/${p.id}"><span class="dot" style="background:${p.color}"></span><span class="grow ellipsis">${esc(p.name)}</span>${unb[p.id] ? `<span class="cnt-b">${unb[p.id]}</span>` : ""}</a>`).join("")}</nav>` : ""}
    <div class="side-sec">최근 업데이트</div>
    <nav class="side-proj">${recent.map((p) => `<a href="#/project/${p.id}"><span class="dot" style="background:${p.color}"></span><span class="grow ellipsis">${esc(p.name)}</span>${unb[p.id] ? `<span class="cnt-b">${unb[p.id]}</span>` : ""}</a>`).join("") || '<span class="muted" style="padding:6px 10px;font-size:13px">아직 없어요</span>'}</nav>
    <div class="side-foot">${esc(CFG.appName)} v${esc(CFG.version)}${MODE === "demo" ? " · 체험판" : ""}</div>`;
}

// 글씨 크기 (이 기기에만 저장)
const FZ = () => { try { return Number(localStorage.getItem("gw-fz")) || 0; } catch (e) { return 0; } };
const fzApply = () => { const h = document.documentElement; h.classList.toggle("fz1", FZ() === 1); h.classList.toggle("fz2", FZ() === 2); };
const fzSeg = () => `<span class="seg">${["보통", "크게", "더 크게"].map((l, i) => `<button type="button" class="${FZ() === i ? "on" : ""}" data-act="fz" data-v="${i}">${l}</button>`).join("")}</span>`;
fzApply();
function popView() {
  if (ui.pop === "me") {
    const others = MODE === "demo" ? Object.values(D.users).filter((u) => u.uid !== ME.uid) : [];
    return `<div class="card dropdown">
      <div class="row" style="padding:8px 10px 12px">${avatar(ME.uid, "lg")}<div><b>${esc(dn(ME))}</b><div class="muted" style="font-size:13px">${esc(roleText(ME))}</div></div></div>
      ${others.length ? `<div class="muted" style="font-size:12px;padding:4px 10px">체험판: 다른 사람으로 보기</div>${others.map((u) => `<button data-act="switchUser" data-uid="${u.uid}">${avatar(u.uid, "sm")} ${esc(dn(u))} <span class="muted" style="font-size:12px">${esc(u.title || "")}</span></button>`).join("")}<button data-act="resetDemo">↺ 체험판 처음 상태로</button>` : ""}
      <div class="fz-row"><span>글씨 크기</span>${fzSeg()}</div>
      ${MODE === "fb" ? '<button data-act="changePw">🔑 비밀번호 변경</button>' : ""}
      <button data-act="hardReload">↻ 최신 버전으로 새로고침</button>
      <button data-act="logout">${ic("out")} 로그아웃</button>
    </div>`;
  }
  return notiPanel();
}
// ── 빈 화면 그림 ──
const ILL = {
  posts: '<svg viewBox="0 0 160 120" aria-hidden="true"><ellipse cx="80" cy="101" rx="49" ry="5" fill="#ece5df"/><g stroke="#2d2420" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><rect x="43" y="24" width="58" height="72" rx="7" fill="#f6e9e2" transform="rotate(-7 72 60)"/><path d="M59 16H91L107 32V87Q107 94 100 94H59Q52 94 52 87V23Q52 16 59 16Z" fill="#ffffff"/><path d="M91 16V26Q91 32 97 32H107Z" fill="#f6e9e2"/><g transform="rotate(32 108 68)"><rect x="101" y="37" width="14" height="52" rx="3" fill="#e0a100"/><path d="M101 47V41Q101 37 105 37H111Q115 37 115 41V47Z" fill="#b3542f"/><path d="M101 47H115V53H101Z" fill="#ece5df"/><path d="M101 86H115L108 100Z" fill="#f6e9e2"/><path d="M105.5 95H110.5L108 100Z" fill="#2d2420"/><path d="M106 58V80" stroke="#ffffff"/></g><path d="M36 97V83" fill="none"/><path d="M36 89Q24 89 23 78Q35 77 36 89Z" fill="#1f9d6b"/><path d="M36 84Q36 72 48 72Q48 83 36 84Z" fill="#1f9d6b"/><path d="M29 98Q36 95 43 98" fill="none" stroke="#8a7f78"/></g></svg>',
  approval: '<svg viewBox="0 0 160 120" aria-hidden="true"><ellipse cx="80" cy="101" rx="49" ry="5" fill="#ece5df"/><g stroke="#2d2420" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><rect x="40" y="20" width="72" height="78" rx="9" fill="#b3542f"/><rect x="48" y="28" width="56" height="62" rx="5" fill="#ffffff"/><path d="M66 20Q66 12 76 12Q86 12 86 20H91Q95 20 95 24V31Q95 35 91 35H61Q57 35 57 31V24Q57 20 61 20Z" fill="#ece5df"/><circle cx="76" cy="21" r="3" fill="#ffffff"/><path d="M65 29H87" fill="none" stroke="#cdbfb6"/><circle cx="110" cy="80" r="20" fill="#1f9d6b"/><path d="M100 80L107 87L120 73" fill="none" stroke="#ffffff" stroke-width="3.5"/><path d="M119 33L124 28M124 43H131M117 24V19" fill="none" stroke="#e0a100"/></g></svg>',
  chat: '<svg viewBox="0 0 160 120" aria-hidden="true"><ellipse cx="80" cy="101" rx="49" ry="5" fill="#ece5df"/><g stroke="#2d2420" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M73 19H113Q131 19 131 37V51Q131 66 119 69L123 81Q124 85 120 83L101 70H73Q55 70 55 52V37Q55 19 73 19Z" fill="#f6e9e2"/><path d="M47 37H84Q103 37 103 56V67Q103 85 84 85H61L42 97Q38 99 39 95L42 84Q29 81 29 67V56Q29 37 47 37Z" fill="#ffffff"/><path d="M116 98Q116 89 113 83" fill="none"/><path d="M116 96Q117 86 128 87Q127 97 116 96Z" fill="#1f9d6b"/><path d="M113 68C108 60 100 67 104 73C95 75 99 85 106 82C105 91 116 91 116 83C123 89 130 80 123 75C130 69 121 62 116 69Q115 68 113 68Z" fill="#f6e9e2"/><circle cx="113" cy="76" r="4.5" fill="#e0a100"/></g></svg>',
  noti: '<svg viewBox="0 0 160 120" aria-hidden="true"><ellipse cx="80" cy="101" rx="49" ry="5" fill="#ece5df"/><g stroke="#2d2420" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><g transform="rotate(-10 77 61)"><path d="M70 30V23Q70 16 77 16Q84 16 84 23V30" fill="#b3542f"/><circle cx="77" cy="86" r="10" fill="#e0a100"/><path d="M42 77Q51 69 51 52Q51 26 77 26Q103 26 103 52Q103 69 112 77Q116 81 112 85H42Q38 81 42 77Z" fill="#f6e9e2"/><path d="M46 75H108Q115 75 115 81Q115 87 108 87H46Q39 87 39 81Q39 75 46 75Z" fill="#b3542f"/><path d="M60 53Q60 39 72 36" fill="none" stroke="#ffffff" stroke-width="3.5"/></g><path d="M109 95Q117 83 129 81" fill="none"/><path d="M114 89Q108 72 133 70Q134 90 114 89Z" fill="#1f9d6b"/><path d="M114 89L125 78" fill="none"/><path d="M32 91H43M37 84H42" fill="none" stroke="#cdbfb6"/></g></svg>',
};
const emptyBox = (kind, text, extra = "") => `<div class="empty ill">${ILL[kind] || ""}<p>${text}</p>${extra}</div>`;

// ── 꼭 읽을 글(필독): '확인했어요'를 누른 사람과 아직인 사람을 보여 줘요 ──
const mustPeople = (x) => ((D.projects[x.projectId] || {}).members || []).filter((u) => u !== x.author && D.users[u]);
const mustLeft = (x) => { const c = x.checks || {}; return mustPeople(x).filter((u) => !c[u]); };
const needConfirm = (x) => !!x.must && x.author !== ME.uid && !(x.checks || {})[ME.uid] && x.at > Date.now() - 60 * 864e5;
function mustView(x) {
  if (!x.must) return ""; const all = mustPeople(x), left = mustLeft(x); const done = all.length - left.length;
  return `<div class="must-box ${left.length ? "" : "ok"}"><div class="row" style="gap:10px;flex-wrap:wrap"><b>📢 꼭 읽어 주세요</b><span class="must-bar"><i style="width:${all.length ? (done / all.length) * 100 : 100}%"></i></span><span class="must-n">${done}/${all.length}명 확인</span>
    <span class="grow"></span>${needConfirm(x) ? `<button class="btn primary" data-act="react" data-id="${x.id}" data-v="check">확인했어요</button>` : (x.author === ME.uid || isAdmin()) && left.length ? `<button class="btn sm" data-act="mustCall" data-id="${x.id}">아직인 사람 부르기</button>` : ""}</div>
    ${left.length ? `<div class="must-left">아직: ${left.map((u) => esc(uName(u))).join(", ")}</div>` : all.length ? '<div class="must-left">모두 확인했어요</div>' : ""}</div>`;
}

// ── 오늘 챙길 것: 결재, 필독, 업무, 나를 부른 글, 오늘 일정을 한 줄씩 ──
function todayItems() {
  const t = TODAY(); const out = []; const pn = (id) => (D.projects[id] || {}).name || "";
  vis("approvals").filter((a) => myTurn(a) || myHandle(a)).sort((a, b) => a.at - b.at).forEach((a) => out.push({ ic: "appr", c: "#1aa37a", tag: myTurn(a) ? "결재할 차례" : "결재 확인", t: a.title, s: `${uName(a.author)} · ${a.type}${a.amount ? " · " + won(a.amount) : ""}`, act: "openAppr", id: a.id, h: "#/approval" }));
  visiblePosts().filter(needConfirm).sort((a, b) => b.at - a.at).forEach((x) => out.push({ ic: "bell", c: "#d93a3a", tag: "필독", t: x.title || bodyOf(x).slice(0, 50), s: `${byName(x)} · ${pn(x.projectId)}`, act: "openPost", id: x.id }));
  myOpenTasks().filter((x) => x.status !== "보류" && ((x.due && x.due <= t) || (x.status === "요청" && !x.repeat))).sort((a, b) => (a.due || "9").localeCompare(b.due || "9")).forEach((x) => { const late = x.due && x.due < t; out.push({ task: true, late, tag: late ? `${dayGap(x.due)}일 지남` : x.due === t ? "오늘까지" : "새 업무", t: x.title, s: `${todoList(x).length ? `할 일 ${todoList(x).filter((i) => i.d).length}/${todoList(x).length} · ` : ""}${x.due && x.due > t ? fmtDate(x.due) + "까지 · " : ""}${pn(x.projectId)}`, act: "openPost", id: x.id }); });
  unreadItems().filter((it) => it.mention && it.what !== "업무" && !it.must).forEach((it) => out.push({ ic: "chat", c: "#d6409f", tag: "나를 불렀어요", t: String(it.text).slice(0, 70), s: `${uName(it.uid)} · ${it.room ? roomName(it.room) : pn(it.pid)}`, act: "openNoti", key: it.key, pid: it.pid, post: it.postId || "", room: it.room || "" }));
  eventsOn(allEvents(), t).forEach((e) => out.push({ ic: "cal", c: "#3e63dd", tag: e.time ? `오늘 ${e.time}` : "오늘 일정", t: e.title, s: e.scope === "personal" ? "개인 일정" : e.projectId ? pn(e.projectId) : "단체 일정", act: e.src === "post" ? "openPost" : "openEvent", id: e.id }));
  return out;
}
const dayGap = (d) => Math.round((new Date(TODAY() + "T00:00:00") - new Date(d + "T00:00:00")) / 864e5);
function todayCard() {
  const items = todayItems(); const show = ui.todayAll ? items : items.slice(0, 6);
  return `<section class="card today-card"><div class="card-head"><h3>오늘 챙길 것 ${items.length ? `<span class="cnt-b">${items.length}</span>` : ""}</h3></div><div class="card-body">
    ${show.map((i) => `<div class="td-row" data-act="${i.act}" data-id="${esc(i.id || "")}" data-key="${esc(i.key || "")}" data-pid="${esc(i.pid || "")}" data-post="${esc(i.post || "")}" data-room="${esc(i.room || "")}">${i.task ? `<button class="tick" data-act="quickDone" data-id="${i.id}" title="완료로 바꾸기" aria-label="완료로 바꾸기"></button>` : `<span class="td-ic" style="background:${i.c}">${ic(i.ic)}</span>`}
      <div class="grow"><div class="title ellipsis">${esc(i.t)}</div><div class="sub ellipsis">${esc(i.s)}</div></div><span class="chip ${i.late ? "bad" : i.tag === "필독" ? "bad" : "gray"}">${esc(i.tag)}</span></div>`).join("") || emptyBox("noti", "오늘 챙길 일이 없어요. 좋은 하루 보내세요")}
    ${items.length > 6 ? `<button class="link td-more" data-act="todayAll">${ui.todayAll ? "접기" : `${items.length - 6}개 더 보기`}</button>` : ""}</div></section>`;
}

function pageView(r) {
  if (isGuest() && !GUEST_PAGES.includes(r.name)) return projectsView();
  if (!isAdmin() && !isGuest() && !ME.storeId && !["more", "join"].includes(r.name)) return `<div class="empty" style="padding:60px 10px">아직 사업장에 배치되지 않은 계정이에요.<br>관리자에게 사업장 배치를 요청해 주세요.</div>`;
  switch (r.name) {
    case "admin": return adminView();
    case "join": return `<div class="empty">이미 ${esc(dn(ME))}님으로 로그인되어 있어요. 새로 가입하려면 로그아웃한 뒤 초대 링크를 다시 열어 주세요.</div>`;
    case "home": return homeView();
    case "projects": return projectsView();
    case "project": return projectView(r.id);
    case "tasks": return tasksView();
    case "sales": return salesView();
    case "worklog": return worklogView();
    case "calendar": return calendarView();
    case "approval": return approvalView();
    case "chat": return chatView();
    case "more": return moreView();
    case "search": return searchView();
    case "saved": return savedView();
    case "mentions": return mentionsView();
    case "files": return allFilesView();
    default: return `<div class="empty">페이지를 찾을 수 없어요. <a class="link" href="#/">홈으로</a></div>`;
  }
}

// ── 홈(대시보드) ──
function myOpenTasks() { return visiblePosts().filter((x) => x.kind === "task" && x.assignee === ME.uid && x.status !== "완료"); }
function homeView() {
  const t = TODAY(); const d = new Date(); const h = d.getHours();
  const greet = h < 11 ? "좋은 아침이에요" : h < 17 ? "즐거운 오후예요" : "오늘도 수고 많으셨어요";
  const quick = [
    ["#/projects", "folder", "프로젝트", "#8e4ec6"], ["#/sales", "sales", "금일 매출", "#b3542f"], ["#/calendar", "cal", "캘린더", "#3e63dd"],
    ["#/approval", "appr", "전자결재", "#1aa37a"], ["#/tasks", "list", "전체 업무", "#f76b15"], ["#/chat", "chat", "채팅", "#d6409f"],
  ];
  const sales = daySales(t); const total = dayTotal(t); const max = Math.max(1, ...sales.map((s) => (s.v ? s.v.total : 0)));
  const appr = vis("approvals").filter(myTurn);
  const mine = vis("approvals").filter((a) => a.author === ME.uid && a.status === "pending");
  const tasks = myOpenTasks().sort((a, b) => (a.due || "9").localeCompare(b.due || "9"));
  const evs = allEvents(); const upcoming = []; for (let i = 0; i < 14 && upcoming.length < 5; i++) { const day = addDays(t, i); eventsOn(evs, day).forEach((e) => upcoming.length < 5 && upcoming.push({ ...e, day })); }
  const recentProj = myProjects().sort((a, b) => (b.lastAt || 0) - (a.lastAt || 0)).slice(0, 5);
  const feed = visiblePosts().sort((a, b) => b.at - a.at).slice(0, 6);
  return `<div class="page">
    <div class="hello"><div><h1>${esc(firstName(dn(ME)))}님, ${greet} 😊</h1><p>${esc(CFG.company || "")} · ${esc(roleText(ME))}</p>${isAdmin() ? `<div class="hide-pc" style="margin-top:10px">${wsSelect("ws", ui.ws, true)}</div>` : ""}</div><div class="date">${d.getFullYear()}년 ${fmtDate(t)}</div></div>
    ${todayCard()}
    <div class="quick hide-pc">
      ${quick.map(([hh, i, tt, c]) => `<a href="${hh}"><span class="qi" style="background:${c}">${ic(i)}</span>${tt}</a>`).join("")}
      ${worklogLink("", `<span class="qi" style="background:#2d2420">${ic("book")}</span>업무일지`)}
    </div>
    <div class="dash">
      <section class="card span7">
        <div class="card-head"><h3>오늘 매출 <span class="muted" style="font-weight:600;font-size:13px">${fmtDate(t)}</span></h3><a href="#/sales">자세히</a></div>
        <div class="card-body">
          <div class="kpi"><div class="kpi-box main"><div class="k">오늘 합계</div><div class="v">${won(total)}</div></div>
          <div class="kpi-box"><div class="k">입력한 매장</div><div class="v">${sales.filter((s) => s.v).length}<small> / ${sales.length}곳</small></div></div></div>
          ${sales.map((s) => `<div class="bar-row"><span class="ellipsis">${esc(s.name)}</span><span class="bar"><i style="width:${s.v ? (s.v.total / max) * 100 : 0}%"></i></span><span class="num">${s.v ? won(s.v.total) : '<span class="chip gray">미입력</span>'}</span></div>`).join("")}
          <p class="muted" style="font-size:12.5px;margin:10px 0 0">매출은 업무일지에 적은 값이 자동으로 들어와요.</p>
        </div>
      </section>
      <section class="card span5">
        <div class="card-head"><h3>전자결재</h3><a href="#/approval">전체보기</a></div>
        <div class="card-body">
          <div class="kpi"><div class="kpi-box"><div class="k">내가 결재할 문서</div><div class="v" style="color:${appr.length ? "var(--bad)" : "inherit"}">${appr.length}</div></div><div class="kpi-box"><div class="k">내가 올린 진행중</div><div class="v">${mine.length}</div></div></div>
          ${appr.slice(0, 3).map((a) => `<a class="list-item" href="#/approval" data-act="openAppr" data-id="${a.id}"><span class="chip accent">${esc(a.type)}</span><div class="grow"><div class="title ellipsis">${esc(a.title)}</div><div class="sub">${esc(uName(a.author))} · ${fmtTime(a.at)}</div></div></a>`).join("") || '<div class="empty" style="padding:14px">결재할 문서가 없어요</div>'}
        </div>
      </section>
      <section class="card span4">
        <div class="card-head"><h3>내 프로젝트</h3><a href="#/projects">전체보기</a></div>
        <div class="card-body">
          <a class="list-item" href="#/projects" data-act="newProject"><span class="proj-sq" style="border:1.5px dashed var(--line);display:grid;place-items:center;color:var(--muted)">＋</span><span class="title">새 프로젝트</span></a>
          ${recentProj.map((p) => `<a class="list-item" href="#/project/${p.id}"><span class="proj-sq" style="background:${p.color}"></span><span class="title ellipsis grow">${esc(p.name)}</span></a>`).join("")}
        </div>
      </section>
      <section class="card span4">
        <div class="card-head"><h3>내가 담당중인 업무</h3><a href="#/tasks">전체보기</a></div>
        <div class="card-body">
          ${tasks.slice(0, 5).map((x) => `<a class="list-item" href="#/project/${x.projectId}" data-act="openPost" data-id="${x.id}"><span class="chip ${STATUS_CHIP[x.status]}">${esc(x.status)}</span><div class="grow"><div class="title ellipsis">${esc(x.title)}</div><div class="sub ellipsis">${x.due ? `마감 ${fmtDate(x.due)} · ` : ""}${esc((D.projects[x.projectId] || {}).name || "")}</div></div></a>`).join("") || '<div class="empty">담당 업무가 없어요</div>'}
        </div>
      </section>
      <section class="card span4">
        <div class="card-head"><h3>다가오는 일정</h3><a href="#/calendar">캘린더</a></div>
        <div class="card-body">
          ${upcoming.map((e) => `<a class="list-item" href="#/calendar" data-act="${e.src === "post" ? "openPost" : "openEvent"}" data-id="${e.id}"><div style="min-width:52px;text-align:center"><div style="font-size:12px;color:var(--muted)">${e.day === t ? "오늘" : DOW[new Date(e.day + "T00:00:00").getDay()]}</div><b>${Number(e.day.slice(8))}일</b></div><div class="grow"><div class="title ellipsis">${esc(e.title)}</div><div class="sub">${e.time ? esc(e.time) + " · " : ""}${e.scope === "personal" ? "개인" : e.projectId ? esc((D.projects[e.projectId] || {}).name || "") : "단체"}</div></div></a>`).join("") || '<div class="empty">2주 안에 일정이 없어요</div>'}
        </div>
      </section>
      <section class="card span12">
        <div class="card-head"><h3>최근 소식</h3></div>
        <div class="card-body">
          ${feed.map((x) => `<a class="list-item" href="#/project/${x.projectId}" data-act="openPost" data-id="${x.id}"><span class="dot" style="background:${(D.projects[x.projectId] || {}).color}"></span><div class="grow"><div class="title ellipsis">${kindChip(x)} ${esc(x.title || bodyOf(x).slice(0, 40))}</div><div class="sub ellipsis">${esc((D.projects[x.projectId] || {}).name || "")} · ${esc(byName(x))} · ${fmtTime(x.at)}</div></div></a>`).join("") || emptyBox("posts", "아직 올라온 글이 없어요")}
        </div>
      </section>
    </div></div>`;
}
const kindChip = (x) => (x.must ? '<span class="chip bad">필독</span>' : "") + (x.kind === "task" ? '<span class="chip accent">업무</span>' : x.kind === "event" ? '<span class="chip" style="color:#3156b5;border-color:#c9d6f5">일정</span>' : "");

// ── 프로젝트 목록 ──
function projectsView() {
  const unb = NOTI.reads ? unreadByProject() : {};
  const mine = myProjects(); const favs = mine.filter(isFav); const rest = mine.filter((p) => !isFav(p)).sort((a, b) => (b.lastAt || 0) - (a.lastAt || 0));
  const others = vis("projects").filter((p) => !isMember(p));
  const row = (p, join) => ui.projView === "grid"
    ? `<div class="pcard" style="--c:${p.color}" data-act="go" data-h="#/project/${p.id}"><div class="row">${join ? '<span style="height:26px"></span>' : starBtn(p)}<span class="grow"></span>${unb[p.id] ? `<span class="cnt-b">${unb[p.id]}</span>` : ""}</div>
      <div class="pname">${esc(p.name)}</div>
      ${p.lastAt ? `<div class="plast">${ago(p.lastAt)} 업데이트</div>` : ""}<div class="row pfoot"><span class="pav">${(p.members || []).slice(0, 4).map((u) => avatar(u, "sm")).join("")}</span>${(p.members || []).length > 4 ? `<span class="pmore">+${p.members.length - 4}</span>` : ""}<span class="grow"></span>${join ? `<button class="btn sm" data-act="joinProject" data-id="${p.id}">참여하기</button>` : `<span title="${p.open ? "회사 공개" : "비공개"}" style="display:grid;width:17px">${ic(p.open ? "building" : "lock")}</span>`}</div></div>`
    : `<div class="proj-row"><span class="proj-sq" style="background:${p.color}"></span>${join ? "" : starBtn(p)}<a href="#/project/${p.id}" class="grow ellipsis"><span class="name">${esc(p.name)}</span> <span class="cnt">· ${(p.members || []).length}명</span></a>${unb[p.id] ? `<span class="cnt-b">${unb[p.id]}</span>` : ""}${p.open ? "" : `<span class="muted hide-m" title="비공개" style="display:grid;width:18px">${ic("lock")}</span>`}${join ? `<button class="btn sm" data-act="joinProject" data-id="${p.id}">참여하기</button>` : ""}</div>`;
  const wrap = (list, join) => (ui.projView === "grid" ? `<div class="pgrid">${list.map((p) => row(p, join)).join("")}</div>` : list.map((p) => row(p, join)).join(""));
  return `<div class="page" style="max-width:1200px">
    <div class="page-head"><h1 class="hide-m">내 프로젝트</h1><span class="grow hide-pc"></span>
      <div class="row"><div class="seg"><button class="${ui.projView === "list" ? "on" : ""}" data-act="projView" data-v="list">목록</button><button class="${ui.projView === "grid" ? "on" : ""}" data-act="projView" data-v="grid">카드</button></div>

      ${isGuest() ? "" : `<button class="btn primary" data-act="newProject">${ic("plus").replace("<svg", '<svg width="16" height="16"')} 새 프로젝트</button>`}</div></div>
    ${favs.length ? `<section class="proj-sec"><h2>즐겨찾기</h2>${wrap(favs)}</section>` : ""}
    <section class="proj-sec"><h2>참여중</h2>${rest.length ? wrap(rest) : '<div class="empty">참여 중인 프로젝트가 없어요. 새 프로젝트를 만들어 보세요!</div>'}</section>
    ${others.length ? `<section class="proj-sec"><h2>${isAdmin() ? "참여하지 않은 프로젝트" : "회사 공개 프로젝트"}</h2>${wrap(others, true)}</section>` : ""}
  </div>`;
}
const starBtn = (p) => `<button class="star ${isFav(p) ? "on" : ""}" data-act="fav" data-id="${p.id}" title="즐겨찾기">${starIc}</button>`;

// ── 프로젝트 상세 ──
function projectView(pid) {
  const p = D.projects[pid];
  if (!p) return `<div class="empty">프로젝트를 찾을 수 없어요. <a class="link" href="#/projects">목록으로</a></div>`;
  if (!canSee(p)) return `<div class="empty">비공개 프로젝트예요. 구성원만 볼 수 있어요.</div>`;
  const member = isMember(p);
  const posts = projPosts(pid);
  const pn = NOTI.reads ? notiItems().filter((it) => it.pid === pid) : [];
  const tabs = [["feed", "피드"], ["tasks", "업무"], ["events", "캘린더"], ["files", "파일"], ["noti", "알림"], ["members", "구성원"]];
  let body = "";
  if (!member) {
    body = `<div class="card" style="padding:28px;text-align:center">${p.open ? "회사 공개 프로젝트예요. 참여하면 글을 보고 쓸 수 있어요." : "구성원만 글을 볼 수 있어요."}<div style="margin-top:12px">${p.open || isAdmin() ? `<button class="btn primary" data-act="joinProject" data-id="${p.id}">참여하기</button>` : ""}</div></div>`;
  } else if (ui.projTab === "feed") {
    const pinned = posts.filter((x) => x.pinned); const feedN = ui.feedN[pid] || 30;
    const list = posts.filter((x) => ui.feedFilter === "all" || x.kind === ui.feedFilter);
    body = `${composerView(p)}
      <div class="feed-bar">${pinned.length ? `<b>상단고정</b><span class="muted">${pinned.length}</span>` : ""}
        <select class="input feed-filter" data-act-change="feedFilter">${[["all", "전체"], ["post", "글"], ["task", "업무"], ["event", "일정"]].map(([k, l]) => `<option value="${k}" ${ui.feedFilter === k ? "selected" : ""}>${l}</option>`).join("")}</select>
        <span class="grow"></span><div class="seg"><button class="${ui.feedView === "detail" ? "on" : ""}" data-act="feedView" data-v="detail" title="자세히">자세히</button><button class="${ui.feedView === "list" ? "on" : ""}" data-act="feedView" data-v="list" title="목록">목록</button></div></div>
      ${pinned.length ? `<div class="pinned">${pinned.map((x) => `<a data-act="openPost" data-id="${x.id}">${ic("pin").replace("<svg", '<svg width="15" height="15" style="color:var(--accent)"')} <span class="ellipsis">${esc(x.title || bodyOf(x))}</span></a>`).join("")}</div>` : ""}
      ${!list.length ? emptyBox("posts", posts.length ? "여기에 해당하는 글이 없어요" : "아직 글이 없어요. 첫 글을 남겨 보세요") : ui.feedView === "list" ? `<div class="card flist">${list.slice(0, feedN).map(feedRow).join("")}</div>` : list.slice(0, feedN).map(postView).join("")}
      ${list.length > feedN ? `<button class="btn more-btn" data-act="feedMore" data-id="${pid}">지난 글 더 보기 <span class="muted">${list.length - feedN}개 남음</span></button>` : ""}`;
  } else if (ui.projTab === "tasks") {
    body = taskList(posts.filter((x) => x.kind === "task"), false, pid);
  } else if (ui.projTab === "events") {
    const evs = posts.filter((x) => x.kind === "event").sort((a, b) => (a.date || "").localeCompare(b.date || ""));
    body = `<div class="card card-body" style="padding-top:12px">${evs.map((x) => `<div class="list-item" data-act="openPost" data-id="${x.id}" style="cursor:pointer"><div style="min-width:90px"><b>${x.date ? fmtDate(x.date) : "-"}</b><div class="sub">${esc(x.time || "")}</div></div><div class="grow"><div class="title">${esc(x.title)}</div><div class="sub">${esc(x.body || "")}</div></div>${x.date && x.date < TODAY() ? '<span class="chip gray">지남</span>' : ""}</div>`).join("") || '<div class="empty">등록된 일정이 없어요. 피드에서 "일정"으로 글을 쓰면 여기와 캘린더에 함께 보여요.</div>'}</div>`;
  } else if (ui.projTab === "files") {
    const files = []; posts.forEach((x) => (x.files || []).forEach((f) => files.push({ f, x })));
    const links = []; posts.forEach((x) => [x.body, ...(x.comments || []).map((c) => c.text)].forEach((t) => (String(t || "").match(/https?:\/\/[^\s<]+/g) || []).forEach((u) => links.push({ u, x }))));
    body = `<div class="card card-body" style="padding-top:12px">
      ${files.map(({ f, x }) => `<div class="list-item"><span style="width:24px;text-align:center">${fileIc(f)}</span><div class="grow" style="min-width:0"><a href="${esc(f.url)}" target="_blank" rel="noopener" download="${esc(f.name)}" class="title ellipsis" style="display:block">${esc(f.name)}</a><div class="sub ellipsis">${fsize(f.size || 0)} · ${esc(byName(x))} · ${fmtTime(x.at)} · <a class="link" data-act="openPost" data-id="${x.id}" style="cursor:pointer">글 보기</a></div></div></div>`).join("")}
      ${links.length ? `<div class="mgrp" style="margin-top:14px">링크</div>${links.map(({ u, x }) => `<div class="list-item"><span style="display:grid;width:20px;color:var(--muted)">${ic("file")}</span><div class="grow"><a href="${esc(u)}" target="_blank" rel="noopener" class="title ellipsis" style="display:block;color:var(--accent)">${esc(u)}</a><div class="sub">${esc(uName(x.author))} · ${fmtTime(x.at)}</div></div></div>`).join("")}` : ""}
      ${files.length || links.length ? "" : '<div class="empty">아직 올린 파일이 없어요. 글쓰기 창의 📎 파일로 올려 보세요.</div>'}</div>`;
  } else if (ui.projTab === "noti") {
    body = `<div class="card card-body" style="padding-top:8px">${pn.map((it) => `<a class="noti-it ${isRead(it) ? "" : "unread"}" data-act="openPost" data-id="${it.postId}">${avatar(it.uid)}<div class="grow"><div class="s">${esc(uName(it.uid))}님의 ${it.what} 등록</div><div class="x">${esc(String(it.text).slice(0, 90))}</div></div><span class="muted" style="font-size:11.5px">${ago(it.at)}</span></a>`).join("") || '<div class="empty">이 프로젝트의 알림이 없어요</div>'}</div>`;
  } else {
    body = `<div class="card card-body" style="padding-top:12px">${memberList(p)}</div>`;
  }
  const ms = (p.members || []);
  return `<div class="page">
    <div class="proj-head"><span class="big-sq" style="background:${p.color}">${ic(p.open ? "building" : "lock")}</span>
      <div class="grow ph-t" style="min-width:0"><h1>${member ? starBtn(p) : ""}<span class="ph-n">${esc(p.name)}</span> <span class="chip ${p.open ? "good" : "gray"} hide-m" style="vertical-align:middle">${p.open ? "회사 공개" : "비공개"}</span></h1>${p.desc ? `<p class="proj-desc">${esc(p.desc)}</p>` : ""}</div>
      <button class="mstack hide-m" data-act="projMembers" data-id="${p.id}">${ms.slice(0, 3).map((u) => avatar(u, "sm")).join("")}${ms.length > 3 ? `<span class="muted" style="font-size:12px;margin-left:4px">+${ms.length - 3}</span>` : ""}<span style="display:grid;width:16px;margin-left:4px;color:var(--muted)">${ic("chev")}</span></button>
      ${member && !isGuest() ? `<button class="btn primary ph-inv" data-act="invite" data-id="${p.id}" title="초대하기">${ic("plus")}<span class="lbl"> 초대하기</span></button>${isManager(p) ? `<button class="icon-btn" data-act="editProject" data-id="${p.id}" title="프로젝트 설정 (프로젝트 관리자만)">${ic("more")}</button>` : ""}` : ""}</div>
    <div class="tabs">${tabs.filter(([k]) => member || k === "feed").map(([k, t]) => `<button class="${ui.projTab === k ? "on" : ""} ${k === "members" ? "hide-pc" : ""}" data-act="projTab" data-v="${k}">${t}${k === "tasks" ? ` <span class="muted">${posts.filter((x) => x.kind === "task").length}</span>` : k === "noti" && pn.filter((it) => !isRead(it)).length ? ` <span class="cnt-b">${pn.filter((it) => !isRead(it)).length}</span>` : ""}</button>`).join("")}</div>
    <div class="proj-layout"><div>${body}</div>
      <aside class="card member-panel hide-m"><div class="card-head"><h3>구성원 ${ms.length}</h3></div><div class="card-body">${memberList(p)}</div>
      ${member ? `<div style="display:flex;border-top:1px solid var(--line)"><button class="btn" style="flex:1;border:0;border-radius:0 0 14px 14px;justify-content:center" data-act="go" data-h="#/chat" data-room="${p.id}">${ic("chat")} 채팅</button></div>` : ""}</aside>
    </div></div>`;
}
// 목록 보기 한 줄 (플로우처럼 제목 · 작성자 · 시간)
function feedRow(x) {
  const un = NOTI.reads && !isRead({ key: "p_" + x.id, at: x.at }) && x.author !== ME.uid;
  return `<div class="frow ${un ? "unread" : ""}" data-act="openPost" data-id="${x.id}"><span class="fic">${ic(x.kind === "task" ? "task" : x.kind === "event" ? "cal" : "text")}</span>
    <div class="grow" style="min-width:0"><div class="ft ellipsis">${x.pinned ? "📌 " : ""}${kindChip(x)} ${esc(x.title || bodyOf(x).slice(0, 60))}${(x.files || []).length ? ` <span class="muted" style="font-weight:400" title="첨부 ${x.files.length}개">📎${x.files.length}</span>` : ""}${(x.comments || []).length ? ` <span class="muted" style="font-weight:400">[${x.comments.length}]</span>` : ""}${x.kind === "task" ? ` <span class="chip ${STATUS_CHIP[x.status]}" style="font-size:11px">${esc(x.status)}</span>${prioChip(x)}` : ""}${reactUsers(x, "like").length ? ` <span class="muted" style="font-weight:400;font-size:12.5px">👍${reactUsers(x, "like").length}</span>` : ""}${reactUsers(x, "check").length ? ` <span class="muted" style="font-weight:400;font-size:12.5px">✅${reactUsers(x, "check").length}</span>` : ""}</div>
    <div class="fs hide-pc">${esc(byName(x))} · ${fmtTime(x.at)}</div></div>${needConfirm(x) ? '<span class="chip bad">확인 필요</span>' : ""}
    <span class="fa hide-m">${byAvatar(x, "sm")}<span class="ellipsis">${esc(byName(x))}</span></span><span class="fd hide-m">${fmtTime(x.at)}</span></div>`;
}
function editPostView(x) {
  const p = D.projects[x.projectId] || {}; const opt = (list, v) => list.map((o) => `<option value="${esc(o[0])}" ${o[0] === v ? "selected" : ""}>${esc(o[1])}</option>`).join("");
  return `<div class="modal-head"><h3>${x.kind === "task" ? "업무" : x.kind === "event" ? "일정" : "글"} 수정</h3><button class="icon-btn" aria-label="닫기" data-act="closeModal">✕</button></div>
  <form class="modal-body" data-form="editPost" data-id="${x.id}">
    <div class="field"><label>제목</label><input name="title" value="${esc(x.title || "")}" placeholder="${x.kind === "post" ? "제목 (선택)" : "제목"}"></div>
    <div class="field"><label>내용</label><textarea name="body" id="ed-body" rows="8" data-mention data-pid="${x.projectId}">${esc(x.body || "")}</textarea></div>
    <label class="row must-opt"><input type="checkbox" name="must" ${x.must ? "checked" : ""}> 📢 필독 <span class="muted">누가 확인했는지 보여요</span></label>
    ${x.kind === "task" ? `<div class="grid2"><div class="field"><label>담당자</label><select name="assignee"><option value="">담당자 없음</option>${opt((p.members || []).map((u) => [u, uName(u)]), x.assignee)}</select></div><div class="field"><label>우선순위</label><select name="prio">${opt(PRIO.map((v) => [v, v]), x.prio || "보통")}</select></div></div><div class="grid2"><div class="field"><label>마감일</label><input type="date" name="due" value="${esc(x.due || "")}"></div><div class="field"><label>반복</label><select name="repeat">${opt(REPEAT, x.repeat || "")}</select></div></div>${todoField(todoList(x).map((i) => i.t).join("\n"), "ed")}<div style="height:14px"></div>` : ""}
    ${x.kind === "event" ? `<div class="grid2"><div class="field"><label>날짜</label><input type="date" name="date" value="${esc(x.date || "")}"></div><div class="field"><label>시간</label><input type="time" name="time" value="${esc(x.time || "")}"></div></div>` : ""}
    <div class="row" style="justify-content:flex-end;gap:8px"><button type="button" class="btn" data-act="closeModal">취소</button><button class="btn primary">저장</button></div>
  </form>`;
}
function savedView() {
  const bm = (NOTI.reads || {}).bm || {};
  const list = Object.entries(bm).filter(([id, t]) => t && D.posts[id] && canSee(D.projects[D.posts[id].projectId] || {})).sort((a, b) => b[1] - a[1]).map(([id]) => D.posts[id]);
  return `<div class="page" style="max-width:960px"><div class="page-head"><h1>내 보관함</h1></div>
    <p class="muted" style="margin:-6px 0 14px;font-size:13.5px">글에서 🔖 보관을 누르면 여기에 모여요. 나만 볼 수 있어요.</p>
    ${list.length ? `<div class="card flist">${list.map((x) => feedRow(x).replace('<div class="fs hide-pc">', `<div class="fs hide-pc">${esc((D.projects[x.projectId] || {}).name || "")} · `).replace('<span class="fa hide-m">', `<span class="fproj hide-m ellipsis">${esc((D.projects[x.projectId] || {}).name || "")}</span><span class="fa hide-m">`)).join("")}</div>` : '<div class="empty">아직 보관한 글이 없어요</div>'}</div>`;
}
function postModal(x) {
  return `<div class="modal-head"><h3 class="ellipsis">${esc((D.projects[x.projectId] || {}).name || "")}</h3><button class="icon-btn" aria-label="닫기" data-act="closeModal">✕</button></div><div class="modal-body" id="post-modal">${postView(x)}</div>`;
}
function memberList(p, manage) {
  const ms = (p.members || []).map(user);
  const pend = isGuest() ? [] : Object.values(D.invites || {}).filter((v) => v.projectId === p.id && !v.used && v.expiresAt >= Date.now());
  const mg = manage && isManager(p);
  const tools = (u) => (mg && u.uid !== p.owner && u.uid !== ME.uid ? `<div class="row" style="gap:4px">${u.role !== "guest" ? `<button class="btn sm" data-act="toggleMgr" data-id="${p.id}" data-uid="${u.uid}">${isMgrOf(p, u.uid) ? "관리자 해제" : "관리자로"}</button>` : ""}<button class="btn sm danger" data-act="kickMember" data-id="${p.id}" data-uid="${u.uid}">내보내기</button></div>` : "");
  const one = (u) => `<div class="member">${avatar(u.uid)}<div class="grow"><div class="n">${esc(dn(u))}${u.uid === ME.uid ? " (나)" : ""} <span class="muted" style="font-weight:400;font-size:12.5px">${esc(u.role === "guest" ? "" : u.title || "")}</span></div><div class="r">${esc(u.role === "guest" ? u.title || "외부" : [CFG.company, u.dept || storeName(u.storeId)].filter(Boolean).join(" "))}</div></div>${mg ? tools(u) : u.uid !== ME.uid && isMember(p) ? `<button class="icon-btn" data-act="go" data-h="#/chat" data-room="${p.id}" title="채팅" style="color:var(--muted)">${ic("chat")}</button>` : ""}</div>`;
  const grp = (t, list) => (list.length ? `<div class="mgrp">${t} <span class="muted">(${list.length})</span></div>${list.join("")}` : "");
  return grp("프로젝트 관리자", ms.filter((u) => isMgrOf(p, u.uid)).map(one))
    + grp("임직원", ms.filter((u) => !isMgrOf(p, u.uid) && u.role !== "guest").map(one))
    + grp("외부인", [...ms.filter((u) => !isMgrOf(p, u.uid) && u.role === "guest").map(one), ...pend.map((v) => `<div class="member" style="cursor:pointer" data-act="openInvite" data-id="${v.id}"><span class="avatar" style="background:#cfc5bf">${esc(avText(v.displayName))}</span><div class="grow"><div class="n">${esc(v.displayName)} <span class="chip gray" style="font-size:11px">초대 중</span></div><div class="r">${esc(v.title || "외부")}</div></div></div>`)]);
}
const COMPOSE_KINDS = [["post", "text", "글"], ["task", "task", "업무"], ["event", "cal", "일정"]];
// ── 업무: 할 일 목록(체크리스트)과 반복 ──
// 할 일은 글 문서의 todo 칸에 { 이름표: { o 순서, t 내용, d 끝낸 시각(0이면 아직), by 끝낸 사람 } }
const REPEAT = [["", "반복 안 함"], ["day", "매일"], ["weekday", "평일마다"], ["week", "매주"], ["month", "매달 같은 날"], ["monthEnd", "매달 말일"]];
const repL = (x) => (x.repeat ? (REPEAT.find((r) => r[0] === x.repeat) || [])[1] || "" : "");
const lastDay = (y, m) => new Date(y, m + 1, 0).getDate();
function nextDue(rep, due, repDay) { // 지금 마감일 다음에 오는 날. 밀렸으면 오늘부터 다시 잡아요
  const t = TODAY(); let d = due || t; const step = (s) => {
    const [y, m, dd] = s.split("-").map(Number);
    if (rep === "week") return addDays(s, 7);
    if (rep === "month" || rep === "monthEnd") { const ny = m === 12 ? y + 1 : y, nm = m % 12; const l = lastDay(ny, nm); return `${ny}-${pad(nm + 1)}-${pad(rep === "monthEnd" ? l : Math.min(repDay || dd, l))}`; }
    let n = addDays(s, 1); if (rep === "weekday") while ([0, 6].includes(new Date(n + "T00:00:00").getDay())) n = addDays(n, 1); return n;
  };
  do { d = step(d); } while (d < t); return d;
}
const todoList = (x) => Object.entries(x.todo || {}).filter(([, v]) => v && v.t).map(([id, v]) => ({ ...v, id })).sort((a, b) => (a.o || 0) - (b.o || 0));
const progOf = (x) => { if (x.status === "완료") return 100; const l = todoList(x); return l.length ? Math.round((l.filter((i) => i.d).length / l.length) * 100) : x.prog || 0; };
function parseTodo(text, old) { // 한 줄에 하나씩. 이미 있던 내용은 체크한 것을 그대로 둬요
  const left = old ? todoList({ todo: old }) : []; const out = {};
  String(text || "").split("\n").map((l) => l.replace(/^\s*(?:[-*•·▢☐□]|\d+[.)])\s*/, "").trim()).filter(Boolean).slice(0, 60).forEach((t, i) => { const k = left.findIndex((o) => o.t === t); const o = k >= 0 ? left.splice(k, 1)[0] : null; out[o ? o.id : "t" + rid()] = o ? { o: i + 1, t, d: o.d || 0, by: o.by || "" } : { o: i + 1, t, d: 0, by: "" }; });
  return out;
}
const TODO_SAMPLES = { 오픈: ["냉장고, 냉동고 온도 적기", "오늘 예약 확인하기", "홀, 화장실 점검", "식재료 유통기한 확인", "포스와 카드단말기 켜기"], 마감: ["가스와 전기 끄기", "남은 재료 정리하고 날짜 적기", "바닥, 배수구 청소", "현금 맞추기", "문단속"], 발주: ["남은 양 확인하기", "거래처별로 수량 적기", "주문 넣기", "들어오는 날 캘린더에 적기"] };
const todoField = (val, pre) => `<div class="cx todo-f"><span>할 일 목록 (한 줄에 하나씩, 선택)</span><textarea class="input" id="${pre}-todo" data-bind="todo" name="todo" rows="3" placeholder="예) 냉장고 온도 적기">${esc(val || "")}</textarea><div class="row" style="gap:6px;flex-wrap:wrap"><span class="muted" style="font-size:12px">예시 넣기</span>${Object.keys(TODO_SAMPLES).map((k) => `<button type="button" class="chip" data-act="todoSample" data-v="${k}" data-k="${pre}-todo">${k} 점검</button>`.replace("발주 점검", "발주")).join("")}</div></div>`;
const repField = (val, pre) => `<label class="cx"><span>반복</span><select class="input" id="${pre}-repeat" data-bind="repeat" name="repeat">${REPEAT.map(([k, l]) => `<option value="${k}" ${(val || "") === k ? "selected" : ""}>${l}</option>`).join("")}</select></label>`;
// 저장할 업무 칸 모으기
function taskData(fd, old) {
  const due0 = fd.get("due") || ""; const repeat = fd.get("repeat") || ""; const t = TODAY();
  const due = due0 || (!repeat ? "" : repeat === "monthEnd" ? `${t.slice(0, 8)}${pad(lastDay(+t.slice(0, 4), +t.slice(5, 7) - 1))}` : t);
  const p = { assignee: fd.get("assignee") || "", due, prio: fd.get("prio") || "보통" };
  if (repeat || (old && old.repeat)) Object.assign(p, { repeat, repDay: due ? Number(due.slice(8)) : 0 });
  const todo = parseTodo(fd.get("todo"), old && old.todo); if (Object.keys(todo).length || (old && old.todo)) p.todo = todo;
  return p;
}
function todoView(x) {
  const l = todoList(x); const done = l.filter((i) => i.d).length;
  const log = (x.doneLog || []).slice(-3).reverse();
  return `<div class="todo">${l.length ? `<div class="todo-h"><b>할 일 ${done}/${l.length}</b><span class="must-bar"><i style="width:${(done / l.length) * 100}%"></i></span></div>` : ""}
    ${l.map((i) => `<div class="todo-r ${i.d ? "on" : ""}" data-act="todoTick" data-id="${x.id}" data-t="${esc(i.id)}"><span class="tick ${i.d ? "on" : ""}"></span><span class="grow">${esc(i.t)}</span>${i.d ? `<span class="muted todo-by">${esc(firstName(uName(i.by)))} ${fmtTime(i.d).replace(/^오늘 /, "")}</span>` : ""}<button class="todo-x" data-act="todoDel" data-id="${x.id}" data-t="${esc(i.id)}" title="이 줄 지우기">✕</button></div>`).join("")}
    <form class="todo-add" data-form="todoAdd" data-id="${x.id}"><input class="input" id="ta-${x.id}" name="t" placeholder="＋ 할 일 추가" autocomplete="off"></form>
    ${l.length && done === l.length && x.status !== "완료" ? `<button class="btn primary todo-all" data-act="taskStatus" data-id="${x.id}" data-v="완료">모두 했어요. 완료로 바꾸기</button>` : ""}
    ${log.length ? `<div class="muted todo-log">지난 완료: ${log.map((g) => `${esc(fmtDate(ymd(new Date(g.at))))} ${esc(firstName(uName(g.uid)))}`).join(", ")}</div>` : ""}</div>`;
}
// 업무, 일정에만 있는 칸 (프로젝트 글쓰기와 '만들기' 창이 같이 써요)
function kindFields(t, dr, pid, pre) {
  const memberOpts = ((D.projects[pid] || {}).members || []).filter((u) => D.users[u]).map((uid) => `<option value="${uid}" ${dr.assignee === uid ? "selected" : ""}>${esc(uName(uid))}${uid === ME.uid ? " (나)" : ""}</option>`).join("");
  if (t === "task") return `<div class="composer-extra"><label class="cx"><span>담당자</span><select class="input" id="${pre}-assignee" data-bind="assignee" name="assignee"><option value="">선택 안 함</option>${memberOpts}</select></label><label class="cx"><span>마감일</span><input class="input" type="date" id="${pre}-due" data-bind="due" name="due" value="${esc(dr.due || "")}"></label>${repField(dr.repeat, pre)}<label class="cx"><span>우선순위</span><select class="input" id="${pre}-prio" data-bind="prio" name="prio">${PRIO.map((v) => `<option ${(dr.prio || "보통") === v ? "selected" : ""}>${v}</option>`).join("")}</select></label></div>${todoField(dr.todo, pre)}`;
  if (t === "event") return `<div class="composer-extra"><label class="cx"><span>날짜</span><input class="input" type="date" id="${pre}-date" data-bind="date" name="date" value="${esc(dr.date || TODAY())}" required></label><label class="cx"><span>시간</span><input class="input" type="time" id="${pre}-time" data-bind="time" name="time" value="${esc(dr.time || "")}"></label></div>`;
  return "";
}
// 첨부 고르기: 칸마다 따로 (프로젝트 id, '_quick', 댓글 등)
const attBtn = (key, label = "파일") => `<label class="att-btn" title="파일, 사진 첨부 (하나에 50MB까지)">📎 ${label}<input type="file" multiple data-act-change="pickFiles" data-key="${esc(key)}" hidden></label>`;
const attPick = (key) => `<div class="att-pick" data-att="${esc(key)}"></div>`;
function attDraw() { $$("[data-att]").forEach((el) => { const l = ui.attachs[el.dataset.att] || []; el.hidden = !l.length; el.innerHTML = l.map((f, i) => `<span class="chip">${fileIc(f)} ${esc(f.name)} <span class="muted">${fsize(f.size)}</span><button type="button" class="link" style="color:var(--muted)" data-act="unattach" data-key="${esc(el.dataset.att)}" data-v="${i}">✕</button></span>`).join(""); }); }
const postOpts = (dr) => `<label class="row muted opt" title="누가 확인했는지 보여요"><input type="checkbox" name="must" data-bind="must" ${dr.must ? "checked" : ""}> 📢 필독</label><label class="row muted opt" style="margin-right:auto"><input type="checkbox" name="pinned" data-bind="pinned" ${dr.pinned ? "checked" : ""}> 상단고정</label>`;
function composerView(p) {
  const dr = draftOf(p.id); const t = dr.kind || "post";
  // 평소에는 한 줄로 접혀 있어서 글이 먼저 보여요
  if (!ui.composeOpen && !hasDraft(p.id)) return `<div class="card compose-bar"><button class="cb-main" data-act="composeOpen" data-id="${p.id}" data-v="post">${avatar(ME.uid, "sm")}<span class="muted">글을 남겨 보세요</span></button>${COMPOSE_KINDS.slice(1).map(([k, i, l]) => `<button class="cb-k" data-act="composeOpen" data-id="${p.id}" data-v="${k}">${ic(i)} ${l}</button>`).join("")}</div>`;
  return `<form class="card composer" data-form="post" data-id="${p.id}">
    <div class="composer-types">${COMPOSE_KINDS.map(([k, i, l]) => `<button type="button" class="${t === k ? "on" : ""}" data-act="compose" data-id="${p.id}" data-v="${k}">${ic(i)} ${l}</button>`).join("")}</div>
    <div class="composer-body">
      <input class="ttl" id="d-title" data-bind="title" name="title" placeholder="${t === "post" ? "제목 (선택)" : t === "task" ? "업무 제목" : "일정 제목"}" value="${esc(dr.title || "")}" autocomplete="off">
      <textarea id="d-body" data-bind="body" data-mention name="body" rows="3" placeholder="${t === "post" ? "여기에 내용을 작성해 주세요" : "내용 (선택)"}">${esc(dr.body || "")}</textarea>
      ${kindFields(t, dr, p.id, "d")}
    </div>
    ${attPick(p.id)}
    <div class="composer-foot">${attBtn(p.id)}${postOpts(dr)}<button type="button" class="btn" data-act="composeClose" data-id="${p.id}">접기</button><button class="btn primary" type="submit" id="postBtn">올리기</button></div>
  </form>`;
}
// 어디서든 만들기: 프로젝트를 고르고 바로 글, 업무, 일정을 올려요
function quickView() {
  const q = ui.quick; const dr = draftOf("_quick"); const ps = myProjects().sort((a, b) => isFav(b) - isFav(a) || (b.lastAt || 0) - (a.lastAt || 0));
  if (!q.kind) return `<div class="modal-head"><h3>무엇을 만들까요?</h3><button class="icon-btn" aria-label="닫기" data-act="closeModal">✕</button></div><div class="modal-body mk-grid">
    ${[["post", "text", "글", "공지, 공유할 내용"], ["task", "task", "업무", "담당자와 마감일"], ["event", "cal", "일정", "함께 볼 날짜"]].map(([k, i, l, s]) => `<button data-act="quickKind" data-v="${k}"><span>${ic(i)}</span><b>${l}</b><small>${s}</small></button>`).join("")}
    ${isGuest() ? "" : `<button data-act="newAppr"><span>${ic("appr")}</span><b>결재</b><small>지출, 품의, 휴가</small></button><button data-act="newRoom"><span>${ic("chat")}</span><b>대화</b><small>1:1, 여러 명</small></button><button data-act="newProject"><span>${ic("folder")}</span><b>프로젝트</b><small>새 업무방</small></button>`}</div><div class="modal-foot"></div>`;
  if (!ps.length) return `<div class="modal-head"><h3>만들기</h3><button class="icon-btn" aria-label="닫기" data-act="closeModal">✕</button></div><div class="modal-body">${emptyBox("posts", "참여 중인 프로젝트가 없어요. 프로젝트를 먼저 만들어 주세요")}</div><div class="modal-foot"><button class="btn primary" data-act="newProject">새 프로젝트</button></div>`;
  const pid = ps.some((p) => p.id === q.pid) ? q.pid : ps[0].id; q.pid = pid; const L = { post: "글쓰기", task: "업무 만들기", event: "일정 만들기" }[q.kind];
  return `<form data-form="quick"><div class="modal-head"><h3>${L}</h3><button type="button" class="icon-btn" aria-label="닫기" data-act="closeModal">✕</button></div><div class="modal-body quick-b">
    <div class="field"><label>프로젝트</label><select data-act-change="quickProj">${ps.map((p) => `<option value="${p.id}" ${p.id === pid ? "selected" : ""}>${isFav(p) ? "★ " : ""}${esc(p.name)}</option>`).join("")}</select></div>
    <div class="field"><label>제목${q.kind === "post" ? " (선택)" : ""}</label><input id="q-title" name="title" data-bind="title" value="${esc(dr.title || "")}" autocomplete="off"></div>
    <div class="field"><label>내용${q.kind === "post" ? "" : " (선택)"}</label><textarea id="q-body" name="body" data-bind="body" data-mention data-pid="${pid}" rows="4">${esc(dr.body || "")}</textarea></div>
    ${kindFields(q.kind, dr, pid, "q")}${attPick("_quick")}
    <div class="row" style="flex-wrap:wrap;margin-top:12px">${attBtn("_quick")}${postOpts(dr)}</div></div>
    <div class="modal-foot"><button class="btn primary" id="quickBtn">올리기</button></div></form>`;
}
function postView(x) {
  const canEdit = x.author === ME.uid || isAdmin();
  const open = x.id in ui.openComments ? ui.openComments[x.id] : (x.comments || []).length > 0 && (x.comments || []).length <= 2;
  const cs = x.comments || [];
  let meta = "";
  if (x.kind === "task") {
    meta = `<div class="post-meta"><div class="status-btns">${STATUS.map((s) => `<button class="${x.status === s ? "on" : ""}" data-act="taskStatus" data-id="${x.id}" data-v="${s}">${s}</button>`).join("")}</div>
      ${todoList(x).length ? "" : `<label class="prog" title="진척도"><input type="range" min="0" max="100" step="10" value="${progOf(x)}" data-act-change="taskProg" data-id="${x.id}"><span>${progOf(x)}%</span></label>`}${prioChip(x)}${x.repeat ? `<span class="chip">🔁 ${esc(repL(x))}</span>` : ""}${x.assignee ? `<span class="chip">담당 ${esc(uName(x.assignee))}</span>` : '<span class="chip gray">담당자 없음</span>'}${x.due ? `<span class="chip ${x.due < TODAY() && x.status !== "완료" ? "bad" : ""}">마감 ${fmtDate(x.due)}</span>` : ""}</div>${todoView(x)}`;
  } else if (x.kind === "event") {
    meta = `<div class="post-meta"><span class="chip" style="color:#3156b5;border-color:#c9d6f5">📅 ${x.date ? fmtDate(x.date) : ""} ${esc(x.time || "")}</span></div>`;
  }
  return `<article class="card post" id="post-${x.id}">
    <div class="post-top">${byAvatar(x)}<div class="grow"><div class="who">${esc(byName(x))}${flowBy(x) ? ' <span class="chip gray" style="font-size:10.5px">플로우에서 옮김</span>' : ""}</div><div class="when">${fmtTime(x.at)}${x.editedAt ? ' <span class="muted">· 수정됨</span>' : ""}</div></div>${x.pinned ? `<span class="chip warn">📌 고정</span>` : ""}${kindChip(x)}</div>
    ${x.title ? `<h3>${esc(x.title)}</h3>` : ""}${bodyOf(x) ? `<div class="body">${fmtText(bodyOf(x))}</div>` : ""}${filesView(x.files)}${meta}${mustView(x)}
    <div class="reacts">${REACTS.map(([k, e, l]) => { const us = reactUsers(x, k); const on = us.includes(ME.uid); return `<button class="rx ${on ? "on" : ""}" data-act="react" data-id="${x.id}" data-v="${k}" title="${esc(us.map(uName).join(", ") || l)}">${e} ${l}${us.length ? ` <b>${us.length}</b>` : ""}</button>`; }).join("")}${reactUsers(x, "check").length ? `<span class="rx-who">확인: ${reactUsers(x, "check").map((u) => esc(uName(u))).join(", ")}</span>` : ""}</div>
    <div class="post-actions"><button data-act="toggleComments" data-id="${x.id}">💬 댓글 ${cs.length}</button><button data-act="pinPost" data-id="${x.id}">${x.pinned ? "고정 해제" : "📌 상단고정"}</button><button data-act="savePost" data-id="${x.id}" class="${isSaved(x.id) ? "on" : ""}">${isSaved(x.id) ? "🔖 보관됨" : "🔖 보관"}</button>${canEdit ? `<button data-act="editPost" data-id="${x.id}" style="margin-left:auto">수정</button><button data-act="delPost" data-id="${x.id}">삭제</button>` : ""}</div>
    ${`<div class="comments" ${open ? "" : "hidden"}>${cs.map((c) => `<div class="comment">${avatar(c.uid, "sm")}<div class="grow"><b>${esc(uName(c.uid))}</b><span>${c.files && c.auto ? "" : fmtText(c.text)}</span>${c.files ? filesView(c.files) : ""}<div class="muted" style="font-size:12px">${fmtTime(c.at)}</div></div>${c.uid === ME.uid ? `<button class="link" style="color:var(--muted);font-weight:400" data-act="delComment" data-id="${x.id}" data-cid="${c.id}">삭제</button>` : ""}</div>`).join("")}
      ${attPick("c_" + x.id)}<form class="comment-form" data-form="comment" data-id="${x.id}">${attBtn("c_" + x.id, "")}<input id="cm-${x.id}" name="text" placeholder="댓글을 입력하세요 (@로 멘션)" autocomplete="off" data-mention data-pid="${x.projectId}"><button class="btn sm">등록</button></form></div>`}
  </article>`;
}
const linkify = (s) => s.replace(/(https?:\/\/[^\s<]+)/g, '<a href="$1" target="_blank" rel="noopener" style="color:var(--accent);text-decoration:underline">$1</a>');

// 업무 목록: 마감일로 묶은 목록 / 상태별 보드 (보드는 PC에서 끌어서 옮길 수 있어요)
function taskRow(x, showProject) {
  const t = TODAY(); const done = x.status === "완료"; const l = todoList(x); const late = x.due && x.due < t && !done;
  return `<div class="trow ${done ? "done" : ""}" data-act="openPost" data-id="${x.id}"><button class="tick ${done ? "on" : ""}" data-act="quickDone" data-id="${x.id}" title="${done ? "완료 취소" : "완료로 바꾸기"}" aria-label="${done ? "완료 취소" : "완료로 바꾸기"}"></button>
    <div class="grow" style="min-width:0"><div class="tt">${prioChip(x)}<span>${esc(x.title)}</span></div>
      <div class="ts">${x.due ? `<span class="${late ? "late" : x.due === t && !done ? "today" : ""}">${late ? `${dayGap(x.due)}일 지남` : x.due === t ? "오늘까지" : fmtDate(x.due)}</span>` : ""}${x.repeat ? `<span>🔁 ${esc(repL(x))}</span>` : ""}${l.length ? `<span>☑ ${l.filter((i) => i.d).length}/${l.length}</span>` : progOf(x) && !done ? `<span>${progOf(x)}%</span>` : ""}${showProject ? `<span class="ellipsis"><i class="dot" style="background:${(D.projects[x.projectId] || {}).color}"></i> ${esc((D.projects[x.projectId] || {}).name || "")}</span>` : ""}</div></div>
    <select class="st-pill s-${STATUS.indexOf(x.status)}" data-act="noop" data-act-change="taskStatus" data-id="${x.id}" aria-label="상태">${STATUS.map((v) => `<option ${x.status === v ? "selected" : ""}>${v}</option>`).join("")}</select>
    ${x.assignee ? avatar(x.assignee, "sm") : '<span class="avatar sm none" title="담당자 없음">?</span>'}</div>`;
}
function taskList(list, showProject, pid) {
  const t = TODAY(); const f = ui.taskFilter; const board = ui.taskView === "board";
  const byDue = (a, b) => (a.due || "9").localeCompare(b.due || "9") || PRIO.indexOf(a.prio || "보통") - PRIO.indexOf(b.prio || "보통");
  const doneL = list.filter((x) => x.status === "완료").sort((a, b) => (b.due || "").localeCompare(a.due || "") || b.at - a.at); const doneN = ui.taskDoneAll ? doneL.length : 5;
  const moreDone = doneL.length > 5 ? `<button class="link td-more" data-act="taskDoneAll">${ui.taskDoneAll ? "접기" : `끝난 업무 ${doneL.length - 5}개 더 보기`}</button>` : "";
  const bar = `<div class="task-bar"><div class="seg"><button class="${board ? "" : "on"}" data-act="taskView" data-v="list">목록</button><button class="${board ? "on" : ""}" data-act="taskView" data-v="board">보드</button></div>
    ${board ? "" : `<select class="input feed-filter" data-act-change="taskFilterSel">${[["all", "모든 상태"], ...STATUS.map((v) => [v, v])].map(([k, l]) => `<option value="${k}" ${f === k ? "selected" : ""}>${l} ${k === "all" ? list.length : list.filter((x) => x.status === k).length}</option>`).join("")}</select>`}
    <span class="grow"></span><button class="btn primary" data-act="quickTask" data-id="${pid || ""}">${ic("plus")} 업무 추가</button></div>`;
  if (board) return `${bar}<div class="board">${STATUS.map((v, i) => { const l = v === "완료" ? doneL : list.filter((x) => x.status === v).sort(byDue); return `<section class="bcol" data-drop="${v}"><h4><i class="b${i}"></i>${v} <span class="muted">${l.length}</span></h4>${(v === "완료" ? l.slice(0, doneN) : l).map((x) => { const td = todoList(x); const late = x.due && x.due < t && v !== "완료"; return `<div class="bcard" draggable="true" data-act="openPost" data-id="${x.id}">${prioChip(x)}<b>${esc(x.title)}</b>${showProject ? `<div class="muted ellipsis" style="font-size:12px"><i class="dot" style="background:${(D.projects[x.projectId] || {}).color};width:9px;height:9px"></i> ${esc((D.projects[x.projectId] || {}).name || "")}</div>` : ""}<div class="row bfoot">${x.due ? `<span class="chip ${late ? "bad" : "gray"}">${late ? `${dayGap(x.due)}일 지남` : x.due === t ? "오늘까지" : fmtDate(x.due).replace(/ \(.*/, "")}</span>` : ""}${x.repeat ? "<span>🔁</span>" : ""}${td.length ? `<span class="muted">☑ ${td.filter((k) => k.d).length}/${td.length}</span>` : ""}<span class="grow"></span>${x.assignee ? avatar(x.assignee, "sm") : ""}</div></div>`; }).join("") || '<div class="bnone">없음</div>'}${v === "완료" ? moreDone : ""}</section>`; }).join("")}</div>`;
  const rows = list.filter((x) => f === "all" || x.status === f); const openL = rows.filter((x) => x.status !== "완료").sort(byDue); const wk = addDays(t, 7);
  const G = [["지난 업무", openL.filter((x) => x.due && x.due < t && x.status !== "보류"), "late"], ["오늘", openL.filter((x) => x.due === t && x.status !== "보류")], ["7일 안에", openL.filter((x) => x.due > t && x.due <= wk && x.status !== "보류")], ["나중에", openL.filter((x) => x.due > wk && x.status !== "보류")], ["마감일 없음", openL.filter((x) => !x.due && x.status !== "보류")], ["보류", openL.filter((x) => x.status === "보류")], ["완료", f === "all" || f === "완료" ? doneL.slice(0, doneN) : [], "end"]].filter((g) => g[1].length);
  return bar + (G.map(([n, l, c]) => `<div class="tgrp ${c || ""}">${n} <span>${n === "완료" ? doneL.length : l.length}</span></div><div class="card tlist">${l.map((x) => taskRow(x, showProject)).join("")}</div>${n === "완료" ? moreDone : ""}`).join("") || emptyBox("noti", "업무가 없어요", `<button class="btn sm" data-act="quickTask" data-id="${pid || ""}">업무 추가하기</button>`));
}
function tasksView() {
  const all = visiblePosts().filter((x) => x.kind === "task"); const open = (l) => l.filter((x) => x.status !== "완료").length;
  const S = { mine: all.filter((x) => x.assignee === ME.uid), asked: all.filter((x) => x.author === ME.uid && x.assignee !== ME.uid), all };
  return `<div class="page"><div class="page-head hide-m"><h1>전체 업무</h1></div>
    <div class="tabs">${[["mine", "내가 맡은 업무"], ["asked", "내가 부탁한 업무"], ["all", "전체"]].map(([k, l]) => `<button class="${ui.taskScope === k ? "on" : ""}" data-act="taskScope" data-v="${k}">${l} <span class="muted">${open(S[k])}</span></button>`).join("")}</div>
    ${taskList(S[ui.taskScope] || all, true, "")}</div>`;
}

// ── 금일 매출 ──
function salesView() {
  const d = ui.salesDate; const t = TODAY();
  if (MODE === "fb") [d.slice(0, 7), addDays(d, -7).slice(0, 7)].forEach((ym) => { if (ym !== t.slice(0, 7)) FB.loadSalesMonth(ym); });
  const rows = daySales(d); const total = dayTotal(d); const prev = dayTotal(addDays(d, -1));
  const net = rows.reduce((a, s) => a + (s.v ? s.v.net : 0), 0); const guests = rows.reduce((a, s) => a + (s.v ? s.v.guests : 0), 0);
  let monthSum = 0; for (let day = d.slice(0, 8) + "01"; day <= d; day = addDays(day, 1)) monthSum += dayTotal(day);
  const diff = prev ? Math.round(((total - prev) / prev) * 100) : null;
  const week = []; for (let i = 6; i >= 0; i--) { const day = addDays(d, -i); week.push({ day, v: dayTotal(day) }); }
  const wmax = Math.max(1, ...week.map((w) => w.v));
  const noAccess = salesStores().filter((s) => blocked.has("sales:" + s.id));
  return `<div class="page">
    <div class="page-head"><div><h1 class="hide-m">금일 매출</h1><p>업무일지에 적은 매출이 자동으로 모여요.</p></div>
      <div class="row" style="flex-wrap:wrap"><button class="icon-btn" data-act="salesDay" data-v="-1">${ic("back")}</button><input type="date" class="input" style="width:auto" id="salesDate" data-fresh="1" value="${d}" data-act-change="salesDate"><button class="icon-btn" data-act="salesDay" data-v="1" ${d >= t ? "disabled" : ""}>${ic("next")}</button>${d !== t ? '<button class="btn sm" data-act="salesDay" data-v="0">오늘</button>' : ""}</div></div>
    <div class="kpi" style="margin-bottom:18px">
      <div class="kpi-box main"><div class="k">${d === t ? "오늘" : fmtDate(d)} 총매출</div><div class="v">${won(total)}</div></div>
      <div class="kpi-box"><div class="k">순매출</div><div class="v">${won(net)}</div></div>
      <div class="kpi-box"><div class="k">전날 대비</div><div class="v" style="color:${diff == null ? "inherit" : diff >= 0 ? "var(--good)" : "var(--bad)"}">${diff == null ? "-" : (diff >= 0 ? "▲ " : "▼ ") + Math.abs(diff) + "%"}</div></div>
      <div class="kpi-box"><div class="k">${Number(d.slice(5, 7))}월 누계</div><div class="v">${man(monthSum)}<small>원</small></div></div>
    </div>
    <div class="sales-layout">
      <section class="card"><div class="card-head"><h3>매장별</h3></div><div class="card-body table-wrap">
        <table class="table"><thead><tr><th>매장</th><th class="num">총매출</th><th class="num hide-m">순매출</th><th class="num">객수</th></tr></thead><tbody>
        ${rows.map((s) => `<tr><td><b>${esc(s.name)}</b><div class="muted" style="font-size:12px">${esc(s.sub || "")}</div></td>${s.v ? `<td class="num">${won(s.v.total)}</td><td class="num hide-m">${won(s.v.net)}</td><td class="num">${s.v.guests ? s.v.guests + "명" : "-"}</td>` : `<td class="num" colspan="3"><span class="chip gray">${blocked.has("sales:" + s.id) ? "볼 권한 없음" : "미입력"}</span></td>`}</tr>`).join("")}
        </tbody><tfoot><tr><td>합계</td><td class="num">${won(total)}</td><td class="num hide-m">${won(net)}</td><td class="num">${guests ? guests + "명" : "-"}</td></tr></tfoot></table>
        <div class="row" style="margin-top:14px;flex-wrap:wrap"><button class="btn" data-act="copySales">${ic("copy").replace("<svg", '<svg width="16" height="16"')} 카톡 공유용 복사</button>${worklogLink("btn primary", `${ic("book").replace("<svg", '<svg width="16" height="16"')} 업무일지에서 입력`)}</div>
        ${noAccess.length ? `<p class="muted" style="font-size:12.5px">일부 매장은 업무일지 권한상 이 계정으로 볼 수 없어요. (관리자·임원은 모두 보여요)</p>` : ""}
      </div></section>
      <section class="card"><div class="card-head"><h3>최근 7일</h3><span class="muted" style="font-size:13px">전체 매장 합계</span></div><div class="card-body">
        <div class="week-chart">${week.map((w) => `<div class="col ${w.day === d ? "today" : ""}"><span class="amt">${w.v ? man(w.v) : ""}</span><i style="height:${(w.v / wmax) * 120}px"></i><span>${Number(w.day.slice(8))}일 ${DOW[new Date(w.day + "T00:00:00").getDay()]}</span></div>`).join("")}</div>
      </div></section>
    </div>
    ${monthTable(d)}</div>`;
}
// 한 달 일자별 매출표 (날짜를 누르면 그 날로 이동)
function monthTable(d) {
  const ym = d.slice(0, 7); const last = new Date(+ym.slice(0, 4), +ym.slice(5, 7), 0).getDate(); const sts = salesStores(); const t = TODAY();
  const days = []; for (let i = 1; i <= last; i++) { const day = `${ym}-${pad(i)}`; if (day > t) break; days.push(day); }
  const sum = (day) => sts.reduce((a, st) => a + ((D.sales[st.id + "|" + day] || {}).total || 0), 0);
  const tot = sts.map((st) => days.reduce((a, day) => a + ((D.sales[st.id + "|" + day] || {}).total || 0), 0));
  return `<section class="card" style="margin-top:18px"><div class="card-head"><h3>${Number(ym.slice(5))}월 일자별 매출</h3><span class="muted" style="font-size:13px">총매출 기준</span></div><div class="card-body table-wrap">
    <table class="table month-table"><thead><tr><th>날짜</th>${sts.map((st) => `<th class="num">${esc(st.name)}</th>`).join("")}${sts.length > 1 ? '<th class="num">합계</th>' : ""}</tr></thead><tbody>
    ${days.slice().reverse().map((day) => { const w = new Date(day + "T00:00:00").getDay(); return `<tr class="${w === 0 ? "sun" : w === 6 ? "sat" : ""} ${day === d ? "sel" : ""}" data-act="salesPick" data-v="${day}" style="cursor:pointer"><td>${Number(day.slice(8))}일 (${DOW[w]})</td>${sts.map((st) => { const v = D.sales[st.id + "|" + day]; return `<td class="num">${v ? v.total.toLocaleString("ko-KR") : '<span class="muted">-</span>'}</td>`; }).join("")}${sts.length > 1 ? `<td class="num"><b>${sum(day) ? sum(day).toLocaleString("ko-KR") : "-"}</b></td>` : ""}</tr>`; }).join("")}
    </tbody><tfoot><tr><td>합계</td>${tot.map((v) => `<td class="num">${v.toLocaleString("ko-KR")}</td>`).join("")}${sts.length > 1 ? `<td class="num">${tot.reduce((a, b) => a + b, 0).toLocaleString("ko-KR")}</td>` : ""}</tr></tfoot></table>
  </div></section>`;
}
function salesText() {
  const d = ui.salesDate; const rows = daySales(d);
  return [`[${CFG.company || ""} ${fmtDate(d)} 매출]`, ...rows.map((s) => `· ${s.name}: ${s.v ? won(s.v.total) : "미입력"}`), `합계: ${won(dayTotal(d))}`].join("\n");
}

// ── 캘린더 ──
function calendarView() {
  const [y, m] = ui.calMonth.split("-").map(Number);
  const first = new Date(y, m - 1, 1); const start = new Date(y, m - 1, 1 - first.getDay());
  const days = new Date(y, m, 0).getDate(); const weeks = Math.ceil((first.getDay() + days) / 7);
  const f = ui.calFilter; const t = TODAY();
  const myDue = myOpenTasks().filter((x) => x.due).map((x) => ({ id: x.id, title: x.title, date: x.due, endDate: "", time: "", scope: "task", owner: x.author, memo: "", src: "post", projectId: x.projectId }));
  const evs = [...allEvents(), ...myDue].filter((e) => f === "all" || e.scope === f);
  let cells = "";
  for (let i = 0; i < weeks * 7; i++) {
    const dd = new Date(start); dd.setDate(start.getDate() + i); const day = ymd(dd);
    const list = eventsOn(evs, day);
    cells += `<div class="day ${dd.getMonth() !== m - 1 ? "other" : ""} ${day === t ? "today" : ""} ${dd.getDay() === 0 ? "sun" : dd.getDay() === 6 ? "sat" : ""}" data-act="calSel" data-v="${day}" style="${day === ui.calSel ? "box-shadow:inset 0 0 0 2px var(--accent)" : ""}"><span class="d">${dd.getDate()}</span>
      ${list.slice(0, 3).map((e) => `<span class="ev ${e.scope}" ${e.color ? `style="background:${e.color}22;color:${e.color}"` : ""}>${e.time ? esc(e.time) + " " : ""}${esc(e.title)}</span>`).join("")}${list.length > 3 ? `<span class="muted" style="font-size:11px">+${list.length - 3}</span>` : ""}</div>`;
  }
  const selList = eventsOn(evs, ui.calSel);
  return `<div class="page">
    <div class="cal-head"><button class="icon-btn" data-act="calMove" data-v="-1">${ic("back")}</button><h2>${y}년 ${m}월</h2><button class="icon-btn" data-act="calMove" data-v="1">${ic("next")}</button><button class="btn sm" data-act="calMove" data-v="0">오늘</button>
      <span class="grow"></span><div class="seg">${[["all", "전체"], ["team", "단체"], ["personal", "개인"], ["task", "내 업무"]].map(([k, l]) => `<button class="${f === k ? "on" : ""}" data-act="calFilter" data-v="${k}">${l}</button>`).join("")}</div>
      <button class="btn primary" data-act="newEvent">${ic("plus").replace("<svg", '<svg width="16" height="16"')} 일정 추가</button></div>
    <div class="legend" style="margin-bottom:10px"><span><i style="background:var(--accent)"></i>단체(회사·프로젝트)</span><span><i style="background:#3a6fd9"></i>개인 (나만 보여요)</span><span><i style="background:#1f9d6b"></i>내 업무 마감일</span></div>
    <div class="cal">${DOW.map((w, i) => `<div class="dow ${i === 0 ? "sun" : i === 6 ? "sat" : ""}">${w}</div>`).join("")}${cells}</div>
    <section class="card" style="margin-top:16px"><div class="card-head"><h3>${fmtDate(ui.calSel)}</h3><button class="link" data-act="newEvent">＋ 이 날 일정 추가</button></div><div class="card-body">
      ${selList.map((e) => `<div class="list-item" data-act="${e.src === "cal" ? "openEvent" : "openPost"}" data-id="${e.id}" style="cursor:pointer"><span class="chip ${e.scope === "personal" ? "" : e.scope === "task" ? "good" : "accent"}" ${e.scope === "personal" ? 'style="color:#3156b5;border-color:#c9d6f5"' : ""}>${e.scope === "personal" ? "개인" : e.scope === "task" ? "업무 마감" : "단체"}</span><div class="grow"><div class="title">${esc(e.title)}</div><div class="sub">${[e.time, e.endDate ? `~ ${fmtDate(e.endDate)}` : "", e.projectId ? (D.projects[e.projectId] || {}).name : "", uName(e.owner), e.memo].filter(Boolean).map(esc).join(" · ")}</div></div></div>`).join("") || '<div class="empty">일정이 없어요</div>'}
    </div></section></div>`;
}

// ── 전자결재 (플로우·싸인투게더처럼: 양식 → 결재라인 → 편집 → 기타정보) ──
// 기본 양식. 관리자는 '전자결재 양식 등록'에서 양식을 더 만들 수 있어요 (work_forms)
const FORMS = [
  { id: "draft", name: "기안지", desc: "일반 기안 (제목·상세내용)", kind: "memo", cat: "일반" },
  { id: "expense", name: "지출결의서", desc: "합계 금액 / 공급가액·부가세 구분 중 골라 적어요 · 자동 계산", kind: "expense", cat: "지출" },
  { id: "leave", name: "휴가 신청서", desc: "휴가, 연차 신청 · 휴가 일수 자동 계산", kind: "leave", cat: "인사" },
  { id: "report", name: "업무보고서", desc: "업무 보고", kind: "memo", cat: "일반" },
];
const OLD_FORMS = [
  { id: "memo", name: "품의서", desc: "품의 내용 + 금액 내역 자동 합계", kind: "pumui", cat: "일반" },
  { id: "expenseSum", name: "지출결의서 (합계 금액)", desc: "부가세 포함 금액으로 적어요 · 자동 합계", kind: "expense", cat: "지출", vat: false },
  { id: "expenseVat", name: "지출결의서 (공급가액·부가세 구분)", desc: "세금계산서처럼 공급가액·부가세를 나눠 적어요 · 자동 계산", kind: "expense", cat: "지출", vat: true },
  { id: "purchase", name: "구매요청서 (합계 금액)", desc: "물품 구매 요청 · 자동 합계", kind: "purchase", cat: "지출", vat: false },
  { id: "purchaseVat", name: "구매요청서 (공급가액·부가세 구분)", desc: "공급가액·부가세를 나눠 적는 구매 요청 · 자동 계산", kind: "purchase", cat: "지출", vat: true },
  { id: "card", name: "법인카드 사용내역서", desc: "사용일·사용처·금액 · 자동 합계", kind: "card", cat: "지출", vat: false },
  { id: "leave", name: "휴가 신청서", desc: "휴가, 연차 신청 · 휴가 일수 자동 계산", kind: "leave", cat: "인사" },
  { id: "report", name: "업무보고서", desc: "업무 보고", kind: "memo", cat: "일반" },
];
const FORM_KINDS = { memo: "기안지 모양 (제목·상세내용)", pumui: "품의서 모양 (내용 + 금액 내역·자동 합계)", expense: "지출결의서 모양 (내역·자동 합계)", purchase: "구매요청서 모양 (내역·자동 합계)", card: "카드 사용내역 모양 (사용일·사용처·금액·자동 합계)", leave: "휴가 신청서 모양" };
const allForms = () => FORMS.map((f) => ({ ...f, builtin: true }));
// 회사 기본 결재선: 예) 1차 상무님 결재 → 회계 담당 결재 확인. 대표님은 임원이라 '결재 문서 조회'에서 언제든 열람
const baseLine = () => { const x = D.forms._line; return x && (x.line || []).length ? x : null; };
const formOf = (id) => FORMS.find((f) => f.id === id) || OLD_FORMS.find((f) => f.id === id) || vis("forms").find((f) => f.id === id) || FORMS[0];
// 결재선은 정해져 있어요: 결재 상무님 → 담당 최예리(모든 문서 열람) · 대표님(모든 문서 열람·반려). 사람을 고르지 않아요
const findUser = (name, re, role) => { const us = Object.values(D.users).filter((u) => u.active !== false); return us.find((u) => u.name === name || u.displayName === name) || us.find((u) => re.test(u.title || "") && (!role || u.role === role)); };
function fixedLine() {
  const b0 = baseLine(); const exec = findUser("임해경", /상무/, "exec") || findUser("", /상무/) || (b0 && D.users[((b0.line || [])[0] || {}).uid]); const ceo = findUser("송정은", /대표/) || (b0 && D.users[(b0.overseers || [])[0]]); const handler = findUser("최예리", /^$/) || (baseLine() && D.users[(baseLine().handlers || [])[0]]);
  let line = exec ? [{ uid: exec.uid, kind: "approve" }] : [];
  if (exec && exec.uid === ME.uid) line = ceo && ceo.uid !== ME.uid ? [{ uid: ceo.uid, kind: "approve" }] : []; // 상무님이 올린 문서는 대표님이 결재
  return { line, handlers: handler ? [handler.uid] : [], overseers: ceo && ceo.uid !== ME.uid && !line.some((x) => x.uid === ceo.uid) ? [ceo.uid] : [], refs: [] };
}
const LEAVE_KINDS = ["휴가", "연차", "반차", "출산", "경조사", "기타"];
const n0 = (v) => num(v);
const money = (n) => Math.round(n || 0).toLocaleString("ko-KR");
const isMoneyKind = (k) => ["expense", "purchase", "expenseManual", "card", "pumui"].includes(k);
// 한 줄 계산 (자동)
//  · 수량×단가 → 금액. 수량을 비우면 1개로 봐요
//  · 금액(합계)만 적어도 돼요. 부가세 구분 양식이면 합계에서 공급가액(÷1.1)·부가세를 자동으로 나눠요
//  · 부가세 칸을 직접 고치면 그 값 (면세는 0)
const hasV = (v) => v !== undefined && v !== "" && v !== null;
function rowCalc(r, vatMode, kind) {
  if (kind === "expenseManual") { const t = n0(r.amount); return { supply: t, vat: 0, total: t, autoVat: 0 }; }
  const qty = !hasV(r.qty) && hasV(r.price) ? 1 : n0(r.qty);
  const byQty = hasV(r.price) ? qty * n0(r.price) : 0;
  if (!vatMode) { const t = hasV(r.gross) ? n0(r.gross) : byQty; return { supply: t, vat: 0, total: t, autoVat: 0 }; }
  if (hasV(r.gross)) { // 합계를 직접 적으면 수량·단가가 있어도 그 금액을 써요
    const total = n0(r.gross); const s0 = Math.round(total / 1.1); const autoVat = total - s0; const vat = hasV(r.vat) ? n0(r.vat) : autoVat;
    return { supply: total - vat, vat, total, autoVat };
  }
  const supply = byQty; const autoVat = Math.round(supply * 0.1); const vat = hasV(r.vat) ? n0(r.vat) : autoVat;
  return { supply, vat, total: supply + vat, autoVat };
}
function apprCalc(kind, rows, vatMode) {
  return (rows || []).reduce((a, r) => { const c = rowCalc(r, vatMode, kind); return { supply: a.supply + c.supply, vat: a.vat + c.vat, total: a.total + c.total }; }, { supply: 0, vat: 0, total: 0 });
}
const apprSum = (kind, rows, vatMode) => apprCalc(kind, rows, vatMode).total;
function leaveDays(d) {
  if (!d.from) return 0; if (/반차/.test(d.leaveType || "")) return 0.5;
  const a = new Date(d.from + "T00:00:00"), b = new Date((d.to || d.from) + "T00:00:00");
  return Math.max(1, Math.round((b - a) / 864e5) + 1);
}
const apprDone = (a) => (a.line || []).filter((s) => s.status === "ok").length;
const lineKind = (s) => (s.kind === "agree" ? "합의" : "결재");
function apprState(a) {
  if (a.status === "pending") return apprDone(a) ? ["결재 진행중", "accent"] : ["상대승인대기중", "gray"];
  if (a.status === "approved") return (a.handlers || []).length && !a.handledAt ? ["결재 확인 대기", "warn"] : ["완료", "good"];
  if (a.status === "rejected") return [a.rejectedBy ? `반려 (${uName(a.rejectedBy)})` : "반려", "bad"];
  return ["회수", "gray"];
}
const myHandle = (a) => a.status === "approved" && (a.handlers || []).includes(ME.uid) && !a.handledAt;
const involved = (a) => a.author === ME.uid || (a.approvers || []).includes(ME.uid) || (a.line || []).some((s) => s.uid === ME.uid);
const apprDept = (uid) => { const u = user(uid); return u.dept || (u.role === "staff" ? storeName(u.storeId) : u.role === "guest" ? "외부" : "본사"); };
const PLACES = () => ["본사", ...(CFG.stores || []).map((s) => s.name)];

// 문서 종이 (편집할 때는 입력칸, 볼 때는 글자) — 보내 주신 플로우 양식 모양
function apprPaper(kind, d, rows, edit, meta) {
  d = d || {}; rows = rows || [];
  const fld = (k, ph, type) => (edit ? `<input class="pin" data-aw="data.${k}" value="${esc(d[k] || "")}" placeholder="${esc(ph || "")}" ${type ? `type="${type}"` : ""}>` : `<span>${esc(d[k] || "")}</span>`);
  const area = (k, ph, rowsN) => (edit ? `<textarea class="pin" data-aw="data.${k}" rows="${rowsN || 4}" placeholder="${esc(ph || "")}">${esc(d[k] || "")}</textarea>` : `<div style="white-space:pre-wrap;min-height:${(rowsN || 2) * 10}px">${fmtText(d[k] || "")}</div>`);
  const radio = (k, opts) => `<div class="rads">${opts.map((o) => edit ? `<label><input type="radio" name="r-${k}" data-aw="data.${k}" value="${esc(o)}" ${d[k] === o ? "checked" : ""}> ${esc(o)}</label>` : `<span class="${d[k] === o ? "sel" : ""}">${d[k] === o ? "◉" : "○"} ${esc(o)}</span>`).join('<span class="sl">/</span>')}</div>`;
  const nameRow = (label) => `<tr><th>${label}</th><td class="sub-th">이름</td><td class="auto-f">${esc(d.name || uName(meta.author))}${d.position ? ` <span class="muted">${esc(d.position)}</span>` : ""}${edit ? '<span class="auto-tag">자동</span>' : ""}</td><td class="sub-th">사업장</td><td class="auto-f">${esc(d.place || apprDept(meta.author))}</td></tr>`;
  const title = `<tr><th>제목</th><td colspan="4">${fld("title", "제목 입력")}</td></tr>`;
  let html = "";
  if (isMoneyKind(kind)) {
    const vat = kind !== "expenseManual" && kind !== "card" && !!d.vatMode; const pur = kind === "purchase", card = kind === "card", pum = kind === "pumui"; const tot = apprCalc(kind, rows, vat);
    const shown = edit ? rows : rows.filter((r) => Object.values(r).some((v) => v !== "" && v != null));
    const numIn = (i, k, ph) => `<input class="pin num" data-aw="rows.${i}.${k}" value="${esc(rows[i][k] ?? "")}" inputmode="numeric" placeholder="${ph}">`;
    const txt = (i, k, ph, type) => (edit ? `<input class="pin" data-aw="rows.${i}.${k}" value="${esc(rows[i][k] || "")}" placeholder="${ph}" ${type ? `type="${type}"` : ""}>` : esc(card && k === "date" && rows[i][k] ? fmtDate(rows[i][k]) : rows[i][k] || ""));
    // 합계 칸: 편집할 때는 입력칸(비워 두면 자동 계산값이 흐리게 보여요), 볼 때는 숫자
    const grossIn = (i, c) => (edit ? `<input class="pin num b" data-aw="rows.${i}.gross" data-aw-sum="${i}" value="${esc(rows[i].gross ?? "")}" inputmode="numeric" placeholder="${money(c.total)}" title="금액만 알면 여기에 바로 적어도 돼요">` : money(c.total));
    const item0 = pur ? "품명" : "항목";
    const head = card ? ["사용일", "사용처", "내용", "금액(원)", "비고"] : vat ? [item0, "수량", "단가", "공급가액", "부가세", "합계금액", "비고"] : [item0, "수량", "단가", "금액(원)", "비고"];
    const body = shown.map((r, i0) => {
      const i = edit ? i0 : rows.indexOf(r); const c = rowCalc(r, vat, kind);
      const q = edit ? numIn(i, "qty", "1") : hasV(r.qty) || hasV(r.price) ? money(hasV(r.qty) ? n0(r.qty) : 1) : ""; const pr = edit ? numIn(i, "price", "단가") : hasV(r.price) ? money(n0(r.price)) : "";
      let ci = 0; const cells = card
        ? `<td>${txt(i, "date", "", "date")}</td><td>${txt(i, "place", "사용처")}</td><td>${txt(i, "item", "내용")}</td><td class="num">${grossIn(i, c)}</td><td>${txt(i, "note", "비고")}</td>`
        : vat
        ? `<td>${txt(i, "item", item0)}</td><td class="num">${q}</td><td class="num">${pr}</td><td class="num" data-aw-supply="${i}">${money(c.supply)}</td><td class="num">${edit ? `<input class="pin num" data-aw="rows.${i}.vat" value="${esc(r.vat ?? "")}" inputmode="numeric" placeholder="${money(c.autoVat)}" data-aw-vatph="${i}" title="비워 두면 10% 자동, 면세면 0">` : money(c.vat)}</td><td class="num b">${grossIn(i, c)}</td><td>${txt(i, "note", "비고")}</td>`
        : `<td>${txt(i, "item", item0)}</td><td class="num">${q}</td><td class="num">${pr}</td><td class="num b">${grossIn(i, c)}</td><td>${txt(i, "note", "비고")}</td>`;
      return `<tr class="ri" data-n="${shown.indexOf(r) + 1}">${cells.replace(/<td/g, () => `<td data-l="${head[ci++] || ""}"`)}${edit ? `<td class="del"><button type="button" class="link" data-act="awDelRow" data-v="${i}" title="이 줄 지우기">✕</button></td>` : ""}</tr>`;
    }).join("");
    const lead = card ? 3 : 3;
    const sumRow = vat
      ? `<tr class="sum"><td colspan="3">합계</td><td class="num" data-l="공급가액" id="awSupply">${money(tot.supply)}</td><td class="num" data-l="부가세" id="awVat">${money(tot.vat)}</td><td class="num" data-l="합계금액" id="awTotal2">${money(tot.total)}</td><td></td>${edit ? "<td></td>" : ""}</tr>`
      : `<tr class="sum"><td colspan="${lead}">합계</td><td class="num" data-l="금액(원)" id="awTotal2">${money(tot.total)}</td><td></td>${edit ? "<td></td>" : ""}</tr>`;
    const hint = edit ? `<div class="aw-hint">${card ? "금액 칸에 적으면 합계가 자동으로 더해져요." : vat ? "수량×단가를 적으면 공급가액·부가세(10%)·합계가 자동 계산돼요. 영수증처럼 <b>합계금액만</b> 알면 합계 칸에 바로 적으세요. 공급가액·부가세가 자동으로 나뉘어요. 합계 칸에 적은 금액이 우선이에요. 면세는 부가세 칸에 0." : "수량×단가를 적으면 금액이 자동 계산돼요. 금액만 알면 금액 칸에 바로 적어도 돼요."}</div>` : "";
    const vatSwitch = edit && kind !== "expenseManual" && !card && !d.vatFixed ? `<div class="rads" style="margin-top:6px"><label><input type="radio" name="vm" data-act-change="awVat" value="0" ${vat ? "" : "checked"}> 합산 금액으로 적기</label><label><input type="radio" name="vm" data-act-change="awVat" value="1" ${vat ? "checked" : ""}> 공급가액·부가세 따로 적기</label></div>` : "";
    const reasonL = pur ? "구매사유" : card ? "사용목적" : pum ? "품의내용" : "지출사유";
    html = `<table class="paper-t">${title}${nameRow(pur || pum ? "요청자" : card ? "사용자" : "신청자")}
      <tr><th>${reasonL}</th><td colspan="4">${area("reason", pum ? "품의할 내용을 적어 주세요" : reasonL.replace("사유", " 사유").replace("목적", " 목적"), pum ? 6 : 3)}</td></tr>
      <tr><th>금액</th><td colspan="4"><b id="awTotal">${money(tot.total)}</b> 원 ${vat ? `<span class="muted" style="font-size:12px">(공급가액 <span id="awSupply2">${money(tot.supply)}</span> + 부가세 <span id="awVat2">${money(tot.vat)}</span>)</span>` : ""}${vatSwitch}</td></tr></table>
      <table class="paper-t rows"><tr class="hd">${head.map((h) => `<th>${h}</th>`).join("")}${edit ? "<th></th>" : ""}</tr>
      ${body || `<tr><td colspan="${head.length}" class="muted" style="text-align:center">내역 없음</td></tr>`}${sumRow}</table>${hint}
      ${edit ? `<div class="aw-rowbtns"><button type="button" class="btn sm" data-act="awAddRow">＋ 한 줄 추가</button><button type="button" class="btn sm" data-act="awAddRow" data-v="5">＋ 5줄 추가</button><button type="button" class="btn sm" data-act="awTrimRows">빈 줄 지우기</button><span class="muted">마지막 줄에서 Enter를 누르면 새 줄이 생겨요 · 줄 끝 ✕로 지우기</span></div>` : ""}
      <table class="paper-t">${pur ? `<tr><th>구매처</th><td colspan="4">${fld("vendor", "구매처 (선택)")}</td></tr>` : card ? `<tr><th>카드</th><td colspan="4">${fld("cardName", "카드 이름 / 끝 4자리 (선택)")}</td></tr>` : pum ? "" : `<tr><th>입금계좌</th><td colspan="4">${fld("account", "은행 / 계좌번호 / 예금주")}</td></tr>`}
      <tr><th>기타</th><td colspan="4">${area("etc", "기타 (선택)", 2)}</td></tr></table>
      <p class="paper-foot">${pur ? "위와 같이 구매를 요청합니다." : card ? "위와 같이 법인카드 사용 내역을 보고합니다." : pum ? "위와 같이 품의하오니 검토 후 재가 바랍니다." : "위 금액을 영수(청구) 합니다."}</p>`;
  } else if (kind === "leave") {
    html = `<table class="paper-t">${title}${nameRow("신청자")}
      <tr><th>신청 구분</th><td colspan="4">${radio("applyType", ["신청", "취소"])}</td></tr>
      <tr><th>휴가 종류</th><td colspan="4">${radio("leaveType", LEAVE_KINDS)}<div class="muted" style="font-size:12px;margin-top:4px">*경조사 / 기타인 경우 사유란에 간단 명료하게 내용을 기재하여 주시기 바랍니다.</div></td></tr>
      <tr><th>휴가 기간</th><td colspan="4">${fld("from", "", "date")} ~ ${fld("to", "", "date")} <span class="muted" id="awDays">(${leaveDays(d)}일)</span></td></tr>
      <tr><th>휴가 사유</th><td colspan="4">${area("reason", "휴가 사유 입력", 3)}</td></tr>
      <tr><th>비상 연락망</th><td colspan="4">${fld("contact", "비상 연락망")}</td></tr></table>
      <ol class="paper-note"><li>연차 사용은 근로기준법에 따라 전년도에 발생한 개인별 잔여 연차에 한해 사용을 원칙으로 한다.</li><li>경조사 휴가는 행사일을 증명할 수 있는 가족관계 증명서 또는 등본, 청첩장 등을 제출한다.</li><li>공가(예비군/민방위)는 사전에 통지서를, 사후에 참석증을 반드시 제출한다.</li></ol>
      <p class="paper-foot">상기와 같이 휴가 신청서를 제출 하오니 확인 부탁드립니다.</p>`;
  } else {
    html = `<table class="paper-t">${title}${nameRow("기안자")}
      <tr><th colspan="5" class="center">상세내용</th></tr><tr><td colspan="5">${area("body", "상세 내용을 적어 주세요", 14)}</td></tr></table>`;
  }
  return `<div class="paper">${meta.a ? stampBox(meta.a) : ""}<h2>${esc(meta.formName)}</h2>${html}<p class="muted" style="text-align:right;font-size:12px;margin-top:10px">${fmtDate(ymd(new Date(meta.at || Date.now())))}</p></div>`;
}

// 문서 오른쪽 위 결재란 (도장 모양)
function stampBox(a) {
  const d = (ts) => (ts ? `${new Date(ts).getMonth() + 1}/${new Date(ts).getDate()}` : "");
  const cell = (role, name, st, at) => `<div class="sb"><div class="r">${role}</div><div class="s">${st === "ok" ? `<span class="stamp">${role === "기안" ? "기안" : role === "합의" ? "합의" : "승인"}</span>` : st === "no" ? '<span class="stamp no">반려</span>' : ""}</div><div class="n">${esc(name)}</div><div class="d">${d(at)}</div></div>`;
  return `<div class="stampbox">${cell("기안", (a.data || {}).name || uName(a.author), "ok", a.at)}${(a.line || []).map((s) => cell(lineKind(s), uName(s.uid), s.status, s.at)).join("")}</div>`;
}
// 결재선 칸 (기안·결재·합의)
function lineChips(a) {
  const st = (s) => (s.status === "ok" ? "ok" : s.status === "no" ? "no" : "");
  return `<div class="lchips"><div class="lc ok"><span class="lk">✎ 기안</span><b>${esc(uName(a.author))}</b><span class="muted">${fmtTime(a.at).replace(/^\d{4}-/, "")}</span></div>
    ${(a.line || []).map((s) => `<div class="lc ${st(s)}"><span class="lk">${s.status === "ok" ? "✓" : s.status === "no" ? "✕" : "⏳"} ${lineKind(s)}</span><b>${esc(uName(s.uid))}</b><span class="muted">${s.at ? fmtTime(s.at).replace(/^\d{4}-/, "") : s.status === "wait" && a.status === "pending" && curStep(a) >= 0 && a.line[curStep(a)].uid === s.uid ? "결재 차례" : "대기"}</span>${s.comment ? `<span class="cm">“${esc(s.comment)}”</span>` : ""}</div>`).join("")}</div>`;
}

// ── 목록 화면 ──
const apprMatch = (a, f) => (!f.st || a.status === f.st) && (!f.from || ymd(new Date(a.at)) >= f.from) && (!f.to || ymd(new Date(a.at)) <= f.to) && (!f.q || `${a.title} ${a.type} ${uName(a.author)} ${apprDept(a.author)}`.includes(f.q));
function approvalView() {
  const all = vis("approvals").sort((a, b) => b.at - a.at);
  const boxes = [
    ["todo", "결재할 문서", all.filter(myTurn)],
    ["going", "진행중인 문서", all.filter((a) => a.status === "pending" && involved(a))],
    ["handle", "확인할 문서 (담당)", all.filter(myHandle)],
    ["done", "완료된 문서", all.filter((a) => a.status !== "pending" && involved(a))],
    ["watch", "열람 문서 (의견·반려)", all.filter((a) => (a.overseers || []).includes(ME.uid))],
    ["ref", "참조 문서", all.filter((a) => (a.refs || []).includes(ME.uid))],
    ["draft", "임시저장", awDrafts()],
  ];
  const admin = isAdmin() ? [["admin", "결재 문서 조회", all]] : [];
  const tab = [...boxes, ...admin].find((b) => b[0] === ui.apprTab) || boxes[0];
  let list = tab[2];
  if (tab[0] === "admin") {
    const f = ui.apprFilter || (ui.apprFilter = { st: "", from: addDays(TODAY(), -30), to: TODAY(), q: "" });
    list = list.filter((a) => apprMatch(a, f));
  }
  // 가로 탭: 자리를 적게 차지하고 바로 목록이 보여요
  const tabBtn = (k, l, n) => `<button class="${tab[0] === k ? "on" : ""}" data-act="apprTab" data-v="${k}">${l}${n ? ` <span class="${k === "todo" || k === "handle" || k === "watch" ? "cnt-b" : "muted"}">${n}</span>` : ""}</button>`;
  const shortL = { todo: "결재할 문서", going: "진행중", handle: "확인할 문서", done: "완료", watch: "열람·반려", ref: "참조", draft: "임시저장" };
  const f = ui.apprFilter || {};
  const showBox = (k, li) => li.length || tab[0] === k || ["todo", "going", "done"].includes(k);
  return `<div class="page appr-page2">
    <div class="appr-head"><h1>전자결재</h1><span class="grow"></span>

      <button class="btn primary" data-act="newAppr">✎ 결재 올리기</button></div>
    <div class="tabs appr-tabs">${boxes.filter(([k, , li]) => showBox(k, li)).map(([k, , li]) => tabBtn(k, shortL[k], li.length)).join("")}${isAdmin() ? tabBtn("admin", "전체 문서 조회", 0) : ""}</div>
      ${tab[0] === "admin" ? `<div class="card appr-filter"><select class="input" data-act-change="apprF" data-k="st"><option value="">전체상태</option>${["pending", "approved", "rejected", "withdrawn"].map((st) => `<option value="${st}" ${f.st === st ? "selected" : ""}>${APPR_ST[st][0]}</option>`).join("")}</select>
        <div class="row" style="gap:6px"><input type="date" class="input" value="${esc(f.from || "")}" data-act-change="apprF" data-k="from"><span>-</span><input type="date" class="input" value="${esc(f.to || "")}" data-act-change="apprF" data-k="to"></div>
        <form class="row grow" style="gap:6px;min-width:220px" data-form="apprQ"><input class="input grow" name="q" value="${esc(f.q || "")}" placeholder="제목 / 기안자 / 사업장 / 양식명"><button class="btn primary">조회</button></form>
        <div class="appr-sum"><span>${list.length}건</span><b>합계 ${won(list.reduce((s, a) => s + (a.amount || 0), 0))}</b><span class="grow"></span><button class="btn sm" data-act="apprCsv">엑셀로 받기</button></div></div>` : ""}
      ${tab[0] === "draft" ? `<div class="card">${list.map((w) => `<div class="frow" data-act="awOpenDraft" data-id="${w.id}"><span class="fic">${ic("appr")}</span><div class="grow" style="min-width:0"><div class="ft ellipsis">${esc((w.data || {}).title || "제목 없음")}</div><div class="fs">${esc(formOf(w.formId).name)} · ${fmtTime(w.at)}까지 씀</div></div><button class="btn sm danger" data-act="awDelDraft" data-id="${w.id}">지우기</button></div>`).join("") || emptyBox("approval", "임시저장한 결재가 없어요")}</div>` : ""}
      <div class="card" ${tab[0] === "draft" ? "hidden" : ""}><table class="table appr-t"><thead><tr><th>문서상태</th><th>문서명</th><th class="hide-m">진행단계</th><th class="hide-m">사업장</th><th>기안자</th><th class="hide-m">기안일</th></tr></thead><tbody>
        ${(tab[0] === "draft" ? [] : list).map((a) => { const [l, c] = apprState(a); const n = (a.line || []).length; const d = apprDone(a); return `<tr data-act="openAppr" data-id="${a.id}" style="cursor:pointer"><td><span class="chip ${c}">${myTurn(a) ? "내 차례" : l}</span></td><td><div style="font-weight:700" class="ellipsis">${esc(a.title)}</div><div class="muted" style="font-size:12px">${esc(a.type)}${a.amount ? " · " + won(a.amount) : ""}${(a.files || []).length ? " · 📎" + a.files.length : ""}</div></td>
          <td class="hide-m"><div class="pbar"><i style="width:${n ? (d / n) * 100 : 0}%"></i><span>${d}/${n}</span></div></td><td class="hide-m">${esc((a.data || {}).place || apprDept(a.author))}</td><td>${esc((a.data || {}).name || uName(a.author))}</td><td class="hide-m">${ymd(new Date(a.at)).slice(5)}</td></tr>`; }).join("") || `<tr><td colspan="6">${emptyBox("approval", tab[0] === "todo" ? "결재할 문서가 없어요" : "문서가 없어요")}</td></tr>`}
      </tbody></table></div>
  </div>`;
}

// ── 문서 보기 (전체 화면) ──
function apprModal(a) {
  const f = formOf(a.formId); const kind = a.kind || (a.amount ? "expenseManual" : "memo");
  // 저장된 줄은 계산값(부가세 포함)이 들어 있어요
  const data = a.data || { title: a.title, body: a.body, reason: a.body };
  const rows = a.rows || [];
  const turn = myTurn(a); const handle = myHandle(a);
  const watch = (a.overseers || []).includes(ME.uid) && (a.status === "pending" || a.status === "approved");
  const canWithdraw = a.author === ME.uid && a.status === "pending" && apprDone(a) === 0;
  return `<div class="wiz">
    <div class="wiz-top"><button class="wiz-back" data-act="closeModal">← 나가기</button><b class="grow ellipsis" style="text-align:center">${esc(a.title)}</b><span style="width:90px"></span></div>
    <div class="wiz-body view">
      <aside class="wiz-info card">
        <h3>전자결재 정보</h3>
        <div class="aw-acts"><button class="btn sm" data-act="printAppr" data-id="${a.id}">🖨 인쇄, PDF</button>${isGuest() ? "" : `<button class="btn sm" data-act="apprAgain" data-id="${a.id}">복사해서 새로 쓰기</button>`}${canLeaveCal(a) ? (D.events["leave_" + a.id] ? '<span class="chip good">캘린더에 있어요</span>' : `<button class="btn sm" data-act="leaveCal" data-id="${a.id}">📅 캘린더에 넣기</button>`) : ""}</div>
        <div class="mgrp">등록된 첨부 파일</div>${(a.files || []).length ? filesView(a.files) : '<p class="muted" style="font-size:13px">첨부 파일이 없어요</p>'}
        <div class="mgrp">결재선</div>${lineChips(a)}
        ${(a.handlers || []).length ? `<div class="mgrp">담당</div>${a.handlers.map((u) => `<div class="lc ${a.handledAt ? "ok" : ""}"><span class="lk">${a.handledAt ? "✓" : "⏳"} 담당</span><b>${esc(uName(u))}</b><span class="muted">${a.handledAt ? fmtTime(a.handledAt).replace(/^\d{4}-/, "") : ""}</span></div>`).join("")}` : ""}
        ${(a.overseers || []).length ? `<div class="mgrp">열람·반려</div>${a.overseers.map((u) => `<div class="lc ${a.rejectedBy === u ? "no" : ""}"><span class="lk">${a.rejectedBy === u ? "✕ 반려" : "👁 열람"}</span><b>${esc(uName(u))}</b></div>`).join("")}` : ""}
        ${(a.opinions || []).length ? `<div class="mgrp">의견</div>${a.opinions.map((o) => `<div class="comment">${avatar(o.uid, "sm")}<div class="grow"><b>${esc(uName(o.uid))}</b> <span class="muted" style="font-size:11.5px">${fmtTime(o.at)}</span><div style="white-space:pre-wrap">${fmtText(o.text)}</div></div></div>`).join("")}` : ""}
        ${(a.refs || []).length ? `<div class="mgrp">참조</div><div class="muted" style="font-size:13.5px">${a.refs.map(uName).map(esc).join(", ")}</div>` : ""}
        ${a.memo ? `<div class="mgrp">기안 의견</div><div style="font-size:13.5px;white-space:pre-wrap;background:var(--bg);border-radius:8px;padding:8px">${esc(a.memo)}</div>` : ""}
        ${a.expiresAt && a.status === "pending" ? `<p class="muted" style="font-size:12px;margin-top:12px">승인 만료: ${fmtDate(ymd(new Date(a.expiresAt)))}</p>` : ""}
      </aside>
      <div class="wiz-doc">${apprPaper(kind, data, rows, false, { author: a.author, formName: a.type || f.name, at: a.at, a })}</div>
    </div>
    <div class="wiz-bar">${canWithdraw ? `<button class="btn" data-act="withdrawAppr" data-id="${a.id}">회수</button>` : ""}<span class="grow"></span>
      ${watch && !turn ? `<button class="btn" data-act="addOpinion" data-id="${a.id}">💬 의견 남기기</button><button class="btn danger" data-act="overReject" data-id="${a.id}">반려</button>` : turn ? `<button class="btn danger" data-act="decide" data-id="${a.id}" data-v="no">반려</button><button class="btn primary" data-act="decide" data-id="${a.id}" data-v="ok">${(a.line[curStep(a)] || {}).kind === "agree" ? "합의" : "승인"}</button>` : handle ? `<button class="btn primary" data-act="handleAppr" data-id="${a.id}">결재 확인 완료</button>` : a.author === ME.uid && ["rejected", "withdrawn"].includes(a.status) ? `<button class="btn primary" data-act="apprAgain" data-id="${a.id}">고쳐서 다시 올리기</button>` : `<span class="chip ${apprState(a)[1]}">${apprState(a)[0]}</span>`}</div>
  </div>`;
}

// ── 결재 문서 작성 (4단계) ──
const AW_STEPS = ["양식 선택", "결재라인 지정", "작성", "확인"];
function awNew() {
  const boss = peopleFor("every").filter((u) => u.uid !== ME.uid && (u.role === "admin" || u.role === "exec"));
  ui.aw = { step: 0, formId: null, line: [], refs: [], handlers: [], overseers: [], data: {}, rows: [], files: [], memo: "", expire: 14, tab: (((NOTI.reads || {}).favForms || []).length ? "fav" : "inner"), cat: "", q: "" };
  ui.aw.defaultLine = boss.slice(0, 1).map((u) => ({ uid: u.uid, kind: "approve" }));
  Object.assign(ui.aw, fixedLine(), { locked: true });
  const b = null;
  if (b) {
    const alive = (u) => D.users[u] && u !== ME.uid; // 퇴사자와 나 자신은 빼요
    Object.assign(ui.aw, { line: b.line.filter((x) => alive(x.uid)).map((x) => ({ ...x })), refs: (b.refs || []).filter(alive), handlers: (b.handlers || []).filter((u) => D.users[u]), overseers: (b.overseers || []).filter(alive), locked: !!b.lock && !isRealAdmin(), fromBase: true });
    if (!ui.aw.line.length) ui.aw.locked = false; // 결재자가 기안자 본인뿐이면 직접 고르게
  }
}
function awPick(formId) {
  const aw = ui.aw; const f = formOf(formId); aw.formId = formId; aw.kind = f.kind;
  const place = ME.role === "staff" && storeName(ME.storeId) ? storeName(ME.storeId) : ["본사", ME.dept].filter(Boolean).join(" · ");
  aw.data = { title: "", name: dn(ME), position: ME.title || "", place, applyType: "신청", leaveType: "연차", vatMode: !!f.vat, ...(f.vat !== undefined ? { vatFixed: true } : {}) }; aw.rows = isMoneyKind(f.kind) ? [{}, {}, {}] : [];
  Object.assign(aw, fixedLine());
  aw.step = 2;
}
// ── 결재 임시저장: 쓰는 동안 저절로 저장돼요 (내 계정에만, 휴대폰과 PC 어디서든 이어서) ──
const awDrafts = () => Object.entries((NOTI.reads || {}).awDrafts || {}).filter(([, w]) => w && w.formId).map(([id, w]) => ({ ...w, id })).sort((a, b) => b.at - a.at);
const awFilled = (aw) => !!aw && !!aw.formId && (["title", "reason", "body", "etc", "account", "from", "vendor"].some((k) => String(aw.data[k] || "").trim()) || aw.rows.some((r) => Object.values(r).some((v) => v !== "" && v != null)) || !!(aw.memo || "").trim());
function awSave() {
  clearTimeout(awSave.t); const aw = ui.aw; if (!awFilled(aw) || aw.busy) return false;
  aw.draftId = aw.draftId || rid(); const w = clean({ at: Date.now(), formId: aw.formId, kind: aw.kind, step: Math.max(1, aw.step), line: aw.line, refs: aw.refs, handlers: aw.handlers, overseers: aw.overseers, data: aw.data, rows: aw.rows, memo: aw.memo, expire: aw.expire, locked: !!aw.locked, fromBase: !!aw.fromBase, note: aw.note || "", prevId: aw.prevId || "" });
  const r = NOTI.reads || (NOTI.reads = { allAt: 0, r: {} }); r.awDrafts = { ...(r.awDrafts || {}), [aw.draftId]: w }; Store.reads({ ["awDrafts." + aw.draftId]: w });
  const s = $("#awSaved"); if (s) s.textContent = `임시저장됨 ${pad(new Date().getHours())}:${pad(new Date().getMinutes())}`; return true;
}
const awSaveSoon = () => { clearTimeout(awSave.t); awSave.t = setTimeout(awSave, 2500); };
function awDrop(id) { if (!id || !NOTI.reads || !(NOTI.reads.awDrafts || {})[id]) return; NOTI.reads.awDrafts = { ...NOTI.reads.awDrafts }; delete NOTI.reads.awDrafts[id]; Store.reads({ ["awDrafts." + id]: 0 }); }
// 지난 문서 내용으로 새 결재 쓰기 (자동 계산된 값은 빼고 다시 계산해요)
function awFrom(a) {
  const forms = allForms(); const d0 = a.data || {}; const kind = a.kind || (a.amount ? "expense" : "memo");
  const f = forms.find((x) => x.id === a.formId) || forms.find((x) => x.name === a.type) || forms.find((x) => x.kind === kind) || (isMoneyKind(kind) && kind !== "pumui" ? formOf("expense") : FORMS[0]);
  awNew(); awPick(f.id); const aw = ui.aw; const { name, position, place, days, vatMode, vatFixed, ...keep } = d0;
  Object.assign(aw.data, keep, { title: d0.title || a.title || "" }); if (vatMode !== undefined && f.vat === undefined) aw.data.vatMode = vatMode;
  if (!a.data && a.body) aw.data[f.kind === "memo" ? "body" : "reason"] = a.body;
  if (isMoneyKind(f.kind)) {
    const vat = !!aw.data.vatMode;
    aw.rows = (a.rows || []).map((r) => { const { supply, amount, ...k } = r; if (!vat || n0(k.vat) === rowCalc({ ...k, vat: "" }, true, f.kind).autoVat) delete k.vat; if (!hasV(k.price) && !hasV(k.gross) && amount) k.gross = amount; return k; });
    if (!aw.rows.length) aw.rows = a.amount ? [{ item: a.title, gross: a.amount }] : [{}, {}, {}];
  }
  const no = (a.line || []).find((s) => s.status === "no"); const op = a.status === "rejected" && a.rejectedBy ? (a.opinions || []).filter((o) => o.uid === a.rejectedBy).slice(-1)[0] : null;
  aw.note = a.status === "rejected" ? `${uName(a.rejectedBy || (no || {}).uid)}님의 반려 사유: ${((no || {}).comment || (op || {}).text || "").replace(/^반려: /, "") || "적지 않음"}` : "";
  aw.prevId = a.id; aw.hadFiles = (a.files || []).length; aw.step = 2;
}
const canLeaveCal = (a) => a.kind === "leave" && a.status === "approved" && (a.data || {}).applyType !== "취소" && !!(a.data || {}).from && (isAdmin() || (a.author === ME.uid && !isGuest()));
const apprRowsText = (a) => (a.rows || []).map((r) => [r.item || r.place, r.qty && r.price ? `${money(r.qty)}×${money(n0(r.price))}` : "", money(r.amount)].filter(Boolean).join(" ")).join(" / ");
function awView() {
  const aw = ui.aw; const f = aw.formId ? formOf(aw.formId) : null;
  const people = peopleFor("every").filter((u) => u.uid !== ME.uid && u.role !== "guest");
  const popt = (sel) => `<option value="">사람 선택</option>${people.map((u) => `<option value="${u.uid}" ${sel === u.uid ? "selected" : ""}>${esc(dn(u))} · ${esc(u.title || apprDept(u.uid))}</option>`).join("")}`;
  const steps = `<div class="wiz-steps">${[0, 2, 3].map((i, k) => `<button class="${aw.step === i ? "on" : ""}" ${i <= (aw.formId ? 3 : 0) ? `data-act="awGo" data-v="${i}"` : "disabled"}>${AW_STEPS[i]}</button>${k < 2 ? '<span class="sep">›</span>' : ""}`).join("")}</div>`;
  let body = "";
  if (aw.step === 0) {
    const favs = (NOTI.reads || {}).favForms || [];
    let forms = allForms(); const tabs = [["fav", "즐겨쓰는양식"], ["inner", "내부등록양식"], ["base", "기본제공양식"]];
    if (aw.tab === "fav") forms = forms.filter((x) => favs.includes(x.id)); else if (aw.tab === "base") forms = forms.filter((x) => x.builtin);
    if (aw.cat) forms = forms.filter((x) => x.cat === aw.cat); if (aw.q) forms = forms.filter((x) => (x.name + x.desc).includes(aw.q));
    const cats = [...new Set(allForms().map((x) => x.cat).filter(Boolean))];
    const dl = awDrafts();
    body = `<div class="wiz-pane"><h2 class="wiz-h">결재 문서 작성</h2>
      ${dl.length ? `<div class="aw-note"><b>쓰던 결재가 있어요</b>${dl.slice(0, 3).map((w) => `<button class="btn sm" data-act="awOpenDraft" data-id="${w.id}">${esc((w.data || {}).title || formOf(w.formId).name)} 이어 쓰기</button>`).join("")}</div>` : ""}
      <div class="tabs">${tabs.map(([k, l]) => `<button class="${aw.tab === k ? "on" : ""}" data-act="awTab" data-v="${k}">${l}</button>`).join("")}</div>
      <div class="card" style="padding:16px"><div class="row" style="gap:8px;flex-wrap:wrap;margin-bottom:12px"><select class="input" style="width:auto" data-act-change="awCat"><option value="">카테고리</option>${cats.map((c) => `<option ${aw.cat === c ? "selected" : ""}>${esc(c)}</option>`).join("")}</select>
        <input class="input grow" id="awQ" placeholder="양식명" value="${esc(aw.q)}" data-act-change="awQ"></div>
      <table class="table"><thead><tr><th style="width:56px">No</th><th style="width:70px">즐겨찾기</th><th>양식명</th><th class="hide-m">설명</th></tr></thead><tbody>
      ${forms.map((x, i) => `<tr data-act="awPick" data-v="${x.id}" style="cursor:pointer"><td>${i + 1}</td><td><button class="star ${favs.includes(x.id) ? "on" : ""}" data-act="awFav" data-v="${x.id}">${starIc}</button></td><td style="font-weight:700">${esc(x.name)}</td><td class="hide-m muted">${esc(x.desc || "")}</td></tr>`).join("") || `<tr><td colspan="4"><div class="empty">${aw.tab === "fav" ? "즐겨찾는 양식이 없어요. ☆를 눌러 추가하세요." : "양식이 없어요"}</div></td></tr>`}
      </tbody></table></div></div>`;
  } else if (aw.step === 1 && aw.locked) {
    const ro = (title, list, label) => `<div class="wiz-sec"><h3>${title}</h3>${list.map((u, i) => `<div class="lrow"><span class="ln">${i + 1}</span><b class="grow">${esc(uName(typeof u === "string" ? u : u.uid))}</b><span class="muted">${label(u)}</span></div>`).join("") || '<p class="muted" style="font-size:13px">없음</p>'}</div>`;
    body = `<div class="wiz-pane"><div class="card" style="padding:16px 20px"><div class="muted" style="font-size:13px">결재문서 발송정보</div><b style="font-size:16px">${esc(f.name)}</b>
      <p style="margin:10px 0 0;font-size:14px">🔒 <b>회사 기본 결재선</b>으로 정해져 있어요. 바꾸려면 관리자에게 말씀해 주세요.</p></div>
      ${ro("결재선", aw.line, (x) => (x.kind === "agree" ? "합의자" : "결재자"))}${ro("열람·반려 (승인 없이 의견·반려만)", aw.overseers, () => "열람·반려")}${ro("담당자 (최종 승인 뒤 결재 확인)", aw.handlers, () => "담당자")}${ro("참조인", aw.refs, () => "참조인")}
      <p class="muted" style="font-size:13px;margin-top:12px">관리자·임원은 결재선에 없어도 '결재 문서 조회'에서 언제든 모든 문서를 볼 수 있어요.</p></div>`;
  } else if (aw.step === 1) {
    const sec = (title, key, list) => `<div class="wiz-sec"><h3>${title}</h3>${list.map((u, i) => `<div class="lrow"><span class="ln">${i + 1}</span><b class="grow">${esc(uName(u))}</b><span class="muted hide-m">${esc(apprDept(u))}</span><button class="icon-btn" data-act="awDel" data-k="${key}" data-v="${i}">✕</button></div>`).join("") || '<p class="muted" style="font-size:13px">없음</p>'}
      <div class="row" style="gap:6px;margin-top:6px"><select class="input" id="aw-${key}">${popt("")}</select><button class="btn sm" data-act="awAddP" data-k="${key}">＋ 추가</button></div></div>`;
    body = `<div class="wiz-pane"><div class="row" style="gap:16px;align-items:flex-start;flex-wrap:wrap">
      <div class="card" style="padding:16px 20px;min-width:240px"><div class="muted" style="font-size:13px">결재문서 발송정보</div><b style="font-size:16px">${esc(f.name)}</b></div>
      <ul class="muted wiz-tip"><li>결재선의 <b>순서대로</b> 결재가 진행돼요. (합의자도 순서대로)</li><li><b>참조인</b>은 문서를 볼 수만 있어요.</li><li><b>담당자</b>는 최종 승인 뒤 처리(지급·발주 등)를 맡아요.</li></ul></div>
      ${aw.fromBase ? '<p class="muted" style="font-size:13px;margin:12px 0 0">회사 기본 결재선이 들어가 있어요. 이 문서만 바꿀 수 있어요.</p>' : ""}<div class="wiz-sec"><div class="row"><h3 class="grow">결재선 설정하기</h3><button class="btn sm" data-act="awMyLine">내결재선</button><button class="btn sm" data-act="awSaveLine">이 결재선 저장</button><button class="btn sm" data-act="awResetLine">초기화</button></div>
      ${aw.line.map((s, i) => `<div class="lrow"><span class="ln">${i + 1}</span><select class="input grow" data-act-change="awLine" data-i="${i}" data-k="uid">${popt(s.uid)}</select><select class="input" style="width:auto" data-act-change="awLine" data-i="${i}" data-k="kind"><option value="approve" ${s.kind !== "agree" ? "selected" : ""}>결재자</option><option value="agree" ${s.kind === "agree" ? "selected" : ""}>합의자</option></select><button class="icon-btn" data-act="awMove" data-v="${i}" data-d="-1" ${i ? "" : "disabled"}>↑</button><button class="icon-btn" data-act="awMove" data-v="${i}" data-d="1" ${i < aw.line.length - 1 ? "" : "disabled"}>↓</button><button class="icon-btn" data-act="awDel" data-k="line" data-v="${i}">✕</button></div>`).join("")}
      <button class="dash-add" data-act="awAddLine">＋ 결재선 추가하기</button></div>
      ${sec("열람·반려자 설정하기 <span class='muted' style='font-weight:400;font-size:13px'>(승인 없이 언제든 의견·반려만 · 예: 대표님)</span>", "overseers", aw.overseers)}
      <div class="grid2" style="gap:16px">${sec("참조인 설정하기", "refs", aw.refs)}${sec("담당자 설정하기", "handlers", aw.handlers)}</div></div>`;
  } else if (aw.step === 2) {
    body = `<div class="wiz-body edit"><aside class="wiz-info card"><h3>전자결재 기안</h3>
        <div class="mgrp">첨부파일</div>${aw.files.map((x, i) => `<div class="att"><span class="ai">${fileIc(x)}</span><span class="grow ellipsis">${esc(x.name)}</span><span class="muted" style="font-size:12px">${fsize(x.size)}</span><button class="link" style="color:var(--muted)" data-act="awUnfile" data-v="${i}">✕</button></div>`).join("")}
        <label class="att-btn" style="margin-top:8px">📎 첨부파일 추가<input type="file" multiple data-act-change="awFiles" hidden></label>
        <div class="mgrp">결재선</div>${lineChips({ author: ME.uid, at: Date.now(), line: aw.line.map((s) => ({ ...s, status: "wait" })), status: "draft" })}
        ${aw.overseers.length ? `<div class="mgrp">열람·반려</div><div style="font-size:13.5px">${aw.overseers.map(uName).map(esc).join(", ")}</div>` : ""}
        ${aw.handlers.length ? `<div class="mgrp">담당</div><div style="font-size:13.5px">${aw.handlers.map(uName).map(esc).join(", ")}</div>` : ""}
        ${aw.refs.length ? `<div class="mgrp">참조</div><div style="font-size:13.5px">${aw.refs.map(uName).map(esc).join(", ")}</div>` : ""}
      </aside><div class="wiz-doc">${aw.note || aw.hadFiles ? `<div class="aw-note">${aw.note ? `<b>${esc(aw.note)}</b>` : ""}${aw.hadFiles ? "<span>첨부파일은 따라오지 않아요. 다시 올려 주세요.</span>" : ""}</div>` : ""}${apprPaper(aw.kind, aw.data, aw.rows, true, { author: ME.uid, formName: f.name, at: Date.now() })}</div></div>`;
  } else {
    const who = (list, label) => list.map((u, i) => `<div class="lrow"><span class="ln">${i + 1}</span><b class="grow">${esc(uName(typeof u === "string" ? u : u.uid))}</b><span class="muted">${label(u)}</span></div>`).join("") || '<p class="muted" style="font-size:13px">없음</p>';
    body = `<div class="wiz-pane"><div class="wiz-sec"><h3>문서 기본설정</h3>
      <div class="field"><label>기안 제목 (${(aw.data.title || "").length}/50)</label><input class="input" maxlength="50" data-aw="data.title" value="${esc(aw.data.title || "")}" placeholder="기안 제목을 입력해 주세요 (최대 50자)"></div>
      <div class="field"><label>승인 만료 기간</label><div class="seg">${[7, 14, 30].map((d) => `<button class="${aw.expire === d ? "on" : ""}" data-act="awExpire" data-v="${d}">${d}일</button>`).join("")}</div></div></div>
      <div class="wiz-sec"><h3>남길말 설정</h3><div class="field"><label>전자결재 기안 의견 (최대 500자)</label><textarea class="input" maxlength="500" data-aw="memo" rows="3" placeholder="남길말을 입력해 주세요">${esc(aw.memo || "")}</textarea></div></div>
      <div class="wiz-sec"><h3>결재선 <span class="muted" style="font-weight:400;font-size:13px">(회사에서 정한 대로 자동)</span></h3>${who(aw.line, () => "결재")}${who(aw.handlers, () => "담당 · 모든 문서 열람")}${who(aw.overseers, () => "열람 · 반려")}</div></div>`;
  }
  return `<div class="wiz"><div class="wiz-top"><button class="wiz-back" data-act="awExit">← 나가기</button>${steps}<span style="width:90px" class="hide-m"></span></div>
    ${aw.step === 2 ? body : `<div class="wiz-scroll">${body}</div>`}
    <div class="wiz-bar">${aw.step > 0 ? `<button class="btn" data-act="awGo" data-v="${aw.step - 1}">‹ 이전</button>` : ""}<span class="grow aw-saved" id="awSaved">${aw.step >= 2 ? "쓰는 동안 저절로 임시저장돼요" : ""}</span>
      ${aw.step === 0 ? '<span class="muted" style="font-size:13px">양식을 눌러서 골라 주세요</span>' : aw.step < 3 ? `<button class="btn primary" data-act="awGo" data-v="${aw.step + 1}">다음 ›</button>` : `<button class="btn primary" data-act="awSubmit" id="awSubmit">완료</button>`}</div></div>`;
}
function awRedraw() { const m = $(".modal"); if (m && ui.aw) { const sc = $(".wiz-scroll, .wiz-doc", m); const top = sc ? sc.scrollTop : 0; m.innerHTML = awView(); const s2 = $(".wiz-scroll, .wiz-doc", m); if (s2) s2.scrollTop = top; } }
function awSet(path, v) {
  const aw = ui.aw; const ps = path.split("."); let o = aw;
  for (let i = 0; i < ps.length - 1; i++) { o = o[ps[i]] = o[ps[i]] == null ? {} : o[ps[i]]; }
  o[ps[ps.length - 1]] = v; awSaveSoon();
  // 합계·일수 바로 고치기 (다시 그리지 않아서 입력이 끊기지 않아요)
  const m = $(".modal"); if (!m) return;
  if (path.startsWith("rows.")) {
    const i = Number(ps[1]); const vat = !!aw.data.vatMode; const c = rowCalc(aw.rows[i], vat, aw.kind);
    const set = (sel, val) => { const e = $(sel, m); if (!e) return; if (e.tagName === "INPUT") e.placeholder = val; else e.textContent = val; };
    set(`[data-aw-sum="${i}"]`, money(c.total)); set(`[data-aw-supply="${i}"]`, money(c.supply));
    const ph = $(`[data-aw-vatph="${i}"]`, m); if (ph) ph.placeholder = money(c.autoVat);
    const t = apprCalc(aw.kind, aw.rows, vat);
    set("#awTotal", money(t.total)); set("#awTotal2", money(t.total)); set("#awSupply", money(t.supply)); set("#awVat", money(t.vat)); set("#awSupply2", money(t.supply)); set("#awVat2", money(t.vat));
  }
  if (/data\.(from|to|leaveType)/.test(path)) { const e = $("#awDays", m); if (e) e.textContent = `(${leaveDays(aw.data)}일)`; }
}
function awCheck(step) {
  const aw = ui.aw;
  if (step >= 2 && !aw.line.filter((s) => s.uid).length) return "결재자를 한 명 이상 지정해 주세요";
  if (step >= 2 && new Set(aw.line.map((s) => s.uid)).size !== aw.line.length) return "결재선에 같은 사람이 두 번 들어가 있어요";
  if (step >= 3 && !(aw.data.title || "").trim()) return "제목을 입력해 주세요";
  if (step >= 3 && aw.kind === "leave" && !aw.data.from) return "휴가 기간을 입력해 주세요";
  if (step >= 3 && isMoneyKind(aw.kind) && !aw.rows.some((r) => (r.item || "").trim() || (r.place || "").trim() || n0(r.price) || n0(r.gross))) return "내역을 한 줄 이상 적어 주세요";
  return "";
}
async function awSubmit() {
  const aw = ui.aw; const err = awCheck(3); if (err) return toast(err);
  if (aw.busy) return; aw.busy = true; clearTimeout(awSave.t);
  const btn = $("#awSubmit"); if (btn) { btn.disabled = true; btn.textContent = "올리는 중…"; }
  const f = formOf(aw.formId); const id = rid(); const line = aw.line.filter((s) => s.uid).map((s) => ({ uid: s.uid, kind: s.kind || "approve", status: "wait" }));
  const vat = !!aw.data.vatMode;
  const rows = aw.rows.filter((r) => Object.values(r).some((v) => v !== "" && v != null)).map((r) => { const c = rowCalc(r, vat, aw.kind); return { ...r, supply: c.supply, vat: c.vat, amount: c.total }; });
  const amount = isMoneyKind(aw.kind) ? apprCalc(aw.kind, rows, vat).total : 0;
  const doc = { formId: aw.formId, kind: aw.kind, type: f.name, title: aw.data.title.trim(), data: { ...aw.data, ...(aw.kind === "leave" ? { days: leaveDays(aw.data) } : {}) }, rows, amount,
    line, refs: aw.refs, handlers: aw.handlers, overseers: aw.overseers, opinions: [], approvers: [...new Set([...line.map((s) => s.uid), ...aw.refs, ...aw.handlers, ...aw.overseers])],
    memo: aw.memo || "", expiresAt: Date.now() + aw.expire * 864e5, author: ME.uid, at: Date.now(), status: "pending", files: [], from: aw.data.from || "", to: aw.data.to || "", ...(aw.prevId ? { prevId: aw.prevId } : {}) };
  const ok = await Store.put("approvals", id, doc);
  if (ok === false) { aw.busy = false; const b = $("#awSubmit"); if (b) { b.disabled = false; b.textContent = "완료"; } return; } // 실패하면 적은 내용을 그대로 남겨요
  awDrop(aw.draftId);
  let fileFail = false;
  if (aw.files.length) {
    try { const files = await uploadApprFiles(id, aw.files, (p) => { const b = $("#awSubmit"); if (b) b.textContent = `파일 올리는 중 ${p}%`; }); if ((await Store.patch("approvals", id, { files })) === false) fileFail = true; }
    catch (e) { console.error(e); fileFail = true; }
  }
  ui.aw = null; closeModal(); ui.apprTab = "going"; go("#/approval"); schedule();
  if (fileFail) toast("문서는 올렸는데 첨부파일을 올리지 못했어요. 회수한 뒤 다시 올려 주세요."); else if (ok === true) toast("결재를 올렸어요");
}
async function uploadApprFiles(aid, files, onProgress) {
  const out = []; let done = 0; const total = files.reduce((a, f) => a + f.size, 0) || 1;
  for (const f of files) {
    if (MODE !== "fb") { out.push({ name: f.name, size: f.size, type: f.type, url: URL.createObjectURL(f), path: "" }); continue; }
    const st = await storageApi(); const safe = f.name.replace(/[\\/#?[\]*]/g, "_").slice(-120);
    const path = `work_appr/${aid}/${Date.now().toString(36)}_${safe}`;
    const task = st.ref(path).put(f, { contentType: f.type || "application/octet-stream" });
    await new Promise((res, rej) => task.on("state_changed", (s) => onProgress && onProgress(Math.round(((done + s.bytesTransferred) / total) * 100)), rej, res));
    done += f.size; out.push({ name: f.name, size: f.size, type: f.type || "", path, url: await task.snapshot.ref.getDownloadURL() });
  }
  return out;
}
// 회사 기본 결재선 설정 (관리자)
function lineAdminView() {
  const b = ui.lineEdit; const people = peopleFor("every").filter((u) => u.role !== "guest");
  const popt = (sel) => `<option value="">사람 선택</option>${people.map((u) => `<option value="${u.uid}" ${sel === u.uid ? "selected" : ""}>${esc(dn(u))} · ${esc(u.title || apprDept(u.uid))}</option>`).join("")}`;
  const list = (k, label) => `${b[k].map((u, i) => `<div class="lrow"><span class="ln">${i + 1}</span><b class="grow">${esc(uName(u))}</b><span class="muted">${label}</span><button type="button" class="icon-btn" data-act="leDel" data-k="${k}" data-v="${i}">✕</button></div>`).join("")}<div class="row" style="gap:6px"><select class="input" id="le-${k}">${popt("")}</select><button type="button" class="btn sm" data-act="leAdd" data-k="${k}">＋ 추가</button></div>`;
  return `<div class="modal-head"><h3>기본 결재선 설정</h3><button class="icon-btn" aria-label="닫기" data-act="closeModal">✕</button></div>
  <div class="modal-body"><p class="muted" style="margin-top:0;font-size:13.5px">직원이 결재를 올리면 이 결재선이 자동으로 들어가요. 예) 1차 결재: 상무님 → 담당(결재 확인): 회계 담당. 대표님은 임원·관리자라 결재선에 없어도 '결재 문서 조회'에서 언제든 모든 문서를 볼 수 있어요.</p>
    <div class="mgrp">결재선 (순서대로)</div>
    ${b.line.map((x, i) => `<div class="lrow"><span class="ln">${i + 1}</span><select class="input grow" data-act-change="leLine" data-i="${i}" data-k="uid">${popt(x.uid)}</select><select class="input" style="width:auto" data-act-change="leLine" data-i="${i}" data-k="kind"><option value="approve" ${x.kind !== "agree" ? "selected" : ""}>결재자</option><option value="agree" ${x.kind === "agree" ? "selected" : ""}>합의자</option></select><button type="button" class="icon-btn" data-act="leDel" data-k="line" data-v="${i}">✕</button></div>`).join("")}
    <button type="button" class="dash-add" data-act="leAddLine">＋ 결재자 추가</button>
    <div class="mgrp">열람·반려 (승인 없이 언제든 의견·반려 · 예: 대표님)</div>${list("overseers", "열람·반려")}
    <div class="mgrp">담당자 (최종 승인 뒤 결재 확인)</div>${list("handlers", "담당자")}
    <div class="mgrp">참조인 (알림을 받고 '참조 문서'에 모여요 · 선택)</div>${list("refs", "참조인")}
    <label class="row" style="margin-top:16px;font-weight:700"><input type="checkbox" id="leLock" ${b.lock ? "checked" : ""}> 🔒 직원이 결재선을 바꿀 수 없게 고정 (관리자는 바꿀 수 있어요)</label>
  </div>
  <div class="modal-foot">${baseLine() ? '<button class="btn danger" data-act="leClear" style="margin-right:auto">기본 결재선 없애기</button>' : ""}<button class="btn primary" data-act="leSave">저장</button></div>`;
}
// 양식 등록 (관리자)
function formAdminView() {
  const mine = vis("forms");
  return `<div class="modal-head"><h3>전자결재 양식 등록</h3><button class="icon-btn" aria-label="닫기" data-act="closeModal">✕</button></div>
  <div class="modal-body"><p class="muted" style="margin-top:0;font-size:13px">기본 양식(기안지·품의서·지출결의서 2종·구매요청서 2종·법인카드 사용내역서·휴가 신청서·업무보고서)은 앱에 늘 들어 있어요. 회사에서 쓰는 양식을 이름과 모양을 골라 더 만들 수 있어요.</p>
    ${mine.map((x) => `<div class="list-item"><div class="grow"><div class="title">${esc(x.name)} ${x.off ? '<span class="chip gray">숨김</span>' : ""}</div><div class="sub">${esc(x.cat || "")} · ${esc(FORM_KINDS[x.kind] || "")}${x.desc ? " · " + esc(x.desc) : ""}</div></div><button class="btn sm" data-act="formToggle" data-id="${x.id}">${x.off ? "다시 쓰기" : "숨기기"}</button></div>`).join("") || '<div class="empty" style="padding:12px">등록한 양식이 없어요</div>'}
    <form data-form="newForm" style="margin-top:14px;border-top:1px solid var(--line);padding-top:14px">
      <div class="grid2"><div class="field"><label>양식명</label><input name="name" required placeholder="예: 법인카드 사용 보고"></div><div class="field"><label>카테고리</label><input name="cat" placeholder="예: 지출" list="formCats"><datalist id="formCats">${[...new Set(allForms().map((x) => x.cat))].map((c) => `<option value="${esc(c)}">`).join("")}</datalist></div></div>
      <div class="field"><label>문서 모양</label><select name="kind">${Object.entries(FORM_KINDS).map(([k, l]) => `<option value="${k}">${l}</option>`).join("")}</select></div>
      <div class="field"><label>설명</label><input name="desc" placeholder="양식 목록에 보일 설명"></div>
      <button class="btn primary">양식 만들기</button></form></div>`;
}

// ── 채팅 ──
// 대화방 id: "all:사업장"(사업장 전체방) · 프로젝트 id(프로젝트 방) · "r:방id"(1:1·여러 명)
const chatKey = (room) => String(room).replace(/:/g, "_");
const roomObj = (room) => (room.startsWith("r:") ? D.rooms[room.slice(2)] : null);
const roomMembers = (room) => (room.startsWith("all:") ? null : room.startsWith("r:") ? (roomObj(room) || {}).members || [] : (D.projects[room] || {}).members || []);
const roomName = (room) => {
  if (room.startsWith("all:")) return room === "all:every" ? "전 직원 대화방" : `${wsName(room.slice(4))} 대화방`;
  if (room.startsWith("r:")) { const r = roomObj(room) || {}; return r.name || (r.members || []).filter((u) => u !== ME.uid).map(uName).join(", ") || "나와의 대화"; }
  return (D.projects[room] || {}).name || "채팅방";
};
function chatRooms() {
  const ws = isGuest() ? [] : isAdmin() ? (ui.ws === "all" ? WS_LIST().map((w) => w.id) : ["every", ui.ws].filter((v, i, a) => a.indexOf(v) === i)) : ["every", ME.storeId];
  return [...ws.map((w) => "all:" + w), ...myProjects().map((p) => p.id), ...vis("rooms").map((r) => "r:" + r.id)];
}
const chatSeen = (room) => Math.max((NOTI.reads || {}).allAt || 0, ((NOTI.reads || {}).c || {})[chatKey(room)] || 0);
function chatUnreadMap() {
  const m = {}; if (!NOTI.reads) return m; const rooms = new Set(chatRooms());
  vis("msgs").forEach((x) => { if (x.uid !== ME.uid && rooms.has(x.room) && x.at > chatSeen(x.room)) m[x.room] = (m[x.room] || 0) + 1; });
  return m;
}
const chatUnreadTotal = () => Object.values(chatUnreadMap()).reduce((a, b) => a + b, 0);
function markChatSeen(room) {
  if (!NOTI.reads || !room) return;
  const last = vis("msgs").filter((x) => x.room === room).reduce((a, x) => Math.max(a, x.at), 0);
  if (last <= chatSeen(room)) return;
  const now = Date.now(); NOTI.reads.c = { ...(NOTI.reads.c || {}), [chatKey(room)]: now };
  Store.reads({ ["c." + chatKey(room)]: now });
}
const chatTime = (ts) => { const d = new Date(ts); if (ymd(d) === TODAY()) { const h = d.getHours(); return `${h < 12 ? "오전" : "오후"} ${h % 12 || 12}:${pad(d.getMinutes())}`; } return ymd(d) === addDays(TODAY(), -1) ? "어제" : d.getFullYear() === new Date().getFullYear() ? `${d.getMonth() + 1}월 ${d.getDate()}일` : ymd(d); };
function roomIcon(room) {
  if (room.startsWith("all:")) return `<span class="rico" style="background:var(--rail)">${ic("building")}</span>`;
  if (room.startsWith("r:")) { const ms = ((roomObj(room) || {}).members || []).filter((u) => u !== ME.uid); return ms.length <= 1 ? `<span class="rico av">${avatar(ms[0] || ME.uid, "lg")}</span>` : `<span class="rico stack">${ms.slice(0, 3).map((u) => avatar(u, "sm")).join("")}</span>`; }
  return `<span class="rico" style="background:${(D.projects[room] || {}).color || "#999"}">${ic("folder")}</span>`;
}
// 글자 그리기: 링크 + @멘션 강조
function fmtText(t) {
  const names = once("names", () => new Set(Object.values(D.users).flatMap((u) => [dn(u), u.name, firstName(dn(u))])));
  return linkify(esc(t)).replace(/(^|[\s>(])@([^\s@<]{1,20})/g, (all, pre, n) => (names.has(n) ? `${pre}<span class="mention ${n === dn(ME) || n === ME.name || n === firstName(dn(ME)) ? "me" : ""}">@${n}</span>` : all));
}
// 채팅 사진과 파일은 프로젝트 채팅방에서만 (1:1 방은 저장소 규칙이 아직 없어요)
const roomPid = (room) => (room && !room.startsWith("all:") && !room.startsWith("r:") ? room : "");
function msgBody(m) {
  const re = m.re ? `<button type="button" class="re" data-act="msgGo" data-id="${esc(m.re.id)}"><b>${esc(uName(m.re.uid))}</b><span>${esc(m.re.text)}</span></button>` : "";
  return `${re}${m.files ? filesView(m.files) : ""}${m.files && m.auto ? "" : fmtText(m.text)}`;
}
function sendMsg(extra) {
  const room = ui.room; const re = ui.reply && ui.reply.room === room ? { id: ui.reply.id, uid: ui.reply.uid, text: ui.reply.text } : null; ui.reply = null; ui.chatEnd = true;
  const m = { room, ...(room.startsWith("all:") ? { kind: "ws", sid: roomSid(room) } : room.startsWith("r:") ? { kind: "room", roomId: room.slice(2) } : { kind: "proj", projectId: room }), uid: ME.uid, at: Date.now(), ...(re ? { re } : {}), ...extra };
  if (room.startsWith("r:")) Store.patch("rooms", room.slice(2), { lastAt: m.at, lastText: m.text.slice(0, 80), lastUid: ME.uid });
  return Store.put("msgs", rid(), m);
}
// 새 대화방: 서버 답을 기다리는 동안 다른 방이 열리지 않게 화면에 먼저 넣어 둬요
function makeRoom(id, o) { const now = Date.now(); const r = { ...o, createdBy: ME.uid, at: now, lastAt: now, lastText: "", lastUid: "" }; D.rooms[id] = { ...r, id }; return Store.put("rooms", id, r).then((ok) => { if (ok === false) delete D.rooms[id]; else D.rooms[id] = D.rooms[id] || { ...r, id }; return ok; }); }
function chatView() {
  const msgs = vis("msgs").sort((a, b) => a.at - b.at);
  const byRoom = {}; msgs.forEach((m) => { (byRoom[m.room] = byRoom[m.room] || []).push(m); });
  const rooms = chatRooms(); const un = chatUnreadMap();
  const lastOf = (r) => { const l = (byRoom[r] || []).slice(-1)[0]; const o = roomObj(r); return l || (o && o.lastAt ? { at: o.lastAt, text: o.lastText || "", uid: o.lastUid } : null); };
  let rows = rooms.map((r) => ({ r, l: lastOf(r), un: un[r] || 0 })).sort((a, b) => ((b.l || {}).at || 0) - ((a.l || {}).at || 0));
  if (ui.chatFilter === "unread") rows = rows.filter((x) => x.un);
  if (!isMobile() && (!ui.room || !rooms.includes(ui.room))) ui.room = (rows[0] || {}).r || rooms[0] || null;
  const room = ui.room && rooms.includes(ui.room) ? ui.room : null;
  const list = room ? byRoom[room] || [] : [];
  const cnt = (r) => { const ms = roomMembers(r); return ms ? ms.length : null; };
  let prevDay = "";
  const bubbles = list.map((m, i) => {
    const day = ymd(new Date(m.at)); const sep = day !== prevDay ? `<div class="day-sep"><span>${fmtDate(day)}</span></div>` : ""; prevDay = day;
    const mine = m.uid === ME.uid; const showName = !mine && (i === 0 || list[i - 1].uid !== m.uid || sep);
    return `${sep}<div class="msg ${mine ? "mine" : ""}" id="msg-${m.id}">${!mine ? (showName ? avatar(m.uid, "sm") : '<span style="width:26px;flex:none"></span>') : ""}<div>${showName ? `<div class="nm">${esc(uName(m.uid))}</div>` : ""}<div class="bubble ${m.files ? "has-f" : ""}" data-act="msgMenu" data-id="${m.id}">${msgBody(m)}</div></div><button type="button" class="mm" data-act="msgMenu" data-id="${m.id}" aria-label="메시지 메뉴">⋯</button><span class="t">${chatTime(m.at).replace(/^\d{4}-/, "")}</span></div>`;
  }).join("");
  return `<div class="page"><div class="card chat-layout ${room && isMobile() ? "in-room" : ""}">
    <div class="chat-list">
      <div class="chat-top hide-m"><b class="grow">채팅</b>${isGuest() ? "" : `<button class="icon-btn" data-act="newRoom" title="새 대화">${ic("plus")}</button>`}</div>
      <div class="row" style="gap:6px;padding:0 14px 10px"><button class="chip ${ui.chatFilter !== "unread" ? "on-dark" : ""}" data-act="chatFilter" data-v="all">전체</button><button class="chip ${ui.chatFilter === "unread" ? "on-dark" : ""}" data-act="chatFilter" data-v="unread">안 읽음${Object.keys(un).length ? " " + Object.values(un).reduce((a, b) => a + b, 0) : ""}</button></div>
      ${rows.map(({ r, l, un: n }) => `<button class="croom ${r === room ? "on" : ""}" data-act="room" data-v="${esc(r)}">${roomIcon(r)}<div class="grow" style="min-width:0"><div class="row" style="gap:6px"><span class="ellipsis cn">${esc(roomName(r))}</span>${cnt(r) ? `<span class="muted" style="font-size:13px;flex:none">(${cnt(r)})</span>` : ""}<span class="grow"></span><span class="muted ct">${l ? chatTime(l.at) : ""}</span></div><div class="row" style="gap:6px;align-items:flex-start"><span class="cp grow">${l ? esc((r.startsWith("r:") && roomMembers(r).length <= 2 ? "" : uName(l.uid) + ": ") + l.text) : "대화를 시작해 보세요"}</span>${n ? `<span class="cnt-b">${n > 99 ? "99+" : n}</span>` : ""}</div></div></button>`).join("") || `<div class="empty">${ui.chatFilter === "unread" ? "안 읽은 대화가 없어요" : "대화방이 없어요"}</div>`}
    </div>
    <div class="chat-room">${room ? `<div class="chat-head"><div class="grow" style="min-width:0"><b class="ellipsis" style="display:block">${esc(roomName(room))}</b>${cnt(room) ? `<span class="muted" style="font-size:12.5px">${cnt(room)}명</span>` : ""}</div>
        ${room.startsWith("r:") ? `<button class="btn sm" data-act="roomMembers">대화상대</button>` : room.startsWith("all:") ? "" : `<a class="btn sm" href="#/project/${room}">프로젝트</a>`}</div>
      <div class="chat-msgs" data-room="${esc(room)}" data-n="${list.length}">${bubbles || emptyBox("chat", "첫 메시지를 보내 보세요")}</div>
      <button type="button" class="chat-new" id="chatNew" data-act="chatDown" hidden>↓ 새 메시지</button>
      ${ui.reply && ui.reply.room === room ? `<div class="reply-bar"><div class="grow ellipsis"><b>${esc(uName(ui.reply.uid))}</b>님에게 답장 <span class="muted">${esc(ui.reply.text)}</span></div><button type="button" class="icon-btn" data-act="replyOff" aria-label="답장 취소">✕</button></div>` : ""}
      <form class="chat-input" data-form="msg">${roomPid(room) ? `<label class="chat-att" title="사진, 파일 보내기" aria-label="사진, 파일 보내기">${ui.chatUp ? `<small>${ui.chatUp}</small>` : "📎"}<input type="file" multiple data-act-change="chatFiles" hidden ${ui.chatUp ? "disabled" : ""}></label>` : ""}<input id="chatInput" name="text" placeholder="메시지 입력 (@로 멘션)" autocomplete="off" data-mention><button class="btn primary">전송</button></form>` : '<div class="empty" style="margin:auto">대화방을 골라 주세요</div>'}</div>
  </div>${isMobile() && !room && !isGuest() ? `<button class="fab" data-act="newRoom" title="새 대화">${ic("plus")}</button>` : ""}</div>`;
}
function newRoomForm(r) {
  const cur = r ? r.members || [] : [ME.uid];
  return `<form data-form="${r ? "roomMembers" : "newRoom"}" data-id="${r ? r.id : ""}">
    <div class="modal-head"><h3>${r ? "대화상대" : "새 대화"}</h3><button type="button" class="icon-btn" aria-label="닫기" data-act="closeModal">✕</button></div>
    <div class="modal-body">
      ${r ? "" : '<p class="muted" style="margin-top:0;font-size:13.5px">대화할 사람을 눌러서 골라요. 한 명이면 1:1, 여러 명이면 단체 대화방이 돼요.</p>'}
      <div class="field"><label>${r ? "대화상대 (눌러서 추가)" : "대화상대"}</label>${userChecks("members", cur, r ? cur : [ME.uid], "every")}</div>
      <div class="field"><label>대화방 이름 (선택)</label><input name="name" value="${esc(r ? r.name || "" : "")}" placeholder="비워 두면 참여자 이름으로 보여요"></div>
    </div>
    <div class="modal-foot">${r ? `<button type="button" class="btn danger" data-act="leaveRoom" data-id="${r.id}" style="margin-right:auto">나가기</button>` : ""}<button class="btn primary">${r ? "저장" : "대화 시작"}</button></div>
  </form>`;
}

// ── 더보기(휴대폰) ──
function moreView() {
  const apprCount = vis("approvals").filter(myTurn).length;
  const item = (h, i, t, extra = "") => `<a class="list-item" style="padding:14px 4px" href="${h}"><span style="width:24px;display:grid">${ic(i)}</span><span class="title grow">${t}</span>${extra}<span class="muted" style="width:18px;display:grid">${ic("next")}</span></a>`;
  return `<div class="page">
    <div class="row" style="padding:8px 0 18px">${avatar(ME.uid, "lg")}<div><b style="font-size:17px">${esc(dn(ME))}</b><div class="muted" style="font-size:13px">${esc(roleText(ME))}</div></div></div>
    <div class="card card-body" style="padding-top:4px">
      ${isGuest() ? "" : item("#/approval", "appr", "전자결재", apprCount ? `<span class="chip bad">${apprCount}</span>` : "")}
      ${isGuest() ? "" : item("#/sales", "sales", "금일 매출")}
      ${isGuest() ? "" : item("#/calendar", "cal", "캘린더")}
      ${isGuest() ? "" : item("#/tasks", "list", "전체 업무")}
      ${item("#/mentions", "chat", "나를 언급한 글")}
      ${item("#/saved", "pin", "내 보관함")}
      ${item("#/files", "file", "전체 파일")}
      ${isRealAdmin() ? item("#/admin", "users", "직원 관리") : ""}
    </div>
    <div class="card card-body" style="margin-top:12px;padding-top:4px">
      <div class="list-item" style="padding:12px 4px"><span style="width:24px;text-align:center;font-weight:800">가</span><span class="title grow">글씨 크기</span>${fzSeg()}</div>
      <button class="list-item" style="width:100%;border:0;background:none;padding:14px 4px" data-act="hardReload"><span style="width:24px;display:grid">↻</span><span class="title grow" style="text-align:left">최신 버전으로 새로고침 <span class="muted" style="font-size:12px">지금 v${esc(CFG.version)}</span></span></button>
      <button class="list-item" style="width:100%;border:0;background:none;padding:14px 4px" data-act="changePw"><span style="width:24px;display:grid">🔑</span><span class="title grow" style="text-align:left">비밀번호 변경</span></button>
      <button class="list-item" style="width:100%;border:0;background:none;padding:14px 4px" data-act="installHelp"><span style="width:24px;display:grid">📲</span><span class="title grow" style="text-align:left">휴대폰 홈 화면에 앱으로 추가하기</span></button>
      <button class="list-item" style="width:100%;border:0;background:none;padding:14px 4px;color:var(--bad)" data-act="logout"><span style="width:24px;display:grid">${ic("out")}</span><span class="title grow" style="text-align:left">로그아웃</span></button>
    </div>
    <p class="muted" style="text-align:center;font-size:12px;margin-top:20px">${esc(CFG.appName)} v${esc(CFG.version)}</p></div>`;
}

// ── 검색 ──
// ── 나를 언급한 글 (플로우의 '언급') ──
function mentionsView() {
  const names = [...new Set([dn(ME), ME.name, firstName(dn(ME))].filter(Boolean))];
  const hit = (t) => names.some((n) => new RegExp("(^|[\\s>(])@" + n.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).test(String(t || "")));
  const items = [];
  visiblePosts().forEach((x) => {
    if (x.author !== ME.uid && hit(x.body)) items.push({ x, uid: x.author, at: x.at, text: x.body, what: "글" });
    (x.comments || []).forEach((c) => { if (c.uid !== ME.uid && hit(c.text)) items.push({ x, uid: c.uid, at: c.at, text: c.text, what: "댓글" }); });
  });
  items.sort((a, b) => b.at - a.at);
  return `<div class="page" style="max-width:960px"><div class="page-head"><h1>나를 언급한 글</h1></div>
    <p class="muted" style="margin:-6px 0 14px;font-size:13.5px">글이나 댓글에서 @${esc(firstName(dn(ME)))} 처럼 나를 부른 내용이 모여요.</p>
    ${items.length ? `<div class="card flist">${items.slice(0, 200).map((it) => `<div class="frow" data-act="openPost" data-id="${it.x.id}">${avatar(it.uid, "sm")}<div class="grow" style="min-width:0"><div class="ft ellipsis" style="font-weight:500">${fmtText(String(it.text).slice(0, 140))}</div><div class="fs">${esc(uName(it.uid))}님의 ${it.what} · ${esc((D.projects[it.x.projectId] || {}).name || "")} · ${esc(it.x.title || "")}</div></div><span class="fd hide-m">${ago(it.at)}</span></div>`).join("")}</div>` : '<div class="empty">아직 나를 언급한 글이 없어요</div>'}</div>`;
}
// ── 전체 파일함 ──
function allFilesView() {
  const list = []; visiblePosts().forEach((x) => (x.files || []).forEach((f) => list.push({ f, x })));
  list.sort((a, b) => b.x.at - a.x.at);
  const q = (ui.fq || "").trim().toLowerCase(); const shown = q ? list.filter(({ f, x }) => (f.name + " " + ((D.projects[x.projectId] || {}).name || "")).toLowerCase().includes(q)) : list;
  return `<div class="page" style="max-width:1100px"><div class="page-head"><h1>전체 파일</h1><span class="grow"></span><input class="input" id="fq" data-act-input="filesQ" value="${esc(ui.fq || "")}" placeholder="파일 이름, 프로젝트 검색" style="max-width:260px"></div>
    ${shown.length ? `<div class="card table-wrap"><table class="task-table"><thead><tr><th>파일</th><th class="hide-m">프로젝트</th><th class="hide-m">올린 사람</th><th>날짜</th></tr></thead><tbody>
    ${shown.slice(0, 300).map(({ f, x }) => `<tr><td><span class="row" style="gap:8px;min-width:0">${fileIc(f)}<a href="${esc(f.url)}" target="_blank" rel="noopener" download="${esc(f.name)}" class="ellipsis" style="font-weight:600;max-width:420px">${esc(f.name)}</a><span class="muted" style="font-size:12px;flex:none">${fsize(f.size || 0)}</span></span></td>
      <td class="hide-m"><span class="row" style="gap:6px"><span class="dot" style="background:${(D.projects[x.projectId] || {}).color}"></span><a class="ellipsis" style="max-width:220px" data-act="openPost" data-id="${x.id}">${esc((D.projects[x.projectId] || {}).name || "")}</a></span></td>
      <td class="hide-m">${esc(uName(x.author))}</td><td class="muted" style="white-space:nowrap">${fmtTime(x.at)}</td></tr>`).join("")}</tbody></table></div>` : `<div class="empty">${q ? "찾는 파일이 없어요" : "아직 올린 파일이 없어요. 프로젝트 글쓰기 창의 📎 파일로 올려 보세요."}</div>`}</div>`;
}
function searchView() {
  const q = ui.q.trim().toLowerCase(); const has = (...t) => t.some((s) => String(s || "").toLowerCase().includes(q));
  const pn = (id) => esc((D.projects[id] || {}).name || ""); const cut = (t) => { t = String(t || ""); const i = t.toLowerCase().indexOf(q); return esc((i > 30 ? "…" : "") + t.slice(Math.max(0, i - 30), Math.max(0, i - 30) + 120)); };
  const vp = q ? visiblePosts() : []; const by = (a, b) => b.at - a.at;
  const sec = (title, list, row, max = 20) => (list.length ? `<div class="card card-body sr"><div class="sr-h">${title} ${list.length}</div>${list.slice(0, max).map(row).join("")}${list.length > max ? `<div class="muted sr-m">최근 ${max}개만 보여요. 검색어를 더 적어 보세요</div>` : ""}</div>` : "");
  const it = (attr, icon, t, s) => `<a class="list-item" ${attr}>${icon}<div class="grow" style="min-width:0"><div class="title ellipsis">${t}</div><div class="sub ellipsis">${s}</div></div></a>`;
  const people = q ? Object.values(D.users).filter((u) => u.active !== false && has(dn(u), u.title, u.role === "guest" ? "" : apprDept(u.uid))) : [];
  const cms = vp.flatMap((x) => (x.comments || []).filter((c) => has(c.text)).map((c) => ({ x, c, at: c.at }))).sort(by);
  const files = [...vp.flatMap((x) => (x.files || []).filter((f) => has(f.name)).map((f) => ({ f, at: x.at, pid: x.projectId, uid: x.author }))), ...(q ? vis("msgs") : []).flatMap((m) => (m.files || []).filter((f) => has(f.name)).map((f) => ({ f, at: m.at, pid: m.projectId, uid: m.uid })))].sort(by);
  const rooms = q ? new Set(chatRooms()) : new Set(); const msgs = (q ? vis("msgs") : []).filter((m) => rooms.has(m.room) && !m.auto && has(m.text)).sort(by);
  const evs = (q ? vis("events") : []).filter((e) => has(e.title, e.memo)).sort((a, b) => (a.date < b.date ? 1 : -1));
  const aps = q && !isGuest() ? vis("approvals").filter((a) => has(a.title, a.type, uName(a.author), (a.data || {}).vendor, ...(a.rows || []).map((r) => r.item))).sort(by) : [];
  const projs = q ? vis("projects").filter((p) => canSee(p) && (p.name + " " + (p.desc || "")).toLowerCase().includes(q)) : [];
  const posts = vp.filter((x) => has(x.title, x.body, byName(x))).sort(by);
  const none = q && !(people.length + projs.length + posts.length + cms.length + files.length + msgs.length + evs.length + aps.length);
  return `<div class="page" style="max-width:900px">
    <form class="search hide-pc" data-form="search" style="max-width:none;margin-bottom:16px">${ic("search")}<input id="q2" name="q" placeholder="글, 채팅, 파일, 사람 검색" value="${esc(ui.q)}" autocomplete="off"></form>
    ${q ? `<h2 style="font-size:16px;margin-bottom:10px">"${esc(ui.q)}" 검색 결과</h2>` : '<div class="empty">검색어를 입력해 주세요</div>'}
    ${none ? emptyBox("posts", "찾는 내용이 없어요. 다른 말로 찾아보세요") : ""}
    ${sec("프로젝트", projs, (p) => it(`href="#/project/${p.id}"`, `<span class="proj-sq" style="background:${p.color}"></span>`, esc(p.name), esc(p.desc || "")))}
    ${sec("사람", people, (u) => it(isGuest() || u.uid === ME.uid ? "" : `href="#/chat" data-act="chatWith" data-id="${u.uid}"`, avatar(u.uid), esc(dn(u)), `${esc(u.title || "")}${isGuest() || u.uid === ME.uid ? "" : " · 눌러서 1:1 대화"}`))}
    ${sec("글, 업무", posts, (x) => it(`href="#/project/${x.projectId}" data-act="openPost" data-id="${x.id}"`, "", `${kindChip(x)} ${esc(x.title || String(x.body || "").slice(0, 50))}`, `${pn(x.projectId)} · ${esc(byName(x))} · ${fmtTime(x.at)}`))}
    ${sec("댓글", cms, ({ x, c }) => it(`href="#/project/${x.projectId}" data-act="openPost" data-id="${x.id}"`, avatar(c.uid, "sm"), cut(c.text), `${esc(uName(c.uid))} · ${esc(x.title || pn(x.projectId))} · ${fmtTime(c.at)}`))}
    ${sec("채팅", msgs, (m) => it(`href="#/chat" data-act="openMsg" data-id="${m.id}"`, avatar(m.uid, "sm"), cut(m.text), `${esc(uName(m.uid))} · ${esc(roomName(m.room))} · ${fmtTime(m.at)}`))}
    ${sec("파일", files, (o) => it(`href="${esc(o.f.url)}" target="_blank" rel="noopener"`, fileIc(o.f), esc(o.f.name), `${pn(o.pid)} · ${esc(uName(o.uid))} · ${fmtTime(o.at)}`))}
    ${sec("일정", evs, (e) => it(`href="#/calendar" data-act="openEvent" data-id="${e.id}"`, `<span style="display:grid;width:20px">${ic("cal")}</span>`, esc(e.title), `${fmtDate(e.date)}${e.time ? " " + esc(e.time) : ""}`))}
    ${sec("전자결재", aps, (a) => it(`href="#/approval" data-act="openAppr" data-id="${a.id}"`, `<span style="display:grid;width:20px">${ic("appr")}</span>`, esc(a.title), `${esc(a.type || "")} · ${esc(uName(a.author))} · ${apprState(a)[0]}`))}
  </div>`;
}

// ── 직원 관리 (관리자) ──
const EMP_L = { regular: "정규직", hourly: "시급직", helper: "주방보조", shared: "사업장 공용 (노트북)" };
const newToken = () => [...crypto.getRandomValues(new Uint8Array(15))].map((b) => b.toString(16).padStart(2, "0")).join("");
const inviteUrl = (id) => `${location.origin}${location.pathname}#/join/${id}`;
function adminView() {
  if (!isRealAdmin()) return `<div class="empty">관리자만 볼 수 있어요.</div>`;
  const all = Object.values(D.allUsers || D.users).sort((a, b) => dn(a).localeCompare(dn(b), "ko"));
  const on = all.filter((u) => u.active !== false || u.pwHold); const held = all.filter((u) => u.pwHold && u.active === false); const off = all.filter((u) => u.active === false && !u.pwHold);
  const row = (u) => `<div class="list-item" style="cursor:pointer" data-act="editUser" data-id="${u.uid}">${avatar(u.uid)}<div class="grow"><div class="title">${esc(dn(u))}${u.displayName && u.displayName !== u.name ? ` <span class="muted" style="font-weight:400;font-size:12.5px">아이디 ${esc(u.name)}</span>` : ""}${u.uid === ME.uid ? " (나)" : ""}</div>
    <div class="sub">${[u.title, ROLE_L[u.role], u.role === "staff" ? EMP_L[u.empType] || "" : ""].filter(Boolean).map(esc).join(" · ")}</div></div>${u.pwHold && u.active === false ? '<span class="chip bad">잠깐 막음</span>' : u.mustChangePw ? '<span class="chip warn">비밀번호 바꾸기 전</span>' : ""}<span class="muted" style="width:18px;display:grid">${ic("next")}</span></div>`;
  const invites = Object.values(D.invites || {}).sort((a, b) => b.createdAt - a.createdAt);
  // 아직 가입 전인 직원(등록만 한 상태)도 명단에 함께 보여요
  const pending = invites.filter((v) => !v.used).sort((a, b) => a.displayName.localeCompare(b.displayName, "ko"));
  const pRow = (v) => { const exp = v.expiresAt < Date.now(); return `<div class="list-item" style="cursor:pointer" data-act="openInvite" data-id="${v.id}"><span class="avatar" style="background:#cfc5bf">${esc(avText(v.displayName))}</span><div class="grow"><div class="title">${esc(v.displayName)}</div>
    <div class="sub">${[v.title, ROLE_L[v.role], v.role === "staff" ? EMP_L[v.empType] || "" : ""].filter(Boolean).map(esc).join(" · ")}</div></div>${exp ? '<span class="chip bad">링크 기간 지남</span>' : '<span class="chip gray">가입 전</span>'}<span class="muted" style="width:18px;display:grid">${ic("next")}</span></div>`; };
  const inStore = (x, id) => x.role === "staff" && x.storeId === id;
  const noStore = (x) => x.role === "staff" && !(CFG.stores || []).some((st) => st.id === x.storeId);
  const groups = [
    ["관리자 · 임원", on.filter((u) => u.role === "admin" || u.role === "exec"), pending.filter((v) => v.role === "exec")],
    ...(CFG.stores || []).map((st) => [`${st.name} <span class="muted" style="font-weight:400">${esc(st.sub || "")}</span>`, on.filter((u) => inStore(u, st.id)), pending.filter((v) => inStore(v, st.id))]),
    ["사업장 미배치", on.filter(noStore), pending.filter(noStore)],
    ["외부 (거래처·협력사) <span class=\"muted\" style=\"font-weight:400\">초대받은 프로젝트만 봐요</span>", on.filter((u) => u.role === "guest"), pending.filter((v) => v.role === "guest")],
  ];
  const tab = ui.adminTab;
  return `<div class="page" style="max-width:1000px">
    <div class="page-head"><div><h1 class="hide-m">직원 관리</h1><p>직원을 초대하고, 사업장·직책을 정하고, 퇴사한 직원은 사용 중지해요. 업무일지와 같은 계정이에요.</p></div><button class="btn primary" data-act="newInvite">${ic("plus")} 직원 등록</button></div>
    <div class="tabs"><button class="${tab === "users" ? "on" : ""}" data-act="adminTab" data-v="users">직원 ${on.length}${pending.length ? ` <span class="muted">+ 가입 전 ${pending.length}</span>` : ""}</button><button class="${tab === "invites" ? "on" : ""}" data-act="adminTab" data-v="invites">초대 ${invites.filter((i) => !i.used).length}</button>${off.length ? `<button class="${tab === "off" ? "on" : ""}" data-act="adminTab" data-v="off">사용 중지 ${off.length}</button>` : ""}</div>
    ${tab === "users" && held.length ? `<section class="card" style="margin-bottom:14px;border-color:#e5c3b2"><div class="card-head"><h3>🔑 임시 비밀번호가 필요한 직원 <span class="muted">${held.length}</span></h3></div><div class="card-body">
      <p class="muted" style="margin:0 0 10px;font-size:13.5px">지금은 로그인이 막혀 있어요. 열어 줄 사람을 고르고 버튼을 누르면 사람마다 다른 임시 비밀번호가 만들어지고, 그 사람만 다시 로그인할 수 있어요.</p>
      <label class="row" style="gap:8px;padding:6px 0;font-weight:700"><input type="checkbox" data-act-change="pwPickAll"> 모두 고르기</label>
      <div class="check-list" style="max-height:none">${held.map((u) => `<label class="row" style="gap:8px;padding:6px 0"><input type="checkbox" name="pwPick" value="${u.uid}" data-act-change="pwPick" ${(ui.pwPick || new Set()).has(u.uid) ? "checked" : ""}>${avatar(u.uid, "sm")} ${esc(dn(u))} <span class="muted" style="font-size:12.5px">${esc(u.role === "staff" ? storeName(u.storeId) : ROLE_L[u.role] || "")}</span></label>`).join("")}</div>
      <button class="btn primary" style="margin-top:12px" data-act="pwMakePicked">고른 사람 임시 비밀번호 만들기</button></div></section>` : ""}
    ${tab === "users" ? groups.filter(([, l, pl], i) => l.length || pl.length || i < groups.length - 1).map(([t, l, pl]) => `<section class="card" style="margin-bottom:14px"><div class="card-head"><h3>${t} <span class="muted">${l.length + pl.length}</span></h3></div><div class="card-body">${l.map(row).join("")}${pl.map(pRow).join("")}${l.length + pl.length ? "" : '<div class="empty" style="padding:12px">아직 없어요</div>'}</div></section>`).join("") : ""}
    ${tab === "off" ? `<section class="card"><div class="card-body" style="padding-top:8px">${off.map(row).join("")}</div></section>` : ""}
    ${tab === "invites" ? `<section class="card"><div class="card-body" style="padding-top:8px">${invites.map((v) => `<div class="list-item"><div class="grow"><div class="title">${esc(v.displayName)} <span class="muted" style="font-weight:400;font-size:13px">${esc(v.role === "staff" ? wsName(v.storeId) : ROLE_L[v.role])}${v.title ? " · " + esc(v.title) : ""}</span></div>
      <div class="sub">${v.used ? `가입 완료 · ${esc(uName(v.usedBy))}` : v.expiresAt < Date.now() ? "기간 지남" : `${fmtDate(ymd(new Date(v.expiresAt)))}까지 가입 가능`}</div></div>
      ${v.used ? '<span class="chip good">가입</span>' : `${v.expiresAt >= Date.now() ? `<button class="btn sm" data-act="copyInvite" data-id="${v.id}">${ic("copy")} 링크 복사</button>` : ""}<button class="btn sm danger" data-act="delInvite" data-id="${v.id}">취소</button>`}</div>`).join("") || '<div class="empty">보낸 초대가 없어요. "직원 등록"을 눌러 시작하세요.</div>'}</div></section>` : ""}
    ${tab === "users" ? `<section class="card" style="margin-top:20px;border:1px solid #f1d4d0"><div class="card-body" style="padding:14px 18px;display:flex;align-items:center;gap:12px;flex-wrap:wrap"><div class="grow"><b>데이터 정리</b><div class="muted" style="font-size:13px">모든 프로젝트와 그 안의 글을 한꺼번에 지워요 (직원·전자결재·업무일지는 그대로). 되돌릴 수 없어요.</div></div><button class="btn danger sm" data-act="wipeProjects">프로젝트 모두 지우기</button></div></section>` : ""}
  </div>`;
}
const storeOpts = (val) => (CFG.stores || []).map((st) => `<option value="${st.id}" ${val === st.id ? "selected" : ""}>${esc(st.name)} · ${esc(st.sub || "")}</option>`).join("");
const empOpts = (val) => Object.entries(EMP_L).map(([k, l]) => `<option value="${k}" ${val === k ? "selected" : ""}>${l}</option>`).join("");
function userForm(u) {
  const self = u.uid === ME.uid;
  return `<form data-form="user" data-id="${u.uid}">
    <div class="modal-head"><h3>직원 정보</h3><button type="button" class="icon-btn" aria-label="닫기" data-act="closeModal">✕</button></div>
    <div class="modal-body">
      <div class="row" style="margin-bottom:14px">${avatar(u.uid, "lg")}<div><b>${esc(dn(u))}</b><div class="muted" style="font-size:13px">로그인 아이디: ${esc(u.name)}</div></div></div>
      <div class="grid2"><div class="field"><label>표시 이름 (앱에 보이는 이름)</label><input name="displayName" value="${esc(u.displayName || "")}" placeholder="${esc(u.name)}"></div><div class="field"><label>직책</label><input name="title" value="${esc(u.title || "")}" placeholder="예: 사원, 팀장, 대표"></div></div>
      <div class="grid2"><div class="field"><label>권한</label><select name="role" ${self || u.role === "guest" ? "disabled" : ""}>${u.role === "guest" ? '<option value="guest" selected>외부 (초대받은 프로젝트만)</option>' : ""}<option value="staff" ${u.role === "staff" ? "selected" : ""}>직원 (자기 사업장만)</option><option value="exec" ${u.role === "exec" ? "selected" : ""}>임원 (모든 사업장 보기)</option>${u.role === "admin" ? '<option value="admin" selected>관리자</option>' : ""}</select></div>
      <div class="field"><label>사업장 (직원)</label><select name="storeId">${storeOpts(u.storeId)}</select></div></div>
      <div class="field"><label>근무 형태 (직원)</label><select name="empType">${empOpts(u.empType || "regular")}</select></div>
      ${self || u.role === "admin" ? '<p class="muted" style="font-size:12.5px">내 비밀번호는 오른쪽 위 내 이름 → 비밀번호 변경에서 바꿔요.</p>' : `<button type="button" class="btn sm" data-act="pwMake" data-id="${u.uid}">🔑 임시 비밀번호 만들기</button><p class="muted" style="font-size:12.5px;margin:6px 0 0">비밀번호를 잊었을 때 써요. 프로젝트와 결재선, 쓴 글은 그대로예요.</p>`}
    </div>
    <div class="modal-foot">${self ? "" : u.active === false ? `<button type="button" class="btn" data-act="userActive" data-id="${u.uid}" data-v="1" style="margin-right:auto">다시 사용</button>` : `<button type="button" class="btn danger" data-act="userActive" data-id="${u.uid}" data-v="0" style="margin-right:auto">사용 중지 (퇴사)</button>`}<button class="btn primary">저장</button></div>
  </form>`;
}
// 임시 비밀번호: 만든 뒤 이 창에서 한 번만 보여요 (어디에도 저장하지 않아요)
const pwText = (x) => `[${CFG.appName}] ${x.name}님, 로그인 안내예요.\n주소: ${location.origin}${location.pathname}\n아이디: ${x.id}\n임시 비밀번호: ${x.pw}\n처음 로그인하면 새 비밀번호로 바꾸는 화면이 나와요.`;
async function makePw(uids, btn) {
  if (!uids.length) return toast("직원을 골라 주세요");
  const names = uids.map((u) => uName(u)); const held = uids.every((u) => ((D.allUsers || {})[u] || {}).active === false);
  if (!confirm(`${names.length > 3 ? names.slice(0, 3).join(", ") + ` 외 ${names.length - 3}명` : names.join(", ")}의 임시 비밀번호를 만들까요?\n${held ? "만들면 바로 로그인할 수 있게 돼요." : "지금 비밀번호로는 더 이상 로그인할 수 없게 돼요."}`)) return;
  const label = btn.innerHTML; btn.disabled = true; btn.textContent = "만드는 중…";
  try { const r = await Store.resetPw(uids); ui.pwDone = r.done; ui.pwPick = new Set(); openModal(pwDoneView(r)); schedule(); }
  catch (e) { btn.disabled = false; btn.innerHTML = label; openDialog(`<div class="modal-head"><h3>만들지 못했어요</h3></div><div class="modal-body"><p style="margin:0">${esc(e.message)}</p></div><div class="modal-foot"><button class="btn primary" data-act="closeDialog">확인</button></div>`); }
}
function pwDoneView(r) {
  return `<div class="modal-head"><h3>임시 비밀번호 ${r.done.length}명</h3></div><div class="modal-body">
    ${r.done.length ? `<p style="margin-top:0"><b>이 창을 닫으면 다시 볼 수 없어요.</b> 한 사람씩 복사해서 본인에게만 보내 주세요. 단체방에는 올리지 마세요.</p>` : ""}
    ${r.done.map((x, i) => `<div class="list-item"><div class="grow"><div class="title">${esc(x.name)}</div><div class="sub">아이디 ${esc(x.id)} / 임시 비밀번호 <b style="color:var(--ink);user-select:all">${esc(x.pw)}</b></div></div><button class="btn sm" data-act="copyPw" data-v="${i}">${ic("copy")} 안내 복사</button></div>`).join("")}
    ${r.failed.length ? `<p class="login-err" style="margin-top:12px">만들지 못한 사람: ${r.failed.map((x) => esc(`${x.name || "이름 없음"} (${x.why})`)).join(", ")}</p>` : ""}
  </div><div class="modal-foot"><button class="btn primary" data-act="${r.done.length ? "pwClose" : "closeModal"}">다 전달했어요</button></div>`;
}
function inviteForm() {
  const def = ui.ws !== "all" && ui.ws !== "hq" ? ui.ws : ((CFG.stores || [])[0] || {}).id;
  return `<form data-form="newInvite">
    <div class="modal-head"><h3>직원 등록</h3><button type="button" class="icon-btn" aria-label="닫기" data-act="closeModal">✕</button></div>
    <div class="modal-body">
      <p class="muted" style="margin-top:0;font-size:13.5px">등록하면 바로 직원 명단에 "가입 전"으로 올라가요. 함께 만들어지는 초대 링크를 카톡으로 보내면, 직원이 직접 아이디와 비밀번호를 정해서 가입해요. 링크는 7일 동안, 한 번만 쓸 수 있고 기간이 지나면 다시 만들 수 있어요.</p>
      <div class="grid2"><div class="field"><label>이름</label><input name="displayName" required placeholder="예: 김꽃밥"></div><div class="field"><label>직책</label><input name="title" placeholder="예: 사원"></div></div>
      <div class="grid2"><div class="field"><label>권한</label><select name="role"><option value="staff">직원 (자기 사업장만)</option><option value="exec">임원 (모든 사업장 보기)</option></select></div>
      <div class="field"><label>사업장 (직원)</label><select name="storeId">${storeOpts(def)}</select></div></div>
      <div class="field"><label>근무 형태 (직원)</label><select name="empType">${empOpts("regular")}</select></div>
    </div>
    <div class="modal-foot"><button type="button" class="btn" data-act="closeModal">취소</button><button class="btn primary">등록하기</button></div>
  </form>`;
}
function inviteText(v) {
  if (v.role === "guest") return `[${CFG.appName}] ${v.displayName}님, ${CFG.company || ""}의 '${v.projectName || "프로젝트"}' 프로젝트에 초대합니다.\n아래 링크에서 아이디와 비밀번호를 정해 가입해 주세요. (7일 안에, 한 번만 사용 가능)\n${inviteUrl(v.id)}`;
  return `[${CFG.appName}] ${v.displayName}님, ${CFG.company || ""} 업무 앱에 초대합니다.\n아래 링크에서 아이디와 비밀번호를 정해 가입해 주세요. (7일 안에, 한 번만 사용 가능)\n${inviteUrl(v.id)}`; }
function inviteModal(v) {
  const exp = v.expiresAt < Date.now();
  return `<div class="modal-head"><h3>${esc(v.displayName)} <span class="chip gray" style="vertical-align:middle">가입 전</span></h3><button class="icon-btn" aria-label="닫기" data-act="closeModal">✕</button></div>
  <div class="modal-body">
    <p class="muted" style="margin-top:0">${esc([v.title, v.role === "staff" ? wsName(v.storeId) : ROLE_L[v.role], v.role === "staff" ? EMP_L[v.empType] : ""].filter(Boolean).join(" · "))}<br>등록: ${fmtTime(v.createdAt)}</p>
    ${exp ? '<p class="login-err">초대 링크 기간이 지났어요. "링크 다시 만들기"를 눌러 새 링크를 보내 주세요.</p>' : `<p>아래 내용을 복사해서 카톡으로 보내 주세요. (${fmtDate(ymd(new Date(v.expiresAt)))}까지 가입 가능)</p>
    <div style="white-space:pre-wrap;background:var(--bg);border-radius:10px;padding:12px;font-size:13.5px;word-break:break-all">${esc(inviteText(v))}</div>`}
  </div>
  <div class="modal-foot"><button class="btn danger" data-act="delInvite" data-id="${v.id}" style="margin-right:auto">등록 취소</button><button class="btn" data-act="renewInvite" data-id="${v.id}">링크 다시 만들기</button>${exp ? "" : `<button class="btn primary" data-act="copyInvite" data-id="${v.id}">${ic("copy")} 복사하기</button>`}</div>`;
}
function inviteDone(v) {
  return `<div class="modal-head"><h3>${v.role === "guest" ? "초대 링크를 만들었어요" : "등록했어요. 초대 링크를 보내 주세요"}</h3><button class="icon-btn" aria-label="닫기" data-act="closeModal">✕</button></div>
  <div class="modal-body"><p>아래 내용을 복사해서 <b>${esc(v.displayName)}</b>님에게 카톡으로 보내 주세요.</p>
  <div style="white-space:pre-wrap;background:var(--bg);border-radius:10px;padding:12px;font-size:13.5px;word-break:break-all">${esc(inviteText(v))}</div></div>
  <div class="modal-foot"><button class="btn primary" data-act="copyInvite" data-id="${v.id}">${ic("copy")} 복사하기</button></div>`;
}

// ── 초대 받은 직원 가입 화면 ──
const joinState = { token: null, inv: null, err: "", loading: false };
function joinView(token) {
  if (!CFG.firebase) return `<div class="login-wrap"><div class="login card"><p>이 앱은 체험판이라 가입할 수 없어요.</p></div></div>`;
  if (joinState.token !== token) {
    Object.assign(joinState, { token, inv: null, err: "", loading: true });
    FB.init().then(() => FB.fs.doc("work_invites/" + token).get()).then((s) => {
      const v = s.exists ? s.data() : null;
      joinState.inv = v; joinState.loading = false;
      joinState.err = !v ? "초대 링크가 올바르지 않아요. 관리자에게 다시 받아 주세요." : v.used ? "이미 사용한 초대 링크예요. 가입하셨다면 로그인해 주세요." : v.expiresAt < Date.now() ? "초대 기간이 지났어요. 관리자에게 다시 받아 주세요." : "";
      schedule();
    }).catch(() => { joinState.loading = false; joinState.err = "초대 정보를 불러오지 못했어요."; schedule(); });
  }
  const v = joinState.inv;
  return `<div class="login-wrap"><div class="login card">
    <img src="icon-192.png" alt="" width="72" height="72" style="border-radius:18px">
    <h1>${esc(CFG.appName)}</h1>
    ${joinState.loading ? '<p class="muted">초대 정보를 확인하는 중…</p>' : joinState.err ? `<p class="login-err" style="margin-top:12px">${esc(joinState.err)}</p><a class="btn" style="width:100%;justify-content:center" href="#/">로그인 화면으로</a>` : `
    <p class="muted"><b style="color:var(--ink)">${esc(v.displayName)}</b>님, 환영해요!<br>${v.role === "guest" ? `${esc(CFG.company || "")}의 <b style="color:var(--ink)">${esc(v.projectName || "프로젝트")}</b>에 초대되었어요` : `${esc(CFG.company || "")} · ${esc(v.role === "staff" ? wsName(v.storeId) : ROLE_L[v.role])}`}</p>
    <form data-form="join">
      <div class="field"><label>사용할 아이디</label><input name="id" required autocomplete="username" autocapitalize="none" autocorrect="off" spellcheck="false" placeholder="예: 김꽃밥 또는 kimflower"></div>
      <div class="field"><label>비밀번호 (6자 이상)</label><input name="pw" type="password" required minlength="6" autocomplete="new-password"></div>
      <div class="field"><label>비밀번호 확인</label><input name="pw2" type="password" required minlength="6" autocomplete="new-password"></div>
      <p class="login-err" id="joinErr"></p>
      <button class="btn primary" style="width:100%;justify-content:center;padding:12px">가입하고 시작하기</button>
      ${v.role === "guest" ? "" : '<p class="muted" style="font-size:12.5px;margin:12px 0 0">같은 아이디·비밀번호로 업무일지에도 로그인할 수 있어요.</p>'}
    </form>`}
  </div></div>`;
}

// ── 비밀번호 바꾸기 ──
const mustPw = () => MODE === "fb" && ME && ME.mustChangePw === true;
let typedPw = ""; // 방금 로그인할 때 적은 비밀번호 (바꾸기 화면에서 다시 묻지 않으려고 잠깐만 들고 있어요)
const pwFields = (ask) => `${ask ? '<div class="field"><label>지금 비밀번호</label><input name="old" type="password" required autocomplete="current-password"></div>' : ""}
  <div class="field"><label>새 비밀번호 (6자 이상)</label><input name="pw" type="password" required minlength="6" autocomplete="new-password"></div>
  <div class="field"><label>새 비밀번호 한 번 더</label><input name="pw2" type="password" required minlength="6" autocomplete="new-password"></div>
  <p class="login-err" data-pwerr></p>`;
function pwForceView() {
  return `<div class="login-wrap" id="pwForce"><div class="login card">
    <img src="icon-192.png" alt="" width="72" height="72" style="border-radius:18px"><h1>비밀번호 바꾸기</h1>
    <p class="muted"><b style="color:var(--ink)">${esc(dn(ME))}</b>님, 처음 로그인하셨어요.<br>나만 아는 비밀번호로 바꾸면 바로 시작돼요.</p>
    <form data-form="changePw">${pwFields(!typedPw)}<button class="btn primary" style="width:100%;justify-content:center;padding:12px">바꾸고 시작하기</button></form>
    <button class="lg-link" style="margin-top:16px" data-act="logout">로그아웃</button></div></div>`;
}

// ── 로그인 ──
const DEMO_ON = /[?&]demo\b/.test(location.search) || !CFG.firebase; // 체험판은 주소 뒤에 ?demo 를 붙였을 때만 (직원이 진짜로 착각하지 않게)
function loginView() {
  const fb = !!CFG.firebase;
  return `<div class="login-wrap"><div class="login2">
    <div class="lg-brand"><img src="icon-192.png" alt=""><b>${esc(CFG.appName)}</b></div>
    <p class="lg-tag">업무 소통과 프로젝트 관리를 한곳에서!</p>
    ${fb ? `<form data-form="login" class="lg-form">
      <input name="id" class="lg-in" placeholder="아이디" autocomplete="username" autocapitalize="none" autocorrect="off" spellcheck="false" required>
      <input name="pw" class="lg-in" type="password" placeholder="비밀번호" autocomplete="current-password" required>
      <p class="login-err" id="loginErr"></p>
      <button class="btn primary lg-btn" id="loginBtn">로그인</button>
      <button type="button" class="lg-link" data-act="forgotPw">비밀번호를 잊어버리셨나요?</button>
    </form>` : ""}
    ${DEMO_ON ? `<div class="lg-or"><span>또는</span></div><button class="btn lg-btn2" data-act="demo">체험판으로 둘러보기</button>` : ""}
    <p class="muted" style="text-align:center;font-size:12.5px;margin-top:22px">업무일지와 같은 아이디·비밀번호로 로그인해요 · v${esc(CFG.version)}</p>
  </div></div>`;
}

// ─────────────────────────────────────────────
// @멘션: 입력칸에서 @를 치면 사람 목록이 떠요 (↑↓ 고르기, Enter·Tab 넣기, Esc 닫기)
// ─────────────────────────────────────────────
const MENTION = { id: null, start: 0, items: [], idx: 0 };
const mentionPop = document.createElement("div"); mentionPop.className = "mention-pop card"; mentionPop.hidden = true; document.body.appendChild(mentionPop);
function mentionPeople(el) {
  const r = route(); let ids = null;
  if (el.id === "chatInput" && ui.room) ids = roomMembers(ui.room);
  else if (el.dataset.pid) ids = (D.projects[el.dataset.pid] || {}).members;
  else if (r.name === "project") ids = (D.projects[r.id] || {}).members;
  const us = ids ? ids.map((u) => D.users[u]).filter(Boolean) : Object.values(D.users).filter((u) => u.active !== false && u.role !== "guest");
  return us.filter((u) => u.uid !== ME.uid);
}
function mentionCheck(el) {
  const pos = el.selectionStart; if (pos == null) return mentionClose();
  const m = /(^|\s)@([^\s@]{0,20})$/.exec(el.value.slice(0, pos));
  if (!m) return mentionClose();
  const q = m[2].toLowerCase();
  const items = mentionPeople(el).filter((u) => !q || dn(u).toLowerCase().includes(q) || String(u.name || "").toLowerCase().includes(q) || String(u.title || "").toLowerCase().includes(q)).slice(0, 8);
  if (!items.length) return mentionClose();
  Object.assign(MENTION, { id: el.id, start: pos - m[2].length - 1, items, idx: 0 }); mentionDraw(el);
}
function mentionDraw(el) {
  el = el || document.getElementById(MENTION.id); if (!el) return mentionClose();
  mentionPop.innerHTML = MENTION.items.map((u, i) => `<button type="button" class="${i === MENTION.idx ? "on" : ""}" data-mi="${i}">${avatar(u.uid, "sm")}<span class="grow ellipsis"><b>${esc(dn(u))}</b> <span class="muted" style="font-size:12px">${esc(roleText(u))}</span></span></button>`).join("");
  mentionPop.hidden = false;
  const rc = el.getBoundingClientRect(); const h = mentionPop.offsetHeight; const w = Math.min(300, window.innerWidth - 16);
  const left = Math.max(8, Math.min(rc.left, window.innerWidth - w - 8));
  const below = rc.bottom + 4 + h < window.innerHeight;
  Object.assign(mentionPop.style, { left: left + "px", width: w + "px", top: (below ? rc.bottom + 4 : Math.max(8, rc.top - h - 4)) + "px" });
}
function mentionClose() { MENTION.id = null; mentionPop.hidden = true; }
function mentionPick(i) {
  const el = document.getElementById(MENTION.id); const u = MENTION.items[i]; if (!el || !u) return mentionClose();
  const end = el.selectionStart; const ins = "@" + dn(u) + " ";
  el.value = el.value.slice(0, MENTION.start) + ins + el.value.slice(end);
  const caret = MENTION.start + ins.length; el.focus(); el.setSelectionRange(caret, caret); mentionClose();
  el.dispatchEvent(new Event("input", { bubbles: true }));
}
mentionPop.addEventListener("mousedown", (ev) => { const b = ev.target.closest("[data-mi]"); if (!b) return; ev.preventDefault(); mentionPick(Number(b.dataset.mi)); });
document.addEventListener("input", (ev) => { const el = ev.target; if (el && el.hasAttribute && el.hasAttribute("data-mention")) mentionCheck(el); });
document.addEventListener("keydown", (ev) => {
  if (!MENTION.id || mentionPop.hidden || !ev.target || ev.target.id !== MENTION.id) return;
  if (ev.key === "ArrowDown" || ev.key === "ArrowUp") { ev.preventDefault(); const n = MENTION.items.length; MENTION.idx = (MENTION.idx + (ev.key === "ArrowDown" ? 1 : n - 1)) % n; mentionDraw(); }
  else if ((ev.key === "Enter" && !ev.isComposing) || ev.key === "Tab") { ev.preventDefault(); ev.stopPropagation(); mentionPick(MENTION.idx); }
  else if (ev.key === "Escape") { ev.preventDefault(); ev.stopPropagation(); mentionClose(); }
}, true);
document.addEventListener("focusout", (ev) => { if (ev.target && ev.target.id === MENTION.id) setTimeout(() => { if (document.activeElement && document.activeElement.id !== MENTION.id) mentionClose(); }, 150); });

// ─────────────────────────────────────────────
// 모달
// ─────────────────────────────────────────────
const modalRoot = $("#modal-root");
let _lockY = 0;
function lockScroll() { // 창이 떠 있는 동안 뒤 화면이 스크롤되지 않게 (아이폰·아이패드 포함)
  const h = document.documentElement; if (h.classList.contains("locked")) return;
  _lockY = window.scrollY; h.classList.add("locked"); document.body.style.top = `-${_lockY}px`;
}
function unlockScroll() {
  const h = document.documentElement; if (!h.classList.contains("locked") || modalRoot.innerHTML || dialogRoot.innerHTML) return;
  h.classList.remove("locked"); document.body.style.top = ""; window.scrollTo(0, _lockY);
}
const dialogRoot = document.createElement("div"); dialogRoot.id = "dialog-root"; document.body.appendChild(dialogRoot);
function openDialog(html) { dialogRoot.innerHTML = `<div class="modal-bg dlg-bg"><div class="modal dlg" role="dialog">${html}</div></div>`; lockScroll(); const t = $("textarea", dialogRoot); if (t) { t.focus(); t.setSelectionRange(t.value.length, t.value.length); } }
function closeDialog() { dialogRoot.innerHTML = ""; unlockScroll(); }
// 휴대폰 '뒤로'를 누르면 앞 화면으로 가지 않고 열린 창만 닫혀요
function pushModal() { try { if (!(history.state || {}).gwModal) history.pushState({ gwModal: 1 }, "", location.href); } catch (e) { /* 무시 */ } }
function popModal() { setTimeout(() => { if (!modalRoot.innerHTML && (history.state || {}).gwModal) history.back(); }, 0); }
function openModal(html, cls) { pushModal(); lockScroll(); modalRoot.innerHTML = `<div class="modal-bg ${cls ? "big" : ""}" data-act="modalBg"><div class="modal ${cls || ""}" role="dialog">${html}</div></div>`; const f = $("input:not([type=hidden]):not([type=checkbox]):not([type=radio]),textarea", modalRoot); if (f && !isMobile()) f.focus(); }
function closeModal() { const was = !!modalRoot.innerHTML; if (ui.aw && awSave()) toast(ui.aw.files.length ? "쓰던 결재를 임시저장했어요. 첨부파일은 다시 올려 주세요" : "쓰던 결재를 임시저장했어요"); modalRoot.innerHTML = ""; ui.modalPost = null; ui.aw = null; unlockScroll(); if (was) popModal(); }
function toast(msg, undo) { const t = $("#toast"); t.textContent = msg; toast.undo = undo || null; if (undo) { const b = document.createElement("button"); b.textContent = "되돌리기"; b.dataset.act = "toastUndo"; t.appendChild(b); } t.hidden = false; clearTimeout(toast.t); toast.t = setTimeout(() => { t.hidden = true; }, undo ? 6000 : 2400); }

function userChecks(name, selected, lock = [], sid = "all") {
  return `<div class="check-list">${peopleFor(sid).map((u) => `<label><input type="checkbox" name="${name}" value="${u.uid}" ${selected.includes(u.uid) ? "checked" : ""} ${lock.includes(u.uid) ? "checked disabled" : ""}>${avatar(u.uid, "sm")}<span class="grow" style="line-height:1.3"><span class="ellipsis" style="display:block">${esc(dn(u))}${u.uid === ME.uid ? " (나)" : ""}</span><span class="muted ellipsis" style="display:block;font-size:12px;font-weight:400">${esc(u.role === "staff" ? [u.title, storeName(u.storeId)].filter(Boolean).join(" · ") : u.role === "guest" ? "외부 · " + (u.title || "") : u.title || ROLE_L[u.role])}${u.displayName && u.displayName !== u.name ? " · " + esc(u.name) : ""}</span></span></label>`).join("")}</div>`;
}
const wsField = (val) => (isAdmin() ? `<div class="field"><label>사업장 (이 사업장 사람들만 볼 수 있어요)</label>${wsSelect("sid", val || newSid(), false)}</div>` : "");
function projectForm(p) {
  const isNew = !p; p = p || { name: "", desc: "", color: COLORS[6], open: false, members: [ME.uid] };
  return `<form data-form="project" data-id="${isNew ? "" : p.id}">
    <div class="modal-head"><h3>${isNew ? "새 프로젝트" : "프로젝트 설정"}</h3><button type="button" class="icon-btn" aria-label="닫기" data-act="closeModal">✕</button></div>
    <div class="modal-body">
      <div class="field"><label>프로젝트 이름</label><input name="name" required value="${esc(p.name)}" placeholder="예: [업무방] 인사동 꽃밥"></div>
      <div class="field"><label>설명</label><input name="desc" value="${esc(p.desc || "")}" placeholder="어떤 프로젝트인지 한 줄로"></div>
      <div class="field"><label>색</label><div class="color-pick">${COLORS.map((c) => `<label><input type="radio" name="color" value="${c}" ${p.color === c ? "checked" : ""}><span style="background:${c}"></span></label>`).join("")}</div></div>
      <div class="field"><label class="row" style="color:var(--ink);font-weight:600"><input type="checkbox" name="open" ${p.open ? "checked" : ""}> 회사 공개 (구성원이 아니어도 찾아서 참여할 수 있어요)</label></div>
      ${isNew ? `<div class="field"><label>구성원 (이 사람들만 볼 수 있어요)</label>${userChecks("members", p.members, [ME.uid], "every")}</div>` : ""}
    </div>
    <div class="modal-foot">${!isNew && isManager(p) ? `<button type="button" class="btn danger" data-act="delProject" data-id="${p.id}" style="margin-right:auto">삭제</button>` : ""}${!isNew ? `<button type="button" class="btn" data-act="leaveProject" data-id="${p.id}">나가기</button>` : ""}<button class="btn primary">${isNew ? "만들기" : "저장"}</button></div>
  </form>`;
}
function eventForm(e) {
  const isNew = !e; e = e || { title: "", date: ui.calSel, endDate: "", time: "", scope: "team", memo: "" };
  const mine = isNew || e.owner === ME.uid || isAdmin();
  return `<form data-form="event" data-id="${isNew ? "" : e.id}">
    <div class="modal-head"><h3>${isNew ? "일정 추가" : "일정"}</h3><button type="button" class="icon-btn" aria-label="닫기" data-act="closeModal">✕</button></div>
    <div class="modal-body">
      <div class="field"><label>제목</label><input name="title" required value="${esc(e.title)}" ${mine ? "" : "disabled"}></div>
      <div class="grid2"><div class="field"><label>날짜</label><input type="date" name="date" required value="${esc(e.date)}" ${mine ? "" : "disabled"}></div><div class="field"><label>끝나는 날 (선택)</label><input type="date" name="endDate" value="${esc(e.endDate || "")}" ${mine ? "" : "disabled"}></div></div>
      <div class="grid2"><div class="field"><label>시간 (선택)</label><input type="time" name="time" value="${esc(e.time || "")}" ${mine ? "" : "disabled"}></div>
      <div class="field"><label>구분</label><select name="scope" ${mine ? "" : "disabled"}><option value="team" ${e.scope === "team" ? "selected" : ""}>단체 (모두에게 보여요)</option><option value="personal" ${e.scope === "personal" ? "selected" : ""}>개인 (나만 보여요)</option></select></div></div>
      <div class="field"><label>메모</label><textarea name="memo" style="min-height:70px" ${mine ? "" : "disabled"}>${esc(e.memo || "")}</textarea></div>
      ${isNew ? wsField() : ""}
      ${isNew ? "" : `<p class="muted" style="font-size:13px">등록: ${esc(uName(e.owner))}</p>`}
    </div>
    <div class="modal-foot">${!isNew && mine ? `<button type="button" class="btn danger" data-act="delEvent" data-id="${e.id}" style="margin-right:auto">삭제</button>` : ""}${mine ? `<button class="btn primary">저장</button>` : `<button type="button" class="btn" data-act="closeModal">닫기</button>`}</div>
  </form>`;
}
// ─────────────────────────────────────────────
// 동작
// ─────────────────────────────────────────────
const A = {
  go: (el) => { if (el.dataset.room) ui.room = el.dataset.room; go(el.dataset.h); },
  mback: () => { const r = route(); if (r.name === "chat" && ui.room) { if ((history.state || {}).gwRoom) history.back(); else { ui.room = null; schedule(); } } else if (history.length > 1) history.back(); else go("#/projects"); },
  toggleSide: () => { if (route().name === "worklog") ui.wlSide = !ui.wlSide; else ui.sideOpen = !ui.sideOpen; schedule(); }, // 업무일지는 넓게 보려고 기본으로 접혀 있어요
  relisten: () => { blocked.clear(); if (MODE === "fb") FB.listen(); toast("다시 불러오는 중…"); schedule(); },
  notiTab: (el) => { NOTI.tab = el.dataset.v; schedule(); },
  notiFilter: (el) => { NOTI.filter = NOTI.filter === el.dataset.v ? "" : el.dataset.v; schedule(); },
  readAll: () => { markAllRead(); NOTI.pill = 0; schedule(); },
  openNoti: (el, ev) => {
    ev.preventDefault(); markRead([el.dataset.key]); ui.pop = null; NOTI.pill = 0;
    if (el.dataset.room) { ui.room = el.dataset.room; go("#/chat"); schedule(); return; }
    if (D.posts[el.dataset.post]) { A.openPost({ dataset: { id: el.dataset.post } }); schedule(); return; } // 알림을 누르면 그 글이 바로 열려요
    ui.projTab = "feed"; ui.scrollPost = el.dataset.post; go("#/project/" + el.dataset.pid); schedule();
  },
  pillClick: () => { NOTI.pill = 0; ui.pop = "notif"; NOTI.tab = "unread"; schedule(); },
  osPerm: async () => {
    try {
      if (CFG.vapidKey && MODE === "fb") { const ok = await enablePush(true); toast(ok ? "이제 앱을 닫아도 새 글·댓글·채팅·결재 알림이 와요" : Notification.permission === "denied" ? "알림을 허용하지 않았어요" : /iPhone|iPad/.test(navigator.userAgent) ? "아이폰은 '홈 화면에 추가'한 앱에서 알림을 켤 수 있어요" : "이 기기는 앱을 닫았을 때 알림을 지원하지 않아요"); }
      else { const r = await Notification.requestPermission(); toast(r === "granted" ? "이제 새 글이 오면 알림창으로 알려 드려요" : "알림창을 허용하지 않았어요"); }
    } catch (e) { toast("이 기기는 알림을 지원하지 않아요"); }
    schedule();
  },
  pop: (el) => { if (el.dataset.pop === "notif") NOTI.pill = 0; ui.pop = ui.pop === el.dataset.pop ? null : el.dataset.pop; schedule(); },
  switchUser: (el) => { ui.pop = null; Demo.switchUser(el.dataset.uid); toast(`${uName(el.dataset.uid)}님으로 보는 중`); },
  resetDemo: () => { if (confirm("체험판 데이터를 처음 상태로 되돌릴까요?")) { ui.pop = null; Demo.reset(); } },
  demo: () => { MODE = "demo"; Demo.start(); schedule(); },
  logout: async (el, ev) => { ev.preventDefault(); ui.pop = null; await disablePush(); typedPw = ""; Object.assign(NOTI, { reads: null, known: null, ready: false, pill: 0 }); if (MODE === "fb") await FB.logout(); ME = null; MODE = null; go("#/"); schedule(); },
  newProject: (el, ev) => { ev.preventDefault(); openModal(projectForm()); },
  editProject: (el) => openModal(projectForm(D.projects[el.dataset.id])),
  fav: (el) => { const p = D.projects[el.dataset.id]; Store.arr("projects", p.id, "fav", !isFav(p), ME.uid); },
  joinProject: (el) => { const p = D.projects[el.dataset.id]; okToast(Store.arr("projects", p.id, "members", true, ME.uid), "프로젝트에 참여했어요"); },
  leaveProject: (el) => { const p = D.projects[el.dataset.id]; if (!confirm("이 프로젝트에서 나갈까요?")) return; Store.patch("projects", p.id, { members: (p.members || []).filter((u) => u !== ME.uid), fav: (p.fav || []).filter((u) => u !== ME.uid), ...((p.managers || []).includes(ME.uid) ? { managers: p.managers.filter((u) => u !== ME.uid) } : {}) }); closeModal(); go("#/projects"); },
  wipeProjects: async () => {
    const projs = Object.values(D.projects || {}); if (!projs.length) return toast("지울 프로젝트가 없어요");
    const posts = Object.values(D.posts || {});
    const t = prompt(`프로젝트 ${projs.length}개와 그 안의 글 ${posts.length}개(댓글·첨부 포함)를 모두 지워요. 되돌릴 수 없어요.\n계속하려면 "모두 지우기"라고 적어 주세요.`);
    if ((t || "").trim() !== "모두 지우기") return toast("취소했어요");
    let fail = 0; toast("지우는 중…");
    for (const x of posts) { if ((await Store.del("posts", x.id)) === false) fail++; }
    for (const x of projs) { if ((await Store.del("projects", x.id)) === false) fail++; }
    toast(fail ? `${fail}개는 지우지 못했어요. 다시 눌러 보세요.` : `프로젝트 ${projs.length}개를 모두 지웠어요. 새로 만들어 주세요.`); go("#/projects");
  },
  delProject: (el) => { if (!confirm("프로젝트를 삭제할까요? 글은 복구할 수 없어요.")) return; const id = el.dataset.id; projPosts(id).forEach((x) => Store.del("posts", x.id)); Store.del("projects", id); closeModal(); go("#/projects"); },
  invite: (el) => { const p = D.projects[el.dataset.id]; openModal(`<div class="modal-head"><h3>구성원 초대</h3><button type="button" class="icon-btn" aria-label="닫기" data-act="closeModal">✕</button></div>
    <form data-form="invite" data-id="${p.id}"><div class="modal-body"><div class="field"><label>직원 (눌러서 고르면 이 프로젝트를 볼 수 있어요)</label>${userChecks("members", p.members || [], isManager(p) ? [ME.uid] : p.members || [], "every")}${isManager(p) ? "" : '<p class="muted" style="font-size:12px;margin:6px 0 0">구성원을 빼는 것은 프로젝트 관리자만 할 수 있어요.</p>'}</div></div><div class="modal-foot"><button class="btn primary">구성원 저장</button></div></form>
    <form data-form="guestInvite" data-id="${p.id}" style="border-top:1px solid var(--line)"><div class="modal-body"><div class="field" style="margin-bottom:6px"><label>외부인 초대 (거래처·협력사)</label><p class="muted" style="margin:0;font-size:13px">초대 링크를 보내면 아이디·비밀번호를 정해 가입하고, <b>이 프로젝트만</b> 볼 수 있어요.</p></div>
      <div class="grid2"><div class="field"><label>이름</label><input name="displayName" required placeholder="예: 김거래"></div><div class="field"><label>회사</label><input name="title" placeholder="예: 꽃길상사"></div></div></div>
      <div class="modal-foot"><button class="btn">초대 링크 만들기</button></div></form>`); },
  projView: (el) => { ui.projView = el.dataset.v; try { localStorage.setItem("gw-projView", ui.projView); } catch (e) { /* 무시 */ } schedule(); },
  feedView: (el) => { ui.feedView = el.dataset.v; schedule(); },
  feedFilter: (el) => { ui.feedFilter = el.value; schedule(); },
  openPost: (el, ev) => { if (ev) ev.preventDefault(); const x = D.posts[el.dataset.id]; if (!x) return; ui.pop = null; ui.modalPost = x.id; ui.openComments[x.id] = true; openModal(postModal(x)); markRead(["p_" + x.id, ...(x.comments || []).map((c) => "c_" + c.id)]); },
  toggleMgr: (el) => { const p = D.projects[el.dataset.id]; const u = el.dataset.uid; const m = new Set(p.managers || []); m.has(u) ? m.delete(u) : m.add(u); Store.patch("projects", p.id, { managers: [...m] }); p.managers = [...m]; A.projMembers(el); },
  kickMember: (el) => { const p = D.projects[el.dataset.id]; const u = el.dataset.uid; if (!confirm(`${uName(u)}님을 이 프로젝트에서 내보낼까요?`)) return; const members = (p.members || []).filter((x) => x !== u); Store.patch("projects", p.id, { members, managers: (p.managers || []).filter((x) => x !== u), fav: (p.fav || []).filter((x) => x !== u) }); Object.assign(p, { members }); A.projMembers(el); },
  projMembers: (el) => { const p = D.projects[el.dataset.id]; openModal(`<div class="modal-head"><h3>구성원 ${(p.members || []).length}</h3><button class="icon-btn" aria-label="닫기" data-act="closeModal">✕</button></div><div class="modal-body">${memberList(p, true)}</div><div class="modal-foot">${isGuest() ? "" : `<button class="btn primary" data-act="invite" data-id="${p.id}">초대하기</button>`}</div>`); },
  projTab: (el) => { ui.projTab = el.dataset.v; schedule(); },
  compose: (el) => { draftOf(el.dataset.id).kind = el.dataset.v; saveDrafts(); schedule(); },
  composeOpen: (el) => { draftOf(el.dataset.id).kind = el.dataset.v; ui.composeOpen = true; schedule(); setTimeout(() => { const i = $(el.dataset.v === "post" ? "#d-body" : "#d-title"); if (i) i.focus(); }, 60); },
  composeClose: (el) => { const id = el.dataset.id; if (hasDraft(id) && !confirm("쓰던 글을 지우고 접을까요?")) return; delete ui.drafts[id]; delete ui.attachs[id]; saveDrafts(); $$("[data-bind]", app).forEach((e) => { e.value = ""; }); ui.composeOpen = false; schedule(); },
  quickNew: (el) => { ui.quick = { kind: "", pid: (el.dataset && el.dataset.id) || (route().name === "project" ? route().id : "") }; openModal(quickView()); },
  quickKind: (el) => { ui.quick = { ...(ui.quick || {}), kind: el.dataset.v }; openModal(quickView()); attDraw(); },
  quickProj: (el) => { ui.quick.pid = el.value; delete draftOf("_quick").assignee; openModal(quickView()); attDraw(); },
  feedMore: (el) => { ui.feedN[el.dataset.id] = (ui.feedN[el.dataset.id] || 30) + 30; schedule(); },
  todayAll: () => { ui.todayAll = !ui.todayAll; schedule(); },
  toastUndo: () => { const f = toast.undo; toast.undo = null; $("#toast").hidden = true; if (f) f(); },
  mustCall: (el) => { const x = D.posts[el.dataset.id]; if (!x) return; const c = $(`#post-${x.id} .comments`); if (c) c.hidden = false; ui.openComments[x.id] = true; const i = document.getElementById("cm-" + x.id); if (i) { i.value = mustLeft(x).map((u) => "@" + uName(u)).join(" ") + " 확인 부탁드려요"; i.focus(); } toast("등록을 누르면 아직인 사람에게 알림이 가요"); },
  todoSample: (el) => { const i = document.getElementById(el.dataset.k); if (!i) return; i.value = [i.value.trim(), ...TODO_SAMPLES[el.dataset.v]].filter(Boolean).join("\n"); i.rows = Math.min(10, i.value.split("\n").length + 1); i.dispatchEvent(new Event("input", { bubbles: true })); },
  todoTick: (el) => {
    const x = D.posts[el.dataset.id]; const k = el.dataset.t; const i = x && (x.todo || {})[k]; if (!i) return; const on = !i.d;
    const l = todoList(x); const n = l.filter((v) => (v.id === k ? on : v.d)).length;
    Store.patch("posts", x.id, { ["todo." + k + ".d"]: on ? Date.now() : 0, ["todo." + k + ".by"]: on ? ME.uid : "", prog: Math.round((n / l.length) * 100), ...(on && x.status === "요청" ? { status: "진행" } : {}) });
  },
  todoDel: (el) => { const x = D.posts[el.dataset.id]; if (!x || !confirm("이 할 일을 지울까요?")) return; const todo = { ...x.todo }; delete todo[el.dataset.t]; Store.patch("posts", x.id, { todo }); },
  taskView: (el) => { ui.taskView = el.dataset.v; lsSet("gw-taskView", ui.taskView); schedule(); },
  taskScope: (el) => { ui.taskScope = el.dataset.v; schedule(); },
  taskDoneAll: () => { ui.taskDoneAll = !ui.taskDoneAll; schedule(); },
  quickTask: (el) => { ui.quick = { kind: "task", pid: el.dataset.id || "" }; openModal(quickView()); attDraw(); },
  quickDone: (el, ev) => { if (ev) ev.preventDefault(); const x = D.posts[el.dataset.id]; if (x) setTask(x, x.status === "완료" ? "진행" : "완료"); },
  taskStatus: (el) => { const v = el.dataset.v || el.value; const x = D.posts[el.dataset.id]; if (x) setTask(x, v); },
  taskProg: (el) => { const n = Number(el.value); const x = D.posts[el.dataset.id]; const p = { prog: n }; if (x && n === 100 && x.status !== "완료") p.status = "완료"; else if (x && n > 0 && n < 100 && x.status === "요청") p.status = "진행"; Store.patch("posts", el.dataset.id, p); },
  filesQ: (el) => { ui.fq = el.value; schedule(); },
  noop: () => {},
  taskFilterSel: (el) => { ui.taskFilter = el.value; schedule(); },

  react: (el) => {
    const x = D.posts[el.dataset.id]; if (!x) return; const fld = RX_FIELD[el.dataset.v]; const nv = (x[fld] || {})[ME.uid] ? null : Date.now();
    x[fld] = { ...(x[fld] || {}), [ME.uid]: nv }; schedule();
    if (MODE === "fb") Store.patch("posts", x.id, { [fld + "." + ME.uid]: nv }); else Store.patch("posts", x.id, { [fld]: x[fld] });
  },
  savePost: (el) => {
    const id = el.dataset.id; const r = NOTI.reads || (NOTI.reads = { allAt: 0, r: {} }); r.bm = { ...(r.bm || {}) };
    const on = !r.bm[id]; if (on) r.bm[id] = Date.now(); else delete r.bm[id];
    Store.reads(MODE === "fb" ? { ["bm." + id]: on ? r.bm[id] : 0 } : {}); toast(on ? "보관함에 담았어요" : "보관함에서 뺐어요"); schedule();
  },
  editPost: (el) => { const x = D.posts[el.dataset.id]; if (!x) return; openModal(editPostView(x)); },
  pinPost: (el) => { const x = D.posts[el.dataset.id]; Store.patch("posts", x.id, { pinned: !x.pinned }); },
  delPost: (el) => {
    if (!confirm("글을 삭제할까요?")) return; const x = D.posts[el.dataset.id];
    if (!x) return; Store.del("posts", x.id).then((ok) => { if (ok !== false) { dropFiles(x.files); (x.comments || []).forEach((c) => dropFiles(c.files)); } }); // 글이 지워진 뒤에 첨부파일도 정리
  },
  pickFiles: (el) => {
    const fs = [...el.files]; el.value = ""; const big = fs.filter((f) => f.size > MAX_FILE);
    if (big.length) toast(`${big.map((f) => f.name).join(", ")}: 50MB가 넘어서 뺐어요`);
    const k = el.dataset.key; ui.attachs[k] = [...(ui.attachs[k] || []), ...fs.filter((f) => f.size <= MAX_FILE)].slice(0, 20); attDraw();
  },
  unattach: (el) => { const l = ui.attachs[el.dataset.key]; if (l) l.splice(Number(el.dataset.v), 1); attDraw(); },
  toggleComments: (el) => { const c = $(`#post-${el.dataset.id} .comments`); if (!c) return; c.hidden = !c.hidden; ui.openComments[el.dataset.id] = !c.hidden; const i = $("input", c); if (!c.hidden && i) i.focus(); },
  delComment: (el) => { const x = D.posts[el.dataset.id]; const c = x && (x.comments || []).find((v) => v.id === el.dataset.cid); if (!c || !confirm("댓글을 지울까요?")) return; Store.arr("posts", x.id, "comments", false, c).then((ok) => { if (ok !== false) dropFiles(c.files); }); },
  // ── 채팅 메시지 ──
  msgMenu: (el, ev) => {
    if (ev && ev.target.closest && ev.target.closest("a,.re")) return; if (window.getSelection && String(window.getSelection())) return;
    const m = D.msgs[el.dataset.id]; if (!m) return; const pid = roomPid(m.room); const b = (act, icon, t, cls = "") => `<button type="button" class="${cls}" data-act="${act}" data-id="${m.id}"><span>${icon}</span>${t}</button>`;
    openDialog(`<div class="msg-menu"><div class="mm-t">${esc(uName(m.uid))}: ${esc(m.text.slice(0, 80))}</div>${b("msgReply", "↩", "답장")}${pid ? b("msgTask", "☑", "업무로 만들기") : ""}${m.auto ? "" : b("msgCopy", "⧉", "복사")}${m.uid === ME.uid ? b("msgDel", "🗑", "지우기", "bad") : ""}${b("dlgClose", "✕", "닫기")}</div>`);
  },
  dlgClose: () => closeDialog(),
  msgReply: (el) => { const m = D.msgs[el.dataset.id]; closeDialog(); if (!m) return; ui.reply = { id: m.id, uid: m.uid, room: m.room, text: m.text.slice(0, 60) }; schedule(); setTimeout(() => { const i = $("#chatInput"); if (i) i.focus(); }, 60); },
  replyOff: () => { ui.reply = null; schedule(); },
  msgCopy: async (el) => { const m = D.msgs[el.dataset.id]; closeDialog(); try { await navigator.clipboard.writeText(m.text); toast("복사했어요"); } catch (e) { prompt("아래 내용을 복사해 주세요", m.text); } },
  msgDel: (el) => {
    const m = D.msgs[el.dataset.id]; if (!m || !confirm("이 메시지를 지울까요? 모두에게서 사라져요.")) return; closeDialog(); const r = m.room.startsWith("r:") && D.rooms[m.room.slice(2)];
    okToast(Store.del("msgs", m.id), "지웠어요").then((ok) => { if (!ok) return; dropFiles(m.files); if (r && r.lastAt === m.at) Store.patch("rooms", r.id, { lastText: "지운 메시지예요" }); });
  },
  msgTask: (el) => { const m = D.msgs[el.dataset.id]; closeDialog(); if (!m) return; const t = m.auto ? "" : m.text.split("\n")[0].slice(0, 60); Object.assign(draftOf("_quick"), { title: t, body: `${m.text}\n\n(${uName(m.uid)}님 채팅, ${fmtTime(m.at)})` }); ui.quick = { kind: "task", pid: roomPid(m.room) }; openModal(quickView()); attDraw(); },
  msgGo: (el) => { const t = document.getElementById("msg-" + el.dataset.id); if (!t) return toast("원래 메시지가 지워졌어요"); t.scrollIntoView({ block: "center", behavior: "smooth" }); t.classList.remove("flash"); setTimeout(() => t.classList.add("flash"), 10); },
  openMsg: (el, ev) => { if (ev) ev.preventDefault(); const m = D.msgs[el.dataset.id]; if (!m) return; ui.scrollMsg = m.id; ui.room = m.room; go("#/chat"); schedule(); },
  chatDown: () => { ui.chatNew = null; const c = $(".chat-msgs"); if (c) c.scrollTop = c.scrollHeight; const b = $("#chatNew"); if (b) b.hidden = true; },
  chatWith: (el, ev) => {
    if (ev) ev.preventDefault(); const u = el.dataset.id; const same = vis("rooms").find((r) => !r.name && (r.members || []).length === 2 && r.members.includes(u) && r.members.includes(ME.uid)); const id = same ? same.id : rid(); const open = () => { ui.room = "r:" + id; go("#/chat"); schedule(); };
    if (same) return open(); makeRoom(id, { members: [ME.uid, u], name: "" }).then((ok) => { if (ok !== false) open(); });
  },
  chatFiles: async (el) => {
    const room = ui.room; const pid = roomPid(room); const fs = [...el.files].slice(0, 20); el.value = ""; if (!pid || !fs.length || ui.chatUp) return;
    const good = fs.filter((f) => f.size <= MAX_FILE); if (good.length < fs.length) toast("50MB가 넘는 파일은 뺐어요"); if (!good.length) return;
    ui.chatUp = "0%"; schedule();
    try {
      const files = await uploadFiles(pid, "chat", good, (p) => { ui.chatUp = p + "%"; const s = $(".chat-att small"); if (s) s.textContent = ui.chatUp; });
      const m = { room, kind: "proj", projectId: pid, uid: ME.uid, text: good.every(isImg) ? "📷 사진" : "📎 " + good[0].name, auto: true, files, at: Date.now() }; ui.chatEnd = ui.room === room; Store.put("msgs", rid(), m);
    } catch (e) { console.error(e); toast("파일을 보내지 못했어요. 인터넷을 확인하고 다시 보내 주세요"); }
    ui.chatUp = ""; schedule();
  },
  fz: (el) => { try { localStorage.setItem("gw-fz", el.dataset.v); } catch (e) { /* 무시 */ } fzApply(); schedule(); },
  scrollTo: (el, ev) => { ev.preventDefault(); const t = document.getElementById(el.dataset.id); if (t) t.scrollIntoView({ behavior: "smooth", block: "center" }); },
  salesDay: (el) => { const v = Number(el.dataset.v); ui.salesDate = v === 0 ? TODAY() : addDays(ui.salesDate, v); if (ui.salesDate > TODAY()) ui.salesDate = TODAY(); schedule(); },
  salesPick: (el) => { ui.salesDate = el.dataset.v; schedule(); const c = $(".content"); if (c) c.scrollTo({ top: 0, behavior: "smooth" }); window.scrollTo({ top: 0, behavior: "smooth" }); },
  salesDate: (el) => { if (el.value) { ui.salesDate = el.value > TODAY() ? TODAY() : el.value; schedule(); } },
  copySales: async () => { const txt = salesText(); try { await navigator.clipboard.writeText(txt); toast("복사했어요. 카톡에 붙여 넣으세요!"); } catch (e) { prompt("아래 내용을 복사해 주세요", txt); } },
  calMove: (el) => { const v = Number(el.dataset.v); if (v === 0) { ui.calMonth = TODAY().slice(0, 7); ui.calSel = TODAY(); } else { const [y, m] = ui.calMonth.split("-").map(Number); const d = new Date(y, m - 1 + v, 1); ui.calMonth = `${d.getFullYear()}-${pad(d.getMonth() + 1)}`; } schedule(); },
  calFilter: (el) => { ui.calFilter = el.dataset.v; schedule(); },
  calSel: (el) => { ui.calSel = el.dataset.v; if (ui.calSel.slice(0, 7) !== ui.calMonth) ui.calMonth = ui.calSel.slice(0, 7); schedule(); },
  newEvent: () => openModal(eventForm()),
  openEvent: (el) => openModal(eventForm(D.events[el.dataset.id])),
  delEvent: (el) => { if (confirm("일정을 삭제할까요?")) { Store.del("events", el.dataset.id); closeModal(); } },
  apprTab: (el) => { ui.apprTab = el.dataset.v; schedule(); },
  forgotPw: () => toast("관리자에게 말씀해 주세요. 새 임시 비밀번호를 만들어 드려요."),
  changePw: () => { if (MODE !== "fb") return toast("체험판에서는 비밀번호를 바꿀 수 없어요"); ui.pop = null; openModal(`<form data-form="changePw"><div class="modal-head"><h3>비밀번호 변경</h3><button type="button" class="icon-btn" aria-label="닫기" data-act="closeModal">✕</button></div><div class="modal-body">${pwFields(true)}<p class="muted" style="font-size:12.5px;margin:0">업무일지 비밀번호도 함께 바뀌어요.</p></div><div class="modal-foot"><button type="button" class="btn" data-act="closeModal">취소</button><button class="btn primary">바꾸기</button></div></form>`); },
  pwPick: (el) => { const p = ui.pwPick || (ui.pwPick = new Set()); if (el.checked) p.add(el.value); else p.delete(el.value); },
  pwPickAll: (el) => { ui.pwPick = new Set(); $$('input[name="pwPick"]').forEach((c) => { c.checked = el.checked; if (el.checked) ui.pwPick.add(c.value); }); },
  pwMakePicked: (el) => makePw($$('input[name="pwPick"]:checked').map((c) => c.value), el),
  pwMake: (el) => makePw([el.dataset.id], el),
  copyPw: async (el) => { const x = (ui.pwDone || [])[Number(el.dataset.v)]; if (!x) return; const txt = pwText(x); try { await navigator.clipboard.writeText(txt); toast(`${x.name}님 안내를 복사했어요`); } catch (e) { prompt("아래 내용을 복사해 주세요", txt); } },
  pwClose: () => { if (!confirm("이 창을 닫으면 임시 비밀번호를 다시 볼 수 없어요. 닫을까요?")) return; ui.pwDone = null; closeModal(); },
  newAppr: () => { awNew(); openModal(awView(), "big"); },
  apprF: (el) => { ui.apprFilter[el.dataset.k] = el.value; schedule(); },
  addOpinion: (el) => openDialog(`<div class="modal-head"><h3>💬 의견 남기기</h3><button class="icon-btn" data-act="closeDialog">✕</button></div>
    <div class="modal-body"><textarea id="dlgText" class="input" rows="5" placeholder="의견을 적어 주세요"></textarea></div>
    <div class="modal-foot"><button class="btn" data-act="closeDialog">닫기</button><button class="btn primary" data-act="dlgGo" data-do="opinion" data-id="${el.dataset.id}">의견 남기기</button></div>`),
  overReject: (el) => { const a = D.approvals[el.dataset.id]; openDialog(`<div class="modal-head"><h3>반려</h3><button class="icon-btn" data-act="closeDialog">✕</button></div>
    <div class="modal-body">${a.status === "approved" ? '<p class="login-err">이미 승인된 문서예요. 반려하면 결재가 취소돼요.</p>' : ""}<label class="muted" style="font-size:13px;font-weight:700">반려 사유</label><textarea id="dlgText" class="input" rows="5" placeholder="반려 사유를 적어 주세요"></textarea></div>
    <div class="modal-foot"><button class="btn" data-act="closeDialog">닫기</button><button class="btn danger" data-act="dlgGo" data-do="overReject" data-id="${a.id}">반려하기</button></div>`); },
  dlgGo: (el) => {
    const a = D.approvals[el.dataset.id]; const text = (($("#dlgText") || {}).value || "").trim(); const what = el.dataset.do;
    if (!a) return closeDialog();
    if ((what === "opinion" || what === "reject" || what === "overReject") && !text) return toast(what === "opinion" ? "의견을 적어 주세요" : "반려 사유를 적어 주세요");
    if (what === "opinion") {
      const op = { uid: ME.uid, text, at: Date.now() }; const opinions = [...(a.opinions || []), op]; el.disabled = true;
      return okToast(Store.arr("approvals", a.id, "opinions", true, op), "의견을 남겼어요").then((ok) => { el.disabled = false; if (!ok) return; closeDialog(); openModal(apprModal({ ...a, opinions }), "big"); });
    }
    if (what === "overReject") {
      el.disabled = true; const p = Store.apprTx(a.id, (c) => (["pending", "approved"].includes(c.status) ? { status: "rejected", rejectedBy: ME.uid, rejectedAt: Date.now(), opinions: [...(c.opinions || []), { uid: ME.uid, text: "반려: " + text, at: Date.now() }] } : "이미 처리된 문서예요. 다시 열어 확인해 주세요"));
      return okToast(p, "반려했어요").then((ok) => { el.disabled = false; if (ok) { closeDialog(); closeModal(); } });
    }
    if (!myTurn(a)) return closeDialog(); const ok = what === "approve";
    el.disabled = true; okToast(Store.apprTx(a.id, (c) => {
      const i = curStep(c); if (i < 0 || c.line[i].uid !== ME.uid) return "그사이 문서가 바뀌었어요. 다시 열어 확인해 주세요";
      const line = c.line.map((x, j) => (j === i ? { ...x, status: ok ? "ok" : "no", at: Date.now(), comment: text } : x));
      return { line, status: !ok ? "rejected" : line.every((x) => x.status === "ok") ? "approved" : "pending" };
    }), ok ? "승인했어요" : "반려했어요").then((done) => { el.disabled = false; if (done) { closeDialog(); closeModal(); } });
  },
  handleAppr: (el) => { okToast(Store.apprTx(el.dataset.id, (c) => (myHandle(c) ? { handledAt: Date.now(), handledBy: ME.uid } : "이미 처리된 문서예요")), "결재 확인을 마쳤어요").then((ok) => { if (ok) closeModal(); }); },
  formAdmin: () => openModal(formAdminView()),
  lineAdmin: () => {
    const b = baseLine();
    if (b) ui.lineEdit = { line: (b.line || []).map((x) => ({ ...x })), handlers: [...(b.handlers || [])], refs: [...(b.refs || [])], overseers: [...(b.overseers || [])], lock: !!b.lock };
    else { const ex = Object.values(D.users).find((u) => u.role === "exec" && /상무/.test(u.title || "")) || Object.values(D.users).find((u) => u.role === "exec"); const ceo = Object.values(D.users).find((u) => /대표/.test(u.title || "")); ui.lineEdit = { line: ex ? [{ uid: ex.uid, kind: "approve" }] : [], handlers: [ME.uid], refs: [], overseers: ceo ? [ceo.uid] : [], lock: true }; }
    openModal(lineAdminView());
  },
  leLine: (el) => { ui.lineEdit.line[Number(el.dataset.i)][el.dataset.k] = el.value; },
  leAddLine: () => { ui.lineEdit.line.push({ uid: "", kind: "approve" }); openModal(lineAdminView()); },
  leDel: (el) => { ui.lineEdit[el.dataset.k].splice(Number(el.dataset.v), 1); openModal(lineAdminView()); },
  leAdd: (el) => { const k = el.dataset.k; const v = ($("#le-" + k) || {}).value; if (!v) return toast("사람을 골라 주세요"); if (!ui.lineEdit[k].includes(v)) ui.lineEdit[k].push(v); openModal(lineAdminView()); },
  leSave: () => {
    const b = ui.lineEdit; b.lock = !!($("#leLock") || {}).checked; const line = b.line.filter((x) => x.uid);
    if (!line.length) return toast("결재자를 한 명 이상 정해 주세요");
    okToast(Store.put("forms", "_line", { line, handlers: b.handlers, refs: b.refs, overseers: b.overseers || [], lock: b.lock, by: ME.uid, at: Date.now() }), "기본 결재선을 저장했어요").then((ok) => { if (ok) closeModal(); });
  },
  leClear: () => { if (!confirm("기본 결재선을 없앨까요? 직원이 결재선을 직접 고르게 돼요.")) return; okToast(Store.put("forms", "_line", { line: [], handlers: [], refs: [], lock: false, by: ME.uid, at: Date.now() }), "기본 결재선을 없앴어요"); closeModal(); },
  formToggle: (el) => { const x = D.forms[el.dataset.id]; Store.patch("forms", x.id, { off: !x.off }); x.off = !x.off; openModal(formAdminView()); },
  awGo: (el) => { let st = Number(el.dataset.v); if (st === 1) st = ui.aw.step > 1 ? 0 : 2; if (st > ui.aw.step) { const e = awCheck(st); if (e) return toast(e); } if (st > 0 && !ui.aw.formId) return; ui.aw.step = st; awRedraw(); awSaveSoon(); },
  awOpenDraft: (el) => { const w = awDrafts().find((x) => x.id === el.dataset.id); if (!w) return; awNew(); const { id, at, ...v } = w; Object.assign(ui.aw, clean(v), { draftId: id, files: [] }, fixedLine(), { locked: true }); if (ui.aw.step === 1) ui.aw.step = 2; if (!FORMS.some((f) => f.id === ui.aw.formId)) { const f0 = FORMS.find((f) => f.kind === ui.aw.kind) || (isMoneyKind(ui.aw.kind) && ui.aw.kind !== "pumui" ? formOf("expense") : FORMS[0]); ui.aw.formId = f0.id; ui.aw.kind = f0.kind; delete ui.aw.data.vatFixed; } openModal(awView(), "big"); },
  awDelDraft: (el) => { if (confirm("임시저장한 결재를 지울까요?")) { awDrop(el.dataset.id); schedule(); } },
  apprAgain: (el) => { const a = D.approvals[el.dataset.id]; if (!a) return; awFrom(a); openModal(awView(), "big"); },
  printAppr: (el) => {
    const a = D.approvals[el.dataset.id]; if (!a) return; let r = $("#print-root"); if (!r) { r = document.createElement("div"); r.id = "print-root"; document.body.appendChild(r); }
    const cm = [...(a.line || []).filter((s) => s.comment).map((s) => [uName(s.uid), s.comment]), ...(a.opinions || []).map((o) => [uName(o.uid), o.text])];
    r.innerHTML = apprPaper(a.kind || (a.amount ? "expenseManual" : "memo"), a.data || { title: a.title, body: a.body, reason: a.body }, a.rows || [], false, { author: a.author, formName: a.type, at: a.at, a }) + (cm.length ? `<div class="paper pr-c"><b>의견</b>${cm.map(([n, t]) => `<div>${esc(n)}: ${esc(t)}</div>`).join("")}</div>` : "");
    setTimeout(() => { try { window.print(); } catch (e) { toast("이 기기는 인쇄를 지원하지 않아요. PC에서 열어 주세요"); } }, 50);
  },
  leaveCal: (el) => {
    const a = D.approvals[el.dataset.id]; if (!a || !canLeaveCal(a)) return; const d = a.data; const u = user(a.author);
    const ev = { title: `${uName(a.author)} ${d.leaveType === "반차" ? "반차" : "휴가"}`, date: d.from, endDate: d.to > d.from ? d.to : "", time: "", scope: "team", sid: u.storeId || "hq", owner: ME.uid, memo: "", at: Date.now() };
    okToast(Store.put("events", "leave_" + a.id, ev), "캘린더에 넣었어요").then((ok) => { if (!ok) return; D.events["leave_" + a.id] = D.events["leave_" + a.id] || { ...ev, id: "leave_" + a.id }; if ($(".wiz")) openModal(apprModal(a), "big"); });
  },
  apprCsv: () => {
    const f = ui.apprFilter || {}; const list = vis("approvals").filter((a) => apprMatch(a, f)).sort((a, b) => a.at - b.at); if (!list.length) return toast("받을 문서가 없어요");
    const q = (v) => { let s = String(v ?? ""); if (/^[=+\-@\t]/.test(s) && !/^-?[\d.]+$/.test(s)) s = "'" + s; return `"${s.replace(/"/g, '""')}"`; };
    const rows = [["기안일", "상태", "양식", "제목", "기안자", "사업장", "공급가액", "부가세", "합계", "내역", "입금계좌", "구매처", "결재 확인일"], ...list.map((a) => { const d = a.data || {}; const s = (a.rows || []).reduce((x, r) => ({ s: x.s + (r.supply || 0), v: x.v + (n0(r.vat) || 0) }), { s: 0, v: 0 }); return [ymd(new Date(a.at)), apprState(a)[0], a.type, a.title, d.name || uName(a.author), d.place || apprDept(a.author), s.s || a.amount || "", d.vatMode ? s.v : "", a.amount || "", apprRowsText(a), d.account || "", d.vendor || "", a.handledAt ? ymd(new Date(a.handledAt)) : ""]; })];
    const url = URL.createObjectURL(new Blob(["\ufeff" + rows.map((r) => r.map(q).join(",")).join("\r\n")], { type: "text/csv;charset=utf-8" })); const l = document.createElement("a"); l.href = url; l.download = `전자결재_${f.from || ""}_${f.to || ""}.csv`; document.body.appendChild(l); l.click(); l.remove(); setTimeout(() => URL.revokeObjectURL && URL.revokeObjectURL(url), 5000); toast(`${list.length}건을 받았어요`);
  },
  awTab: (el) => { ui.aw.tab = el.dataset.v; awRedraw(); },
  awCat: (el) => { ui.aw.cat = el.value; awRedraw(); },
  awQ: (el) => { ui.aw.q = el.value.trim(); awRedraw(); },
  awPick: (el) => { awPick(el.dataset.v); awRedraw(); },
  awFav: (el) => { const r = NOTI.reads || (NOTI.reads = { allAt: 0, r: {} }); const s = new Set(r.favForms || []); s.has(el.dataset.v) ? s.delete(el.dataset.v) : s.add(el.dataset.v); r.favForms = [...s]; Store.reads({ favForms: r.favForms }); awRedraw(); },
  awAddLine: () => { ui.aw.line.push({ uid: "", kind: "approve" }); awRedraw(); },
  awLine: (el) => { ui.aw.line[Number(el.dataset.i)][el.dataset.k] = el.value; },
  awMove: (el) => { const l = ui.aw.line; const i = Number(el.dataset.v), j = i + Number(el.dataset.d); [l[i], l[j]] = [l[j], l[i]]; awRedraw(); },
  awDel: (el) => { ui.aw[el.dataset.k].splice(Number(el.dataset.v), 1); awRedraw(); },
  awAddP: (el) => { const k = el.dataset.k; const v = ($("#aw-" + k) || {}).value; if (!v) return toast("사람을 골라 주세요"); if (!ui.aw[k].includes(v)) ui.aw[k].push(v); awRedraw(); },
  awMyLine: () => { const l = ((NOTI.reads || {}).myLine || []).filter((s) => D.users[s.uid]); if (!l.length) return toast("저장한 결재선이 없어요. 결재선을 정하고 '이 결재선 저장'을 눌러 주세요."); ui.aw.line = l.map((s) => ({ ...s })); awRedraw(); },
  awSaveLine: () => { const l = ui.aw.line.filter((s) => s.uid).map((s) => ({ uid: s.uid, kind: s.kind || "approve" })); if (!l.length) return toast("결재자를 먼저 정해 주세요"); (NOTI.reads || (NOTI.reads = { allAt: 0, r: {} })).myLine = l; Store.reads({ myLine: l }); toast("내 결재선으로 저장했어요"); },
  awResetLine: () => { ui.aw.line = []; ui.aw.refs = []; ui.aw.handlers = []; awRedraw(); },
  awFiles: (el) => { const fs = [...el.files]; el.value = ""; const big = fs.filter((f) => f.size > MAX_FILE); if (big.length) toast("50MB가 넘는 파일은 뺐어요"); ui.aw.files.push(...fs.filter((f) => f.size <= MAX_FILE)); awRedraw(); },
  awUnfile: (el) => { ui.aw.files.splice(Number(el.dataset.v), 1); awRedraw(); },
  awAddRow: (el) => { const n = Number((el && el.dataset.v) || 1); const at = ui.aw.rows.length; for (let k = 0; k < n; k++) ui.aw.rows.push({}); awRedraw(); setTimeout(() => { const i = $$(`[data-aw^="rows.${at}."]`)[0]; if (i) i.focus(); }, 30); },
  awTrimRows: () => { const rs = ui.aw.rows.filter((r) => Object.values(r).some((v) => v !== "" && v != null)); ui.aw.rows = rs.length ? rs : [{}]; awRedraw(); },
  awDelRow: (el) => { ui.aw.rows.splice(Number(el.dataset.v), 1); if (!ui.aw.rows.length) ui.aw.rows.push({}); awRedraw(); },
  awVat: (el) => { ui.aw.data.vatMode = el.value === "1"; awRedraw(); },
  awExpire: (el) => { ui.aw.expire = Number(el.dataset.v); awRedraw(); },
  awSubmit: () => awSubmit(),
  awExit: () => { closeModal(); schedule(); }, // 쓰던 내용은 임시저장돼요
  openAppr: (el, ev) => { ev.preventDefault(); ui.pop = null; const a = D.approvals[el.dataset.id]; if (a) { if (route().name !== "approval") go("#/approval"); openModal(apprModal(a), "big"); } },
  decide: (el) => {
    const a = D.approvals[el.dataset.id]; const ok = el.dataset.v === "ok"; const agree = ((a.line || [])[curStep(a)] || {}).kind === "agree";
    const label = ok ? (agree ? "합의" : "승인") : "반려";
    openDialog(`<div class="modal-head"><h3>${label}</h3><button class="icon-btn" data-act="closeDialog">✕</button></div>
      <div class="modal-body"><label class="muted" style="font-size:13px;font-weight:700">${ok ? "결재 의견" : "반려 사유"}</label><textarea id="dlgText" class="input" rows="5" placeholder="${ok ? "" : "반려 사유를 적어 주세요"}">${ok ? (agree ? "합의합니다" : "승인합니다") : ""}</textarea></div>
      <div class="modal-foot"><button class="btn" data-act="closeDialog">닫기</button><button class="btn ${ok ? "primary" : "danger"}" data-act="dlgGo" data-do="${ok ? "approve" : "reject"}" data-id="${a.id}">${label}하기</button></div>`);
  },
  withdrawAppr: (el) => { if (confirm("결재를 회수할까요?")) okToast(Store.apprTx(el.dataset.id, (c) => (c.status === "pending" && !apprDone(c) ? { status: "withdrawn" } : "이미 결재가 시작돼서 회수할 수 없어요")), "회수했어요. 고쳐서 다시 올릴 수 있어요").then((ok) => { if (ok) closeModal(); }); },
  room: (el) => { ui.room = el.dataset.v; if (isMobile()) try { if (!(history.state || {}).gwRoom) history.pushState({ gwRoom: 1 }, "", location.href); } catch (e) { /* 무시 */ } schedule(); setTimeout(() => { const i = $("#chatInput"); if (i && !isMobile()) i.focus(); }, 50); },
  roomBack: () => { ui.room = null; schedule(); },
  chatFilter: (el) => { ui.chatFilter = el.dataset.v; schedule(); },
  newRoom: () => openModal(newRoomForm()),
  roomMembers: () => { const r = roomObj(ui.room || ""); if (r) openModal(newRoomForm(r)); },
  leaveRoom: (el) => { const r = D.rooms[el.dataset.id]; if (!r || !confirm("이 대화방에서 나갈까요?")) return; Store.patch("rooms", r.id, { members: (r.members || []).filter((u) => u !== ME.uid) }); closeModal(); ui.room = null; schedule(); },
  setWs: (el) => { ui.ws = el.value; ui.room = null; schedule(); },
  adminTab: (el) => { ui.adminTab = el.dataset.v; schedule(); },
  editUser: (el) => openModal(userForm((D.allUsers || D.users)[el.dataset.id])),
  userActive: (el) => { const u = D.allUsers[el.dataset.id]; const on = el.dataset.v === "1"; if (on && u.mustChangePw) return makePw([u.uid], el); /* 초기 비밀번호가 남아 있을 수 있어서 새로 만들며 열어요 */ if (!confirm(on ? `${dn(u)}님 계정을 다시 사용할까요?` : `${dn(u)}님 계정을 사용 중지할까요?\n꽃밥워크와 업무일지 모두 로그인할 수 없게 돼요. (기록은 그대로 남아요)`)) return; okToast(Store.user(u.uid, { active: on }), on ? "다시 사용하도록 바꿨어요" : "사용 중지했어요"); closeModal(); },
  newInvite: () => openModal(inviteForm()),
  copyInvite: async (el) => { const v = D.invites[el.dataset.id]; const txt = inviteText(v); try { await navigator.clipboard.writeText(txt); toast("복사했어요. 카톡에 붙여 넣으세요!"); } catch (e) { prompt("아래 내용을 복사해 주세요", txt); } },
  delInvite: (el) => { if (confirm("이 직원 등록(초대)을 취소할까요? 링크를 더 이상 쓸 수 없게 돼요.")) { Store.invite(el.dataset.id, null); closeModal(); } },
  openInvite: (el) => openModal(inviteModal(D.invites[el.dataset.id])),
  // 새 링크: 예전 링크는 지우고 같은 정보로 새로 만들어요 (예전 링크가 돌아다녀도 쓸 수 없게)
  renewInvite: async (el) => {
    const old = D.invites[el.dataset.id]; if (!old || !confirm("새 링크를 만들까요? 예전 링크는 더 이상 쓸 수 없게 돼요.")) return;
    const { id: _, ...v } = old; const id = newToken(); const nv = { ...v, createdAt: Date.now(), expiresAt: Date.now() + 7 * 864e5, used: false };
    if ((await Store.invite(id, nv)) === false) return; await Store.invite(old.id, null); D.invites[id] = { ...nv, id }; openModal(inviteDone(D.invites[id]));
  },
  closeModal: () => closeModal(),
  modalBg: () => {}, // 바깥을 눌러도 닫히지 않아요 (닫기 버튼으로만)
  closeDialog: () => closeDialog(),
  // 홈 화면 앱에는 새로고침 버튼이 없어서: 저장해 둔 파일을 비우고 다시 불러와요
  hardReload: async () => { try { if (window.caches) for (const k of await caches.keys()) await caches.delete(k); const rs = navigator.serviceWorker ? await navigator.serviceWorker.getRegistrations() : []; for (const r of rs) await r.update(); } catch (e) { /* 무시 */ } location.reload(); },
  installHelp: () => openModal(`<div class="modal-head"><h3>홈 화면에 추가하기</h3><button class="icon-btn" aria-label="닫기" data-act="closeModal">✕</button></div><div class="modal-body"><p><b>아이폰 (사파리)</b><br>아래 공유 버튼 <b>⬆︎</b> → <b>홈 화면에 추가</b></p><p><b>안드로이드 (크롬)</b><br>오른쪽 위 <b>⋮</b> → <b>홈 화면에 추가</b> 또는 <b>앱 설치</b></p><p class="muted">추가하면 카톡처럼 아이콘을 눌러 바로 열 수 있어요.</p></div><div class="modal-foot"><button class="btn primary" data-act="closeModal">확인</button></div>`),
};

// 업무 상태 바꾸기 (완료하면 되돌리기 단추가 잠깐 떠요)
function setTask(x, v) {
  const before = { status: x.status || "요청", prog: x.prog || 0 };
  if (v === "완료" && x.repeat) { // 반복 업무: 끝낸 기록을 남기고 다음 날짜로 다시 열려요
    const due = nextDue(x.repeat, x.due, x.repDay); const back = { ...before, due: x.due || "", doneLog: x.doneLog || [], ...(x.todo ? { todo: x.todo } : {}) };
    const p = { status: "요청", prog: 0, due, doneLog: [...(x.doneLog || []).slice(-59), { at: Date.now(), uid: ME.uid, due: x.due || "" }] };
    if (x.todo) p.todo = Object.fromEntries(Object.entries(x.todo).map(([k, i]) => [k, { ...i, d: 0, by: "" }]));
    return Store.patch("posts", x.id, p).then((ok) => { if (ok !== false) toast(`완료했어요. 다음은 ${fmtDate(due)}이에요`, () => Store.patch("posts", x.id, back)); });
  }
  Store.patch("posts", x.id, v === "완료" ? { status: v, prog: 100 } : before.status === "완료" ? { status: v, prog: 0 } : { status: v }).then((ok) => { if (ok !== false && v === "완료" && before.status !== "완료") toast("완료했어요", () => Store.patch("posts", x.id, before)); });
}
// 글, 업무, 일정 올리기 (프로젝트 글쓰기와 '만들기' 창이 같이 써요). 올렸으면 true
async function createPost(f, pid, k, key, btnSel) {
  if (ui.posting) return false;
  const fd = new FormData(f); const title = (fd.get("title") || "").trim(); const body = (fd.get("body") || "").trim(); const att = ui.attachs[key] || [];
  if (k === "post" && !title && !body && !att.length) { toast("내용을 적어 주세요"); return false; }
  if (k !== "post" && !title) { toast("제목을 적어 주세요"); return false; }
  const x = { projectId: pid, kind: k, title, body, author: ME.uid, at: Date.now(), pinned: !!fd.get("pinned"), comments: [] };
  if (fd.get("must")) x.must = true;
  if (k === "task") Object.assign(x, { status: "요청", ...taskData(fd) });
  if (k === "event") Object.assign(x, { date: fd.get("date") || TODAY(), time: fd.get("time") || "" });
  const postId = rid(); const label = (t) => { const b = $(btnSel); if (b) b.textContent = t; };
  ui.posting = true;
  try {
    if (att.length) x.files = await uploadFiles(pid, postId, att, (pct) => label(`올리는 중 ${pct}%`));
    const ok = await Store.put("posts", postId, x); if (ok === false) return false; // 실패하면 쓴 글을 그대로 남겨요
    Store.patch("projects", pid, { lastAt: Date.now() }); if (ok === true) toast("올렸어요"); return true;
  } catch (e) { console.error(e); toast(e && e.code === "storage/unauthorized" ? "파일을 올릴 권한이 없어요. 관리자에게 파일 기능 설정을 확인해 달라고 해 주세요." : "파일을 올리지 못했어요. 다시 해 주세요."); return false; }
  finally { ui.posting = false; label("올리기"); }
}

const F = {
  login: async (f) => {
    const err = $("#loginErr"); const btn = $("#loginBtn", f) || $("button", f); if (btn.disabled) return;
    btn.disabled = true; btn.textContent = "확인 중…"; err.textContent = "";
    const back = (msg) => { err.textContent = msg; btn.disabled = false; btn.textContent = "로그인"; };
    const t = setTimeout(() => { if (btn.disabled && !ME) back("연결이 늦어지고 있어요. 인터넷 연결을 확인하고 다시 눌러 주세요."); }, 20000);
    try { await FB.init(); btn.textContent = "로그인 중…"; typedPw = f.pw.value; setTimeout(() => { if (!mustPw()) typedPw = ""; }, 30000); await FB.login(f.id.value, f.pw.value); } catch (e) { back(e.message || "로그인하지 못했어요."); } finally { clearTimeout(t); }
  },
  changePw: async (f) => {
    const force = mustPw(); const err = $("[data-pwerr]", f), btn = $(".btn.primary", f); err.textContent = "";
    const old = f.old ? f.old.value : typedPw, pw = f.pw.value;
    if (pw !== f.pw2.value) { err.textContent = "새 비밀번호가 서로 달라요."; return; }
    if (pw === old) { err.textContent = "지금 비밀번호와 다른 것으로 정해 주세요."; return; }
    btn.disabled = true;
    try { await FB.changePw(old, pw); typedPw = ""; closeModal(); toast("비밀번호를 바꿨어요"); if (force) app.innerHTML = ""; schedule(); }
    catch (e) { console.error(e); btn.disabled = false; err.textContent = e.message || "바꾸지 못했어요. 다시 해 주세요."; }
  },
  search: (f) => { ui.q = f.q.value; if (route().name !== "search") go("#/search"); else schedule(); },
  project: (f) => {
    const id = f.dataset.id; const fd = new FormData(f);
    const data = { name: fd.get("name").trim(), desc: fd.get("desc").trim(), color: fd.get("color") || COLORS[6], open: !!fd.get("open") };
    if (!data.name) return;
    if (id) return okToast(Store.patch("projects", id, data), "저장했어요").then((ok) => { if (ok) closeModal(); });
    const nid = f.dataset.nid || (f.dataset.nid = rid()); return Store.put("projects", nid, { ...data, members: [...new Set([ME.uid, ...fd.getAll("members")])], fav: [], owner: ME.uid, createdAt: Date.now(), lastAt: Date.now() }).then((ok) => { if (ok === false) return; closeModal(); go("#/project/" + nid); ui.projTab = "feed"; });
  },
  invite: (f) => {
    const fd = new FormData(f); const p = D.projects[f.dataset.id]; const picked = fd.getAll("members");
    // 관리자: 고른 대로 (외부인·명단에 없는 계정은 유지) / 일반 구성원: 추가만
    const keep = isManager(p) ? (p.members || []).filter((u) => !D.users[u] || D.users[u].role === "guest") : p.members || [];
    const members = [...new Set([...keep, ME.uid, ...picked])];
    const patch = { members }; if (isManager(p)) patch.managers = (p.managers || []).filter((u) => members.includes(u));
    return okToast(Store.patch("projects", p.id, patch), "구성원을 저장했어요").then((ok) => { if (ok) closeModal(); });
  },
  post: async (f) => {
    const pid = f.dataset.id; if (!(await createPost(f, pid, draftOf(pid).kind || "post", pid, "#postBtn"))) return;
    delete ui.drafts[pid]; delete ui.attachs[pid]; saveDrafts(); ui.composeOpen = false; $$(".composer [data-bind]", app).forEach((el) => { el.value = ""; }); schedule();
  },
  quick: async (f) => {
    const q = ui.quick; if (!(await createPost(f, q.pid, q.kind, "_quick", "#quickBtn"))) return;
    delete ui.drafts._quick; delete ui.attachs._quick; closeModal(); if (route().name === "home" || route().name === "projects") { ui.projTab = "feed"; go("#/project/" + q.pid); } schedule();
  },
  editPost: (f) => {
    const x = D.posts[f.dataset.id]; if (!x) return closeModal(); const fd = new FormData(f);
    const title = (fd.get("title") || "").trim(), body = (fd.get("body") || "").trim();
    if (x.kind !== "post" && !title) return toast("제목을 적어 주세요");
    const p = { title, body, editedAt: Date.now() }; if (!!x.must !== !!fd.get("must")) p.must = !!fd.get("must");
    if (x.kind === "task") Object.assign(p, taskData(fd, x));
    if (x.kind === "event") Object.assign(p, { date: fd.get("date") || x.date, time: fd.get("time") || "" });
    okToast(Store.patch("posts", x.id, p), "수정했어요").then((ok) => { if (ok) { closeModal(); schedule(); } });
  },
  todoAdd: (f) => {
    const t = f.t.value.trim(); const x = D.posts[f.dataset.id]; if (!t || !x) return; f.t.value = "";
    const o = todoList(x).reduce((a, i) => Math.max(a, i.o || 0), 0) + 1; Store.patch("posts", x.id, x.todo ? { ["todo.t" + rid()]: { o, t, d: 0, by: "" } } : { todo: { ["t" + rid()]: { o, t, d: 0, by: "" } } });
  },
  comment: async (f) => {
    const x = D.posts[f.dataset.id]; const key = "c_" + x.id; const att = ui.attachs[key] || []; const text = f.text.value.trim(); if ((!text && !att.length) || ui.cmBusy) return;
    ui.openComments[x.id] = true; const c = { id: rid(), uid: ME.uid, text: text || (att.every(isImg) ? "📷 사진" : "📎 파일"), at: Date.now() };
    if (att.length) {
      ui.cmBusy = true; const b = $("button.btn", f); if (b) { b.disabled = true; b.textContent = "올리는 중"; }
      try { c.files = await uploadFiles(x.projectId, x.id, att); if (!text) c.auto = true; } catch (e) { console.error(e); toast("파일을 올리지 못했어요. 인터넷을 확인하고 다시 눌러 주세요"); ui.cmBusy = false; if (b) { b.disabled = false; b.textContent = "등록"; } return; }
      ui.cmBusy = false; delete ui.attachs[key];
    }
    const i0 = document.getElementById("cm-" + x.id); if (i0) i0.value = ""; f.text.value = "";
    Store.arr("posts", x.id, "comments", true, c) // 두 사람이 동시에 써도 서로 지워지지 않게
      .then((ok) => { if (ok === false) { const i = document.getElementById("cm-" + x.id); if (i && !i.value) i.value = text; } });
  },
  event: (f) => {
    const fd = new FormData(f); const id = f.dataset.id;
    const data = { title: fd.get("title").trim(), date: fd.get("date"), endDate: fd.get("endDate") > fd.get("date") ? fd.get("endDate") : "", time: fd.get("time") || "", scope: fd.get("scope"), memo: fd.get("memo") || "" };
    return okToast(id ? Store.patch("events", id, data) : Store.put("events", f.dataset.nid || (f.dataset.nid = rid()), { ...data, sid: newSid(fd.get("sid")), owner: ME.uid, at: Date.now() }), "일정을 저장했어요").then((ok) => { if (!ok) return; ui.calSel = data.date; ui.calMonth = data.date.slice(0, 7); closeModal(); schedule(); });
  },
  apprQ: (f) => { ui.apprFilter.q = f.q.value.trim(); schedule(); },
  newForm: (f) => {
    const fd = new FormData(f); const name = fd.get("name").trim(); if (!name) return;
    const made = Store.put("forms", rid(), { name, cat: fd.get("cat").trim() || "기타", kind: fd.get("kind"), desc: fd.get("desc").trim(), by: ME.uid, at: Date.now(), off: false });
    okToast(made, "양식을 만들었어요"); setTimeout(() => openModal(formAdminView()), 100);
  },
  user: (f) => {
    const fd = new FormData(f); const u = D.allUsers[f.dataset.id]; const role = fd.get("role") || u.role; const staff = role === "staff";
    const done = Store.user(u.uid, { displayName: fd.get("displayName").trim(), title: fd.get("title").trim(), role, storeId: staff ? fd.get("storeId") : null, empType: staff ? fd.get("empType") : null });
    return okToast(done, "저장했어요").then((ok) => { if (ok) closeModal(); });
  },
  guestInvite: async (f) => {
    const fd = new FormData(f); const p = D.projects[f.dataset.id]; const id = newToken();
    const v = { displayName: fd.get("displayName").trim(), title: fd.get("title").trim(), role: "guest", storeId: null, empType: null, projectId: p.id, projectName: p.name, createdBy: ME.uid, createdAt: Date.now(), expiresAt: Date.now() + 7 * 864e5, used: false };
    if ((await Store.invite(id, v)) === false) return; D.invites[id] = { ...v, id }; openModal(inviteDone(D.invites[id]));
  },
  newInvite: async (f) => {
    const fd = new FormData(f); const role = fd.get("role"); const staff = role === "staff";
    const id = newToken();
    const v = { displayName: fd.get("displayName").trim(), title: fd.get("title").trim(), role, storeId: staff ? fd.get("storeId") : null, empType: staff ? fd.get("empType") : null, createdBy: ME.uid, createdAt: Date.now(), expiresAt: Date.now() + 7 * 864e5, used: false };
    if ((await Store.invite(id, v)) === false) return; D.invites[id] = { ...v, id }; ui.adminTab = "users"; openModal(inviteDone(D.invites[id]));
  },

  join: async (f) => {
    const err = $("#joinErr"); const btn = $("button", f); err.textContent = "";
    if (f.pw.value !== f.pw2.value) { err.textContent = "비밀번호가 서로 달라요."; return; }
    btn.disabled = true;
    try { await FB.join(joinState.token, f.id.value, f.pw.value); go("#/"); } catch (e) { err.textContent = e.message; btn.disabled = false; }
  },
  newRoom: (f) => {
    const fd = new FormData(f); const members = [...new Set([ME.uid, ...fd.getAll("members")])]; const name = (fd.get("name") || "").trim();
    if (members.length < 2) return toast("대화할 사람을 골라 주세요");
    // 같은 사람들끼리의 방이 이미 있으면 그 방으로
    const same = vis("rooms").find((r) => !r.name && !name && (r.members || []).length === members.length && members.every((u) => r.members.includes(u)));
    const id = same ? same.id : rid();
    if (!same) makeRoom(id, { members, name });
    closeModal(); ui.room = "r:" + id; go("#/chat"); schedule();
  },
  roomMembers: (f) => {
    const fd = new FormData(f); const r = D.rooms[f.dataset.id]; const members = [...new Set([...(r.members || []), ...fd.getAll("members")])];
    Store.patch("rooms", r.id, { members, name: (fd.get("name") || "").trim() }).then((ok) => { if (ok === false) return; toast("저장했어요"); closeModal(); });
  },
  msg: (f) => { const text = f.text.value.trim(); if (!text || !ui.room) return; f.text.value = ""; const room = ui.room; sendMsg({ text }).then((ok) => { if (ok === false && ui.room === room) { const i = $("#chatInput"); if (i && !i.value) i.value = text; } }); schedule(); }, // 못 보냈으면 적은 글을 되돌려 놔요
};

document.addEventListener("click", (ev) => {
  const el = ev.target.closest("[data-act]");
  if (ui.pop && !ev.target.closest(".dropdown") && !(el && el.dataset.act === "pop")) { ui.pop = null; if (!el) { schedule(); return; } }
  if (!el) return;
  const fn = A[el.dataset.act]; if (fn) fn(el, ev);
});
// 보드: 카드를 끌어서 상태 바꾸기
let dragId = null; const dropOff = () => $$(".bcol.over").forEach((c) => c.classList.remove("over"));
document.addEventListener("dragstart", (ev) => { const c = ev.target.closest && ev.target.closest(".bcard"); if (!c) return; dragId = c.dataset.id; c.classList.add("drag"); if (ev.dataTransfer) { ev.dataTransfer.effectAllowed = "move"; ev.dataTransfer.setData("text/plain", ""); } });
document.addEventListener("dragover", (ev) => { const c = dragId && ev.target.closest && ev.target.closest(".bcol"); if (!c) return; ev.preventDefault(); if (!c.classList.contains("over")) { dropOff(); c.classList.add("over"); } });
document.addEventListener("drop", (ev) => { const c = dragId && ev.target.closest && ev.target.closest(".bcol"); if (!c) return; ev.preventDefault(); const x = D.posts[dragId]; if (x && x.status !== c.dataset.drop) setTask(x, c.dataset.drop); });
document.addEventListener("dragend", () => { dragId = null; dropOff(); $$(".bcard.drag").forEach((c) => c.classList.remove("drag")); });
document.addEventListener("change", (ev) => { const el = ev.target.closest("[data-act-change]"); if (el && A[el.dataset.actChange]) A[el.dataset.actChange](el, ev); });
document.addEventListener("input", (ev) => { const ai = ev.target.dataset && ev.target.dataset.actInput; if (ai && A[ai]) A[ai](ev.target); });
document.addEventListener("input", (ev) => { const b = ev.target.dataset && ev.target.dataset.bind; if (b) { const f = ev.target.closest("form"); draftOf(f && f.dataset.form === "post" ? f.dataset.id : "_quick")[b] = ev.target.type === "checkbox" ? ev.target.checked : ev.target.value; saveDrafts(); } const w = ev.target.dataset && ev.target.dataset.aw; if (w && ui.aw) awSet(w, ev.target.value); });
document.addEventListener("change", (ev) => { const w = ev.target.dataset && ev.target.dataset.aw; if (w && ui.aw && (ev.target.tagName === "SELECT" || ev.target.type === "radio")) awSet(w, ev.target.value); });
document.addEventListener("submit", (ev) => { const f = ev.target.closest("[data-form]"); if (!f) return; ev.preventDefault(); const fn = F[f.dataset.form]; if (fn) fn(f); });
document.addEventListener("keydown", (ev) => {
  const w = ev.target.dataset && ev.target.dataset.aw; if (!(ev.key === "Enter" && !ev.isComposing && w && ui.aw && /^rows\.\d+\./.test(w))) return;
  ev.preventDefault(); const [, i, k] = w.split("."); const ni = Number(i) + 1;
  if (ni >= ui.aw.rows.length) { ui.aw.rows.push({}); awRedraw(); }
  setTimeout(() => { const nx = $(`[data-aw="rows.${ni}.${k}"]`) || $$(`[data-aw^="rows.${ni}."]`)[0]; if (nx) nx.focus(); }, 30);
});
document.addEventListener("click", (ev) => { if (ev.target.classList && ev.target.classList.contains("dlg-bg") && $(".msg-menu", dialogRoot)) closeDialog(); }); // 메시지 메뉴는 바깥을 눌러도 닫혀요
document.addEventListener("keydown", (ev) => { if (ev.key === "Escape") { if ($(".msg-menu", dialogRoot)) return closeDialog(); if (modalRoot.innerHTML || dialogRoot.innerHTML) return; else if (ui.pop) { ui.pop = null; schedule(); } } });
window.addEventListener("popstate", (ev) => {
  const st = ev.state || {}; if (lastHash !== null && location.hash !== lastHash) return; // 화면이 바뀌는 것은 hashchange가 맡아요
  if (modalRoot.innerHTML && !st.gwModal) {
    if (dialogRoot.innerHTML) { pushModal(); closeDialog(); return; }
    if (ui.pwDone) { pushModal(); toast("비밀번호를 다 전달한 뒤 '다 전달했어요'를 눌러 주세요"); return; }
    closeModal(); schedule(); return;
  }
  if (dialogRoot.innerHTML) { closeDialog(); if (ui.room && !st.gwRoom && isMobile() && route().name === "chat") try { history.pushState({ gwRoom: 1 }, "", location.href); } catch (e) { /* 무시 */ } return; } // 메시지 메뉴만 닫고 방은 그대로
  if (!modalRoot.innerHTML && st.gwModal) { history.back(); return; }
  if (ui.room && !st.gwRoom && !st.gwModal && isMobile() && route().name === "chat") { ui.room = null; schedule(); }
});
window.addEventListener("hashchange", () => { ui.pop = null; ui.composeOpen = false; const r = route(); if (r.name !== "project") ui.projTab = "feed"; if (r.name !== "chat" && isMobile()) ui.room = null; if (dialogRoot.innerHTML) closeDialog(); closeModal(); render(); });
let wasMobile = isMobile();
window.addEventListener("resize", () => { if (isMobile() !== wasMobile) { wasMobile = isMobile(); schedule(); } else syncWorklog(); });

// ── 시작 ──
async function onUser(u) {
  if (!u) { if (MODE === "fb") { ME = null; MODE = null; } schedule(); return; }
  try {
    const s = await FB.fs.doc("users/" + u.uid).get(); const d = s.exists ? s.data() : null;
    if (!d) throw new Error("계정 정보가 없어요. 관리자에게 문의해 주세요.");
    if (d.active === false) throw new Error("사용 중지된 계정이에요.");
    ME = { ...d, uid: u.uid, id: u.uid }; MODE = "fb"; D.users = { [u.uid]: ME }; D.allUsers = { [u.uid]: ME };
    COLLS.forEach((c) => { D[c] = {}; }); D.sales = {}; D.invites = {}; loadDrafts();
    FB.listen(); schedule();
    if ("Notification" in window && Notification.permission === "granted") enablePush(false); // 이미 허용한 기기는 다시 연결
  } catch (e) { await FB.auth.signOut(); ME = null; render(); const err = $("#loginErr"); if (err) err.textContent = e.message || "로그인하지 못했어요."; }
}
async function boot() {
  if (!CFG.firebase) { render(); return; }
  try {
    await FB.init();
    FB.auth.onAuthStateChanged((u) => { authReady = true; if (!FB.joining) onUser(u); });
  } catch (e) { console.warn(e); authReady = true; render(); }
}
try { history.scrollRestoration = "manual"; if (history.state) history.replaceState(null, "", location.href); } catch (e) { /* 무시 */ }
render();
boot();
if ("serviceWorker" in navigator && location.protocol === "https:") navigator.serviceWorker.register("sw.js").catch(() => {});
})();
