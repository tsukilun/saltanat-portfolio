'use client';
import {useEffect,useRef,useState,type CSSProperties} from 'react';
import type {PortfolioCase,CaseImage} from '../lib/cases';
import PaperSheet from './PaperSheet';
import {sitePath} from '../lib/sitePath';

function CloseIcon(){return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true"><path d="m6 6 12 12M6 18 18 6"/></svg>;}
function Chevron({previous=false}:{previous?:boolean}){return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true"><path d={previous?'m14 5-7 7 7 7':'m10 5 7 7-7 7'}/></svg>;}

export default function CaseOverlay({project,onClose,reduced=false}:{project:PortfolioCase;onClose:()=>void;reduced?:boolean}){
  const dialog=useRef<HTMLDialogElement>(null),zoomDialog=useRef<HTMLDialogElement>(null),closeTimer=useRef<ReturnType<typeof setTimeout>|null>(null);
  const [index,setIndex]=useState(0),[closing,setClosing]=useState(false),[zoom,setZoom]=useState<CaseImage|null>(null);
  const image=project.images[index];
  useEffect(()=>{dialog.current?.showModal();const previous=document.body.style.overflow;document.body.style.overflow='hidden';return()=>{document.body.style.overflow=previous;if(closeTimer.current)clearTimeout(closeTimer.current);};},[]);
  useEffect(()=>{if(zoom)zoomDialog.current?.showModal();},[zoom]);
  function close(){if(closing)return;setClosing(true);closeTimer.current=setTimeout(onClose,reduced?0:470);}
  function step(delta:number){setIndex(i=>(i+delta+project.images.length)%project.images.length);}
  return <>
    <dialog ref={dialog} className={`case-dialog case-${project.id}${closing?' case-closing':''}${image?'':' case-no-media'}${project.dark?' case-dark':''}${reduced?' case-reduced':''}`} aria-labelledby="case-title" onCancel={e=>{e.preventDefault();close();}} style={{'--case-color':project.color} as CSSProperties} onKeyDown={e=>{if(zoomDialog.current?.open)return;if(e.key==='ArrowRight'&&project.images.length){e.preventDefault();step(1);}if(e.key==='ArrowLeft'&&project.images.length){e.preventDefault();step(-1);}}}>
      <PaperSheet color={project.color} closing={closing} reduced={reduced}/>
      <div className="case-content">
        <div className="case-color-plane" aria-hidden="true"/>
        <button className="case-close" onClick={close} aria-label="Закрыть проект" autoFocus><CloseIcon/></button>
        <h2 className="case-mobile-title" aria-hidden="true"><span>{project.title}</span><small>{project.subtitle}</small></h2>
        {image&&<div className="case-media">
          <div className="media-window">
            <div className="media-window-bar"><span className="window-dots" aria-hidden="true"><i/><i/><i/></span><span>{project.title}</span><span className="media-type">Интерфейс</span></div>
            <button className="case-image-button" onClick={()=>setZoom(image)} aria-label={`Увеличить: ${image.caption}`}><img key={image.src} src={sitePath(image.src)} width={image.width} height={image.height} alt={image.alt}/><span className="media-enlarge" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M9 4H4v5m11-5h5v5M4 15v5h5m11-5v5h-5"/></svg></span></button>
          </div>
          <div className="case-gallery-controls"><span className="gallery-caption" aria-live="polite">{image.caption}</span><div className="gallery-pager"><button onClick={()=>step(-1)} aria-label="Предыдущий скриншот"><Chevron previous/></button><span>{index+1} / {project.images.length}</span><button onClick={()=>step(1)} aria-label="Следующий скриншот"><Chevron/></button></div></div>
          <div className="gallery-thumbnails" aria-label="Скриншоты проекта">{project.images.map((item,n)=><button key={item.src} onClick={()=>setIndex(n)} aria-label={`Скриншот ${n+1}: ${item.caption}`} aria-pressed={n===index}><img src={sitePath(item.src)} width={item.width} height={item.height} alt="" loading="lazy"/></button>)}</div>
        </div>}
        <div className="case-text-block"><article className="case-text">
          <h2 id="case-title">{project.title}<small>{project.subtitle}</small></h2>
          <p className="case-description">{project.description}</p>
          <ul className="case-features">{project.features.map(f=><li key={f}>{f}</li>)}</ul>
          <p className="case-result"><svg viewBox="0 0 40 40" aria-hidden="true"><path d="M20 0C22 14 26 18 40 20C26 22 22 26 20 40C18 26 14 22 0 20C14 18 18 14 20 0Z" fill="currentColor"/></svg><span>{project.result}</span></p>
          <dl className="case-facts">{!project.personal&&<div><dt>Мой вклад</dt><dd>{project.role}</dd></div>}<div><dt>Стек</dt><dd className="case-stack">{project.stack.map(item=><span key={item}>{item}</span>)}</dd></div></dl>
        </article></div>
      </div>
    </dialog>
    <dialog ref={zoomDialog} className="zoom-dialog" aria-label="Скриншот в полном размере" onClose={()=>setZoom(null)} onClick={e=>{if(e.currentTarget===e.target)zoomDialog.current?.close();}}><button className="case-close" onClick={()=>zoomDialog.current?.close()} aria-label="Закрыть изображение"><CloseIcon/></button>{zoom&&<figure><img src={sitePath(zoom.src)} width={zoom.width} height={zoom.height} alt={zoom.alt}/><figcaption>{zoom.caption}</figcaption></figure>}</dialog>
  </>;
}
