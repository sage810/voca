/* ============ 단어 → 검색 패턴 (순수 함수) ============
   단어 속 자리표시는 빈칸으로 읽는다: A·B·C·sb·sth·someone·somebody·something → 아무 말 1~6 단어,
   one's → 소유격, oneself → 재귀대명사, -ing·~ing → ~ing 로 끝나는 낱말(앞에 not·never 가 와도 됨). 소문자 a 는 관사 그대로. */
const deaccent = s => { let o=""; for (const c of s){ const d=c.normalize("NFD").replace(/[̀-ͯ]/g,""); o += d.length===1 ? d : c; } return o; };

/* 자주 쓰는 불규칙 동사 */
const IRREG = {meet:["met"],find:["found"],give:["gave","given"],take:["took","taken"],make:["made"],leave:["left"],lead:["led"],
hold:["held"],bring:["brought"],buy:["bought"],think:["thought"],teach:["taught"],catch:["caught"],seek:["sought"],sell:["sold"],
tell:["told"],pay:["paid"],lay:["laid"],say:["said"],send:["sent"],spend:["spent"],build:["built"],lend:["lent"],keep:["kept"],
feel:["felt"],win:["won"],begin:["began","begun"],write:["wrote","written"],drive:["drove","driven"],rise:["rose","risen"],
arise:["arose","arisen"],choose:["chose","chosen"],speak:["spoke","spoken"],break:["broke","broken"],forget:["forgot","forgotten"],
get:["got","gotten"],know:["knew","known"],grow:["grew","grown"],show:["shown"],draw:["drew","drawn"],go:["went","gone"],
come:["came"],run:["ran"],see:["saw","seen"],do:["did","done"],have:["had"],understand:["understood"],stand:["stood"],
withdraw:["withdrew","withdrawn"],undertake:["undertook","undertaken"],oversee:["oversaw","overseen"],fall:["fell","fallen"],
wear:["wore","worn"],deal:["dealt"],mean:["meant"],hang:["hung"],fly:["flew","flown"],eat:["ate","eaten"],lose:["lost"],
hear:["heard"],sit:["sat"],swim:["swam","swum"],sing:["sang","sung"],ride:["rode","ridden"],hide:["hid","hidden"],
forgive:["forgave","forgiven"],overcome:["overcame"],mislead:["misled"],foresee:["foresaw","foreseen"],bear:["bore","borne"],
shake:["shook","shaken"],steal:["stole","stolen"],strike:["struck"],weep:["wept"],sleep:["slept"],sweep:["swept"],bind:["bound"]};

function reEsc(s){ return s.replace(/[.*+?^${}()|[\]\\]/g,"\\$&"); }
function cleanWord(word){ return deaccent(word).toLowerCase().replace(/\([^)]*\)/g," ").replace(/[~∼]/g," ").replace(/\s+/g," ").trim(); }
function formsOf(w){
  const f = new Set([w, w+"s", w+"es", w+"d", w+"ed", w+"ing", w+"er"]);
  if (w.endsWith("e")) { const b=w.slice(0,-1); f.add(b+"ed"); f.add(b+"ing"); }
  if (/[^aeiou]y$/.test(w)) { const b=w.slice(0,-1); f.add(b+"ies"); f.add(b+"ied"); }
  if (/[^aeiou][aeiou][bdgklmnprt]$/.test(w)) { const l=w.slice(-1); f.add(w+l+"ed"); f.add(w+l+"ing"); }
  if (w.endsWith("ize")) { const b=w.slice(0,-3)+"ise"; [b, b+"s", b+"d", b.slice(0,-1)+"ing"].forEach(x=>f.add(x)); }
  (IRREG[w]||[]).forEach(x=>f.add(x));
  return [...f];
}
/* 자리표시 낱말 → 정규식 조각 (자리표시가 아니면 null). 대문자 판정 때문에 소문자로 바꾸기 전 낱말을 받는다 */
const SLOT_ANY = /^(?:[ABC]|sb|sth|someone|somebody|something)$/;
function slotOf(tok){
  if (SLOT_ANY.test(tok)) return "(?:[\\w'’-]+\\s+){0,5}?[\\w'’-]+";
  const t = tok.toLowerCase().replace(/’/g, "'");
  if (t === "one's") return "(?:my|your|his|her|its|our|their|one['’]s|[\\w-]+['’]s)";
  if (t === "oneself") return "(?:myself|yourself|himself|herself|itself|ourselves|yourselves|themselves|oneself)";
  if (t === "-ing") return "(?:(?:not|never)\\s+)?[a-z]+ing";    // make a point of never interfering
  return null;
}
function patternOf(word){
  const toks = deaccent(word).replace(/\([^)]*\)/g," ").replace(/[~∼]ing\b/gi,"-ing").replace(/[~∼]/g," ").trim().split(/\s+/).filter(Boolean);
  if (!toks.length) return null;
  const parts = toks.map((t, n) => {
    const slot = slotOf(t);
    if (slot) return slot;
    const w = t.toLowerCase();
    return n === 0 ? "(?:" + formsOf(w).sort((a,b)=>b.length-a.length).map(reEsc).join("|") + ")" : reEsc(w);   // 첫 낱말은 활용형까지
  });
  return new RegExp("\\b" + parts.join("\\s+") + "\\b", "i");
}

if (typeof module !== 'undefined') module.exports = {deaccent, IRREG, reEsc, cleanWord, formsOf, patternOf};
