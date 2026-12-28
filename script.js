const $=id=>document.getElementById(id),cv=$('c'),ctx=cv.getContext('2d');
let coins=+localStorage.shayaAviator||1000,state='wait',mult=1,crash=1,t0=0,nextAt=Date.now()+5000,hist=JSON.parse(localStorage.shayaAviatorHist||'[]');
let panels=[0,1].map(i=>({bet:50,auto:2,autoOn:false,placed:false,cashed:false,win:0}));
let names=['Sipho','Thandi','Lerato','Bongani','Aisha','Kabelo','Nomsa','Pieter','Zanele','Musa'];
let bots=[];

panels.forEach((p,i)=>{
 $('p'+i).innerHTML=`
 <div class="row"><button class="small" onclick="chg(${i},-10)">−</button>
 <input id="bet${i}" type="number" value="50"><button class="small" onclick="chg(${i},10)">+</button></div>
 <div class="row">${[10,50,100,500].map(v=>`<button class="small" onclick="setBet(${i},${v})">${v}</button>`).join('')}</div>
 <div class="row"><label><input style="width:auto" type="checkbox" id="autoOn${i}"> Auto cash out</label>
 <input id="auto${i}" type="number" step="0.1" value="2.00"></div>
 <button class="bet" id="btn${i}" onclick="press(${i})">BET<br><small id="btnSub${i}">50 coins</small></button>`;
});
window.chg=(i,d)=>setBet(i,Math.max(10,(+$('bet'+i).value||10)+d));
window.setBet=(i,v)=>{$('bet'+i).value=v;$('btnSub'+i).textContent=v+' coins'};
window.press=i=>{
 let p=panels[i];
 if(state=='fly'&&p.placed&&!p.cashed)return cash(i);
 if(p.placed){coins+=p.bet;p.placed=false;save();render();return}
 p.bet=Math.max(10,+$('bet'+i).value||10);
 p.auto=Math.max(1.01,+$('auto'+i).value||2);p.autoOn=$('autoOn'+i).checked;
 if(coins<p.bet)return alert('Not enough coins');
 coins-=p.bet;p.placed=true;p.cashed=false;p.win=0;save();render();
};
function cash(i){
 let p=panels[i];p.cashed=true;p.win=Math.floor(p.bet*mult);coins+=p.win;
 beep(880);save();render();
}
function save(){localStorage.shayaAviator=coins;$('bal').textContent='🪙 '+coins}
function beep(f){try{let a=new AudioContext(),o=a.createOscillator();o.frequency.value=f;o.connect(a.destination);o.start();o.stop(a.currentTime+.15)}catch(e){}}
function makeBots(){
 bots=names.map(n=>({n,bet:[10,20,50,100,200][Math.random()*5|0],out:+(1.1+Math.random()*4).toFixed(2),done:false}));
 $('players').innerHTML=bots.map(b=>`<div class="player"><span>👤 ${b.n}</span><span>${b.bet} 🪙</span><span id="bot-${b.n}">waiting</span></div>`).join('');
}
function render(){
 save();
 $('history').innerHTML=hist.slice(-15).reverse().map(v=>`<i class="${v>=10?'hi':v>=2?'mid':'lo'}">${v.toFixed(2)}x</i>`).join('');
 panels.forEach((p,i)=>{
  let b=$('btn'+i);
  if(state=='fly'&&p.placed&&!p.cashed){b.className='bet cash';b.innerHTML='CASH OUT<br><small>'+Math.floor(p.bet*mult)+' coins</small>'}
  else if(p.cashed){b.className='bet';b.innerHTML='✅ +'+p.win+'<br><small>cashed '+mult.toFixed(2)+'x</small>'}
  else if(p.placed){b.className='bet wait';b.innerHTML='CANCEL<br><small>waiting flight</small>'}
  else{b.className='bet';b.innerHTML='BET<br><small>'+$('bet'+i).value+' coins</small>'}
 });
}
function resize(){cv.width=cv.clientWidth*devicePixelRatio;cv.height=cv.clientHeight*devicePixelRatio}
addEventListener('resize',resize);resize();
function draw(progress=0){
 let w=cv.width,h=cv.height;ctx.clearRect(0,0,w,h);
 ctx.strokeStyle='rgba(255,255,255,.07)';
 for(let x=0;x<w;x+=60){ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(x,h);ctx.stroke()}
 for(let y=0;y<h;y+=60){ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(w,y);ctx.stroke()}
 let x=40+progress*(w-140),y=h-50-Math.pow(progress,1.6)*(h-130);
 ctx.beginPath();ctx.moveTo(30,h-40);ctx.quadraticCurveTo(x*.55,h-40,x,y);
 ctx.lineTo(x,h-40);ctx.closePath();ctx.fillStyle='rgba(239,68,68,.28)';ctx.fill();
 ctx.beginPath();ctx.moveTo(30,h-40);ctx.quadraticCurveTo(x*.55,h-40,x,y);
 ctx.strokeStyle='#ef4444';ctx.lineWidth=5;ctx.stroke();
 ctx.font=(54*devicePixelRatio)+'px Arial';ctx.fillText('✈️',x-20,y+10);
}
function start(){
 state='fly';mult=1;t0=performance.now();
 crash=Math.random()<.03?1:Math.max(1.01,Math.min(100,.97/(1-Math.random())));
 bots.forEach(b=>b.done=false);
 $('msg').textContent='';$('count').textContent='';
}
function finish(){
 state='wait';hist.push(crash);localStorage.shayaAviatorHist=JSON.stringify(hist.slice(-30));
 $('mult').textContent=crash.toFixed(2)+'x';$('mult').style.color='#ef4444';
 $('msg').textContent='✈️ FLEW AWAY!';
 bots.forEach(b=>{let e=$('bot-'+b.n);if(e&&!b.done){e.textContent='lost';e.className='lose'}});
 panels.forEach(p=>{p.placed=false;p.cashed=false});
 if(coins<10){coins=1000;$('msg').textContent+=' +1000 free coins'}
 nextAt=Date.now()+6000;makeBots();render();beep(180);
}
function loop(now){
 if(state=='wait'){
  let left=Math.max(0,nextAt-Date.now());
  $('count').textContent=(left/1000).toFixed(1);
  $('msg').textContent='Next flight in';draw(0);
  if(left<=0){$('mult').style.color='#fff';start()}
 }else{
  let s=(now-t0)/1000;mult=Math.exp(s*.22);
  if(mult>=crash){mult=crash;draw(1);finish()}
  else{
   $('mult').textContent=mult.toFixed(2)+'x';
   draw(Math.min(1,Math.log(mult)/Math.log(10)+s*.03));
   panels.forEach((p,i)=>{if(p.placed&&!p.cashed&&p.autoOn&&mult>=p.auto)cash(i)});
   bots.forEach(b=>{if(!b.done&&mult>=b.out){b.done=true;let e=$('bot-'+b.n);e.textContent=b.out+'x +'+Math.floor(b.bet*b.out);e.className='win'}});
   render();
  }
 }
 requestAnimationFrame(loop);
}
makeBots();render();requestAnimationFrame(loop);

// PWA
if('serviceWorker' in navigator)navigator.serviceWorker.register('sw.js');
let dp;
addEventListener('beforeinstallprompt',e=>{e.preventDefault();dp=e;$('install').style.display='block'});
$('install').onclick=async()=>{if(dp){dp.prompt();await dp.userChoice;$('install').style.display='none'}};
