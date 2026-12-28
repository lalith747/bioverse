// Keep the arrow with the last word while allowing long citations to wrap.
export default function LinkArrow({label}:{label:string}){
  const text=label.trimEnd();
  const split=text.lastIndexOf(" ")+1;
  return <>{text.slice(0,split)}<span className="link-ending" style={{whiteSpace:"nowrap",overflowWrap:"normal"}}>
    {text.slice(split)}<svg aria-hidden="true" width="0.95em" height="0.95em" style={{display:"inline-block",marginInlineStart:"0.24em",verticalAlign:"-0.1em"}} viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><path d="M3 13 13 3M4 3h9v9"/></svg>
  </span></>
}
