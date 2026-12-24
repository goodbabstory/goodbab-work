// ─────────────────────────────────────────────
// 꽃밥워크 푸시 알림 (Firebase Cloud Functions)
// 새 글·댓글·채팅·전자결재가 생기면, 해당되는 사람들의 휴대폰·PC로 알림을 보내요.
// 앱을 닫아 두어도 와요. (아이폰은 '홈 화면에 추가'한 앱에서만)
// ─────────────────────────────────────────────
const { onDocumentCreated, onDocumentUpdated, onDocumentWritten } = require("firebase-functions/v2/firestore");
const { onCall, HttpsError } = require("firebase-functions/v2/https");
const { setGlobalOptions } = require("firebase-functions/v2");
const { randomInt } = require("crypto");
const admin = require("firebase-admin");

admin.initializeApp();
setGlobalOptions({ region: "asia-northeast3", maxInstances: 5 }); // 서울
const db = admin.firestore();
const APP = "https://goodbabstory.github.io/goodbab-work/";
const KIND = { task: "업무", event: "일정" };

async function userOf(uid) { const s = await db.doc("users/" + uid).get(); return s.exists ? s.data() : null; }
async function nameOf(uid) { const u = await userOf(uid); return (u && (u.displayName || u.name)) || "누군가"; }
const cut = (t, n) => { t = String(t || "").replace(/\s+/g, " ").trim(); return t.length > n ? t.slice(0, n) + "…" : t; };

// 받는 사람들의 기기(토큰)로 보내기. 더 이상 안 쓰는 기기는 지워요.
async function send(uids, { title, body, tag, link }) {
  uids = [...new Set(uids)].filter(Boolean);
  const owner = {}; const tokens = [];
  for (const uid of uids) {
    const u = await userOf(uid); if (!u || u.active === false) continue;
    const s = await db.doc("work_tokens/" + uid).get();
    ((s.exists && s.data().list) || []).forEach((t) => { owner[t] = uid; tokens.push(t); });
  }
  console.log("push:", title, "|", body.split("\n")[0], "→", uids.length, "명,", tokens.length, "대", JSON.stringify(uids));
  if (!tokens.length) return 0;
  for (let i = 0; i < tokens.length; i += 500) {
    const chunk = tokens.slice(i, i + 500);
    const res = await admin.messaging().sendEachForMulticast({
      tokens: chunk,
      webpush: {
        notification: { title, body, icon: APP + "icon-192.png", badge: APP + "icon-192.png", tag, renotify: true },
        fcmOptions: { link },
      },
      data: { tag, link },
    });
    res.responses.forEach((r, j) => {
      const code = (r.error && r.error.code) || "";
      if (!r.success && /registration-token-not-registered|invalid-registration-token|invalid-argument/.test(code)) {
        db.doc("work_tokens/" + owner[chunk[j]]).update({ list: admin.firestore.FieldValue.arrayRemove(chunk[j]) }).catch(() => {});
      }
    });
  }
  return tokens.length;
}
const projectOf = async (pid) => { const s = await db.doc("work_projects/" + pid).get(); return s.exists ? s.data() : null; };

// 새 글·업무·일정
exports.pushPost = onDocumentCreated("work_posts/{id}", async (e) => {
  const x = e.data.data(); const p = await projectOf(x.projectId); if (!p) return;
  const who = await nameOf(x.author);
  await send((p.members || []).filter((u) => u !== x.author), {
    title: p.name, body: `${who}님의 ${KIND[x.kind] || "글"} 등록\n${cut(x.title || x.body, 80)}`,
    tag: "p_" + e.params.id, link: APP + "#/project/" + x.projectId,
  });
});

// 새 댓글 (글 문서의 comments 배열에 추가된 것)
exports.pushComment = onDocumentUpdated("work_posts/{id}", async (e) => {
  const b = e.data.before.data(), a = e.data.after.data();
  const old = new Set((b.comments || []).map((c) => c.id));
  const added = (a.comments || []).filter((c) => !old.has(c.id)); if (!added.length) return;
  const p = await projectOf(a.projectId); if (!p) return;
  for (const c of added) {
    const who = await nameOf(c.uid);
    await send((p.members || []).filter((u) => u !== c.uid), {
      title: p.name, body: `${who}님의 댓글 등록\n${cut(c.text, 80)}`, tag: "c_" + c.id, link: APP + "#/project/" + a.projectId,
    });
  }
});

// 채팅
exports.pushChat = onDocumentCreated("work_msgs/{id}", async (e) => {
  const m = e.data.data(); const who = await nameOf(m.uid); let to = []; let title = "";
  if (m.kind === "proj") { const p = await projectOf(m.projectId); if (!p) return; to = p.members || []; title = `${p.name} 채팅`; }
  else if (m.kind === "room") {
    const rs = await db.doc("work_rooms/" + m.roomId).get(); if (!rs.exists) return; const r = rs.data(); to = r.members || [];
    title = r.name || (to.length <= 2 ? who : (await Promise.all(to.filter((u) => u !== m.uid).slice(0, 3).map(nameOf))).join(", "));
  }
  else {
    const us = await db.collection("users").where("active", "==", true).get();
    us.forEach((d) => { const u = d.data(); if (u.role === "guest") return; if (m.sid === "every" || u.role === "admin" || u.role === "exec" || u.storeId === m.sid) to.push(d.id); });
    title = "사업장 전체방";
  }
  const mentioned = (await Promise.all(to.map(async (u) => { const x = await userOf(u); return x && [x.displayName, x.name].filter(Boolean).some((n) => String(m.text).includes("@" + n)) ? u : null; }))).filter(Boolean);
  await send(to.filter((u) => u !== m.uid && !mentioned.includes(u)), { title, body: `${who}: ${cut(m.text, 90)}`, tag: "m_" + (m.room || ""), link: APP + "#/chat" });
  if (mentioned.length) await send(mentioned.filter((u) => u !== m.uid), { title: `${title} · 나를 언급`, body: `${who}: ${cut(m.text, 90)}`, tag: "m_" + (m.room || ""), link: APP + "#/chat" });
});

