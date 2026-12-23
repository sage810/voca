/* ============ AI: Upstage 대신 Claude(sample) ============
   프롬프트 내용은 예문고르기(Upstage 판)의 것을 그대로 쓴다. 지시(SYSTEM_PROMPT)는 프롬프트 맨 앞에 붙인다.
   sample 은 사용자의 행동에만 붙이고(단어 열기·버튼), 저절로 다시 시도하지 않는다. */
const SYSTEM_PROMPT = "너는 토익 단어 학습용 Anki 카드를 만드는 도우미다. 설명 없이 올바른 JSON 객체 하나만 출력한다. 문자열 값 안에는 큰따옴표(\")를 쓰지 말고, 인용이 필요하면 작은따옴표(')를 쓴다.";
const CONTEXT_RULE = `해석 규칙:
- 작품 제목을 보고 그 작품의 세계관과 장면을 떠올려 해석한다. 등장인물 이름, 지명, 고유한 용어는 그 작품의 한국어판(번역서·자막)에서 쓰는 표기를 따른다 (예: 해리포터의 Hermione→헤르미온느, Muggle→머글, 스타워즈의 the Force→포스).
- '앞'과 '뒤' 문장으로 누가 누구에게 하는 말인지, 어떤 상황인지 파악해서 말투와 지시어(it, he, that 등)를 자연스럽게 옮긴다. 해석하는 것은 ▶ 문장 하나뿐이다.
- 대본은 대사 사이 화자 이름이 빠져 있어서 앞뒤 문장이 다른 사람의 말일 수 있다.
- 해석 안의 대사 인용은 작은따옴표(')로 쓰고 큰따옴표(")는 쓰지 않는다.`;
const PICK_TASKS = `1) 단어장 뜻을 품사별로 나눠라. 한국어 표현은 한 글자도 바꾸거나 빼거나 더하지 말고, 원래 순서대로 끊어서 나누기만 한다. 같은 품사의 뜻은 한 덩어리로 둔다. 품사는 명사, 동사, 형용사, 부사, 전치사, 접속사, 숙어 중 하나다. 여러 단어로 된 표현은 숙어다.
2) 앞뒤 문장과 작품 맥락까지 보고, 후보(▶ 문장) 중에서 이 단어가 단어장 뜻(나열된 뜻 중 하나)과 같은 의미로 쓰인 문장을 좋은 예문 순서로 최대 6개 골라라. 철자가 같아도 다른 의미로 쓰인 문장은 고르지 마라 (예: 단어장 뜻이 '이력서'인데 문장 속 resume가 '재개하다'이면 제외). 맞는 문장이 없으면 빈 배열로 둔다.
3) 고른 ▶ 문장마다 자연스러운 한국어 해석을 써라. 이 단어는 단어장 뜻을 살려 옮긴다.`;
const candList = blocks => blocks.map((b, n) => `[${n + 1}] ${b}`).join("\n\n") || "(없음)";

function pickPrompt({word, meaning, blocks}){
  return `${SYSTEM_PROMPT}

단어: ${word}
단어장 뜻: ${meaning}

후보 문장 (번호마다 작품 제목, 앞 문장, ▶ 후보 문장, 뒤 문장):
${candList(blocks)}

할 일:
${PICK_TASKS}

${CONTEXT_RULE}

출력 (JSON만):
{"meaning":[{"pos":"명사","text":"면접"},{"pos":"동사","text":"면접을 보다"}],"picks":[{"no":3,"sense":"면접","translation":"..."}]}`;
}

function translatePrompt({word, meaning, block}){
  return `${SYSTEM_PROMPT}

단어: ${word}
단어장 뜻: ${meaning}
${block}

▶ 문장을 자연스러운 한국어로 해석해라. 이 단어는 단어장 뜻을 살려 옮긴다.

${CONTEXT_RULE}
출력 (JSON만): {"translation":"..."}`;
}

