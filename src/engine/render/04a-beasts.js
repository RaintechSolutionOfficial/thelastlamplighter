/* ---------- the newer creatures ---------- */
Object.assign(ART,{
  mirefrog(c,f){ART.toad(c,f,'#7fb8a4','#4a7a68')},
  rimebat(c,f){dyed({'#a86fc4':'#a8d8f0','#7f4b9e':'#5f8fb8','#ffdf94':'#dff4ff'},()=>ART.bat(c,f))},
  duskbat(c,f){dyed({'#a86fc4':'#7a5cb8','#7f4b9e':'#4a3470','#ffdf94':'#c9b8ff'},()=>ART.bat(c,f))},
  starspitter(c,f){dyed({'#c9922e':'#a888c8','#ffdf94':'#e6d8ff','#0d2a30':'#2c1c4a','#7df0de':'#b8e0ff','#e0a63c':'#8f7ad0','#a87848':'#6a5aa8','#ff8f6a':'#ff9ad8','#6fc8f0':'#8ff0ff','#d9c4f2':'#ffffff'},()=>ART.orrery(c,f))},
  ashspitter(c,f){dyed({'#efe3c8':'#e8d4c8','#fffaf0':'#ffe8d8','#c9b795':'#a86a4a','#4f8cff':'#ff7a4d','#e0f4ff':'#ffd8a8'},()=>ART.candle(c,f))},
  gloomspitter(c,f){dyed({'#1a1026':'#12323a','#7a5cb8':'#4fa8a0','#b48cf0':'#8ff0e0'},()=>ART.shade(c,f))},
});
const BIG={queen:2.7,king:2.9,snuffer:3,warden:3.1,astrarch:3,chorister:2.7,cinder:2.9,drowned:3,harrower:2.7,gloam:2.8,unlit:2,widow:2.1,crier:2,stag:2.1,digger:2,bear:2.2,abbot:2.05,sentry:2.1};

