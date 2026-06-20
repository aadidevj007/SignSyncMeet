"use client";

type Entry={text:string;confidence:number;ts:number};

export default function CaptionsRails({sign,voice,clear}:{sign:Entry[];voice:Entry[];clear:()=>void;}){
  const Card=({title,list}:{title:string;list:Entry[]})=>(
    <div className="card">
      <div className="card-title flex items-center justify-between mb-3">
        <span>{title}</span>
        {list.length > 0 && (
          <button 
            onClick={clear}
            className="opacity-60 hover:opacity-100 transition-opacity text-xs"
            title="Clear captions"
          >
            Clear
          </button>
        )}
      </div>
      <div className="space-y-3 max-h-[60vh] overflow-y-auto">
        {list.length ? list.slice(-3).reverse().map((c,i)=>
          <div key={i} className="bg-white/5 rounded-lg p-3 border border-white/10">
            <div className="card-text">{c.text}</div>
            <div className="card-meta">
              <span className="badge">{Math.round(c.confidence*100)}%</span>
              <span className="text-xs opacity-60">{new Date(c.ts).toLocaleTimeString()}</span>
            </div>
          </div>
        ) : <div className="text-slate-300/70 text-sm text-center py-4">No captions yet</div>}
      </div>
    </div>
  );
  return (
    <>
      <div className="rail rail-left"><Card title="Sign" list={sign}/></div>
      <div className="rail rail-right"><Card title="Voice" list={voice}/></div>
    </>
  );
}

