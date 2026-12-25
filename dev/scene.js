// A staged moment for screenshots: tools and charms given as {id:lv}, optional evolved list.
window.staged=(hero,weps,pas,evo=[])=>{begin();newRun(hero);G.t=200;G.weps=Object.entries(weps).map(([id,lv])=>({id,lv,cd:1,evo:evo.includes(id)||undefined}));G.pas=pas;stats();retrick(true);G.lv=14;hudSlots();for(let i=0;i<26;i++)foe(pick(['hollow','moth','beetle','mud']),G.x+rnd(380,-380),G.y+rnd(260,-260));mode='play';hud()};
window.wait=ms=>new Promise(r=>setTimeout(r,ms));
