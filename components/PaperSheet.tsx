'use client';
import {useEffect,useRef} from 'react';

/** A curved sheet sweeps over the exhibition, as in the reference's canvas reveal. */
export default function PaperSheet({color,closing,reduced}:{color:string;closing:boolean;reduced:boolean}) {
  const paper=useRef<SVGPathElement>(null),edge=useRef<SVGPathElement>(null);
  useEffect(()=>{
    if(reduced)return;
    let frame=0,start=0;
    function draw(now:number){
      if(!start)start=now;
      const duration=closing?460:700,t=Math.min(1,(now-start)/duration);
      const progress=closing?1-Math.pow(t,1.7):1-Math.pow(1-t,4);
      const x=1080*progress,y=1000*(1-progress)-40*progress,bend=240*(1-progress),rim=28*Math.sin(progress*Math.PI);
      const path=(inset:number)=>`M 0 1000 L 0 ${y+inset} C ${x*.58} ${y+inset}, ${x-inset} ${y+inset}, ${x-inset} ${y+bend+inset} L ${x-inset} 1040 Z`;
      edge.current?.setAttribute('d',path(0));paper.current?.setAttribute('d',path(rim));
      if(t<1)frame=requestAnimationFrame(draw);
    }
    frame=requestAnimationFrame(draw);return()=>cancelAnimationFrame(frame);
  },[closing,reduced]);
  return <svg className={`paper-sheet${reduced?' paper-still':''}`} viewBox="0 0 1000 1000" preserveAspectRatio="none" aria-hidden="true"><path ref={edge} fill={color}/><path ref={paper} fill="var(--cream)" d={reduced?'M0 0H1000V1000H0Z':undefined}/></svg>;
}
