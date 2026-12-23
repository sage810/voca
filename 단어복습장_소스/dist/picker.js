/* 빌드 결과물 — 고치려면 단어복습장_소스/picker/ 를 고치고 node build_app.js */
(function(){
const PICKER_CSS = "/* 예문 고르기 — 단어복습장 안의 PC 화면. 예문고르기.html 의 <style> 을 #picker 안으로 옮긴 것. 글꼴은 단어복습장의 --msi-font-* 를 씀 */\n#picker{--ink:#4b3b6b; --ink-muted:#6b5b93; --ink-soft:#b3a8cc; --lav:#d6c4f5;\n  --paper:#fffdf7; --canvas:#e7e3f7; --grid:#d8d2ee; --panel:#f7f4fd; --input:#fdf6fa;\n  --submit:#9db2f2; --submit-ink:#26224a; --today:#ee9dbf;\n  --mark:#fbe6a2; --done:#6fc9b0;\n  --f-display:\"Segoe UI\",\"Apple SD Gothic Neo\",\"Malgun Gothic\",sans-serif;\n  --f-head:var(--msi-font-round);\n  --f-body:var(--msi-font-body);\n  --f-label:var(--msi-font-pixel);\n  --f-sentence:var(--voca-font-sentence,var(--msi-font-body));   /* 예문·해석 문장(NEXON Lv2 Gothic, 단어복습장에 내장) */\n  --b-thin:2px solid var(--ink); --b-base:3px solid var(--ink);\n  --sh-sm:3px 3px 0 rgba(75,59,107,.15); --sh-md:5px 5px 0 rgba(75,59,107,.18); --sh-lg:8px 8px 0 rgba(75,59,107,.22);}\n#picker *{box-sizing:border-box}\n#picker{margin:0;min-height:100%}\n#picker{color:var(--ink);font-family:var(--f-body);font-size:15px;line-height:1.55;font-weight:300;\n  background-color:var(--canvas);\n  background-image:linear-gradient(var(--grid) 1px,transparent 1px),linear-gradient(90deg,var(--grid) 1px,transparent 1px);\n  background-size:24px 24px;}\n#picker button,#picker input{font:inherit;color:inherit}\n#picker button{cursor:pointer}\n#picker :focus-visible{outline:3px solid var(--ink);outline-offset:2px}\n#picker ::selection{background:var(--mark);color:var(--ink)}\n#picker input::placeholder,#picker textarea::placeholder{color:var(--ink-muted);opacity:1}\n#picker .tag{display:inline-block;background:var(--ink);color:var(--paper);padding:3px 12px;border-radius:6px;font-size:12px;font-family:var(--f-head);font-weight:700}\n#picker .btn{border:var(--b-thin);border-radius:10px;padding:8px 16px;background:var(--paper);box-shadow:var(--sh-sm);font-family:var(--f-head);font-weight:700;font-size:14px;transition:transform .08s,box-shadow .08s}\n#picker .btn:hover{background:var(--panel)}\n#picker .btn:active{transform:translate(3px,3px);box-shadow:none}\n#picker .btn.primary{background:var(--submit);color:var(--submit-ink)}\n#picker .btn.primary:hover{background:#b1c2f5}\n#picker .btn:disabled{opacity:.4;cursor:default;transform:none;box-shadow:none}\n#picker .bar{position:sticky;top:0;z-index:5;display:flex;align-items:center;gap:12px;flex-wrap:wrap;padding:12px 24px;background:var(--paper);border-bottom:var(--b-base)}\n#picker .bar h1{font-family:var(--f-body);font-size:23px;font-weight:700;letter-spacing:0;margin:0 6px 0 0;line-height:1}\n#picker .bar .file{font-size:14px;color:var(--ink-muted)}\n#picker .bar .spacer{flex:1}\n#picker .progress{font-size:14px;color:var(--ink-muted)}\n#picker .progress b{font-family:var(--f-label);font-weight:400;color:var(--ink);font-size:15px}\n#picker .start{max-width:560px;margin:9vh auto;padding:0 20px}\n#picker .drop{background:var(--paper);border:var(--b-base);border-radius:16px;box-shadow:var(--sh-lg);overflow:hidden;text-align:center;transition:transform .12s}\n#picker .drop .win{background:var(--mark);border-bottom:var(--b-base);padding:10px 18px;text-align:left;font-family:var(--f-label);font-size:13px;display:flex;align-items:center;gap:8px}\n#picker .drop .win i{width:12px;height:12px;border-radius:50%;border:var(--b-thin);background:var(--paper);display:inline-block}\n#picker .drop .inner{padding:40px 32px 36px}\n#picker .drop.over{transform:rotate(-1deg) scale(1.01)}\n#picker .drop h2{font-family:var(--f-body);font-weight:700;letter-spacing:0;font-size:28px;margin:0 0 10px}\n#picker .drop p{margin:0 0 24px;color:var(--ink-muted)}\n/* 직접 입력 상자: 파일 상자(#pk-drop)와 함께 보이고 숨는다 */\n#picker #pk-drop[hidden] + #pk-direct{display:none}\n#picker #pk-direct{margin-top:24px}\n#picker #pk-direct .inner{padding:28px 32px 32px;text-align:left}\n#picker #pk-direct h2{font-size:22px}\n#picker #pk-direct p{margin:0 0 12px}\n#picker #pk-directText{display:block;width:100%;box-sizing:border-box;font:16px/1.5 var(--f-sentence);border:var(--b-thin);border-radius:10px;background:var(--input);padding:10px 12px;resize:vertical}\n#picker #pk-direct #pk-directStatus{margin:10px 0 14px;font-size:14px;min-height:1.5em}\n#picker #pk-directStatus.err{color:#8a4a3c}\n#picker #pk-directStart{min-height:44px}\n/* 넓은 화면(아이패드 가로·PC): 두 상자를 나란히 놓고 위·안 여백을 줄여 시작 버튼이 스크롤 없이 보이게. 좁으면 위아래 그대로.\n   #pk-drop 이 보일 때(첫 화면)만 걸려 DB 올리기·덱 고르기 화면 배치는 그대로 */\n@media (min-width:1000px){\n#picker .start:not([hidden]):has(#pk-drop:not([hidden])){max-width:1160px;margin:4vh auto;display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:24px;align-items:start}\n#picker .start:has(#pk-drop:not([hidden])) #pk-direct{margin-top:0}\n#picker .start:has(#pk-drop:not([hidden])) #pk-dbState{grid-column:1/-1;margin-top:0}\n#picker .start:has(#pk-drop:not([hidden])) #pk-drop .inner{padding:32px 28px 30px}\n#picker .start:has(#pk-drop:not([hidden])) #pk-direct .inner{padding:24px 28px 26px}\n}\n/* 그림 보기 입구(#pk-picsEntry): 직접 입력 상자와 같은 .drop 말투. 대본 DB 올리기 판이나 첫 화면(파일 상자)이 보일 때만 보인다 — 덱 고르기·DB 불러오는 중에는 숨김.\n   넓은 화면의 첫 화면에서는 두 상자 아래에 한 줄로 길게 */\n#picker #pk-dbUp[hidden] ~ #pk-drop[hidden] ~ #pk-picsEntry{display:none}\n#picker #pk-picsEntry{margin-top:24px}\n#picker #pk-picsEntry .inner{padding:22px 32px 24px;text-align:left;display:flex;align-items:center;flex-wrap:wrap;gap:14px 24px}\n#picker #pk-picsEntry .pics-intro{flex:1 1 300px;min-width:0}\n#picker #pk-picsEntry h2{font-size:22px;margin:0 0 6px}\n#picker #pk-picsEntry p{margin:0}\n#picker #pk-picsEntry .pics-note{margin-top:10px;padding:8px 12px;border:var(--b-thin);border-radius:10px;background:var(--co1);color:var(--co1-ink);font-size:13px;line-height:1.5}\n#picker #pk-picsOpen{flex:none;min-height:44px}\n@media (min-width:1000px){\n#picker .start:has(#pk-drop:not([hidden])) #pk-picsEntry{grid-column:1/-1;margin-top:0}\n}\n#picker .dbstate{margin-top:20px;text-align:center;font-size:14px;color:var(--ink-muted)}\n#picker .dbstate.err{background:#fdf3f0;color:#8a4a3c;border:var(--b-thin);border-radius:11px;padding:14px 18px;text-align:left;box-shadow:var(--sh-sm)}\n#picker .work{display:grid;grid-template-columns:250px minmax(0,1fr);gap:28px;max-width:1180px;margin:0 auto;padding:28px 24px 60px}\n#picker .side{position:sticky;top:84px;align-self:start;max-height:calc(100vh - 110px);display:flex;flex-direction:column;gap:16px}\n#picker .settings{background:var(--paper);border:var(--b-thin);border-radius:14px;padding:14px;box-shadow:var(--sh-sm)}\n#picker .settings label{display:block;font-family:var(--f-head);font-weight:700;font-size:12px;margin:0 0 4px}\n#picker .settings input{width:100%;border:var(--b-thin);border-radius:10px;padding:6px 10px;font-size:13px;background:var(--input)}\n#picker .settings .row+.row{margin-top:10px}\n#picker .words{background:var(--panel);border:var(--b-thin);border-radius:14px;padding:6px;overflow:auto;list-style:none;margin:0;box-shadow:var(--sh-sm)}\n#picker .words li button{width:100%;display:flex;align-items:center;gap:10px;border:2px solid transparent;background:none;border-radius:9px;padding:5px 9px;text-align:left}\n#picker .words li button:hover{background:var(--paper)}\n#picker .words li button[aria-current=\"true\"]{background:var(--paper);border-color:var(--ink)}\n#picker .dot{flex:none;width:12px;height:12px;border-radius:50%;border:var(--b-thin);background:var(--paper)}\n#picker .dot.picked{background:var(--done)}\n#picker .dot.skipped{background:var(--ink-soft)}\n#picker .dot.none{border-style:dashed;border-color:var(--ink-soft)}\n#picker .words .w{flex:1;font-weight:700;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}\n#picker .words .n{font-family:var(--f-label);font-size:11px;color:var(--ink-muted)}\n#picker .legend{font-size:12px;color:var(--ink-muted);display:flex;flex-wrap:wrap;gap:4px 12px;padding:0 4px}\n#picker .legend span{display:inline-flex;align-items:center;gap:5px}\n#picker .legend .dot{width:10px;height:10px}\n#picker .main-card{background:var(--paper);border:var(--b-base);border-radius:16px;box-shadow:var(--sh-lg);overflow:hidden}\n#picker .main-card .win{background:var(--mark);border-bottom:var(--b-base);padding:8px 16px;display:flex;align-items:center;gap:8px;font-family:var(--f-label);font-size:12px}\n#picker .main-card .win i{width:11px;height:11px;border-radius:50%;border:var(--b-thin);background:var(--paper);display:inline-block}\n#picker .main-card .win .pos-n{margin-left:auto}\n#picker .body{padding:28px 30px 26px}\n#picker .head{display:flex;align-items:flex-end;justify-content:space-between;gap:16px;flex-wrap:wrap}\n#picker .word-text{font-family:var(--f-display);font-weight:800;letter-spacing:-1px;font-size:46px;line-height:1.1;margin:12px 0 0 2px;word-break:break-word}\n#picker .meaning{background:var(--panel);border:var(--b-thin);border-radius:11px;padding:14px 18px;margin-top:20px;font-family:var(--f-head);font-weight:700;font-size:20px}\n#picker .nav{display:flex;gap:8px}\n#picker .chosen{margin-top:14px;border:var(--b-thin);border-radius:11px;padding:12px 18px;background:#f1fbf7;box-shadow:var(--sh-sm)}\n#picker .chosen .src{display:block;font-size:13px;color:#3d7f6c;margin-top:4px}\n#picker .chosen.skip{background:var(--input);box-shadow:none;border-style:dashed;color:var(--ink-muted)}\n#picker .chosen b,#picker .cand .s b{font-weight:700;background:linear-gradient(transparent 55%,var(--mark) 55%);padding:0 2px}\n#picker .groups{margin-top:24px;display:flex;flex-direction:column;gap:18px}\n#picker .group{border:var(--b-thin);border-radius:14px;overflow:hidden;background:var(--g-body)}\n#picker .group-head{display:flex;align-items:center;gap:10px;padding:8px 14px;background:var(--g-head);border-bottom:var(--b-thin)}\n#picker .group-head h3{font-family:var(--f-head);font-weight:700;font-size:16px;margin:0;color:var(--g-label)}\n#picker .group-head .cnt{font-family:var(--f-label);font-size:11px;color:var(--g-label)}\n#picker .group-head .more{margin-left:auto;border:var(--b-thin);background:var(--paper);border-radius:9px;padding:2px 10px;font-size:12px;font-family:var(--f-head);font-weight:700}\n#picker .group-head .more:active{transform:translate(2px,2px)}\n#picker .group-list{padding:10px;display:flex;flex-direction:column;gap:8px}\n#picker .cand{display:block;width:100%;text-align:left;background:var(--paper);border:2px solid var(--grid);border-radius:10px;padding:11px 15px;transition:transform .08s,box-shadow .08s,border-color .08s}\n#picker .cand:hover{border-color:var(--ink);box-shadow:var(--sh-sm)}\n#picker .cand:active{transform:translate(2px,2px);box-shadow:none}\n#picker .cand[aria-pressed=\"true\"]{border:var(--b-thin);box-shadow:1px 1px 0 rgba(75,59,107,.35);transform:translate(2px,2px)}\n#picker .cand .s{font-size:16px;line-height:1.6}\n#picker .cand .l{display:block;font-size:12px;color:var(--g-label);margin-top:3px}\n#picker .empty{margin-top:24px;padding:26px;border:2px dashed rgba(75,59,107,.3);border-radius:14px;text-align:center;color:var(--ink-muted)}\n#picker .actions{display:flex;gap:10px;justify-content:flex-end;margin-top:22px;flex-wrap:wrap}\n#picker .keys{font-size:12px;color:var(--ink-muted);margin-top:14px;text-align:right}\n#picker kbd{font-family:var(--f-display);font-weight:700;font-size:11px;background:var(--paper);border:var(--b-thin);border-radius:5px;padding:0 5px;box-shadow:2px 2px 0 rgba(75,59,107,.15)}\n#picker .toast{position:fixed;left:50%;bottom:28px;transform:translate(-50%,20px);opacity:0;background:var(--ink);color:var(--paper);border:var(--b-thin);padding:12px 20px;border-radius:11px;font-size:14px;transition:.2s;pointer-events:none;max-width:90vw;box-shadow:var(--sh-md)}\n#picker .toast.show{opacity:1;transform:translate(-50%,0)}\n#picker [hidden]{display:none!important}\n#picker .ai-set .keyrow,#picker .keyrow{display:flex;gap:6px}\n#picker .keyrow input{flex:1;min-width:0;width:auto!important}\n#picker .ai-set select{width:100%;border:var(--b-thin);border-radius:10px;padding:6px 8px;font-size:13px;background:var(--input)}\n#picker .mini{flex:none;border:var(--b-thin);border-radius:8px;background:var(--paper);font-size:11px;padding:0 8px;font-family:var(--f-head);font-weight:700}\n#picker .btn.wide{width:100%;margin-top:12px}\n#picker .ai-prog{font-size:12px;color:var(--ink-muted);margin-top:6px;min-height:1em}\n#picker .words .star{font-size:12px;color:#8a7132}\n#picker .pos{display:inline-block;font-size:12.5px;font-weight:700;border-radius:6px;padding:1px 9px;margin-right:8px;vertical-align:middle;font-family:var(--f-body)}\n#picker .pos-noun{background:#c4d8f7;color:#3e5682}\n#picker .pos-verb{background:#d6c4f5;color:#574382}\n#picker .pos-adj{background:#bfe9dd;color:#2c6656}\n#picker .pos-adv{background:#fbe6a2;color:#6e5a22}\n#picker .pos-prep{background:#f7bfb2;color:#733a2e}\n#picker .pos-conj{background:#eec6ea;color:#7b3f74}\n#picker .pos-idiom{background:#fffdf7;color:#4b3b6b;box-shadow:inset 0 0 0 1.5px #4b3b6b}\n#picker .meaning .ml{display:block;line-height:1.9}\n#picker .meaning .nomean{font-family:var(--f-body);font-weight:300;font-size:14px;color:var(--ink-muted)}\n#picker .aibox{margin-top:22px;border:var(--b-base);border-radius:14px;overflow:hidden;box-shadow:var(--sh-md);background:var(--paper)}\n#picker .aibox .ai-head{display:flex;align-items:center;gap:10px;padding:8px 14px;background:var(--ink);color:var(--paper);font-family:var(--f-head);font-weight:700;font-size:15px}\n#picker .aibox .ai-head .again{margin-left:auto;border:2px solid var(--paper);background:transparent;color:var(--paper);border-radius:9px;padding:1px 10px;font-size:12px;font-family:var(--f-head);font-weight:700}\n#picker .aibox .ai-body{padding:10px;display:flex;flex-direction:column;gap:8px}\n#picker .aibox .note{padding:6px 6px 4px;color:var(--ink-muted);font-size:14px}\n#picker .aibox .note .btn{margin-top:10px}\n#picker .tbox .ai-head{background:#fbe6a2;color:var(--ink);border-bottom:var(--b-base)}\n#picker .tbox .cnt-t{font-family:var(--f-label);font-size:11px;margin-left:4px}\n#picker .cand .sense{display:inline-block;font-size:12px;background:var(--mark);border-radius:6px;padding:0 8px;margin-left:6px;color:#8a7132;font-family:var(--f-head);font-weight:700}\n#picker .cand .tr{display:block;font-size:14px;color:var(--ink-muted);margin-top:2px}\n#picker .cand.off{border-style:dashed;background:var(--panel)}\n#picker .cand.off .s{color:var(--ink-muted)}\n#picker .cand.off .l::after{content:\" · 뜻과 품사가 달라 보여요\"}\n#picker .chosen textarea{width:100%;margin-top:10px;border:var(--b-thin);border-radius:10px;padding:8px 10px;font:inherit;font-size:14px;background:var(--input);resize:vertical;min-height:44px}\n#picker .chosen .retr{margin-left:8px;padding:1px 8px;vertical-align:1px}\n#picker .chosen .trlab{display:block;font-size:12px;font-family:var(--f-head);font-weight:700;margin-top:10px}\n#picker .spin{display:inline-block;animation:pk-spin 1s linear infinite}\n@keyframes pk-spin{to{transform:rotate(360deg)}}\n#picker .fold{background:var(--paper);border:var(--b-thin);border-radius:14px;box-shadow:var(--sh-sm);overflow:hidden;flex:none}\n#picker .fold>summary{list-style:none;cursor:pointer;display:flex;align-items:center;gap:8px;padding:10px 14px;font-family:var(--f-head);font-weight:700;font-size:14px;background:var(--panel)}\n#picker .fold>summary::-webkit-details-marker{display:none}\n#picker .fold>summary::after{content:\"\";margin-left:auto;width:8px;height:8px;border-right:2.5px solid var(--ink);border-bottom:2.5px solid var(--ink);transform:rotate(-45deg);transition:transform .15s}\n#picker .fold[open]>summary::after{transform:rotate(45deg)}\n#picker .fold[open]>summary{border-bottom:var(--b-thin)}\n#picker .fold .sum-n{font-family:var(--f-label);font-size:11px;color:var(--ink-muted);font-weight:400}\n#picker .fold-body{padding:12px 14px 14px}\n#picker .fold-body label{display:block;font-family:var(--f-head);font-weight:700;font-size:12px;margin:0 0 4px}\n#picker .fold-body input{width:100%;border:var(--b-thin);border-radius:10px;padding:6px 10px;font-size:13px;background:var(--input)}\n#picker .fold-body select{width:100%;border:var(--b-thin);border-radius:10px;padding:6px 8px;font-size:13px;background:var(--input)}\n#picker .fold-body .row+.row{margin-top:10px}\n#picker .side{overflow-y:auto;scrollbar-width:thin}\n#picker .words-fold .words{border:0;border-radius:0;box-shadow:none;background:var(--panel);min-height:160px;max-height:50vh;overflow-y:auto}\n#picker .words-fold .legend{padding:8px 12px;border-top:2px dashed rgba(75,59,107,.3)}\n#picker{--rules:#fbe6a2; --rules-ac:#f0c95c; --rules-ink:#6e5a22;\n  --time:#c4d8f7;  --time-ac:#7fa9e8;  --time-ink:#3e5682;\n  --meal:#bfe9dd;  --meal-ac:#6fc9b0;  --meal-ink:#2c6656;\n  --sheet:#f9cade; --sheet-ac:#ee9dbf; --sheet-ink:#7b3f74;\n  --co1:#ffe0cc; --co1-ink:#8a5a35; --co2:#d8f0c4; --co2-ink:#3f6427; --co3:#cfeaf5; --co3-ink:#356b80;\n  --footer:var(--ink-muted);}\n#picker .drop .win{background:var(--rules)}\n#picker .main-card .win{background:var(--sheet)}\n#picker .tag{background:var(--ink)}\n#picker .fold[data-fold=\"deck\"]>summary{background:var(--meal)}\n#picker .fold[data-fold=\"ai\"]>summary{background:var(--time)}\n#picker .fold[data-fold=\"toeic\"]>summary{background:var(--rules)}\n#picker .fold[data-fold=\"words\"]>summary{background:var(--sheet)}\n#picker .words-fold .words{background:var(--paper)}\n#picker .words li button[aria-current=\"true\"]{background:#fdf2fc;border-color:var(--sheet-ac)}\n#picker .words li button:hover{background:var(--panel)}\n#picker .dot.picked{background:var(--meal-ac)}\n#picker .dot.skipped{background:var(--co1);border-color:var(--co1-ink)}\n#picker .words .star{color:var(--time-ink)}\n#picker #pk-btnToeicAll{background:var(--rules-ac);color:var(--ink)}\n#picker #pk-btnToeicAll:hover{background:var(--rules)}\n#picker #pk-btnAiAll{background:var(--time);color:var(--ink)}\n#picker #pk-btnAiAll:hover{background:#d6e4fa}\n#picker .btn.primary#pk-btnExport,#picker .btn.primary#pk-btnPick{background:var(--submit);color:var(--submit-ink)}\n#picker .meaning{background:var(--panel)}\n#picker .tbox .ai-head{background:var(--rules);color:var(--ink)}\n#picker .tbox .cand .sense{background:var(--rules);color:var(--rules-ink)}\n#picker .tbox .cand .l{color:var(--rules-ink)}\n#picker .aibox:not(.tbox) .ai-head{background:var(--time);color:var(--ink);border-bottom:var(--b-base)}\n#picker .aibox:not(.tbox) .ai-head .again{border-color:var(--ink);color:var(--ink);background:var(--paper)}\n#picker .aibox:not(.tbox) .cand .sense{background:var(--time);color:var(--time-ink)}\n/* 대본 기반 예문 생성 상자 (연두) */\n#picker .aibox.gbox .ai-head{background:var(--co2);color:var(--co2-ink);border-bottom:var(--b-base)}\n#picker .aibox.gbox .ai-head .again{border-color:var(--co2-ink);color:var(--co2-ink);background:var(--paper)}\n#picker .aibox.gbox .cand .sense{background:var(--co2);color:var(--co2-ink)}\n#picker .gbox .cand .l{color:var(--co2-ink)}\n#picker .aibox.gbox .note{color:var(--co2-ink)}\n#picker .aibox .note{color:var(--co3-ink)}\n#picker .group{background:var(--paper)}\n#picker .group-head{background:var(--panel)}\n#picker .group-head h3{color:var(--ink)}\n#picker .group-head h3::before{content:\"\";display:inline-block;width:11px;height:11px;border-radius:50%;background:var(--g-head);border:2px solid var(--ink);margin-right:8px;vertical-align:-1px}\n#picker .group-head .cnt{color:var(--ink-muted)}\n#picker .cand .l{color:var(--ink-muted)}\n#picker .group .cand .l{color:var(--g-label)}\n#picker .cand[aria-pressed=\"true\"]{background:#f6fbf1}\n#picker .chosen{background:var(--co2)}\n#picker .chosen .src{color:var(--co2-ink)}\n#picker .chosen.skip{background:var(--co1);color:var(--co1-ink);border-style:solid;box-shadow:none}\n#picker .chosen textarea{background:var(--paper)}\n#picker .chosen b,#picker .cand .s b{background:linear-gradient(transparent 55%,var(--rules) 55%)}\n#picker .empty{background:var(--co3);color:var(--co3-ink);border:2px dashed rgba(53,107,128,.35)}\n#picker .keys,#picker .legend,#picker .ai-prog,#picker .bar .file,#picker .progress{color:var(--footer)}\n#picker .dbstate{color:var(--footer)}\n#picker .toast{background:var(--ink)}\n#picker .deckpick .dp-body{padding:26px 28px 24px;text-align:left}\n#picker .deckpick h2{margin:0 0 6px}\n#picker .deckpick p{margin:0 0 16px;color:var(--footer);font-size:14px}\n#picker .start:has(#pk-deckPick:not([hidden])){max-width:720px}\n#picker .dtree,#picker .dtree ul{list-style:none;margin:0;padding:0}\n#picker .dtree{border:var(--b-thin);border-radius:12px;background:var(--panel);padding:6px;max-height:60vh;overflow:auto}\n#picker .drow{display:flex;align-items:center;gap:6px;padding:3px 6px 3px calc(6px + var(--d) * 22px);border-radius:9px}\n#picker .drow:hover{background:var(--paper)}\n#picker .dtog{width:24px;height:24px;border:0;background:none;font-size:13px;color:var(--ink)}\n#picker .dtog-sp{width:24px;display:inline-block}\n#picker .dname{flex:1;text-align:left;border:0;background:none;padding:6px 4px;font-family:var(--f-head);font-weight:700;font-size:15px;color:var(--ink)}\n#picker .dname:hover{text-decoration:underline;text-decoration-color:var(--sheet-ac);text-decoration-thickness:3px}\n#picker .dcnt{font-family:var(--f-label);font-size:11px;color:var(--footer);white-space:nowrap}\n#picker .dempty{padding:14px;color:var(--footer)}\n#picker .dp-actions{display:flex;justify-content:flex-end;margin-top:16px}\n#picker .dot.kept{background:var(--co3);border-color:var(--co3-ink)}\n#picker .chosen.kept{background:var(--co3);color:var(--ink)}\n#picker .chosen.kept .src{color:var(--co3-ink)}\n#picker .kept-ex{font-size:16px;line-height:1.6}\n#picker .kept-ex b{background:linear-gradient(transparent 55%,var(--rules) 55%);padding:0 2px}\n#picker .kept-tr{font-size:14px;color:var(--co3-ink);margin-top:4px}\n#picker .kept-note{display:block;font-size:12px;color:var(--co3-ink);margin-top:8px}\n#picker .chosen.kept .trlab{margin:0 0 4px}\n#picker .chk{display:flex;gap:8px;align-items:flex-start;margin-top:12px;font-size:13px;line-height:1.45;cursor:pointer}\n#picker .chk input{width:auto!important;margin-top:3px;accent-color:var(--ink)}\n#picker .chk em{font-style:normal;font-family:var(--f-label);font-size:11px;color:var(--footer)}\n#picker .guide{border:var(--b-base);border-radius:16px;padding:0;background:var(--paper);color:var(--ink);box-shadow:var(--sh-lg);max-width:min(520px,92vw);width:100%}\n#picker .guide::backdrop{background:rgba(75,59,107,.35)}\n#picker .guide .win{background:var(--rules);border-bottom:var(--b-base);padding:9px 16px;display:flex;align-items:center;gap:8px;font-family:var(--f-label);font-size:12px}\n#picker .guide .win i{width:11px;height:11px;border-radius:50%;border:var(--b-thin);background:var(--paper);display:inline-block}\n#picker .g-body{padding:22px 24px 20px}\n#picker .g-body h2{font-family:var(--f-body);font-weight:700;font-size:22px;margin:0 0 8px}\n#picker .g-file{margin:0 0 14px;font-size:14px;color:var(--footer)}\n#picker .g-file b{color:var(--ink)}\n#picker .g-body ol{margin:0;padding-left:22px;display:flex;flex-direction:column;gap:8px;font-size:15px}\n#picker .g-note{margin:16px 0 0;padding:12px 14px;border-radius:11px;background:var(--co3);color:var(--co3-ink);font-size:13px}\n#picker .g-warn{background:var(--co1);color:var(--co1-ink)}\n#picker .g-actions{display:flex;justify-content:flex-end;margin-top:16px}\n#picker .side{gap:10px;overflow-y:auto;scrollbar-width:none;padding-bottom:6px}\n#picker .side::-webkit-scrollbar{display:none}\n#picker .fold>summary{padding:7px 12px;font-size:13px}\n#picker .fold-body{padding:10px 12px 12px}\n#picker .fold-body label{font-size:11px;margin:0 0 3px}\n#picker .fold-body input,#picker .fold-body select{padding:5px 9px;font-size:12.5px;border-radius:9px}\n#picker .fold-body .row+.row{margin-top:8px}\n#picker .btn.sm{padding:6px 12px;font-size:13px;border-radius:9px}\n#picker .btn.wide.sm{margin-top:10px}\n#picker .ai-row{display:flex;gap:6px;margin-top:8px}\n#picker .ai-row select{flex:1;min-width:0}\n#picker .ai-row .btn{flex:none;white-space:nowrap}\n#picker .keyrow .mini{padding:0 8px}\n#picker .ai-prog{min-height:0;margin-top:6px;font-size:11.5px;line-height:1.4}\n#picker .ai-prog:empty{display:none}\n#picker .deck-info{display:flex;flex-direction:column;gap:2px;font-size:13px;line-height:1.35;word-break:break-all}\n#picker .deck-info span{font-size:11.5px;color:var(--footer)}\n#picker .chk{margin-top:8px;font-size:12px}\n#picker .words-fold .words{min-height:96px}\n#picker .words li button{padding:4px 9px}\n#picker .words-fold .legend{padding:6px 10px;font-size:11px;gap:2px 10px}\n#picker #pk-deckRows .row{display:flex;align-items:center;gap:8px}\n#picker #pk-deckRows label{flex:none;width:52px;margin:0}\n#picker #pk-deckRows input{flex:1;min-width:0}\n#picker #pk-deckRows .row+.row{margin-top:6px}\n#picker .side{position:static;max-height:none;overflow:visible}\n#picker .word-pane{align-self:start}\n#picker .word-pane .body{padding:20px 22px 18px}\n#picker .word-pane .word-text{margin:0;font-size:46px}\n#picker .word-pane .word-text.long{font-size:34px}\n#picker .word-pane .word-text.xlong{font-size:28px}\n#picker .word-pane .meaning{margin-top:14px;font-size:18px}\n#picker .word-pane .keys{text-align:left;line-height:2.1;margin-top:12px}\n#picker .pane-actions{display:flex;flex-wrap:wrap;gap:8px;margin-top:16px}\n#picker .pane-actions .grow{flex:1}\n/* 뜻 그림 미리보기(뜻 바로 아래, 그림이 있을 때만): 그림 칸 높이 96px 고정 — renderPicture 가 칸을 바로 여므로 높이를 정해 둬야 아래가 밀리지 않는다.\n   칸 안 가운데 맞춤·↻ 는 단어복습장 그림 묶음(VocaPics)의 .pic-box 스타일 */\n#picker .pk-panepic{margin-top:14px;border:var(--b-thin);border-radius:11px;padding:10px 12px 12px;background:var(--paper);box-shadow:var(--sh-sm)}\n#picker .pk-panepic-img{height:96px}\n#picker .pk-panepic-row{display:flex;gap:8px;margin-top:10px}\n#picker .pk-panepic-row input{flex:1;min-width:0;min-height:44px;border:var(--b-thin);border-radius:9px;padding:6px 10px;font-size:14px;background:var(--input)}\n#picker .pk-panepic-row .btn{flex:none;min-height:44px;white-space:nowrap}\n/* 그림 보기 화면: 위 상자(고르는 칸 · 채우기 · 처음 화면으로) + 줄 목록. 줄 = 그림 칸(높이는 줄마다 인라인 128px·96px, 폭 256px = 2:1 그림) · 단어·뜻·상태 · 메모+[다시 그리기].\n   그림이 없거나 그릴 수 없는 줄은 그림 칸만 숨고(첫 칸이 비고) 글자·버튼은 제자리 — 칸마다 열을 정해 둔다 */\n#picker .picsview{max-width:1160px;margin:0 auto;padding:28px 24px 60px}\n#picker .pics-head{text-align:left}\n#picker .pics-head .inner{padding:16px 20px;display:flex;align-items:center;flex-wrap:wrap;gap:10px 12px}\n#picker .pics-head h2{font-size:22px;margin:0 6px 0 0}\n#picker .pics-head select{min-height:44px;min-width:0;max-width:100%;border:var(--b-thin);border-radius:10px;padding:6px 10px;font:inherit;font-size:14px;color:var(--ink);background:var(--input)}\n#picker .pics-head .btn{min-height:44px}\n#picker .pics-head .grow{flex:1}\n#picker .pics-state{margin:16px 4px 12px;font-size:14px;color:var(--footer);min-height:1.5em}\n#picker .pics-list{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:12px}\n#picker .pic-row{display:grid;grid-template-columns:256px minmax(0,1fr) minmax(240px,320px);align-items:center;gap:12px 20px;padding:14px 16px;background:var(--paper);border:var(--b-thin);border-radius:14px;box-shadow:var(--sh-sm)}\n#picker .pic-at{grid-column:1;grid-row:1}\n#picker .pic-text{grid-column:2;grid-row:1;min-width:0}\n#picker .pic-ask{grid-column:3;grid-row:1;display:flex;gap:8px}\n#picker .pic-word{font-family:var(--f-display);font-weight:800;font-size:24px;line-height:1.2;word-break:break-word}\n#picker .pic-mean{margin-top:4px;font-family:var(--f-head);font-weight:700;font-size:14px}\n#picker .pic-mean .ml{display:block;line-height:1.8}\n#picker .pic-status{display:inline-block;margin-top:6px;padding:1px 10px;border:var(--b-thin);border-radius:999px;font-family:var(--f-head);font-weight:700;font-size:12px;background:var(--panel)}\n#picker .pic-status[data-s=\"have\"]{background:var(--co2)}\n#picker .pic-status[data-s=\"wait\"]{background:var(--rules)}\n#picker .pic-status[data-s=\"redo\"]{background:var(--sheet)}\n#picker .pic-status[data-s=\"none\"]{border-style:dashed;color:var(--ink-muted)}\n#picker .pic-memo{flex:1;min-width:0;min-height:44px;border:var(--b-thin);border-radius:9px;padding:6px 10px;font-size:14px;background:var(--input)}\n#picker .pic-redo{flex:none;min-height:44px;white-space:nowrap}\n/* 다시 그리는 동안(앱 안 Claude): 줄 안 \"그리는 중…\"+[멈추기] · 못 그렸을 때 까닭 한 줄(작은 글자) — 둘 다 hidden 이면 자리를 차지하지 않는다 */\n#picker .pic-run,#picker .pk-panepic-run{display:flex;align-items:center;gap:10px;margin-top:8px;font-family:var(--f-head);font-weight:700;font-size:14px}\n#picker .pic-run[hidden],#picker .pk-panepic-run[hidden],#picker .pic-fail[hidden],#picker .pk-panepic-fail[hidden]{display:none}\n#picker .pic-run .btn,#picker .pk-panepic-run .btn{min-height:44px;white-space:nowrap}\n/* 여러 장 그리기: [단어장 그림 채우기] 옆 진행 글(위 상자 한 줄) · DAY 저장 뒤 [그림 그리기] 칸(작업 화면 옆 칸 맨 위) */\n#picker .pics-head .pic-run{margin-top:0}\n#picker .day-pics{flex:none;display:flex;flex-direction:column;gap:6px;padding:10px 12px;background:var(--paper);border:var(--b-thin);border-radius:14px;box-shadow:var(--sh-sm)}\n#picker .day-pics[hidden]{display:none}\n#picker .day-pics .btn{margin-top:0;white-space:normal}\n#picker .day-pics .pic-run{margin-top:0;flex-wrap:wrap}\n#picker .pic-fail,#picker .pk-panepic-fail{margin-top:8px;font-size:12px;line-height:1.6;color:var(--ink-muted)}\n/* 창이 좁아지면(아이패드 화면 나누기·Slide Over — 예문 고르기를 연 뒤에도 320px 안팎까지 줄 수 있다): 1000px 이하는 메모 줄을 아래로 내려 글자 열을 300px 넘게,\n   680px 이하는 한 열로 쌓는다 — 그림 칸은 가운데에 높이(128·96px)·2:1 그대로. 그림이 없는 줄은 그림 칸이 숨어 저절로 접힌다 */\n@media (max-width:1000px){\n#picker .pic-row{grid-template-columns:256px minmax(0,1fr)}\n#picker .pic-ask{grid-column:1/-1;grid-row:2}\n}\n@media (max-width:680px){\n#picker .picsview{padding:20px 12px 48px}\n#picker .pic-row{grid-template-columns:minmax(0,1fr);padding:12px}\n#picker .pic-at,#picker .pic-text,#picker .pic-ask{grid-column:1;grid-row:auto}\n#picker .pic-at{justify-self:center;max-width:100%}\n}\n#picker .cands{display:flex;flex-direction:column;gap:18px;min-width:0}\n#picker .cands>*{margin-top:0!important}\n#picker .cands:focus{outline:none}\n@media (min-width:1200px){\n#picker .work{grid-template-columns:240px minmax(300px,350px) minmax(0,1fr);gap:24px;max-width:1480px}\n#picker .word-pane{position:sticky;top:86px;max-height:calc(100vh - 102px);overflow-y:auto;overscroll-behavior:contain;scrollbar-width:thin}\n}\n@media (min-width:821px) and (max-width:1199px){\n#picker .work{grid-template-columns:250px minmax(0,1fr);grid-template-rows:auto 1fr;align-content:start}\n#picker .side{grid-row:1 / span 2}\n#picker .word-pane,#picker .cands{grid-column:2}\n}\n#picker .receipt{border:var(--b-thin);border-radius:10px;padding:7px 8px 8px 12px;margin-bottom:16px;background:var(--co2);font-size:13px;line-height:1.45}\n#picker .receipt.skipped{background:var(--co1)}\n#picker .receipt .r-top{display:flex;align-items:center;gap:8px;min-height:30px}\n#picker .receipt .r-lab{font-family:var(--f-head);font-weight:700;font-size:12px}\n#picker .receipt .r-go{border:0;background:none;padding:2px 0;font-family:var(--f-display);font-weight:800;font-size:15px;text-decoration:underline;text-decoration-thickness:2px;text-underline-offset:3px;max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}\n#picker .receipt .r-undo{margin-left:auto;height:30px;display:inline-flex;align-items:center;gap:6px;font-size:12px;padding:0 10px}\n#picker .receipt .r-undo:active{transform:translate(2px,2px)}\n#picker .receipt .r-sent{display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}\n#picker .receipt .r-tr{display:block;font-size:12px;color:var(--co2-ink)}\n#picker .receipt.skipped .r-what{color:var(--co1-ink)}\n#picker .cand{display:flex;align-items:flex-start;gap:12px}\n#picker .cand .cb{flex:1;min-width:0}\n#picker .cand .num{flex:none;width:26px;height:26px;margin-top:1px;border:var(--b-thin);border-radius:7px;background:var(--lav);font-family:var(--f-label);font-size:12px;line-height:1;display:grid;place-items:center;color:var(--ink)}\n#picker .cand .num.blank{visibility:hidden}\n#picker .cand[aria-pressed=\"true\"] .num{background:var(--meal-ac)}\n#picker .cand .got{display:inline-block;margin-left:8px;font-family:var(--f-head);font-weight:700;font-size:12px;color:var(--co2-ink)}\n#picker .ai-head .cnt-t,#picker .srcbox .cnt-t{font-family:var(--f-label);font-size:11px;font-weight:400;margin-left:2px}\n#picker .aibox .ai-head .again{padding:4px 12px;min-height:30px}\n#picker .aibox .skel{height:76px;border:2px dashed var(--grid);border-radius:10px;background:var(--panel)}\n#picker .aibox .more-ai{align-self:flex-start;margin:2px 0}\n#picker .word-pane .keys span{white-space:nowrap}\n#picker .srcbox{border:var(--b-base);border-radius:14px;background:var(--paper);box-shadow:var(--sh-md);overflow:hidden}\n#picker .srcbox>summary{list-style:none;cursor:pointer;display:flex;align-items:center;gap:10px;flex-wrap:wrap;padding:9px 14px;background:var(--panel);font-family:var(--f-head);font-weight:700;font-size:15px}\n#picker .srcbox>summary::-webkit-details-marker{display:none}\n#picker .srcbox>summary::after{content:\"\";margin-left:auto;width:8px;height:8px;border-right:2.5px solid var(--ink);border-bottom:2.5px solid var(--ink);transform:rotate(-45deg);transition:transform .15s}\n#picker .srcbox[open]>summary::after{transform:rotate(45deg)}\n#picker .srcbox[open]>summary{border-bottom:var(--b-base)}\n#picker .srcbox .hint{font-family:var(--f-body);font-weight:300;font-size:12.5px;color:var(--ink-muted)}\n#picker .srcbox>summary:focus-visible,#picker .fold>summary:focus-visible{outline-offset:-5px}\n#picker .src-body{padding:2px 10px 6px}\n#picker .src-body .group{border:0;border-radius:0;background:none;overflow:visible}\n#picker .src-body .group+.group{border-top:2px dashed rgba(75,59,107,.25)}\n#picker .src-body .group-head{background:none;border-bottom:0;padding:10px 4px 6px}\n#picker .src-body .group-list{padding:0 0 10px}\n#picker .group-head .more{padding:4px 10px;min-height:30px}\n#picker .group-head .more .pg{font-family:var(--f-label);font-size:10px;font-weight:400;margin-left:4px}\n#picker .skip-link{position:absolute;left:16px;top:-80px;z-index:20;background:var(--paper);border:var(--b-thin);border-radius:10px;padding:8px 14px;font-family:var(--f-head);font-weight:700;color:var(--ink);box-shadow:var(--sh-sm);text-decoration:none}\n#picker .skip-link:focus{top:12px}\n@media (max-width:820px){\n#picker .work{grid-template-columns:minmax(0,1fr);padding:16px}\n#picker .side{position:static;max-height:none}\n#picker .words-fold .words{max-height:240px}\n#picker .body{padding:22px 18px}\n#picker .word-text,#picker .word-pane .word-text{font-size:38px}\n}\n@media (prefers-reduced-motion:reduce){\n#picker *{transition:none!important}\n}\n\n/* ---- 단어복습장 안에서: 열려 있는 동안 단어복습장 창은 숨기고 이 화면이 페이지 스크롤을 씀 ---- */\nhtml.picker-open .app-root{display:none}\nhtml.picker-open,html.picker-open body{height:auto;min-height:100%}\n#picker{position:relative;min-height:100vh}\n#picker[hidden]{display:none}\n/* 대본 DB 올리기 판 */\n#picker .dbup-actions{display:flex;gap:10px;justify-content:center;flex-wrap:wrap}\n#picker .drop .warn{margin:20px auto 0;max-width:420px;padding:8px 12px;border:var(--b-thin);border-radius:10px;background:var(--co1);color:var(--co1-ink);font-size:13px;line-height:1.5}\n#picker .drop .space{margin:14px 0 0;font-size:13px;color:var(--ink-muted)}\n#picker .drop .space:empty{display:none}\n#picker .drop .ai-prog{margin-top:10px;min-height:1.5em}\n/* 화면 안 묻는 창 */\n#picker .ask{position:fixed;inset:0;z-index:30;display:grid;place-items:center;padding:16px}\n#picker .ask-dim{position:absolute;inset:0;background:rgba(75,59,107,.35)}\n#picker .ask-box{position:relative;margin:0;overflow:hidden}\n#picker .ask-list{display:flex;flex-direction:column;gap:8px;margin:4px 0 12px}\n#picker .ask-list:empty{display:none}\n#picker .ask-row{width:100%;text-align:left}\n/* 예문(영어)·해석(한글) 문장은 단어복습장과 같은 NEXON Lv2 Gothic 500 (2026-11-14). 고른 예문은 .chosen 안에 바로 들어가므로\n   .chosen 전체에 주고, 작품 이름(.src)과 건너뜀 안내는 본문 글꼴로 되돌린다 */\n#picker .cand .s,#picker .cand .tr,#picker .chosen,#picker .kept-ex,#picker .kept-tr,#picker .receipt .r-sent{font-family:var(--f-sentence);font-weight:500}\n#picker .chosen .src,#picker .chosen.skip{font-family:var(--f-body);font-weight:300}\n";
/* ---- apkg.js ---- */
/* ============ Anki 덱 패키지(.apkg) 읽기 ============
   - zip 풀기: 브라우저 내장 DecompressionStream 사용
   - SQLite 읽기: 필요한 표만 읽는 작은 읽기 전용 해석기
   - 새 형식(collection.anki21b)은 zstd 압축 — 아래 작은 zstd 해제기로 풂 */
const APKG = {};

async function unzip(buf){
  const u8 = new Uint8Array(buf), dv = new DataView(buf);
  let e = u8.length - 22;
  while (e >= 0 && dv.getUint32(e, true) !== 0x06054b50) e--;
  if (e < 0) throw new Error("apkg 파일(zip)을 읽지 못했어요.");
  const count = dv.getUint16(e + 10, true); let p = dv.getUint32(e + 16, true);
  const files = {};
  for (let i = 0; i < count; i++){
    if (dv.getUint32(p, true) !== 0x02014b50) break;
    const method = dv.getUint16(p + 10, true), csize = dv.getUint32(p + 20, true);
    const nlen = dv.getUint16(p + 28, true), xlen = dv.getUint16(p + 30, true), clen = dv.getUint16(p + 32, true);
    const loc = dv.getUint32(p + 42, true);
    const name = new TextDecoder().decode(u8.subarray(p + 46, p + 46 + nlen));
    files[name] = {method, csize, loc};
    p += 46 + nlen + xlen + clen;
  }
  return {
    names: Object.keys(files),
    async read(name){
      const f = files[name]; if (!f) return null;
      if (f.csize === 0xffffffff) throw new Error("파일이 너무 커서(zip64) 읽지 못했어요.");
      const start = f.loc + 30 + dv.getUint16(f.loc + 26, true) + dv.getUint16(f.loc + 28, true);
      const data = u8.subarray(start, start + f.csize);
      if (f.method === 0) return data.slice();
      if (f.method !== 8) throw new Error("지원하지 않는 압축 방식이에요.");
      const ds = new Blob([data]).stream().pipeThrough(new DecompressionStream("deflate-raw"));
      return new Uint8Array(await new Response(ds).arrayBuffer());
    }
  };
}

/* ============ 작은 zstd 해제기 (RFC 8878, 사전 없음) ============ */
const ZSTD = (() => {
  const LL_BASE=[0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,18,20,22,24,28,32,40,48,64,128,256,512,1024,2048,4096,8192,16384,32768,65536];
  const LL_BITS=[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1,1,1,1,2,2,3,3,4,6,7,8,9,10,11,12,13,14,15,16];
  const ML_BASE=[];const ML_BITS=[];
  for(let i=0;i<32;i++){ML_BASE.push(i+3);ML_BITS.push(0);}
  [[35,1],[37,1],[39,1],[41,1],[43,2],[47,2],[51,3],[59,3],[67,4],[83,4],[99,5],[131,7],[259,8],[515,9],[1027,10],[2051,11],[4099,12],[8195,13],[16387,14],[32771,15],[65539,16]].forEach(([b,n])=>{ML_BASE.push(b);ML_BITS.push(n);});
  const LL_DEF=[4,3,2,2,2,2,2,2,2,2,2,2,2,1,1,1,2,2,2,2,2,2,2,2,2,3,2,1,1,1,1,1,-1,-1,-1,-1];
  const ML_DEF=[1,4,3,2,2,2,2,2,2,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,-1,-1,-1,-1,-1,-1,-1];
  const OF_DEF=[1,1,1,1,1,1,2,2,2,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,-1,-1,-1,-1,-1];
  const hb = v => 31 - Math.clz32(v);
  const err = m => { throw new Error("zstd: " + m); };

  /* 앞에서부터 읽는 비트 */
  class FwdBits { constructor(u8,start,end){this.u=u8;this.p=start*8;this.end=end;}
    read(n){let v=0;for(let i=0;i<n;i++){const b=this.p+i;const by=b>>3;v+=(((by<this.end?this.u[by]:0)>>(b&7))&1)*Math.pow(2,i);}this.p+=n;return v;}
    peek(n){const p=this.p;const v=this.read(n);this.p=p;return v;}
    bytePos(){return Math.ceil(this.p/8);} }
  /* 뒤에서부터 읽는 비트 (zstd 비트스트림) */
  class BackBits { constructor(u8,start,end){this.u=u8;this.s=start;const last=u8[end-1];if(!last)err("bad stream");this.p=(end-start-1)*8+hb(last);}
    bit(i){return i<0?0:(this.u[this.s+(i>>3)]>>(i&7))&1;}
    read(n){let v=0;for(let i=this.p-1;i>=this.p-n;i--)v=v*2+this.bit(i);this.p-=n;return v;}
    peek(n){let v=0;for(let i=this.p-1;i>=this.p-n;i--)v=v*2+this.bit(i);return v;} }

  function readNCount(u8,start,end,maxSym){
    const r=new FwdBits(u8,start,end);
    const log=r.read(4)+5; let remaining=(1<<log)+1, threshold=1<<log, nb=log+1, s=0; const norm=[];
    while(remaining>1 && s<=maxSym){
      const max=(2*threshold-1)-remaining; let count;
      const low=r.peek(nb-1);
      if(low<max){count=low;r.p+=nb-1;} else {count=r.peek(nb);if(count>=threshold)count-=max;r.p+=nb;}
      count--; remaining-=count<0?-count:count; norm[s++]=count;
      if(count===0){ for(;;){const rep=r.read(2);for(let i=0;i<rep;i++)norm[s++]=0;if(rep!==3)break;} }
      while(remaining<threshold){nb--;threshold>>=1;}
    }
    if(remaining!==1) err("bad table");
    while(s<=maxSym) norm[s++]=0;
    return {log, norm, size:r.bytePos()-start};
  }
  function buildFSE(norm,log){
    const size=1<<log, sym=new Uint16Array(size), nbits=new Uint8Array(size), base=new Uint32Array(size);
    let high=size-1; const next=[];
    norm.forEach((c,s)=>{ if(c===-1){sym[high--]=s;next[s]=1;} else next[s]=c; });
    const step=(size>>1)+(size>>3)+3, mask=size-1; let pos=0;
    norm.forEach((c,s)=>{ for(let i=0;i<c;i++){ sym[pos]=s; do pos=(pos+step)&mask; while(pos>high); } });
    for(let u=0;u<size;u++){ const s=sym[u], n=next[s]++; const b=log-hb(n); nbits[u]=b; base[u]=(n<<b)-size; }
    return {log, sym, nbits, base};
  }
  const rleFSE = s => ({log:0, sym:[s], nbits:[0], base:[0]});
  const DEF = {ll:buildFSE(LL_DEF,6), ml:buildFSE(ML_DEF,6), of:buildFSE(OF_DEF,5)};

  function huffTable(u8,p){
    const hdr=u8[p]; let w=[], used;
    if(hdr<128){
      const t=readNCount(u8,p+1,p+1+hdr,255); const fse=buildFSE(t.norm,t.log);
      const br=new BackBits(u8,p+1+t.size,p+1+hdr);
      let s1=br.read(fse.log), s2=br.read(fse.log);
      const dec=st=>{const sy=fse.sym[st]; return [sy, fse.base[st]+br.read(fse.nbits[st])];};
      for(;;){
        let x=dec(s1); w.push(x[0]); s1=x[1];
        if(br.p<0){ w.push(fse.sym[s2]); break; }
        x=dec(s2); w.push(x[0]); s2=x[1];
        if(br.p<0){ w.push(fse.sym[s1]); break; }
        if(w.length>255) err("huff weights");
      }
      used=1+hdr;
    } else {
      const n=hdr-127; for(let i=0;i<n;i++){ const b=u8[p+1+(i>>1)]; w.push(i&1 ? b&15 : b>>4); }
      used=1+((n+1)>>1);
    }
    let total=0; w.forEach(x=>{ if(x) total+=1<<(x-1); });
    const maxBits=hb(total)+1, rest=(1<<maxBits)-total; w.push(hb(rest)+1);
    const size=1<<maxBits, sym=new Uint8Array(size), nb=new Uint8Array(size); let pos=0;
    for(let wt=1;wt<=maxBits;wt++) w.forEach((x,s)=>{ if(x===wt){ const len=1<<(wt-1); sym.fill(s,pos,pos+len); nb.fill(maxBits+1-wt,pos,pos+len); pos+=len; } });
    return {table:{maxBits,sym,nb}, used};
  }
  function huffStream(u8,start,end,t,out,n){
    const br=new BackBits(u8,start,end);
    for(let i=0;i<n;i++){ const k=br.peek(t.maxBits); out.push(t.sym[k]); br.p-=t.nb[k]; }
  }

  function decompress(u8){
    const out=[]; let p=0;
    while(p<u8.length){
      const magic=(u8[p]|u8[p+1]<<8|u8[p+2]<<16|u8[p+3]<<24)>>>0;
      if((magic&0xfffffff0)===0x184d2a50){ const n=u8[p+4]|u8[p+5]<<8|u8[p+6]<<16|u8[p+7]<<24; p+=8+n; continue; }
      if(magic!==0xfd2fb528) err("not zstd");
      p+=4; const fhd=u8[p++]; const single=(fhd>>5)&1, dictF=fhd&3, fcsF=fhd>>6, check=(fhd>>2)&1;
      if(!single) p++;
      if(dictF) err("dictionary not supported");
      p+=[single?1:0,2,4,8][fcsF];
      const S={huf:null, ll:null, ml:null, of:null, rep:[1,4,8]};
      const frameStart=out.length;
      for(;;){
        const bh=u8[p]|u8[p+1]<<8|u8[p+2]<<16; p+=3;
        const last=bh&1, type=(bh>>1)&3, size=bh>>3;
        if(type===0){ for(let i=0;i<size;i++) out.push(u8[p+i]); p+=size; }
        else if(type===1){ for(let i=0;i<size;i++) out.push(u8[p]); p+=1; }
        else if(type===2){ block(u8,p,p+size,S,out,frameStart); p+=size; }
        else err("bad block");
        if(last) break;
      }
      if(check) p+=4;
    }
    return Uint8Array.from(out);
  }

  function block(u8,p,end,S,out,frameStart){
    /* 리터럴 */
    const b0=u8[p], lt=b0&3, sf=(b0>>2)&3; let lits=[], regen, csize;
    if(lt<2){
      if(sf===0||sf===2){regen=b0>>3;p+=1;} else if(sf===1){regen=(b0>>4)+(u8[p+1]<<4);p+=2;} else {regen=(b0>>4)+(u8[p+1]<<4)+(u8[p+2]<<12);p+=3;}
      if(lt===0){ for(let i=0;i<regen;i++) lits.push(u8[p+i]); p+=regen; } else { for(let i=0;i<regen;i++) lits.push(u8[p]); p+=1; }
    } else {
      let streams=4, hsz, bits;
      if(sf===0){streams=1;hsz=3;bits=10;} else if(sf===1){hsz=3;bits=10;} else if(sf===2){hsz=4;bits=14;} else {hsz=5;bits=18;}
      let v=0; for(let i=hsz-1;i>=0;i--) v=v*256+u8[p+i];
      const mask=Math.pow(2,bits); regen=Math.floor(v/16)%mask; csize=Math.floor(v/16/mask)%mask; p+=hsz;
      let q=p; const cend=p+csize;
      if(lt===2){ const h=huffTable(u8,q); S.huf=h.table; q+=h.used; } else if(!S.huf) err("no huffman table");
      if(streams===1) huffStream(u8,q,cend,S.huf,lits,regen);
      else {
        const s1=u8[q]|u8[q+1]<<8, s2=u8[q+2]|u8[q+3]<<8, s3=u8[q+4]|u8[q+5]<<8; q+=6;
        const seg=Math.floor((regen+3)/4), sizes=[s1,s2,s3,cend-q-s1-s2-s3], counts=[seg,seg,seg,regen-3*seg];
        for(let i=0;i<4;i++){ huffStream(u8,q,q+sizes[i],S.huf,lits,counts[i]); q+=sizes[i]; }
      }
      p=cend;
    }
    /* 시퀀스 */
    let nseq=u8[p++];
    if(nseq>=128){ if(nseq<255){ nseq=((nseq-128)<<8)+u8[p++]; } else { nseq=u8[p]+(u8[p+1]<<8)+0x7f00; p+=2; } }
    let li=0;
    if(nseq>0){
      const modes=u8[p++];
      const pick=(mode,key,def,maxSym)=>{
        if(mode===0) S[key]=def;
        else if(mode===1){ S[key]=rleFSE(u8[p]); p+=1; }
        else if(mode===2){ const t=readNCount(u8,p,end,maxSym); S[key]=buildFSE(t.norm,t.log); p+=t.size; }
        else if(!S[key]) err("no repeat table");
      };
      pick(modes>>6,"ll",DEF.ll,35); pick((modes>>4)&3,"of",DEF.of,31); pick((modes>>2)&3,"ml",DEF.ml,52);
      const br=new BackBits(u8,p,end), LL=S.ll, OF=S.of, ML=S.ml, rep=S.rep;
      let sl=br.read(LL.log), so=br.read(OF.log), sm=br.read(ML.log);
      for(let i=0;i<nseq;i++){
        const ofc=OF.sym[so], llc=LL.sym[sl], mlc=ML.sym[sm];
        let ofv=Math.pow(2,ofc)+br.read(ofc);
        const ml=ML_BASE[mlc]+br.read(ML_BITS[mlc]);
        const ll=LL_BASE[llc]+br.read(LL_BITS[llc]);
        let off;
        if(ofv>3){ off=ofv-3; rep[2]=rep[1]; rep[1]=rep[0]; rep[0]=off; }
        else { let idx=ofv-1; if(ll===0) idx++;
          if(idx===0) off=rep[0];
          else { off = idx===3 ? rep[0]-1 : rep[idx]; if(idx>1) rep[2]=rep[1]; rep[1]=rep[0]; rep[0]=off; } }
        for(let k=0;k<ll;k++) out.push(lits[li++]);
        let src=out.length-off; if(src<0) err("bad offset");
        for(let k=0;k<ml;k++) out.push(out[src+k]);
        if(i<nseq-1){ sl=LL.base[sl]+br.read(LL.nbits[sl]); sm=ML.base[sm]+br.read(ML.nbits[sm]); so=OF.base[so]+br.read(OF.nbits[so]); }
      }
    }
    while(li<lits.length) out.push(lits[li++]);
  }
  return {decompress};
})();

async function unzstd(u8){
  try { return ZSTD.decompress(u8); }
  catch(e){ console.error(e); throw new Error("새 형식 덱 파일을 풀지 못했어요. Anki에서 내보낼 때 '이전 Anki 버전 지원'을 체크하고 다시 올려보세요."); }
}

/* --- 작은 SQLite 읽기 전용 해석기 --- */
function sqliteReader(u8){
  if (new TextDecoder().decode(u8.subarray(0, 15)) !== "SQLite format 3") throw new Error("덱 데이터(SQLite)를 읽지 못했어요.");
  const dv = new DataView(u8.buffer, u8.byteOffset, u8.byteLength);
  let pageSize = dv.getUint16(16); if (pageSize === 1) pageSize = 65536;
  const usable = pageSize - u8[20], td = new TextDecoder();
  const pageOff = n => (n - 1) * pageSize;
  function varint(pos){
    let v = 0;
    for (let i = 0; i < 8; i++){ const b = u8[pos + i]; v = v * 128 + (b & 0x7f); if (!(b & 0x80)) return [v, pos + i + 1]; }
    return [v * 256 + u8[pos + 8], pos + 9];
  }
  function payload(pos, size, isIndex){
    const X = isIndex ? Math.floor((usable - 12) * 64 / 255) - 23 : usable - 35;
    if (size <= X) return u8.subarray(pos, pos + size);
    const M = Math.floor((usable - 12) * 32 / 255) - 23;
    let K = M + ((size - M) % (usable - 4)); const local = K <= X ? K : M;
    const out = new Uint8Array(size); out.set(u8.subarray(pos, pos + local));
    let got = local, next = dv.getUint32(pos + local);
    while (got < size && next){
      const o = pageOff(next), n = Math.min(usable - 4, size - got);
      out.set(u8.subarray(o + 4, o + 4 + n), got); got += n; next = dv.getUint32(o);
    }
    return out;
  }
  function record(p){
    const pv = new DataView(p.buffer, p.byteOffset, p.byteLength);
    let [hsize, pos] = (() => { let v = 0, i = 0; for (; i < 9; i++){ const b = p[i]; v = v * 128 + (b & 0x7f); if (!(b & 0x80)) break; } return [v, i + 1]; })();
    const types = [];
    while (pos < hsize){ let v = 0; for (let i = 0; i < 9; i++){ const b = p[pos++]; v = v * 128 + (b & 0x7f); if (!(b & 0x80)) break; } types.push(v); }
    let d = hsize; const vals = [];
    for (const t of types){
      if (t === 0){ vals.push(null); }
      else if (t >= 1 && t <= 6){
        const n = [0,1,2,3,4,6,8][t]; let v = 0;
        if (n === 8){ v = Number(pv.getBigInt64(d)); }
        else { for (let i = 0; i < n; i++) v = v * 256 + p[d + i]; if (p[d] & 0x80) v -= Math.pow(2, 8 * n); }
        vals.push(v); d += n;
      }
      else if (t === 7){ vals.push(pv.getFloat64(d)); d += 8; }
      else if (t === 8 || t === 9){ vals.push(t - 8); }
      else if (t >= 12){ const n = t % 2 ? (t - 13) / 2 : (t - 12) / 2; const bytes = p.subarray(d, d + n); vals.push(t % 2 ? td.decode(bytes) : bytes); d += n; }
    }
    return vals;
  }
  function* walk(page){
    const o = pageOff(page), h = page === 1 ? 100 : 0, type = u8[o + h];
    const cells = dv.getUint16(o + h + 3), interior = type === 2 || type === 5, hl = interior ? 12 : 8;
    for (let i = 0; i < cells; i++){
      let c = o + dv.getUint16(o + h + hl + i * 2);
      if (type === 13){ let size, rowid; [size, c] = varint(c); [rowid, c] = varint(c); const r = record(payload(c, size, false)); r.rowid = rowid; yield r; }
      else if (type === 5){ yield* walk(dv.getUint32(c)); }
      else if (type === 10){ let size; [size, c] = varint(c); yield record(payload(c, size, true)); }
      else if (type === 2){ const child = dv.getUint32(c); yield* walk(child); let size; [size, c] = varint(c + 4); yield record(payload(c, size, true)); }
    }
    if (interior) yield* walk(dv.getUint32(o + h + 8));
  }
  const master = [...walk(1)].map(r => ({type:r[0], name:r[1], root:r[3], sql:r[4]||""}));
  const cols = sql => { const m = sql.match(/\(([\s\S]*)\)/); return m ? m[1].split(/,(?![^(]*\))/).map(s => s.trim().split(/\s+/)[0].replace(/["`\[\]]/g,"")).filter(c => c && !/^(PRIMARY|UNIQUE|CHECK|FOREIGN|CONSTRAINT)$/i.test(c)) : []; };
  return {
    has: name => master.some(m => m.type === "table" && m.name === name),
    rows(name){
      const t = master.find(m => m.type === "table" && m.name === name); if (!t) return [];
      const names = cols(t.sql), noRowid = /without\s+rowid/i.test(t.sql);
      return [...walk(t.root)].map(r => { const o = {}; names.forEach((n, i) => o[n] = r[i]); if (!noRowid && names[0] && o[names[0]] === null) o[names[0]] = r.rowid; return o; });
    }
  };
}

/* --- 덱 패키지 → {decks:{id:path}, notetypes:{id:{name, fields}}, notes:[{id,guid,mid,flds,deck}]} --- */
APKG.read = async function(buf){
  const z = await unzip(buf);
  let db;
  if (z.names.includes("collection.anki21b")) db = await unzstd(await z.read("collection.anki21b"));
  else if (z.names.includes("collection.anki21")) db = await z.read("collection.anki21");
  else if (z.names.includes("collection.anki2")) db = await z.read("collection.anki2");
  else throw new Error("덱 데이터가 없는 파일이에요. Anki 덱 패키지(.apkg)인지 확인하세요.");
  const sq = sqliteReader(db);
  const decks = {}, notetypes = {};
  if (sq.has("notetypes")){          // 새 구조 (Anki 2.1.28+)
    sq.rows("decks").forEach(d => decks[d.id] = String(d.name).split("\x1f").join("::"));
    sq.rows("notetypes").forEach(n => notetypes[n.id] = {name: n.name, fields: []});
    sq.rows("fields").forEach(f => { if (notetypes[f.ntid]) notetypes[f.ntid].fields[f.ord] = f.name; });
  } else {                           // 옛 구조: col 표의 JSON
    const col = sq.rows("col")[0] || {};
    Object.values(JSON.parse(col.decks || "{}")).forEach(d => decks[d.id] = d.name);
    Object.values(JSON.parse(col.models || "{}")).forEach(m => notetypes[m.id] = {name: m.name, fields: m.flds.slice().sort((a,b)=>a.ord-b.ord).map(f => f.name)});
  }
  const noteDeck = {};
  sq.rows("cards").sort((a,b) => a.ord - b.ord).forEach(c => { if (!(c.nid in noteDeck)) noteDeck[c.nid] = c.odid ? c.odid : c.did; });
  const notes = sq.rows("notes").map(n => ({id:n.id, guid:n.guid, mid:n.mid, flds:String(n.flds).split("\x1f"), deck: decks[noteDeck[n.id]] || "(덱 없음)"}))
    .sort((a,b) => a.id - b.id);
  return {decks, notetypes, notes};
};

if (typeof module !== 'undefined') module.exports = {APKG};

/* ---- save_day.js ---- */
/* ============ DAY 묶기 · 저장 위치 정하기 (화면·저장소와 무관한 순수 함수) ============
   한 DAY = 단어 덱 경로의 마지막 덱(apkg) 또는 파일 하나(txt). DAY 가 다 정해지면 단어복습장 단어장 하나가 된다. */
const DAY_DONE = new Set(['picked', 'skipped', 'kept', 'none']);

const dayKeyOf = (w, file) => file.apkg ? w.deck : file.deckName;

function dayGroups(file){
  const m = new Map();
  file.words.forEach((w, k) => { const key = dayKeyOf(w, file); if (!m.has(key)) m.set(key, []); m.get(key).push(k); });
  return m;
}

/* 모두 정해졌고, 사용자가 이 DAY 에서 직접 바꾼 단어가 하나라도 있을 때만 (덱을 열기만 해서는 저장 안 함) */
const isDayReady = (idx, state, touched) => idx.every(k => DAY_DONE.has(state[k].status)) && idx.some(k => touched.has(k));

function dayPath(dayKey){
  const parts = String(dayKey || '').split('::').map(s => s.trim()).filter(Boolean);
  return parts.length > 1 ? parts : ['가져온 단어장', parts[0] || '단어장'];
}

const daySource = (sourceName, dayKey) => `${sourceName} › ${dayKey}`;

/* 어디에 저장할지: replace(같은 출처) · ambiguous(맨 위 폴더 이름이 여러 곳) · conflict(같은 이름, 다른 출처) · create */
function planSave({folders, decks, path, source, topFolderId}){
  const same = decks.find(d => d.pickerSource === source);
  if (same) return {kind: 'replace', deckId: same.id};
  const name = path[path.length - 1], dirs = path.slice(0, -1);
  let parentId = null, i = 0;
  if (dirs.length){
    let top;
    if (topFolderId != null) top = folders.find(f => f.id === topFolderId);
    else {
      const hits = folders.filter(f => f.name === dirs[0]);
      if (hits.length > 1) return {kind: 'ambiguous', candidates: hits.map(f => f.id)};
      top = hits[0];
    }
    if (top){
      parentId = top.id; i = 1;
      for (; i < dirs.length; i++){
        const child = folders.find(f => (f.parentId ?? null) === parentId && f.name === dirs[i]);
        if (!child) break;
        parentId = child.id;
      }
    }
  }
  const makeFolders = dirs.slice(i);
  if (!makeFolders.length){
    const clash = decks.find(d => d.folderId === parentId && d.name === name && d.pickerSource !== source);
    if (clash) return {kind: 'conflict', deckId: clash.id, folderId: parentId};
  }
  return {kind: 'create', parentId, makeFolders, name};
}

if (typeof module !== 'undefined') module.exports = {dayKeyOf, dayGroups, isDayReady, dayPath, daySource, planSave};

/* ---- dbstore.js ---- */
/* ============ 대본 DB 올리기 · 불러오기 ============
   sentences.js · toeic.js 를 JSON 조각(≤ 19MiB)으로 나눠 아티팩트 저장소(assets)에 올리고,
   조각 목록을 db 문서(data/users/<id>/pickerDb)에 적는다. 저장소 파일은 fetch 로만 읽는다(스크립트로 실행하지 않음).
   불러온 DB 는 그 PC 브라우저(IndexedDB)에 캐시해 다음엔 받지 않는다. */
const MAX_PART = 19 * 1024 * 1024;

function utf8Len(s){
  let n = 0;
  for (let i = 0; i < s.length; i++){
    const c = s.charCodeAt(i);
    if (c < 0x80) n += 1;
    else if (c < 0x800) n += 2;
    else if (c >= 0xd800 && c <= 0xdbff){ n += 4; i++; }
    else n += 3;
  }
  return n;
}
const codeError = (code, extra) => Object.assign(new Error(code), {code}, extra || {});

function stripJsWrapper(text, varName){
  const file = varName === 'SENTENCE_DB' ? 'sentences.js' : 'toeic.js';
  const t = String(text).replace(/^﻿/, '').trim();
  const head = 'window.' + varName + '=';
  if (!t.startsWith(head)) throw new Error(`${file} 형식이 아니에요`);
  try { return JSON.parse(t.slice(head.length).replace(/;\s*$/, '')); }
  catch (e) { throw new Error(`${file} 형식이 아니에요`); }
}

/* 조각 하나 = head + 항목들(쉼표로) + tail. 항목을 차례로 담다가 maxBytes 를 넘기 직전에 끊는다 */
function chunkItems(items, firstHead, head, tail, maxBytes){
  const out = []; let buf = [], size = 0, h = firstHead;
  const flush = () => { out.push(h + buf.join(',') + tail); buf = []; h = head; };
  size = utf8Len(h) + utf8Len(tail);
  for (const it of items){
    const s = JSON.stringify(it), b = utf8Len(s) + (buf.length ? 1 : 0);
    if (buf.length && size + b > maxBytes){ flush(); size = utf8Len(h) + utf8Len(tail); }
    buf.push(s); size += utf8Len(s) + (buf.length > 1 ? 1 : 0);
  }
  if (buf.length || !out.length) flush();
  return out;
}
const chunkSentences = (db, maxBytes) => chunkItems(db.rows, '{"sources":' + JSON.stringify(db.sources) + ',"rows":[', '{"rows":[', ']}', maxBytes);
const chunkArray = (arr, maxBytes) => chunkItems(arr, '[', '[', ']', maxBytes);

async function deleteAll(assets, list){ for (const p of list) { try { await assets.delete(p.id); } catch (e) {} } }

/* pendingRef(있으면): 올리는 동안 이번에 올린 조각 id 를 적어 두는 문서. 창이 닫히거나 멈춰 목록 문서까지 못 가면
   다음 올리기 때 거기 적힌 조각만 지운다 (저장소 전체를 훑어 지우지 않음 — 다른 편집자의 파일일 수 있으므로). */
async function uploadDb({assets, indexRef, pendingRef, sentencesText, toeicText, confirmDeleteOld, onProgress, maxPart = MAX_PART}){
  const db = stripJsWrapper(sentencesText, 'SENTENCE_DB'), toeic = stripJsWrapper(toeicText, 'TOEIC_DB');
  if (!db || !Array.isArray(db.sources) || !Array.isArray(db.rows)) throw new Error('sentences.js 형식이 아니에요');
  if (!Array.isArray(toeic)) throw new Error('toeic.js 형식이 아니에요');
  const sParts = chunkSentences(db, maxPart), tParts = chunkArray(toeic, maxPart);
  const all = [...sParts.map(p => ['s', p]), ...tParts.map(p => ['t', p])];
  const need = all.reduce((n, [, p]) => n + utf8Len(p), 0);

  const snap = await indexRef.get();
  let old = snap.exists ? snap.data() : null;
  const prevVersion = (old && old.version) || 0;
  const oldList = old ? [...(old.sentences || []), ...(old.toeic || [])] : [];
  const oldBytes = oldList.reduce((n, p) => n + (p.bytes || 0), 0);
  if (pendingRef){                                       // 지난번에 끝나지 못한 올리기의 조각 치우기
    const ps = await pendingRef.get(), keep = new Set(oldList.map(p => p.id));
    const left = ps.exists ? ((ps.data() || {}).ids || []).filter(id => !keep.has(id)) : [];
    if (left.length) await deleteAll(assets, left.map(id => ({id})));
    if (ps.exists) await pendingRef.delete();
  }
  const {usage} = await assets.list();
  const free = usage.maxBytes - usage.bytes, freeFiles = usage.maxFiles - usage.files;
  if (need > free || all.length > freeFiles){
    if (need <= free + oldBytes && all.length <= freeFiles + oldList.length){
      if (!(await confirmDeleteOld(need, free))) throw codeError('cancelled');
      await deleteAll(assets, oldList);
      await indexRef.delete();
      old = null;
    } else throw codeError('too_big', {needBytes: need, maxBytes: usage.maxBytes, overBytes: need - (free + oldBytes)});
  }

  const up = {s: [], t: []};
  let index;
  try {
    for (let i = 0; i < all.length; i++){
      const [kind, part] = all[i];
      const r = await assets.upload(new Blob([part], {type: 'application/json'}));
      up[kind].push({id: r.id, bytes: r.sizeBytes || utf8Len(part)});
      if (pendingRef) await pendingRef.set({ids: [...up.s, ...up.t].map(p => p.id)});
      if (onProgress) onProgress(i + 1, all.length);
    }
    index = {version: Math.max(Date.now(), prevVersion + 1), sentences: up.s, toeic: up.t,   // 같은 밀리초에 다시 올려도 옛 캐시와 겹치지 않게
      works: new Set(db.sources.map(s => s[0])).size, rows: db.rows.length, toeicCount: toeic.length, uploadedAt: Date.now()};
    await indexRef.set(index);
  } catch (e) {
    await deleteAll(assets, [...up.s, ...up.t]);       // 이번에 올린 것만 치우고 옛 목록은 그대로 (목록 문서 쓰기 실패도)
    if (pendingRef) { try { await pendingRef.delete(); } catch (_) {} }
    throw e;
  }
  if (pendingRef) { try { await pendingRef.delete(); } catch (_) {} }
  if (old) await deleteAll(assets, oldList);
  return index;
}

async function loadDb({indexRef, fetchText, cache}){
  const snap = await indexRef.get();
  if (!snap.exists) return null;
  const index = snap.data();
  const c = await cache.get().catch(() => null);
  if (c && c.version === index.version) return {SENTENCE_DB: c.SENTENCE_DB, TOEIC_DB: c.TOEIC_DB, index};
  let sources = [], rows = [], toeic = [];
  for (const p of index.sentences){
    const o = JSON.parse(await fetchText(p.id));
    if (o.sources) sources = o.sources;
    rows = rows.concat(o.rows);
  }
  for (const p of index.toeic) toeic = toeic.concat(JSON.parse(await fetchText(p.id)));
  const SENTENCE_DB = {sources, rows};
  await cache.put({version: index.version, SENTENCE_DB, TOEIC_DB: toeic}).catch(() => {});
  return {SENTENCE_DB, TOEIC_DB: toeic, index};
}

/* 저장소 파일 읽기 (브라우저) */
async function blobText(id){
  const r = await fetch('/_blob/' + id);
  if (!r.ok) throw new Error('대본 DB 조각을 받지 못했어요 (' + r.status + ')');
  return r.text();
}

/* 그 PC 브라우저 캐시 — 실패하면 캐시 없이 동작 */
function idbCache(){
  const open = () => new Promise((ok, no) => {
    const r = indexedDB.open('voca-picker-cache', 1);
    r.onupgradeneeded = () => r.result.createObjectStore('db');
    r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error);
  });
  const run = (mode, fn) => open().then(d => new Promise((ok, no) => {
    const t = d.transaction('db', mode), req = fn(t.objectStore('db'));
    t.oncomplete = () => { ok(req.result); d.close(); }; t.onerror = () => { no(t.error); d.close(); };
  }));
  return {
    get: () => run('readonly', s => s.get('current')).then(v => v || null).catch(() => null),
    put: v => run('readwrite', s => s.put(v, 'current')).then(() => {}).catch(() => {}),
  };
}

if (typeof module !== 'undefined') module.exports = {MAX_PART, utf8Len, stripJsWrapper, chunkSentences, chunkArray, uploadDb, loadDb, blobText, idbCache};

/* ---- ai.js ---- */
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

/* ---- direct_input.js ---- */
// 예문고르기 "직접 입력": 글 나누기 · 날짜 제목 · 단어 합치기 (순수 함수)
const DIRECT_FOLDER = '내가 찾은 단어';
const DIRECT_SOURCE = '직접 입력';

const directKey = w => String(w == null ? '' : w).trim().toLowerCase();
const directEsc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const directFlat = s => String(s == null ? '' : s).replace(/[\t\r\n]+/g, ' ').trim();

// 한 줄을 [단어, 뜻] 으로. Tab 이 있으면 Tab(나머지 칸은 버림), 없으면 첫 나눔표 -, –, — (앞이나 뒤 한쪽이라도 띄어 쓴 것.
// well-known · e-mail 처럼 양쪽이 글자인 단어 속 하이픈과 make a point of -ing 의 자리표시 -ing 는 나누지 않는다).
function directSplit(line) {
  if (line.includes('\t')) { const c = line.split('\t'); return [c[0].trim(), (c[1] || '').trim()]; }
  const m = /\s+[-–—](?!ing\b)\s*|\s*[-–—]\s+/.exec(line);
  if (!m) return [line.trim(), ''];
  return [line.slice(0, m.index).trim(), line.slice(m.index + m[0].length).trim()];
}

function parseDirectInput(text) {
  const items = [], missing = [], dups = [], seen = new Set();
  String(text == null ? '' : text).split(/\r\n|\r|\n/).forEach((line, i) => {
    const t = line.trim();
    if (!t || t.startsWith('#')) return;        // 빈 줄 · # 줄(Anki 내보내기 머리줄 #separator:tab 등)은 건너뜀
    const [word, meaning] = directSplit(line);
    if (!word) { missing.push(i + 1); return; }  // 단어만 적은 줄은 뜻을 빈 채로 — 열면 AI가 찾아 채운다(fillMeanings)
    const k = directKey(word);
    if (seen.has(k)) { if (!dups.includes(k)) dups.push(k); return; }
    seen.add(k);
    items.push({word, meaning, line: i + 1});
  });
  return {items, missing, dups};
}

const directTwo = n => String(n).padStart(2, '0');
function directTitle(date) {
  return directTwo(date.getFullYear() % 100) + '.' + directTwo(date.getMonth() + 1) + '.' + directTwo(date.getDate()) + '.';
}
const directDayKey = date => DIRECT_FOLDER + '::' + directTitle(date);

const itemsToTsv = items => items.map(it => directEsc(directFlat(it.word)) + '\t' + directEsc(directFlat(it.meaning))).join('\n');

// 있던 순서를 지키고, 같은 단어는 그 자리에서 새 것으로 바꾸고, 새 단어는 끝에 붙인다. 입력은 바꾸지 않는다.
function mergeDeckWords(oldWords, newWords) {
  const out = [], at = new Map();
  for (const w of [...oldWords, ...newWords]) {
    const k = directKey(w.word);
    if (at.has(k)) out[at.get(k)] = w;
    else { at.set(k, out.length); out.push(w); }
  }
  return out;
}

// 끝난 직접 입력 세션의 진행 기록 키만 골라낸다: `anki-example-picker:direct:<at>` 중 지금(keepAt) 것이 아닌 것.
// 임시 글(direct-draft)·파일 세션·auto·fold 키는 접두사가 달라 걸리지 않는다.
const DIRECT_SESSION_PREFIX = 'anki-example-picker:direct:';
const directSessionKey = at => DIRECT_SESSION_PREFIX + at;      // 세션(at = 처음 시작한 시각) 진행 기록의 전체 localStorage 키
const directStaleKeys = (keys, keepAt) => keys.filter(k => k.startsWith(DIRECT_SESSION_PREFIX) && k !== directSessionKey(keepAt));

// 시작한 뒤 글을 고쳤을 때 고르던 진행(saved = {state, cur, deck, notetype, touched})을 새 글의 단어 순서로 옮긴다.
// 같은 단어(대소문자 무시, 뜻은 안 봄)는 옛 상태 그대로, 새 단어 자리는 null, 지운 단어는 버린다.
// 진행이 옛 글과 맞지 않거나 겹치는 단어가 하나도 없으면 null(새 세션). 입력은 바꾸지 않는다.
function remapDirectProgress(oldItems, newItems, saved) {
  if (!saved || !Array.isArray(saved.state) || saved.state.length !== oldItems.length) return null;
  const was = new Map(oldItems.map((it, i) => [directKey(it.word), i]));
  const from = newItems.map(it => was.has(directKey(it.word)) ? was.get(directKey(it.word)) : -1);
  if (!from.some(i => i >= 0)) return null;
  const touchedOld = new Set(Array.isArray(saved.touched) ? saved.touched : []);
  const state = from.map(i => i >= 0 ? saved.state[i] : null);
  const touched = from.map((i, j) => i >= 0 && touchedOld.has(i) ? j : -1).filter(j => j >= 0);
  let cur = typeof saved.cur === 'number' ? from.indexOf(saved.cur) : -1;
  if (cur < 0) cur = state.indexOf(null);
  if (cur < 0) cur = 0;
  return {state, cur, deck: saved.deck, notetype: saved.notetype, touched};
}

if (typeof module !== 'undefined') module.exports = {DIRECT_FOLDER, DIRECT_SOURCE, parseDirectInput, directTitle, directDayKey, itemsToTsv, mergeDeckWords, directStaleKeys, directSessionKey, remapDirectProgress};

/* ---- export_md.js ---- */
// 예문고르기 "MD 파일 내려받기": 단어 · 뜻 · 예문 · 예문 해석을 단어별로 묶은 마크다운 (순수 함수)
// 값은 Anki 내보내기와 같은 필드 HTML(<b> 강조 · 품사 꼬리표 · <br> · &amp; 등)을 받아 마크다운 글자로 바꾼다.
// 예문고르기.html 에도 같은 코드가 들어 있다 — 고치면 둘 다 고친다.

const MD_ENTITY = {amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' '};
const mdUnescapeHtml = s => s.replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (m, e) => {
  if (e[0] !== '#') return MD_ENTITY[e.toLowerCase()] ?? m;
  const n = /^#x/i.test(e) ? parseInt(e.slice(2), 16) : parseInt(e.slice(1), 10);
  return n > 0 && n <= 0x10ffff ? String.fromCodePoint(n) : m;
});
// 글자 속 마크다운 기호가 서식으로 읽히지 않게: \ * _ ` 와 태그처럼 보이는 <
const mdEscapeText = s => s.replace(/[\\*_`]/g, '\\$&').replace(/<(?=[A-Za-z\/!?])/g, '\\<');
// 줄 맨 앞이 목록·제목·인용으로 읽히지 않게 (자막의 "- Where?" 같은 줄)
const mdEscapeLineStart = s => s.replace(/^([-+#]\s|>)/, '\\$1').replace(/^(\d+)([.)]\s)/, '$1\\$2');

// 필드 HTML → 마크다운 줄 목록. <b>·<strong> → **굵게**, 품사 꼬리표 → [품사], <br>·<div>·<p>·<li> → 줄 나눔, 소리 태그·그 밖 태그는 뺀다
function mdLines(html) {
  const src = String(html == null ? '' : html).replace(/\[sound:[^\]]*\]/gi, ' ');
  let out = '', bold = '', boldDepth = 0;
  const spans = [];                                   // 열린 span 마다 품사 꼬리표인지
  const put = t => { if (boldDepth) bold += t; else out += t; };
  const flushBold = () => {                           // 굵게 앞뒤 공백은 ** 밖으로(안쪽에 있으면 굵게로 읽히지 않음), 빈 굵게는 버림
    out += bold.split('\n').map(x => { const m = /^(\s*)([\s\S]*?)(\s*)$/.exec(x); return m[1] + (m[2] ? `**${m[2]}**` : '') + m[3]; }).join('\n');
    bold = '';
  };
  for (const m of src.matchAll(/<(\/?)([a-z][a-z0-9]*)([^>]*)>|<!-{2}[\s\S]*?-{2}>|([^<]+|<)/gi)) {
    if (m[4] != null) {
      const t = mdEscapeText(mdUnescapeHtml(m[4]));
      if (spans.includes(true)) { if (t.trim()) put(`[${t.trim()}] `); }
      else put(t);
      continue;
    }
    if (!m[2]) continue;                              // HTML 주석
    const close = m[1] === '/', tag = m[2].toLowerCase();
    if (tag === 'b' || tag === 'strong') {
      if (!close) boldDepth++;
      else if (boldDepth && !--boldDepth) flushBold();
    } else if (tag === 'br' || tag === 'div' || tag === 'p' || tag === 'li') put('\n');
    else if (tag === 'span') { if (!close) spans.push(/class\s*=\s*["'][^"']*\bpos\b/i.test(m[3])); else spans.pop(); }
  }
  if (boldDepth) flushBold();
  return out.split('\n').map(x => x.replace(/\s+/g, ' ').trim()).filter(Boolean);
}

// Anki 덱 이름 → 제목: 하위 덱 :: 는 ›
const mdTitle = deck => String(deck == null ? '' : deck).split('::').map(x => x.trim()).filter(Boolean).join(' › ');

// rows: [{word, meaning, example, translation, example2?, translation2?, source?}] (필드 HTML) → 마크다운 글. 둘째 예문이 있으면 둘째 인용 블록이 하나 더 붙고,
// 출처(해리포터 1권 등)가 있으면 맨 뒤에 **출처** 줄
// 예문 + 해석 → '> ' 인용 줄 목록 (해석이 있으면 사이에 빈 인용 줄)
const mdQuote = (example, translation) => {
  const ex = mdLines(example).map(mdEscapeLineStart), tr = mdLines(translation).map(mdEscapeLineStart);
  return [...ex, ...(ex.length && tr.length ? [''] : []), ...tr].map(x => x ? '> ' + x : '>');
};
function buildMarkdown(title, rows) {
  const out = [];
  const t = mdTitle(title);
  if (t) out.push('# ' + mdEscapeText(t), '');
  (rows || []).forEach(r => {
    out.push('## ' + (mdLines(r.word).join(' ') || '(단어 없음)'), '');
    const meaning = mdLines(r.meaning).join(' · ');
    if (meaning) out.push('**뜻** ' + meaning, '');
    for (const quote of [mdQuote(r.example, r.translation), mdQuote(r.example2, r.translation2)]) if (quote.length) out.push(...quote, '');
    const source = mdLines(r.source).join(' ');
    if (source) out.push('**출처** ' + source, '');
  });
  return out.join('\n');
}

// ---- 거꾸로: buildMarkdown 이 만든 글 → {deck, rows: [{word, senses: [{pos, text}], example, translation, example2, translation2, source}]}
// deck 은 Anki 이름(› → ::), 예문·해석은 필드 HTML(굵게 → <b>, 여러 줄 → <br>)
const mdEscHtml = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
// \X 이스케이프를 풀고 ** 굵게 경계로 나눈 조각들 [{t, bold}]
function mdPieces(s) {
  const parts = [];
  let cur = '', bold = false;
  for (let i = 0; i < s.length; i++) {
    if (s[i] === '\\' && i + 1 < s.length) { cur += s[++i]; continue; }
    if (s[i] === '*' && s[i + 1] === '*') { parts.push({t: cur, bold}); cur = ''; bold = !bold; i++; continue; }
    cur += s[i];
  }
  parts.push({t: cur, bold});
  return parts;
}
const mdPlain = s => mdPieces(s).map(p => p.t).join('').trim();
const mdHtml = s => mdPieces(s).map(p => !p.t ? '' : p.bold ? `<b>${mdEscHtml(p.t)}</b>` : mdEscHtml(p.t)).join('').trim();

// 인용 블록 하나(줄 목록) → 예문·해석: 빈 > 줄 앞은 예문, 뒤는 해석
const mdQuoteFields = q => {
  const gap = q ? q.indexOf('') : -1, ex = !q ? [] : gap < 0 ? q : q.slice(0, gap), tr = gap < 0 ? [] : q.slice(gap + 1);
  return {example: ex.filter(Boolean).map(mdHtml).join('<br>'), translation: tr.filter(Boolean).map(mdHtml).join('<br>')};
};
// 둘째 인용 블록(둘째 예문)은 example2 · translation2 로
function parseMarkdown(text) {
  let deck = '', cur = null, open = false;
  const rows = [];
  const finish = () => {
    if (!cur || !cur.word || cur.word === '(단어 없음)') return;
    const a = mdQuoteFields(cur.quotes[0]), b = mdQuoteFields(cur.quotes[1]);
    rows.push({word: cur.word, senses: cur.senses, example: a.example, translation: a.translation, example2: b.example, translation2: b.translation, source: cur.source});
  };
  for (const raw of String(text == null ? '' : text).replace(/^﻿/, '').split(/\r?\n/)) {
    const line = raw.trim();
    const quote = line === '>' || line.startsWith('> ');
    if (!quote) open = false;                                // 인용 밖의 줄(빈 줄 등)이 오면 블록이 끝난다
    if (!cur && !deck && line.startsWith('# ')) { deck = mdPlain(line.slice(2)).split('›').map(x => x.trim()).filter(Boolean).join('::'); continue; }
    if (line.startsWith('## ')) { finish(); cur = {word: mdPlain(line.slice(3)), senses: [], quotes: [], source: ''}; continue; }
    if (!cur) continue;
    if (line.startsWith('**뜻**')) {
      cur.senses = line.slice(6).split(' · ').map(s => {
        const m = /^\[([^\]]+)\]\s*(.*)$/.exec(s.trim());
        return {pos: m ? mdPlain(m[1]) : '', text: mdPlain(m ? m[2] : s)};
      }).filter(s => s.text);
    } else if (line.startsWith('**출처**')) cur.source = mdEscHtml(mdPlain(line.slice(6)));
    else if (quote) {
      if (!open) { cur.quotes.push([]); open = true; }
      cur.quotes[cur.quotes.length - 1].push(line.slice(2).trim());
    }
  }
  finish();
  return {deck, rows};
}

if (typeof module !== 'undefined') module.exports = {mdLines, mdTitle, buildMarkdown, parseMarkdown};

/* ---- word_pattern.js ---- */
/* ============ 단어 → 검색 패턴 (순수 함수) ============
   단어 속 자리표시는 빈칸으로 읽는다: A·B·C·sb·sth·someone·somebody·something → 아무 말 1~6 단어,
   one's → 소유격, oneself → 재귀대명사, -ing·~ing → ~ing 로 끝나는 낱말(앞에 not·never 가 와도 됨),
   맨 끝의 to do → to + 아무 낱말 하나. 소문자 a 는 관사 그대로. */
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
/* be 는 규칙 활용(bed·beer 같은 엉뚱한 꼴)을 만들지 않고 이것만: I'm · he's · they're · wasn't 같은 줄임꼴까지 */
const BE_FORMS = ["be","am","is","are","was","were","been","being","'m","'s","'re","’m","’s","’re",
"isn't","aren't","wasn't","weren't","isn’t","aren’t","wasn’t","weren’t"];
function formsOf(w){
  if (w === "be") return BE_FORMS.slice();
  const f =new Set([w, w+"s", w+"es", w+"d", w+"ed", w+"ing", w+"er"]);
  if (w.endsWith("e")) { const b=w.slice(0,-1); f.add(b+"ed"); f.add(b+"ing"); }
  if (/[^aeiou]y$/.test(w)) { const b=w.slice(0,-1); f.add(b+"ies"); f.add(b+"ied"); }
  if (/[^aeiou][aeiou][bdgklmnprt]$/.test(w)) { const l=w.slice(-1); f.add(w+l+"ed"); f.add(w+l+"ing"); }
  if (w.endsWith("ize")) { const b=w.slice(0,-3)+"ise"; [b, b+"s", b+"d", b.slice(0,-1)+"ing"].forEach(x=>f.add(x)); }
  (IRREG[w]||[]).forEach(x=>f.add(x));
  return [...f];
}
/* 자리표시 낱말 → 정규식 조각 (자리표시가 아니면 null). 대문자 판정 때문에 소문자로 바꾸기 전 낱말(toks)을 받는다.
   A·B·C 는 세 낱말 이상이고 대문자로만 쓴 단어가 아닐 때, 맨 앞이면 다른 A·B·C 도 있을 때만 (A lot of · Plan B · TAKE A BREAK 는 글자 그대로).
   someone·somebody·something 은 맨 앞이 아닐 때만 (someone · something of a 는 글자 그대로) */
const LETTER = /^[ABC]$/;
function slotOf(tok, n, toks){
  const any = "(?:[\\w'’-]+\\s+){0,5}?[\\w'’-]+";
  if (tok === "sb" || tok === "sth") return any;
  if (LETTER.test(tok) && toks.length >= 3 && /[a-z]/.test(toks.join(" ")) && (n > 0 || toks.slice(1).some(x => LETTER.test(x)))) return any;
  if (n > 0 && /^(?:someone|somebody|something)$/.test(tok)) return any;
  const t = tok.toLowerCase().replace(/’/g, "'");
  if (t === "one's") return "(?:my|your|his|her|its|our|their|one['’]s|[\\w-]+['’]s)";
  if (t === "oneself") return "(?:myself|yourself|himself|herself|itself|ourselves|yourselves|themselves|oneself)";
  if (t === "-ing") return "(?:(?:not|never)\\s+)?[a-z]+ing";    // make a point of never interfering
  if (t === "do" && n > 0 && n === toks.length - 1 && toks[n-1].toLowerCase() === "to") return "[a-z][\\w'’-]*";   // have permission to do → to keep · to approach
  return null;
}
function patternOf(word){
  const toks = deaccent(word).replace(/\([^)]*\)/g," ").replace(/[~∼]ing\b/gi,"-ing").replace(/[~∼]/g," ").trim().split(/\s+/).filter(Boolean);
  if (!toks.length) return null;
  const parts = toks.map((t, n) => {
    const slot = slotOf(t, n, toks);
    if (slot) return slot;
    const w = t.toLowerCase();
    return n === 0 ? "(?:" + formsOf(w).sort((a,b)=>b.length-a.length).map(reEsc).join("|") + ")" : reEsc(w);   // 첫 낱말은 활용형까지
  });
  return new RegExp("\\b" + parts.join("\\s+") + "\\b", "i");
}

if (typeof module !== 'undefined') module.exports = {deaccent, IRREG, reEsc, cleanWord, formsOf, patternOf};

/* ---- picker_app.js ---- */
/* ============ 예문 고르기 — 단어복습장 안의 PC·태블릿 작업 화면 ============
   단어복습장이 넓은 화면의 + 메뉴에서 이 파일을 불러와 VocaPicker.open(host) 를 부른다.
   host = {Store, parseAnkiExport, use(name) -> Promise<namespace|null>, getPicStore() -> 뜻 그림 저장소|null, onClose() -> Promise}
   열려 있는 동안 단어복습장 창(.app-root)은 숨기고 이 화면이 페이지 스크롤을 쓴다.
   화면·동작은 로컬 예문고르기.html(2026-11-12)에서 옮겨 왔다. 바뀐 점: 대본 DB 는 아티팩트 저장소에서,
   AI 는 Upstage 대신 Claude(sample), 내려받기는 downloads 기능, 묻는 창은 confirm() 대신 화면 안 창. */
const VocaPicker = (() => {
let root = null, host = null, booted = false;
let sample = null, aiDenied = null, dbApi = null, uid = null, assetsApi = null, downloadsApi = null, dbIndex = null;
const cache = idbCache();
const $ = id => document.getElementById('pk-' + id);        // 단어복습장 쪽 id 와 겹치지 않게 모든 id 는 pk- 로 시작
const aiReady = () => !!sample && !aiDenied;

const MARKUP = `
<a class="skip-link" href="#pk-panel">후보 문장으로 건너뛰기</a>
<header class="bar">
  <h1>예문 고르기</h1>
  <span class="file" id="pk-fileName"></span>
  <span class="spacer"></span>
  <span class="progress" id="pk-progress" hidden></span>
  <button class="btn" id="pk-btnNew" hidden>다른 파일 열기</button>
  <button class="btn" id="pk-btnExport" hidden>Anki 파일 내려받기</button>
  <button class="btn" id="pk-btnExportMd" hidden>MD 파일 내려받기</button>
  <button class="btn primary" id="pk-btnClose">단어복습장으로</button>
</header>

<section class="start" id="pk-start">
  <div class="drop" id="pk-dbUp" hidden>
    <div class="win"><i></i><i></i><i></i>SENTENCES.JS</div>
    <div class="inner">
      <h2>대본 DB를 올려 주세요</h2>
      <p>sentences.js 와 toeic.js 를 함께 끌어다 놓거나 골라 주세요. 한 번 올리면 어느 PC·아이패드에서든 바로 써요.</p>
      <div class="dbup-actions"><button class="btn primary" id="pk-dbPick">파일 고르기</button><button class="btn" id="pk-dbCancel" hidden>취소</button></div>
      <input type="file" id="pk-dbInput" accept=".js" multiple hidden>
      <p class="space" id="pk-dbSpace"></p>
      <p class="warn">올린 대본은 이 단어복습장을 공유받은 사람도 볼 수 있어요.</p>
      <div class="ai-prog" id="pk-dbProg" role="status"></div>
    </div>
  </div>
  <div class="drop" id="pk-drop" hidden>
    <div class="win"><i></i><i></i><i></i>WORDLIST.TXT</div>
    <div class="inner">
      <h2>단어장 파일을 올려 주세요</h2>
      <p>Anki 덱 패키지(.apkg)나 내보낸 txt·md 파일을 끌어다 놓거나 직접 선택하세요.</p>
      <button class="btn primary" id="pk-btnPick">파일 선택</button>
      <input type="file" id="pk-fileInput" accept=".apkg,.txt,.tsv,.csv,.md" hidden>
    </div>
  </div>
  <div class="drop direct" id="pk-direct">
    <div class="win"><i></i><i></i><i></i>MY WORDS</div>
    <div class="inner">
      <h2 id="pk-directTitle">공부하다 찾은 단어 넣기</h2>
      <p>한 줄에 하나씩 <b>단어</b>만, 또는 <b>단어 - 뜻</b> 으로 적어 주세요. 뜻을 안 적으면 AI가 찾아 채워요.</p>
      <textarea id="pk-directText" rows="6" placeholder="resilient&#10;put off - 미루다" aria-labelledby="pk-directTitle" autocapitalize="none" autocomplete="off" autocorrect="off" spellcheck="false"></textarea>
      <p id="pk-directStatus" role="status"></p>
      <button class="btn primary" id="pk-directStart">예문 고르기 시작</button>
    </div>
  </div>
  <div class="dbstate" id="pk-dbState" role="status"></div>
  <div class="drop" id="pk-picsEntry">
    <div class="win"><i></i><i></i><i></i>PICTURES</div>
    <div class="inner">
      <div class="pics-intro">
        <h2>뜻 그림 보기</h2>
        <p>Claude가 그린 뜻 그림을 모아 봐요. 마음에 안 드는 그림은 다시 그려 달라고 하고, 단어장에서 그림이 없는 단어는 한 번에 요청해요.</p>
        <p class="pics-note" id="pk-picsNote" hidden>claude.ai 에 로그인한 단어복습장에서 열어야 그림을 볼 수 있어요.</p>
      </div>
      <button class="btn" id="pk-picsOpen">그림 보기</button>
    </div>
  </div>
  <div class="drop deckpick" id="pk-deckPick" hidden>
    <div class="win"><i></i><i></i><i></i><span id="pk-deckPickName">DECK.APKG</span></div>
    <div class="dp-body">
      <h2>덱을 골라주세요</h2>
      <p>고른 덱과 그 아래 하위 덱의 단어로 예문을 골라요. 숫자는 <b>노트 수 · 예문 있는 노트 수</b>예요.</p>
      <ul class="dtree" id="pk-deckTree"></ul>
      <div class="dp-actions"><button class="btn" id="pk-btnOtherFile">다른 파일 올리기</button></div>
    </div>
  </div>
</section>

<section class="picsview" id="pk-picsView" hidden aria-labelledby="pk-picsHead">
  <div class="drop pics-head">
    <div class="win"><i></i><i></i><i></i>PICTURES</div>
    <div class="inner">
      <h2 id="pk-picsHead">뜻 그림 보기</h2>
      <select id="pk-picsWhich" aria-label="볼 그림"><option value="recent">최근 그린 그림</option></select>
      <button class="btn primary" id="pk-picsFill" disabled>단어장 그림 채우기</button>
      <span class="pic-run" id="pk-picsFillRun" role="status" hidden><span></span><button class="btn" id="pk-picsFillStop">멈추기</button></span>
      <span class="grow"></span>
      <button class="btn" id="pk-picsBack">처음 화면으로</button>
    </div>
  </div>
  <p class="pics-state" id="pk-picsState" role="status"></p>
  <ul class="pics-list" id="pk-picsList" aria-labelledby="pk-picsHead" aria-busy="false"></ul>
</section>

<div class="work" id="pk-work" hidden>
  <aside class="side">
    <div class="day-pics" id="pk-dayPics" hidden>
      <button class="btn primary wide sm" id="pk-dayPicsGo"></button>
      <div class="pic-run" id="pk-dayPicsRun" role="status" hidden><span></span><button class="btn" id="pk-dayPicsStop">멈추기</button></div>
    </div>
    <details class="fold" data-fold="deck" open>
      <summary>덱 설정</summary>
      <div class="fold-body">
        <div id="pk-deckRows">
          <div class="row"><label for="pk-deck">덱</label><input id="pk-deck"></div>
          <div class="row"><label for="pk-notetype">노트 유형</label><input id="pk-notetype"></div>
        </div>
        <div class="deck-info" id="pk-deckInfo" hidden></div>
        <button class="btn wide sm" id="pk-btnDeckAgain" hidden>다른 덱 고르기</button>
      </div>
    </details>
    <details class="fold words-fold" data-fold="words" open>
      <summary>단어 목록 <span class="sum-n" id="pk-wordCount"></span></summary>
      <ul class="words" id="pk-wordList"></ul>
      <div class="legend">
        <span><i class="dot picked"></i>선택함</span>
        <span><i class="dot skipped"></i>건너뜀</span>
        <span><i class="dot kept"></i>기존 예문</span>
        <span><i class="dot none"></i>예문 없음</span>
        <span><i class="dot"></i>아직</span>
      </div>
    </details>
    <details class="fold" data-fold="ai" open>
      <summary>AI 추천</summary>
      <div class="fold-body">
        <button class="btn primary wide sm" id="pk-btnAiAll" style="margin-top:0">전체 추천</button>
        <label class="chk"><input type="checkbox" id="pk-aiAuto" checked><span>단어를 열면 자동으로 찾기</span></label>
        <div class="ai-prog" id="pk-aiProg" role="status"></div>
      </div>
    </details>
    <details class="fold" data-fold="toeic" open>
      <summary>노랭이 예문 <span class="sum-n" id="pk-toeicCount"></span></summary>
      <div class="fold-body">
        <button class="btn primary wide sm" id="pk-btnToeicAll" style="margin-top:0">한 번에 채우기</button>
        <div class="ai-prog" id="pk-toeicState"></div>
      </div>
    </details>
    <details class="fold" data-fold="db">
      <summary>대본 DB</summary>
      <div class="fold-body">
        <div class="deck-info" id="pk-dbInfo"></div>
        <button class="btn wide sm" id="pk-btnDbAgain">DB 다시 올리기</button>
      </div>
    </details>
  </aside>

  <section class="main-card word-pane" id="pk-wordPane" aria-label="지금 단어"></section>
  <main class="cands" id="pk-panel" tabindex="-1" aria-label="후보 문장"></main>
</div>

<dialog class="guide" id="pk-guide">
  <div class="win"><i></i><i></i><i></i><span>ANKI에 올리기</span></div>
  <div class="g-body">
    <h2>파일을 내려받았어요</h2>
    <p class="g-file"><b id="pk-gName"></b><br><span id="pk-gSummary"></span></p>
    <ol>
      <li><b>백업</b> · Anki에서 파일 → 백업 생성</li>
      <li><b>가져오기</b> · 파일 → 가져오기 → 방금 받은 파일 선택</li>
      <li><b>확인</b> · 노트 유형이 <b id="pk-gNotetype"></b>인지 보고, <b>기존 노트</b>를 <b>업데이트</b>로 바꾸기</li>
      <li><b>가져오기</b> 누르기 · 결과에 <b>업데이트됨</b>만 나오면 끝</li>
    </ol>
    <p class="g-note g-warn" id="pk-gWarn" hidden></p>
    <p class="g-note">파일에 카드마다 고유 번호(GUID)가 들어 있어서, 단어가 같아도 정확히 그 카드만 바뀌어요. 필드 순서도 노트 유형과 같게 맞춰져 있어서 필드 연결은 따로 안 건드려도 돼요.</p>
    <div class="g-actions"><button class="btn primary" id="pk-gClose">확인</button></div>
  </div>
</dialog>

<div class="ask" id="pk-ask" hidden role="dialog" aria-modal="true" aria-labelledby="pk-askTitle">
  <div class="ask-dim"></div>
  <div class="ask-box guide">
    <div class="win"><i></i><i></i><i></i><span>QUESTION</span></div>
    <div class="g-body">
      <h2 id="pk-askTitle"></h2>
      <p class="g-file" id="pk-askMsg"></p>
      <div class="ask-list" id="pk-askList"></div>
      <div class="g-actions" id="pk-askBtns"></div>
    </div>
  </div>
</div>
<div class="toast" id="pk-toast" role="status"></div>`;

/* 화면 안 묻는 창 (아티팩트 안에서는 confirm() 이 막힐 수 있음).
   buttons: [[값, 글자, 'primary'?]], list: [[값, 글자]] (고르는 줄 — 누르면 그 값). Esc·바깥 = null */
let askChain = Promise.resolve();
function askChoice(opts){                 // 한 번에 하나씩 (DAY 두 개가 함께 물어도 앞 창이 덮이지 않게)
  const p = askChain.then(() => askOnce(opts));
  askChain = p.catch(() => {});
  return p;
}
function askOnce({title, message = '', buttons = [], list = []}){
  return new Promise(resolve => {
    const box = $("ask");
    $("askTitle").textContent = title;
    $("askMsg").textContent = message; $("askMsg").hidden = !message;
    $("askList").innerHTML = list.map(([v, label]) => `<button class="btn ask-row" data-v="${esc(v)}">${esc(label)}</button>`).join('');
    $("askBtns").innerHTML = buttons.map(([v, label, kind]) => `<button class="btn${kind === 'primary' ? ' primary' : ''}" data-v="${esc(v)}">${esc(label)}</button>`).join('');
    const done = v => { box.hidden = true; document.removeEventListener('keydown', onKey, true); resolve(v); };
    const onKey = e => { if (e.key === 'Escape'){ e.preventDefault(); e.stopPropagation(); done(null); } };
    box.querySelectorAll('[data-v]').forEach(b => b.onclick = () => done(b.dataset.v));
    box.querySelector('.ask-dim').onclick = () => done(null);
    document.addEventListener('keydown', onKey, true);
    box.hidden = false;
    const first = box.querySelector('.ask-row') || box.querySelector('.btn.primary') || box.querySelector('[data-v]');   // 고르는 줄 → 주 버튼 → 아무 버튼 순
    if (first) first.focus();
  });
}
const askOpen = () => !$("ask").hidden;

/* ---------- 여기부터 예문고르기.html(2026-11-12) 에서 옮긴 코드. API 키 대신 Claude(sample), 내려받기는 downloads, 묻기는 askChoice ---------- */
/* ============ 설정 ============ */
const PER_SERIES = 3;               // 시리즈별로 보여줄 후보 수
const PREF_MIN = 6, PREF_MAX = 20;  // 우선 보여줄 문장 길이(단어 수)
const AI_PER_SERIES = 8, AI_MAX = 40; // AI에게 보낼 후보 수
const DEFAULT_NOTETYPE = "노랭이 단어+";
const KEY_STORE = "anki-example-picker";
const POS_CLASS = {"명사":"pos-noun","동사":"pos-verb","형용사":"pos-adj","부사":"pos-adv","전치사":"pos-prep","접속사":"pos-conj","숙어":"pos-idiom"};

/* 시리즈별 색: design-tokens의 activity 팔레트 */
const SERIES_COLOR = {
  "해리포터":    {head:"#d6c4f5", body:"#f8f4fe", label:"#6b559b"},
  "스타워즈":    {head:"#c4d8f7", body:"#f4f8fe", label:"#4f6a96"},
  "반지의 제왕": {head:"#fbe6a2", body:"#fffaee", label:"#8a7132"},
  "매트릭스":    {head:"#bfe9dd", body:"#f1fbf7", label:"#3d7f6c"},
  "마블":        {head:"#f7bfb2", body:"#fdf3f0", label:"#8a4a3c"},
  "존 윅":       {head:"#eec6ea", body:"#fdf2fc", label:"#7b3f74"},
  "닥터 후":     {head:"#a9dce4", body:"#eef9f8", label:"#2f6b78"},
};
const EXTRA_COLOR = [{head:"#ffe0cc", body:"#fffaf5", label:"#8a5a35"},{head:"#d8f0c4", body:"#f6fbf1", label:"#4f7a33"}];
function colorOf(ser){ if (SERIES_COLOR[ser]) return SERIES_COLOR[ser]; const k=SERIES.indexOf(ser)%EXTRA_COLOR.length; return EXTRA_COLOR[k<0?0:k]; }

/* ============ 상태 ============ */
let DB = null, NORM = [], SERIES = [];
let file = null;   // {name, words:[{word, meaning}]}
let state = [];    // 단어별 {status, idx, sentHtml, label, translation, ai:{meaning, picks:[{idx,sense,translation}], none, error}, gen:{items:[{s,work,sense,tr}], error}, genPick}
let pools = [];    // 단어별 {pool:{series:[idx]}, offset, total, re, score:{idx:n}}
let cur = 0;
let aiBusy = new Set();
let genBusy = new Set();   // 대본 기반 예문을 만드는 중인 단어
let touched = new Set();  // 사용자가 직접 바꾼 단어 (고르기·건너뛰기·되돌리기·한 번에 채우기·해석 고치기) — 열기만 한 DAY 는 저장하지 않으려고
let lastAction = null;   // 방금 고르거나 건너뛴 것 {k, prev} — "방금 고른 것" 띠와 되돌리기(Z)
let renderedCur = -1;    // 지금 화면에 그려져 있는 단어 (같은 단어를 다시 그릴 때 스크롤·포커스 유지)
let listCur = -1;        // 단어 목록이 마지막으로 맞춰 둔 단어

const esc = s => String(s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;");
function toast(msg){ const t=$("toast"); t.textContent=msg; t.classList.add("show"); clearTimeout(t._h); t._h=setTimeout(()=>t.classList.remove("show"),3000); }


/* ============ 규칙: 한글 뜻 → 품사 추측, 문장 속 쓰임 → 점수 ============ */
const ADV_KO = ["매우","아주","대단히","몹시","항상","자주","곧","거의","이미","함께","다시","특히","주로","대략","즉시","미리","전적으로","상당히"];
function guessPOS(meaning){
  const set = new Set();
  const m = meaning.replace(/\([^)]*\)/g," ").replace(/[~∼]/g," ");
  for (const seg of m.split(/[,;·\/]+/)){
    const s = seg.trim(); if (!s) continue;
    if (/다$/.test(s)) { set.add("verb"); const head = s.split(/\s+/); if (head.length > 1 && !/[을를에이가와과로]$/.test(head[0]) && !/다$/.test(head[0])) set.add("noun"); continue; }
    for (const tok of s.split(/\s+/)){
      if (/[을를에]$/.test(tok)) continue;
      if (/(한|인|의|운|는|된|있는|없는|로운|스러운|같은)$/.test(tok)) set.add("adj");
      else if (/(히|게)$/.test(tok) || ADV_KO.includes(tok)) set.add("adv");
      else if (/다$/.test(tok)) set.add("verb");
      else set.add("noun");
    }
  }
  return set;
}
const DET = new Set(["a","an","the","his","her","my","your","our","their","its","this","that","these","those","some","any","no","every","each","another","one's"]);
const VPREV = new Set(["to","will","would","can","could","should","must","may","might","did","do","does","don't","didn't","doesn't","won't","can't","cannot","i","you","we","they","he","she","let's","please","not","shall","never","always","just","also","only","we'll","i'll","you'll","they'll","he'll","she'll","i'd","you'd","we'd"]);
function usageScore(normSent, re, wordClean, pos){
  const nounOnly = pos.has("noun") && !pos.has("verb"), verbOnly = pos.has("verb") && !pos.has("noun");
  if (!nounOnly && !verbOnly) return 0;
  const m = normSent.match(re); if (!m) return 0;
  const form = m[0].toLowerCase();
  const before = normSent.slice(0, m.index).trim().split(/\s+/);
  const prev = (before[before.length-1] || "").replace(/[^a-z']/g,"");
  let verbEv = VPREV.has(prev) || (/ed$/.test(form) && !/ed$/.test(wordClean)) || (/ing$/.test(form) && !/ing$/.test(wordClean) && !DET.has(prev));
  let nounEv = DET.has(prev) || /'s$/.test(prev);
  if (nounEv && verbEv && DET.has(prev)) verbEv = false;
  const ev = nounEv ? 1 : verbEv ? -1 : 0;   // +1 명사처럼, -1 동사처럼
  return nounOnly ? ev : -ev;
}

/* 섞기: 단어마다 같은 순서가 나오게(다시 열어도 "좋은 문장은 셜록 쪽에 있었지"가 그대로) */
function seedOf(s){ let h = 2166136261; for (const c of String(s)){ h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return (h >>> 0) || 1; }
function shuffle(a, seed){
  let x = seed || 1;
  const rnd = () => { x ^= x << 13; x >>>= 0; x ^= x >>> 17; x ^= x << 5; x >>>= 0; return x / 4294967296; };
  for(let i=a.length-1;i>0;i--){const j=Math.floor(rnd()*(i+1));[a[i],a[j]]=[a[j],a[i]];} return a;
}

/* ============ 노랭이(토익) 예문 DB ============ */
let TOEIC = [];          // [영어, 품사, 뜻, 해석] — initDB 가 채움
let TNORM = [];
const sqz = s => String(s).replace(/[\s,;·.\/~()]/g, "");
const items = s => String(s).split(/[,;]/).map(sqz).filter(Boolean);
function toeicMatches(w, re){
  if (!re || !TOEIC.length) return [];
  const all = sqz(w.meaning), mine = new Set(items(w.meaning)), out = [];
  TOEIC.forEach((e, j) => {
    if (!re.test(TNORM[j])) return;
    if (all.includes(sqz(e[2])) || items(e[2]).some(x => mine.has(x))) out.push(j);
  });
  return out.sort((a,b) => all.indexOf(sqz(TOEIC[a][2])) - all.indexOf(sqz(TOEIC[b][2])));
}
/* 교재 품사로 뜻 나누기: 나눈 뜻을 이어 붙였을 때 원래 뜻과 같을 때만 사용 */
function toeicMeaning(w, list){
  const seen = new Set(), parts = [];
  for (const j of list){ const key = TOEIC[j][1] + "|" + TOEIC[j][2]; if (!seen.has(key)){ seen.add(key); parts.push({pos: TOEIC[j][1], text: TOEIC[j][2]}); } }
  if (!parts.length || !parts.every(p => POS_CLASS[p.pos])) return null;
  return parts.map(p => sqz(p.text)).join("") === sqz(w.meaning) ? parts : null;
}

/* 단어마다: 노랭이 예문은 바로(가벼움), 대본 검색은 필요할 때(무거움) */
function makePool(w){
  const re = patternOf(w.word), toeic = toeicMatches(w, re);
  return {w, re, toeic, tMeaning: toeicMeaning(w, toeic), scanned:false, pool:null, offset:{}, score:{}, total:null};
}
function ensure(k){
  const p = pools[k];
  if (!p.scanned) Object.assign(p, buildPool(p.w), {scanned:true});
  return p;
}
function buildPool(w){
  const re = patternOf(w.word), pool = {}, offset = {}, score = {};
  SERIES.forEach(s => { pool[s]=[]; offset[s]=0; });
  if (!re) return {pool, offset, total:0, re, score};
  const pos = guessPOS(w.meaning), wc = cleanWord(w.word);
  let total = 0;
  for (let i=0;i<NORM.length;i++){
    if (re.test(NORM[i])) { pool[DB.sources[DB.rows[i][0]][0]].push(i); total++; }
  }
  for (const s of SERIES){
    const withKey = shuffle(pool[s], seedOf(wc + "|" + s)).map(i => {
      const n = DB.rows[i][1].split(" ").length;
      const sc = usageScore(NORM[i], re, wc, pos); score[i] = sc;
      return {i, k: sc*10 + (n>=PREF_MIN && n<=PREF_MAX ? 1 : 0)};
    });
    withKey.sort((a,b) => b.k - a.k);
    pool[s] = withKey.map(x => x.i);
  }
  return {pool, offset, total, re, score};
}

function highlightText(orig, re){
  const norm = deaccent(orig), m = re ? norm.match(re) : null;
  if (!m) return esc(orig);
  const a = m.index, b = a + m[0].length;
  return esc(orig.slice(0,a)) + "<b>" + esc(orig.slice(a,b)) + "</b>" + esc(orig.slice(b));
}
function highlight(i, re){
  const orig = DB.rows[i][1], norm = deaccent(orig);
  const m = norm.match(re);
  if (!m) return esc(orig);
  const a = m.index, b = a + m[0].length;
  return esc(orig.slice(0,a)) + "<b>" + esc(orig.slice(a,b)) + "</b>" + esc(orig.slice(b));
}
const labelOf = i => DB.sources[DB.rows[i][0]][1];

/* AI에게 보낼 후보: 규칙 점수 순으로 시리즈별 앞쪽에서 */
function aiCandidates(k){
  const p = ensure(k), out = [];
  for (const s of SERIES) out.push(...p.pool[s].slice(0, AI_PER_SERIES));
  out.sort((a,b) => (p.score[b]||0) - (p.score[a]||0));
  return out.slice(0, AI_MAX);
}

/* 뜻 나누기 검증: 한국어 표현이 바뀌지 않았는지 */
const squash = s => s.replace(/[\s,;·.\/]/g,"");
function validMeaning(parts, original){
  if (!Array.isArray(parts) || !parts.length) return false;
  if (!parts.every(p => POS_CLASS[p.pos] && typeof p.text === "string" && p.text.trim())) return false;
  return squash(parts.map(p=>p.text).join("")) === squash(original);
}

/* 작품 원제 (AI가 작품 맥락과 한국어판 고유명사를 떠올리도록) */
const TITLE_EN = {
  "해리포터 1권":"Harry Potter and the Sorcerer's Stone","해리포터 2권":"Harry Potter and the Chamber of Secrets",
  "해리포터 3권":"Harry Potter and the Prisoner of Azkaban","해리포터 4권":"Harry Potter and the Goblet of Fire",
  "해리포터 5권":"Harry Potter and the Order of the Phoenix","해리포터 6권":"Harry Potter and the Half-Blood Prince",
  "해리포터 7권":"Harry Potter and the Deathly Hallows",
  "스타워즈 Ep1 보이지 않는 위험":"Star Wars: Episode I - The Phantom Menace","스타워즈 Ep2 클론의 습격":"Star Wars: Episode II - Attack of the Clones",
  "스타워즈 Ep3 시스의 복수":"Star Wars: Episode III - Revenge of the Sith","스타워즈 Ep4 새로운 희망":"Star Wars: Episode IV - A New Hope",
  "스타워즈 Ep5 제국의 역습":"Star Wars: Episode V - The Empire Strikes Back","스타워즈 Ep6 제다이의 귀환":"Star Wars: Episode VI - Return of the Jedi",
  "스타워즈 Ep7 깨어난 포스":"Star Wars: Episode VII - The Force Awakens",
  "반지의 제왕: 반지 원정대":"The Lord of the Rings: The Fellowship of the Ring","반지의 제왕: 두 개의 탑":"The Lord of the Rings: The Two Towers",
  "반지의 제왕: 왕의 귀환":"The Lord of the Rings: The Return of the King",
  "매트릭스 1":"The Matrix","매트릭스 2 리로디드":"The Matrix Reloaded","매트릭스 3 레볼루션":"The Matrix Revolutions",
  "어벤져스 (2012)":"The Avengers (2012)","캡틴 아메리카: 퍼스트 어벤져":"Captain America: The First Avenger",
  "캡틴 아메리카: 윈터 솔져":"Captain America: The Winter Soldier","캡틴 아메리카: 시빌 워":"Captain America: Civil War",
  "닥터 스트레인지":"Doctor Strange","닥터 스트레인지: 대혼돈의 멀티버스":"Doctor Strange in the Multiverse of Madness",
  "가디언즈 오브 갤럭시":"Guardians of the Galaxy","존 윅":"John Wick",
};
function workOf(i){
  const src = DB.sources[DB.rows[i][0]], l = src[1];
  const en = src[2] || TITLE_EN[l];      // DB에 원제가 들어 있으면 그걸 사용
  return en && en !== l ? `${en} (${l})` : l;
}
/* 같은 작품 안의 앞뒤 문장 */
function around(i, n){
  const src = DB.rows[i][0], before = [], after = [];
  for (let j=i-1; j>=0 && before.length<n && DB.rows[j][0]===src; j--) before.unshift(DB.rows[j][1]);
  for (let j=i+1; j<DB.rows.length && after.length<n && DB.rows[j][0]===src; j++) after.push(DB.rows[j][1]);
  return {before, after};
}
function contextBlock(i, n){
  const c = around(i, n);
  return [`작품: ${workOf(i)}`,
    ...c.before.map(t => `  앞: ${t}`),
    `  ▶ 문장: ${DB.rows[i][1]}`,
    ...c.after.map(t => `  뒤: ${t}`)].join("\n");
}
/* ============ 파일 읽기·저장 ============ */
function deckFromName(name){ return name.replace(/\.(txt|tsv|csv|md)$/i,"").replace(/__/g,"::"); }
/* "MD 파일 내려받기"로 만든 .md: 예문이 있는 단어는 그대로 둠(kept), 없는(안 고른·건너뛴) 단어는 새로 고른다. MD 에 없는 발음은 빈 칸 */
function parseMdFile(name, text){
  const md = parseMarkdown(text);
  const words = md.rows.map(r => {
    const c = {"단어": esc(r.word), "발음": "", "예문": r.example, "예문해석": r.translation, "출처": r.source,
      "뜻": r.senses.map(s => s.pos ? `<span class="pos ${POS_CLASS[s.pos] || ""}">${esc(s.pos)}</span>${esc(s.text)}` : esc(s.text)).join("<br>")};
    return {word: r.word, meaning: meaningText(c["뜻"]), cols: c, existing: {ex: c["예문"], tr: c["예문해석"], src: c["출처"]}};
  });
  return {name, words, mdDeck: md.deck};
}
function parseFile(name, text){
  const words = [];
  for (const line of text.replace(/^\ufeff/,"").split(/\r?\n/)){
    if (!line.trim() || line.startsWith("#")) continue;
    const cols = line.split("\t");
    if (!cols[0].trim()) continue;
    /* 열 개수로 구조 판단: 6열 이상 = 단어·발음·뜻·예문·예문해석·출처, 5열 = 예전(발음 없음), 그 밖 = 단어·뜻 */
    const names = cols.length >= 6 ? ["단어","발음","뜻","예문","예문해석","출처"] : cols.length === 5 ? ["단어","뜻","예문","예문해석","출처"] : ["단어","뜻"];
    const c = {}; names.forEach((n, i) => c[n] = cols[i] || "");
    words.push({word: htmlText(c["단어"]), meaning: meaningText(c["뜻"] || ""), cols: c,
                existing: {ex: c["예문"] || "", tr: c["예문해석"] || "", src: c["출처"] || ""}});
  }
  return {name, words};
}
function storeKey(){ return file.key || "anki-example-picker:" + file.name; }   // file.key: 직접 입력 세션의 전체 키(directSessionKey)
const filledMeanings = () => { const a = file.words.filter(w => w.filled).map(w => [w.word, w.meaning]); return a.length ? Object.fromEntries(a) : undefined; };   // AI가 찾아 채운 뜻
function save(){
  try { localStorage.setItem(storeKey(), JSON.stringify({state, cur, deck:$("deck").value, notetype:$("notetype").value, touched:[...touched], meanings: filledMeanings()})); } catch(e){}
}
function loadSaved(){ try { const v = localStorage.getItem(storeKey()); return v ? JSON.parse(v) : null; } catch(e){ return null; } }

let pkg = null;        // 올린 덱 패키지 {name, decks, notetypes, notes}
let scanToken = 0;

function openFile(f){
  if (/\.(apkg|colpkg)$/i.test(f.name)) return openPackage(f);
  const reader = new FileReader();
  reader.onload = () => {
    const parsed = /\.md$/i.test(f.name) ? parseMdFile(f.name, reader.result) : parseFile(f.name, reader.result);
    if (!parsed.words.length){ toast("단어를 찾지 못했어요. 단어가 줄마다 적힌 파일이거나 Anki 단어장 파일인지 확인하세요."); return; }
    pkg = null;
    const deck = parsed.mdDeck || deckFromName(f.name);
    startWork(Object.assign(parsed, {sourceName: f.name, deckName: deck}), deck, DEFAULT_NOTETYPE);
  };
  reader.readAsText(f, "utf-8");
}

function startWork(parsed, deckName, notetypeName){
  file = parsed; resetDayPics();                         // 새 작업 화면에 앞 DAY 의 [그림 그리기] 가 남지 않게
  genBusy.clear();                                       // 앞 단어장에서 짓던 요청의 "짓는 중" 표시가 넘어오지 않게
  showWork();
  $("btnNew").textContent = file.direct ? "처음 화면으로" : "다른 파일 열기";   // 직접 입력은 파일을 연 게 아니라서
  $("btnDeckAgain").hidden = !file.apkg;
  $("deckRows").hidden = !!file.apkg || !!file.direct; $("deckInfo").hidden = !file.apkg && !file.direct;
  if (file.apkg) $("deckInfo").innerHTML = `<b>${esc(file.apkg.deck)}</b><span>${esc(file.apkg.notetype)} · ${file.words.length}개</span>`;
  else if (file.direct) $("deckInfo").innerHTML = `<b>${esc(DIRECT_FOLDER)} › ${esc(file.direct.title)}</b><span>직접 입력 · ${file.words.length}개</span>`;

  $("wordPane").innerHTML = "";
  $("panel").innerHTML = '<div class="empty">예문을 찾는 중…</div>';
  lastAction = null; renderedCur = -1; listCur = -1;
  const token = ++scanToken;
  setTimeout(() => {
    const saved = loadSaved();
    if (saved && saved.meanings) file.words.forEach(w => { if (!w.meaning && Object.hasOwn(saved.meanings, w.word)){ w.meaning = saved.meanings[w.word]; w.filled = true; } });   // 지난번에 AI가 찾은 뜻
    pools = file.words.map(w => makePool(w));
    if (file.words.length <= 200) pools.forEach((_,k) => ensure(k));   // 작은 덱은 바로 전부 검색
    const ok = saved && saved.state && saved.state.length === file.words.length;
    state = file.words.map((w,k) => {
      if (ok && saved.state[k]) return saved.state[k];     // null = 직접 입력에서 시작한 뒤 새로 적은 단어 → 처음 상태
      if (w.existing && w.existing.ex) return {status:"kept"};
      return {status: hasAny(k) ? "pending" : "none"};
    });
    state.forEach(s => { delete s.translating; });
    touched = new Set(ok && Array.isArray(saved.touched) ? saved.touched : []);
    $("deck").value = (saved && saved.deck) || deckName;
    $("notetype").value = (saved && saved.notetype) || notetypeName;
    if (!file.apkg && !file.direct) file.deckName = $("deck").value.trim() || file.deckName;
    cur = ok && typeof saved.cur === "number" && saved.cur < file.words.length ? saved.cur : 0;
    if (ok) toast("이전에 고르던 내용을 이어서 불러왔어요.");
    $("aiProg").textContent = "";
    renderList(); renderPanel(); toeicStatus();
    backgroundScan(token);
    fillMeanings();
  }, 30);
}

/* 큰 덱: 화면을 멈추지 않게 조금씩 대본 검색 */
function backgroundScan(token){
  let k = 0, last = Date.now();
  (function step(){
    if (token !== scanToken || !file) return;
    const t0 = Date.now();
    while (k < pools.length && Date.now() - t0 < 25){
      ensure(k);
      if (state[k].status === "pending" && !hasAny(k)) state[k].status = "none";
      k++;
    }
    if (k >= pools.length || Date.now() - last > 800){ last = Date.now(); renderList(); }
    if (k < pools.length) setTimeout(step, 0);
  })();
}

/* ============ 덱 패키지 ============ */
const stripSound = h => String(h||"").replace(/\[sound:[^\]]*\]/gi," ");   // Anki 소리 태그(발음 mp3)는 글자에서 빼기
const htmlText = h => { const d = document.createElement("div"); d.innerHTML = stripSound(h).replace(/<br\s*\/?>/gi," "); return (d.textContent||"").replace(/\u00a0/g," ").replace(/\s+/g," ").trim(); };
const meaningText = h => htmlText(String(h).replace(/<span[^>]*class="[^"]*\bpos\b[^"]*"[^>]*>[^<]*<\/span>/gi," "));
function fieldIndex(names, want, fallback){ const i = names.indexOf(want); return i >= 0 ? i : fallback; }

async function openPackage(f){
  $("dbState").textContent = "덱 패키지를 여는 중…";
  try{
    const data = await APKG.read(await f.arrayBuffer());
    pkg = Object.assign(data, {name: f.name});
    showDeckPicker();
  }catch(e){
    console.error(e);
    $("dbState").textContent = "";
    toast(e.message || "덱 패키지를 읽지 못했어요.");
  }
}

function deckTreeData(){
  const root = {name:"", path:"", kids:{}, notes:0, withEx:0};
  const node = path => { let n = root, acc = []; for (const seg of path.split("::")){ acc.push(seg); n = n.kids[seg] || (n.kids[seg] = {name:seg, path:acc.join("::"), kids:{}, notes:0, withEx:0}); } return n; };
  Object.values(pkg.decks).forEach(node);
  for (const n of pkg.notes){
    const nt = pkg.notetypes[n.mid], exI = nt ? nt.fields.indexOf("예문") : -1;
    const has = exI >= 0 && htmlText(n.flds[exI] || "") !== "";
    let x = root, acc = [];
    for (const seg of n.deck.split("::")){ acc.push(seg); x = x.kids[seg] || (x.kids[seg] = {name:seg, path:acc.join("::"), kids:{}, notes:0, withEx:0}); x.notes++; if (has) x.withEx++; }
  }
  return root;
}
function showDeckPicker(){
  file = null; ++scanToken; resetDayPics();
  $("work").hidden = true; $("picsView").hidden = true; $("start").hidden = false;
  ["progress","btnNew","btnExport","btnExportMd"].forEach(id => $(id).hidden = true);
  $("fileName").textContent = pkg.name;
  $("drop").hidden = true; $("deckPick").hidden = false; $("dbState").textContent = "";
  $("deckPickName").textContent = pkg.name.toUpperCase();
  const root = deckTreeData(), ul = $("deckTree");
  ul.innerHTML = "";
  const kids = n => Object.values(n.kids).filter(c => c.notes > 0).sort((a,b) => a.name.localeCompare(b.name, "ko", {numeric:true}));
  function add(n, parentUl, depth){
    const li = document.createElement("li"), ch = kids(n);
    li.innerHTML = `<div class="drow" style="--d:${depth}">
        ${ch.length ? '<button class="dtog" aria-label="하위 덱 펼치기">▸</button>' : '<span class="dtog-sp"></span>'}
        <button class="dname"></button><span class="dcnt">${n.notes} · ${n.withEx}</span></div>`;
    li.querySelector(".dname").textContent = n.name;
    li.querySelector(".dname").onclick = () => openDeck(n.path);
    if (ch.length){
      const sub = document.createElement("ul"); sub.hidden = depth >= 1;
      ch.forEach(c => add(c, sub, depth + 1));
      li.appendChild(sub);
      const tog = li.querySelector(".dtog");
      if (!sub.hidden) tog.textContent = "▾";
      tog.onclick = () => { sub.hidden = !sub.hidden; tog.textContent = sub.hidden ? "▸" : "▾"; };
    }
    parentUl.appendChild(li);
  }
  kids(root).forEach(n => add(n, ul, 0));
  if (!ul.children.length) ul.innerHTML = '<li class="dempty">노트가 들어 있는 덱이 없어요.</li>';
}

function openDeck(path){
  const inDeck = n => n.deck === path || n.deck.startsWith(path + "::");
  const count = {};
  const list = pkg.notes.filter(inDeck).filter(n => { const nt = pkg.notetypes[n.mid]; return nt && nt.fields.length >= 2; });
  if (!list.length){ toast("이 덱에는 쓸 수 있는 노트가 없어요."); return; }
  list.forEach(n => count[n.mid] = (count[n.mid]||0) + 1);
  const mainMid = Object.keys(count).sort((a,b) => count[b]-count[a])[0];
  const nt = pkg.notetypes[mainMid];
  const I = {w: fieldIndex(nt.fields,"단어",0), m: fieldIndex(nt.fields,"뜻",1), ex: nt.fields.indexOf("예문"), tr: nt.fields.indexOf("예문해석"), src: nt.fields.indexOf("출처")};
  const others = list.length - count[mainMid];
  const words = list.filter(n => String(n.mid) === String(mainMid)).map(n => ({
    word: htmlText(n.flds[I.w] || ""), meaning: meaningText(n.flds[I.m] || ""),
    guid: n.guid, deck: n.deck, flds: n.flds.slice(),
    raw: {word: n.flds[I.w] || "", meaning: n.flds[I.m] || ""},
    existing: {ex: I.ex >= 0 ? (n.flds[I.ex]||"") : "", tr: I.tr >= 0 ? (n.flds[I.tr]||"") : "", src: I.src >= 0 ? (n.flds[I.src]||"") : ""}
  })).filter(w => w.word);
  if (I.ex < 0) toast(`'${nt.name}' 노트 유형에 '예문' 필드가 없어요. 필드 이름을 확인하세요.`);
  else if (others) toast(`다른 노트 유형의 노트 ${others}개는 빼고 '${nt.name}' 노트만 불러왔어요.`);
  $("drop").hidden = false; $("deckPick").hidden = true;
  startWork({name: `${pkg.name} › ${path}`, sourceName: pkg.name, words, apkg:{notetype: nt.name, fields: nt.fields, deck: path}}, path, nt.name);
}
function showWork(){
  $("start").hidden = true; $("picsView").hidden = true; $("work").hidden = false; $("deckPick").hidden = true; $("drop").hidden = false;
  ["progress","btnNew","btnExport","btnExportMd"].forEach(id => $(id).hidden = false);
  $("fileName").textContent = file.name;
}

/* ============ 화면 ============ */
const safeHtml = h => stripSound(h).replace(/<\s*(script|style|iframe)[\s\S]*?<\/\s*\1\s*>/gi,"").replace(/\son\w+="[^"]*"/gi,"");
const backStatus = k => (file.words[k].existing && file.words[k].existing.ex) ? "kept" : (hasAny(k) ? "pending" : "none");
const hasAny = k => !pools[k].scanned || pools[k].total > 0 || pools[k].toeic.length > 0;
function meaningParts(k){
  const ai = state[k].ai;
  return pools[k].tMeaning || (ai && ai.meaning) || null;   // 교재 품사 > AI 품사 > 원본
}
function meaningHtml(k){
  const mp = meaningParts(k);
  if (mp) return mp.map(p => `<span class="ml"><span class="pos ${POS_CLASS[p.pos]}">${esc(p.pos)}</span>${esc(p.text)}</span>`).join("");
  if (file.words[k].meaning) return esc(file.words[k].meaning);
  if (fillBusy) return `<span class="nomean"><span class="spin">◌</span> 뜻을 찾는 중…</span>`;
  return aiReady() ? `<span class="nomean">뜻이 없어요. <button class="mini" id="pk-fillOne">뜻 찾기</button></span>`
                   : `<span class="nomean">뜻이 없어요. ${esc(aiDenied ? aiErrorText(aiDenied) : "Claude를 쓸 수 없는 화면이에요.")}</span>`;
}

/* 단어 목록이 화면 아래까지 딱 맞게: 남은 높이만큼 스크롤 영역으로 */
function fitWords(){
  const ul = $("wordList"), fold = ul && ul.closest("details"), side = root.querySelector(".side");
  if (!ul || !fold || !fold.open || $("work").hidden) return;
  if (window.innerWidth <= 820){ ul.style.maxHeight = ""; ul.style.height = ""; return; }
  const maxH = window.innerHeight - 110;
  const gap = parseFloat(getComputedStyle(side).rowGap) || 10;
  const others = [...side.children].filter(c => c !== fold && !c.hidden);
  const used = others.reduce((a, c) => a + c.offsetHeight, 0) + gap * others.length;
  const chrome = fold.offsetHeight - ul.offsetHeight;                     // 제목줄 + 범례
  const base = Math.max(96, maxH - used - chrome - 8);                   // 예전: 남는 공간만큼
  const h = Math.min(Math.max(base * 2, 192), Math.floor(window.innerHeight * 0.7));   // 지금: 그 2배
  ul.style.height = h + "px"; ul.style.maxHeight = h + "px";
}

const STATUS_TEXT = {picked:"선택함", skipped:"건너뜀", kept:"기존 예문", none:"예문 없음"};
/* 목록 안에서만 스크롤 (scrollIntoView 는 페이지 전체를 끌어올려서 읽던 자리가 튐) */
function keepInList(ul, el){
  const r = el.getBoundingClientRect(), u = ul.getBoundingClientRect();
  if (!u.height) return;
  if (r.top < u.top) ul.scrollTop -= u.top - r.top + 6;
  else if (r.bottom > u.bottom) ul.scrollTop += r.bottom - u.bottom + 6;
}
function renderList(){
  const ul = $("wordList"), keepTop = ul.scrollTop;
  const focusAt = ul.contains(document.activeElement) ? [...ul.querySelectorAll("button")].indexOf(document.activeElement) : -1;
  ul.innerHTML = "";
  file.words.forEach((w,k) => {
    const li = document.createElement("li");
    const st = state[k].status, ai = state[k].ai;
    const hasAi = ai && ai.picks && ai.picks.length;
    const star = hasAi ? '<span class="star" aria-hidden="true">★</span>' : "";
    li.innerHTML = `<button aria-current="${k===cur}" tabindex="${k===cur?0:-1}"><i class="dot ${st==="pending"?"":st}"></i><span class="w"></span>${star}<span class="n">${pools[k].scanned ? (pools[k].total||"") : "…"}</span></button>`;
    const b = li.querySelector("button");
    li.querySelector(".w").textContent = w.word;
    b.setAttribute("aria-label", `${w.word}, ${STATUS_TEXT[st] || "아직"}${hasAi ? ", AI 추천 있음" : ""}`);
    b.onclick = () => { cur=k; save(); renderList(); renderPanel(); window.scrollTo({top:0}); };
    ul.appendChild(li);
  });
  const done = state.filter(s => s.status==="picked").length, kept = state.filter(s => s.status==="kept").length;
  const left = state.filter(s => s.status==="pending").length;
  $("progress").innerHTML = `선택 <b>${done}</b> · 남음 <b>${left}</b>${kept ? ` · 기존 ${kept}` : ""} · 전체 ${file.words.length}`;
  $("wordCount").textContent = `${done}/${file.words.length}`;
  fitWords();
  ul.scrollTop = keepTop;                                   // 다시 그려도 목록 스크롤은 그대로
  const btns = ul.querySelectorAll("button");
  if (focusAt >= 0 && btns[focusAt]) btns[focusAt].focus({preventScroll:true});
  if (listCur !== cur){                                     // 단어가 바뀌었을 때만 목록을 그 단어로
    listCur = cur;
    const act = ul.querySelector('[aria-current="true"]'); if (act) keepInList(ul, act);
  }
}

const GOT = '<span class="got">✓ 고른 문장</span>';
function candHtml(i, p, s, extra){
  const on = s.status==="picked" && s.idx===i;
  const off = !extra && (p.score[i]||0) < 0 ? " off" : "";
  let inner = `<span class="s">${highlight(i,p.re)}</span>`;
  if (extra) inner += `<span class="tr">${esc(extra.translation)}</span>`;
  inner += `<span class="l">${esc(labelOf(i))}${extra && extra.sense ? `<span class="sense">${esc(extra.sense)}</span>` : ""}${on ? GOT : ""}</span>`;
  return `<button class="cand${off}" data-i="${i}" data-key="i:${i}" aria-pressed="${on}"><span class="num" aria-hidden="true"></span><span class="cb">${inner}</span></button>`;
}

/* AI 추천: 처음엔 3개(불러오는 동안에도 같은 높이를 잡아 둬서 아래가 덜 밀림), 나머지는 "더 보기" */
const AI_SHOW = 3;
function aiSection(k){
  const s = state[k], p = pools[k], ai = s.ai;
  if (!p.total || !file.words[k].meaning) return "";         // 뜻을 모르면 뜻에 맞는 문장도 못 고른다
  const waiting = !ai && aiReady() && autoOn();
  let cls = "aibox", extraHead = "", body = "";
  if (aiBusy.has(k) || waiting){
    cls += " loading";
    body = `<div class="note"><span class="spin">◌</span> ${aiBusy.has(k) ? "단어장 뜻과 맞는 문장을 고르는 중…" : "곧 뜻에 맞는 예문을 찾기 시작해요…"}</div>` + '<div class="skel" aria-hidden="true"></div>'.repeat(AI_SHOW);
  } else if (!ai){
    body = aiReady()
      ? `<div class="note">단어장 뜻과 같은 의미로 쓰인 문장을 AI가 골라줘요.<br><button class="btn primary" id="pk-aiOne">AI로 찾기</button></div>`
      : `<div class="note">${esc(aiDenied ? aiErrorText(aiDenied) : "Claude를 쓸 수 없는 화면이에요.")} 지금은 품사 규칙으로만 정렬돼 있어요.</div>`;
  } else if (ai.error){
    body = `<div class="note">${esc(ai.error)}<br><button class="btn" id="pk-aiOne">다시 시도</button></div>`;
  } else {
    extraHead = `${ai.none ? "" : ` <span class="cnt-t">${ai.picks.length}</span>`}<button class="again" id="pk-aiOne">다시 찾기</button>`;
    if (ai.none){
      body = `<div class="note">단어장 뜻(${esc(file.words[k].meaning)})으로 쓰인 문장이 없어요. 건너뛰는 걸 추천해요.${s.status!=="skipped"?`<br><button class="btn" id="pk-aiSkip">이 단어 건너뛰기</button>`:""}</div>`;
    } else {
      const pickedAt = ai.picks.findIndex(x => s.status==="picked" && x.idx===s.idx);
      const all = p.aiMore || ai.picks.length <= AI_SHOW + 1 || pickedAt >= AI_SHOW;
      const shown = all ? ai.picks : ai.picks.slice(0, AI_SHOW);
      body = shown.map(x => candHtml(x.idx, p, s, x)).join("");
      if (!all) body += `<button class="btn sm more-ai" id="pk-aiMore">AI 추천 ${ai.picks.length - AI_SHOW}개 더 보기</button>`;
    }
    if (ai.meaningWarn) body += `<div class="note">품사 나누기 결과가 원래 뜻과 달라서 뜻은 원본 그대로 둘게요.</div>`;
  }
  return `<div class="${cls}"><div class="ai-head" data-key="h:ai">★ 뜻에 맞는 예문 (AI)${extraHead}</div><div class="ai-body">${body}</div></div>`;
}

/* 대본 기반 예문 생성 상자: 버튼을 눌렀을 때만 만든다. 결과는 단어마다 state[k].gen 에 남는다 */
function genSection(k){
  const s = state[k], p = pools[k], gen = s.gen;
  if (!file.words[k].meaning) return "";
  let head = `<div class="ai-head" data-key="h:gen">대본 기반 예문 생성`;
  let body = "";
  if (genBusy.has(k)){
    body = `<div class="note"><span class="spin">◌</span> 작품 내용에 맞는 예문을 짓는 중…</div>`;
  } else if (!gen){
    body = aiReady()
      ? `<div class="note">AI가 작품 줄거리에 맞춰 이 단어가 쓰인 문장을 새로 지어줘요. 실제 대본 문장은 아니에요.<br><button class="btn primary" id="pk-genOne">예문 생성</button></div>`
      : `<div class="note">${esc(aiDenied ? aiErrorText(aiDenied) : "Claude를 쓸 수 없는 화면이에요.")} 예문 생성은 Claude가 있어야 해요.</div>`;
  } else if (gen.error){
    body = `<div class="note">${esc(gen.error)}<br><button class="btn" id="pk-genOne">다시 시도</button></div>`;
  } else {
    head += `<button class="again" id="pk-genOne">다시 생성</button>`;
    body = gen.items.length
      ? gen.items.map((it, n) => { const on = s.status==="picked" && s.genPick===n; return `<button class="cand gcand" data-g="${n}" data-key="gen:${n}" aria-pressed="${on}"><span class="num" aria-hidden="true"></span><span class="cb"><span class="s">${highlightText(it.s, p.re)}</span><span class="tr">${esc(it.tr)}</span><span class="l">${esc(it.work)} · AI 생성<span class="sense">${esc(it.sense)}</span>${on ? GOT : ""}</span></span></button>`; }).join("")
      : `<div class="note">맞는 예문을 짓지 못했어요. 다시 생성을 눌러 보세요.</div>`;
  }
  return `<div class="aibox gbox">${head}</div><div class="ai-body">${body}</div></div>`;
}
function pickGen(k, n){
  const prev = state[k], it = prev.gen.items[n];
  state[k] = {status:"picked", genPick:n, sentHtml: highlightText(it.s, pools[k].re), label: it.work + " · AI 생성", translation: it.tr, ai: prev.ai, gen: prev.gen};
}

function toeicSection(k){
  const p = pools[k], s = state[k];
  if (!p.toeic.length) return "";
  const rows = p.toeic.map(j => {
    const e = TOEIC[j], on = s.status==="picked" && s.toeic===j;
    return `<button class="cand tcand" data-t="${j}" data-key="t:${j}" aria-pressed="${on}"><span class="num" aria-hidden="true"></span><span class="cb"><span class="s">${highlightText(e[0], p.re)}</span><span class="tr">${esc(e[3])}</span><span class="l">노랭이<span class="sense">${esc(e[1])} · ${esc(e[2])}</span>${on ? GOT : ""}</span></span></button>`;
  }).join("");
  return `<div class="aibox tbox"><div class="ai-head" data-key="h:toeic">노랭이 예문 <span class="cnt-t">${p.toeic.length}</span></div><div class="ai-body">${rows}</div></div>`;
}

/* 대본 문장: AI가 이미 위에 보여준 문장은 빼고, 작품별로 한 상자 안에. AI가 고를 예정이면 접어 둠 */
function srcSection(k){
  const p = pools[k], s = state[k];
  const aiSet = new Set(s.ai && s.ai.picks ? s.ai.picks.map(x => x.idx) : []);
  let groups = "", total = 0, nser = 0;
  for (const ser of SERIES){
    const list = aiSet.size ? p.pool[ser].filter(i => !aiSet.has(i)) : p.pool[ser];
    if (!list.length) continue;
    nser++; total += list.length;
    const pages = Math.ceil(list.length / PER_SERIES), pg = Math.floor((p.offset[ser] || 0) / PER_SERIES) % pages;
    const shown = list.slice(pg * PER_SERIES, pg * PER_SERIES + PER_SERIES);
    const c = colorOf(ser);
    groups += `<div class="group" style="--g-head:${c.head};--g-body:${c.body};--g-label:${c.label}">
      <div class="group-head" data-key="g:${esc(ser)}"><h3>${esc(ser)}</h3><span class="cnt">${list.length}</span>
      ${pages > 1 ? `<button class="more" data-ser="${esc(ser)}" data-key="m:${esc(ser)}">다른 문장 보기<span class="pg">${pg+1}/${pages}</span></button>` : ""}</div>
      <div class="group-list">${shown.map(i => candHtml(i, p, s, null)).join("")}</div></div>`;
  }
  if (!nser) return "";
  if (p.srcOpen === undefined){
    const ai = s.ai, aiComing = aiReady() && !ai && (autoOn() || aiBusy.has(k));
    p.srcOpen = !(aiComing || aiBusy.has(k) || (ai && ai.picks && ai.picks.length));
  }
  const hint = `작품 ${nser}개${aiSet.size ? " · AI 추천 말고 다른 문장" : ""}`;
  return `<details class="srcbox" id="pk-srcBox" ${p.srcOpen ? "open" : ""}><summary data-key="h:src">대본 문장 <span class="cnt-t">${total}</span><span class="hint">${hint}</span></summary><div class="src-body">${groups}</div></details>`;
}
function pickToeic(k, j){
  const prev = state[k], e = TOEIC[j];
  state[k] = {status:"picked", toeic:j, sentHtml: highlightText(e[0], pools[k].re), label:"노랭이", translation:e[3], ai: prev.ai, gen: prev.gen};
}

/* ---- 자동 AI 찾기: 단어를 열면 그 단어 하나만 (Claude 사용량은 보는 사람 몫이라 미리 찾지 않음) ---- */
const autoOn = () => $("aiAuto").checked;
function autoAI(k){
  if (!file || !autoOn() || !aiReady() || k >= file.words.length) return;
  const p = ensure(k), s = state[k];
  if (p.total && !s.ai && !aiBusy.has(k) && file.words[k].meaning) runAI(k);     // 이미 받았거나 오류가 난 단어는 다시 부르지 않음
}

/* ---- 방금 고른 것 · 되돌리기(Z) ---- */
function remember(k){ lastAction = {k, prev: state[k]}; touched.add(k); }
function undoLast(){
  if (!lastAction) return;
  const {k, prev} = lastAction; lastAction = null;
  state[k] = prev; cur = k; touched.add(k); save(); renderList(); renderPanel(); window.scrollTo({top:0});
  toast(`'${file.words[k].word}' 되돌렸어요.`);
  checkDay(k);                                          // 되돌려도 DAY 가 다 정해져 있으면 저장본도 맞춤
}
const plainText = h => { const d = document.createElement("div"); d.innerHTML = h || ""; return (d.textContent || "").trim(); };
function receiptHtml(){
  const a = lastAction; if (!a || a.k === cur || !file.words[a.k]) return "";
  const s = state[a.k];
  if (s.status !== "picked" && s.status !== "skipped") return "";
  const tr = s.translating ? '<span class="spin">◌</span> 해석 중' : (String(s.translation||"").trim() ? "해석 ✓" : "해석 없음");
  const body = s.status === "skipped"
    ? `<span class="r-what">건너뛰었어요</span>`
    : `<span class="r-what r-sent">${esc(plainText(s.sentHtml))}</span><span class="r-tr">${esc(s.label || "")} · ${tr}</span>`;
  return `<div class="receipt ${s.status}"><div class="r-top"><span class="r-lab">방금</span><button class="r-go" id="pk-rGo" title="이 단어로 가기">${esc(file.words[a.k].word)}</button><button class="mini r-undo" id="pk-undo">되돌리기 <kbd>Z</kbd></button></div>${body}</div>`;
}

/* ---- 왼쪽(넓은 화면에선 가운데) 단어 칸: 단어 · 뜻 · 고른 예문 · 이동 ---- */
function paneHtml(){
  const w = file.words[cur], s = state[cur], len = w.word.length;
  let h = `<div class="win"><i></i><i></i><i></i><span class="pos-n">${cur+1} / ${file.words.length}</span></div><div class="body">`;
  h += receiptHtml();
  h += `<div class="word-text${len > 14 ? " xlong" : len > 11 ? " long" : ""}"></div><div class="meaning">${meaningHtml(cur)}</div>`;
  h += `<div class="pk-panepic" id="pk-panePic" hidden><div class="pk-panepic-img"></div>
    <div class="pk-panepic-row"><input id="pk-panePicMemo" placeholder="바라는 점 (예: 비교로)" aria-label="다시 그릴 때 바라는 점" autocomplete="off"><button class="btn" id="pk-panePicRedraw">다시 그리기</button></div>
    <div class="pk-panepic-run" role="status" hidden><span>그리는 중…</span><button class="btn" id="pk-panePicStop">멈추기</button></div><div class="pk-panepic-fail" role="status" hidden></div></div>`;   // 뜻 그림 미리보기 — 그림이 있을 때만 연다(showPanePic)
  if (s.status==="picked"){
    h += `<div class="chosen">${s.sentHtml}<span class="src">${esc(s.label)}</span>
      <span class="trlab">예문 해석 ${s.translating?'<span class="spin">◌</span>':(aiReady() && s.idx!==undefined ?'<button class="mini retr" id="pk-reTr">다시 해석</button>':"")}</span>
      <textarea id="pk-trBox" placeholder="${aiReady()?"해석을 입력하거나 AI 해석을 기다리세요":"해석을 직접 입력할 수 있어요"}">${esc(s.translation||"")}</textarea></div>`;
  } else if (s.status==="skipped"){
    h += `<div class="chosen skip">건너뛴 단어예요. 예문 칸은 비워서 내보내요.</div>`;
  } else if (s.status==="kept"){
    const ex = w.existing || {};
    h += `<div class="chosen kept"><span class="trlab">Anki에 있는 예문</span><div class="kept-ex">${safeHtml(ex.ex)}</div>${ex.tr ? `<div class="kept-tr">${safeHtml(ex.tr)}</div>` : ""}${ex.src ? `<span class="src">${esc(htmlText(ex.src))}</span>` : ""}<span class="kept-note">새 예문을 고르면 바뀌고, 고르지 않으면 그대로 둬요.</span></div>`;
  }
  const canSkip = hasAny(cur) && s.status!=="skipped" && s.status!=="kept";
  h += `<div class="pane-actions">
      <button class="btn" id="pk-prev" ${cur===0?"disabled":""}>이전</button>
      <button class="btn" id="pk-next" ${cur===file.words.length-1?"disabled":""}>다음</button>
      <span class="grow"></span>
      ${(s.status==="picked"||s.status==="skipped") ? `<button class="btn" id="pk-reset">${w.existing && w.existing.ex ? "기존 예문으로 되돌리기" : "선택 취소"}</button>` : ""}
      ${canSkip ? `<button class="btn" id="pk-skip">이 단어 건너뛰기</button>` : ""}
    </div>
    <div class="keys"><span><kbd>1</kbd>~<kbd>9</kbd> 고르기</span> · <span><kbd>S</kbd> 건너뛰기</span> · <span><kbd>Z</kbd> 되돌리기</span> · <span><kbd>←</kbd><kbd>→</kbd> 이전·다음</span></div>
    </div>`;
  return h;
}

/* ---- 후보 칸: 키가 있으면 AI 추천이 맨 위, 없으면 노랭이가 위 ---- */
function candsHtml(){
  const p = pools[cur], ai = aiSection(cur) + genSection(cur), toeic = toeicSection(cur);
  let h = aiReady() ? ai + toeic : toeic + ai;
  if (!p.total){
    h += `<div class="empty" data-key="empty">대본에서 이 단어가 쓰인 문장을 찾지 못했어요.<br>예문 칸은 비워서 내보내요.</div>`;
    if (aiReady() && file.words[cur].meaning && !meaningParts(cur) && !aiBusy.has(cur)) h += `<div class="actions"><button class="btn" id="pk-aiOne">AI로 품사만 나누기</button></div>`;
  } else h += srcSection(cur);
  return h;
}

/* 같은 단어를 다시 그릴 때(AI 결과 도착 등): 보던 문장이 제자리에 있게, 포커스·입력 위치도 그대로 */
function captureView(same){
  const barH = root.querySelector(".bar").offsetHeight || 0;
  let anchor = null;
  if (same && window.scrollY > 2){
    for (const el of $("panel").querySelectorAll("[data-key]")){
      const r = el.getBoundingClientRect();
      if (r.height && r.bottom > barH + 4){ anchor = {key: el.dataset.key, top: r.top}; break; }
    }
  }
  const a = document.activeElement; let focus = null, fromCand = false;
  if (a && a !== document.body && ($("wordPane").contains(a) || $("panel").contains(a))){
    if (a.id) focus = {id: a.id, ss: a.selectionStart, se: a.selectionEnd};
    else if (same && a.dataset && a.dataset.key) focus = {key: a.dataset.key};
    else if (!same && a.closest(".cand")) fromCand = true;
  }
  return {anchor, focus, fromCand, paneTop: same ? $("wordPane").scrollTop : 0};
}
function restoreView(v){
  const byKey = key => $("panel").querySelector(`[data-key="${CSS.escape(key)}"]`);
  if (v.anchor){
    const el = byKey(v.anchor.key);
    if (el){ const d = el.getBoundingClientRect().top - v.anchor.top; if (Math.abs(d) > 1) window.scrollBy(0, d); }
  }
  $("wordPane").scrollTop = v.paneTop;
  const el = v.focus ? (v.focus.id ? document.getElementById(v.focus.id) : byKey(v.focus.key))
                     : (v.fromCand ? $("panel").querySelector(".cand") : null);   // 키보드로 고른 뒤엔 다음 단어의 첫 후보로
  if (!el || el.disabled) return;
  el.focus({preventScroll:true});
  if (v.focus && v.focus.id && typeof v.focus.ss === "number" && el.setSelectionRange){ try { el.setSelectionRange(v.focus.ss, v.focus.se); } catch(e){} }
}
/* 보이는 후보 앞에서부터 1~9 번호 (접힌 대본 상자 안은 빼고) */
function numberCands(){
  let n = 0;
  $("panel").querySelectorAll(".cand").forEach(b => {
    const num = b.querySelector(".num"); if (!num) return;
    if (n < 9 && !b.closest("details:not([open])")){ n++; num.textContent = n; num.classList.remove("blank"); b.dataset.n = n; b.setAttribute("aria-keyshortcuts", String(n)); }
    else { num.textContent = ""; num.classList.add("blank"); delete b.dataset.n; b.removeAttribute("aria-keyshortcuts"); }
  });
}

function renderPanel(){
  const w = file.words[cur], p = ensure(cur), s = state[cur];
  if (s.status==="pending" && !hasAny(cur)) s.status = "none";
  const same = renderedCur === cur;
  const view = captureView(same);
  const pane = $("wordPane"), panel = $("panel");
  const keepPic = same ? $("panePic") : null;       // 같은 단어를 다시 그릴 때(AI 답 도착 등)는 뜻 그림 칸을 그대로 옮겨 단다 — 그림이 다시 그려지지 않고 쓰던 메모도 남게
  pane.innerHTML = paneHtml();
  if (keepPic) $("panePic").replaceWith(keepPic);
  pane.querySelector(".word-text").textContent = w.word;
  panel.innerHTML = candsHtml();
  renderedCur = cur;
  numberCands();

  const skipNow = () => { remember(cur); state[cur] = {status:"skipped", ai: s.ai, gen: s.gen}; afterChoice(); };
  panel.querySelectorAll(".cand[data-i]").forEach(b => b.onclick = () => pick(+b.dataset.i));
  panel.querySelectorAll(".cand[data-t]").forEach(b => b.onclick = () => { remember(cur); pickToeic(cur, +b.dataset.t); afterChoice(); });
  panel.querySelectorAll(".cand[data-g]").forEach(b => b.onclick = () => { remember(cur); pickGen(cur, +b.dataset.g); afterChoice(); });
  if ($("genOne")) $("genOne").onclick = () => { if (!aiReady()){ toast(aiDenied ? aiErrorText(aiDenied) : "이 화면에서는 Claude를 쓸 수 없어요."); return; } runGen(cur, !!(state[cur].gen && !state[cur].gen.error)); };   // 이미 받은 목록이 있으면 '다시 생성' → 새로 묻기
  panel.querySelectorAll(".more").forEach(b => b.onclick = () => { p.offset[b.dataset.ser] = (p.offset[b.dataset.ser] || 0) + PER_SERIES; renderPanel(); });
  if ($("prev")) $("prev").onclick = () => go(-1);
  if ($("next")) $("next").onclick = () => go(1);
  if ($("skip")) $("skip").onclick = skipNow;
  if ($("aiSkip")) $("aiSkip").onclick = skipNow;
  if ($("reset")) $("reset").onclick = () => { const k = cur; state[k] = {status: backStatus(k), ai: s.ai, gen: s.gen}; touched.add(k); save(); renderList(); renderPanel(); checkDay(k); };
  if ($("aiOne")) $("aiOne").onclick = () => { if (!aiReady()){ toast(aiDenied ? aiErrorText(aiDenied) : "이 화면에서는 Claude를 쓸 수 없어요."); return; } runAI(cur, !!(state[cur].ai && !state[cur].ai.error)); };   // 이미 받은 답이 있으면 '다시 찾기' → 새로 묻기
  if ($("aiMore")) $("aiMore").onclick = () => { p.aiMore = true; renderPanel(); const c = panel.querySelectorAll(".aibox:not(.tbox) .cand")[AI_SHOW]; if (c) c.focus({preventScroll:true}); };
  if ($("trBox")){
    const k = cur;
    $("trBox").oninput = e => { state[k].translation = e.target.value; touched.add(k); save(); };
    $("trBox").onchange = () => checkDay(k);            // 다 쓰고 나가면(포커스가 떠나면) 저장본에도
  }
  if ($("reTr")) $("reTr").onclick = () => translateOne(cur, true);
  if ($("fillOne")) $("fillOne").onclick = () => fillMeanings(true);
  if ($("undo")) $("undo").onclick = undoLast;
  if ($("rGo")) $("rGo").onclick = () => { if (lastAction) go(lastAction.k - cur); };
  $("panePicRedraw").onclick = () => redrawPanePic(cur);
  $("panePicStop").onclick = stopDrawing;
  syncDrawUi();                                      // 그리는 중이면 새로 만든 칸의 버튼도 잠그고 "그리는 중…"을 보인다
  const sb = $("srcBox");
  if (sb) sb.addEventListener("toggle", () => { p.srcOpen = sb.open; numberCands(); });

  restoreView(view);
  if (!keepPic) showPanePic();
  setTimeout(() => autoAI(cur), 0);
}

/* ---- 뜻 그림: 지금 단어에 그림이 있으면 뜻 아래에 작은 미리보기(그림 칸 96px, 움직이지 않는 장면) + 메모 · [다시 그리기] ----
   그림·요청은 단어복습장의 뜻 그림 저장소(host.getPicStore — 이 기기 저장이면 null 이라 미리보기 없이), 그리기는 VocaPics.renderPicture */
const picStoreOf = () => (host && host.getPicStore && host.getPicStore()) || null;
/* picker 단어 k → 단어복습장 단어 모양(Word): DAY 저장과 같은 길(Anki txt 한 줄 → parseAnkiExport).
   뜻이 아직 없는 단어는 parseAnkiExport 가 빼므로 단어만 든 모양으로 */
function pickerWordOf(k){
  return host.parseAnkiExport(buildExportText({indices: [k], silent: true}).text)[0] || {word: file.words[k].word, senses: []};
}
let panePicToken = 0;                                  // 미리보기 차례표 — 그림을 읽는 사이 다른 단어로 넘어갔으면 늦게 온 그림은 버린다
async function showPanePic(){
  const token = ++panePicToken, box = $("panePic"), ps = picStoreOf();
  if (!box || !ps) return;
  const pic = await ps.get(file.words[cur].word);      // 던지지 않는다(못 읽으면 null)
  if (token !== panePicToken || !pic) return;
  const at = box.querySelector(".pk-panepic-img");
  if (!VocaPics.renderPicture(at, pic, {times: 0})) return;   // 그릴 수 없는 문서(장면·자산 없음, 모르는 캐릭터)면 숨긴 채
  box.hidden = false;
  at.querySelector("img.pic-img").addEventListener("error", () => { if (at.hidden) box.hidden = true; });   // 끝내 못 불러와 그림 칸이 닫히면(renderPicture) 미리보기도 닫는다
}
async function redrawPanePic(k){
  const ps = picStoreOf(), memo = $("panePicMemo");
  if (!ps || !memo || picDrawing) return;
  const word = file.words[k].word, token = panePicToken;
  setPaneFail("");
  const out = await redrawWord(pickerWordOf(k), memo.value, await ps.get(word), {pane: true});
  if (!out) return;
  const m = $("panePicMemo");                          // 그리는 사이 다른 단어로 넘어갔으면 칸이 새로 만들어졌을 수 있다
  if (token !== panePicToken || !m || !file || $("work").hidden) return;   // 넘어갔거나 작업 화면을 나갔다면(차례표가 달라짐) 지금 단어의 미리보기를 건드리지 않는다
  if (out.done) m.value = "";
  if (out.fail) setPaneFail(out.fail);
  if (out.saved) showPanePic();                        // 새 그림을 읽어 미리보기를 바꾼다
}
function setPaneFail(reason){
  const el = document.querySelector("#pk-panePic .pk-panepic-fail");
  if (el){ el.textContent = reason ? picFailText(reason) : ""; el.hidden = !reason; }
}

/* ---- 다시 그리기 = 앱 안 Claude 로 바로 그린다 (그림 보기 줄 · 작업 화면 미리보기가 같이 쓴다) ----
   sample.json 은 누른 버튼 한 번에 한 번만 부르고(drawPictures), 그리는 동안은 다른 [다시 그리기]를 잠근다. 한 번에 하나의 최종 잠금은 drawPictures 의 busy 다.
   앱 안 Claude 가 없거나 거절하면(aiReady 거짓) 예전처럼 요청만 쓰고 세션 안내를 보인다 */
const PIC_REDO_NOTE = '그림을 다시 그려 달라고 적어 두었어요. 세션에서 Claude 에게 "그림 그려줘"라고 말해 주세요.';
const PIC_HIDE_CODES = new Set(["not_granted", "sampling_disabled", "not_declared", "capability_disabled", "capability_removed"]);   // 이 화면에서 그리기를 끄는 오류
const PIC_ERRORS = {
  rate_limited: "지금은 그림을 그릴 수 없어요(사용량 제한). 잠시 뒤 다시 눌러 주세요.",
  session_expired: "claude.ai 로그인이 풀렸어요. 다시 로그인한 뒤 눌러 주세요.",
};
const picErrorText = code => PIC_ERRORS[code] || "그림을 그리지 못했어요. 잠시 뒤 다시 눌러 주세요.";
const picFailText = reason => `그리지 못했어요 — ${String(reason).replace(/[.\s]+$/, "")}. [다시 그리기]로 다시 해 보세요.`;
/* 지금 그리는 중이면 {ctl, key, row(그림 보기 줄이면 그 줄, 아니면 null), pane, bulk, text}. 버튼 잠금·[멈추기]에 쓴다.
   bulk = 'fill'([단어장 그림 채우기]) | 'day'(DAY 저장 뒤 [그림 그리기]) — 여러 장을 한 번에 그리는 길이고 text 가 "그림 5장 그리는 중…". 아니면 한 장을 다시 그리는 길 */
let picDrawing = null;
let dayPics = null;                                    // 방금 저장한 DAY 의 {words(단어복습장 단어 모양), left(그림도 fail 도 없는 단어)} — [그림 그리기] 대상. 저장하면 새로 바뀐다
let dayBusy = false;                                   // [그림 그리기] 가 그리고 난 뒤 새로 읽는 사이 — 낡은 개수로 다시 눌리지 않게
function stopDrawing(){ if (picDrawing) picDrawing.ctl.abort(); }
/* 그리는 중 화면: [다시 그리기]·[단어장 그림 채우기]·[그림 그리기] 는 모두 잠그고, "그리는 중…"+[멈추기] 는 그리기를 시작한 곳(줄 · 미리보기 · 채우기 · DAY 버튼)에만 보인다 */
function syncDrawUi(){
  const busy = !!picDrawing, bulkText = k => busy && picDrawing.bulk === k ? picDrawing.text : "";
  document.querySelectorAll("#pk-picsList .pic-redo, #pk-panePicRedraw").forEach(b => { b.disabled = busy; });
  $("dayPicsGo").disabled = busy || dayBusy;
  picsRows.forEach(r => { const run = r.li && r.li.querySelector(".pic-run"); if (run) run.hidden = !(busy && picDrawing.row === r); });
  const pr = document.querySelector("#pk-panePic .pk-panepic-run");
  if (pr) pr.hidden = !(busy && picDrawing.pane && file && file.words[cur] && VocaPics.picKey(file.words[cur].word) === picDrawing.key);
  [["picsFillRun", "fill"], ["dayPicsRun", "day"]].forEach(([id, k]) => { const el = $(id), t = bulkText(k); el.hidden = !t; el.firstElementChild.textContent = t; });
  syncPicsFill();
}
/* 한 단어를 다시 그린다. w = 단어복습장 단어 모양 · pic = 지금 그림 문서(없으면 null) · where = {row} | {pane: true}.
   → null(아무 일 없음: 잠김·정지 그림 물음에서 취소) | {done, saved, fail, cancelled}
     done = 요청·그림이 쓰였다(메모를 비워도 된다) · saved = 새 그림이 저장됐다 · fail = 줄에 적을 단어 탓 실패 까닭 · cancelled = [멈추기] */
async function redrawWord(w, memo, pic, where){
  const ps = picStoreOf();
  if (!ps || picDrawing) return null;
  if (!aiReady()){
    const done = await ps.request(w, "redraw", memo);
    toast(done ? PIC_REDO_NOTE : "요청하지 못했어요. 다시 눌러 주세요.");
    return {done};
  }
  if (VocaPics.assetUrl(pic)){                         // 정지 그림(자산만) → 코드 그림으로 바꿀지 먼저 묻는다
    const v = await askChoice({title: "지금 그림은 정지 그림이에요. 코드 그림으로 바꿀까요?", buttons: [["no", "취소"], ["go", "바꾸기", "primary"]]});
    if (v !== "go" || picDrawing) return null;
  }
  const ctl = new AbortController(), key = VocaPics.picKey(w.word);
  picDrawing = {ctl, key, row: where.row || null, pane: !!where.pane};
  syncDrawUi();
  let res;
  try { res = await VocaPics.drawPictures({sample, store: ps, chars: VocaPics.chars, words: [w], mode: "redraw", memo, signal: ctl.signal}); }
  finally { picDrawing = null; syncDrawUi(); }
  const wordFail = res.failed.find(f => f.code !== "save_failed");
  if (res.error === "busy") return null;               // 다른 곳이 그리는 중 — 요청도 쓰이지 않았다(한 번에 하나)
  if (res.error === "cancelled") return {cancelled: true};
  if (res.error && PIC_HIDE_CODES.has(res.error)){     // 이 화면에서는 그리기를 끈다(다른 AI 기능도 같이 숨음) — 요청은 이미 쓰였다
    aiDenied = res.error; toast(PIC_REDO_NOTE); return {done: true};
  }
  if (wordFail) return {fail: wordFail.reason};        // 단어 탓 실패(검사에 걸림·그리기 어렵다고 함·한 단어 거절) — 요청에 fail 이 남았다
  if (res.error){ toast(picErrorText(res.error)); return {error: res.error}; }
  if (res.failed.length){ toast("그림을 저장하지 못했어요. 다시 눌러 주세요."); return {error: "save_failed"}; }
  toast("다시 그렸어요.");
  return {done: true, saved: res.saved.length > 0};
}

/* ---- 여러 장 그리기: [단어장 그림 채우기] · DAY 저장 뒤 [그림 그리기] 가 같이 쓴다 (한 번에 PIC_DRAW_BATCH = 5장, sample.json 한 번) ---- */
/* 그림도 fail(지난 실패 기록)도 없는 단어만 남긴다(같은 단어키는 하나) — 엔진은 거르기 전에 앞 5개를 고르므로, 보내기 전에 여기서 걸러 5장을 다 채운다.
   fail 이 있는 단어는 그 줄의 [다시 그리기]로만 다시 그린다. items = [{w: 단어, pic, req}] (그림 보기 줄도 이 모양) */
const drawableOf = items => {
  const seen = new Set();
  return items.filter(x => { const k = VocaPics.picKey(x.w.word); if (seen.has(k) || x.pic || (x.req && x.req.fail)) return false; seen.add(k); return true; });
};
const pickBatch = items => items.slice(0, VocaPics.PIC_DRAW_BATCH);
/* 묶음(2장 이상)이 통째로 거절·잘림·빈 답이면 어느 단어 탓인지 모른다 → 그 단어키를 의심 목록에 넣고, 다음 누름부터는 의심 단어를 한 장씩 보낸다.
   한 장 호출은 저장하거나 fail 을 남기므로(drawPictures) 막던 단어가 빠지고 채우기가 앞으로 간다. 채우기·DAY 가 같이 쓰는, 이 화면이 열려 있는 동안의 목록이다 */
const PIC_BATCH_FAIL = new Set(["refused", "invalid_json", "empty_completion"]);
const PIC_BATCH_NOTE = "한꺼번에 그리지 못했어요. 다음부터 한 장씩 그려요. 다시 눌러 주세요.";
const picSuspects = new Set();
/* 보낼 단어를 고른다: 후보(그림도 fail 도 없는 단어, 누른 때 새로 구함) 중 의심 단어가 있으면 그 첫 단어 하나, 없으면 앞 5개. wordOf = 후보 → 단어 */
const pickDraw = (items, wordOf) => {
  const sus = items.find(x => picSuspects.has(VocaPics.picKey(wordOf(x).word)));
  return sus ? [sus] : pickBatch(items);
};
/* 호출 결과로 의심 목록을 고친다: 묶음 실패면 보낸 단어를 넣고, 그림이 생겼거나 fail 이 남은 단어는 뺀다 */
function noteSuspects(words, res){
  if (words.length >= 2 && PIC_BATCH_FAIL.has(res.error)){
    words.forEach(w => picSuspects.add(VocaPics.picKey(w.word)));
    res.batchFail = true;
    return;
  }
  [...res.saved, ...res.exists, ...res.skipped, ...res.failed.filter(f => f.code !== "save_failed").map(f => f.word)].forEach(w => picSuspects.delete(VocaPics.picKey(w)));
}
/* words 를 한 번에 그린다 → null(잠김·앱 안 Claude 없음) | drawPictures 결과(묶음이 통째로 실패했으면 batchFail). bulk = 'fill' | 'day' */
async function drawBatch(words, mode, bulk){
  const ps = picStoreOf();
  if (!ps || picDrawing || !aiReady() || !words.length) return null;
  const ctl = new AbortController();
  picDrawing = {ctl, key: null, row: null, pane: false, bulk, text: `그림 ${words.length}장 그리는 중…`};
  syncDrawUi();
  try {
    const res = await VocaPics.drawPictures({sample, store: ps, chars: VocaPics.chars, words, mode, signal: ctl.signal});
    noteSuspects(words, res);
    return res;
  }
  finally { picDrawing = null; syncDrawUi(); }
}
/* 결과를 알린다 → 'busy'(아무 일 없음) | 'cancel'(조용히) | 'hide'(이 화면에서 그리기를 껐다 — 알림은 부른 쪽이) | 'error' | 'done' */
function batchOutcome(res){
  if (res.error === "busy") return "busy";
  if (res.error === "cancelled") return "cancel";
  if (res.error && PIC_HIDE_CODES.has(res.error)){ aiDenied = res.error; return "hide"; }
  if (res.error && !res.failed.length){ toast(res.batchFail ? PIC_BATCH_NOTE : picErrorText(res.error)); return "error"; }   // 한 단어 호출의 거절은 failed 에 들어 있어 아래에서 "못 그렸어요"로 알린다
  const n = res.saved.length, k = res.failed.length;
  toast(n || k ? `그림 ${n}장을 그렸어요${k ? ` · ${k}장은 못 그렸어요` : ""}` : "새로 그릴 그림이 없어요.");
  return "done";
}

/* ---- DAY 저장 뒤 [그림 그리기]: 방금 저장한 DAY 의 단어 중 그림도 fail 도 없는 단어를 5장씩 그린다 (작업 화면 옆 칸에 남는다) ---- */
function syncDayPics(){
  const n = dayPics && dayPics.left ? dayPics.left.length : 0;
  $("dayPics").hidden = !(aiReady() && n > 0);
  $("dayPicsGo").textContent = `그림 없는 단어 ${n}개 — 그림 그리기`;
  syncDrawUi();
}
/* 단어마다 그림·요청을 새로 읽어 남은 단어를 센다(그림 문서가 다른 곳에서 생겼을 수도 있다) */
async function refreshDayPics(){
  const d = dayPics, ps = picStoreOf();
  if (!d || !ps) return;
  const state = new Map();
  await eachLimit(d.words, async w => {
    ps.forget(w.word);
    const pic = await ps.get(w.word);
    state.set(w, {w, pic, req: pic ? null : await ps.requestOf(w.word)});
  });
  if (dayPics !== d) return;                           // 그사이 다른 DAY 를 저장했거나 작업 화면을 나갔다
  d.left = drawableOf(d.words.map(w => state.get(w)).filter(Boolean)).map(x => x.w);
  syncDayPics();
}
/* 그 DAY 가 끝났다(처음 화면·덱 고르기·DB 올리기로 나감, 새 작업 시작): 대상을 비우고 칸을 숨긴다. 그리는 중이면 drawDay 가 dayPics !== d 로 알아채고 손을 뗀다 */
function resetDayPics(){ dayPics = null; syncDayPics(); }
function setDayPics(words){
  if (!aiReady() || !picStoreOf()) return;
  dayPics = {words, left: null};
  refreshDayPics();
}
async function drawDay(){
  const d = dayPics;
  if (!d || !d.left || !d.left.length || picDrawing || dayBusy || !aiReady()) return;
  dayBusy = true; syncDrawUi();
  try {
    const res = await drawBatch(pickDraw(d.left, w => w), "new", "day");
    if (!res) return;
    const kind = batchOutcome(res);
    if (kind === "hide"){ toast(DAY_PICS_NOTE); }
    if (kind === "busy" || dayPics !== d) return;
    await refreshDayPics();                            // 그림·요청이 달라졌다(취소·오류여도 요청은 쓰였다) — 새로 읽어 개수를 맞춘다
    if (kind === "done" && file && !$("work").hidden) showPanePic();   // 지금 단어의 그림이 새로 생겼을 수 있다
  } finally { dayBusy = false; syncDayPics(); }
}
const DAY_PICS_NOTE = '그림 요청을 넣어 두었어요. 세션에서 Claude 에게 "그림 그려줘"라고 말해 주세요.';

/* ---- 그림 보기 (첫 화면 [그림 보기] — 작업 세션 없이) ----
   Claude 가 그린 뜻 그림을 "최근 그린 그림"(그림 문서 at 최신 순) 또는 단어장별로 모아 본다. 줄마다 그림(멈춘 장면 · 칸 높이 고정) · 단어 · 뜻 · 상태 ·
   메모 + [다시 그리기]. 단어장이면 [단어장 그림 채우기] = 그림도 요청도 없는 단어만 한 번에 요청(queueMissing — 다시 그리기 메모는 덮어쓰지 않음).
   저장소 메서드에는 늘 그 줄의 단어(word)를 넘긴다 — recent() 의 key(문서 id)는 picKey 가 멱등이 아니라 쓰지 않는다(판단 R10) */
const PICS_RECENT = 40;          // "최근 그린 그림" 개수(판단 R8)
const PICS_READS = 6;            // 한 번에 읽는 단어 수 — 단어마다 get → requestOf 차례로라 동시에 오가는 읽기도 6개까지
const PIC_STATUS_KIND = {"그림 있음": "have", "그림 없음": "none", "그림 대기 중": "wait", "다시 그리기 요청됨": "redo"};   // 상태 글자 → 색(.pic-status[data-s])
let picsToken = 0, picsRows = [], picsLoading = false, picsFilling = false;   // 목록 차례표(늦게 온 목록은 버림) · 지금 목록의 줄 · 읽는 중 · 채우는 중

/* 입구: 그림 저장소가 없으면(이 기기 저장) 버튼을 끄고 안내를 보인다 */
function renderPicsEntry(){
  const has = !!picStoreOf();
  $("picsOpen").disabled = !has;
  $("picsNote").hidden = has;
}
async function openPicsView(){
  if (!picStoreOf()) return;
  $("start").hidden = true; $("picsView").hidden = false;
  window.scrollTo({top: 0});
  await fillPicsWhich();
  if (!$("picsView").hidden) loadPicsList();         // 그사이 [처음 화면으로]를 눌렀으면 읽지 않는다
}
function closePicsView(){
  ++picsToken;
  $("picsView").hidden = true; $("start").hidden = false;
  window.scrollTo({top: 0});
}
/* 고르는 칸: 최근 그린 그림 + 단어장마다 "폴더 › … › 단어장"(값 = 단어장 id). 앞서 고른 단어장이 아직 있으면 그대로 */
async function fillPicsWhich(){
  const sel = $("picsWhich"), prev = sel.value, S = host.Store;
  let opts = [];
  try {
    const [folders, decks] = await Promise.all([S.allFolders(), S.allDecks()]);
    opts = await Promise.all(decks.map(async d => {
      const f = folders.find(x => x.id === d.folderId);
      return [String(d.id), [...(f ? await S.pathOf(f) : []).map(x => x.name), d.name].join(" › ")];
    }));
  } catch(e){}
  opts.sort((a, b) => a[1].localeCompare(b[1], "ko", {numeric: true}));
  sel.innerHTML = `<option value="recent">최근 그린 그림</option>` + opts.map(([v, label]) => `<option value="${esc(v)}">${esc(label)}</option>`).join("");
  sel.value = opts.some(o => o[0] === prev) ? prev : "recent";
}
/* 지금 단어장에서 아직 그릴 단어(그림도 fail 도 없는 단어) — 줄에 읽어 둔 그림·요청 기준 */
const picsLeft = () => drawableOf(picsRows.filter(r => r.w));
/* [단어장 그림 채우기]: 앱 안 Claude 가 있으면 글자에 남은 개수를 붙이고 0 이면 끈다(없으면 예전처럼 요청만 쓰므로 글자·켜짐 그대로). 그리는 중에는 잠근다 */
const syncPicsFill = () => {
  const b = $("picsFill"), deck = $("picsWhich").value !== "recent", count = aiReady() && deck && !picsLoading, left = count ? picsLeft().length : 0;
  b.textContent = count ? `단어장 그림 채우기 — 남은 ${left}개` : "단어장 그림 채우기";
  b.disabled = picsLoading || picsFilling || !!picDrawing || !deck || (count && !left);
};
/* items 마다 fn 을 부르되 한 번에 PICS_READS 개까지만 — 단어장이 커도 db 읽기를 한꺼번에 쏟지 않게 */
async function eachLimit(items, fn){
  let next = 0;
  const worker = async () => { while (next < items.length) await fn(items[next++]); };
  await Promise.all(Array.from({length: Math.min(PICS_READS, items.length)}, worker));
}
async function findDeck(id){
  try { return (await host.Store.allDecks()).find(d => String(d.id) === id) || null; } catch(e){ return null; }
}
/* 고른 목록을 읽어 그린다. 줄의 그림·요청을 다 읽은 뒤 한 번에 그린다(읽는 동안 줄이 밀리지 않게) */
async function loadPicsList(){
  const token = ++picsToken, ps = picStoreOf(), which = $("picsWhich").value, list = $("picsList"), state = $("picsState");
  picsRows = []; list.innerHTML = ""; list.setAttribute("aria-busy", "true");
  picsLoading = true; syncPicsFill();
  state.textContent = "그림을 읽는 중…";
  let rows = [], deck = null, recentFailed = false;
  if (ps && which === "recent"){
    const got = await ps.recent(PICS_RECENT);              // null = 읽지 못함(db 오류) — 빈 목록([])은 아직 그린 그림이 없다는 뜻
    recentFailed = got === null;
    rows = (got || []).filter(p => typeof p.word === "string" && p.word.trim()).map(p => {
      const req = p.req && typeof p.req === "object" ? p.req : null;   // 그 그림을 그린 요청(처음 요청 그대로) — 뜻 · 다시 요청할 모양
      return {word: p.word, w: null, pic: p, req: null, h: req && req.example2 ? 96 : 128, senses: req && Array.isArray(req.senses) ? req.senses.filter(s => s && typeof s === "object") : [], sense: p.sense};
    });
  } else if (ps && (deck = await findDeck(which))){
    rows = (deck.words || []).filter(w => w && w.word).map(w => ({word: w.word, w, pic: null, req: null, h: VocaPics.pictureHeight(w), senses: w.senses || []}));
  }
  if (token !== picsToken) return;
  rows.forEach(r => { r.key = VocaPics.picKey(r.word); ps.forget(r.word); });   // 판단 R12: 오래 열어 둔 페이지가 기억해 둔 낡은 답(없다는 답 포함) 대신 새로 읽는다
  let done = 0;
  await eachLimit(rows, async r => {
    if (token !== picsToken) return;
    if (r.w) r.pic = await ps.get(r.word);                 // 최근 줄은 그림 문서를 이미 받았다
    r.req = await ps.requestOf(r.word);
    if (token === picsToken) state.textContent = `그림을 읽는 중… ${++done} / ${rows.length}`;
  });
  if (token !== picsToken) return;
  picsRows = rows;
  list.innerHTML = rows.map(picRowHtml).join("");
  rows.forEach((r, i) => {
    r.li = list.children[i];
    if (r.pic) VocaPics.renderPicture(r.li.querySelector(".pic-at"), r.pic, {times: 0});   // 그릴 수 없는 문서·끝내 못 불러온 그림이면 칸만 숨고 줄(글자·버튼)은 그대로
    r.li.querySelector(".pic-redo").onclick = () => redrawPicRow(r);
    r.li.querySelector(".pic-stop").onclick = stopDrawing;
  });
  syncDrawUi();                                          // 그리는 중에 목록을 새로 열었으면 새 줄의 버튼도 잠근다(그리는 줄은 이 목록에 없다)
  state.textContent = !ps ? "" : which === "recent" ? (rows.length ? `최근에 그린 순서로 ${rows.length}개` : recentFailed ? "최근 그림을 읽지 못했어요. 잠시 뒤 다시 열어 주세요." : "아직 그린 그림이 없어요.")
    : !deck ? "단어장을 찾지 못했어요." : rows.length ? `단어 ${rows.length}개 · 그린 그림 ${rows.filter(r => r.pic).length}개` : "이 단어장에는 단어가 없어요.";
  list.setAttribute("aria-busy", "false");
  picsLoading = false; syncPicsFill();
}
/* 그림 보기 한 줄: 그림 칸(높이 고정 — renderPicture 가 칸을 바로 열므로) · 단어 · 뜻 · 상태 · 메모 · [다시 그리기] */
function picRowHtml(r){
  const status = VocaPics.statusOf(r.pic, r.req), fail = r.req && r.req.fail && r.req.fail.reason;   // 지난 실패(picq.fail)가 남은 줄은 처음부터 그 까닭을 보인다
  const mean =r.senses.length ? r.senses.map(s => `<span class="ml">${s.pos ? `<span class="pos ${POS_CLASS[s.pos] || ""}">${esc(s.pos)}</span>` : ""}${esc(s.text || "")}</span>`).join("") : esc(r.sense || "");
  return `<li class="pic-row" data-key="${esc(r.key)}"><div class="pic-at" style="height:${r.h}px" hidden></div>
    <div class="pic-text"><div class="pic-word">${esc(r.word)}</div><div class="pic-mean">${mean}</div><span class="pic-status" data-s="${PIC_STATUS_KIND[status]}">${esc(status)}</span>
      <div class="pic-fail" role="status"${fail ? "" : " hidden"}>${fail ? esc(picFailText(fail)) : ""}</div>
      <div class="pic-run" role="status" hidden><span>그리는 중…</span><button class="btn pic-stop">멈추기</button></div></div>
    <div class="pic-ask"><input class="pic-memo" placeholder="바라는 점 (예: 비교로)" aria-label="${esc(r.word)} 그림을 다시 그릴 때 바라는 점" autocomplete="off"><button class="btn pic-redo">다시 그리기</button></div></li>`;
}
function setPicStatus(r){
  const el = r.li && r.li.querySelector(".pic-status"), s = VocaPics.statusOf(r.pic, r.req);
  if (el){ el.textContent = s; el.dataset.s = PIC_STATUS_KIND[s]; }
}
/* 줄의 [다시 그리기]: 단어장 줄은 그 단어, 최근 줄은 그림 문서의 req(+ 줄의 단어)로 요청한다. req 가 없으면 단어장들에서 같은 단어키의 단어로 */
async function redrawPicRow(r){
  const ps = picStoreOf(), memo = r.li.querySelector(".pic-memo"), btn = r.li.querySelector(".pic-redo");
  if (!ps || picDrawing) return;
  btn.disabled = true;                                     // 요청을 쓰는 사이 두 번 눌리지 않게(그리는 동안은 syncDrawUi 가 잠근다)
  const req = r.pic && r.pic.req && typeof r.pic.req === "object" ? r.pic.req : null;
  const w = r.w || (req ? {...req, word: r.word} : await deckWordOf(r.word));
  const rows = () => picsRows.includes(r) ? picsRows.filter(x => x.key === r.key) : [];   // 그리는 사이 다른 목록으로 바뀌었으면 이 줄들은 이미 없다 — 건드리지 않는다(같은 단어가 두 줄이면 둘 다)
  rows().forEach(x => setPicFail(x, ""));
  const out = await redrawWord(w, memo.value, r.pic, {row: r});
  syncDrawUi();
  if (!out) return;
  if (out.done) memo.value = "";
  if (!rows().length) return;
  if (out.fail) rows().forEach(x => setPicFail(x, out.fail));
  if (out.cancelled || out.error || out.saved || out.fail) await refreshPicRows(rows());   // 그림·요청이 달라졌을 수 있다 — 새로 읽어 그림·상태를 맞춘다
  else rows().forEach(x => { x.req = {reason: "redraw"}; setPicStatus(x); });             // 요청만 쓴 길(앱 안 Claude 없음·거절): 상태 글자만
}
function setPicFail(r, reason){
  const el = r.li && r.li.querySelector(".pic-fail");
  if (el){ el.textContent = reason ? picFailText(reason) : ""; el.hidden = !reason; }
}
/* 그린 뒤: 줄의 그림·요청을 db 에서 새로 읽어 그림 칸과 상태를 맞춘다(목록 전체를 다시 그리지 않는다). 단어 탓 실패 글은 지금 줄에 적은 것을 그대로 둔다 */
async function refreshPicRows(rows){
  const ps = picStoreOf();
  for (const r of rows){
    ps.forget(r.word);
    r.pic = await ps.get(r.word);
    r.req = await ps.requestOf(r.word);
    if (!r.li || !r.li.isConnected) continue;
    const at = r.li.querySelector(".pic-at");
    if (r.pic) VocaPics.renderPicture(at, r.pic, {times: 0}); else at.hidden = true;
    setPicStatus(r);
  }
}
async function deckWordOf(word){
  const key = VocaPics.picKey(word);
  let decks = [];
  try { decks = await host.Store.allDecks(); } catch(e){}
  for (const d of decks) for (const w of d.words || []) if (w && VocaPics.picKey(w.word) === key) return w;
  return {word, senses: []};
}
/* [단어장 그림 채우기]: 앱 안 Claude 가 있으면 그릴 수 있는 단어(그림도 fail 도 없는 단어) 앞 5개를 바로 그린다(drawFill).
   없거나 거절되면 예전처럼 그림도 요청도 없는 단어를 요청으로만 넣는다(queueFill) */
async function fillPics(){
  const ps = picStoreOf(), which = $("picsWhich").value, token = picsToken;
  if (!ps || which === "recent" || picsFilling || picDrawing) return;
  picsFilling = true; syncPicsFill();
  try { if (aiReady()) await drawFill(ps, which, token); else await queueFill(ps, which, token, 0); }
  finally { picsFilling = false; syncPicsFill(); }
}
async function drawFill(ps, which, token){
  const rows = pickDraw(picsLeft(), r => r.w);                                         // 줄(앞 5개 · 묶음이 실패한 적 있으면 의심 단어 한 장) — 단어장 순서
  if (!rows.length) return;
  const asked = rows.filter(r => !r.req).length;                                       // 요청이 아직 없던 줄 수(엔진이 이 호출에서 새로 쓰는 요청)
  const res = await drawBatch(rows.map(r => r.w), "fill", "fill");
  if (!res) return;
  const kind = batchOutcome(res);
  if (kind === "busy") return;
  if (kind === "hide"){ await queueFill(ps, which, token, asked); return; }            // 거절됐다: 이 화면은 요청만 쓴다 — 엔진이 이미 쓴 요청 + 나머지
  if (token !== picsToken) return;                                                      // 그사이 다른 목록으로 바뀌었다 — 저장은 됐고 새 목록 줄은 건드리지 않는다
  await refreshPicRows(rows);                                                           // 그림·요청이 달라졌다(취소·오류여도 요청은 쓰였다)
  res.failed.filter(f => f.code !== "save_failed").forEach(f => rows.filter(r => r.key === VocaPics.picKey(f.word)).forEach(r => setPicFail(r, f.reason)));
}
/* 요청만 넣는다: 고른 단어장에서 그림도 요청도 없는 단어를 요청으로 넣는다. 그 뒤 요청이 생겼을 수 있는 줄(그림도 요청도 없던 줄)만 요청을 새로 읽어 상태를 바꾼다.
   extra = 이미 이 누름에서 새로 쓴 요청 수(알림에 더한다) */
async function queueFill(ps, which, token, extra){
  const deck = await findDeck(which);
  if (!deck) return;
  const words = deck.words || [];
  words.forEach(w => ps.forget(w && w.word));           // 판단 R12: 낡은 "그림 없음" 기억으로 이미 그림 있는 단어에 요청이 생기지 않게
  const n = await ps.queueMissing(words, "fill") + extra;
  toast(n ? `그림 요청 ${n}개를 넣었어요. 세션에서 Claude 에게 "그림 그려줘"라고 말해 주세요.` : "새로 넣을 그림 요청이 없어요(모두 그림이 있거나 이미 요청돼 있어요).");
  const empty = token === picsToken ? picsRows.filter(r => !r.pic && !r.req) : [];
  await eachLimit(empty, async r => { r.req = await ps.requestOf(r.word); });
  if (token === picsToken) empty.forEach(setPicStatus);
}

function pick(i){
  const p = pools[cur], prev = state[cur];
  remember(cur);
  const aiPick = prev.ai && prev.ai.picks ? prev.ai.picks.find(x=>x.idx===i) : null;
  state[cur] = {status:"picked", idx:i, sentHtml: highlight(i,p.re), label: labelOf(i), translation: aiPick ? aiPick.translation : "", ai: prev.ai, gen: prev.gen};
  const k = cur;
  afterChoice();
  if (!aiPick && aiReady()) translateOne(k);
}
function afterChoice(){
  const k = cur;
  save();
  const last = cur >= file.words.length - 1;
  if (!last) cur++;                                   // 고르면 바로 다음 단어로
  renderList(); renderPanel();
  if (last) toast(state.some(s => s.status==="pending") ? "마지막 단어예요. 목록에서 아직 안 고른 단어를 확인하세요." : "마지막 단어까지 골랐어요.");
  window.scrollTo({top:0});
  checkDay(k);
}
function go(d){ const j=cur+d; if (j<0||j>=file.words.length) return; cur=j; save(); renderList(); renderPanel(); window.scrollTo({top:0}); }

function toeicStatus(){
  const el = $("toeicState"); if (!el) return;
  $("btnToeicAll").disabled = !TOEIC.length;
  if (!TOEIC.length){ el.textContent = "노랭이 예문이 비어 있어요. 사이드의 대본 DB에서 toeic.js 를 다시 올려 주세요."; return; }
  if (!file){ el.textContent = ""; $("toeicCount").textContent = `${TOEIC.length.toLocaleString()}개`; return; }
  const n = pools.filter(p => p.toeic.length).length, kept = state.filter(s => s.status === "kept").length;
  $("toeicCount").textContent = `${n}/${file.words.length}`;
  el.textContent = kept ? `기존 예문 ${kept}개는 건너뛰어요.` : "";
}
async function fillAllToeic(){
  const targets = file.words.map((_,k)=>k).filter(k => pools[k].toeic.length && state[k].status !== "picked" && state[k].status !== "kept");
  const picked = file.words.map((_,k)=>k).filter(k => pools[k].toeic.length && state[k].status === "picked" && state[k].toeic === undefined);
  let over = false;
  if (picked.length) over = (await askChoice({title: `이미 예문을 고른 단어가 ${picked.length}개 있어요`, message: "이 단어들도 노랭이 예문으로 바꿀까요?",
    buttons: [["over", "노랭이로 바꾸기"], ["keep", "고른 예문은 두기", "primary"]]})) === "over";
  const list = over ? targets.concat(picked) : targets;
  list.forEach(k => { pickToeic(k, pools[k].toeic[0]); touched.add(k); });
  save(); renderList(); renderPanel();
  toast(`${list.length}개 단어를 노랭이 예문으로 채웠어요. 뜻이 여러 개인 단어는 다른 예문으로 바꿀 수 있어요.`);
  [...new Set(list.map(k => dayKeyOf(file.words[k], file)))].forEach(key => checkDayKey(key));
}

/* ============ 내보내기 ============ */
function exportMeaning(k){
  const mp = meaningParts(k);
  if (mp) return mp.map(p => `<span class="pos ${POS_CLASS[p.pos]}">${esc(p.pos)}</span>${esc(p.text)}`).join("<br>");
  return file.words[k].meaning;
}
/* ============ 내보내기: 항상 단어 · 발음 · 뜻 · 예문 · 예문해석 · 출처 ============ */
const FIELDS = ["단어", "발음", "뜻", "예문", "예문해석", "출처"];
const SOUND_RE = /\[sound:[^\]]*\]/gi;
/* 덱 이름 → 파일 이름: 파일 이름에는 ':'를 쓸 수 없어서 Anki처럼 '::'를 '__'로 */
const deckFileName = deck => String(deck || "예문").split("::").map(x => x.replace(/[\\\/:*?"<>|]/g, "_").trim()).join("__");
function splitSound(word, pron){
  const w = String(word || ""), p = String(pron || "");
  const tags = [...(w.match(SOUND_RE) || []), ...(p.match(SOUND_RE) || [])];
  const uniq = [...new Set(tags)];
  const extra = p.replace(SOUND_RE, "").trim();              // 발음 필드에 소리 태그 말고 다른 내용이 있으면 살림
  return {word: w.replace(SOUND_RE, "").replace(/\s+/g, " ").trim(), pron: [extra, ...uniq].filter(Boolean).join(" "), moved: (w.match(SOUND_RE) || []).length > 0};
}
/* k번째 단어의 내보낼 한 줄(필드 이름 → 값). Anki txt · MD 가 같이 쓴다 */
function exportRow(k){
  const isPkg = !!file.apkg, F = isPkg ? file.apkg.fields : [];
  const w = file.words[k], s = state[k], isPicked = s.status === "picked";
  const old = name => { if (!isPkg) return (w.cols && w.cols[name]) || ""; const i = F.indexOf(name); return i >= 0 ? (w.flds[i] || "") : ""; };
  const wordRaw = old("단어") || (isPkg ? w.raw.word : w.word);
  const snd = splitSound(wordRaw, old("발음"));
  let meaning = old("뜻") || (isPkg ? w.raw.meaning : "") || (w.filled ? esc(w.meaning) : w.meaning);   // AI가 채운 뜻은 글자 그대로 내보낸다
  if (!/class="[^"]*\bpos\b/.test(meaning) && meaningParts(k)) meaning = exportMeaning(k);
  const row = {
    "단어": snd.word, "발음": snd.pron, "뜻": meaning,
    "예문": isPicked ? s.sentHtml : old("예문"),
    "예문해석": isPicked ? esc(s.translation || "") : old("예문해석"),
    "출처": isPicked ? s.label : old("출처"),
  };
  return {row, isPicked, moved: snd.moved};
}
const exportDeck = () => file.apkg ? file.apkg.deck : $("deck").value.trim();
const exportFileName = (deck, ext) => (deckFileName(deck).replace(/\.+$/, "") || "예문") + ext;      // 26.12.03. 처럼 끝이 점이면 '..txt' 가 되지 않게
/* 내보낼 Anki txt 내용 만들기. opts.indices 가 있으면 그 단어들만 (DAY 저장용) */
function buildExportText(opts = {}){
  const only = opts.indices ? new Set(opts.indices) : null;
  const isPkg = !!file.apkg;
  const clean = v => String(v).replace(/[\t\r\n]+/g, " ");
  const deck = exportDeck();
  const nt = isPkg ? file.apkg.notetype : $("notetype").value.trim();
  const out = ["#separator:tab", "#html:true"];
  if (nt) out.push("#notetype:" + nt);
  if (isPkg) out.push("#guid column:1", "#columns:guid\t" + FIELDS.join("\t"));
  else { if (deck) out.push("#deck:" + deck); out.push("#columns:" + FIELDS.join("\t")); }
  const F = isPkg ? file.apkg.fields : [];
  let picked = 0, moved = 0, withEx = 0;
  file.words.forEach((w, k) => {
    if (only && !only.has(k)) return;
    const {row, isPicked, moved: mv} = exportRow(k);
    if (mv) moved++;
    if (isPicked) picked++;
    if (htmlText(row["예문"])) withEx++;
    out.push([...(isPkg ? [w.guid] : []), ...FIELDS.map(f => clean(row[f]))].join("\t"));
  });
  const missing = isPkg ? FIELDS.filter(f => !F.includes(f)) : [];
  return {text: out.join("\n") + "\n", name: exportFileName(deck, ".txt"), deck, nt, picked, moved, withEx, missing, total: only ? only.size : file.words.length};
}
function showGuide(info){
  $("gName").textContent = info.name;
  $("gSummary").textContent = `${info.deck} · 카드 ${info.total}개 · 새 예문 ${info.picked}개` + (info.moved ? ` · 발음 옮김 ${info.moved}개` : "");
  $("gWarn").hidden = !(info.missing && info.missing.length);
  if (info.missing && info.missing.length) $("gWarn").textContent = `노트 유형에 ${info.missing.join(", ")} 필드가 없어요. Anki에서 필드를 추가하고 순서를 단어 · 발음 · 뜻 · 예문 · 예문해석 · 출처로 맞춘 뒤 가져오세요.`;
  $("gNotetype").textContent = info.notetype;
  $("guide").showModal();
}


/* ============ AI (Claude) ============ */
function applyPick(k, cands, r){
  const w = file.words[k];
  const picks = ((r && r.picks) || []).filter(x => cands[x.no-1] !== undefined).slice(0,6)
    .map(x => ({idx: cands[x.no-1], sense: String(x.sense||""), translation: String(x.translation||"")}));
  const meaning = validMeaning(r && r.meaning, w.meaning) ? r.meaning.map(p=>({pos:p.pos, text:p.text.trim()})) : null;
  state[k].ai = {meaning, picks, none: picks.length===0, meaningWarn: !meaning};
  const s = state[k];
  if (s.status==="picked" && !s.translation){ const hit = picks.find(p=>p.idx===s.idx); if (hit) s.translation = hit.translation; }
}
function aiFailed(k, e){
  const code = e && e.code;
  if (code === 'not_granted') aiDenied = code;               // 거절: 이 화면에서는 AI 없이
  else state[k].ai = {error: aiErrorText(code)};
}
async function runAI(k, fresh){
  if (aiBusy.has(k) || !aiReady() || !file.words[k].meaning) return;   // 뜻을 아직 못 찾은 단어는 뜻부터
  const w = file.words[k], cands = aiCandidates(k);
  aiBusy.add(k); if (k===cur) renderPanel();
  try { applyPick(k, cands, await askJson(sample, pickPrompt({word: w.word, meaning: w.meaning, blocks: cands.map(i => contextBlock(i, 1))}), {fresh})); }
  catch (e) { aiFailed(k, e); }
  aiBusy.delete(k);
  save();
  if (k===cur) renderPanel();
  renderList();
}
/* 대본 기반 예문 만들기: 버튼을 눌렀을 때만 부른다 (전체 추천·자동 찾기에는 넣지 않음) */
const genWorks = () => { const seen = new Set(), out = []; for (const src of DB.sources){ if (seen.has(src[1])) continue; seen.add(src[1]); out.push({name: src[1], en: src[2] || TITLE_EN[src[1]] || ""}); } return out; };
async function runGen(k, fresh){
  if (genBusy.has(k) || !aiReady() || !file.words[k].meaning) return;
  const f = file, w = file.words[k], p = ensure(k), works = genWorks();
  genBusy.add(k); if (k===cur) renderPanel();
  let gen;
  try { gen = {items: cleanGen(await askJson(sample, genPrompt({word: w.word, meaning: w.meaning, works}), {fresh}), {works, has: t => !!p.re && p.re.test(deaccent(t).toLowerCase())})}; }
  catch (e) { const code = e && e.code; if (code === 'not_granted') aiDenied = code; else gen = {items: [], error: aiErrorText(code).replace("'다시 찾기'", "'다시 시도'")}; }
  if (f !== file || !state[k]) return;                   // 그사이 다른 단어장을 열었으면 그만둔다 (genBusy 는 startWork 가 비웠다)
  genBusy.delete(k);
  if (gen){ state[k].gen = gen; delete state[k].genPick; }   // 새 목록이 오면 고른 번호만 지운다 (고른 예문은 그대로)
  save();
  if (k===cur) renderPanel();
}
/* 단어만 적힌 파일: 뜻이 빈 단어의 뜻을 Claude 가 여러 개씩 한 번에 찾아 채운다. 찾은 뜻은 진행 기록과 함께 저장된다 */
const FILL_CHUNK = 20, FILL_AUTO_MAX = 60;   // 빈 뜻이 이보다 많으면 저절로 묻지 않는다 ('뜻 찾기'를 눌렀을 때만 — Claude 사용량은 보는 사람 몫)
let fillBusy = false;
async function fillMeanings(fresh){
  if (fillBusy || !file || !aiReady() || pools.length !== file.words.length) return;
  const f = file, todo = file.words.map((w, k) => k).filter(k => !file.words[k].meaning);
  if (!todo.length) return;
  if (todo.length > FILL_AUTO_MAX){
    if (!fresh) return;                                      // 저절로는 묻지 않는다
    const go = await askChoice({title: `뜻이 없는 단어가 ${todo.length}개 있어요`, message: `Claude에게 ${Math.ceil(todo.length / FILL_CHUNK)}번에 나눠 물어볼까요?`, buttons: [["no", "그만두기"], ["go", "뜻 찾기", "primary"]]});
    if (go !== "go" || fillBusy || f !== file) return;
  }
  let done = 0, found = 0;
  fillBusy = true;
  try {
    renderPanel();
    for (let a = 0; a < todo.length; a += FILL_CHUNK){
      $("aiProg").innerHTML = `<span class="spin">◌</span> 뜻 찾는 중 ${done} / ${todo.length}`;
      const part = todo.slice(a, a + FILL_CHUNK), words = part.map(k => f.words[k].word);
      const got = cleanMeanings(await askJson(sample, meaningsPrompt(words), {fresh}), words);
      if (f !== file) return;                                // 그사이 다른 단어장을 열었으면 그만둔다
      part.forEach((k, i) => {
        if (!got[i]) return;
        const w = file.words[k]; w.meaning = got[i]; w.filled = true; found++;
        pools[k] = makePool(w); ensure(k);                     // 뜻에 따라 달라지는 것(품사 점수·노랭이 뜻)을 다시 계산
        if (state[k].status === "none" && hasAny(k)) state[k].status = "pending";   // 뜻이 생겨 노랭이 예문이 맞게 된 단어
        checkDay(k, true);                                     // 이미 다 고른 DAY 면 뜻이 든 채로 다시 저장 (알림 없이)
      });
      done += part.length;
      save(); renderList(); if (part.includes(cur)) renderPanel();
    }
    if (found < todo.length) toast(`뜻을 찾지 못한 단어가 ${todo.length - found}개 있어요.`);
  } catch (e) { const code = e && e.code; if (code === 'not_granted') aiDenied = code; toast(aiErrorText(code).replace("'다시 찾기'", "'뜻 찾기'")); }
  finally {
    fillBusy = false;
    if (f === file){ $("aiProg").textContent = ""; renderPanel(); toeicStatus(); }
    else if (file) fillMeanings();                            // 그사이 연 새 단어장의 빈 뜻
  }
}
async function translateOne(k, fresh){
  const s = state[k], w = file.words[k];
  if (!aiReady() || s.status!=="picked" || s.idx === undefined) return;   // 대본에서 고른 문장만 (노랭이·생성 예문은 앞뒤 문맥이 없음)
  const shows = () => k===cur || (lastAction && lastAction.k===k);   // 지금 단어이거나 "방금 고른 것" 띠에 보이는 단어
  s.translating = true; if (shows()) renderPanel();
  try {
    const r = await askJson(sample, translatePrompt({word: w.word, meaning: w.meaning, block: contextBlock(s.idx, 2)}), {fresh});
    if (state[k].idx === s.idx) s.translation = String((r && r.translation) || "");
  } catch (e) { if (e && e.code === 'not_granted') aiDenied = e.code; toast(aiErrorText(e && e.code)); }
  s.translating = false; save();
  if (shows()) renderPanel();
  if (state[k] === s) checkDay(k, true);               // 해석이 늦게 와도 저장본에 (알림 없이)
}
/* 전체 추천: 버튼을 눌렀을 때만. 여러 단어를 묶어 차례로, 한도·거절이면 멈추고 다시 시도하지 않음 */
async function runAll(){
  if (!aiReady()){ toast(aiDenied ? aiErrorText(aiDenied) : "이 화면에서는 Claude를 쓸 수 없어요."); return; }
  const idx = file.words.map((_,k)=>k).filter(k => state[k].status !== "kept" && !aiBusy.has(k) && file.words[k].meaning);
  idx.forEach(ensure);
  const todo = idx.filter(k => pools[k].total && !(state[k].ai && !state[k].ai.error));
  const noEx = idx.filter(k => !pools[k].total && !(state[k].ai && state[k].ai.meaning));
  const all = todo.concat(noEx);
  if (!all.length){ $("aiProg").textContent = "모든 단어의 AI 추천이 끝났어요."; return; }
  const items = all.map(k => { const c = aiCandidates(k); return {k, cands: c, word: file.words[k].word, meaning: file.words[k].meaning, blocks: c.map(i => contextBlock(i, 1))}; });
  $("btnAiAll").disabled = true;
  all.forEach(k => aiBusy.add(k)); renderPanel();
  let done = 0; const total = all.length;
  const tick = () => $("aiProg").innerHTML = `<span class="spin">◌</span> ${done} / ${total} 처리 중`;
  tick();
  const got = new Set();
  const r = await runBatches({sample, batches: packBatches(items), onResult: (it, res) => {
    aiBusy.delete(it.k); got.add(it.k);
    if (res.error) state[it.k].ai = {error: res.error}; else applyPick(it.k, it.cands, res);
    done++; tick();
    if (it.k === cur) renderPanel();
  }});
  all.forEach(k => aiBusy.delete(k));
  if (r.stoppedBy === 'not_granted') aiDenied = 'not_granted';
  /* 멈췄으면 못 받은 단어에 그 까닭을 남김 → 그 단어를 열어도 저절로 다시 묻지 않고 '다시 시도' 버튼만 */
  if (r.stoppedBy) all.forEach(k => { if (!got.has(k) && !(state[k].ai && !state[k].ai.error)) state[k].ai = {error: aiErrorText(r.stoppedBy)}; });
  save(); renderList(); renderPanel();
  const errs = all.filter(k => state[k].ai && state[k].ai.error).length;
  $("aiProg").textContent = r.stoppedBy ? `${done} / ${total} 하고 멈췄어요. ${aiErrorText(r.stoppedBy)}`
    : errs ? `완료 · ${errs}개는 오류가 났어요. 해당 단어에서 다시 찾기를 누르세요.` : "전체 AI 추천이 끝났어요.";
  $("btnAiAll").disabled = false;
}

/* ============ 대본 DB ============ */
const indexRef = () => dbApi.collection('data/users/' + uid).doc('pickerDb');
function initDB(r){
  DB = r.SENTENCE_DB;
  NORM = DB.rows.map(x => deaccent(x[1]).toLowerCase());
  SERIES = [...new Set(DB.sources.map(s => s[0]))];
  SERIES.sort((a, b) => (a === "해리포터") - (b === "해리포터"));   // 해리포터는 예문 후보 중 가장 마지막 순서로
  TOEIC = r.TOEIC_DB || [];
  TNORM = TOEIC.map(e => deaccent(e[0]).toLowerCase());
  dbIndex = r.index || dbIndex;
  const d = dbIndex && dbIndex.uploadedAt ? new Date(dbIndex.uploadedAt) : null;
  $("dbInfo").innerHTML = `<b>작품 ${SERIES.length} · 문장 ${DB.rows.length.toLocaleString()}</b><span>노랭이 예문 ${TOEIC.length.toLocaleString()}${d ? ` · ${d.getFullYear()}.${String(d.getMonth()+1).padStart(2,'0')}.${String(d.getDate()).padStart(2,'0')} 올림` : ""}</span>`;
  toeicStatus();
}
function showDbUpload(){
  resetDayPics();                                      // 작업 화면을 나간다 — 그 DAY 의 [그림 그리기] 도 같이 거둔다
  $("start").hidden = false; $("work").hidden = true; $("picsView").hidden = true;
  $("dbUp").hidden = false; $("drop").hidden = true; $("deckPick").hidden = true;
  $("dbCancel").hidden = !DB; $("dbProg").textContent = ""; $("dbState").textContent = "";
  ["progress","btnNew","btnExport","btnExportMd"].forEach(id => $(id).hidden = true);
  showSpace();
}
/* 올리기 전에 남은 저장 공간 (지금 DB 가 차지한 만큼은 다시 올리면 비워짐) */
const mb = n => (n / 1048576).toFixed(n < 10 * 1048576 ? 1 : 0);
async function showSpace(){
  const el = $("dbSpace"); el.textContent = "";
  if (!assetsApi) return;
  try {
    const {usage} = await assetsApi.list();
    const mine = dbIndex ? [...(dbIndex.sentences || []), ...(dbIndex.toeic || [])].reduce((n, p) => n + (p.bytes || 0), 0) : 0;
    el.textContent = `남은 저장 공간 ${mb(Math.max(0, usage.maxBytes - usage.bytes))}MB / 전체 ${mb(usage.maxBytes)}MB` + (mine ? ` · 지금 대본 DB ${mb(mine)}MB` : "");
  } catch (e) {}
}
function showDeckDrop(){
  $("dbUp").hidden = true; $("drop").hidden = false; $("deckPick").hidden = true;
  $("dbState").textContent = `대본 DB 준비됨 · ${SERIES.length}개 작품 · ${DB.rows.length.toLocaleString()}문장`;
  $("directText").value = readDraft().text;
  renderDirectStatus();
  reloadDirectStatus();
}

/* ============ 직접 입력 (첫 화면 입력 상자) ============ */
const DRAFT_KEY = "anki-example-picker:direct-draft";
function readDraft(){
  try { const v = JSON.parse(localStorage.getItem(DRAFT_KEY)); if (v && typeof v.text === "string") return {text: v.text, started: v.started || null}; } catch(e){}
  return {text: "", started: null};
}
function writeDraft(d){ try { localStorage.setItem(DRAFT_KEY, JSON.stringify(d)); } catch(e){} }
function clearDraft(){ try { localStorage.removeItem(DRAFT_KEY); } catch(e){} }
const directMissingText = missing => missing.join(", ") + "번째 줄에 단어가 없어요";
/* 이 글의 세션 시각. 시작한 글과 같으면 그때 시각(자정을 넘겨도 같은 날 단어장). 시작한 뒤 글을 고쳤어도 겹치는 단어가 있으면
   같은 세션(처음 시작한 날)이고, move 이면 고르던 진행을 새 글의 단어 순서로 옮겨 둔다(상태 줄은 읽기만). 그 밖에는 지금(새 세션) */
function directSessionAt(text, items, move){
  const s = readDraft().started;
  if (!s) return Date.now();
  if (s.text === text) return s.at;
  let saved = null;
  try { saved = JSON.parse(localStorage.getItem(directSessionKey(s.at))); } catch(e){}
  const moved = remapDirectProgress(parseDirectInput(s.text).items, items, saved);
  if (!moved) return Date.now();
  if (move) try { localStorage.setItem(directSessionKey(s.at), JSON.stringify(moved)); } catch(e){}
  return s.at;
}
let directStatusToken = 0;
async function renderDirectStatus(){
  const box = $("directStatus"), btn = $("directStart");
  if (!box || !btn) return;
  const text = $("directText").value, token = ++directStatusToken;
  const {items, missing} = parseDirectInput(text);
  box.classList.toggle("err", missing.length > 0);
  if (missing.length){ box.textContent = directMissingText(missing); btn.disabled = true; return; }     // 까닭은 상태 줄에 보임
  if (!items.length){ box.textContent = "단어를 적으면 여기에 저장될 곳이 보여요"; btn.disabled = true; return; }
  btn.disabled = false;
  const date = new Date(directSessionAt(text, items, false)), where = `${DIRECT_FOLDER} › ${directTitle(date)}`;
  const blank = items.filter(it => !it.meaning).length, head = `단어 ${items.length}개` + (blank ? ` (뜻은 AI가 찾을 단어 ${blank}개)` : "");
  box.textContent = `${head} · 저장할 곳: ${where}`;
  let decks = [];
  try { decks = host && host.Store ? await host.Store.allDecks() : []; } catch(e){}
  if (token !== directStatusToken) return;       // 그사이 글이 또 바뀌었으면 최신 것만 보인다
  const src = daySource(DIRECT_SOURCE, directDayKey(date)), join = directTitle(date) === directTitle(new Date()) ? "오늘 단어장에 이어서" : "그날 단어장에 이어서";
  box.textContent = `${head} · 저장할 곳: ${where} · ` + (decks.some(d => d.pickerSource === src) ? join : "새로 만들어요");
}
/* 첫 화면을 보일 때: 다른 기기가 서버에 저장한 것까지 상태 줄에 보이게 다시 읽고 그린다(못 읽으면 옛 목록 그대로).
   저장 줄(saveChain)에 서서 읽는다 — 진행 중인 저장이 끝난 뒤에 읽고, 읽는 동안 새 저장은 기다린다.
   (저장 도중 닫았다 다시 열면 저장 전 서버 모습이 저장 결과를 메모리에서 덮어쓰던 것을 막음) 이 일은 실패해도 줄을 막지 않는다 */
function reloadDirectStatus(){
  const job = saveChain.catch(() => {}).then(async () => {
    try { if (host && host.Store && host.Store.reload) await host.Store.reload(); } catch(e){}
  });
  saveChain = job;
  return job.then(() => renderDirectStatus());
}
function startDirect(){
  const text = $("directText").value, {items, missing, dups} = parseDirectInput(text);
  if (missing.length || !items.length){ renderDirectStatus(); return; }
  const at = directSessionAt(text, items, true), date = new Date(at);     // 고친 글이면 진행을 먼저 옮겨 쓰고, 그 뒤 지난 세션 정리
  writeDraft({text, started: {text, at}});
  try { directStaleKeys(Object.keys(localStorage), at).forEach(k => localStorage.removeItem(k)); } catch(e){}   // 끝난 세션의 진행 기록이 쌓이지 않게
  if (dups.length) toast("같은 단어가 두 번 있어 하나만 넣었어요: " + dups.join(", "));
  const title = directTitle(date), dayKey = directDayKey(date);
  const parsed = parseFile(`${DIRECT_FOLDER} › ${title} (직접 입력)`, itemsToTsv(items));
  if (!parsed.words.length){ toast("단어를 찾지 못했어요."); return; }
  pkg = null;
  startWork(Object.assign(parsed, {sourceName: DIRECT_SOURCE, deckName: dayKey, key: directSessionKey(at), direct: {at, title}}), dayKey, DEFAULT_NOTETYPE);
}
async function loadAndStart(){
  if (!dbApi || !uid){
    showDbUpload();
    $("dbProg").textContent = "claude.ai 에 로그인한 단어복습장에서 열어야 대본 DB를 쓸 수 있어요.";
    return;
  }
  $("dbUp").hidden = true; $("drop").hidden = true;
  $("dbState").textContent = "대본 DB를 불러오는 중…";
  try {
    const r = await loadDb({indexRef: indexRef(), fetchText: blobText, cache});
    if (!r){ showDbUpload(); return; }
    initDB(r); showDeckDrop();
  } catch (e) {
    console.error(e);
    $("dbState").textContent = "대본 DB를 불러오지 못했어요. 인터넷 연결을 확인하고 다시 열어 주세요.";
  }
}
async function handleDbFiles(files){
  const list = [...files], sf = list.find(f => /sentences/i.test(f.name)), tf = list.find(f => /toeic/i.test(f.name));
  if (!sf || !tf){ $("dbProg").textContent = "sentences.js 와 toeic.js 두 파일을 함께 골라 주세요."; return; }
  if (!assetsApi){ $("dbProg").textContent = "이 화면에서는 파일을 올릴 수 없어요. claude.ai 에서 단어복습장을 열고 다시 해 주세요."; return; }
  $("dbPick").disabled = true;
  $("dbProg").textContent = "파일을 읽는 중…";
  try {
    const sText = await sf.text(), tText = await tf.text();
    const index = await uploadDb({assets: assetsApi, indexRef: indexRef(), pendingRef: dbApi.collection('data/users/' + uid).doc('pickerUpload'), sentencesText: sText, toeicText: tText,
      confirmDeleteOld: async () => (await askChoice({title: '옛 DB를 먼저 지우고 올릴까요?', message: '저장 공간이 두 벌을 담기에 모자라요. 올리는 도중에 실패하면 다시 올려야 해요.',
        buttons: [['no', '취소'], ['yes', '지우고 올리기', 'primary']]})) === 'yes',
      onProgress: (d, t) => { $("dbProg").textContent = `올리는 중… ${d} / ${t}`; }});
    const r = {SENTENCE_DB: stripJsWrapper(sText, 'SENTENCE_DB'), TOEIC_DB: stripJsWrapper(tText, 'TOEIC_DB'), index};
    await cache.put({version: index.version, SENTENCE_DB: r.SENTENCE_DB, TOEIC_DB: r.TOEIC_DB});
    const had = !!file;
    initDB(r);
    if (had) backToStart();                      // 열려 있던 단어의 후보 번호는 옛 DB 기준이라 새로 열어야 맞음
    showDeckDrop();
    if (had) toast("대본 DB를 바꿨어요. 단어장 파일을 다시 열어 주세요.");
  } catch (e) {
    $("dbProg").textContent = e.code === 'too_big' ? `DB가 저장 공간보다 ${Math.max(1, Math.ceil(e.overBytes / 1048576))}MB 커요.`
      : e.code === 'cancelled' ? '올리지 않았어요.' : (e.message && /형식/.test(e.message) ? e.message : '올리지 못했어요. 인터넷 연결을 확인하고 다시 해 주세요.');
  }
  $("dbPick").disabled = false;
}

/* ============ 한 DAY 를 다 고르면 단어복습장에 저장 ============
   DAY 가 다 정해졌고(isDayReady) 사용자가 그 DAY 에서 무언가 바꿨으면 저장. 같은 출처면 그 단어장을 고치고,
   처음이면 폴더·단어장을 만든다. 저장은 하나씩 차례로(폴더를 두 번 만들지 않게), 같은 DAY 는 하나로 합쳐 기다린다. */
let saveChain = Promise.resolve();
const dayWaiting = new Map();      // 출처 → 줄 서 있는 저장 {quiet}
function checkDay(k, quiet){
  if (!file || !file.words[k]) return;
  checkDayKey(dayKeyOf(file.words[k], file), quiet);
}
function checkDayKey(dayKey, quiet){
  if (!file || !host || !host.Store) return;
  const idx = dayGroups(file).get(dayKey) || [];
  if (!isDayReady(idx, state, touched)) return;
  const f = file, key = daySource(f.sourceName, dayKey), waiting = dayWaiting.get(key);
  if (waiting){ if (!quiet) waiting.quiet = false; return; }
  const job = {quiet: !!quiet};
  dayWaiting.set(key, job);
  saveChain = saveChain.then(async () => {
    dayWaiting.delete(key);          // 시작하면 줄에서 빼서, 저장하는 동안 또 바뀌면 한 번 더 줄 서게
    if (file !== f) return;          // 그사이 다른 파일을 열었으면 그만
    try { await saveDay(dayKey, job.quiet); }
    catch (e) { console.error(e); toast((e && e.userMessage) || '단어복습장에 저장하지 못했어요. 다시 골라 주세요.'); }
  });
}
async function saveDay(dayKey, quiet){
  const direct = file.direct;       // 저장하는 동안 다른 파일로 바뀌어도 이 저장의 것을 기준으로
  const idx = dayGroups(file).get(dayKey) || [];
  if (!isDayReady(idx, state, touched)) return;          // 기다리는 동안 되돌렸으면 저장 안 함
  const ex = buildExportText({indices: idx, silent: true});
  let words = host.parseAnkiExport(ex.text);
  if (!words.length) return;
  const S = host.Store, source = daySource(file.sourceName, dayKey), path = dayPath(dayKey), name = path[path.length - 1];
  if (direct && S.reload) await S.reload();     // 이어 붙이기 전에 서버 것을 다시 읽는다(다른 기기가 그날 단어장에 더한 단어를 지우지 않게). 못 읽으면 저장 안 함
  const [folders, decks] = await Promise.all([S.allFolders(), S.allDecks()]);
  let plan = planSave({folders, decks, path, source});
  const notSaved = () => toast(`'${name}' 단어장은 저장하지 않았어요. 단어를 다시 고르면 다시 물어봐요.`);
  if (plan.kind === 'ambiguous'){
    const list = await Promise.all(plan.candidates.map(async id => {
      const f = folders.find(x => x.id === id), inside = folders.filter(x => x.parentId === id).length + decks.filter(d => d.folderId === id).length;
      return [String(id), (await S.pathOf(f)).map(x => x.name).join(' › ') + ` · 안에 ${inside}개`];
    }));
    const v = await askChoice({title: `어느 '${path[0]}' 폴더에 저장할까요?`, message: `'${name}' 단어장을 넣을 폴더를 골라 주세요.`, list, buttons: [['', '취소']]});
    const top = v && folders.find(x => String(x.id) === v);
    if (!top){ notSaved(); return; }
    plan = planSave({folders, decks, path, source, topFolderId: top.id});
  }
  let made = true, grew = false;     // grew: 직접 입력이 그날 단어장에 없던 단어를 붙였는지(알림 문구)
  if (plan.kind === 'conflict'){
    const v = await askChoice({title: `단어복습장에 이미 '${name}' 단어장이 있어요`,
      message: '바꾸면 그 단어장의 단어가 지금 고른 것으로 바뀌어요. 따로 만들면 같은 이름 단어장이 하나 더 생겨요.',
      buttons: [['new', '따로 만들기'], ['replace', '바꾸기', 'primary']]});
    if (v === 'replace'){ await S.replaceDeckWords(plan.deckId, words, source); made = false; }
    else if (v === 'new') await S.addDeck(plan.folderId, name, words, source);
    else { notSaved(); return; }
  } else if (plan.kind === 'replace'){
    if (direct){        // 같은 날 두 번째부터: 그날 단어장에 이어 붙인다(같은 단어는 새 것으로)
      const old = decks.find(d => d.id === plan.deckId).words, had = new Set(old.map(w => directKey(w.word)));
      grew = words.some(w => !had.has(directKey(w.word)));     // 합치기 전 옛 목록 기준
      words = mergeDeckWords(old, words);
    }
    await S.replaceDeckWords(plan.deckId, words, source); made = false;
  } else {
    let pid = plan.parentId;
    for (const n of plan.makeFolders) pid = await S.addFolder(n, pid);
    await S.addDeck(pid, plan.name, words, source);
  }
  if (made || !quiet) toast(made ? `단어복습장에 '${name}' 단어장을 만들었어요 · 예문 ${ex.withEx}개`
    : grew ? `단어복습장의 '${name}' 단어장에 이어 붙였어요 · 모두 ${words.length}개`
    : `단어복습장의 '${name}' 단어장을 고쳤어요 · 예문 ${ex.withEx}개`);
  const ps = picStoreOf();
  if (ps) ps.queueMissing(words, "new").catch(() => {});   // 그림이 없는 단어는 그려 달라고 조용히 넣어 둔다(그림·요청이 이미 있으면 건너뜀). 못 넣어도 저장은 끝난 것
  if (ps && file) setDayPics(words);                       // 앱 안 Claude 가 있으면 작업 화면에 [그림 그리기] 를 남긴다(저장만으로는 부르지 않는다). 없으면 아무것도 안 함
  if (direct){        // 이 세션의 저장이 끝났다: 임시 글을 정리한다(그 사이 새로 시작한 세션이면 그대로 둔다)
    direct.saved = true;                         // 다시 열면 이 끝난 작업 화면 대신 첫 화면부터(open)
    const d = readDraft();
    if (d.started && d.started.at === direct.at){
      if (d.text === d.started.text){            // 시작한 글 그대로면 지우고 칸도 비운다
        clearDraft();
        const t = $("directText"); if (t && t.value === d.started.text) t.value = "";
      } else writeDraft({text: d.text, started: null});      // 그 뒤 새로 적은 글은 남기고 세션만 끝낸다
      renderDirectStatus();
    }
  }
  if (root.hidden && host.onClose) host.onClose();       // 창을 닫은 뒤에 끝난 저장이면 단어복습장 목록도 다시 그림
}

/* ============ 내보내기 (Anki txt) ============ */
async function exportFile(){
  const noTr = state.filter(s => s.status === "picked" && !(s.translation||"").trim()).length;
  if (noTr && (await askChoice({title: `해석이 없는 예문이 ${noTr}개 있어요`, message: '이대로 내보낼까요?', buttons: [['no', '취소'], ['ok', '내보내기', 'primary']]})) !== 'ok') return;
  const ex = buildExportText();
  if (!downloadsApi){ toast("이 화면에서는 파일을 내려받을 수 없어요."); return; }
  try { await downloadsApi.save({filename: ex.name, data: ex.text}); }
  catch (e) { if (e && e.code !== 'declined' && e.code !== 'not_granted') toast("파일을 내려받지 못했어요."); return; }
  showGuide({name: ex.name, total: ex.total, picked: ex.picked, moved: ex.moved, notetype: ex.nt || "(가져오기 화면에서 선택)", deck: ex.deck, missing: ex.missing});
}

/* ============ 내보내기 (MD: 단어 · 뜻 · 예문 · 예문해석, 단어별로 묶음) ============ */
async function exportMdFile(){
  const noTr = state.filter(s => s.status === "picked" && !(s.translation||"").trim()).length;
  if (noTr && (await askChoice({title: `해석이 없는 예문이 ${noTr}개 있어요`, message: '이대로 내려받을까요?', buttons: [['no', '취소'], ['ok', '내려받기', 'primary']]})) !== 'ok') return;
  const deck = exportDeck();
  const rows = file.words.map((w, k) => { const r = exportRow(k).row; return {word: r["단어"], meaning: r["뜻"], example: r["예문"], translation: r["예문해석"], source: r["출처"]}; });
  if (!downloadsApi){ toast("이 화면에서는 파일을 내려받을 수 없어요."); return; }
  const name = exportFileName(deck, ".md");
  try { await downloadsApi.save({filename: name, data: buildMarkdown(deck, rows)}); }
  catch (e) { if (e && e.code !== 'declined' && e.code !== 'not_granted') toast("파일을 내려받지 못했어요."); return; }
  toast("MD 파일을 내려받았어요.");
}

/* ============ 이벤트 ============ */
function backToStart(){ ++scanToken; file = null; pkg = null; resetDayPics(); $("work").hidden = true; $("picsView").hidden = true; $("start").hidden = false; $("drop").hidden = false; $("deckPick").hidden = true; $("dbUp").hidden = true; ["progress","btnNew","btnExport","btnExportMd"].forEach(id=>$(id).hidden=true); $("fileName").textContent=""; renderDirectStatus(); }
function bindEvents(){
  try { const v = localStorage.getItem(KEY_STORE + ":auto"); if (v !== null) $("aiAuto").checked = v === "1"; } catch(e){}
  $("aiAuto").onchange = e => { try{ localStorage.setItem(KEY_STORE + ":auto", e.target.checked ? "1" : "0"); }catch(_){} if (file) renderPanel(); };
  $("btnAiAll").onclick = () => { if (file) runAll(); else toast("먼저 단어장 파일을 올려주세요."); };
  $("btnToeicAll").onclick = () => { if (file) fillAllToeic(); else toast("먼저 단어장 파일을 올려주세요."); };
  root.querySelectorAll("details.fold").forEach(d => {
    const key = "anki-example-picker:fold:" + d.dataset.fold;
    try { const v = localStorage.getItem(key); if (v !== null) d.open = v === "1"; } catch(e){}
    d.addEventListener("toggle", () => { try { localStorage.setItem(key, d.open ? "1" : "0"); } catch(e){} fitWords(); });
  });
  /* 터치 화면(아이패드 등): 파일 앱이 .apkg 처럼 낯선 확장자를 accept 로 지정하면 흐리게 막아 고를 수 없다.
     거기서는 accept 를 빼고 모든 파일을 보여 준다 — 고른 뒤 openFile·handleDbFiles 가 이름과 내용으로 거른다. */
  if (matchMedia("(pointer: coarse)").matches) ["fileInput", "dbInput"].forEach(id => $(id).removeAttribute("accept"));
  $("directText").addEventListener("input", () => { writeDraft({text: $("directText").value, started: readDraft().started}); renderDirectStatus(); });
  $("directStart").onclick = startDirect;
  $("btnPick").onclick = () => $("fileInput").click();
  $("fileInput").onchange = e => { if (e.target.files[0]) openFile(e.target.files[0]); e.target.value=""; };
  $("dbPick").onclick = () => $("dbInput").click();
  $("dbInput").onchange = e => { if (e.target.files.length) handleDbFiles(e.target.files); e.target.value=""; };
  $("dbCancel").onclick = () => { if (file) showWork(); else showDeckDrop(); };
  $("btnDbAgain").onclick = showDbUpload;
  [["drop", files => { if (DB && files[0]) openFile(files[0]); }], ["dbUp", files => { if (files.length) handleDbFiles(files); }]].forEach(([id, fn]) => {
    const el = $(id);
    ["dragenter","dragover"].forEach(ev => el.addEventListener(ev, e => { e.preventDefault(); el.classList.add("over"); }));
    ["dragleave","drop"].forEach(ev => el.addEventListener(ev, e => { e.preventDefault(); el.classList.remove("over"); }));
    el.addEventListener("drop", e => fn(e.dataTransfer.files));
  });
  $("btnExport").onclick = exportFile;
  $("btnExportMd").onclick = exportMdFile;
  $("btnNew").onclick = backToStart;
  $("btnOtherFile").onclick = backToStart;
  $("btnDeckAgain").onclick = () => { if (pkg) showDeckPicker(); };
  $("picsOpen").onclick = openPicsView;
  $("picsBack").onclick = closePicsView;
  $("picsWhich").onchange = () => loadPicsList();
  $("picsFill").onclick = fillPics;
  $("picsFillStop").onclick = stopDrawing;
  $("dayPicsGo").onclick = drawDay;
  $("dayPicsStop").onclick = stopDrawing;
  $("btnClose").onclick = close;
  $("gClose").onclick = () => $("guide").close();
  $("deck").oninput = () => { if (file && !file.apkg && !file.direct) file.deckName = $("deck").value.trim() || file.deckName; save(); };
  $("notetype").oninput = save;
  window.addEventListener("resize", fitWords);
  /* 단축키: 1~9 고르기 · S 건너뛰기 · Z 되돌리기 · ←/→ 이전·다음 — e.code 로 판단 → 한글 입력 상태(ㄴ, ㅋ)여도 동작 */
  document.addEventListener("keydown", e => {
    if (!root || root.hidden || !file || $("work").hidden || e.ctrlKey || e.metaKey || e.altKey) return;
    if (/INPUT|TEXTAREA|SELECT/.test(e.target.tagName) || root.querySelector("dialog[open]") || askOpen()) return;
    const c = e.code, digit = (c.match(/^(?:Digit|Numpad)([1-9])$/) || [])[1];
    if (e.key==="ArrowLeft"){ e.preventDefault(); go(-1); }
    else if (e.key==="ArrowRight"){ e.preventDefault(); go(1); }
    else if (digit){ const b = $("panel").querySelector(`.cand[data-n="${digit}"]`); if (b){ e.preventDefault(); b.click(); } }
    else if (c==="KeyS"){ const b = $("skip") || $("aiSkip"); if (b){ e.preventDefault(); b.click(); } }
    else if (c==="KeyZ"){ if (lastAction){ e.preventDefault(); undoLast(); } }
  });
  /* 단어 목록: Tab 한 번으로 들어가고 ↑/↓로 움직임 (Enter로 열기) */
  $("wordList").addEventListener("keydown", e => {
    if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return;
    const btns = [...$("wordList").querySelectorAll("button")], i = btns.indexOf(document.activeElement);
    if (i < 0) return;
    e.preventDefault();
    const j = Math.max(0, Math.min(btns.length - 1, i + (e.key === "ArrowDown" ? 1 : -1)));
    btns.forEach(b => b.tabIndex = -1); btns[j].tabIndex = 0;
    btns[j].focus({preventScroll:true}); keepInList($("wordList"), btns[j]);
  });
}

/* ============ 열기 · 닫기 ============ */
function ensureStyle(){
  if (document.getElementById('pickerStyle')) return;
  const s = document.createElement('style'); s.id = 'pickerStyle'; s.textContent = PICKER_CSS;
  document.head.appendChild(s);
}
async function open(h){
  host = h;
  ensureStyle();
  if (!root){
    root = document.createElement('div');
    root.id = 'picker';
    root.innerHTML = MARKUP;
    document.body.appendChild(root);
  }
  root.hidden = false;
  document.documentElement.classList.add('picker-open');
  window.scrollTo({top: 0});
  if (!booted){
    booted = true;
    bindEvents();
    const use = n => Promise.resolve(host.use(n)).catch(() => null);
    [sample, dbApi, assetsApi, downloadsApi] = await Promise.all(['sample', 'db', 'assets', 'downloads'].map(use));
    const user = await use('user');
    uid = user ? String(await user.id()) : null;
  }
  renderPicsEntry();
  if (!DB){ await loadAndStart(); return; }       // 처음 열 때: showDeckDrop 이 첫 화면을 그리며 다시 읽는다
  /* 다시 열 때(DB 가 이미 있음): 저장이 끝난 직접 입력 세션이면 첫 화면으로. showDeckDrop 이 불리지 않으므로 첫 화면이면 여기서 다시 읽는다 */
  if (file && file.direct && file.direct.saved) backToStart();
  if (!$("start").hidden && !$("drop").hidden) reloadDirectStatus();
  if (!$("picsView").hidden) openPicsView();      // 그림 보기를 연 채로 닫았다가 다시 열면: 그사이 생긴 단어장·그림·요청이 보이게 새로 읽는다
}
async function close(){
  if (!root) return;
  root.hidden = true;
  document.documentElement.classList.remove('picker-open');
  window.scrollTo({top: 0});
  if (host && host.onClose) await host.onClose();
}

return {open, close};
})();
window.VocaPicker = VocaPicker;

})();
