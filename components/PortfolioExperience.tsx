'use client';
import {useCallback,useEffect,useRef,useState,type MouseEvent} from 'react';
import SceneCanvas from './SceneCanvas';
import MenuText from './MenuText';
import IntroWord from './IntroWord';
import CaseOverlay from './CaseOverlay';
import ProjectTitle from './ProjectTitle';
import useReturnReplay from './useReturnReplay';
import {portfolioCases} from '../lib/cases';
import {sitePath} from '../lib/sitePath';
type Mode='work'|'about';

export default function PortfolioExperience({initialMode='work'}:{initialMode?:Mode}){
  const [mode,setMode]=useState<Mode>(initialMode),[mobile,setMobile]=useState(false),[paused,setPaused]=useState(false);
  const [caseId,setCaseId]=useState<string|null>(null),[transitioning,setTransitioning]=useState(false),[darkMenu,setDarkMenu]=useState(false),[showName,setShowName]=useState(initialMode==='about'),[copied,setCopied]=useState(false);
  const [pendingCase,setPendingCase]=useState<string|null>(null),[dragging,setDragging]=useState(false);
  const track=useRef<HTMLDivElement>(null),viewport=useRef<HTMLDivElement>(null),progress=useRef<SVGCircleElement>(null),position=useRef(0),target=useRef(0),maximum=useRef(0),velocity=useRef(0),projectButtons=useRef<(HTMLButtonElement|null)[]>([]);
  const modeMemory=useRef({work:0,about:0}),lastInput=useRef('pointer'),routeTimers=useRef<ReturnType<typeof setTimeout>[]>([]);
  const sceneFrame=useRef<((now:number)=>void)|null>(null);
  const loopLength=useRef(0);
  const directScroll=useRef(false);
  const drag=useRef({active:false,moved:false,startX:0,startY:0,startTarget:0,lastX:0,lastTime:0,speed:0,ignoreClickUntil:0,pointerId:-1});
  const currentCase=portfolioCases.find(p=>p.id===caseId)||null;
  const replayGeneration=useReturnReplay(paused||!!caseId||!!pendingCase||transitioning);
  const jump=useCallback((x:number)=>{directScroll.current=false;target.current=Math.max(0,Math.min(maximum.current,x));},[]);
  useEffect(()=>{
    const mobileQuery=matchMedia('(max-width:767px)'),motionQuery=matchMedia('(prefers-reduced-motion:reduce)');
    const updateMobile=()=>setMobile(mobileQuery.matches),updateMotion=()=>setPaused(motionQuery.matches);
    updateMobile();updateMotion();mobileQuery.addEventListener('change',updateMobile);motionQuery.addEventListener('change',updateMotion);
    const fromUrl=()=>{const nextMode=location.pathname.startsWith(sitePath('/about'))?'about':'work',nextCase=decodeURIComponent(location.hash.replace('#project/',''));setCaseId(location.hash.startsWith('#project/')&&portfolioCases.some(p=>p.id===nextCase)?nextCase:null);if(nextMode!==mode){position.current=modeMemory.current[nextMode];target.current=position.current;setMode(nextMode);}};
    fromUrl();window.addEventListener('popstate',fromUrl);
    return()=>{mobileQuery.removeEventListener('change',updateMobile);motionQuery.removeEventListener('change',updateMotion);window.removeEventListener('popstate',fromUrl);};
  },[mode]);
  useEffect(()=>()=>routeTimers.current.forEach(clearTimeout),[]);
  useEffect(()=>{document.documentElement.lang=mode==='about'?'en':'ru';},[mode]);
  useEffect(()=>{
    const root=track.current;if(!root||!replayGeneration||paused)return;
    const sections=[...root.querySelectorAll<HTMLElement>('.name-intro,.about-intro,.work-intro,.project-item,.about-bio,.about-column')].filter(section=>{const r=section.getBoundingClientRect();return !section.closest('.loop-copy')&&r.right>0&&r.left<innerWidth&&r.bottom>0&&r.top<innerHeight;});
    const copy=sections.flatMap(section=>[...section.querySelectorAll<HTMLElement>('.intro-letter,.intro-role span,.reveal-copy')]);
    copy.forEach(node=>{node.style.animation='none';});root.dataset.replayGeneration=String(replayGeneration);
    const frame=requestAnimationFrame(()=>{copy.forEach(node=>node.style.removeProperty('animation'));});
    return()=>cancelAnimationFrame(frame);
  },[replayGeneration,paused]);
  useEffect(()=>{
    const node=track.current;if(!node)return;
    const copies=[...node.children].slice(0,2).map(original=>{
      const copy=original.cloneNode(true) as HTMLElement;
      copy.classList.add('loop-copy');copy.dataset.loopCopy='true';copy.setAttribute('aria-hidden','true');copy.inert=true;
      copy.removeAttribute('id');copy.querySelectorAll('[id]').forEach(el=>el.removeAttribute('id'));node.appendChild(copy);return copy;
    });
    const measure=()=>{
      const first=node.getBoundingClientRect(),tail=copies[0].getBoundingClientRect();
      loopLength.current=mobile?tail.top-first.top:tail.left-first.left;
      maximum.current=Math.max(0,loopLength.current-(mobile?innerHeight:innerWidth));
      node.dataset.loopLength=String(loopLength.current);
    };
    const observer=new ResizeObserver(measure);observer.observe(node);copies.forEach(copy=>observer.observe(copy));measure();
    return()=>{observer.disconnect();copies.forEach(copy=>copy.remove());loopLength.current=0;};
  },[mode,mobile]);
  useEffect(()=>{
    const root=track.current;if(!root)return;
    const sections=[...root.querySelectorAll<HTMLElement>('.work-intro,.project-item,.about-bio,.about-column')].filter(section=>!section.closest('.loop-copy'));
    const show=(section:HTMLElement)=>{section.dataset.revealState='shown';};
    const observer=new IntersectionObserver(entries=>{
      for(const entry of entries)if(entry.isIntersecting){show(entry.target as HTMLElement);observer.unobserve(entry.target);}
    },{rootMargin:'0px 0px -5% 0px',threshold:.05});
    for(const section of sections){
      const copy=section.querySelectorAll<HTMLElement>('h2,h3,p,.work-intro>span,.awards-list,.project-title-surface');
      copy.forEach((node,index)=>{node.classList.add('reveal-copy');node.style.setProperty('--copy-delay',`${Math.min(index,4)*55}ms`);});
      if(paused){show(section);continue;}
      if(section.dataset.revealState==='shown')continue;
      section.dataset.revealState='pending';observer.observe(section);
    }
    if(paused)root.querySelectorAll<HTMLElement>('.intro-letter,.intro-role span,.reveal-copy').forEach(node=>{node.style.animation='none';});
    const focus=(event:FocusEvent)=>{const section=(event.target as HTMLElement).closest<HTMLElement>('[data-reveal-state]');if(section)show(section);};
    const finish=(event:AnimationEvent)=>{if(event.animationName==='copy-unmask'||event.animationName==='title-unmask'||event.animationName==='intro-letter-in'){const node=event.target as HTMLElement;if(node.matches('.intro-letter,.intro-role span,.reveal-copy'))node.style.animation='none';}};
    root.addEventListener('focusin',focus);
    root.addEventListener('animationend',finish);
    return()=>{observer.disconnect();root.removeEventListener('focusin',focus);root.removeEventListener('animationend',finish);};
  },[mode,mobile,paused]);
  useEffect(()=>{
    const node=track.current;if(!node)return;
    let frame=0,lastTime=0,lastRendered=NaN,lastProgress=-1,oldTone:boolean|null=null,oldName:boolean|null=null;
    const size=()=>{maximum.current=Math.max(0,(loopLength.current||node.scrollWidth)-innerWidth);};
    const observer=new ResizeObserver(size);observer.observe(node);size();
    const wheel=(event:WheelEvent)=>{if(mobile||caseId||pendingCase||transitioning||event.ctrlKey)return;event.preventDefault();const delta=(Math.abs(event.deltaX)>Math.abs(event.deltaY)?event.deltaX:event.deltaY)*(event.deltaMode===1?16:event.deltaMode===2?innerWidth:1);if(!directScroll.current)target.current=position.current;directScroll.current=true;target.current+=delta;};
    const key=(event:KeyboardEvent)=>{lastInput.current='keyboard';if(caseId||transitioning||mobile)return;const shifts:Record<string,number>={ArrowRight:innerWidth*.75,ArrowDown:innerWidth*.75,PageDown:innerWidth,ArrowLeft:-innerWidth*.75,ArrowUp:-innerWidth*.75,PageUp:-innerWidth};if(event.key in shifts){event.preventDefault();directScroll.current=true;target.current+=shifts[event.key];}else if(event.key==='Home'){event.preventDefault();jump(0);directScroll.current=true;}else if(event.key==='End'){event.preventDefault();jump(maximum.current);directScroll.current=true;}};
    const pointer=()=>{lastInput.current='pointer';};
    const preventHiddenScroll=()=>{if(!mobile&&viewport.current){viewport.current.scrollLeft=0;viewport.current.scrollTop=0;}};
    function loop(now:number){
      const elapsed=Math.min((now-lastTime)/(1000/60)||1,3);lastTime=now;
      if(!mobile){
        const old=position.current;position.current+=paused||directScroll.current?target.current-position.current:(target.current-position.current)*(1-Math.pow(.64,elapsed));
        if(Math.abs(target.current-position.current)<.05)position.current=target.current;velocity.current=position.current-old;
        const length=loopLength.current;if(length&&(position.current>=length||position.current<0)){const shift=Math.floor(position.current/length)*length;position.current-=shift;target.current-=shift;if(drag.current.active)drag.current.startTarget-=shift;}
        if(position.current!==lastRendered){node!.style.transform=`translate3d(${-position.current}px,0,0)`;lastRendered=position.current;}modeMemory.current[mode]=position.current;
      }else{if(node!.style.transform!=='none')node!.style.transform='none';velocity.current=0;if(!caseId&&!pendingCase&&!transitioning&&loopLength.current&&scrollY>=loopLength.current){const shift=Math.floor(scrollY/loopLength.current)*loopLength.current;scrollTo({top:scrollY-shift,behavior:'instant'});if(drag.current.active)drag.current.startTarget-=shift;}}
      const x=mobile?scrollY:position.current,boundary=mobile?(mode==='about'?innerHeight-150:innerHeight-60):(mode==='about'?innerWidth*.9-150:innerWidth-120),tone=x>boundary,name=mode==='about'||x>innerWidth*.35;
      if(tone!==oldTone){setDarkMenu(tone);oldTone=tone;}if(name!==oldName){setShowName(name);oldName=name;}
      const amount=(mobile?scrollY:position.current)/Math.max(1,loopLength.current);if(Math.abs(amount-lastProgress)>.00001){progress.current?.setAttribute('stroke-dashoffset',String(88*(1-amount)));lastProgress=amount;}sceneFrame.current?.(now);frame=requestAnimationFrame(loop);
    }
    frame=requestAnimationFrame(loop);window.addEventListener('wheel',wheel,{passive:false});window.addEventListener('keydown',key);window.addEventListener('pointerdown',pointer,{passive:true});window.addEventListener('resize',size);viewport.current?.addEventListener('scroll',preventHiddenScroll);
    return()=>{cancelAnimationFrame(frame);observer.disconnect();window.removeEventListener('wheel',wheel);window.removeEventListener('keydown',key);window.removeEventListener('pointerdown',pointer);window.removeEventListener('resize',size);viewport.current?.removeEventListener('scroll',preventHiddenScroll);};
  },[mode,mobile,caseId,pendingCase,transitioning,paused,jump]);
  useEffect(()=>{
    const state=drag.current;
    function down(e:PointerEvent){
      // Portrait keeps the browser's vertical scrolling. Wide layouts also accept a finger drag.
      if(e.button!==0||!e.isPrimary||state.active||(e.pointerType==='touch'&&mobile)||caseId||pendingCase||transitioning)return;
      const el=e.target as HTMLElement;if(!el.closest('.scene-viewport')||el.closest('a,input,textarea,[data-no-drag]'))return;
      state.active=true;state.moved=false;state.startX=state.lastX=e.clientX;state.startY=e.clientY;state.startTarget=mobile?scrollY:position.current;state.lastTime=e.timeStamp;state.speed=0;state.pointerId=e.pointerId;
    }
    function move(e:PointerEvent){
      if(!state.active||e.pointerId!==state.pointerId)return;
      const delta=mobile?state.startY-e.clientY:state.startX-e.clientX;
      if(!state.moved&&Math.abs(delta)<6)return;
      if(!state.moved&&e.pointerType==='touch'&&Math.abs(state.startY-e.clientY)>Math.abs(delta)){state.active=false;return;}
      if(!state.moved){state.moved=true;setDragging(true);viewport.current?.setPointerCapture(e.pointerId);}
      e.preventDefault();
      state.speed=(state.lastX-e.clientX)/Math.max(1,e.timeStamp-state.lastTime);state.lastX=e.clientX;state.lastTime=e.timeStamp;
      if(mobile)scrollTo(0,state.startTarget+delta);else{directScroll.current=true;target.current=state.startTarget+delta;}
    }
    function up(e:PointerEvent|FocusEvent){
      if('pointerId' in e&&e.pointerId!==state.pointerId)return;
      if(!state.active)return;
      state.active=false;
      if(state.moved){state.ignoreClickUntil=performance.now()+220;setDragging(false);if(viewport.current?.hasPointerCapture(state.pointerId))viewport.current.releasePointerCapture(state.pointerId);}
      state.moved=false;
    }
    window.addEventListener('pointerdown',down);window.addEventListener('pointermove',move,{passive:false});window.addEventListener('pointerup',up);window.addEventListener('pointercancel',up);window.addEventListener('blur',up);
    return()=>{window.removeEventListener('pointerdown',down);window.removeEventListener('pointermove',move);window.removeEventListener('pointerup',up);window.removeEventListener('pointercancel',up);window.removeEventListener('blur',up);state.active=false;state.moved=false;};
  },[mobile,caseId,pendingCase,transitioning,paused,jump]);
  function navigate(next:Mode,event?:MouseEvent){event?.preventDefault();if(transitioning||caseId)return;if(next===mode){if(mobile)scrollTo({top:0,behavior:paused?'instant':'smooth'});else jump(0);return;}modeMemory.current[mode]=position.current;setTransitioning(true);const switchMode=()=>{position.current=0;target.current=0;setMode(next);history.pushState(null,'',sitePath(next==='work'?'/':'/about/'));window.scrollTo(0,0);};if(paused){switchMode();setTransitioning(false);return;}routeTimers.current.push(setTimeout(switchMode,360),setTimeout(()=>setTransitioning(false),1000));}
  function next(){directScroll.current=false;if(mobile){const panels=[...document.querySelectorAll<HTMLElement>('.work-intro,.project-item,.about-bio,.about-column')].filter(e=>!e.closest('.loop-copy'));const tail=track.current?.querySelector<HTMLElement>('.loop-copy');if(tail)panels.push(tail);const el=panels.find(e=>e.getBoundingClientRect().top>70);if(el)el.scrollIntoView({behavior:paused?'instant':'smooth',block:'start'});return;}if(position.current>=maximum.current-10){target.current=loopLength.current;return;}if(mode==='work'){const start=innerWidth+470;if(position.current<start-20)jump(start);else jump(start+(Math.floor((position.current-start+30)/innerWidth)+1)*innerWidth);}else jump(position.current<innerWidth*.9-20?innerWidth*.9:position.current+600);}
  function openCase(id:string){if(pendingCase||caseId)return;setPendingCase(id);routeTimers.current.push(setTimeout(()=>{setCaseId(id);setPendingCase(null);history.pushState({portfolioCase:true},'',`#project/${id}`);},paused?0:560));}
  function closeCase(){const index=portfolioCases.findIndex(p=>p.id===caseId);setCaseId(null);history.replaceState(null,'',location.pathname);lastInput.current='pointer';requestAnimationFrame(()=>projectButtons.current[index]?.focus({preventScroll:true}));}
  async function copyEmail(){try{await navigator.clipboard.writeText('saltanattlegenn@gmail.com');setCopied(true);setTimeout(()=>setCopied(false),2500);}catch{setCopied(false);}}
  function focusProject(index:number){if(!mobile&&lastInput.current==='keyboard')jump(innerWidth+470+index*innerWidth);}
  return <div className={`reference-experience mode-${mode}${paused?' reduced-motion':''}${caseId?' case-is-open':''}${dragging?' is-dragging':''}`} onClickCapture={e=>{if(performance.now()<drag.current.ignoreClickUntil){e.preventDefault();e.stopPropagation();}}}>
    <a href={mode==='about'?'#about':'#projects'} className="a11y-skip" onClick={e=>{e.preventDefault();if(mode==='about'){if(mobile)document.querySelector('.about-bio')?.scrollIntoView({behavior:paused?'instant':'smooth'});else jump(innerWidth*.9);requestAnimationFrame(()=>document.querySelector<HTMLElement>('.about-bio')?.focus({preventScroll:true}));}else{if(mobile)document.querySelector('.work-intro')?.scrollIntoView({behavior:'smooth'});else jump(innerWidth+470);requestAnimationFrame(()=>projectButtons.current[0]?.focus({preventScroll:true}));}}}>{mode==='about'?'Skip to biography':'К проектам'}</a>
    <SceneCanvas position={position} mode={mode} mobile={mobile} paused={paused||!!caseId} renderFrame={sceneFrame} loopLength={loopLength} replayGeneration={replayGeneration}/>
    <div ref={viewport} className="scene-viewport" inert={!!caseId}><main key={mode} ref={track} className={`scene-track ${mode}-track`} lang={mode==='about'?'en':'ru'}>
      {mode==='work'?<><header className="name-intro"><h1 className="intro-title" aria-label="Saltanat Tlegen"><span className="name-line name-top"><span><IntroWord>Saltanat</IntroWord></span></span><span className="name-line name-bottom"><span><IntroWord>Tlegen</IntroWord></span></span></h1><p className="intro-role"><span>AI developer</span><span>Frontend & AI pipelines</span><span>Based in Astana</span></p></header><div className="work-intro" id="projects"><h2>Selected projects</h2><span>AI & Frontend</span></div>
        {portfolioCases.map((project,index)=><ProjectTitle key={project.id} project={project} index={index} activating={pendingCase===project.id} onActivate={()=>openCase(project.id)} onFocus={()=>focusProject(index)} buttonRef={node=>{projectButtons.current[index]=node;}}/>)}
      </>:<>
        <header className="about-intro"><h1><span><IntroWord>Hello</IntroWord></span><span><IntroWord>there!</IntroWord></span></h1></header>
        <section id="about" className="about-bio" aria-label="О Салтанат" lang="ru" tabIndex={-1}>
          <p>Я Салтанат Тлеген — разработчица сервисов и AI-пайплайнов из Астаны. Учусь на Big Data Analysis в Astana IT University и работаю с AI-агентами в Depa Team.</p>
          <p>Люблю рисовать, исследовать новые инструменты и превращать идеи в работающие продукты. Хочу расти в AI Product Engineer.</p>
        </section>
        <section className="about-column about-contact"><h2>Contact</h2><h3>Mail</h3><button className="contact-link" onClick={copyEmail}>saltanattlegenn@gmail.com</button><span className="copy-hint" role="status">{copied?'Email copied':'Click to copy'}</span><h3>Location</h3><p>Astana, Kazakhstan</p><h3>Languages</h3><p>Kazakh — native<br/>Russian — fluent<br/>English — working proficiency</p></section>
        <section className="about-column about-background"><h2>Experience & education</h2><h3>Depa Team</h3><p>ML Engineer · AI agents<br/><span>September 2024 — present</span></p><h3>Astana IT University</h3><p>Big Data Analysis<br/><span>2025 — 2028</span></p><h3>NIS, Kostanay</h3><p>Physics and Mathematics<br/><span>Class of 2025</span></p></section>
        <section className="about-column about-stack"><h2>Stack</h2><h3>Frontend</h3><p>Next.js · React · TypeScript<br/>JavaScript · HTML / CSS</p><h3>AI & data</h3><p>Python · SQL · FastAPI<br/>Claude / OpenAI API<br/>RAG · LangChain · LangGraph<br/>pandas · scikit-learn</p><h3>Tools</h3><p>Git · Docker · n8n<br/>Codex · Claude Code</p></section>
        <section className="about-column about-awards"><h2>Awards</h2><ul className="awards-list"><li>Meta Llama Ideathon · Top 5</li><li>Meta Llama Accelerator · 2025</li><li>Freedom Broker · 2nd place</li><li>Decentrathon 3.0 · 2nd place</li><li>Regional Hackathon · 1st place</li><li>HackAlem AI · Finalist</li></ul></section>
      </>}

    </main></div>
    <nav className={`reference-menu${showName?' menu-name-visible':''}`} aria-label="Primary navigation" lang="en" inert={!!caseId}><button className="menu-name" onClick={()=>navigate('work')} aria-label="Saltanat Tlegen"><MenuText>Saltanat Tlegen</MenuText></button><div className="menu-links"><a href={sitePath('/')} onClick={e=>navigate('work',e)} aria-current={mode==='work'?'page':undefined} aria-label="Work"><MenuText>Work</MenuText></a><span aria-hidden="true"><MenuText>,</MenuText></span><a href={sitePath('/about/')} onClick={e=>navigate('about',e)} aria-current={mode==='about'?'page':undefined} aria-label="About"><MenuText>About</MenuText></a></div><button className="a11y-motion" onClick={()=>setPaused(!paused)}>{mode==='about'?(paused?'Resume animation':'Pause animation'):(paused?'Включить анимацию':'Приостановить анимацию')}</button></nav>
    <button className={`next-control${darkMenu?' next-dark':''}`} onClick={next} aria-label={mode==='work'?'Дальше по проектам':'Next about section'} inert={!!caseId}><svg className="next-ring" viewBox="0 0 32 32" aria-hidden="true"><circle cx="16" cy="16" r="14" fill="none" stroke="currentColor" strokeOpacity=".3" strokeWidth="1.5"/><circle ref={progress} cx="16" cy="16" r="14" fill="none" stroke="currentColor" strokeWidth="1.5" strokeDasharray="88" strokeDashoffset="88" transform="rotate(-90 16 16)"/><path className="next-arrow" d="M9 16h13m-5-4 5 4-5 4" fill="none" stroke="currentColor" strokeWidth="1.5"/></svg></button>
    {transitioning&&<div className="route-curtain" aria-hidden="true"/>}{currentCase&&<CaseOverlay key={currentCase.id} project={currentCase} onClose={closeCase} reduced={paused}/>}</div>;
}
