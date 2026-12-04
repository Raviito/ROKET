const $ = id => document.getElementById(id);
let balance = 1000, running = false, cashed = false, current = 1, crashAt = 0, timer = null, roundNo = 1, betValue = 50, startTime = 0;
const bet = $('bet'), play = $('play');
function coins(n){return Math.floor(n).toLocaleString('en-IN')}
function setMessage(t){$('message').textContent=t}
function setBalance(){ $('balance').textContent=coins(balance); }
function setBet(v){bet.value=Math.max(10,Math.min(1000,Math.round(v/10)*10));}
$('minus').onclick=()=>setBet(Number(bet.value)-10);
$('plus').onclick=()=>setBet(Number(bet.value)+10);
document.querySelectorAll('[data-bet]').forEach(b=>b.onclick=()=>setBet(Number(b.dataset.bet)));
bet.addEventListener('change',()=>setBet(Number(bet.value)||10));
function makeCrash(){ // Weighted demo outcome, capped for a short practice round.
  const r=Math.random();
  if(r<.12) return 1.05+Math.random()*.35;
  if(r<.68) return 1.4+Math.random()*2.1;
  if(r<.93) return 3.5+Math.random()*5;
  return 8+Math.random()*12;
}
function start(){
  const amount=Number(bet.value);
  if(!Number.isFinite(amount)||amount<10||amount>1000){setMessage('Choose a demo bet from 10 to 1,000 coins.');return;}
  if(amount>balance){setMessage('Not enough demo coins. Reset the page to restart the demo balance.');return;}
  balance-=amount;setBalance();betValue=amount;running=true;cashed=false;current=1;crashAt=makeCrash();startTime=performance.now();
  $('round').textContent='#'+String(roundNo).padStart(3,'0');$('pathLine').setAttribute('d','M12 195');$('plane').style.left='12px';$('plane').style.bottom='84px';
  $('status').textContent='ENGINE STARTED';$('multiplier').textContent='1.00×';play.textContent='CASH OUT';play.disabled=false;setMessage('Flight is live — cash out before the plane disappears.');
  timer=requestAnimationFrame(tick);
}
function tick(now){
  if(!running)return;
  const elapsed=(now-startTime)/1000;
  current=Math.exp(elapsed*.42);
  if(current>=crashAt){current=crashAt;finishCrash();return;}
  $('multiplier').textContent=current.toFixed(2)+'×';
  const x=Math.min(310,12+elapsed*34), y=Math.max(25,195-elapsed*24-elapsed*elapsed*2.5);
  $('plane').style.left=x+'px';$('plane').style.bottom=(300-y-24)+'px';
  $('pathLine').setAttribute('d',`M12 195 Q ${Math.max(40,x*.55)} ${Math.min(190,195-(195-y)*.25)} ${x} ${y}`);
  timer=requestAnimationFrame(tick);
}
function addHistory(text){const h=$('history');const el=document.createElement('i');el.textContent=text;h.prepend(el);while(h.children.length>4)h.lastChild.remove();}
function finishCrash(){
  running=false;cancelAnimationFrame(timer);$('multiplier').textContent=crashAt.toFixed(2)+'×';$('status').textContent='FLIGHT ENDED';$('plane').style.opacity='.35';play.textContent='NEXT FLIGHT';play.disabled=false;addHistory(crashAt.toFixed(2)+'×');setMessage(cashed?'You already cashed out. Start another demo flight.':'The plane flew away. Your demo bet was used.');roundNo++;
}
function cashout(){
  if(!running||cashed)return;
  cashed=true;const payout=Math.floor(betValue*current);balance+=payout;setBalance();play.textContent='WAIT FOR RESULT';play.disabled=true;setMessage(`Cashed out at ${current.toFixed(2)}× — ${coins(payout)} demo coins returned (includes stake).`);
}
play.onclick=()=>{if(running){cashout();}else{ $('plane').style.opacity='1';start();}};
setBalance();