function batchPickPrompt(items){
  const words = items.map((it, i) => `### 단어 ${i + 1}
단어: ${it.word}
단어장 뜻: ${it.meaning}
후보 문장 (번호마다 작품 제목, 앞 문장, ▶ 후보 문장, 뒤 문장):
${candList(it.blocks)}`).join("\n\n");
  return `${SYSTEM_PROMPT}

단어 ${items.length}개를 차례로 처리한다. 단어마다 아래 할 일을 따로 한다. 후보 번호는 단어마다 1부터다.

${words}

할 일 (단어마다):
${PICK_TASKS}

${CONTEXT_RULE}

출력 (JSON만, 위 단어 순서대로):
{"words":[{"word":"interview","meaning":[{"pos":"명사","text":"면접"}],"picks":[{"no":3,"sense":"면접","translation":"..."}]}]}`;
}

/* 대본 기반 예문 만들기: DB 에서 찾는 게 아니라 AI 가 작품 내용에 맞춰 새로 쓴다. works: [{name, en}] */
function genPrompt({word, meaning, works}){
  return `${SYSTEM_PROMPT}

단어: ${word}
단어장 뜻: ${meaning}

작품 목록 (한국어 이름 (원제)):
${works.map(w => w.en && w.en !== w.name ? `- ${w.name} (${w.en})` : `- ${w.name}`).join("\n")}

할 일:
작품 목록의 작품에 나오는 인물·사건·장면으로, 이 단어가 쓰인 영어 예문을 정확히 5개 써라. 되도록 서로 다른 작품에서 하나씩 쓴다.
- work 에는 작품 목록의 한국어 이름을 글자 그대로 적는다 (원제나 괄호는 빼고).
- 단어(또는 그 활용형)는 단어장 뜻(나열된 뜻 중 하나)과 같은 의미로 쓴다. 다른 의미로 쓰면 안 된다. sense 에는 쓰인 뜻을 적는다.
- 단어 속 A, B, sb, sth, one's, oneself, -ing, to do 같은 자리표시는 알맞은 말로 채워 쓴다.
- 그 작품에 실제로 나오는 인물·사건·장면만 쓴다. 지어낸 사건이나, 인물 이름만 바꿔 넣은 일반 문장은 안 된다.
- 예문은 한 문장, 12~22 단어로 쓴다.
- translation 은 자연스러운 한국어 해석이다. 이 단어는 단어장 뜻을 살려 옮긴다.
- 등장인물 이름, 지명, 고유한 용어는 그 작품의 한국어판(번역서·자막)에서 쓰는 표기를 따른다 (예: 해리포터의 Hermione→헤르미온느, Muggle→머글, 스타워즈의 the Force→포스).
- 해석 안의 대사 인용은 작은따옴표(')로 쓰고 큰따옴표(")는 쓰지 않는다.

출력 (JSON만):
{"items":[{"sentence":"...","work":"...","sense":"...","translation":"..."}]}`;
}
/* 받은 예문 거르기: 목록에 없는 작품, 단어가 안 들어간 문장(has 가 판단)은 버리고 5개까지 */
function cleanGen(r, {works, has}){
  const names = new Set(works.map(w => w.name));
  return (r && Array.isArray(r.items) ? r.items : [])
    .filter(x => x && typeof x.sentence === "string" && typeof x.work === "string" && names.has(x.work.trim()) && has(x.sentence))
    .slice(0, 5).map(x => ({s: x.sentence.trim(), work: x.work.trim(), sense: String(x.sense||""), tr: String(x.translation||"")}));
}

