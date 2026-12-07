const $=id=>document.getElementById(id);
const KEY='kanbun-kukei-drill-v1';
const LS=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))??d}catch(e){return d}};
const setLS=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}};
const shuf=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
const uniq=a=>[...new Set(a)];
const base=p=>p.replace(/（[^）]*）/g,'');
/* ---- 返り点 ---- */
const SKIP='於而乎哉也矣焉耳';
const parse=t=>{const r=[],re=/([^{}])(?:\{([^}]*)\})?/g;let m;while((m=re.exec(t)))r.push({c:m[1],mk:m[2]||''});return r};
const unparse=ts=>ts.map(x=>x.c+(x.mk?'{'+x.mk+'}':'')).join('');
function order(t){
 const toks=typeof t==='string'?parse(t):t,n=toks.length,done=Array(n).fill(false),out=[];
 const hasRe=i=>toks[i].mk.includes('レ');
 const num=i=>{const m=toks[i].mk.replace('レ','');return m?'一二三四'.indexOf(m):-1};
 function rd(i){done[i]=true;out.push(toks[i].c);rel()}
 function rel(){for(let j=n-1;j>=0;j--){if(done[j])continue;
   if(hasRe(j)&&num(j)<=0&&j+1<n&&done[j+1]){rd(j);return}
   if(num(j)>0){const need=num(j)-1;let pk=-1;for(let k=j+1;k<n;k++)if(num(k)===need){pk=k;break}const ok=pk>=0&&done[pk];
    if(ok&&(!hasRe(j)||(j+1<n&&done[j+1]))){rd(j);return}}}}
 for(let i=0;i<n;i++){if(done[i])continue;
  if(SKIP.includes(toks[i].c)&&!toks[i].mk){done[i]=true;continue}
  if(hasRe(i)||num(i)>0)continue;rd(i)}
 return out.join('')+(done.every(Boolean)?'':'!');
}
const plain=t=>parse(t).map(x=>x.c).join('');
const html=t=>parse(t).map(x=>x.mk?`<span class="kk">${x.c}<sub>${x.mk}</sub></span>`:x.c).join('');
const cnt=(ts,m)=>ts.filter(x=>x.mk.replace('レ','')===m).length;
const balanced=ts=>cnt(ts,'一')===cnt(ts,'二')&&cnt(ts,'三')<=cnt(ts,'二')&&cnt(ts,'四')<=cnt(ts,'三');
function mutate(e){
 const base0=parse(e.t),want=e.ord;
 for(let k=0;k<300;k++){
  const ts=base0.map(x=>({...x})),i=Math.random()*ts.length|0,op=Math.random()*4|0,M=['レ','一','二','三','一レ'];
  if(op===0&&ts[i].mk)ts[i].mk='';
  else if(op===1&&ts[i].mk)ts[i].mk=M[Math.random()*M.length|0];
  else if(op===2&&!ts[i].mk&&i<ts.length-1)ts[i].mk=M[Math.random()*M.length|0];
  else if(op===3&&ts[i].mk){const j=i+(Math.random()<.5?-1:1);if(j>=0&&j<ts.length&&!ts[j].mk){ts[j].mk=ts[i].mk;ts[i].mk=''}}
  else continue;
  const s=unparse(ts);if(s===e.t)continue;const o=order(ts);
  if(balanced(ts)&&o!==want&&!o.endsWith('!')&&order(s)===o)return s;}
 return null;
}
/* ---- 問題の生成 ---- */
const T={
 yomi:{name:'句形の読み',desc:'「不敢ー」はどう読む？',ic:'読'},
 mean:{name:'句形の意味',desc:'句形が表す意味を選ぶ',ic:'訳'},
 rev:{name:'読みから句形',desc:'読みと意味から句形を選ぶ',ic:'逆'},
 kind:{name:'句形の種類',desc:'疑問？反語？詠嘆？使役？…',ic:'類'},
 kaeri:{name:'返り点',desc:'書き下し文に合う返り点は？',ic:'返'},
 ex:{name:'例文の書き下し・訳',desc:'返り点つきの例文を読む',ic:'文'}
};
const Q=[];
const gname=k=>G[k.g];
const eg=e=>e.k>0?K[e.k-1].g:-1;
let GF=LS('kanbun-gf',null);
const pick=(k,key,n)=>{
 const c=K.filter(x=>x!==k&&x[key]!==k[key]&&base(x.p)!==base(k.p));
 const same=shuf(c.filter(x=>x.g===k.g)),oth=shuf(c.filter(x=>x.g!==k.g));
 return uniq([...same.slice(0,2),...oth].map(x=>x[key])).slice(0,n);
};
K.forEach(k=>{
 Q.push({id:'y'+k.n,g:k.g,t:'yomi',p:`<span class="hint">${gname(k)}</span><div class="wb">${k.p}</div>の読み方は？`,a:k.y,d:pick(k,'y',3),why:`<b>${k.p}</b>＝${k.y}<br>意味：${k.m}`});
 Q.push({id:'m'+k.n,g:k.g,t:'mean',p:`<span class="hint">${gname(k)}</span><div class="wb">${k.p}</div>（${k.y}）の意味は？`,a:k.m,d:pick(k,'m',3),why:`<b>${k.p}</b>＝${k.y}<br>意味：${k.m}`});
 Q.push({id:'r'+k.n,g:k.g,t:'rev',p:`読みが<b>${k.y}</b>、意味が<b>${k.m}</b>の句形はどれ？`,a:k.p,d:pick(k,'p',3),why:`正解は<b>${k.p}</b>。（${gname(k)}）`});
 const gs=shuf(G.map((_,i)=>i).filter(i=>i!==k.g)).slice(0,3).map(i=>G[i]);
 Q.push({id:'k'+k.n,g:k.g,t:'kind',p:`読みが<b>${k.y}</b>、意味が<b>${k.m}</b>の句形は、何形？`,a:gname(k),d:gs,why:`<b>${gname(k)}</b>です。句形：${k.p}`});
});
E.forEach((e,i)=>{
 Q.push({id:'e'+i,g:eg(e),t:'kaeri',p:`白文<div class="vbox"><div class="vt">${plain(e.t)}</div></div>を、<b>「${e.y}」</b>と読むとき、返り点の付け方として正しいものはどれ？`,a:e.t,
  mk:e,why:`正解：<div class="vbox"><div class="vt">${html(e.t)}</div></div>読む順：${e.ord.split('').join('→')}<br>書き下し：${e.y}<br>訳：${e.m}`,html:true});
 Q.push({id:'ey'+i,g:eg(e),t:'ex',p:`<div class="vbox"><div class="vt">${html(e.t)}</div></div>の書き下し文は？`,a:e.y,d:shuf(E.filter(x=>x!==e).map(x=>x.y)).slice(0,3),why:`<div class="vbox"><div class="vt">${html(e.t)}</div></div>書き下し：<b>${e.y}</b><br>訳：${e.m}`});
 Q.push({id:'em'+i,g:eg(e),t:'ex',p:`<div class="vbox"><div class="vt">${html(e.t)}</div></div>（${e.y}）の現代語訳は？`,a:e.m,d:shuf(E.filter(x=>x!==e).map(x=>x.m)).slice(0,3),why:`<div class="vbox"><div class="vt">${html(e.t)}</div></div>書き下し：${e.y}<br>訳：<b>${e.m}</b>`});
});
/* ---- 進捗 ---- */
let P=LS(KEY,{});
const mastered=id=>(P[id]?.s||0)>=2;
const stat=ids=>({n:ids.length,m:ids.filter(mastered).length});
const ofType=t=>Q.filter(q=>(GF===null||q.g===GF)&&(t==='all'?true:t==='wrong'?(P[q.id]?.last==='ng'):q.t===t));
const MODES=['yomi','mean','rev','kind','kaeri','ex'];
function home(){
 const all=stat(ofType('all').map(q=>q.id)),wr=ofType('wrong').length;
 $('app').innerHTML=`
 <header class="top"><div><h1>漢文 句形ドリル</h1><div class="sub">読み・意味・返り点を、クイズで身につける｜日南学園高等学校</div></div>
 <div class="total"><b>${all.m}</b> / ${all.n} 問 習得<div class="bar"><i style="width:${all.m/all.n*100}%"></i></div></div></header>
 <div class="rule"><b>句形</b>　否定・疑問・反語・詠嘆・使役・受身・仮定・限定・累加・比較・選択・比況・抑揚・願望・倒置（全108句形）</div>
 <h2>句形の分類で絞る</h2><div class="chips"><button class="chip" data-gf="-1" aria-pressed="${GF===null}">すべて</button>${G.map((g,i)=>`<button class="chip" data-gf="${i}" aria-pressed="${GF===i}">${g.replace('形','')}</button>`).join('')}</div>
 <div class="row2"><button class="big" data-go="all">ぜんぶ混ぜて10問</button><button class="big ghost" data-go="wrong" ${wr?'':'disabled'}>まちがえた問題（${wr}）</button></div>
 <h2>種類をえらぶ</h2><div class="grid">${MODES.map(t=>{const s=stat(ofType(t).map(q=>q.id));
  return `<button class="card" data-go="${t}"><span class="ic">${T[t].ic}</span><span class="tx"><b>${T[t].name}</b><small>${T[t].desc}</small>
  <span class="n">${s.m} / ${s.n} 習得</span><span class="bar"><i style="width:${s.m/s.n*100}%"></i></span></span></button>`}).join('')}</div>
 <div class="tools"><button class="btn" id="exp">記録を書き出す</button><button class="btn" id="imp">記録を読み込む</button><button class="btn" id="rst">記録をリセット</button></div>
 <div id="bk" hidden><div id="bkh" class="sub"></div><textarea id="bkt" rows="4"></textarea><div class="tools"><button class="btn" id="bkok"></button><button class="btn" id="bkx">閉じる</button><span id="bkm"></span></div></div>
 <p class="foot">出典：漢文 句形編（句形1〜108）をもとに作成。2回続けて正解すると「習得」になります。</p>`;
 document.querySelectorAll('[data-go]').forEach(b=>b.onclick=()=>start(b.dataset.go));
 document.querySelectorAll('[data-gf]').forEach(b=>b.onclick=()=>{GF=+b.dataset.gf<0?null:+b.dataset.gf;setLS('kanbun-gf',GF);home()});
 backup();
}
let run=null;
function start(t){
 const pool=ofType(t);if(!pool.length)return;
 const ng=shuf(pool.filter(q=>!mastered(q.id))),ok=shuf(pool.filter(q=>mastered(q.id)));
 run={t,qs:[...ng,...ok].slice(0,10),i:0,sc:0,miss:[]};show();
}
function build(q){
 let d=q.d;
 if(q.mk){d=[];for(let k=0;k<40&&d.length<3;k++){const m=mutate(q.mk);if(m&&!d.includes(m))d.push(m)}
  while(d.length<3)d.push(q.mk.t.replace(/\{[^}]*\}/g,'')+'（返り点なし）'+d.length);}
 return shuf([q.a,...d.slice(0,3)]);
}
const lab=(q,o)=>q.html?`<span class="vt">${html(o)}</span>`:o;
function show(){
 const q=run.qs[run.i];run.cur={q,opts:build(q),done:false};
 $('app').innerHTML=`<div class="qh"><button class="back" id="bk1">◀ もどる</button><span>${run.i+1} / ${run.qs.length}</span><span class="tag">${T[q.t].name}</span></div>
 <div class="bar lg"><i style="width:${run.i/run.qs.length*100}%"></i></div>
 <div class="qbox"><div class="qtext">${q.p}</div></div>
 <button class="big think" id="think">まず自分で答えを考えよう<small>考えたらタップして、選択肢を見る</small></button>
 <div class="opts${q.html?' v2':''}" id="opts" hidden>${run.cur.opts.map((o,i)=>`<button class="opt" data-i="${i}">${lab(q,o)}</button>`).join('')}</div>
 <div id="fb"></div>`;
 $('think').onclick=()=>{$('think').hidden=true;$('opts').hidden=false;$('opts').scrollIntoView({block:'nearest',behavior:'smooth'})};
 $('bk1').onclick=()=>{if(confirm('ここまでの結果は保存されます。ホームに戻りますか？'))home()};
 document.querySelectorAll('.opt').forEach(b=>b.onclick=()=>answer(+b.dataset.i));
 window.scrollTo(0,0);
}
function answer(i){
 const c=run.cur;if(c.done)return;c.done=true;const q=c.q,ok=c.opts[i]===q.a;
 const p=P[q.id]||{s:0,n:0,w:0};p.n++;if(ok){p.s++;p.last='ok';run.sc++}else{p.s=0;p.w++;p.last='ng';run.miss.push(q)}P[q.id]=p;setLS(KEY,P);
 document.querySelectorAll('.opt').forEach((b,j)=>{b.disabled=true;if(c.opts[j]===q.a)b.classList.add('ok');else if(j===i)b.classList.add('ng')});
 $('fb').innerHTML=`<div class="fb ${ok?'ok':'ng'}"><b>${ok?'○ 正解！':'× 残念'}</b><div>${ok||q.html?'':'正解：<b>'+q.a+'</b><br>'}${q.why}</div></div>
 <button class="big" id="nx">${run.i+1<run.qs.length?'次の問題へ':'結果を見る'}</button>`;
 $('nx').onclick=()=>{run.i++;run.i<run.qs.length?show():result()};
 $('nx').scrollIntoView({block:'nearest',behavior:'smooth'});
}
function result(){
 const n=run.qs.length,s=run.sc;
 $('app').innerHTML=`<h1 class="rt">結果　${s} / ${n}</h1><div class="bar lg"><i style="width:${s/n*100}%"></i></div>
 <p class="sub">${s===n?'全問正解！すばらしい。':s>=n*.7?'よくできました。まちがえた問題をもう一度。':'まずは解説を読んで、もう一度挑戦しましょう。'}</p>
 ${run.miss.length?`<h2>まちがえた問題</h2>${run.miss.map(q=>`<div class="miss"><div class="qtext">${q.p}</div><div class="fb ng"><div>${q.html?'':'正解：<b>'+q.a+'</b><br>'}${q.why}</div></div></div>`).join('')}`:''}
 <div class="row2"><button class="big" id="again">もう10問</button>${run.miss.length?'<button class="big ghost" id="redo">まちがえた問題をやり直す</button>':''}<button class="big ghost" id="hm">ホーム</button></div>`;
 $('again').onclick=()=>start(run.t);$('hm').onclick=home;
 if($('redo'))$('redo').onclick=()=>{const m=run.miss,t=run.t;run={t,qs:shuf(m),i:0,sc:0,miss:[]};show()};
 window.scrollTo(0,0);
}
/* 記録の書き出し/読み込み/リセット */
function backup(){
 const b64e=o=>btoa(unescape(encodeURIComponent(JSON.stringify(o))));
 const b64d=t=>JSON.parse(decodeURIComponent(escape(atob(t.replace(/\s+/g,'')))));
 let mode='';
 const open=m=>{mode=m;$('bk').hidden=false;$('bkm').textContent='';
  if(m==='exp'){$('bkh').textContent='この文字列を全部コピーして、メモなどに保存してください。';$('bkt').value=b64e({app:'kanbun-kukei',v:1,p:P});$('bkt').readOnly=true;$('bkok').textContent='コピーする';}
  else{$('bkh').textContent='書き出した文字列を貼り付けて「読み込む」を押してください。';$('bkt').value='';$('bkt').readOnly=false;$('bkok').textContent='読み込む';}};
 $('exp').onclick=()=>open('exp');$('imp').onclick=()=>open('imp');$('bkx').onclick=()=>{$('bk').hidden=true};
 $('rst').onclick=()=>{if(confirm('学習記録をすべて消します。よろしいですか？')){P={};setLS(KEY,P);home()}};
 $('bkok').onclick=async()=>{
  if(mode==='exp'){try{await navigator.clipboard.writeText($('bkt').value);$('bkm').textContent='コピーしました'}catch(e){$('bkt').select();$('bkm').textContent='選択しました。コピーしてください'}return}
  let o;try{o=b64d($('bkt').value);if(o.app!=='kanbun-kukei'||!o.p)throw 0}catch(e){$('bkm').textContent='読み込めません。文字列を確認してください。';return}
  let n=0;for(const id of Object.keys(o.p)){const a=P[id],b=o.p[id];if(!a||(b.s||0)>(a.s||0)){P[id]=b;n++}}setLS(KEY,P);$('bkm').textContent=n?`${n}問分の記録を読み込みました`:'新しく追加する記録はありませんでした';
  setTimeout(home,900)};
}
home();
if('serviceWorker' in navigator&&location.protocol.startsWith('http'))navigator.serviceWorker.register('sw.js').catch(()=>{});
