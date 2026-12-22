(() => {
  'use strict';
  const traveler = document.getElementById('pixel-traveler');
  const canvas = document.getElementById('traveler-sprite');
  const sections = [...document.querySelectorAll('main .section')];
  if (!traveler || !canvas || !sections.length) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const compact = window.matchMedia('(max-width: 900px)');
  const clamp = (n, min, max) => Math.min(Math.max(n, min), Math.max(min, max));
  const root = document.documentElement;
  const header = document.querySelector('.header');
  let enabled = false, active = null, frame = 0, observed = new Set(), lastArt = '';
  let resizePending = false;

  // An original, hand-drawn 24 x 32 pixel character: chocolate-brown hair,
  // a rose clip, lavender sweater, little satchel and warm-colored shoes.
  // Alternating feet, arm swing and a one-pixel rise make a four-frame gait.
  const c = {
    outline:'#48323e', hair:'#5a3b3c', darkHair:'#442c35', hairLight:'#88564b',
    skin:'#d9a17f', lightSkin:'#efbc98', skinShadow:'#b97869', blush:'#dc8d85',
    sweater:'#a78ac5', sweaterLight:'#cfb5e4', sweaterShade:'#7f679f',
    skirt:'#9e6678', skirtLight:'#c4889a', skirtDark:'#704c66',
    cream:'#f5e6ce', shoe:'#5a4653', bag:'#aa785e', bagLight:'#d0a081', pin:'#e5a3b7'
  };
  function rect(color,x,y,w,h){ctx.fillStyle=color;ctx.fillRect(x,y,w,h);}
  function sprite(facing, gait, moving) {
    const signature = facing + ':' + gait + ':' + moving;
    if (signature === lastArt) return;
    lastArt=signature;
    ctx.clearRect(0,0,24,32);
    ctx.save();
    if (facing === 'left') {ctx.translate(24,0);ctx.scale(-1,1);}
    // Shadow has a small gap beneath the feet, so the step feels grounded.
    rect('rgba(62,42,52,.16)',5,30,14,1);
    rect('rgba(62,42,52,.11)',3,29,18,1);
    const bob = moving && gait%2===1 ? -1 : 0;
    ctx.save();ctx.translate(0,bob);

    // Long hair silhouette behind the shoulders.
    rect(c.outline,8,1,8,1);rect(c.outline,6,2,12,2);
    rect(c.outline,5,4,14,10);rect(c.outline,4,10,7,9);
    rect(c.outline,5,18,6,2);rect(c.darkHair,6,4,11,11);
    rect(c.hair,6,3,11,2);rect(c.hair,5,7,6,11);rect(c.hair,6,16,3,3);
    rect(c.hairLight,7,4,2,9);rect(c.hairLight,6,7,1,8);
    rect(c.hairLight,6,16,1,2);

    // Profile face, nose, neck and tiny expression.
    rect(c.outline,11,5,8,9);rect(c.outline,18,8,2,4);
    rect(c.outline,12,14,5,2);rect(c.skin,11,6,7,8);
    rect(c.lightSkin,13,6,5,6);rect(c.lightSkin,18,9,1,2);
    rect(c.skinShadow,12,12,5,2);rect(c.skin,13,14,3,2);
    rect(c.darkHair,10,5,4,3);rect(c.hair,10,4,6,3);
    rect(c.hairLight,11,4,4,1);
    rect(c.outline,16,8,1,2);rect(c.cream,15,8,1,1);
    rect(c.blush,16,11,2,1);rect(c.outline,17,12,1,1);
    rect(c.pin,9,5,2,2);rect(c.cream,9,5,1,1);

    // Far arm moves opposite the leading foot.
    const reach = moving ? [1,0,-2,0][gait] : 0;
    rect(c.outline,16,15,3,5);
    rect(c.outline,17+reach,18,3,4);
    rect(c.sweaterShade,17,16,1,3);
    rect(c.sweaterShade,18+reach,18,1,2);
    rect(c.skin,18+reach,20,1,1);

    // Sweater, collar, cuffs, satchel strap, and skirt.
    rect(c.outline,10,15,7,1);rect(c.outline,9,16,9,7);
    rect(c.sweater,10,16,7,6);rect(c.sweaterLight,11,16,5,4);
    rect(c.cream,13,15,3,1);rect(c.sweaterShade,10,21,7,1);
    rect(c.bag,15,16,1,2);rect(c.bag,14,18,1,2);rect(c.bag,13,20,1,2);
    rect(c.outline,9,22,9,1);rect(c.outline,8,23,11,3);
    rect(c.skirt,9,23,9,2);rect(c.skirtLight,11,23,2,2);
    rect(c.skirtDark,15,23,1,2);
    rect(c.outline,7,19,5,5);rect(c.bag,8,20,3,3);
    rect(c.bagLight,8,20,3,1);rect(c.cream,9,21,1,1);

    // Near arm and sleeve with alternating hand location.
    const swing = moving ? [-2,0,2,0][gait] : 0;
    rect(c.outline,9,16,4,5);rect(c.outline,9+swing,19,3,3);
    rect(c.sweaterLight,10,16,2,4);
    rect(c.sweater,10+swing,19,1,2);
    rect(c.skin,10+swing,21,1,1);

    // Feet alternate fore and aft. The center line shifts on passing frames.
    const stride = moving ? [3,1,-3,-1][gait] : 0;
    const farX=15-stride, nearX=11+stride;
    rect(c.outline,15,25,3,2);rect(c.outline,farX,26,3,3);
    rect(c.skinShadow,16,25,1,2);rect(c.skinShadow,farX+1,26,1,2);
    rect(c.cream,farX+1,28,1,1);rect(c.outline,farX,29,4,1);rect(c.shoe,farX+1,29,2,1);
    rect(c.outline,10,25,3,2);rect(c.outline,nearX,26,3,3);
    rect(c.skin,11,25,1,2);rect(c.lightSkin,nearX+1,26,1,2);
    rect(c.cream,nearX+1,28,1,1);rect(c.outline,nearX,29,4,1);rect(c.shoe,nearX+1,29,2,1);
    ctx.restore();
    ctx.restore();
  }
  function place(x,y){
    traveler.style.transform = 'translate3d('+Math.round(x)+'px,'+Math.round(y)+'px,0)';
  }
  function dimensions(){return {w:compact.matches?48:60,h:compact.matches?64:80};}
  function headerBottom(){return header ? header.getBoundingClientRect().bottom : 0;}
  function position(section,index,step) {
    const box=section.getBoundingClientRect(), {w,h}=dimensions();
    const side=index%2===0?'left':'right'; // About slides from right; visitor enters from left.
    if(compact.matches){
      // On small screens the original section spacing provides a clear path above
      // the heading; the sprite is never placed over project cards or links.
      const inset=10+step*5;
      return {x:side==='left'?box.left+inset:box.right-w-inset,y:box.top+5+step*4,side};
    }
    const low=3, high=innerWidth-w-3;
    const start=side==='left'?Math.max(low,box.left-w-21):Math.min(high,box.right+21);
    const x=side==='left'?clamp(start+step*3.7,low,box.left-w-3):clamp(start-step*3.7,box.right+3,high);
    const baseY=active&&active.section===section?active.baseY:clamp(box.top+8,headerBottom()+14,innerHeight*.62);
    const y=clamp(baseY+step*16,headerBottom()+8,innerHeight-h-14);
    return {x,y,side};
  }
  function reveal(section){
    if(observed.has(section)) return;
    observed.add(section);
    section.classList.remove('story-pending');
    section.classList.add('story-revealed');
  }
  function chooseSection(){
    // Prefer the last section whose leading edge has entered the lower viewport;
    // direct navigation and fast scrolling also work without queuing animations.
    const lower=innerHeight*.82, upper=headerBottom()+12;
    let chosen=null;
    sections.forEach((section,index)=>{
      const rect=section.getBoundingClientRect();
      if(rect.top<lower&&rect.bottom>upper){
        reveal(section);
        chosen={section,index};
      }
    });
    return chosen;
  }
  function begin(chosen, now){
    traveler.hidden=true;
    if(!chosen){active=null;return;}
    const {section,index}=chosen, box=section.getBoundingClientRect();
    const target=position(section,index,0), {w}=dimensions();
    const startX=target.side==='left'?-w-12:innerWidth+12;
    active={
      section,index,side:target.side,facing:target.side==='left'?'right':'left',
      baseY:clamp(box.top+8,headerBottom()+14,innerHeight*.62),
      delay:now+520,entryStart:null,entryDuration:clamp(670+Math.abs(target.x-startX)*1.0,730,1050),
      startX,scrollStart:scrollY,step:0,x:startX,y:target.y,fromX:startX,fromY:target.y,
      stepStart:0,stepEnd:0
    };
  }
  function requestUpdate(){if(enabled&&!frame)frame=requestAnimationFrame(update);}
  function update(now){
    frame=0;if(!enabled)return;
    const next=chooseSection();
    if(!next||!active||next.section!==active.section||resizePending){
      resizePending=false;
      if(!next&&!active){traveler.hidden=true;return;}
      begin(next,now);
    }
    if(!active)return;
    const a=active;
    if(now<a.delay){requestUpdate();return;}
    const {h}=dimensions();
    // Keep the mobile figure within the section's dedicated header runway.
    if(compact.matches){
      const top=a.section.getBoundingClientRect().top, bottom=top+88;
      if(top<headerBottom()+1 || bottom>innerHeight+10){
        traveler.hidden=true;
        return;
      }
    }
    if(a.entryStart===null){
      a.entryStart=now;
      a.scrollStart=scrollY;
      a.y=position(a.section,a.index,0).y;
      a.fromY=a.y;
    }
    const progress=clamp((now-a.entryStart)/a.entryDuration,0,1);
    const gait=Math.floor(now/118)%4;
    traveler.hidden=false;
    if(progress<1){
      const target=position(a.section,a.index,0);
      // A steady, short walk rather than a jump across the viewport.
      const eased=progress<.85?progress/.96:1-Math.pow(1-progress,2)*5;
      a.x=a.startX+(target.x-a.startX)*clamp(eased,0,1);
      a.y=target.y;
      place(a.x,a.y);sprite(a.facing,gait,true);requestUpdate();return;
    }
    if(!a.entered){
      const t=position(a.section,a.index,0);
      a.x=t.x;a.y=t.y;a.entered=true;a.scrollStart=scrollY;
    }
    // Advance a few tiny diagonal steps tied to the scroll distance.
    const step=clamp(Math.round((scrollY-a.scrollStart)/52),0,5);
    if(step!==a.step){
      a.fromX=a.x;a.fromY=a.y;a.step=step;a.stepStart=now;a.stepEnd=now+250;
    }
    const target=position(a.section,a.index,a.step);
    const walking=now<a.stepEnd;
    if(walking){
      const ratio=clamp((now-a.stepStart)/250,0,1);
      a.x=a.fromX+(target.x-a.fromX)*ratio;
      a.y=a.fromY+(target.y-a.fromY)*ratio;
    }else{a.x=target.x;a.y=target.y;}
    place(a.x,a.y);sprite(a.facing,gait,walking);
    if(walking)requestUpdate();
  }
  function onResize(){resizePending=true;requestUpdate();}
  function setMotion(){
    enabled=!motion.matches;
    root.classList.toggle('motion-story',enabled);
    if(!enabled){
      cancelAnimationFrame(frame);frame=0;active=null;traveler.hidden=true;
      sections.forEach(section=>section.classList.remove('story-pending','story-revealed'));
      return;
    }
    sections.forEach((section,index)=>{
      section.style.setProperty('--reveal-offset',index%2===0?'38px':'-38px');
      if(!observed.has(section))section.classList.add('story-pending');
    });
    requestUpdate();
  }
  addEventListener('scroll',requestUpdate,{passive:true});
  addEventListener('resize',onResize,{passive:true});
  motion.addEventListener('change',setMotion);
  compact.addEventListener('change',onResize);
  setMotion();
})();
