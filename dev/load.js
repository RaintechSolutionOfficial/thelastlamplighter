// Loads test helpers by name: await load('checks','bot')
window.load=async(...n)=>{for(const f of n)await new Promise((r,x)=>{const s=document.createElement('script');s.src='dev/'+f+'.js?'+Date.now();s.onload=r;s.onerror=x;document.head.append(s)})};
