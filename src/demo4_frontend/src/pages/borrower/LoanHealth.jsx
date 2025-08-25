import React, { useEffect, useState } from 'react';
import DashboardShell from '../../components/layout/DashboardShell';
import { listBorrowerLoans, getLoanHealth, repay } from '../../api/backend';
import Gauge from '../../components/ui/Gauge.jsx';

export default function LoanHealth() {
  const [loans, setLoans] = useState([]);
  const [selected, setSelected] = useState(null);
  const [health, setHealth] = useState(null);
  const [repayAmt, setRepayAmt] = useState('');
  const [status, setStatus] = useState('');

  async function load() {
    const ls = await listBorrowerLoans();
    setLoans(ls);
    if (ls.length) {
      setSelected(Number(ls[0].loan_id));
    }
  }
  useEffect(()=>{ load(); },[]);

  useEffect(()=>{
    (async()=>{
      if (selected==null) return;
      const h = await getLoanHealth(selected);
      setHealth(h[0] || null);
    })();
  },[selected]);

  async function doRepay(e) {
    e.preventDefault();
    const amt = BigInt(Math.floor(parseFloat(repayAmt||'0')*1e8));
    setStatus('Repaying...');
    const res = await repay(selected, amt);
    if ('Ok' in res) setStatus('Repayment recorded'); else setStatus('Error: '+res.Err);
  }

  return (
    <DashboardShell>
      <h1 style={{ margin:'0 0 .8rem' }}>Loan Health Tracker</h1>
      <div className="card" style={{ display:'flex', flexDirection:'column', gap:'1rem' }}>
        <div style={{ display:'flex', gap:'1rem', flexWrap:'wrap' }}>
          <select
            className="input"
            style={{ maxWidth:220 }}
            value={selected ?? ''}
            onChange={e=>setSelected(Number(e.target.value))}
          >
            {loans.map(l=>(
              <option key={Number(l.loan_id)} value={Number(l.loan_id)}>
                ID {Number(l.loan_id)} • {Number(l.amount_e8s)/1e8} principal
              </option>
            ))}
          </select>
          {health && (
            <div style={{ fontSize:'.75rem', opacity:.7, alignSelf:'center' }}>
              Status: {Object.keys(health.status)[0]} • LTV {(Number(health.ltv_bps)/100).toFixed(2)}%
            </div>
          )}
        </div>
        <div style={{ display:'grid', gap:'1.2rem', gridTemplateColumns:'repeat(auto-fit,minmax(260px,1fr))' }}>
          <div className="card" style={{ background:'rgba(255,255,255,0.04)' }}>
            <h3 style={{ marginTop:0 }}>Risk Level</h3>
            {health
              ? <Gauge valueBps={Number(health.ltv_bps)} />
              : <div style={{ fontSize:'.7rem', opacity:.7 }}>Select a loan</div>
            }
          </div>
          <div className="card">
            <h3 style={{ marginTop:0 }}>Repayment Planner</h3>
            <form onSubmit={doRepay} style={{ display:'flex', flexDirection:'column', gap:'.5rem' }}>
              <input className="input" placeholder="Amount" value={repayAmt} onChange={e=>setRepayAmt(e.target.value)} />
              <button className="btn" style={{ fontSize:'.7rem' }}>Submit Repayment</button>
            </form>
            {status && <div style={{ fontSize:'.65rem', opacity:.7, marginTop:'.4rem' }}>{status}</div>}
          </div>
        </div>
      </div>
    </DashboardShell>
  );
}