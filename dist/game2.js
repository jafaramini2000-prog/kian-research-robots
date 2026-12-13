const canvas=document.querySelector('#game'),ctx=canvas.getContext('2d');
let W=0,H=0,D=devicePixelRatio||1,state='menu',chosen=0,last=0,score=0,time=60,collected=0;
let keys={},targets=[],obstacles=[],player={x:0,z:8,y:0,power:0};
const fa=n=>String(Math.floor(n)).replace(/\d/g,d=>'۰۱۲۳۴۵۶۷۸۹'[d]);
const HEROES=[
 {id:'hopper',icon:'🦗',name:'ملخ جهنده',color:'#5bea63',power:'پرش روی سکوها',mission:'با زدن «توانایی» بپر و ۶ کریستال سبز را از روی سکوها بردار.',target:'کریستال',emoji:'💎',needPower:true},
 {id:'ant',icon:'🐜',name:'مورچه مسیر‌یاب',color:'#ff735e',power:'دیدن رد بوی غذا',mission:'رد زردرنگ را دنبال کن و ۶ دانه غذا را به ترتیب جمع کن.',target:'دانه غذا',emoji:'🌰',needPower:false},
 {id:'pigeon',icon:'🕊️',name:'کبوتر نامه‌رسان',color:'#75c9ff',power:'پرواز تا بالای برج',mission:'جلوی هر برج «توانایی» را بزن و ۶ نامه را تحویل بده.',target:'نامه',emoji:'✉️',needPower:true},
 {id:'bee',icon:'🐝',name:'زنبور گرده‌افشان',color:'#ffd83d',power:'اسکن گل آماده',mission:'گل درخشان را پیدا کن؛ کنار آن «توانایی» را بزن تا گرده‌افشانی شود.',target:'گل',emoji:'🌼',needPower:true},
 {id:'beetle',icon:'🪲',name:'سوسک سپردار',color:'#9a83ff',power:'ضربه با سپر',mission:'به سنگ‌های ترک‌خورده نزدیک شو و با «توانایی» ۶ سنگ را خرد کن.',target:'سنگ',emoji:'🪨',needPower:true}
];
const $=s=>document.querySelector(s);
function resize(){W=innerWidth;H=innerHeight;canvas.width=W*D;canvas.height=H*D;ctx.setTransform(D,0,0,D,0,0)} addEventListener('resize',resize);resize();
const heroes=$('#heroes');
HEROES.forEach((h,i)=>{const b=document.createElement('button');b.className='hero'+(i===0?' on':'');b.innerHTML=`<span>${h.icon}</span><b>${h.name}</b>`;b.onclick=()=>select(i);heroes.append(b)});
function select(i){chosen=i;[...heroes.children].forEach((b,j)=>b.classList.toggle('on',i===j));const h=HEROES[i];$('#heroTip').innerHTML=`<b>قدرت: ${h.power}</b><br>${h.mission}`}
select(0);
$('#how').onclick=()=>{$('#start').classList.remove('show');$('#help').classList.add('show')};
$('#closeHelp').onclick=()=>{$('#help').classList.remove('show');$('#start').classList.add('show')};
$('#play').onclick=start;$('#again').onclick=start;
$('#menu').onclick=()=>{state='menu';$('#result').classList.remove('show');$('#start').classList.add('show');hideHud()};
function start(){
 state='play';score=0;time=60;collected=0;player={x:0,z:8,y:0,power:0};targets=[];obstacles=[];
 const lanes=[-6,0,6,-3,5,-5];
 for(let i=0;i<6;i++)targets.push({x:lanes[i],z:-10-i*13,y:HEROES[chosen].id==='pigeon'?2.5:HEROES[chosen].id==='hopper'?1.5:0,got:false,index:i});
 for(let i=0;i<12;i++)obstacles.push({x:(i%3-1)*7,z:-16-i*6,s:1.2});
 document.querySelector('.panel.show')?.classList.remove('show');
 $('#hud').style.display='flex';$('#controls').style.display='flex';$('#progress').style.display='block';
 const h=HEROES[chosen];$('#heroIcon').textContent=h.icon;$('#missionName').textContent=h.name;$('#missionText').textContent=`هدف: ${h.mission}`;
 updateHud();last=performance.now();toast(h.mission,3300);
}
function hideHud(){['#hud','#controls','#progress'].forEach(s=>$(s).style.display='none')}
function updateHud(){$('#score').textContent=fa(score);$('#time').textContent=fa(Math.max(0,time));$('#progress i').style.width=collected/6*100+'%';$('#progress').title=`${collected} از 6`}
function toast(text,delay=1300){const e=$('#toast');e.textContent=text;e.classList.add('on');clearTimeout(e.t);e.t=setTimeout(()=>e.classList.remove('on'),delay)}
function activate(){
 if(state!=='play'||player.power>0)return;player.power=1.25;
 const h=HEROES[chosen];let near=nearest();
 if(h.id==='hopper'||h.id==='pigeon')player.y=h.id==='pigeon'?3:2.2;
 if(near&&Math.hypot(near.x-player.x,near.z-player.z)<3.4&&h.needPower)collect(near);
 else if(h.id==='ant')toast('رد بوی زرد را دنبال کن!');
 else if(h.id==='bee')toast('گل آماده با حلقه زرد مشخص شد!');
 else if(h.needPower)toast(`به ${h.target} نزدیک‌تر شو`);
}
function nearest(){return targets.filter(t=>!t.got).sort((a,b)=>Math.hypot(a.x-player.x,a.z-player.z)-Math.hypot(b.x-player.x,b.z-player.z))[0]}
function collect(t){if(!t||t.got)return;t.got=true;collected++;score+=150+Math.ceil(time);toast(`${HEROES[chosen].target} انجام شد!  ${fa(collected)} از ۶`);updateHud();if(collected===6)finish(true)}
$('#power').onpointerdown=e=>{e.preventDefault();activate()};
document.querySelectorAll('.dpad button').forEach(b=>{const k=b.dataset.k;b.onpointerdown=e=>{e.preventDefault();keys[k]=1;b.setPointerCapture(e.pointerId)};b.onpointerup=b.onpointercancel=()=>keys[k]=0});
addEventListener('keydown',e=>{const m={ArrowUp:'up',w:'up',ArrowDown:'down',s:'down',ArrowLeft:'left',a:'left',ArrowRight:'right',d:'right'};if(m[e.key])keys[m[e.key]]=1;if(e.code==='Space'){e.preventDefault();activate()}});
addEventListener('keyup',e=>{const m={ArrowUp:'up',w:'up',ArrowDown:'down',s:'down',ArrowLeft:'left',a:'left',ArrowRight:'right',d:'right'};if(m[e.key])keys[m[e.key]]=0});
function project(x,y,z){
 const depth=Math.max(2,player.z-z+8),scale=Math.min(1.35,Math.max(.28,12/depth));
 return {x:W/2+(x-player.x)*34*scale,y:H*.72-depth*5.6-y*24*scale,s:scale,depth};
}
function ground(){
 const horizon=H*.25,h=HEROES[chosen];
 const themes={
  hopper:{sky:['#79c9ff','#ddf8ff'],ground:'#258542',path:'#83c857',line:'#d8ff9a',label:'چمنزار جهش',symbols:['🌿','🍃','🌳']},
  ant:{sky:['#f5b25d','#ffe1a3'],ground:'#8b4e2f',path:'#d19a61',line:'#ffe2a5',label:'سرزمین مورچه‌ها',symbols:['🪵','🍂','🕳️']},
  pigeon:{sky:['#65aee9','#d6efff'],ground:'#374c61',path:'#71879a',line:'#e4f6ff',label:'شهر نامه‌رسان‌ها',symbols:['🏢','🏙️','📡']},
  bee:{sky:['#75d9f2','#fff4ac'],ground:'#3b9b48',path:'#73c95c',line:'#fff09a',label:'باغ گرده‌افشانی',symbols:['🌷','🌻','🍯']},
  beetle:{sky:['#251b45','#60447d'],ground:'#251f30',path:'#4c4256',line:'#c9b8ff',label:'غار شهاب‌سنگ',symbols:['🪨','💥','🌑']}
 };
 const t=themes[h.id],g=ctx.createLinearGradient(0,0,0,H);g.addColorStop(0,t.sky[0]);g.addColorStop(.48,t.sky[1]);g.addColorStop(.49,t.ground);g.addColorStop(1,'#10252b');ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
 // عناصر بزرگ محیط، پشت مسیر بازی
 ctx.textAlign='center';ctx.textBaseline='middle';
 for(let i=0;i<12;i++){const side=i%2?-1:1,x=W/2+side*(W*.29+(i%3)*W*.08),y=horizon+55+(i*79)%(H-horizon-80);ctx.globalAlpha=.42;ctx.font=`${34+(i%3)*12}px sans-serif`;ctx.fillText(t.symbols[i%3],x,y)}ctx.globalAlpha=1;
 // خط افق ویژه هر دنیا
 if(h.id==='pigeon'){ctx.fillStyle='#27394b';for(let i=0;i<10;i++){const bw=W/12,bh=35+(i%4)*24;ctx.fillRect(i*bw,horizon-bh,bw-5,bh)}}
 if(h.id==='ant'){ctx.fillStyle='#63351f';ctx.beginPath();ctx.arc(W*.13,horizon+65,75,Math.PI,0);ctx.fill();ctx.fillStyle='#24160e';ctx.beginPath();ctx.arc(W*.13,horizon+65,27,Math.PI,0);ctx.fill()}
 if(h.id==='bee'){ctx.fillStyle='#e6a51a';ctx.beginPath();ctx.ellipse(W*.86,horizon+45,43,58,0,0,Math.PI*2);ctx.fill();ctx.strokeStyle='#8b5813';ctx.lineWidth=5;for(let y=-25;y<35;y+=18){ctx.beginPath();ctx.moveTo(W*.83,horizon+45+y);ctx.lineTo(W*.89,horizon+45+y);ctx.stroke()}}
 if(h.id==='hopper'){ctx.fillStyle='#287b3b';ctx.beginPath();ctx.arc(W*.12,horizon+25,70,Math.PI,0);ctx.arc(W*.88,horizon+35,85,Math.PI,0);ctx.fill()}
 if(h.id==='beetle'){ctx.fillStyle='#17121e';ctx.beginPath();ctx.moveTo(0,0);for(let x=0;x<=W;x+=55)ctx.lineTo(x,horizon-20-(x%110?40:5));ctx.lineTo(W,0);ctx.fill()}
 // مسیر پرسپکتیو واضح
 ctx.fillStyle=t.path;ctx.beginPath();ctx.moveTo(W*.43,horizon);ctx.lineTo(W*.07,H);ctx.lineTo(W*.93,H);ctx.lineTo(W*.57,horizon);ctx.closePath();ctx.fill();
 ctx.strokeStyle=t.line+'55';ctx.lineWidth=1;for(let i=-5;i<=5;i++){ctx.beginPath();ctx.moveTo(W/2+i*16,horizon);ctx.lineTo(W/2+i*W*.13,H);ctx.stroke()}for(let z=-95;z<18;z+=8){const p=project(0,0,z);ctx.beginPath();ctx.moveTo(W*.07,p.y);ctx.lineTo(W*.93,p.y);ctx.stroke()}
 // نام دنیا
 ctx.fillStyle='#071923aa';ctx.fillRect(W/2-82,horizon-38,164,27);ctx.fillStyle='#fff';ctx.font='bold 14px Tahoma';ctx.textAlign='center';ctx.fillText(t.label,W/2,horizon-24);
}
function platform(t){const p=project(t.x,0,t.z),w=42*p.s,h=15*p.s;ctx.fillStyle='#183e51';ctx.beginPath();ctx.ellipse(p.x,p.y+8,w,h,0,0,Math.PI*2);ctx.fill();ctx.strokeStyle='#59f3df';ctx.lineWidth=2;ctx.stroke()}
function drawTarget(t,now){if(t.got)return;const h=HEROES[chosen],p=project(t.x,t.y,t.z);if(p.y<H*.19||p.y>H*.82)return;
 if(h.id==='hopper'||h.id==='pigeon')platform(t);
 const near=nearest()===t,scan=h.id==='bee'&&near;
 if(scan||near&&h.id==='ant'){ctx.strokeStyle='#ffe35e';ctx.lineWidth=3;ctx.beginPath();ctx.arc(p.x,p.y,25*p.s+5*Math.sin(now/180),0,Math.PI*2);ctx.stroke()}
 ctx.save();ctx.font=`${Math.max(20,38*p.s)}px sans-serif`;ctx.textAlign='center';ctx.textBaseline='middle';ctx.shadowColor=h.color;ctx.shadowBlur=18;ctx.fillText(h.emoji,p.x,p.y);ctx.restore();
 ctx.fillStyle='#fff';ctx.font=`bold ${Math.max(11,14*p.s)}px Tahoma`;ctx.textAlign='center';ctx.fillText(`${h.target} ${fa(t.index+1)}`,p.x,p.y+30*p.s);
}
function drawObstacle(o){const p=project(o.x,0,o.z);if(p.y<H*.2||p.y>H*.83)return;ctx.fillStyle='#153d4c';ctx.strokeStyle='#41899a';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(p.x-15*p.s,p.y);ctx.lineTo(p.x-9*p.s,p.y-22*p.s);ctx.lineTo(p.x+10*p.s,p.y-25*p.s);ctx.lineTo(p.x+17*p.s,p.y);ctx.closePath();ctx.fill();ctx.stroke()}
function drawRobot(now){
 const h=HEROES[chosen],x=W/2,y=H*.72-player.y*22,bob=Math.sin(now/110)*2;
 ctx.save();ctx.translate(x,y+bob);ctx.shadowColor=h.color;ctx.shadowBlur=18;
 // بدن کوچک و قابل تشخیص
 ctx.fillStyle=h.color;ctx.beginPath();ctx.ellipse(0,-18,25,20,0,0,Math.PI*2);ctx.fill();ctx.shadowBlur=0;
 ctx.fillStyle='#0b2330';ctx.fillRect(-18,-26,36,15);ctx.fillStyle='#bffff8';ctx.fillRect(-11,-22,7,6);ctx.fillRect(5,-22,7,6);
 ctx.strokeStyle=h.color;ctx.lineWidth=7;ctx.lineCap='round';ctx.beginPath();
 if(h.id==='hopper'){ctx.moveTo(-15,-5);ctx.lineTo(-30,12);ctx.lineTo(-38,32);ctx.moveTo(15,-5);ctx.lineTo(30,12);ctx.lineTo(38,32)}
 else if(h.id==='pigeon'){ctx.moveTo(-20,-15);ctx.lineTo(-43,-32);ctx.lineTo(-32,0);ctx.moveTo(20,-15);ctx.lineTo(43,-32);ctx.lineTo(32,0)}
 else{ctx.moveTo(-14,-3);ctx.lineTo(-23,18);ctx.moveTo(14,-3);ctx.lineTo(23,18)}ctx.stroke();
 if(h.id==='ant'){ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(-8,-36);ctx.lineTo(-15,-49);ctx.moveTo(8,-36);ctx.lineTo(15,-49);ctx.stroke()}
 if(h.id==='bee'){ctx.fillStyle='#112b35';ctx.fillRect(-22,-15,44,7)}
 if(h.id==='beetle'){ctx.strokeStyle='#d8cfff';ctx.lineWidth=4;ctx.beginPath();ctx.arc(0,-18,30,Math.PI,Math.PI*2);ctx.stroke()}
 if(player.power>0){ctx.strokeStyle='#fff';ctx.lineWidth=3;ctx.beginPath();ctx.arc(0,-18,38+Math.sin(now/60)*3,0,Math.PI*2);ctx.stroke()}
 ctx.restore();
 // نام شخصیت زیر ربات
 ctx.fillStyle='#fff';ctx.font='bold 14px Tahoma';ctx.textAlign='center';ctx.fillText(h.name,x,y+44);
}
function update(dt){
 const speed=9*dt;player.x+=((keys.right?1:0)-(keys.left?1:0))*speed;player.z+=((keys.down?1:0)-(keys.up?1:0))*speed;player.x=Math.max(-9,Math.min(9,player.x));player.z=Math.max(-80,Math.min(12,player.z));
 player.power=Math.max(0,player.power-dt);if(player.power===0)player.y=Math.max(0,player.y-dt*6);
 const near=nearest(),h=HEROES[chosen];if(near&&Math.hypot(near.x-player.x,near.z-player.z)<2.2&&!h.needPower)collect(near);
 time-=dt;if(time<=0)finish(false);updateHud();
}
function finish(win){state='result';hideHud();$('#result').classList.add('show');$('#resultIcon').textContent=win?'🏆':'🔬';$('#resultTitle').textContent=win?'مأموریت کامل شد!':'زمان تمام شد';$('#resultText').textContent=win?`کیان، هر ۶ ${HEROES[chosen].target} را پیدا کردی و توانایی ${HEROES[chosen].name} را درست به کار بردی.`:`${fa(collected)} هدف از ۶ هدف انجام شد. حالا مسیر را بهتر می‌شناسی؛ دوباره امتحان کن!`;$('#finalScore').textContent=fa(score)}
function draw(now){ground();obstacles.forEach(drawObstacle);targets.slice().sort((a,b)=>a.z-b.z).forEach(t=>drawTarget(t,now));if(state==='play')drawRobot(now)}
function loop(now){const dt=Math.min(.04,(now-last)/1000||0);last=now;if(state==='play')update(dt);draw(now);requestAnimationFrame(loop)}requestAnimationFrame(loop);
