/* ---------- creature grid ---------- */
const CELL=80,grid=new Map(),gk=(x,y)=>x*73856+y;
function regrid(){grid.clear();for(const e of G.foes){if(e.ward>0||e.fly)continue; // whom nothing can hurt, shots pass by
  const k=gk(Math.floor(e.x/CELL),Math.floor(e.y/CELL));let a=grid.get(k);a?a.push(e):grid.set(k,[e])}}
function near(x,y,r,fn){const q=r+60,x1=Math.floor((x+q)/CELL),y1=Math.floor((y+q)/CELL);
  for(let i=Math.floor((x-q)/CELL);i<=x1;i++)for(let j=Math.floor((y-q)/CELL);j<=y1;j++){const a=grid.get(gk(i,j));if(a)for(const e of a){if(e.dead)continue;const dx=e.x-x,dy=e.y-y,R=r+e.r;if(dx*dx+dy*dy<R*R&&fn(e,dx,dy)===false)return}}}
// Near enough to aim at, both ways. And anywhere in the picture: outside it creatures hurry, so a wide view does not mean a long wait.
// What a tool may aim at. Not the last boss while nothing can hurt him or while he is up in the air.
const seen=e=>!(e.ward>0||e.fly)&&Math.abs(e.x-G.x)<AW&&Math.abs(e.y-G.y)<AH,inView=e=>Math.abs(e.x-G.x)<VW/2+30&&Math.abs(e.y-G.y)<VH/2+30,HASTE=2.2;

