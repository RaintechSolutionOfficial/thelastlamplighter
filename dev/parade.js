// The creatures side by side, for the pictures of the devlogs. Each is caught in a pose of its own: walking, drawing back or striking.
window.parade=async(map,hero,rows)=>{await document.fonts.load('20px "Jersey 15"');save.set.mute=true;save.mott='';save.map=map;closePanel();$('#title').hidden=true;newRun(hero);mode='play';
  G.weps=[];G.said=G.bossN=99;readMove=()=>[0,0];const large=!!FOES[rows[0][0]].boss,wide=large?215:122,high=large?255:160;
  rows.forEach((row,r)=>row.forEach((k,c)=>{if(!k)return;const e=foe(k,G.x+(c-(row.length-1)/2)*wide,G.y+(r-(rows.length-1)/2)*high+(large?20:0),large?{hp:9e5}:{}),n=G.foes.length;e.rise=e.guard=0;e.cd=9;e.hx=e.x>G.x?-1:1;e.bite=1;e.wk=n*.37%1;e.moving=true;
    if(n%3===1){if(e.shoot)e.aimT=.2;else e.atk=.12,e.atkM=.3}if(GAIT[k].hop&&n%3!==1){e.up=GAIT[k].up*.7;e.wk=.5}if(GAIT[k].alt)e.up=GAIT[k].alt}));
  // brighter than a real night, and nothing standing in front of anybody
  P.dark=P.dark.slice(0,7)+'78';render();for(const c of LAND.values())c.solid.length=0;
  for(const s of['#hud','#badge','#toast','#say','#shout','#intro'])if($(s))$(s).style.display='none';mode='frozen';render();return G.foes.length};
