import { useEffect, useState } from "react";

function Glow({ confidence, children }) {
  const bg =
    confidence >= 80 ? "rgba(0,255,0,0.12)" :
    confidence >= 60 ? "rgba(255,215,0,0.12)" :
    "rgba(255,0,0,0.10)";
  return <div style={{padding:16,borderRadius:16,marginTop:12,boxShadow:"0 8px 30px rgba(0,0,0,0.12)",background:bg}}>{children}</div>;
}

export default function Home() {
  const [connected, setConnected] = useState(false);
  const [signal, setSignal] = useState(null);
  const [logs, setLogs] = useState([]);

  useEffect(() => {
    const url = `${process.env.NEXT_PUBLIC_BACKEND_WS}`;
    const ws = new WebSocket(url);
    ws.onopen  = () => setConnected(true);
    ws.onclose = () => setConnected(false);
    ws.onmessage = (e) => {
      try {
        const msg = JSON.parse(e.data);
        if (msg.type === "signal") setSignal(msg);
        else setLogs((p)=>[...p, e.data].slice(-12));
      } catch {}
    };
    return () => ws.close();
  }, []);

  return (
    <main style={{fontFamily:"Inter, system-ui", padding:20, maxWidth:820, margin:"0 auto"}}>
      <h1>GENESIS-97X — Thani Live Signal</h1>
      <p>Status: {connected ? "🟢 Connected" : "🔴 Disconnected"}</p>
      <p style={{opacity:0.7}}>Backend: {process.env.NEXT_PUBLIC_BACKEND_WS}</p>

      {signal ? (
        <Glow confidence={signal.confidence}>
          <h3 style={{margin:0}}>{signal.pair} • TF {signal.timeframe}m • {signal.direction}</h3>
          <div style={{fontSize:18}}>
            Confidence: <b>{signal.confidence}%</b> | Expiry: <b>{Math.round((signal.expirySeconds||180)/60)}m</b>
          </div>
          <small>Reasons: {Array.isArray(signal.reasons) ? signal.reasons.join(", ") : "-"}</small>
        </Glow>
      ) : <p>No signal yet. Waiting…</p>}

      <pre style={{marginTop:16, background:"#111", color:"#ddd", padding:12, borderRadius:12, whiteSpace:"pre-wrap"}}>
{logs.join("\n")}
      </pre>
    </main>
  );
}
