
'use strict';
/* ---------- helpers ---------- */
const $=s=>document.querySelector(s),TAU=Math.PI*2;
const rnd=(a=1,b=0)=>b+Math.random()*(a-b),pick=a=>a[Math.random()*a.length|0];
const clamp=(v,a,b)=>v<a?a:v>b?b:v;
const mmss=t=>(t/60|0)+':'+String(t%60|0).padStart(2,'0');
const still=matchMedia('(prefers-reduced-motion:reduce)').matches;let calm=still; // less movement: from the device, or from the settings. It stops shaking, sliding pictures, sparks and slow motion, never the steps and breaths of the characters
const hash=(x,y)=>{let h=(x*374761393+y*668265263)|0;h=Math.imul(h^h>>>13,1274126177);return((h^h>>>16)>>>0)/4294967296};
// Menus can be shown in Filipino. The page is written in English, and swapped as it goes on screen.
const say2=s=>save.set.language==='tl'?toFilipino(s):s;
const WAS=new WeakMap();let swapped=false;
// Every text that was swapped remembers its English, so the language can be changed back. Names people chose are left alone.
function translate(root){const tl=save.set.language==='tl';if(!root||!tl&&!swapped)return;const w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);let n;while(n=w.nextNode()){const o=WAS.get(n),same=o&&o[1]===n.data;if(!tl){if(same)n.data=o[0];continue}if(same||n.parentElement?.closest('[data-raw]'))continue;const t=toFilipino(n.data);if(t!==n.data){WAS.set(n,[n.data,t]);n.data=t;swapped=true}}}

