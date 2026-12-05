import type {CSSProperties} from 'react';

export default function IntroWord({children}:{children:string}){
  return <>{[...children].map((letter,index)=><span className="intro-letter" key={index} style={{'--glyph-order':index} as CSSProperties}>{letter}</span>)}</>;
}
