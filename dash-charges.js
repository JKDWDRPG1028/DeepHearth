"use strict";
const DASH_MAX=3;
function normDash(p){if(!Array.isArray(p.dashQueue)){let old=p.cooldownUntil?.[2]||0;p.dashQueue=old>Date.now()?[Math.ceil(old)]:[]}p.dashQueue=p.dashQueue.filter(t=>t>Date.now()).sort((a,b)=>a-b).slice(0,DASH_MAX);return p}
function dashCharges(now=Date.now()){if(!player)return DASH_MAX;player.dashQueue=player.dashQueue.filter(t=>t>now);return DASH_MAX-player.dashQueue.length}
function dashNext(now=Date.now()){dashCharges(now);return Math.max(0,((player.dashQueue[0]||now)-now)/1000)}
function spendDashCharge(recovery,now=Date.now()){if(!dashCharges(now))return false;let after=Math.max(now,player.dashQueue.at(-1)||now);player.dashQueue.push(Math.ceil(after+recovery*1000));return true}
function validDash(s){return Object.values(s.chars).every(p=>p.dashQueue==null||Array.isArray(p.dashQueue)&&p.dashQueue.length<=DASH_MAX&&p.dashQueue.every((t,i,a)=>Number.isSafeInteger(t)&&t>=0&&(!i||a[i-1]<=t)))}
function updateDashUI(){let b=$('dodge'),n=dashCharges();let left=dashNext();b.querySelector('small').textContent='Dash '+n+'/3';b.querySelector('b').style.display=n?'none':'grid';b.querySelector('b').textContent=left.toFixed(1);b.classList.toggle('reaction-ready',reactionIntent()?.intent.reaction==='DODGE');b.title=n+' of 3 dash charges · '+(n<3?left.toFixed(1)+'s until next':'fully charged')+' · Knife poison: 6% maximum enemy HP per second for 4s (does not stack)';}
