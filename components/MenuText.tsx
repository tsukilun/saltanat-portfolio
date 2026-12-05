/** Keep native text controls while allowing the scene to invert individual letters. */
export default function MenuText({children}:{children:string}){
  return <span aria-hidden="true">{[...children].map((letter,index)=><span key={index} data-nav-glyph>{letter}</span>)}</span>;
}
