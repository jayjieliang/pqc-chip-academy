/* 留言板（公开版）：静态网页没有数据库，留言通过邮件发给作者 */
(()=>{
const TO='jayliang.san@gmail.com';
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const pad=n=>String(n).padStart(2,'0');
const genNo=()=>{const d=new Date(),a='ABCDEFGHJKLMNPQRSTUVWXYZ23456789';let r='';for(let i=0;i<4;i++)r+=a[Math.floor(Math.random()*a.length)];return `PQC-${d.getFullYear()}${pad(d.getMonth()+1)}${pad(d.getDate())}-${pad(d.getHours())}${pad(d.getMinutes())}-${r}`};
const modName=m=>{const x=(window.MODS||[]).find(y=>y.id==m);return x?`模块 ${x.id} ${x.t}`:'整体课程'};
let preMod=0,last='';
const paint=()=>{const root=document.getElementById('board-root');if(!root)return;
root.innerHTML=`<form class="box" id="bd-f"><h3>写留言</h3>
<div class="ctl"><label class="grow">关于<select id="bd-m"><option value="0">整体课程</option>${(window.MODS||[]).map(m=>`<option value="${m.id}"${m.id==preMod?' selected':''}>模块 ${m.id} ${esc(m.t)}</option>`).join('')}</select></label></div>
<label style="display:block;margin-top:10px">留言内容<textarea id="bd-t" rows="6" maxlength="2000" style="width:100%;box-sizing:border-box" placeholder="哪里讲得好、哪里看不懂、希望增加什么……"></textarea></label>
<p style="margin-top:10px"><button class="btn" type="submit">用邮件发送给作者</button></p>
<p class="small mut">点击后会打开你的邮件程序，并自动生成一个留言编号。作者 Jay Liang 会通过邮件回复你。如果邮件程序没有打开，请把内容直接发到 <a href="mailto:${TO}">${TO}</a>。</p>
${last?`<p class="small">本次留言编号：<b>${esc(last)}</b></p>`:''}</form>`};
document.addEventListener('click',e=>{const a=e.target.closest('[data-bmod]');if(a)preMod=+a.dataset.bmod});
document.addEventListener('submit',e=>{if(e.target.id!=='bd-f')return;e.preventDefault();
const t=document.getElementById('bd-t').value.trim();if(!t){document.getElementById('bd-t').focus();return}
const m=document.getElementById('bd-m').value,no=genNo();last=no;
const sub=`【PQC 芯片学院留言】${no} · ${modName(m)}`;
const body=`留言编号：${no}\n关于：${modName(m)}\n\n${t}\n`;
location.href=`mailto:${TO}?subject=${encodeURIComponent(sub)}&body=${encodeURIComponent(body)}`;
preMod=+m;paint();document.getElementById('bd-t').value=t});
window.BOARD={html:()=>`<section class="band hero"><div class="wrap"><h1>留言板</h1><p class="lead">对课程的任何意见都欢迎告诉作者：哪里讲得好、哪里看不懂、希望增加什么。</p></div></section><section class="band"><div class="wrap" style="max-width:860px"><div id="board-root"></div></div></section>`,mount:()=>paint()};
})();
