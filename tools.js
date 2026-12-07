/* 互动工具。每个工具：{t 标题, d 说明, m 关联模块, mount(el)} */
{
const $=(el,s)=>el.querySelector(s);
const css=n=>getComputedStyle(document.documentElement).getPropertyValue(n).trim();
const ink=()=>getComputedStyle(document.body).color;
const fmt=n=>n.toLocaleString('zh-CN');
const mod=(a,q)=>((a%q)+q)%q;
const HW=n=>{let c=0;while(n){c+=n&1;n>>>=1}return c};
const rnd=n=>Math.floor(Math.random()*n);
const gauss=()=>{let u=0,v=0;while(!u)u=Math.random();v=Math.random();return Math.sqrt(-2*Math.log(u))*Math.cos(2*Math.PI*v)};
const fitCanvas=(cv)=>{const r=cv.getBoundingClientRect(),d=window.devicePixelRatio||1;cv.width=Math.max(1,r.width*d);cv.height=Math.max(1,r.height*d);const g=cv.getContext('2d');g.setTransform(d,0,0,d,0,0);return [g,r.width,r.height]};
const observe=(el,fn)=>{const ro=new ResizeObserver(()=>fn());ro.observe(el);return ro};
const T={};

/* 1. Mosca 不等式 */
T.mosca={t:'Mosca 不等式：现在开始还来得及吗？',d:'x 数据保密年限 + y 迁移耗时，与 z 量子计算机到来年限比较。',m:[1,19],mount(el){
el.innerHTML=`<div class="ctl"><label class="grow">预设场景<select id="mo-p"><option value="10,6,12">手机 SoC（示例）</option><option value="15,5,12">智能电表（示例）</option><option value="20,7,12">卫星终端（示例）</option><option value="3,2,12">短期会话数据（示例）</option></select></label></div>
<div class="ctl"><label class="grow">x 数据需保密 <b id="mo-xv"></b> 年<input id="mo-x" type="range" min="0" max="30"></label><label class="grow">y 迁移耗时 <b id="mo-yv"></b> 年<input id="mo-y" type="range" min="0" max="15"></label><label class="grow">z 量子计算机到来 <b id="mo-zv"></b> 年后<input id="mo-z" type="range" min="3" max="30"></label></div>
<div id="mo-bars"></div><p class="big" id="mo-r"></p><p class="small mut">z 是高度不确定的估计，场景数值仅为示例。芯片的 y 包含规格、流片、认证与部署，常需 3–5 年。</p>`;
const go=()=>{const x=+$(el,'#mo-x').value,y=+$(el,'#mo-y').value,z=+$(el,'#mo-z').value;$(el,'#mo-xv').textContent=x;$(el,'#mo-yv').textContent=y;$(el,'#mo-zv').textContent=z;const M=Math.max(x+y,z,1);const row=(l,v,off,c)=>`<div class="bar"><span>${l}</span><div><div class="b" style="margin-left:${off/M*100}%;width:${v/M*100}%;background:${c}"></div></div><span class="v">${v} 年</span></div>`;$(el,'#mo-bars').innerHTML=row('y 迁移',y,0,'var(--amber)')+row('x 保密（迁移后）',x,y,'var(--blue)')+row('z 量子到来',z,0,'var(--red)');const g=x+y-z;$(el,'#mo-r').innerHTML=g>0?`<span class="bad">已经晚了 ${g} 年</span>`:`<span class="ok">尚有 ${-g} 年余量</span>`};
const setP=()=>{const [x,y,z]=$(el,'#mo-p').value.split(',');$(el,'#mo-x').value=x;$(el,'#mo-y').value=y;$(el,'#mo-z').value=z;go()};
el.addEventListener('input',e=>e.target.id==='mo-p'?setP():go());setP();}};

/* 2. 模运算 */
T.modcalc={t:'模运算实验台：模乘、模逆、Barrett、Montgomery',d:'输入 a、b、q，查看扩展欧几里得步骤与两种约简的中间值。',m:[3,4,10],mount(el){
el.innerHTML=`<div class="ctl"><label>a<input id="mc-a" type="number" value="1234"></label><label>b<input id="mc-b" type="number" value="2900"></label><label>q<select id="mc-q"><option>3329</option><option>8380417</option><option>12289</option><option>17</option></select></label></div><div id="mc-o" class="out"></div>`;
const go=()=>{const q=BigInt($(el,'#mc-q').value),a=BigInt(mod(+$(el,'#mc-a').value||0,Number(q))),b=BigInt(mod(+$(el,'#mc-b').value||0,Number(q)));const ab=a*b,r=ab%q;
let [r0,r1,s0,s1]=[a,q,1n,0n],rows='';while(r1){const qq=r0/r1;rows+=`<tr><td class="r">${r0}</td><td class="r">${r1}</td><td class="r">${qq}</td><td class="r">${s0}</td></tr>`;[r0,r1]=[r1,r0-qq*r1];[s0,s1]=[s1,s0-qq*s1]}const inv=r0===1n?((s0%q)+q)%q:null;
const bits=BigInt(q.toString(2).length),k=2n*bits,m=(1n<<k)/q,t=(ab*m)>>k,br=ab-t*q,fix=br>=q;
const R=1n<<(bits+1n);let qi=0n;for(let i=1n;i<R;i++)if((q*i)%R===R-1n){qi=i;break}const aR=(a*R)%q,bR=(b*R)%q,T2=aR*bR,mm=((T2%R)*qi)%R,u=(T2+mm*q)/R,mr=u>=q?u-q:u;
el.querySelector('#mc-o').innerHTML=`<p><b>a·b mod q</b> = ${a} × ${b} = ${ab} ≡ <b>${r}</b></p>
<h4>扩展欧几里得求 a⁻¹</h4><div class="scroll"><table><thead><tr><th class="r">r₀</th><th class="r">r₁</th><th class="r">商</th><th class="r">s</th></tr></thead><tbody>${rows}</tbody></table></div><p>${inv===null?'gcd ≠ 1，无逆元':`a⁻¹ ≡ <b>${inv}</b>（验证：a·a⁻¹ mod q = ${(a*inv)%q}）`}</p>
<h4>Barrett 约简（k = ${k}）</h4><p>m = ⌊2^k/q⌋ = ${m}；t = (x·m) ≫ k = ${t}；r = x − t·q = ${br}${fix?` ≥ q，再减一次 q → <b>${br-q}</b>`:` → <b>${br}</b>`}。硬件里「再减一次」要用无条件减法加选择器实现。</p>
<h4>Montgomery 约简（R = 2^${bits+1n}）</h4><p>q′ = −q⁻¹ mod R = ${qi}；ā = aR mod q = ${aR}，b̄ = ${bR}；T = ā·b̄ = ${T2}；m = (T mod R)·q′ mod R = ${mm}；u = (T + m·q)/R = ${u} → ${mr}（即 abR mod q，转回普通表示后等于 ${r}）。</p>`};
el.addEventListener('input',go);go();}};

/* 3. NTT */
const nttQ=17,nttN=8,psi=3;const brv=(k,b)=>{let r=0;for(let i=0;i<b;i++){r=(r<<1)|(k&1);k>>=1}return r};const pw=(b,e,q)=>{let r=1;for(let i=0;i<e;i++)r=r*b%q;return r};
const zetas=[...Array(nttN)].map((_,k)=>pw(psi,brv(k,3),nttQ));
const nttStages=a=>{a=a.slice();const st=[a.slice()],bf=[];let k=0;for(let len=nttN/2;len>=1;len>>=1){const s=[];for(let start=0;start<nttN;start+=2*len){const z=zetas[++k];for(let j=start;j<start+len;j++){const t=z*a[j+len]%nttQ;a[j+len]=mod(a[j]-t,nttQ);a[j]=(a[j]+t)%nttQ;s.push([j,j+len,z])}}bf.push(s);st.push(a.slice())}return [st,bf]};
const intt=a=>{a=a.slice();let k=nttN;for(let len=1;len<nttN;len<<=1){for(let start=0;start<nttN;start+=2*len){const z=mod(-zetas[--k],nttQ);for(let j=start;j<start+len;j++){const t=a[j];a[j]=(t+a[j+len])%nttQ;a[j+len]=z*mod(t-a[j+len],nttQ)%nttQ}}}const ni=pw(nttN,nttQ-2,nttQ);return a.map(x=>x*ni%nttQ)};
const negacyc=(a,b)=>{const c=Array(nttN).fill(0);for(let i=0;i<nttN;i++)for(let j=0;j<nttN;j++){const k=i+j;if(k<nttN)c[k]=mod(c[k]+a[i]*b[j],nttQ);else c[k-nttN]=mod(c[k-nttN]-a[i]*b[j],nttQ)}return c};
T.ntt={t:'NTT 蝶形图：n = 8，q = 17',d:'负循环 NTT（Cooley-Tukey），ψ = 3 是 16 次本原单位根。验证 NTT 乘法与教科书负循环卷积结果一致。',m:[3,5,10],mount(el){
el.innerHTML=`<div class="ctl"><label class="grow">多项式 a 的系数（8 个，模 17）<input id="nt-a" value="1,2,3,4,0,0,0,0"></label><label class="grow">多项式 b<input id="nt-b" value="5,0,1,0,0,0,0,1"></label></div><div class="scroll"><div class="fig" style="min-width:560px;min-height:340px"><svg id="nt-s"></svg></div></div><div id="nt-o" class="out small"></div>`;
const s=$(el,'#nt-s');let A=[],B=[];
const parse=v=>{const r=v.split(/[,，\s]+/).filter(Boolean).map(x=>mod(parseInt(x)||0,nttQ));while(r.length<nttN)r.push(0);return r.slice(0,nttN)};
const draw=()=>{const W=s.clientWidth,H=s.clientHeight;if(!W)return;const [st,bf]=nttStages(A);const L=40,R=40,top=36,bot=20,cx=i=>L+i*(W-L-R)/3,cy=j=>top+j*(H-top-bot)/(nttN-1);let g='';
['输入 a','第 1 层 len=4','第 2 层 len=2','第 3 层 len=1'].forEach((t,i)=>g+=`<text x="${cx(i)}" y="18" text-anchor="middle" font-size="13" fill="currentColor">${t}</text>`);
bf.forEach((lay,i)=>lay.forEach(([j,k,z])=>{g+=`<line x1="${cx(i)}" y1="${cy(j)}" x2="${cx(i+1)}" y2="${cy(j)}" stroke="var(--blue)" stroke-width="2"/><line x1="${cx(i)}" y1="${cy(k)}" x2="${cx(i+1)}" y2="${cy(k)}" stroke="var(--blue)" stroke-width="2"/><line x1="${cx(i)}" y1="${cy(k)}" x2="${cx(i+1)}" y2="${cy(j)}" stroke="var(--amber)" stroke-width="2"/><line x1="${cx(i)}" y1="${cy(j)}" x2="${cx(i+1)}" y2="${cy(k)}" stroke="var(--amber)" stroke-width="2"/><text x="${(cx(i)+cx(i+1))/2}" y="${(cy(j)+cy(k))/2+4}" text-anchor="middle" font-size="12" fill="var(--mut)" style="paint-order:stroke;stroke:var(--bg);stroke-width:4px">ζ=${z}</text>`}));
st.forEach((a,i)=>a.forEach((v,j)=>g+=`<circle cx="${cx(i)}" cy="${cy(j)}" r="14" fill="var(--bg)" stroke="currentColor" stroke-width="2"/><text x="${cx(i)}" y="${cy(j)+5}" text-anchor="middle" font-size="14" font-weight="800" fill="currentColor">${v}</text>`));s.innerHTML=g};
const go=()=>{A=parse($(el,'#nt-a').value);B=parse($(el,'#nt-b').value);const na=nttStages(A)[0][3],nb=nttStages(B)[0][3],pm=na.map((x,i)=>x*nb[i]%nttQ),c=intt(pm),sc=negacyc(A,B),ok=c.join()===sc.join();
$(el,'#nt-o').innerHTML=`<p>NTT(a) = [${na}]　NTT(b) = [${nb}]</p><p>逐点相乘 = [${pm}]　INTT → <b>[${c}]</b></p><p>教科书负循环卷积 a·b mod (x⁸+1) = <b>[${sc}]</b>　${ok?'<span class="ok">一致</span>':'<span class="bad">不一致</span>'}</p><p class="mut">蓝线是直通，橙线是交叉；每个蝶形：a′ = a + ζb，b′ = a − ζb（mod 17）。输出是位反转顺序。真实 ML-DSA 是 n = 256、8 层；ML-KEM 只做 7 层。</p>`;draw()};
el.addEventListener('input',go);observe(s,draw);go();}};

/* 4. 玩具 LWE */
T.lwe={t:'玩具 LWE 加密：噪声与解密失败',d:'q = 97，秘密 s 为 4 维，12 条样本。每次加密随机挑选一部分样本求和；噪声累积过 q/4 就会解错。',m:[5,7],mount(el){
el.innerHTML=`<div class="ctl"><label class="grow">每条样本噪声 e ∈ [−w, w]，w = <b id="lw-wv"></b><input id="lw-w" type="range" min="0" max="8" value="2"></label><button class="btn sm" id="lw-go">重新生成密钥并加密 400 次</button></div><div class="fig" style="min-height:240px"><canvas id="lw-c"></canvas></div><p class="big" id="lw-r"></p><p class="small mut" id="lw-k"></p>`;
const cv=$(el,'#lw-c'),q=97,n=4,m=12;let res=[];
const run=()=>{const w=+$(el,'#lw-w').value;$(el,'#lw-wv').textContent=w;const s=[...Array(n)].map(()=>rnd(q)),A=[...Array(m)].map(()=>[...Array(n)].map(()=>rnd(q))),e=A.map(()=>rnd(2*w+1)-w),b=A.map((r,i)=>mod(r.reduce((t,x,j)=>t+x*s[j],0)+e[i],q));res=[];let ok=0;
for(let t=0;t<400;t++){const bit=rnd(2),sel=A.map(()=>rnd(2));const u=[...Array(n)].map((_,j)=>mod(A.reduce((t2,r,i)=>t2+sel[i]*r[j],0),q));const v=mod(b.reduce((t2,x,i)=>t2+sel[i]*x,0)+bit*48,q);let d=mod(v-u.reduce((t2,x,j)=>t2+x*s[j],0),q);const dc=d>48?d-q:d;const dec=Math.abs(dc)<q/4?0:1;if(dec===bit)ok++;res.push([dc,bit])}
$(el,'#lw-r').innerHTML=`解密正确率 <span class="${ok===400?'ok':'bad'}">${(ok/4).toFixed(1)}%</span>`;$(el,'#lw-k').textContent=`本次秘密 s = [${s}]，第一条样本 a = [${A[0]}]，b = ${b[0]}（含噪声 ${e[0]}）。横轴是解密时得到的 v − ⟨u, s⟩（居中到 −48…48），蓝色为明文 0，红色为明文 1；中间区域判 0，两侧判 1。`;draw()};
const draw=()=>{const [g,W,H]=fitCanvas(cv);if(!res.length)return;g.clearRect(0,0,W,H);const bins=new Array(97).fill(0).map(()=>[0,0]);res.forEach(([d,b])=>bins[d+48][b]++);const mx=Math.max(1,...bins.map(x=>Math.max(x[0],x[1])));const bw=(W-20)/97,y0=H-24;g.fillStyle=css('--panel');g.fillRect(10+bw*(48-24),0,bw*48,y0);g.font='13px sans-serif';g.fillStyle=ink();g.fillText('判为 0',10+bw*48-20,14);bins.forEach(([a,b],i)=>{const x=10+i*bw;g.fillStyle='#0a5cff';g.fillRect(x,y0-a/mx*(y0-20),bw*.9,a/mx*(y0-20));g.fillStyle='rgba(230,38,31,.75)';g.fillRect(x,y0-b/mx*(y0-20),bw*.9,b/mx*(y0-20))});g.fillStyle=ink();['−48','−24','0','24','48'].forEach((t,i)=>g.fillText(t,10+bw*(i*24)-6,H-6))};
$(el,'#lw-go').onclick=run;$(el,'#lw-w').oninput=run;observe(cv,draw);run();}};

/* 5. Keccak / SHA-3 */
const RC=['1','8082','800000000000808a','8000000080008000','808b','80000001','8000000080008081','8000000000008009','8a','88','80008009','8000000a','8000808b','800000000000008b','8000000000008089','8000000000008003','8000000000008002','8000000000000080','800a','800000008000000a','8000000080008081','8000000000008080','80000001','8000000080008008'].map(h=>BigInt('0x'+h));
const ROT=[[0,36,3,41,18],[1,44,10,45,2],[62,6,43,15,61],[28,55,25,21,56],[27,20,39,8,14]];const M64=(1n<<64n)-1n;const rotl=(v,n)=>n?((v<<BigInt(n))|(v>>BigInt(64-n)))&M64:v;
const keccakF=A=>{for(let r=0;r<24;r++){const C=[0,1,2,3,4].map(x=>A[x]^A[x+5]^A[x+10]^A[x+15]^A[x+20]);for(let x=0;x<5;x++){const D=C[(x+4)%5]^rotl(C[(x+1)%5],1);for(let y=0;y<5;y++)A[x+5*y]^=D}const Bv=new Array(25);for(let x=0;x<5;x++)for(let y=0;y<5;y++)Bv[y+5*((2*x+3*y)%5)]=rotl(A[x+5*y],ROT[x][y]);for(let x=0;x<5;x++)for(let y=0;y<5;y++)A[x+5*y]=Bv[x+5*y]^((~Bv[(x+1)%5+5*y]&M64)&Bv[(x+2)%5+5*y]);A[0]^=RC[r]}return A};
const sponge=(msg,rate,ds,outLen)=>{const A=new Array(25).fill(0n);const p=Array.from(msg);p.push(ds);while(p.length%rate)p.push(0);p[p.length-1]|=0x80;let perms=0;for(let o=0;o<p.length;o+=rate){for(let i=0;i<rate;i++)A[i>>3]^=BigInt(p[o+i])<<BigInt(8*(i&7));keccakF(A);perms++}const out=[];while(out.length<outLen){for(let i=0;i<rate&&out.length<outLen;i++)out.push(Number((A[i>>3]>>BigInt(8*(i&7)))&255n));if(out.length<outLen){keccakF(A);perms++}}return [out,perms]};
window.KECCAK={sponge};
T.keccak={t:'Keccak 海绵：计算 SHA3 / SHAKE',d:'真实的 Keccak-f[1600] 实现。观察 rate、capacity 与置换次数。',m:[6,10],mount(el){
const F={'SHA3-256':[136,6,32,512],'SHA3-512':[72,6,64,1024],'SHAKE128':[168,31,32,256],'SHAKE256':[136,31,32,512]};
el.innerHTML=`<div class="ctl"><label>函数<select id="kc-f">${Object.keys(F).map(k=>`<option>${k}</option>`).join('')}</select></label><label class="grow">输入（UTF-8）<input id="kc-m" value=""placeholder="留空即空串"></label><label>输出字节（SHAKE）<input id="kc-l" type="number" value="32" min="1" max="512"></label></div><div class="ip" id="kc-g" style="grid-template-columns:repeat(5,minmax(0,1fr));max-width:420px"></div><p class="small mut" id="kc-i"></p><pre><code id="kc-o"></code></pre><button class="btn sm" id="kc-c">复制结果</button>`;
const go=()=>{const f=$(el,'#kc-f').value,[rate,ds,dl,cap]=F[f];const L=f.startsWith('SHAKE')?Math.max(1,Math.min(512,+$(el,'#kc-l').value||32)):dl;const [o,p]=sponge(new TextEncoder().encode($(el,'#kc-m').value),rate,ds,L);$(el,'#kc-o').textContent=o.map(b=>b.toString(16).padStart(2,'0')).join('');const lanes=rate/8;$(el,'#kc-g').innerHTML=[...Array(25)].map((_,i)=>`<div class="${i<lanes?'on':''}" style="min-height:30px;font-size:12px">${i<lanes?'r':'c'}</div>`).join('');$(el,'#kc-i').textContent=`${f}：rate = ${rate*8} 位（${lanes} 个 lane，绿色），capacity = ${1600-rate*8} 位，安全强度约 ${(1600-rate*8)/2} 位；本次共 ${p} 次 Keccak-f 置换。PQC-IP 快核 24 周期/置换，掩码核 48 周期/置换。`};
$(el,'#kc-c').onclick=()=>navigator.clipboard&&navigator.clipboard.writeText($(el,'#kc-o').textContent).catch(()=>{});el.addEventListener('input',go);go();}};

/* 6. 尺寸对比 */
const SIZES=[['ML-KEM-512','KEM',800,768,'FIPS 203'],['ML-KEM-768','KEM',1184,1088,'FIPS 203'],['ML-KEM-1024','KEM',1568,1568,'FIPS 203'],['X25519（经典）','KEM',32,32,'经典'],['HQC-128（约）','KEM',2249,4433,'备份 KEM'],['McEliece-348864（约）','KEM',261120,96,'候选'],
['ML-DSA-44','签名',1312,2420,'FIPS 204'],['ML-DSA-65','签名',1952,3309,'FIPS 204'],['ML-DSA-87','签名',2592,4627,'FIPS 204'],['SLH-DSA-128s','签名',32,7856,'FIPS 205'],['SLH-DSA-128f','签名',32,17088,'FIPS 205'],['SLH-DSA-256f','签名',64,49856,'FIPS 205'],['FN-DSA-512（约）','签名',897,666,'FIPS 206 待发'],['LMS H20/W8','签名',56,1772,'SP 800-208'],['ECDSA P-256（经典）','签名',64,64,'经典'],['RSA-3072（经典）','签名',384,384,'经典'],['SQIsign-I（约）','签名',65,148,'附加签名候选']];
T.sizes={t:'密钥与密文/签名尺寸对比',d:'单位字节。经典算法作参照；「约」表示随版本或参数略有变化。',m:[7,8,9,19],mount(el){
el.innerHTML=`<div class="ctl"><label>类别<select id="sz-k"><option>全部</option><option>KEM</option><option>签名</option></select></label><label>刻度<select id="sz-s"><option value="log">对数</option><option value="lin">线性</option></select></label></div><div id="sz-o"></div><p class="small mut">深色条是公钥，浅色条是密文（KEM）或签名。LMS 按 SHA-256/M32、h = 20、w = 8 计算。</p>`;
const go=()=>{const k=$(el,'#sz-k').value,lg=$(el,'#sz-s').value==='log';const rows=SIZES.filter(r=>k==='全部'||r[1]===k);const mx=Math.max(...rows.flatMap(r=>[r[2],r[3]]));const f=v=>lg?Math.log10(v)/Math.log10(mx)*100:v/mx*100;
$(el,'#sz-o').innerHTML=rows.map(r=>`<div style="margin:8px 0"><div class="small"><b>${r[0]}</b> <span class="mut">${r[4]}</span></div><div class="bar"><span class="mut">公钥</span><div><div class="b" style="width:${f(r[2])}%;background:var(--ink)"></div></div><span class="v">${fmt(r[2])} B</span></div><div class="bar"><span class="mut">${r[1]==='KEM'?'密文':'签名'}</span><div><div class="b" style="width:${f(r[3])}%;background:${r[1]==='KEM'?'var(--blue)':'var(--amber)'}"></div></div><span class="v">${fmt(r[3])} B</span></div></div>`).join('')};
el.addEventListener('input',go);go();}};

/* 7. 四层透视 */
const UNITS=[['host','主机 / AXI4-Lite',2],['drbg','SoC DRBG',1],['slot','密钥槽 / 密钥库',1],['seq','微码定序器',2],['sram','SRAM 工作区',2],['mk','掩码 Keccak',1,1],['fk','公开数据快核',1],['ntt','NTT / 算术单元',1,1],['samp','采样器',1,1],['conv','掩码转换与比较',2,1],['codec','编解码与压缩',1,1],['mon','安全监控 / 告警',1]];
const FLOWS={
'ML-KEM-1024 解封装':[
['主机写入密文并下发命令',['host','sram'],'输入：密文 c（1568 B）、槽号；输出：32 B 共享密钥 K。','无运算，只是数据搬运。','CT_BUF（0x3800）接收密文；BUSY = 0 时主机才能访问缓冲区。','wr_buf(CT_BUF, ct, 1568)；wr32(CMD_OPT, 0x1)；wr32(CMD, KEM_DECAPS | slot)。写 1568 B 约 3 µs。'],
['取种子并展开 (ρ, σ) = G(d‖k)',['slot','mk','seq'],'私钥只以种子 d‖z 存储，先重跑 KeyGen 的前半部分。','SHA3-512 一次（掩码）。','种子以份额形式从密钥槽进入掩码 Keccak 核；dk 从不出现在总线上。','软件无感知，STATUS.BUSY = 1。'],
['展开公开矩阵 Â = SampleNTT(ρ)',['fk','samp','sram'],'16 个多项式，每个由 SHAKE128 拒绝采样得到。','约 3 次置换/多项式，接受率约 81%。','ρ 公开，走未掩码快核（24 周期/置换）；可选「按行即时生成」省 SRAM。','—'],
['重建掩码私钥 ŝ 与 ek、h',['mk','samp','conv','ntt','fk'],'s, e ← CBD_η(PRF(σ, N))；t̂ = Â∘ŝ + ê；h = H(ek)。','PRF（SHAKE256，掩码）；CBD 位切片计数 + B2A；两份额各做 NTT。','掩码核产生布尔份额 → 采样器位切片 → B2A → NTT 单元按份额交替运算；乱序打乱系数顺序。','—'],
['掩码解密 w = v − INTT(ŝᵀ∘NTT(u))',['ntt','codec','sram'],'K-PKE.Decrypt 的核心。','Decompress u、v；NTT(u) 公开；与 ŝ 逐点乘（两份额）；INTT。','线性运算，两份额分别计算即可，不需额外随机数。','—'],
['掩码解码 m′ = Compress₁(w)',['conv','codec'],'把每个系数判为 0 或 1。','A2B 转换后按位阈值比较。','热点：消息解码是深度学习画像攻击 P1 的目标；用毛刺鲁棒的 DOM 门实现。','—'],
['(K′, r′) = G(m′‖h)',['mk'],'由解出的消息导出候选密钥与重加密随机数。','SHA3-512（掩码）。','掩码 Keccak 48 周期/置换，Keccak 时钟 400 MHz。','—'],
['掩码重加密 c′ = Encrypt(ek, m′, r′)',['mk','samp','conv','ntt','codec'],'FO 变换的核心：用 m′ 再加密一遍。','PRF + CBD + B2A；NTT、点乘、INTT；掩码压缩（A2B）。','Adams Bridge 正是在这一链路的 CBD 与压缩处被攻破；PQC-IP 全链路掩码。','—'],
['掩码比较 c ?= c′',['conv','mon'],'逐系数比较，结果只能有 1 比特。','异或后在掩码域汇总，不提前退出。','比较结果合并为 1 位并双轨编码（01/10），00/11 视为故障。','—'],
['隐式拒绝选择与计数',['mk','conv','slot','mon'],'K = (c = c′) ? K′ : K̄，K̄ = J(z‖c)。','J 用 SHAKE256（掩码）；恒定时间选择。','两个结果都算；不一致时槽内拒绝计数 +1，达到 1024 则槽失效并致命告警。','STATUS 依然为 OK：0x0A 故意保留，不定义「隐式拒绝」错误码。'],
['输出共享密钥并零化',['host','sram','slot'],'输出 32 B 共享密钥。','—','SS_DEST = 0 写 SS_OUT（读一次即清）；= 1 以掩码形式回写密钥库。工作区硬件清零。','中断 → 读 STATUS → rd_buf(SS_OUT, ss, 32)。总计约 36k 周期 / 45 µs。']],
'ML-DSA-87 签名':[
['主机写入消息与选项',['host','sram'],'输入 M、ctx、槽号；选择 hedged 或确定性。','—','MSG_BUF 0x4000、CTX_BUF 0x5100（≤ 255 B）；超长消息用 DMA 或外部 μ。','写 CMD_OPT（HEDGED 位）→ 写 CMD = DSA_SIGN。'],
['从 ξ 展开私钥',['slot','mk','samp','conv','ntt','fk'],'(ρ, ρ′, K) = H(ξ‖k‖l)；s₁, s₂ = ExpandS(ρ′)；t = A·s₁ + s₂ → t₀；tr = H(pk)。','SHAKE256（掩码）、RejBoundedPoly、NTT；Â（56 个多项式）由快核展开。','ξ 以份额进入；s₁、s₂、t₀ 均为掩码；tr 与 Â 公开。','—'],
['μ = H(tr‖M′)',['fk'],'消息代表值。','SHAKE256。','公开数据，走快核；也可由主机提供外部 μ。','—'],
['ρ″ = H(K‖rnd‖μ)',['mk','drbg'],'每次签名的私有随机种子。','SHAKE256（掩码）。','rnd 来自 DRBG（hedged）或全 0（确定性）。','—'],
['y = ExpandMask(ρ″, κ)',['mk','samp','conv'],'本轮的随机掩码向量 y。','SHAKE256 + 位解包 + B2A。','y 是秘密，掩码生成；κ 每轮递增 l。','—'],
['w = A·y，w₁ = HighBits(w)',['ntt','conv','codec'],'承诺。','NTT、点乘（56 个）、INTT；掩码 Decompose。','A·y 中 y 被复用 k 次：水平融合攻击的目标；乱序覆盖行顺序。w₁ 去掩码（将公开）。','—'],
['c̃ = H(μ‖w₁)，c = SampleInBall(c̃)',['fk','samp'],'挑战。','SHAKE256；放置 τ = 60 个 ±1。','w₁ 与 μ 公开，走快核。','—'],
['z = y + c·s₁',['ntt','conv'],'响应。','稀疏乘法或 NTT 乘法；两份额分别计算。','c·s₁ 是热点；被拒绝轮次的 z 不去掩码。','—'],
['掩码范数检查',['conv','mon'],'‖z‖∞ < γ₁ − β 且 ‖r₀‖∞ < γ₂ − β，否则回到第 5 步。','逐系数掩码比较，掩码域内 AND 汇总。','只输出 1 比特；单轮周期恒定；循环次数可见（平均约 3.85）。','—'],
['计算 hint 并去掩码输出',['conv','codec'],'h = MakeHint(…)，检查 ‖c·t₀‖ 与 ω。','掩码比较；ByteEncode。','z 与 h 通过检查后成为公开签名的一部分，此处去掩码。','—'],
['签名后验签',['fk','ntt','samp','mon','host'],'用 pk 独立验证 σ。','完整 Verify：ExpandA、NTT、UseHint、SHAKE256。','走快核，约占签名周期 20%；失败返回 0x0B 并丢弃签名，连续 2 次致命告警。','中断 → 读 STATUS → rd_buf(SIG_BUF, sig, 4627)。平均约 185k 周期 / 231 µs，p99 ≈ 2.5×。']]};
T.flow={t:'四层透视：算法 · 运算 · 硬件 · 软件',d:'逐步播放一次完整操作，看秘密如何只在掩码域（虚线框）中流动。',m:[7,8,11,14],mount(el){
el.innerHTML=`<div class="ctl"><label class="grow">流程<select id="fl-f">${Object.keys(FLOWS).map(k=>`<option>${k}</option>`).join('')}</select></label><button class="btn sm" id="fl-p">上一步</button><button class="btn sm" id="fl-a">播放</button><button class="btn sm" id="fl-n">下一步</button></div><div class="steps" id="fl-s"></div><div class="ip" id="fl-u">${UNITS.map(u=>`<div data-u="${u[0]}" class="${u[2]==2?'w2 ':''}${u[3]?'sec':''}">${u[1]}</div>`).join('')}</div><p class="small mut">虚线框 = 处理秘密的掩码单元；绿色 = 本步工作的单元。</p><h4 id="fl-t" style="margin:6px 0"></h4><div id="fl-d"></div>`;
let i=0,tm=null;const F=()=>FLOWS[$(el,'#fl-f').value];
const show=()=>{const st=F(),s=st[i];$(el,'#fl-s').innerHTML=st.map((_,k)=>`<button data-k="${k}" class="${k===i?'on':''}" aria-label="第 ${k+1} 步">${k+1}</button>`).join('');el.querySelectorAll('[data-u]').forEach(d=>d.classList.toggle('on',s[1].includes(d.dataset.u)));$(el,'#fl-t').textContent=`第 ${i+1} 步　${s[0]}`;$(el,'#fl-d').innerHTML=['算法','运算','硬件','软件'].map((l,k)=>`<div class="ly"><span class="tag ${k==0?'a':k==2?'c':'b'}">${l}</span><div>${s[k+2]}</div></div>`).join('')};
const step=d=>{const n=F().length;i=(i+d+n)%n;show()};
$(el,'#fl-p').onclick=()=>step(-1);$(el,'#fl-n').onclick=()=>step(1);$(el,'#fl-s').onclick=e=>{const k=e.target.dataset.k;if(k!=null){i=+k;show()}};
$(el,'#fl-a').onclick=e=>{if(tm){clearInterval(tm);tm=null;e.target.textContent='播放';return}e.target.textContent='暂停';tm=setInterval(()=>{if(!el.isConnected){clearInterval(tm);return}step(1)},2600)};
$(el,'#fl-f').onchange=()=>{i=0;show()};show();}};

/* 8. 拒绝循环 */
T.reject={t:'ML-DSA 拒绝循环：时延分布与 p99',d:'循环次数服从几何分布。拖动「固定开销占比」观察尾延迟。',m:[8,12],mount(el){
el.innerHTML=`<div class="ctl"><label>参数集<select id="rj-p"><option value="4.25">ML-DSA-44（平均 4.25 次）</option><option value="5.1">ML-DSA-65（平均 5.1 次）</option><option value="3.85" selected>ML-DSA-87（平均 3.85 次）</option></select></label><label>平均签名时延 µs<input id="rj-m" type="number" value="231"></label><label class="grow">固定开销占比 <b id="rj-fv"></b>（种子展开、μ、验签）<input id="rj-f" type="range" min="0" max="85" value="52"></label></div><div class="fig" style="min-height:220px"><canvas id="rj-c"></canvas></div><div class="figs" id="rj-o"></div><p class="small mut">模型：时延 = 固定部分 + 循环次数 × 单轮时间。平均值 231 µs 与 p99 ≈ 2.5× 来自规格第 9 节；占比为教学假设。</p>`;
const cv=$(el,'#rj-c');let st=null;
const go=()=>{const E=+$(el,'#rj-p').value,M=+$(el,'#rj-m').value||231,f=+$(el,'#rj-f').value/100;$(el,'#rj-fv').textContent=Math.round(f*100)+'%';const p=1/E,F=f*M,Tt=(1-f)*M/E;const qk=qq=>Math.ceil(Math.log(1-qq)/Math.log(1-p));const lat=k=>F+k*Tt;const p50=lat(qk(.5)),p99=lat(qk(.99)),p9999=lat(qk(.9999));
$(el,'#rj-o').innerHTML=[['平均',M],['p50',p50],['p99',p99],['p99.99（超时建议）',p9999]].map(([l,v])=>`<div class="fig1"><b>${v.toFixed(0)} µs</b><span>${l}${l==='p99'?` · ${(p99/M).toFixed(2)}×`:''}</span></div>`).join('');st={p,F,Tt};draw()};
const draw=()=>{if(!st)return;const [g,W,H]=fitCanvas(cv);g.clearRect(0,0,W,H);const K=20,bw=(W-40)/K,y0=H-24;let mx=0;const pr=[];for(let k=1;k<=K;k++){const v=Math.pow(1-st.p,k-1)*st.p;pr.push(v);mx=Math.max(mx,v)}g.font='12px sans-serif';pr.forEach((v,k)=>{g.fillStyle=k+1>=Math.ceil(Math.log(.01)/Math.log(1-st.p))?'#e6261f':'#ffb400';g.fillRect(30+k*bw,y0-v/mx*(y0-20),bw*.8,v/mx*(y0-20));g.fillStyle=ink();if(k%2==0||W>520)g.fillText(String(k+1),30+k*bw+bw*.25,H-8)});g.fillText('循环次数 →（红色 = 最慢的 1%）',30,14)};
el.addEventListener('input',go);observe(cv,draw);go();}};

/* 9. 命令时延 */
const LAT=[['KEM_KEYGEN 0x01','ML-KEM-1024',15e3,19,12],['KEM_ENCAPS 0x02','ML-KEM-1024',17e3,21,14],['KEM_DECAPS 0x03','ML-KEM-1024（掩码）',36e3,45,34],['DSA_KEYGEN 0x11','ML-DSA-87（掩码）',31e3,39,24],['DSA_SIGN 0x12','ML-DSA-87（掩码，平均）',185e3,231,175],['DSA_VERIFY 0x13','ML-DSA-87',34e3,43,26],['SLH-DSA 验签','SHAKE-128s',2e5,250,130],['SELFTEST 0x40','上电/按需自测',1e5,130,null]];
T.latency={t:'PQC-IP 命令时延与吞吐',d:'出货配置：主时钟 800 MHz、Keccak 400 MHz。灰色为 Keccak 800 MHz 测试模式（不出货）。数据为架构级估算 ±30%。',m:[11,12],mount(el){
const mx=Math.max(...LAT.map(r=>r[3]));el.innerHTML=LAT.map(r=>`<div style="margin:8px 0"><div class="small"><b>${r[0]}</b> <span class="mut">${r[1]} · ≈${fmt(r[2])} 周期 · ≈${fmt(Math.round(1e6/r[3]))} 次/秒</span></div><div class="bar"><span class="mut">出货</span><div><div class="b" style="width:${r[3]/mx*100}%;background:var(--green)"></div></div><span class="v">${r[3]} µs</span></div>${r[4]?`<div class="bar"><span class="mut">测试模式</span><div><div class="b" style="width:${r[4]/mx*100}%;background:var(--line)"></div></div><span class="v">${r[4]} µs</span></div>`:''}</div>`).join('')+`<p class="small mut">来源：规格第 9 节、接口第 9 节。签名含种子展开与签名后验签（约 +20%）。</p>`;}};

/* 10. CPA */
T.cpa={t:'CPA 攻击：从功耗迹恢复 NTT 域秘密系数',d:'目标运算 v = s·c mod 3329（如 NTT 域逐点乘），泄漏 = HW(v) + 高斯噪声。对 3329 个密钥假设逐一求相关。',m:[13,14],mount(el){
el.innerHTML=`<div class="ctl"><label class="grow">迹数 N = <b id="cp-nv"></b><input id="cp-n" type="range" min="20" max="3000" step="20" value="400"></label><label class="grow">噪声 σ = <b id="cp-sv"></b><input id="cp-s" type="range" min="0" max="8" step="0.5" value="2"></label><button class="btn sm" id="cp-g">换一个秘密并攻击</button></div><div class="fig" style="min-height:240px"><canvas id="cp-c"></canvas></div><p id="cp-o" class="out"></p>`;
const cv=$(el,'#cp-c'),q=3329;let s=rnd(q-1)+1,cor=null;const hw=new Uint8Array(4096).map((_,i)=>HW(i));
const go=()=>{const N=+$(el,'#cp-n').value,sg=+$(el,'#cp-s').value;$(el,'#cp-nv').textContent=N;$(el,'#cp-sv').textContent=sg;const c=new Int32Array(N),L=new Float64Array(N);let sy=0,syy=0;for(let i=0;i<N;i++){c[i]=rnd(q);L[i]=hw[s*c[i]%q]+sg*gauss();sy+=L[i];syy+=L[i]*L[i]}cor=new Float32Array(q);for(let k=1;k<q;k++){let sx=0,sxx=0,sxy=0;for(let i=0;i<N;i++){const x=hw[k*c[i]%q];sx+=x;sxx+=x*x;sxy+=x*L[i]}const num=N*sxy-sx*sy,den=Math.sqrt((N*sxx-sx*sx)*(N*syy-sy*sy));cor[k]=den?num/den:0}let rank=1;for(let k=1;k<q;k++)if(cor[k]>cor[s])rank++;let best=1;for(let k=1;k<q;k++)if(cor[k]>cor[best])best=k;
$(el,'#cp-o').innerHTML=`真实秘密 s = <b>${s}</b>，相关最高的假设 = <b>${best}</b>，真实秘密排名第 <b>${rank}</b> / 3328　${rank===1?'<span class="ok">攻击成功</span>':'<span class="bad">尚未成功，增加迹数试试</span>'}`;draw()};
const draw=()=>{if(!cor)return;const [g,W,H]=fitCanvas(cv);g.clearRect(0,0,W,H);let mx=0.05;for(let k=1;k<q;k++)mx=Math.max(mx,Math.abs(cor[k]));const y0=H/2;g.strokeStyle=css('--line');g.beginPath();g.moveTo(0,y0);g.lineTo(W,y0);g.stroke();g.fillStyle='rgba(120,130,150,.6)';for(let k=1;k<q;k++){const x=k/q*W,y=y0-cor[k]/mx*(H/2-14);g.fillRect(x,y,1.5,1.5)}const xs=s/q*W,ys=y0-cor[s]/mx*(H/2-14);g.fillStyle='#e6261f';g.beginPath();g.arc(xs,ys,6,0,7);g.fill();g.fillStyle=ink();g.font='13px sans-serif';g.fillText('真实秘密',Math.min(xs+8,W-60),Math.max(ys-6,14));g.fillText('每个点 = 一个密钥假设的相关系数',8,H-8)};
el.addEventListener('input',e=>{if(e.target.type==='range')go()});$(el,'#cp-g').onclick=()=>{s=rnd(q-1)+1;go()};observe(cv,draw);go();}};

/* 11. TVLA */
T.tvla={t:'TVLA：固定 vs 随机 t 检验',d:'比较无掩码、一阶掩码、掩码 + 毛刺耦合，以及对掩码实现做二阶检验。|t| > 4.5 判为可检测泄漏。',m:[13,15,18],mount(el){
el.innerHTML=`<div class="ctl"><label class="grow">每组迹数上限 <b id="tv-nv"></b><input id="tv-n" type="range" min="2000" max="60000" step="2000" value="20000"></label><label class="grow">噪声 σ = <b id="tv-sv"></b><input id="tv-s" type="range" min="0.5" max="6" step="0.5" value="2"></label><label class="grow">毛刺耦合系数 g = <b id="tv-gv"></b><input id="tv-g" type="range" min="0" max="0.4" step="0.02" value="0.1"></label><button class="btn sm" id="tv-r">重新采集</button></div><div class="fig" style="min-height:280px"><canvas id="tv-c"></canvas></div><div class="legend" id="tv-l"></div><p class="small mut">模型：固定组 x = 0，随机组 x 均匀。无掩码泄漏 HW(x)；一阶掩码在两个时刻分别泄漏 HW(x⊕m) 与 HW(m)；毛刺耦合额外泄漏 g·HW(x)；二阶检验对两时刻做中心化乘积。</p>`;
const cv=$(el,'#tv-c');const S=[['无掩码','#e6261f'],['一阶掩码（一阶检验）','#00a05a'],['掩码 + 毛刺耦合','#ffb400'],['一阶掩码（二阶检验）','#0a5cff']];let res=null;
$(el,'#tv-l').innerHTML=S.map(s=>`<span><i style="--c:${s[1]}"></i>${s[0]}</span>`).join('')+`<span><i style="--c:var(--ink);height:2px"></i>阈值 4.5</span>`;
const welch=(a,b,n)=>{let m1=0,m2=0;for(let i=0;i<n;i++){m1+=a[i];m2+=b[i]}m1/=n;m2/=n;let v1=0,v2=0;for(let i=0;i<n;i++){v1+=(a[i]-m1)**2;v2+=(b[i]-m2)**2}v1/=n-1;v2/=n-1;return Math.abs((m1-m2)/Math.sqrt(v1/n+v2/n))};
const go=()=>{const N=+$(el,'#tv-n').value,sg=+$(el,'#tv-s').value,gg=+$(el,'#tv-g').value;$(el,'#tv-nv').textContent=fmt(N);$(el,'#tv-sv').textContent=sg;$(el,'#tv-gv').textContent=gg;const mk=()=>({u:new Float32Array(N),a:new Float32Array(N),b:new Float32Array(N),g:new Float32Array(N)});const G=[mk(),mk()];for(let grp=0;grp<2;grp++)for(let i=0;i<N;i++){const x=grp?rnd(256):0,m=rnd(256),d=G[grp];d.u[i]=HW(x)+sg*gauss();d.a[i]=HW(x^m)+sg*gauss();d.b[i]=HW(m)+sg*gauss();d.g[i]=HW(x^m)+gg*HW(x)+sg*gauss()}
const cps=[];for(let n=200;n<=N;n=Math.ceil(n*1.35))cps.push(n);if(cps[cps.length-1]!==N)cps.push(N);res=cps.map(n=>{const t2=()=>{const pr=G.map(d=>{let ma=0,mb=0;for(let i=0;i<n;i++){ma+=d.a[i];mb+=d.b[i]}ma/=n;mb/=n;const p=new Float32Array(n);for(let i=0;i<n;i++)p[i]=(d.a[i]-ma)*(d.b[i]-mb);return p});return welch(pr[0],pr[1],n)};return [n,welch(G[0].u,G[1].u,n),Math.max(welch(G[0].a,G[1].a,n),welch(G[0].b,G[1].b,n)),welch(G[0].g,G[1].g,n),t2()]});draw()};
const draw=()=>{if(!res)return;const [g,W,H]=fitCanvas(cv);g.clearRect(0,0,W,H);const L=44,R=12,Tp=12,B=28;const xmin=Math.log10(200),xmax=Math.log10(res[res.length-1][0]);const ymax=Math.max(10,...res.map(r=>Math.max(r[1],r[2],r[3],r[4])))*1.05;const ly=v=>Math.log10(1+v),X=n=>L+(Math.log10(n)-xmin)/(xmax-xmin||1)*(W-L-R),Y=v=>H-B-ly(v)/ly(ymax)*(H-B-Tp);g.font='12px sans-serif';g.fillStyle=ink();g.strokeStyle=css('--line');[1,4.5,10,30,100].filter(v=>v<ymax).forEach(v=>{g.beginPath();g.moveTo(L,Y(v));g.lineTo(W-R,Y(v));g.stroke();g.fillText(String(v),6,Y(v)+4)});[1e3,1e4,1e5].forEach(n=>{if(Math.log10(n)<=xmax){g.fillText(n>=1e4?(n/1e4)+' 万':'1000',X(n)-14,H-8)}});g.strokeStyle=ink();g.lineWidth=2;g.beginPath();g.moveTo(L,Y(4.5));g.lineTo(W-R,Y(4.5));g.stroke();S.forEach((s,k)=>{g.strokeStyle=s[1];g.lineWidth=2.5;g.beginPath();res.forEach((r,i)=>{const x=X(r[0]),y=Y(r[k+1]);i?g.lineTo(x,y):g.moveTo(x,y)});g.stroke()});g.fillText('|t|（对数刻度）',L+4,Tp+10);g.fillText('每组迹数 →',W-R-70,H-B-6)};
$(el,'#tv-r').onclick=go;el.addEventListener('change',go);el.addEventListener('input',e=>{const id=e.target.id;if(id)$(el,'#'+id+'v').textContent=id==='tv-n'?fmt(+e.target.value):e.target.value});observe(cv,draw);go();}};

/* 12. DOM AND */
T.dom={t:'DOM 掩码 AND 门：份额是否泄漏？',d:'固定 x，分别取 y = 0 与 y = 1，各做 4000 次随机拆分，统计输出份额 z₀ = 1 的比例。比例与 y 有关就是一阶泄漏。',m:[15],mount(el){
el.innerHTML=`<div class="ctl"><label>x<select id="dm-x"><option>1</option><option>0</option></select></label><label style="flex-direction:row;align-items:center;gap:8px;min-height:44px"><input id="dm-r" type="checkbox" checked style="min-height:auto;width:20px;height:20px"> 使用新鲜随机数 r</label><button class="btn sm" id="dm-g">再跑一次</button></div><pre><code>z₀ = x₀y₀ ⊕ [x₀y₁ ⊕ r]寄存器
z₁ = x₁y₁ ⊕ [x₁y₀ ⊕ r]寄存器</code></pre><div id="dm-o"></div><p class="small mut">寄存器的作用在本工具中无法模拟：去掉它，组合逻辑的毛刺可能让 x₀y₁ 与 x₁y₀ 在同一瞬间出现，等价于泄漏 x·y。这类问题要用 glitch-extended probing 工具在门级检查。</p>`;
const go=()=>{const x=+$(el,'#dm-x').value,ur=$(el,'#dm-r').checked;let out='',allok=true;for(const y of [0,1]){let c0=0;for(let i=0;i<4000;i++){const x0=rnd(2),x1=x^x0,y0=rnd(2),y1=y^y0,r=ur?rnd(2):0;const z0=(x0&y0)^((x0&y1)^r),z1=(x1&y1)^((x1&y0)^r);if((z0^z1)!==(x&y))allok=false;c0+=z0}const p=c0/4000;out+=`<div class="bar"><span>y = ${y}：P(z₀ = 1)</span><div><div class="b" style="width:${p*100}%;background:${Math.abs(p-.5)>.05?'var(--red)':'var(--green)'}"></div></div><span class="v">${(p*100).toFixed(1)}%</span></div>`}
$(el,'#dm-o').innerHTML=out+`<p>正确性 z₀ ⊕ z₁ = x·y：${allok?'<span class="ok">全部成立</span>':'<span class="bad">出错</span>'}</p><p>${ur?'两种 y 下 z₀ 都约为 50%：单个份额与秘密无关。':'<b class="bad">去掉 r 后 z₀ = x₀·y</b>，当 x₀ 随机时 P(z₀ = 1) 在 y = 0 时为 0、y = 1 时为 50%，探测一个份额就能读出 y。'}</p>`};
el.addEventListener('input',go);$(el,'#dm-g').onclick=go;go();}};

/* 13. JIL */
const JF=[['耗时',[['< 1 小时',0,0],['< 1 天',1,3],['< 1 周',2,4],['< 1 月',3,6],['> 1 月',5,8],['> 4 月',6,10]]],['专业能力',[['外行',0,0],['熟练',2,2],['专家',5,4],['多领域专家',7,6]]],['TOE 知识',[['公开',0,0],['受限',2,2],['敏感',4,3],['关键',6,5]]],['样品数',[['< 10',0,0],['< 30',1,2],['< 100',2,4],['> 100',3,6]]],['设备',[['无',0,0],['标准',1,2],['专用',3,4],['定制',5,6],['多套定制',7,8]]],['开放样品（仅识别）',[['不需要',0],['受限',2],['敏感',5],['关键',9]]]];
const JP={'P1 ML-KEM 消息解码深度学习画像':[[3,2,1,0,2,1],[1,2,1,0,2]],'P2 ML-DSA 水平融合（≤ 数百条）':[[3,2,1,0,2,0],[1,2,1,0,2]],'P3 二阶 CPA 攻击掩码 NTT':[[3,2,1,0,2,0],[2,2,1,0,2]],'P4 EM 故障 + 签名 correction 预言机':[[3,2,1,1,2,0],[2,2,1,0,2]],'P5 同 P4，单点激光（设备按定制）':[[4,2,1,1,3,0],[2,2,1,0,3]],'P6 DRBG 故障使掩码失效 + 一阶 CPA':[[3,2,1,1,2,0],[1,2,1,0,2]],'P7 路由故障使密钥进入快核 + 单迹':[[4,3,2,1,3,0],[2,3,2,0,3]],'P8 OTP 故障开启 800 MHz 测试模式':[[4,2,2,1,3,0],[2,2,2,0,3]]};
T.jil={t:'JIL 攻击潜力打分器',d:'按 EUCC/JIL 表格为攻击路径打分；预设 P1–P8 来自攻防报告第 6.2 节（推测打分）。',m:[16,18],mount(el){
el.innerHTML=`<div class="ctl"><label class="grow">预设攻击路径<select id="jl-p"><option value="">自定义</option>${Object.keys(JP).map(k=>`<option>${k}</option>`).join('')}</select></label></div><div class="scroll"><table><thead><tr><th>因素</th><th>识别阶段</th><th>利用阶段</th></tr></thead><tbody>${JF.map((f,i)=>`<tr><td>${f[0]}</td><td><select id="jl-i${i}">${f[1].map((o,k)=>`<option value="${k}">${o[0]}（${o[1]}）</option>`).join('')}</select></td><td>${i<5?`<select id="jl-e${i}">${f[1].map((o,k)=>`<option value="${k}">${o[0]}（${o[2]}）</option>`).join('')}</select>`:'—'}</td></tr>`).join('')}</tbody></table></div><div class="figs" id="jl-o" style="margin-top:12px"></div><p class="small mut">0–15 无评级，16–20 Basic，21–24 Enhanced-Basic，25–30 Moderate，≥ 31 High（AVA_VAN.5 要求）。</p>`;
const go=()=>{let I=0,E=0;JF.forEach((f,i)=>{I+=f[1][+$(el,'#jl-i'+i).value][1];if(i<5)E+=f[1][+$(el,'#jl-e'+i).value][2]});const S=I+E,r=S>=31?'High':S>=25?'Moderate':S>=21?'Enhanced-Basic':S>=16?'Basic':'无评级';$(el,'#jl-o').innerHTML=`<div class="fig1"><b>${I}</b><span>识别</span></div><div class="fig1"><b>${E}</b><span>利用</span></div><div class="fig1" style="border-color:${S>=31?'var(--green)':'var(--red)'}"><b>${S} · ${r}</b><span>${S>=31?'抵抗高潜力攻击者（通过）':'未达 31 分（AVA_VAN.5 不通过）'}</span></div>`};
$(el,'#jl-p').onchange=e=>{const p=JP[e.target.value];if(p){p[0].forEach((v,i)=>$(el,'#jl-i'+i).value=v);p[1].forEach((v,i)=>$(el,'#jl-e'+i).value=v)}go()};el.addEventListener('input',e=>{if(e.target.id!=='jl-p'){$(el,'#jl-p').value='';go()}});$(el,'#jl-p').value=Object.keys(JP)[1];$(el,'#jl-p').onchange({target:$(el,'#jl-p')});}};

/* 14. PPA 估算 */
const PPA=[['公开快核 Keccak 置换（Â 展开、H(ek)）',60,48],['掩码 Keccak 置换（G、PRF、J）',31,96],['掩码 NTT/INTT（按份额计）',44,250],['掩码点乘/基乘（按份额计）',80,64],['掩码 CBD 采样 + B2A（多项式数）',17,300],['掩码压缩、A2B 与比较（多项式数）',5,400],['控制、SRAM 搬运与乱序开销',1,5000]];
T.ppa={t:'周期估算器：ML-KEM-1024 解封装',d:'从运算次数到周期数。默认数字是教学假设（不是规格的分解），用来体会哪部分最贵；规格总量约 36k 周期。',m:[10,12],mount(el){
el.innerHTML=`<div class="scroll"><table class="stack"><thead><tr><th>项目</th><th class="r">次数</th><th class="r">周期/次</th><th class="r">小计</th></tr></thead><tbody>${PPA.map((r,i)=>`<tr><td data-l="项目">${r[0]}</td><td data-l="次数" class="r"><input id="pp-n${i}" type="number" value="${r[1]}" style="width:6em"></td><td data-l="周期/次" class="r"><input id="pp-c${i}" type="number" value="${r[2]}" style="width:6em"></td><td data-l="小计" class="r" id="pp-s${i}"></td></tr>`).join('')}</tbody></table></div><label class="ctl">主时钟 MHz<input id="pp-f" type="number" value="800" style="width:7em"></label><div id="pp-b"></div><div class="figs" id="pp-o"></div><p class="small mut">换算：Keccak 跑 400 MHz 时，1 个 Keccak 周期 = 2 个主时钟周期，所以快核 24 → 48、掩码核 48 → 96。NTT 一次约 7 层 × 32 拍 + 流水填充。</p>`;
const go=()=>{let tot=0;const sub=PPA.map((_,i)=>{const v=(+$(el,'#pp-n'+i).value||0)*(+$(el,'#pp-c'+i).value||0);$(el,'#pp-s'+i).textContent=fmt(v);tot+=v;return v});const f=+$(el,'#pp-f').value||800;$(el,'#pp-b').innerHTML=sub.map((v,i)=>`<div class="bar"><span class="small">${PPA[i][0].split('（')[0]}</span><div><div class="b" style="width:${v/Math.max(...sub)*100}%;background:var(--amber)"></div></div><span class="v">${(v/tot*100).toFixed(0)}%</span></div>`).join('');$(el,'#pp-o').innerHTML=`<div class="fig1"><b>${fmt(tot)}</b><span>周期合计</span></div><div class="fig1"><b>${(tot/f).toFixed(1)} µs</b><span>@ ${f} MHz</span></div><div class="fig1"><b>${((tot/36000-1)*100).toFixed(0)}%</b><span>相对规格 36k 周期</span></div>`};
el.addEventListener('input',go);go();}};

window.TOOLS=T;
}
