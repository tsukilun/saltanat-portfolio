'use client';
import {useState,type CSSProperties} from 'react';
import type {PortfolioCase} from '../lib/cases';
import {letterColors,palette} from '../lib/palette';

export default function ProjectTitle({project,index,activating,onActivate,onFocus,buttonRef}:{project:PortfolioCase;index:number;activating:boolean;onActivate:()=>void;onFocus:()=>void;buttonRef:(node:HTMLButtonElement|null)=>void}){
  const [play,setPlay]=useState(0);let glyph=0;
  const feedback=project.id==='voice-router'?[palette.midnight,palette.grape,palette.midnight,palette.midnight,palette.grape]:letterColors;
  return <section className={`project-item project-${project.id}${activating?' project-activating':''}`} aria-labelledby={`title-${project.id}`} style={{'--project-color':project.color,'--project-ink':project.dark?palette.beige:palette.midnight,'--poster-angle':`${[-1.8,1.7,-1.4,1.2][index]}deg`} as CSSProperties}>
    <button ref={buttonRef} id={`title-${project.id}`} className={`project-title${play||activating?' is-awake':''}`} onClick={onActivate} onFocus={onFocus} aria-label={`Открыть проект ${project.title}`} aria-busy={activating} onPointerEnter={()=>setPlay(n=>n+1)}>
      <span className="project-title-surface">{project.lines.map((line,i)=><span key={line} className={`title-line title-line-${i}`}>{[...line].map(letter=>{const n=glyph++;return <span key={`${play}-${activating}-${n}`} className="project-letter" style={{'--letter-color':feedback[(n+index)%feedback.length],'--letter-delay':`${Math.min(n,12)*22}ms`} as CSSProperties}>{letter===' '?'\u00a0':letter}</span>;})}</span>)}</span>
    </button><p className="project-teaser">{project.teaser}</p>
  </section>;
}