/* 단어만 적힌 파일: 뜻이 빈 단어들의 자주 쓰이는 뜻을 한 번에 묻는다 */
function meaningsPrompt(words){
  return `${SYSTEM_PROMPT}

단어 목록:
${words.map((w, i) => `${i + 1}. ${w}`).join("\n")}

위 영어 단어(또는 표현)마다 일상생활, 토익, 토플에서 가장 자주 쓰이는 뜻을 한국어로 써라. 목록 순서대로, word 에는 목록의 단어를 글자 그대로 적는다.
- 자주 쓰이는 뜻만 1~3개. 드물게 쓰이는 뜻, 전문 용어, 옛말은 넣지 않는다.
- 단어장에 적는 짧은 뜻으로 쓴다 (예: 동사 '노력하다, 애쓰다', 명사 '수확'). 설명 문장은 쓰지 않는다.
- 품사는 명사, 동사, 형용사, 부사, 전치사, 접속사, 숙어 중 하나다. 여러 단어로 된 표현은 숙어다. 같은 품사의 뜻은 쉼표로 이어 한 덩어리로 둔다.
- 영어에 없는 단어(오타 등)이면 meaning 을 빈 배열로 둔다.

출력 (JSON만): {"words":[{"word":"strive","meaning":[{"pos":"동사","text":"노력하다, 애쓰다"}]}]}`;
}
/* 받은 뜻을 단어 순서대로 한 줄 글자로. 이름이 안 맞으면 자리로 맞추고, 못 찾은 단어는 빈 글자 */
function cleanMeanings(r, words){
  const arr = r && Array.isArray(r.words) ? r.words : [];
  const join = parts => (Array.isArray(parts) ? parts : []).map(p => String((p && p.text) || "").replace(/\s+/g, " ").trim()).filter(Boolean).join(", ");
  return words.map((w, i) => { const hit = arr.find(x => x && x.word === w) || arr[i]; return join(hit && hit.meaning); });
}

const promptBytes = s => new TextEncoder().encode(s).length;
function packBatches(items, maxBytes = 200000, maxWords = 6){
  const out = []; let cur = [];
  for (const it of items){
    if (cur.length && (cur.length >= maxWords || promptBytes(batchPickPrompt([...cur, it])) > maxBytes)){ out.push(cur); cur = []; }
    cur.push(it);
  }
  if (cur.length) out.push(cur);
  return out;
}

/* fresh: 사용자가 '다시 찾기'·'다시 해석'을 누른 것 — 5분 안의 같은 질문이라도 저장된 답을 재사용하지 않음 */
const askJson = (sample, prompt, {fresh} = {}) => sample.json(prompt, fresh ? {modelTier: 'default', cache: false} : {modelTier: 'default'});

const AI_ERRORS = {
  not_granted: 'Claude 사용을 허용하지 않아서 AI 없이 골라요. 페이지를 다시 열면 다시 물어봐요.',
  rate_limited: 'Claude 사용량이 잠시 꽉 찼어요. 조금 뒤에 다시 눌러 주세요.',
  invalid_json: "AI 답을 읽지 못했어요. '다시 찾기'를 눌러 주세요.",
  session_expired: 'claude.ai 로그인이 풀렸어요. 다시 로그인한 뒤 눌러 주세요.',
};
const aiErrorText = code => AI_ERRORS[code] || 'AI에 연결하지 못했어요. 다시 시도해 주세요.';
const AI_STOP = new Set(['rate_limited', 'not_granted', 'session_expired']);

/* 전체 추천: 묶음을 차례로. 한도·거절이면 거기서 멈추고, 답을 못 읽은 묶음은 오류로 두고 다음 묶음으로 */
async function runBatches({sample, batches, onResult}){
  for (const batch of batches){
    let r;
    try { r = await askJson(sample, batchPickPrompt(batch)); }
    catch (e) {
      const code = e && e.code;
      if (AI_STOP.has(code)) return {stoppedBy: code};
      batch.forEach(it => onResult(it, {error: aiErrorText(code)}));
      continue;
    }
    const arr = r && Array.isArray(r.words) ? r.words : [];
    batch.forEach((it, i) => {
      const hit = arr.find(x => x && x.word === it.word) || arr[i];
      onResult(it, hit ? {meaning: hit.meaning, picks: Array.isArray(hit.picks) ? hit.picks : []} : {error: aiErrorText('invalid_json')});
    });
  }
  return {stoppedBy: null};
}

if (typeof module !== 'undefined') module.exports = {SYSTEM_PROMPT, CONTEXT_RULE, pickPrompt, translatePrompt, batchPickPrompt, genPrompt, cleanGen, meaningsPrompt, cleanMeanings, packBatches, askJson, aiErrorText, runBatches};
