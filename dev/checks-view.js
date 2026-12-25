// Checks for the size of the view and of the hero, run inside the page after checks-new: checkView()
window.checkView=()=>{const out=[],ok=(n,v,x='')=>out.push([v?'ok':'FAILED',n,x]),old=readMove,was=JSON.stringify(save),px=save.set.pixels;readMove=()=>[0,0];
  try{save.set.pixels='auto';resize();
    ok('pixels are whole',Number.isInteger(PX)&&PX>=2,PX);if(cw>1000)ok('a wide screen shows at least 1,250 steps across',VW>=1250&&VW<=1930&&WIDE<=1.5,VW);
    ok('the view fills the window',cv.width*PX/dpr>=cw&&cv.height*PX/dpr>=ch);ok('nothing aims beyond the picture',AW<=VW/2+21&&AH<=VH/2+21);if(cw>1000)ok('tools aim less far than a wide view shows',AW<VW/2-60,[AW|0,VW/2]);
    // The same sizes as real windows: every one has to show more than before, unless its pixels are already the smallest.
    {const s0=[innerWidth,innerHeight,devicePixelRatio],fake=(w,h,d)=>{for(const[k,v]of[['innerWidth',w],['innerHeight',h],['devicePixelRatio',d]])Object.defineProperty(window,k,{value:v,configurable:true,writable:true});resize()};
      for(const[w,h,d,min]of[[1920,1080,1,1.3],[1920,950,1,1.4],[1920,889,1,1.4],[1366,768,1,1.4],[1536,864,1.25,1.3],[1536,730,1.25,1.4],[2560,1440,1,1.3],[2560,1300,1,1.3],[3840,2050,1,1.3],[390,844,3,1.3],[360,740,3,1.3],[412,915,2.625,1.3],[844,390,3,1.3],[820,1180,2,1.25],[1440,900,2,1.4],[1920,1080,1.5,1.25],[2560,1440,1.5,1.4],[1366,650,1,1],[1280,720,1,1]]){fake(w,h,d);ok(`${w} by ${h} at ${d}: wider`,WIDE>=min&&WIDE<=1.5&&Math.abs(AW-20-VW/2/WIDE)<1,[PX,VW,VH,+WIDE.toFixed(2)])}
      fake(...s0)}
    for(const p of['fine','chunky']){save.set.pixels=p;resize();ok(p+' still works',PX>=2&&(p==='fine'?VW>=1:true)&&cv.width*PX/dpr>=cw,PX)}save.set.pixels='auto';resize();
    quietNight('wren');const s=2*RW;ok('the hero is slightly smaller than in the menus',RW<HERO_W&&RH<HERO_H&&s>HERO_W*2*.75,RW);
    // The feet stay where they were, and every hero is painted in full.
    const box=(im,oy)=>{const d=im.getContext('2d').getImageData(0,0,im.width,im.height).data;let t=99,b=-1,l=99,r=-1;for(let y=0;y<im.height;y++)for(let x=0;x<im.width;x++)if(d[(y*im.width+x)*4+3]){t=Math.min(t,y);b=Math.max(b,y);l=Math.min(l,x);r=Math.max(r,x)}return{h:b-t+1,w:r-l+1,foot:b-oy,edge:l===0||t===0||r===im.width-1||b===im.height-1}};
    for(const id of HERO_IDS){const a=box(figure(id,'s','idle',0),HERO_Y),b=box(walker(id,'s','idle',0),RY);ok(id+' is painted whole at the smaller size',Math.abs(b.h-a.h*HERO_SCALE)<=2&&Math.abs(b.w-a.w*HERO_SCALE)<=2&&Math.abs(b.foot-a.foot)<=1&&(!b.edge||a.edge),[a.h,b.h,a.foot,b.foot])}
    const L=lampPos();ok('the lantern hangs at the hero',Math.hypot(L[0]-G.x,L[1]-G.y)<60,L);
    // Creatures hurry only where nobody sees them.
    const run=(x)=>{G.foes.length=0;const e=foe('hollow',G.x+x,G.y);e.spd=50;const d0=Math.hypot(e.x-G.x,e.y-G.y);for(let i=0;i<30;i++){G.foes=[e];step(1/60)}return d0-Math.hypot(e.x-G.x,e.y-G.y)};
    const near1=run(VW/2-60),far1=run(VW/2+140);ok('creatures hurry out of sight, and walk in sight',far1>near1*1.5&&near1>8,[near1.toFixed(0),far1.toFixed(0)]);
    G.foes.length=0;const e=foe('hollow',G.x+VW/2+200,G.y);ok('nothing is aimed at out of sight',!closest(1).length);e.x=G.x+120;ok('and something near is',closest(1)[0]===e);
    let R=0;for(let i=0;i<40;i++){const[x,y]=edge();if(Math.abs(x-G.x)<VW/2&&Math.abs(y-G.y)<VH/2)R++}ok('creatures arrive from outside the picture',R===0,R);
    // Swarms cross the whole picture: they never go out like a light in front of the hero.
    {quietNight('wren');let gone=0,most=0;for(const v of[175,190])for(let j=0;j<12;j++){G.foes.length=0;const a=j/12*TAU,[x,y]=edge(a),e=foe(v>180?'moth':'bat',x,y,{vx:-Math.cos(a)*v,vy:-Math.sin(a)*v});let i=0;while(!e.dead&&i++<2400){G.foes=[e];e.hp=1e9;G.hp=G.max;step(1/60)}if(inView(e)||!e.dead)gone++;most=Math.max(most,i/60)}ok('a swarm flies on until it is out of the picture',gone===0,[gone,most.toFixed(1)])}
    // The closing ring stands as close together as it always did.
    {quietNight('wren');G.t=200;G.foes.length=0;G.ringAt=1;G.bandAt=1e9;const R=Math.max(VW,VH)*.5/WIDE;director(.001);G.ringAt=1e9;const l=G.foes.filter(e=>e.kind===P.ring),d=l.map(e=>Math.hypot(e.x-G.x,e.y-G.y));ok('the ring closes in from the old distance',l.length>=34&&Math.abs(Math.max(...d.slice(0,34))-R)<=1,[l.length,Math.max(...d).toFixed(0),R|0])}
    // Shots that are spat reach the edge of the picture before they go out.
    {const e=foe('hollow',G.x,G.y);G.bad.length=0;spit(e,0,130);ok('shots last as long as the view is wide',Math.abs(G.bad[0].t-5*WIDE)<.01,G.bad[0].t);G.bad.length=0;G.foes.length=0}
    render();ok('it draws',true)
  }catch(e){ok('ran to the end',false,e.stack.slice(0,300))}finally{readMove=old;Object.assign(save,JSON.parse(was));save.set.pixels=px;resize();home()}return out};
