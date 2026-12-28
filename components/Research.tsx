import LinkArrow from "./LinkArrow";
import {useEffect,useRef,useState} from "react";
import {topic,type Paper} from "../data/papers";
import {initial,library,toCsv,hrefOf,type Entry,type Library} from "../data/library";
import {emailLink,verifiedAccount,authenticate,configured,logout,readLibrary,writeLibrary,type Account} from "./cloud";
import type {Entity} from "../data/atlas";

function Papers({item,save,busy,saved}:{item:Entity;save:(entry:Entry)=>void;busy:boolean;saved:Set<string>}){
  const [term,setTerm]=useState(()=>topic(item.id,item.name));
  const [open,setOpen]=useState(false);
  const [request,setRequest]=useState({term,open});
  const [results,setResults]=useState<{papers:Paper[];retrieved:string}>();
  const [error,setError]=useState("");
  useEffect(()=>{
    const abort=new AbortController();
    setResults(undefined);
    setError("");
    const params=new URLSearchParams({q:request.term,open:request.open?"1":"0"});
    fetch("/api/literature?"+params,{signal:abort.signal}).then(async response=>{
      const body=await response.json();
      if(!response.ok)throw Error(body.error);
      if(!abort.signal.aborted)setResults(body);
    }).catch(e=>{if(!abort.signal.aborted)setError(e.message)});
    return ()=>abort.abort();
  },[request]);
  return <>
    <form onSubmit={e=>{e.preventDefault();setRequest({term:term.trim(),open})}}>
      <div className="bar"><input aria-label="Literature keywords or PMID" type="search" value={term} minLength={2} maxLength={100} required onChange={e=>setTerm(e.target.value)}/><button className="primary">Search papers</button></div>
      <label><input type="checkbox" checked={open} onChange={e=>setOpen(e.target.checked)}/> Open access only</label>
    </form>
    <p role="status">{error||(!results?"Searching Europe PMC…":results.papers.length?"Europe PMC · "+results.retrieved.slice(0,10)+" · Sorted by relevance":"No matching papers. Try fewer keywords.")}</p>
    <a target="_blank" rel="noreferrer" href={"https://pubmed.ncbi.nlm.nih.gov/?term="+encodeURIComponent(request.term)}><LinkArrow label="Search PubMed"/></a>
    {results?.papers.map(p=>{
      const id="pmid:"+p.pmid;
      const citation=[p.authors,p.journal,p.date,"PMID "+p.pmid,p.doi].filter(Boolean).join(" · ");
      return <section className="paper" key={id}>
        <a href={hrefOf(id)} target="_blank" rel="noreferrer"><LinkArrow label={p.title}/></a>
        <p>{p.authors}</p><small>{[p.journal,p.date,"PMID "+p.pmid,p.doi].filter(Boolean).join(" · ")}</small>
        {p.abstract&&<details><summary>Abstract · {p.license.toUpperCase()}</summary><p>{p.abstract}</p></details>}
        <button disabled={busy||saved.has(id)} onClick={()=>save({id,title:p.title,type:"Publication",note:"",citation:citation.slice(0,4000)})}>{saved.has(id)?"Saved":"Save paper"}</button>
      </section>
    })}
  </>;
}

function download(name:string,content:string,mime:string){
  const url=URL.createObjectURL(new Blob([content],{type:mime}));
  const link=document.createElement("a");
  link.href=url;
  link.download=name;
  link.click();
  setTimeout(()=>URL.revokeObjectURL(url),1000);
}

