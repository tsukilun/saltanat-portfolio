import {palette} from '../lib/palette';

export type PaintedShape={path:Path2D;color:string;x:number;y:number;radius:number;cos:number;sin:number;scaleX:number;scaleY:number};
type Rect={left:number;right:number;top:number;bottom:number};
type Glyph={node:HTMLElement;rect:Rect;width:number;height:number;name:boolean;localX:number;localY:number};
type Ground={node:HTMLElement;color:string;rect:Rect};

// Hit the vector paths we just painted instead of synchronously reading GPU pixels.
export function createSceneInk(mode:'work'|'about',mobile:boolean,dimensions:()=>[number,number],cycle:()=>number){
  const hit=document.createElement('canvas').getContext('2d')!;
  let menu:HTMLElement|null=null,name:HTMLElement|null=null,glyphs:Glyph[]=[],grounds:Ground[]=[],dirty=true,lastClass='',nameMovingUntil=0,lastOffset=NaN,lastPainted:PaintedShape[]|null=null,alive=true;
  const luminances=new Map<string,number>();
  const invalidate=()=>{dirty=true;};
  document.fonts.ready.then(()=>{if(alive)invalidate();});
  document.fonts.addEventListener('loadingdone',invalidate);
  function luminance(color:string){
    const cached=luminances.get(color);if(cached!==undefined)return cached;
    const rgb=color.startsWith('#')?[1,3,5].map(n=>parseInt(color.slice(n,n+2),16)):color.match(/[\d.]+/g)!.slice(0,3).map(Number);
    const linear=rgb.map(n=>{const c=n/255;return c<=.04045?c/12.92:((c+.055)/1.055)**2.4;});
    const result=linear[0]*.2126+linear[1]*.7152+linear[2]*.0722;luminances.set(color,result);return result;
  }
  function world(rect:Rect,offset:number):Rect{return {left:rect.left+(mobile?0:offset),right:rect.right+(mobile?0:offset),top:rect.top+(mobile?offset:0),bottom:rect.bottom+(mobile?offset:0)};}
  function measure(offset:number){
    menu=document.querySelector<HTMLElement>('.reference-menu');if(!menu)return;
    name=menu.querySelector<HTMLElement>('.menu-name');const nr=name?.getBoundingClientRect();
    glyphs=[...menu.querySelectorAll<HTMLElement>('[data-nav-glyph]')].flatMap(node=>{const r=node.getBoundingClientRect();if(!r.width||!r.height)return [];const isName=!!node.closest('.menu-name');return [{node,rect:r,width:r.width,height:r.height,name:isName,localX:r.left-(nr?.left||0),localY:r.top-(nr?.top||0)}];});
    grounds=[...document.querySelectorAll<HTMLElement>('.work-intro,.project-teaser,.title-line')].filter(node=>!node.closest('.loop-copy')).flatMap(node=>{const color=getComputedStyle(node).backgroundColor,rgba=color.match(/[\d.]+/g)?.map(Number),rect=node.getBoundingClientRect();return rgba&&(rgba.length===3||rgba[3]===1)&&rect.width&&rect.height?[{node,color,rect:world(rect,offset)}]:[];});
    dirty=false;lastPainted=null;
  }
  function update(painted:PaintedShape[],offset:number){
    const now=performance.now();if(!menu||dirty)measure(offset);if(!menu||menu.inert)return;
    if(menu.className!==lastClass){lastClass=menu.className;nameMovingUntil=now+750;}
    const nameMoving=now<nameMovingUntil;
    if(lastPainted===painted&&lastOffset===offset&&!nameMoving)return;
    if(nameMoving&&name){const r=name.getBoundingClientRect();for(const g of glyphs)if(g.name)g.rect={left:r.left+g.localX,right:r.left+g.localX+g.width,top:r.top+g.localY,bottom:r.top+g.localY+g.height};}
    const [width,height]=dimensions(),length=cycle();
    const samples=glyphs.flatMap(g=>[.25,.5,.75].map(part=>{const x=g.rect.left+g.width*part,y=g.rect.top+g.height*.55;return {x:mobile?x:(length?(x+offset)%length:x+offset),y:mobile?(length?(y+offset)%length:y+offset):y};}));
    // Only a ground currently near the fixed menu can need a live transform read.
    for(const ground of grounds)if(samples.some(p=>p.x>ground.rect.left-24&&p.x<ground.rect.right+24&&p.y>ground.rect.top-24&&p.y<ground.rect.bottom+24))ground.rect=world(ground.node.getBoundingClientRect(),offset);
    function colorAt(x:number,y:number){
      const wx=mobile?x:length?(x+offset)%length:x+offset,wy=mobile?(length?(y+offset)%length:y+offset):y;
      const ground=grounds.find(g=>wx>=g.rect.left&&wx<=g.rect.right&&wy>=g.rect.top&&wy<=g.rect.bottom);if(ground)return ground.color;
      for(let n=painted.length-1;n>=0;n--){const s=painted[n],dx=x-s.x,dy=y-s.y;if(Math.abs(dx)>s.radius||Math.abs(dy)>s.radius||!s.scaleX||!s.scaleY)continue;const lx=(dx*s.cos+dy*s.sin)/s.scaleX,ly=(-dx*s.sin+dy*s.cos)/s.scaleY;if(hit.isPointInPath(s.path,lx,ly))return s.color;}
      if(mode==='about')return (mobile?wy<height-100:wx<width*.9)?palette.midnight:palette.beige;
      const axis=mobile?wy:wx,hero=mobile?height:width,start=hero+(mobile?260:470);if(axis<hero)return palette.grape;if(axis<start)return palette.beige;
      return [palette.teaGreen,palette.lavender,palette.midnight,palette.grape][Math.min(3,Math.max(0,Math.floor((axis-start)/(mobile?Math.max(300,Math.min(430,width*.9)):width))))];
    }
    for(const g of glyphs){const values=[.25,.5,.75].map(part=>luminance(colorAt(g.rect.left+g.width*part,g.rect.top+g.height*.55))).sort((a,b)=>a-b),ink=values[1]>.179?'rgb(0, 0, 0)':'rgb(255, 255, 255)';if(g.node.style.color!==ink)g.node.style.color=ink;}
    for(const control of menu.querySelectorAll<HTMLElement>('.menu-name,.menu-links a')){const letters=control.querySelectorAll<HTMLElement>('[data-nav-glyph]'),ink=letters[Math.floor(letters.length/2)]?.style.color||'#ffffff';if(control.style.color!==ink)control.style.color=ink;}
    menu.dataset.adaptiveInk='true';lastOffset=offset;lastPainted=painted;
  }
  return {update,invalidate,dispose:()=>{alive=false;document.fonts.removeEventListener('loadingdone',invalidate);}};
}