// 전자결재: 내 차례가 되면 결재자에게, 끝나면 기안자에게
exports.pushApproval = onDocumentWritten("work_approvals/{id}", async (e) => {
  const b = e.data.before.exists ? e.data.before.data() : null; const a = e.data.after.exists ? e.data.after.data() : null; if (!a) return;
  const cur = (d) => (d && d.status === "pending" ? ((d.line || []).find((s) => s.status === "wait") || {}).uid : null);
  const link = APP + "#/approval";
  const nowTurn = cur(a);
  if (!b && (a.overseers || []).length) await send(a.overseers, { title: "전자결재 · 새 문서 (열람·반려)", body: `${await nameOf(a.author)}님의 ${a.type}\n${cut(a.title, 80)}`, tag: "a_" + e.params.id, link });
  if (b && (a.opinions || []).length > (b.opinions || []).length) { const o = a.opinions[a.opinions.length - 1]; await send([a.author, ...(a.line || []).map((x) => x.uid)].filter((u) => u !== o.uid), { title: `전자결재 의견 · ${await nameOf(o.uid)}`, body: `${cut(a.title, 40)}\n${cut(o.text, 80)}`, tag: "ao_" + e.params.id, link }); }
  if (!b && (a.refs || []).length) await send(a.refs, { title: "전자결재 · 참조 문서", body: `${await nameOf(a.author)}님의 ${a.type}\n${cut(a.title, 80)}`, tag: "a_" + e.params.id, link });
  if (b && b.status === "pending" && a.status === "approved" && (a.handlers || []).length) await send(a.handlers, { title: "전자결재 · 결재 확인할 문서", body: `${a.type} 최종 승인 · ${cut(a.title, 80)}`, tag: "a_" + e.params.id, link });
  if (nowTurn && nowTurn !== cur(b)) {
    await send([nowTurn], { title: "전자결재 · 내 차례", body: `${await nameOf(a.author)}님의 ${a.type}\n${cut(a.title, 80)}`, tag: "a_" + e.params.id, link });
  }
  if (b && b.status !== "rejected" && a.status === "rejected" && a.rejectedBy) {
    await send([a.author, ...(a.handlers || [])].filter((u) => u !== a.rejectedBy), { title: "전자결재 반려", body: `${await nameOf(a.rejectedBy)}님이 반려 · ${a.type} · ${cut(a.title, 60)}`, tag: "a_" + e.params.id, link });
  } else if (b && b.status === "pending" && (a.status === "approved" || a.status === "rejected")) {
    await send([a.author], { title: `전자결재 ${a.status === "approved" ? "승인" : "반려"}`, body: `${a.type} · ${cut(a.title, 80)}`, tag: "a_" + e.params.id, link });
  }
});

// ─────────────────────────────────────────────
// 임시 비밀번호 만들기 (관리자만)
// 계정은 그대로 두고 비밀번호만 바꿔서, 프로젝트·대화방·결재선·쓴 글이 모두 유지돼요.
// 비밀번호는 여기서 무작위로 만들어 관리자 화면에 한 번만 돌려주고, 어디에도 저장하거나 기록하지 않아요.
// ─────────────────────────────────────────────
const PW_CHARS = "abcdefghjkmnpqrstuvwxyz23456789"; // 헷갈리는 글자(i, l, o, 0, 1)는 뺐어요
const tempPw = () => Array.from({ length: 10 }, () => PW_CHARS[randomInt(PW_CHARS.length)]).join("");
exports.resetStaffPassword = onCall(async (req) => {
  const me = req.auth && req.auth.uid; if (!me) throw new HttpsError("unauthenticated", "로그인이 필요해요.");
  const admin1 = await userOf(me);
  if (!admin1 || admin1.active !== true || admin1.role !== "admin") throw new HttpsError("permission-denied", "관리자만 할 수 있어요.");
  const uids = [...new Set(Array.isArray(req.data && req.data.uids) ? req.data.uids : [])];
  if (!uids.length || uids.length > 50 || uids.some((u) => typeof u !== "string" || !/^[\w-]{1,128}$/.test(u))) throw new HttpsError("invalid-argument", "직원을 다시 골라 주세요.");
  if (uids.includes(me)) throw new HttpsError("invalid-argument", "내 비밀번호는 '비밀번호 변경'에서 바꿔 주세요.");
  const done = [], failed = [];
  for (const uid of uids) {
    const u = await userOf(uid);
    if (!u) { failed.push({ uid, name: "", why: "계정 정보가 없어요" }); continue; }
    const name = u.displayName || u.name;
    if (u.role === "admin") { failed.push({ uid, name, why: "관리자 계정은 바꿀 수 없어요" }); continue; }
    try {
      const pw = tempPw();
      await admin.auth().updateUser(uid, { password: pw });
      await admin.auth().revokeRefreshTokens(uid); // 예전 비밀번호로 들어와 있던 기기는 로그아웃
      await db.doc("users/" + uid).update({ mustChangePw: true, active: true, pwHold: admin.firestore.FieldValue.delete() });
      done.push({ uid, name, id: u.name, pw });
    } catch (e) { console.error("resetStaffPassword", uid, e.code || e.message); failed.push({ uid, name, why: "바꾸지 못했어요. 다시 해 주세요" }); }
  }
  return { done, failed };
});
