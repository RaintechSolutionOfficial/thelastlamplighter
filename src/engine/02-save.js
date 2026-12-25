/* ---------- save data (this browser only) ---------- */
// At its own web address the game can also be opened with everything unlocked (?demo) or left to play by itself (?watch). Neither one touches the real save.
const ASKED=new URLSearchParams(WEB?location.search:''),WATCH=ASKED.has('watch'),DEMO=!WATCH&&ASKED.has('demo'),SLOT=WATCH?'-watch':DEMO?'-demo':'';
let save;{let raw=null;try{raw=WATCH?null:localStorage.getItem(SAVE_KEY+SLOT)}catch{}save=readSave(raw)}
const storeHere=()=>{try{localStorage.setItem(SAVE_KEY+SLOT,JSON.stringify(save))}catch{}};
const store=()=>{if(WATCH)return;save.at=Date.now();storeHere();try{if(!DEMO)cloudPush(save)}catch{}};
const tell=e=>{record(save.n,e);if(G)noteDown(e)}; // counts something the player did, for everything that can be earned

