import React, { useEffect, useState } from 'react';
import DashboardShell from '../../components/layout/DashboardShell';
import { listBorrowerLoans, loan_health } from '../../api/backend';
import Gauge from '../../components/ui/Gauge.jsx';
import LineChart from '../../components/ui/LineChart.jsx';

export default function BorrowerDashboard() {
  const [loans, setLoans] = useState([]);
  const [health, setHealth] = useState(null);

  async function load() {
    const ls = await listBorrowerLoans();
    setLoans(ls);
    if (ls.length) {
      const h = await loan_health(Number(ls[0].loan_id));
      setHealth(h[0] || null);
    }
  }
  useEffect(()=>{ load(); },[]);

  const first = loans[0];
  const timeRemaining = health ? Number(health.time_remaining_ns)/1e9 : 0;
  const countdown = timeRemaining>0
    ? new Date(timeRemaining*1000).toISOString().substring(11,19)
    : '—';

  const collateralGraph = Array.from({length:12}).map((_,i)=>[i, Math.sin(i/2)*2 + 5 + (i%3)]);

  return (
    <DashboardShell>
      <h1 style={{ margin:'0 0 .8rem' }}>Borrower Dashboard</h1>
      <div className="grid" style={{ gridTemplateColumns:'repeat(auto-fit,minmax(260px,1fr))' }}>
        <div className="card">
          <h3 style={{ marginTop:0 }}>Current Loan Health</h3>
          {health
            ? <Gauge valueBps={Number(health.ltv_bps)} />
            : <div style={{ fontSize:'.7rem', opacity:.7 }}>No loan yet</div>
          }
          <div style={{ fontSize:'.7rem', marginTop:'.3rem' }}>
            {health && <>LTV: {Number(health.ltv_bps)/100}% (Liquidation @ {Number(health.liquidation_threshold_bps)/100}%)</>}
          </div>
        </div>
        <div className="card" style={{ display:'flex', flexDirection:'column', justifyContent:'space-between' }}>
          <h3 style={{ marginTop:0 }}>Repayment Timer</h3>
          <div style={{ fontSize:'1.5rem', fontWeight:600 }}>{countdown}</div>
          <div style={{ fontSize:'.7rem', opacity:.6 }}>HH:MM:SS (approx)</div>
        </div>
        <div className="card" style={{ gridColumn:'1 / -1' }}>
          <h3 style={{ marginTop:0 }}>Collateral Value Graph</h3>
          <LineChart points={collateralGraph} />
        </div>
      </div>
    </DashboardShell>
  );
}