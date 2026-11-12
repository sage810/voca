/* 빌드 결과물 — 고치려면 단어복습장_소스/picker/ 를 고치고 node build_app.js */
(function(){
const PICKER_CSS = "/* 예문 고르기 — 모든 규칙은 #picker 안에만 (단어복습장 스타일과 섞이지 않게) */\nhtml.picker-open, html.picker-open body{overflow:hidden}\n#picker{position:fixed;inset:0;z-index:1000;overflow:auto;color:#4b3b6b;\n  background-color:#e7e3f7;\n  background-image:linear-gradient(#d8d2ee 1px,transparent 1px),linear-gradient(90deg,#d8d2ee 1px,transparent 1px);\n  background-size:24px 24px}\n#picker[hidden]{display:none}\n#picker .bar{position:sticky;top:0;z-index:5;display:flex;align-items:center;gap:12px;padding:12px 24px;background:#fffdf7;border-bottom:3px solid #4b3b6b}\n#picker .bar h1{margin:0;font-family:var(--msi-font-body);font-size:23px;font-weight:700}\n#picker .bar .spacer{flex:1}\n#picker .btn{border:2px solid #4b3b6b;border-radius:10px;padding:8px 16px;background:#fffdf7;box-shadow:3px 3px 0 rgba(75,59,107,.15);\n  font-family:var(--msi-font-round);font-weight:700;font-size:14px;color:#4b3b6b;cursor:pointer}\n#picker .btn:active{transform:translate(3px,3px);box-shadow:none}\n#picker :focus-visible{outline:3px solid #4b3b6b;outline-offset:2px}\n";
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

async function uploadDb({assets, indexRef, sentencesText, toeicText, confirmDeleteOld, onProgress, maxPart = MAX_PART}){
  const db = stripJsWrapper(sentencesText, 'SENTENCE_DB'), toeic = stripJsWrapper(toeicText, 'TOEIC_DB');
  if (!db || !Array.isArray(db.sources) || !Array.isArray(db.rows)) throw new Error('sentences.js 형식이 아니에요');
  if (!Array.isArray(toeic)) throw new Error('toeic.js 형식이 아니에요');
  const sParts = chunkSentences(db, maxPart), tParts = chunkArray(toeic, maxPart);
  const all = [...sParts.map(p => ['s', p]), ...tParts.map(p => ['t', p])];
  const need = all.reduce((n, [, p]) => n + utf8Len(p), 0);

  const snap = await indexRef.get();
  let old = snap.exists ? snap.data() : null;
  const oldList = old ? [...(old.sentences || []), ...(old.toeic || [])] : [];
  const oldBytes = oldList.reduce((n, p) => n + (p.bytes || 0), 0);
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
  try {
    for (let i = 0; i < all.length; i++){
      const [kind, part] = all[i];
      const r = await assets.upload(new Blob([part], {type: 'application/json'}));
      up[kind].push({id: r.id, bytes: r.sizeBytes || utf8Len(part)});
      if (onProgress) onProgress(i + 1, all.length);
    }
  } catch (e) {
    await deleteAll(assets, [...up.s, ...up.t]);       // 이번에 올린 것만 치우고 옛 목록은 그대로
    throw e;
  }
  const index = {version: Date.now(), sentences: up.s, toeic: up.t,
    works: new Set(db.sources.map(s => s[0])).size, rows: db.rows.length, toeicCount: toeic.length, uploadedAt: Date.now()};
  await indexRef.set(index);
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

const askJson = (sample, prompt) => sample.json(prompt, {modelTier: 'default'});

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

if (typeof module !== 'undefined') module.exports = {SYSTEM_PROMPT, CONTEXT_RULE, pickPrompt, translatePrompt, batchPickPrompt, packBatches, askJson, aiErrorText, runBatches};

/* ---- picker_app.js ---- */
/* ============ 예문 고르기 — 단어복습장 안의 PC 작업 화면 ============
   단어복습장이 넓은 화면의 + 메뉴에서 이 파일을 불러와 VocaPicker.open(host) 를 부른다.
   host = {Store, parseAnkiExport, use(name) -> Promise<namespace|null>, onClose() -> Promise} */
const VocaPicker = (() => {
  let root = null, host = null;

  function ensureStyle(){
    if (document.getElementById('pickerStyle')) return;
    const s = document.createElement('style');
    s.id = 'pickerStyle';
    s.textContent = PICKER_CSS;
    document.head.appendChild(s);
  }

  function open(h){
    host = h;
    ensureStyle();
    if (!root){
      root = document.createElement('div');
      root.id = 'picker';
      root.setAttribute('role', 'dialog');
      root.setAttribute('aria-label', '예문 고르기');
      document.body.appendChild(root);
    }
    root.innerHTML = `<header class="bar"><h1>예문 고르기</h1><span class="spacer"></span><button class="btn" id="pkClose">단어복습장으로</button></header>`;
    root.hidden = false;
    document.documentElement.classList.add('picker-open');
    root.querySelector('#pkClose').onclick = close;
  }

  async function close(){
    if (!root) return;
    root.hidden = true;
    document.documentElement.classList.remove('picker-open');
    if (host && host.onClose) await host.onClose();
  }

  return {open, close};
})();
window.VocaPicker = VocaPicker;

})();
