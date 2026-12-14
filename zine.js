const clips = {
  '1159': ['First show, clip one', 'Raised phone screens in front of the stage.'],
  '1203': ['First show, clip two', 'More phones recording from the crowd.'],
  '9426': ['The entrance', 'I started recording when they came out.'],
  '9559': ['Lights and streamers', 'Concert lights and ribbons moving over the crowd.'],
  '9564': ['The beat drop', 'The group waits, calls out the song title, and starts singing over the beat.']
};
function placeClip(target,id) {
  const [title, description] = clips[id];
  const figure = document.createElement('figure');
  figure.className='clip';
  figure.innerHTML=`<video playsinline muted loop preload="none" poster="assets/${id}-poster.jpg" data-src="assets/${id}.mp4" aria-label="${description}"></video><div class="controls"><button data-motion aria-label="Pause ${title}">Pause</button><button data-sound aria-label="Sound for ${title}" aria-pressed="false">Sound off</button></div>`;
  figure.querySelector('video').dataset.title=title;
  document.querySelector(target).append(figure);
}
placeClip('#first-clips','1159');placeClip('#first-clips','1203');
placeClip('#entrance','9426');placeClip('#ribbons','9559');placeClip('#drop','9564');
const book=document.querySelector('#book');
const reduced=matchMedia('(prefers-reduced-motion:reduce)');
const media=[...document.querySelectorAll('.clip video')];
const visibleVideos=new Set();
const userPaused=new WeakSet();
function quiet(video) {
  video.muted=true;
  const button=video.parentElement.querySelector('[data-sound]');
  button.textContent='Sound off';button.setAttribute('aria-pressed','false');
}
function playback(video, play){
  const button=video.parentElement.querySelector('[data-motion]');
  const update=(active)=>{
    button.textContent=active?'Pause':'Play';
    button.setAttribute('aria-label',`${button.textContent} ${video.dataset.title}`);
  };
  if(!play){video.pause();update(false);return;}
  if(!video.getAttribute('src'))video.src=video.dataset.src;
  update(true);
  video.play().then(()=>{
    if(document.hidden||!visibleVideos.has(video)||userPaused.has(video)){
      video.pause();update(false);
    }
  }).catch(()=>update(false));
}
const watcher=new IntersectionObserver(entries=>{
  for(const {target,isIntersecting} of entries){
    if(isIntersecting){
      visibleVideos.add(target);
      if(!reduced.matches&&!userPaused.has(target))playback(target,true);
    }else{
      visibleVideos.delete(target);
      quiet(target);playback(target,false);
    }
  }
},{threshold:.35});
media.forEach(video=>{playback(video,false);watcher.observe(video);});
document.addEventListener('visibilitychange',()=>{
  if(document.hidden)media.forEach(video=>{quiet(video);playback(video,false);});
  else if(!reduced.matches)visibleVideos.forEach(video=>{if(!userPaused.has(video))playback(video,true);});
});
book.addEventListener('click',e=>{
  if(!e.target.matches('[data-sound],[data-motion]'))return;
  const video=e.target.closest('figure').querySelector('video');
  if(e.target.matches('[data-motion]')){if(video.paused)userPaused.delete(video);else userPaused.add(video);playback(video,video.paused);return;}
  const sound=video.muted;
  media.forEach(quiet);
  if(sound){video.muted=false;e.target.textContent='Sound on';e.target.setAttribute('aria-pressed','true');if(video.paused)playback(video,true);}
});
const rules=[
  ['NBA event in L.A.','I could film freely. The photos show other people’s screens becoming part of my view of the stage.'],
  ['Put Your Phone Down in L.A.','The group set the expectation. I saw a lot of people put their phones down, and I could still choose when to take mine out.'],
  ['Imagine a stricter venue','If staff asked everyone to switch off their phones or hand them in, the room might have fewer screens in the way. The venue would also decide when fans could make a record of their own.']
];
const ruleButtons=[...document.querySelectorAll('[data-rule]')];
function rule(i){
  ruleButtons.forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)));
  document.querySelector('#rule-title').textContent=rules[i][0];
  document.querySelector('#rule-copy').textContent=rules[i][1];
}
ruleButtons.forEach((b,i)=>b.onclick=()=>rule(i));rule(0);
const lightbox=document.querySelector('#lightbox');
const enlarged=lightbox.querySelector('img');
document.querySelector('#close-photo').onclick=()=>lightbox.close();
lightbox.addEventListener('click',e=>{if(e.target===lightbox)lightbox.close();});
document.querySelectorAll('.contact img,.still img,.drop-pair figure img,.reflection-photo img').forEach(img=>{
  const trigger=document.createElement('button');
  trigger.type='button';trigger.className='photo-expand';
  trigger.setAttribute('aria-label','Enlarge photograph: '+img.alt);
  img.before(trigger);trigger.append(img);
  trigger.onclick=()=>{
    enlarged.src=img.src;enlarged.alt=img.alt;
    lightbox.showModal();
  };
});

