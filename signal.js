(() => {
  'use strict';
  const page = document.getElementById('hs-signal');
  const art = page.querySelector('.key-art'), image = art.querySelector('.agents');
  const other = page.querySelector('.underneath'), surface = page.querySelector('.signal-noise');
  const ctx = surface.getContext('2d');
  if (!ctx) return;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const alternates = page.querySelectorAll('.board-link, .novel-link');
  const faces = [
    {name: 'Vesper', left: 716, top: 134, cx: 1004, cy: 407, rx: 219, ry: 246, eye: [972,355], accent: '#78ffca', delay: 0},
    {name: 'Kiln', left: 1102, top: 57, cx: 1382, cy: 329, rx: 248, ry: 211, eye: [1465,298], accent: '#ffa342', delay: 65}
  ];
  const W = 1672, H = 941, pw = 570, ph = 548;
  const sheet = document.createElement('canvas');
  sheet.width=pw; sheet.height=ph;
  const p=sheet.getContext('2d');
  const unit = x=>Math.max(0,Math.min(1,x));
  function makePlate(f) {
    const bp = document.createElement('canvas');
    bp.width=pw; bp.height=ph;
    const c=bp.getContext('2d');
    c.save();
    c.translate(f.cx-f.left, f.cy-f.top);
    c.scale(f.rx,f.ry);
    const matte=c.createRadialGradient(0,0,.68,0,0,1.04);
    matte.addColorStop(0,'#000'); matte.addColorStop(.42,'rgba(0,0,0,.97)');
    matte.addColorStop(1,'rgba(0,0,0,0)');
    c.fillStyle=matte; c.fillRect(-1.05,-1.05,2.1,2.1);
    c.restore();
    // The two portraits share a collar. Taper the mask where they meet.
    c.globalCompositeOperation='destination-in';
    const edge=c.createLinearGradient(1155-f.left,0,1198-f.left,0);
    edge.addColorStop(0,f===faces[0]?'#000':'transparent');
    edge.addColorStop(1,f===faces[0]?'transparent':'#000');
    c.fillStyle=edge; c.fillRect(0,0,pw,ph);
    f.mask=bp;
    f.channels=['#f00','#0ff'].map(channel=>{
      const plate=document.createElement('canvas');
      plate.width=pw; plate.height=ph;
      const g=plate.getContext('2d');
      g.drawImage(other,-f.left,-f.top,W,H);
      g.globalCompositeOperation='multiply'; g.fillStyle=channel; g.fillRect(0,0,pw,ph);
      return plate;
    });
  }
  function interference(f, t, still) {
    if (t<0 || t>=1) return;
    const left=f.left, top=f.top;
    const ex=f.eye[0]-left, ey=f.eye[1]-top;
    const tick=Math.floor(t*24);
    let seed=72+tick*3571+top;
    const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
    const lock=t>=.335 && t<=.625;
    const tear=still ? 0 : (lock ? .12 : 1);
    const span=t<.16?6+23*t/.16:t<.34?32+298*((t-.16)/.18):t<.63?360:355*unit((.925-t)/.295)**1.42;
    const intensity=t<.125 ? .44+t*3 : t>.815 ? unit((1-t)/.185) : 1;
    p.globalCompositeOperation='source-over'; p.globalAlpha=1;
    p.clearRect(0,0,pw,ph);
    let y=0;
    while(y<ph) {
      const h=Math.min(ph-y,Math.floor(3+rand()*(lock?46:23)));
      const middle=y+h*.5;
      const reach=Math.abs(middle-ey);
      const found=reach<span*(.8+.45*rand()) || (reach<150 && rand()<.072*tear);
      const slip=rand()<.42 ? 0 : Math.round((rand()-.5)*(14+rand()*63)*tear);
      if (found) {
        p.globalAlpha=1;
        if (slip && rand()<.8) {
          // Independent red and cyan offsets, confined to the interrupted lines.
          const gap=Math.max(1,Math.round(tear*(1+7*rand())));
          p.drawImage(f.channels[0],0,y,pw,h,slip-gap,y,pw,h);
          p.globalCompositeOperation='lighter';
          p.drawImage(f.channels[1],0,y,pw,h,slip+gap,y,pw,h);
          p.globalCompositeOperation='source-over';
        } else {
          p.drawImage(other,left*other.naturalWidth/W,(top+y)*other.naturalHeight/H,pw*other.naturalWidth/W,h*other.naturalHeight/H,slip,y,pw,h);
        }
      } else if (slip && rand()<.28) {
        p.globalAlpha=.78;
        p.drawImage(image,(left-slip)*image.naturalWidth/W,(top+y)*image.naturalHeight/H,pw*image.naturalWidth/W,h*image.naturalHeight/H,0,y,pw,h);
      }
      y+=h;
    }
    // A last single line remembers the eye after the jaw has gone.
    if (!still && t>.9) {
      p.globalAlpha=1;
      p.drawImage(other,(left+ex-42)*other.naturalWidth/W,(f.eye[1]-7)*other.naturalHeight/H,
        84*other.naturalWidth/W,14*other.naturalHeight/H,ex-42,ey-7,84,14);
    }
    if (!still) {
      p.globalCompositeOperation='source-atop';
      p.fillStyle='#060d19'; p.globalAlpha=.11;
      for(let i=tick%4;i<ph;i+=4) p.fillRect(0,i,pw,1);
      p.globalCompositeOperation='source-over';
      // Occasional fragments of the clean transmission cut back into the reveal.
      for(let j=0;j<Math.ceil(tear*8);j++) {
        const yy=Math.floor(ey-120+rand()*292), hh=Math.ceil(rand()*9);
        const x=Math.floor(rand()*pw*.6), len=Math.floor(34+rand()*192);
        p.globalAlpha=.68*tear;
        p.drawImage(image,(left+x)*image.naturalWidth/W,(top+yy)*image.naturalHeight/H,len*image.naturalWidth/W,hh*image.naturalHeight/H,x+Math.round((rand()-.5)*18),yy,len,hh);
      }
      for(let i=0;i<Math.ceil(10*tear);i++) {
        const sy=Math.round(ey+(rand()-.46)*317), start=rand()*pw*.7;
        p.fillStyle=rand()<.23?'#f8666e':f.accent; p.globalAlpha=(.2+rand()*.6)*Math.min(tear,1);
        p.fillRect(start,sy,rand()*222,1);
        for (let j=0;j<6;j++) p.fillRect(start+Math.floor(rand()*21)*7,sy-3,Math.ceil(rand()*10),1+Math.floor(rand()*4));
      }
      p.globalCompositeOperation='screen';
      const glow=p.createRadialGradient(ex,ey,1,ex,ey,38);
      glow.addColorStop(0,f.accent); glow.addColorStop(1,'transparent');
      p.globalAlpha=lock ? .24 : .49; p.fillStyle=glow; p.fillRect(ex-38,ey-38,76,76);
    }
    p.globalAlpha=1; p.globalCompositeOperation='destination-in';
    p.drawImage(f.mask,0,0);
    ctx.globalAlpha=still?1:intensity;
    ctx.drawImage(sheet,left,top);
    ctx.globalAlpha=1;
    if (tear>.5 && tick%4===1) {
      const yy=f.eye[1]+Math.round((rand()-.45)*215);
      ctx.globalAlpha=.22*intensity; ctx.fillStyle=f.accent;
      ctx.fillRect(f.cx-385,yy,665,1); ctx.fillRect(f.cx-302,yy+2,86,2);
      ctx.globalAlpha=1;
    }
  }
  // The canvas and the portrait targets follow the exact crop used by the hero.
  function fit(){
    const style=getComputedStyle(image);
    const [xp,yp]=style.objectPosition.split(' ').map(x=>parseFloat(x)/100);
    const iw=image.offsetWidth, ih=image.offsetHeight;
    const w=iw/W,h=ih/H;
    const s=style.objectFit==='contain'?Math.min(w,h):Math.max(w,h);
    const left=image.offsetLeft+(iw-W*s)*xp,top=image.offsetTop+(ih-H*s)*yp;
    Object.assign(surface.style,{width:W*s+'px',height:H*s+'px',left:left+'px',top:top+'px'});
    for(const f of faces) {
      const b=f.hit;
      b.style.width=(f.rx*1.52*s)+'px'; b.style.height=(f.ry*1.55*s)+'px';
      b.style.left=left+f.cx*s+'px'; b.style.top=top+(f.cy-16)*s+'px';
    }
  }
  const hover=matchMedia('(hover:hover)');
  let raf=0,timeout=0,visible=true,step=0,stamp=-Infinity;
  const blocked=()=>document.hidden || !visible || !!document.querySelector('dialog[open]') ||
    [...alternates].some(link => link.matches(':focus-visible') || (hover.matches && link.matches(':hover')));
  function clear() {
    cancelAnimationFrame(raf); clearTimeout(timeout);
    ctx.clearRect(0,0,W,H); surface.hidden=true;
  }
  // Vesper, Kiln, both. Leave longer gaps after the first three interruptions.
  const sequence=[[0,1420],[1,2350],[2,4100],[1,10400],[0,6300],[2,9800]];
  function queue() {
    if (!surface.hidden) return;
    clearTimeout(timeout);
    if (reduced.matches || blocked()) return;
    const [choice,delay]=sequence[step];
    timeout=setTimeout(()=>{
      if(blocked()) return;
      step=step===sequence.length-1?3:step+1;
      play(choice);
    },delay);
  }
  function play(choice,manual=false) {
    if (blocked()) return;
    const begin=performance.now();
    if (manual && begin-stamp<560) return;
    stamp=begin;
    clear(); surface.hidden=false;
    if(manual) step=choice===0?3:4;
    const still=reduced.matches, both=choice===2;
    const duration=still ? 1050 : 780*(both ? .76 : 1);
    let last=-1;
    function frame(now) {
      if(blocked()){clear();return;}
      const elapsed=now-begin;
      if(elapsed>duration+(both?65:0)){clear();queue();return;}
      const beat=Math.floor(elapsed/30);
      if(beat!==last) {
        last=beat;ctx.clearRect(0,0,W,H);
        faces.forEach((f,i)=>{
          if(i===choice||both)interference(f,(elapsed-(both?f.delay:0))/duration,false);
        });
      }
      raf=requestAnimationFrame(frame);
    }
    if(still) {
      interference(faces[choice],.5,true);
      timeout=setTimeout(clear,duration);
    } else raf=requestAnimationFrame(frame);
  }
  function resync() { clear(); queue(); }
  function init() {
    for (const f of faces) {
      makePlate(f);
      f.hit=page.querySelector('[data-face="'+f.name+'"]');
      f.hit.disabled=false;
      f.hit.addEventListener('click',()=>play(f===faces[0]?0:1,true));
    }
    fit();
    new ResizeObserver(fit).observe(art);
    window.addEventListener('resize',fit);
    new IntersectionObserver(([entry])=>{
      if(visible!==entry.isIntersecting){visible=entry.isIntersecting;resync();}
    }).observe(art);
    const observer=new MutationObserver(resync);
    document.querySelectorAll('dialog').forEach(d=>observer.observe(d,{attributes:true,attributeFilter:['open']}));
    document.addEventListener('visibilitychange',resync);
    reduced.addEventListener('change',resync);
    for (const link of alternates) {
      link.addEventListener('pointerenter',()=>{ if(hover.matches)clear(); });
      link.addEventListener('pointerleave',()=>setTimeout(queue,40));
      link.addEventListener('focus',resync);
      link.addEventListener('blur',()=>setTimeout(queue,40));
    }
    queue();
  }
  Promise.all([image.decode(),other.decode()]).then(init).catch(()=>{surface.hidden=true;});
})();
