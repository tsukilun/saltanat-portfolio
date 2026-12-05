'use client';
import {useEffect,useRef,useState} from 'react';

export const RETURN_REPLAY_DELAY=60_000;

export default function useReturnReplay(blocked:boolean){
  const [generation,setGeneration]=useState(0),hiddenAt=useRef<number|null>(null);
  useEffect(()=>{
    const resume=()=>{const since=hiddenAt.current;hiddenAt.current=null;if(since!==null&&Date.now()-since>=RETURN_REPLAY_DELAY&&!blocked)setGeneration(value=>value+1);};
    const visibility=()=>{if(document.hidden)hiddenAt.current=Date.now();else resume();};
    const pageHide=()=>{hiddenAt.current=Date.now();};
    const pageShow=(event:PageTransitionEvent)=>{if(event.persisted)resume();};
    if(document.hidden&&hiddenAt.current===null)hiddenAt.current=Date.now();
    document.addEventListener('visibilitychange',visibility);window.addEventListener('pagehide',pageHide);window.addEventListener('pageshow',pageShow);
    return()=>{document.removeEventListener('visibilitychange',visibility);window.removeEventListener('pagehide',pageHide);window.removeEventListener('pageshow',pageShow);};
  },[blocked]);
  return generation;
}