// Original stage illustrations use the same scene, viewed in two different ways.
document.querySelectorAll('.concert-memory').forEach(canvas=>{
  const ctx=canvas.getContext('2d');
  const replay=canvas.dataset.scene==='replay';
  canvas.width=1000;canvas.height=660;
  let active=false;
  let scheduled=false;
  function silhouette(x,y,size,phone=false){
    ctx.fillStyle='#11121c';
    ctx.beginPath();ctx.arc(x,y,size*.24,0,Math.PI*2);ctx.fill();
    ctx.beginPath();ctx.ellipse(x,y+size*.53,size*.45,size*.58,0,0,Math.PI*2);ctx.fill();
    if(phone){
      ctx.save();ctx.translate(x+size*.28,y-size*.2);ctx.rotate(-.08);
      ctx.fillRect(-7,-35,24,43);ctx.fillStyle='#ae9cc5';ctx.fillRect(-3,-31,16,30);ctx.restore();
    }
  }
  function stage(t){
    ctx.fillStyle='#171a29';ctx.fillRect(0,0,1000,660);
    ctx.strokeStyle='#6e6074';ctx.lineWidth=2;
    ctx.beginPath();ctx.moveTo(65,85);ctx.lineTo(935,85);ctx.stroke();
    for(let i=0;i<5;i++){
      const x=175+i*164;
      const reach=x+Math.sin(t*.38+i*.8)*100;
      ctx.save();ctx.globalCompositeOperation='screen';
      const glow=ctx.createLinearGradient(x,100,reach,480);
      glow.addColorStop(0,replay?'#a298ca85':'#e9ac8585');
      glow.addColorStop(1,'#ae849408');
      ctx.fillStyle=glow;ctx.filter='blur(13px)';
      ctx.beginPath();ctx.moveTo(x-8,97);ctx.lineTo(x+8,97);
      ctx.lineTo(reach+112,490);ctx.lineTo(reach-112,490);ctx.closePath();ctx.fill();
      ctx.restore();
      ctx.fillStyle='#eee0d1';ctx.fillRect(x-10,89,20,9);
    }
    ctx.fillStyle='#35283b';ctx.fillRect(65,290,870,147);
    ctx.strokeStyle='#ac8590';ctx.lineWidth=2;
    ctx.beginPath();ctx.moveTo(65,437);ctx.lineTo(935,437);ctx.stroke();
    // Performers remain small and indistinct, as in a distant remembered stage.
    for(let i=0;i<5;i++){
      const x=260+i*120, y=350+Math.sin(t*.65+i)*3;
      silhouette(x,y,33);
      ctx.strokeStyle='#b98d9d';ctx.lineWidth=2;
      ctx.beginPath();ctx.moveTo(x-6,y+15);ctx.lineTo(x-9,y+33);ctx.stroke();
    }
    for(let row=0;row<3;row++){
      for(let i=0;i<14;i++){
        const x=i*79+(row%2)*30-30,y=518+row*65+Math.sin(i*2.2)*16;
        silhouette(x,y+Math.sin(t*.6+i)*2,55+row*8,replay&&row===1&&i%3===0);
      }
    }
  }
  function draw(ms){
    scheduled=false;
    if(!active)return;
    const t=reduced.matches?0:ms/1000;
    ctx.clearRect(0,0,1000,660);
    stage(t);
    if(replay){
      // A single phone view holds a sharper fragment of the larger scene.
      ctx.fillStyle='#11121c70';ctx.fillRect(0,0,1000,660);
      ctx.save();
      ctx.beginPath();ctx.roundRect(365,115,270,460,20);ctx.clip();
      ctx.translate(500,345);ctx.scale(.64,.64);ctx.translate(-500,-345);
      stage(t-1.2);
      ctx.restore();
      ctx.strokeStyle='#d7cfdd';ctx.lineWidth=4;
      ctx.beginPath();ctx.roundRect(365,115,270,460,20);ctx.stroke();
      ctx.fillStyle='#16131e';ctx.beginPath();ctx.roundRect(452,115,96,17,7);ctx.fill();
      ctx.strokeStyle='#e6dde9';ctx.lineWidth=2;
      ctx.beginPath();ctx.arc(500,548,12,0,Math.PI*2);ctx.stroke();
    }
    if(!reduced.matches&&!document.hidden){scheduled=true;requestAnimationFrame(draw);}
  }
  new IntersectionObserver(([entry])=>{
    active=entry.isIntersecting;
    if(active&&!scheduled){scheduled=true;requestAnimationFrame(draw);}
  }).observe(canvas);
  document.addEventListener('visibilitychange',()=>{
    if(!document.hidden&&active&&!scheduled){
      scheduled=true;requestAnimationFrame(draw);
    }
  });
  reduced.addEventListener('change',()=>{
    if(active&&!scheduled){scheduled=true;requestAnimationFrame(draw);}
  });
});

// Drawn from the same concert vocabulary as the surrounding illustrations.
const choiceCanvas=document.querySelector('.phone-choices');
const choiceContext=choiceCanvas.getContext('2d');
choiceCanvas.width=750;choiceCanvas.height=450;
choiceContext.fillStyle='#24202d';choiceContext.fillRect(0,0,750,450);
function pencilLine(points){
  for(let pass=0;pass<3;pass++){
    choiceContext.strokeStyle=pass===0?'#e8cad9a8':'#e8cad94d';
    choiceContext.lineWidth=pass===0?2:1;
    choiceContext.beginPath();
    points.forEach(([x,y],i)=>{
      const dx=Math.sin(i*4.7+pass*3)*1.4;
      const dy=Math.cos(i*2.8+pass*2)*1.4;
      if(i===0)choiceContext.moveTo(x+dx,y+dy);
      else choiceContext.lineTo(x+dx,y+dy);
    });
    choiceContext.stroke();
  }
}
pencilLine([[70,100],[680,100],[680,310],[70,310]]);
pencilLine([[80,295],[670,295]]);
for(let x=160;x<650;x+=120){
  pencilLine([[x,107],[x-46,270],[x+46,270],[x,107]]);
}
pencilLine([[270,65],[454,65],[468,80],[468,383],[454,397],[270,397],[256,383],[256,80],[270,65]]);
pencilLine([[313,80],[411,80]]);
pencilLine([[278,115],[446,115],[446,350],[278,350],[278,115]]);
for(let x=100;x<680;x+=65){
  pencilLine([[x-18,361],[x-16,343],[x-7,333],[x+7,333],[x+16,343],[x+18,361]]);
}
