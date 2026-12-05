'use client';
import {useEffect,useRef,type MutableRefObject} from 'react';
import {palette} from '../lib/palette';
import {createSceneInk,type PaintedShape} from './sceneInk';

type Kind='circle'|'ring'|'star';
type Body={x:number;y:number;homeX:number;homeY:number;size:number;kind:Kind;color:string;angle:number;vx:number;vy:number;squash:number;squashV:number;seed:number;falling?:boolean;release?:number;scale?:number;scaleV?:number;drawScale?:number;appearedAt?:number;path?:Path2D};
const colors=[palette.terracotta,palette.grape,palette.lavender,palette.teaGreen];
const fields=[palette.teaGreen,palette.lavender,palette.midnight,palette.grape];
const sparks=[palette.grape,palette.midnight,palette.teaGreen,palette.apricot];

export default function SceneCanvas({position,mode,mobile,paused,renderFrame,loopLength,replayGeneration}:{position:MutableRefObject<number>;mode:'work'|'about';mobile:boolean;paused:boolean;renderFrame:MutableRefObject<((now:number)=>void)|null>;loopLength:MutableRefObject<number>;replayGeneration:number}){
  const canvasRef=useRef<HTMLCanvasElement>(null);
  const pausedRef=useRef(paused);
  useEffect(()=>{pausedRef.current=paused;},[paused]);
  useEffect(()=>{
    const canvas=canvasRef.current,ctx=canvas?.getContext('2d');if(!canvas||!ctx)return;
    let width=innerWidth,height=innerHeight,time=0,visible=true,lastPosition=position.current;
    let shapes:Body[]=[],particles:Body[]=[];
    let painted:PaintedShape[]=[],lastDrawOffset=NaN;
    const ink=createSceneInk(mode,mobile,()=>[width,height],()=>loopLength.current);
    const reduceAtLoad=matchMedia('(prefers-reduced-motion:reduce)').matches;
    const pointer={x:-10000,y:-10000,dx:0,dy:0};
    function build(){
      if(!canvas||!ctx)return;
      width=innerWidth;height=innerHeight;const scale=Math.min(devicePixelRatio||1,1.5);ink.invalidate();
      canvas.width=width*scale;canvas.height=height*scale;ctx.setTransform(scale,0,0,scale,0,0);
      shapes=[];particles=[];time=0;
      const add=(x:number,y:number,size:number,kind:Kind,color:string,angle=0)=>shapes.push({x,y,homeX:x,homeY:y,size,kind,color,angle,vx:0,vy:0,squash:0,squashV:0,seed:shapes.length*.7});
      const addParticle=(x:number,y:number,size:number,color:string)=>particles.push({x,y,homeX:x,homeY:y,size,kind:'circle',color,angle:0,vx:0,vy:0,squash:0,squashV:0,seed:particles.length*.8});
      if(mode==='work'){
        if(mobile){
          add(-.03*width,.18*height,.40*width,'circle',palette.pine);
          add(1.13*width,.78*height,.58*width,'circle',palette.pine);
          add(.84*width,.15*height,.065*width,'ring',palette.light);
        }else{
          add(width*.57,height*.21,width*.212,'circle',palette.pine);
          add(width,height*.4,width*.147,'circle',palette.pine);
          add(width*.8,height*.955,width*.049,'circle',palette.pine);
          add(width*.36,height*.91,width*.023,'ring',palette.cream);
        }
        const panelHeight=Math.max(300,Math.min(430,width*.9));
        const start=mobile?height+260:width+470;
        for(let i=0;i<4;i++){
          const x=mobile?0:start+i*width,y=mobile?start+i*panelHeight:0;
          add(x+width*(i===1?.87:i===2?(mobile?.9:.82):.15),y+(i===2?(mobile?panelHeight*.8:height*.76):mobile?55:height*.21),width*(mobile?(i===2?.23:.21):i===2?.12:.10),'circle',colors[i]);
          add(x+width*(i===1?(mobile?.1:.12):mobile?.9:.79),y+(mobile?panelHeight*.18:height*.24),mobile?Math.min(18,width*.045):width*.065,'star',sparks[i],-.15);
          add(x+width*(mobile?.1:.16),y+(mobile?panelHeight*.91:height*.78),mobile?Math.min(14,width*.035):width*.025,'star',sparks[i],.18);
          add(x+width*(mobile?(i===2?.5:.74):.7),y+(mobile?panelHeight*.88:height*.78),mobile?Math.min(10,width*.025):width*.018,'star',sparks[i],-.1);
          if(!mobile)add(x+width*(i===2?.16:.88),height*(i===2?.18:.85),width*.043,'ring',i===2?palette.apricot:palette.midnight);
        }
        const fallingCount=mobile?5:8;
        for(let i=0;i<fallingCount;i++){
          addParticle(width*(.12+((i*37)%77)/100),height*(.38+((i*19)%53)/100),mobile?10+(i*7)%13:15+(i*11)%22,palette.midnight);
          const b=particles[i];b.falling=true;b.y=pausedRef.current||reduceAtLoad?b.homeY:-b.size-30-(i%4)*65;
          b.vx=(i%3-1)*.7;b.release=.08+i*.06;
        }
        for(let i=0;i<4;i++)for(let n=0;n<(mobile?1:2);n++){
          const x=mobile?width*(n?.72:.42):start+i*width+width*(n?.72:.42);
          const y=mobile?start+i*panelHeight+panelHeight*.87:height*(n?.72:.9);
          addParticle(x,y,mobile?7:10,colors[(i+2)%4]);
        }
      }else{
        add(mobile?width*.85:width*.35,mobile?height*.4:height*.2,width*(mobile?.67:.23),'star',palette.grape,-.16);
        add(mobile?width*.18:width*.7,mobile?height*.73:height*.95,width*(mobile?.048:.075),'circle',palette.light);
        if(mobile)add(-width*.05,0,width*.4,'circle',palette.grape);
        else add(width*.77,height*.2,width*.035,'ring',palette.light);
        for(let i=0;i<(mobile?4:6);i++){
          const x=mobile?width*.98:width*.9+width*(.25+i*.23);
          const y=mobile?height+260+i*220:height*(i%2?.8:.6);
          addParticle(x,y,mobile?7:11,i%2?palette.lavender:palette.grape);
        }
      }
      canvas.dataset.kinds=[...new Set([...shapes,...particles].map(b=>b.kind))].join(',');
      canvas.dataset.stars=String(shapes.filter(b=>b.kind==='star').length);
      canvas.dataset.physics=String(particles.filter(b=>b.falling).length);
      canvas.dataset.shapes=String(shapes.length+particles.length);draw(0);
    }
    function path(body:Body){
      if(body.path)return body.path;
      const s=body.size,p=new Path2D();
      if(body.kind==='circle'||body.kind==='ring'){p.arc(0,0,s,0,Math.PI*2);if(body.kind==='ring')p.arc(0,0,s*.57,0,Math.PI*2,true);}
      else{p.moveTo(0,-s);p.bezierCurveTo(s*.12,-s*.18,s*.18,-s*.12,s,0);p.bezierCurveTo(s*.18,s*.12,s*.12,s*.18,0,s);p.bezierCurveTo(-s*.12,s*.18,-s*.18,s*.12,-s,0);p.bezierCurveTo(-s*.18,-s*.12,-s*.12,-s*.18,0,-s);p.closePath();}
      body.path=p;return p;
    }
    function draw(dt:number){
      if(!ctx)return;
      const offset=mobile?scrollY:position.current,tx=mobile?0:-offset,ty=mobile?-offset:0;
      painted=[];lastDrawOffset=offset;
      const cycle=loopLength.current;let movement=offset-lastPosition;if(cycle&&Math.abs(movement)>cycle*.5)movement-=Math.round(movement/cycle)*cycle;
      const scrollImpulse=Math.max(-30,Math.min(30,movement));lastPosition=offset;
      const px=pointer.x-tx,py=pointer.y-ty,step=Math.min(2,dt*60);
      ctx.clearRect(0,0,width,height);ctx.fillStyle=mode==='work'?palette.cream:palette.light;ctx.fillRect(0,0,width,height);
      ctx.save();ctx.translate(tx,ty);
      for(const shift of cycle?[0,cycle]:[0]){
        const x=mobile?0:shift,y=mobile?shift:0;
        if(mode==='work'){
          ctx.fillStyle=palette.mauve;ctx.fillRect(x,y,width,height);ctx.fillStyle=palette.light;if(mobile)ctx.fillRect(0,y+height,width,260);else ctx.fillRect(x+width,0,470,height);
          const panelHeight=Math.max(300,Math.min(430,width*.9)),start=mobile?height+260:width+470;
          for(let i=0;i<4;i++){ctx.fillStyle=fields[i];if(mobile)ctx.fillRect(0,y+start+i*panelHeight,width,panelHeight+1);else ctx.fillRect(x+start+i*width,0,width+1,height);}
        }
        else{ctx.fillStyle=palette.pine;ctx.fillRect(x,y,mobile?width:width*.9,mobile?height-100:height);}
      }
      const all=[...shapes,...particles];
      for(let i=0;i<all.length;i++){
        const b=all[i],small=i>=shapes.length,axis=mobile?b.homeY:b.homeX,view=mobile?height:width;
        const shift=cycle?Math.round((offset+view*.5-axis)/cycle)*cycle:0;
        const sx=b.x+tx+(mobile?0:shift),sy=b.y+ty+(mobile?shift:0),localX=px-(mobile?0:shift),localY=py-(mobile?shift:0);
        const margin=b.size*1.6+120;if(!b.falling&&(sx+margin<0||sx-margin>width||sy+margin<0||sy-margin>height))continue;
        const still=pausedRef.current||reduceAtLoad;
        const hero=mode==='work'&&(mobile?b.homeY<height:b.homeX<width);
        const proximity=Math.max(0,1-Math.abs(axis+shift-offset-view*.5)/(view*.85));
        const selected=!small&&(i%3===0||b.kind==='star');
        const targetScale=reduceAtLoad?1:selected?(hero?1+Math.max(0,Math.min(.2,(offset-shift)/view*.24)):.88+proximity*.28)+Math.min(.1,Math.abs(scrollImpulse)*.005):1;
        b.scale??=1;b.scaleV??=0;
        if(!still&&dt){b.scaleV+=(targetScale-b.scale)*.07*step;b.scaleV*=Math.pow(.72,step);b.scale+=b.scaleV*step;}else if(reduceAtLoad)b.scale=1;
        const arrival=reduceAtLoad||small?1:1-Math.pow(1-Math.min(1,Math.max(0,(time-i*.018)/1.15)),4);
        b.drawScale=b.scale*(.25+.75*arrival);
        if(b.kind==='star'){
          const inView=sx>-b.size&&sx<width+b.size&&sy>-b.size&&sy<height+b.size;
          if(inView&&b.appearedAt===undefined)b.appearedAt=time;
          const reveal=still?1:b.appearedAt===undefined?0:1-Math.pow(1-Math.min(1,(time-b.appearedAt)/.65),3);
          b.drawScale*=reveal;
        }
        if(!still&&dt&&b.falling&&time>=(b.release||0)&&offset-shift<view*1.25){
          b.vy+=.27*step;b.vx*=Math.pow(.998,step);
          const dx=b.x-localX,dy=b.y-localY,d=Math.hypot(dx,dy);
          if(d<b.size+100&&d>.1){const force=(1-d/(b.size+100))*.9;b.vx+=dx/d*force*step;b.vy+=dy/d*force*step;}
          b.x+=b.vx*step;b.y+=b.vy*step;
          if(b.x<b.size){b.x=b.size;b.vx=Math.abs(b.vx)*.78;}
          if(b.x>width-b.size){b.x=width-b.size;b.vx=-Math.abs(b.vx)*.78;}
          if(b.y>height-b.size){b.y=height-b.size;b.vy=Math.abs(b.vy)<.9?0:-Math.abs(b.vy)*.74;b.vx*=.97;b.squashV+=Math.min(.08,Math.abs(b.vy)*.008);}
          for(const s of shapes){if(s.kind!=='circle'||(mobile?s.homeY>=height:s.homeX>=width))continue;const dx=b.x-s.x,dy=b.y-s.y,d=Math.hypot(dx,dy),radius=s.size*(s.drawScale||1)+b.size;if(d<radius&&d>.1){const nx=dx/d,ny=dy/d;b.x=s.x+nx*radius;b.y=s.y+ny*radius;const dot=b.vx*nx+b.vy*ny;if(dot<0){b.vx-=1.78*dot*nx;b.vy-=1.78*dot*ny;b.squashV+=Math.min(.1,Math.abs(dot)*.008);s.squashV-=.012;}}}
          for(let n=0;n<i-shapes.length;n++){const other=particles[n];if(!other.falling||time<(other.release||0))continue;const dx=b.x-other.x,dy=b.y-other.y,d=Math.hypot(dx,dy),radius=b.size+other.size;if(d<radius&&d>.1){const nx=dx/d,ny=dy/d,m1=b.size*b.size,m2=other.size*other.size,share=m2/(m1+m2),overlap=radius-d;b.x+=nx*overlap*share;b.y+=ny*overlap*share;other.x-=nx*overlap*(1-share);other.y-=ny*overlap*(1-share);const speed=(b.vx-other.vx)*nx+(b.vy-other.vy)*ny;if(speed<0){const impulse=-1.76*speed;b.vx+=impulse*nx*share;b.vy+=impulse*ny*share;other.vx-=impulse*nx*(1-share);other.vy-=impulse*ny*(1-share);b.squashV+=.02;other.squashV-=.02;}}}
          if(b.x<b.size){b.x=b.size;b.vx=Math.abs(b.vx)*.65;}else if(b.x>width-b.size){b.x=width-b.size;b.vx=-Math.abs(b.vx)*.65;}
          if(b.y>height-b.size){b.y=height-b.size;if(b.vy>0)b.vy=-b.vy*.65;}
          b.squashV+=-b.squash*.11*step;b.squashV*=Math.pow(.82,step);b.squash+=b.squashV*step;b.squash=Math.max(-.16,Math.min(.16,b.squash));
        }else if(!still&&dt&&!b.falling){
          const dx=b.x-localX,dy=b.y-localY,d=Math.hypot(dx,dy),range=b.size+100;
          if(d<range&&d>0){const force=(1-d/range)*(small?1.9:.34);b.vx+=dx/d*force*step;b.vy+=dy/d*force*step;b.squashV+=(pointer.dx+pointer.dy)*.00007;}
          const float=small?12:4,spring=small?.009:.018;
          b.vx+=(b.homeX+Math.sin(time*.7+b.seed)*float-b.x)*spring*step;
          b.vy+=(b.homeY+Math.cos(time*.6+b.seed)*float-b.y)*spring*step;
          b.vx*=Math.pow(small?.93:.84,step);b.vy*=Math.pow(small?.93:.84,step);b.x+=b.vx*step;b.y+=b.vy*step;
          b.squashV+=(-b.squash*.11+scrollImpulse*.00008)*step;b.squashV*=Math.pow(.82,step);b.squash+=b.squashV*step;
          b.squash=Math.max(-.19,Math.min(.19,b.squash));
          if(small){for(const s of shapes){if(s.kind!=='circle')continue;const dx=b.x-s.x,dy=b.y-s.y,d=Math.hypot(dx,dy),min=s.size*(s.drawScale||1)+b.size;if(d<min&&d>.1){const nx=dx/d,ny=dy/d;b.x=s.x+nx*min;b.y=s.y+ny*min;const dot=b.vx*nx+b.vy*ny;if(dot<0){b.vx-=1.85*dot*nx;b.vy-=1.85*dot*ny;b.squashV+=Math.min(.12,Math.abs(dot)*.006);s.squashV-=.015;}}}}
        }
        if(b.falling&&!still&&time<(b.release||0))continue;
        if(sx+b.size*1.4<0||sx-b.size*1.4>width||sy+b.size*1.4<0||sy-b.size*1.4>height)continue;
        const rotation=b.angle+Math.sin(time*.45+b.seed)*.06+b.vx*.005,scaleX=(1+b.squash)*b.drawScale,scaleY=b.drawScale/(1+b.squash),p=path(b);
        ctx.save();ctx.translate(b.x+(mobile?0:shift),b.y+(mobile?shift:0));ctx.rotate(rotation);ctx.scale(scaleX,scaleY);ctx.fillStyle=b.color;ctx.fill(p);ctx.restore();
        painted.push({path:p,color:b.color,x:b.x+tx+(mobile?0:shift),y:b.y+ty+(mobile?shift:0),radius:b.size*Math.max(scaleX,scaleY)*1.5,cos:Math.cos(rotation),sin:Math.sin(rotation),scaleX,scaleY});
      }
      ctx.restore();pointer.dx*=.8;pointer.dy*=.8;
      ink.update(painted,offset);
    }
    let last=0;
    function loop(t:number){
      if(!visible){last=t;return;}
      const offset=mobile?scrollY:position.current,moved=Math.abs(offset-lastDrawOffset)>.01;
      if((pausedRef.current&&!moved)||(!moved&&t-last<1000/30)){ink.update(painted,offset);if(pausedRef.current)last=t;return;}
      const dt=Math.min((t-last)/1000||0,.035);last=t;if(!pausedRef.current)time+=dt;draw(dt);
    }
    const move=(e:PointerEvent)=>{pointer.dx=pointer.x<0?0:e.clientX-pointer.x;pointer.dy=pointer.y<0?0:e.clientY-pointer.y;pointer.x=e.clientX;pointer.y=e.clientY;};
    const down=(e:PointerEvent)=>{if(pausedRef.current||(e.target as HTMLElement).closest('button,a,dialog'))return;const offset=mobile?scrollY:position.current,px=e.clientX+(mobile?0:offset),py=e.clientY+(mobile?offset:0);for(const b of [...shapes,...particles]){const shift=loopLength.current?Math.round((offset+(mobile?height:width)*.5-(mobile?b.homeY:b.homeX))/loopLength.current)*loopLength.current:0;const dx=b.x+(mobile?0:shift)-px,dy=b.y+(mobile?shift:0)-py,d=Math.hypot(dx,dy);if(d<b.size+180&&d>0){b.vx+=dx/d*5;b.vy+=dy/d*5;b.squashV+=(b.seed%2?.09:-.09);}}};
    const leave=()=>{pointer.x=-10000;pointer.y=-10000;pointer.dx=0;pointer.dy=0;},visibility=()=>{visible=!document.hidden;};
    build();renderFrame.current=loop;window.addEventListener('resize',build);window.addEventListener('pointermove',move,{passive:true});window.addEventListener('pointerdown',down);window.addEventListener('blur',leave);document.addEventListener('visibilitychange',visibility);
    return()=>{ink.dispose();if(renderFrame.current===loop)renderFrame.current=null;window.removeEventListener('resize',build);window.removeEventListener('pointermove',move);window.removeEventListener('pointerdown',down);window.removeEventListener('blur',leave);document.removeEventListener('visibilitychange',visibility);};
  },[mode,mobile,position,renderFrame,loopLength,replayGeneration]);
  return <canvas ref={canvasRef} className="world-canvas" aria-hidden="true"/>;
}
