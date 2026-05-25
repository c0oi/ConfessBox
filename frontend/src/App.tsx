import { useState, useEffect } from "react";
import { useAccount, useReadContract, useWriteContract, useWaitForTransactionReceipt } from "wagmi";
import { ConnectButton } from "@rainbow-me/rainbowkit";
import { formatDistanceToNow } from "./utils";

const ADDR = import.meta.env.VITE_CONTRACT_ADDRESS as `0x${string}`;
const ABI = [
  { name: "confess", type: "function", stateMutability: "nonpayable", inputs: [{ name: "confession", type: "string" }, { name: "tag", type: "string" }], outputs: [{ name: "", type: "uint256" }] },
  { name: "absolve", type: "function", stateMutability: "nonpayable", inputs: [{ name: "id", type: "uint256" }], outputs: [] },
  { name: "getRecent", type: "function", stateMutability: "view", inputs: [{ name: "count", type: "uint256" }], outputs: [{ name: "", type: "tuple[]", components: [{ name: "anonId", type: "bytes32" }, { name: "confession", type: "string" }, { name: "tag", type: "string" }, { name: "absolutions", type: "uint256" }, { name: "createdAt", type: "uint256" }] }] },
  { name: "totalConfessions", type: "function", stateMutability: "view", inputs: [], outputs: [{ name: "", type: "uint256" }] },
] as const;

const ACCENT = "#94a3b8";
const TAGS = ["Work", "Love", "Money", "Health", "Family", "Secret", "Other"];

export default function App() {
  const { address } = useAccount();
  const [tab, setTab] = useState<"wall" | "confess">("wall");
  const [confession, setConfession] = useState("");
  const [tag, setTag] = useState("Secret");
  const [txHash, setTxHash] = useState<`0x${string}` | undefined>();

  const { writeContract, isPending } = useWriteContract();
  const { isSuccess } = useWaitForTransactionReceipt({ hash: txHash });
  const { data: total, refetch } = useReadContract({ address: ADDR, abi: ABI, functionName: "totalConfessions" });
  const { data: recent, refetch: refetchRecent } = useReadContract({ address: ADDR, abi: ABI, functionName: "getRecent", args: [BigInt(20)] });

  useEffect(() => { if (isSuccess) { refetch(); refetchRecent(); setConfession(""); setTxHash(undefined); setTab("wall"); } }, [isSuccess]);

  const confessions = (recent as any[]) ?? [];

  return (
    <div style={{ minHeight: "100vh", background: "#080b14" }}>
      <div style={{ maxWidth: 600, margin: "0 auto", padding: 16 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 24 }}>
          <div>
            <div style={{ fontSize: 22, fontWeight: 700, color: ACCENT }}>🤫 ConfessBox</div>
            <div style={{ fontSize: 12, color: "#64748b" }}>{total?.toString() ?? "0"} anonymous confessions</div>
          </div>
          <ConnectButton />
        </div>

        <div style={{ display: "flex", gap: 8, marginBottom: 20 }}>
          {(["wall", "confess"] as const).map(t => (
            <button key={t} onClick={() => setTab(t)} style={{ flex: 1, padding: 8, borderRadius: 8, border: "none", cursor: "pointer", background: tab === t ? ACCENT : "#1e293b", color: tab === t ? "#000" : "#fff", fontWeight: 600, fontSize: 13 }}>
              {t === "wall" ? "Confession Wall" : "Confess"}
            </button>
          ))}
        </div>

        {tab === "wall" && (
          <div>
            {confessions.length === 0 ? <div style={{ textAlign: "center", color: "#64748b", padding: 40 }}>No confessions yet.</div> :
              confessions.map((c: any, i: number) => (
                <div key={i} style={{ background: "#1e293b", borderRadius: 10, padding: "14px 16px", marginBottom: 10, borderLeft: "3px solid #334155" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 6 }}>
                    <span style={{ fontSize: 11, padding: "2px 8px", borderRadius: 8, background: "#33415522", color: "#94a3b8" }}>{c.tag}</span>
                    <span style={{ fontSize: 11, color: "#475569" }}>{formatDistanceToNow(Number(c.createdAt))}</span>
                  </div>
                  <div style={{ fontSize: 14, color: "#cbd5e1", lineHeight: 1.5, marginBottom: 8 }}>{c.confession}</div>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                    <span style={{ fontSize: 11, color: "#475569" }}>anon #{c.anonId.slice(0, 8)}</span>
                    {address && (
                      <button onClick={() => writeContract({ address: ADDR, abi: ABI, functionName: "absolve", args: [BigInt(Number(total ?? 0) - 1 - i)] }, { onSuccess: h => setTxHash(h) })} style={{ fontSize: 12, background: "none", border: "none", color: "#64748b", cursor: "pointer" }}>
                        🕊️ {c.absolutions.toString()} absolutions
                      </button>
                    )}
                  </div>
                </div>
              ))
            }
          </div>
        )}

        {tab === "confess" && (
          <div style={{ background: "#1e293b", borderRadius: 12, padding: 20 }}>
            {!address ? <div style={{ textAlign: "center", color: "#64748b", padding: 24 }}>Connect wallet first</div> : (
              <>
                <div style={{ background: "#0f172a", borderRadius: 8, padding: "10px 12px", marginBottom: 12, fontSize: 12, color: "#475569" }}>🔒 Your identity is anonymized on-chain. No one can trace this back to you.</div>
                <div style={{ marginBottom: 10 }}>
                  <div style={{ color: "#94a3b8", fontSize: 13, marginBottom: 6 }}>Tag</div>
                  <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
                    {TAGS.map(t => (
                      <button key={t} onClick={() => setTag(t)} style={{ padding: "5px 10px", borderRadius: 14, border: "none", background: tag === t ? "#334155" : "#1e293b", color: tag === t ? "#e2e8f0" : "#64748b", cursor: "pointer", fontSize: 11, fontWeight: tag === t ? 700 : 400, border: tag === t ? "1px solid #475569" : "1px solid #1e293b" }}>{t}</button>
                    ))}
                  </div>
                </div>
                <textarea value={confession} onChange={e => setConfession(e.target.value)} placeholder="Speak your truth..." rows={4} style={{ width: "100%", background: "#0f172a", border: "1px solid #334155", borderRadius: 8, padding: "10px 12px", color: "#e2e8f0", fontSize: 14, resize: "vertical", boxSizing: "border-box", marginBottom: 14 }} />
                <button onClick={() => writeContract({ address: ADDR, abi: ABI, functionName: "confess", args: [confession, tag] }, { onSuccess: h => setTxHash(h) })} disabled={!confession || isPending} style={{ width: "100%", padding: 12, background: confession ? "#334155" : "#1e293b", color: "#e2e8f0", border: "none", borderRadius: 8, cursor: confession ? "pointer" : "not-allowed", fontWeight: 700, fontSize: 15 }}>
                  {isPending ? "Confessing..." : isSuccess ? "✅ Confessed!" : "🤫 Confess Anonymously"}
                </button>
              </>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
