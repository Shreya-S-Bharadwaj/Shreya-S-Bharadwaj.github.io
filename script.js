const html=document.documentElement;
const morning=document.getElementById('morning'),night=document.getElementById('night');
function setTheme(mode){
 html.dataset.theme=mode;
 morning.setAttribute('aria-pressed',String(mode==='morning'));night.setAttribute('aria-pressed',String(mode==='night'));
 document.getElementById('room-status').textContent=mode==='night'?'☾ Moonlight':'☀ Morning light';
 document.getElementById('room-mode').textContent=mode==='night'?'NIGHT MODE':'DAY MODE';
 document.querySelector('meta[name="theme-color"]').content=mode==='night'?'#1e1b2d':'#fbf5ed';
 try{localStorage.setItem('shreya-theme',mode)}catch(e){}
}
morning.onclick=()=>setTheme('morning');night.onclick=()=>setTheme('night');setTheme(html.dataset.theme);
const links=[...document.querySelectorAll('.nav a')];
const observer=new IntersectionObserver(entries=>{
 entries.forEach(entry=>{if(entry.isIntersecting){links.forEach(link=>link.classList.toggle('active',link.hash==='#'+entry.target.id))}})
},{rootMargin:'-25% 0px -55% 0px'});
document.querySelectorAll('main section[id]').forEach(section=>observer.observe(section));
const filterButtons=[...document.querySelectorAll('.filter')];filterButtons.forEach(button=>button.addEventListener('click',()=>{
 const filter=button.dataset.filter;
 filterButtons.forEach(b=>{const active=b===button;b.classList.toggle('active',active);b.setAttribute('aria-pressed',active)});
 document.querySelectorAll('.project').forEach(project=>project.hidden=filter!=='all'&&!project.dataset.tags.split(' ').includes(filter));
}));
let catTimer;document.getElementById('cat-button').onclick=()=>{const note=document.getElementById('cat-message');note.textContent='purr… ♡';clearTimeout(catTimer);catTimer=setTimeout(()=>note.textContent='',2500)};
const words=[{answer:'GARDEN',letters:'DNERAG',clue:'A place to grow flowers.'},{answer:'VERSE',letters:'SEEVR',clue:'A line of poetry.'},{answer:'PIXEL',letters:'LXP EI'.replace(/ /g,''),clue:'A tiny unit of a digital image.'},{answer:'SYNTAX',letters:'AXYSTN',clue:'Rules for the structure of code.'}];
let wordIndex=0,selected=[];
const answerTiles=document.getElementById('answer-tiles'),letters=document.getElementById('letter-tiles'),feedback=document.getElementById('word-feedback');
function renderWord(){
 const word=words[wordIndex];document.getElementById('clue').textContent='Clue: '+word.clue;
 answerTiles.replaceChildren();letters.replaceChildren();
 for(let i=0;i<word.answer.length;i++){const box=document.createElement('span');box.textContent=i<selected.length?word.letters[selected[i]]:'·';answerTiles.append(box)}
 for(let i=0;i<word.letters.length;i++){const button=document.createElement('button');button.type='button';button.textContent=word.letters[i];button.disabled=selected.includes(i);button.setAttribute('aria-label','Select '+word.letters[i]);button.onclick=()=>{selected.push(i);feedback.textContent='';renderWord();const next=letters.querySelector('button:not(:disabled)');if(next)next.focus();else document.getElementById('check-word').focus()};letters.append(button)}
}
document.getElementById('clear-word').onclick=()=>{selected=[];feedback.textContent='';renderWord()};
document.getElementById('next-word').onclick=()=>{wordIndex=(wordIndex+1)%words.length;selected=[];feedback.textContent='';renderWord()};
document.getElementById('check-word').onclick=()=>{const word=words[wordIndex],guess=selected.map(i=>word.letters[i]).join('');feedback.textContent=guess===word.answer?'Lovely! You found the word. ✦':guess.length<word.answer.length?'Choose a letter for each space.':'Not quite. Clear the tiles and try again!'};
renderWord();