export default function Research({item,view,change,close,link,clearLink}:{link?:{token:string};clearLink:()=>void;item:Entity;view:string;change:(v:string)=>void;close:()=>void}){
  const dialog=useRef<HTMLDialogElement>(null);
  const [lists,setLists]=useState<Library>(initial);
  const [active,setActive]=useState(0);
  const [account,setAccount]=useState<Account>();
  const [pending,setPending]=useState<Account>();
  const [linkError,setLinkError]=useState(false);
  useEffect(()=>{
    let current=true;
    setPending(undefined);
    setLinkError(false);
    if(link){
      if(!link.token)setLinkError(true);
      else verifiedAccount(link.token).then(user=>{if(current)setPending(user)})
        .catch(()=>{if(current)setLinkError(true)});
    }
    return ()=>{current=false};
  },[link]);
  const [busy,setBusy]=useState(false);
  const [message,setMessage]=useState("");
  const [name,setName]=useState("");
  const current=lists[active];
  const saved=new Set(current.items.map(i=>i.id));
  useEffect(()=>{
    if(view){
      dialog.current?.showModal();
      dialog.current?.scrollTo(0,0);
      if(view==="papers")dialog.current?.querySelector<HTMLInputElement>('input[type="search"]')?.focus({preventScroll:true});
    }
    else dialog.current?.close();
    setMessage("");
  },[view]);
  async function run(task:()=>Promise<void>){
    if(busy)return;
    setBusy(true);
    setMessage("");
    try{await task()}catch(e){setMessage(e instanceof Error?e.message:"Action failed. Try again.")}
    finally{setBusy(false)}
  }
  function commit(next:Library,notice:string,index=active){
    return run(async()=>{
      const data=library.safeParse(next);
      if(!data.success)throw Error("Use a unique name, up to 50 collections and 500 entries per collection.");
      if(account){
        const revision=await writeLibrary(account,data.data);
        setAccount({...account,revision});
      }
      setLists(data.data);
      setActive(index);
      setMessage(notice);
      setName("");
    });
  }
  function entries(items:Entry[],notice:string){
    return commit(lists.map((c,i)=>i===active?{...c,items}:c),notice);
  }
  function save(entry:Entry){
    if(!saved.has(entry.id))void entries([entry,...current.items],"Saved to "+current.name);
  }
  async function connect(user:Account,includeGuest=true){
    const result=await readLibrary(user);
    if(result){
      setLists(result.lists);
      setActive(Math.max(0,result.lists.findIndex(c=>c.items.length>0)));
      setAccount({...user,revision:result.revision});
    }else{
      const start=includeGuest?lists:initial;
      const revision=await writeLibrary(user,start);
      setLists(start);setActive(0);
      setAccount({...user,revision});
    }
    setMessage("Private library loaded.");
  }
  return <dialog className="research" ref={dialog} aria-label="Research workspace" onCancel={close} onKeyDown={e=>{
    if(e.key==="Escape"){
      e.preventDefault();
      dialog.current?.close();
      close();
    }
  }}>
    <div className="bar">
      <button aria-pressed={view==="papers"} onClick={()=>change("papers")}>Literature</button>
      <button aria-pressed={view==="saved"} onClick={()=>change("saved")}>Collections</button>
      <button className="ml-auto" aria-label="Close research" onClick={close}>Close ×</button>
    </div>
    <div className="bar">
      <label>Collection <select aria-label="Active collection" disabled={busy} value={active} onChange={e=>{setActive(Number(e.target.value));setMessage("")}}>
        {lists.map((c,i)=><option key={c.name} value={i}>{c.name} ({c.items.length})</option>)}
      </select></label>
      <button disabled={busy||saved.has(item.id)} onClick={()=>save({id:item.id,title:item.name,type:item.type,note:""})}>{saved.has(item.id)?"Saved":"Save "+item.name}</button>
    </div>
    <small>{account?"Cloud · "+account.email:"Guest session · Refresh clears guest items. Sign in under Collections for cloud storage."}</small>
    <div role="status" className="notice" aria-atomic="true">{busy?"Working…":message}</div>
    {view==="papers"&&<Papers key={item.id} item={item} save={save} saved={saved} busy={busy}/>}
    {view==="saved"&&<>
      {link&&<section className="paper">
        <p role="status">{linkError?"This link could not be verified. It may have expired or already been used. Request a new email link.":pending?"Email verified · "+pending.email:"Checking your email link…"}</p>
        {pending&&!account&&<>
          <p>Continue only if this is your address. Opening your library replaces this tab’s guest items. Export them first to keep a copy.</p>
          <button disabled={busy} onClick={()=>run(async()=>{await connect(pending,false);clearLink()})}>Open my private library</button>
        </>}
        {account&&<p>Sign out first to switch accounts.</p>}
        <button disabled={busy} onClick={clearLink}>Dismiss link</button>
      </section>}
      {configured&&(account?<div className="bar">
        <button disabled={busy} onClick={()=>run(()=>connect(account))}>Reload library</button>
        <button disabled={busy} onClick={()=>run(async()=>{
          try{await logout(account)}finally{setAccount(undefined);setLists(initial);setActive(0);setName("")}
        })}>Sign out</button>
      </div>:<details key={linkError?"expired":"default"} open={linkError||undefined}><summary>Sign in or create an account</summary>
        <p>A new library starts with your guest items. Opening an existing account replaces this session. Export guest items first to keep a copy.</p>
        <form onSubmit={e=>{
          e.preventDefault();
          const form=e.currentTarget;
          const data=new FormData(form);
          const action=(e.nativeEvent as SubmitEvent).submitter?.getAttribute("value");
          const email=String(data.get("email")).trim();
          const field=form.elements.namedItem("email") as HTMLInputElement;
          if(!field.reportValidity())return;
          void run(async()=>{
            if(action==="link"){
              await emailLink(email);
              form.reset();clearLink();
              setMessage("Check your inbox for the newest link. Open it to confirm or sign in.");
              return;
            }
            const user=await authenticate(email,String(data.get("password")),action==="signup");
            form.reset();
            if(user){await connect(user);clearLink()}
            else setMessage("Check your inbox and spam folder. Open the newest confirmation link, verify the address shown, then choose Open my private library. If you already have an account, sign in.");
          });
        }}>
          <p>Choose Create account to register with a password, or Email me a link for passwordless access. Delivery depends on the sender’s current limits.</p>
          <input required type="email" name="email" autoComplete="email" placeholder="Email" aria-label="Email"/>
          <input required type="password" minLength={8} name="password" autoComplete="current-password" placeholder="Password · 8+ characters" aria-label="Password"/>
          <div className="bar"><button disabled={busy}>Sign in</button><button value="signup" disabled={busy}>Create account</button><button disabled={busy} value="link" formNoValidate>Email me a link</button></div>
        </form>
      </details>)}
      <form className="bar" onSubmit={e=>{e.preventDefault();if(name.trim())void commit([...lists,{name:name.trim(),items:[]}],"Collection created.",lists.length)}}>
        <input placeholder="New collection name" aria-label="New collection name" value={name} maxLength={70} required onChange={e=>setName(e.target.value)}/>
        <button disabled={busy||!name.trim()}>Create collection</button>
      </form>
      {!current.items.length&&<p>Save the current atlas record or choose a paper from Literature.</p>}
      {current.items.map(i=><section className="paper" key={JSON.stringify([account?.email,current.name,i.id,i.note])}>
        <small>{i.type}</small>
        <a href={hrefOf(i.id)} target={i.citation?"_blank":undefined} rel="noreferrer" onClick={()=>{if(!i.citation)close()}}>{i.title}</a>
        {i.citation&&<small>{i.citation}</small>}
        <form onSubmit={e=>{
          e.preventDefault();
          const note=String(new FormData(e.currentTarget).get("note"));
          void entries(current.items.map(x=>x.id===i.id?{...x,note}:x),"Note saved.");
        }}>
          <textarea name="note" aria-label={"Note for "+i.title} placeholder="Research note" maxLength={3000} defaultValue={i.note}/>
          <button disabled={busy}>Save note</button>
          <button type="button" disabled={busy} onClick={()=>entries(current.items.filter(x=>x.id!==i.id),"Item removed.")}>Remove</button>
        </form>
      </section>)}
      <div className="bar">
        <button onClick={()=>download("bioverse.json",JSON.stringify(lists,null,2),"application/json")}>Export JSON</button>
        <button onClick={()=>download("bioverse.csv",toCsv(lists),"text/csv")}>Export CSV</button>
        <label>Import JSON <input disabled={busy} type="file" accept=".json" onChange={e=>{
          const file=e.target.files?.[0];
          e.target.value="";
          if(!file)return;
          void run(async()=>{
            if(file.size>2000000)throw Error("Import must be under 2 MB.");
            const imported=library.safeParse(JSON.parse(await file.text()));
            if(!imported.success)throw Error("Choose a BioVerse JSON export.");
            const used=new Set(lists.map(c=>c.name.toLowerCase()));
            const copies=imported.data.map(c=>{
              let name=c.name;
              for(let n=2;used.has(name.toLowerCase());n++)name=c.name.slice(0,60)+" ("+n+")";
              used.add(name.toLowerCase());
              return {...c,name};
            });
            const next=library.parse([...lists,...copies]);
            if(account)setAccount({...account,revision:await writeLibrary(account,next)});
            const firstPopulated=copies.findIndex(c=>c.items.length>0);
            setLists(next);
            setActive(lists.length+Math.max(0,firstPopulated));
            setMessage("Collections imported.");
          });
        }}/></label>
      </div>
    </>}
  </dialog>;
}
