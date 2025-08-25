import React, { useState } from 'react';
import DashboardShell from '../../components/layout/DashboardShell';
import { applyLoan } from '../../api/backend';

export default function LoanApply() {
  const [amount, setAmount] = useState('100');
  const [collateral, setCollateral] = useState('ICP');
  const [collateralAmt, setCollateralAmt] = useState('200');
  const [duration, setDuration] = useState(180);
  const [rate, setRate] = useState(1200);
  const [status, setStatus] = useState('');

  async function submit(e) {
    e.preventDefault();
    setStatus('Submitting...');
    const res = await applyLoan({
      amount_e8s: BigInt(Math.floor(parseFloat(amount)*1e8)),
      collateral_symbol: collateral,
      collateral_amount_e8s: BigInt(Math.floor(parseFloat(collateralAmt)*1e8)),
      duration_days: duration,
      interest_rate_bps: rate
    });
    if ('Ok' in res) {
      setStatus('Loan created id='+ Number(res.Ok.loan_id));
    } else {
      setStatus('Error: '+ res.Err);
    }
  }

  return (
    <DashboardShell>
      <h1 style={{ margin:'0 0 1rem' }}>Loan Application</h1>
      <form onSubmit={submit} className="card" style={{ maxWidth:600, display:'flex', flexDirection:'column', gap:'1rem' }}>
        <div>
          <label style={{ fontSize:'.65rem', letterSpacing:'.5px', textTransform:'uppercase', opacity:.7 }}>Amount</label>
          <input className="input" value={amount} onChange={e=>setAmount(e.target.value)} />
        </div>
        <div>
          <label style={{ fontSize:'.65rem', letterSpacing:'.5px', textTransform:'uppercase', opacity:.7 }}>Collateral Symbol</label>
          <input className="input" value={collateral} onChange={e=>setCollateral(e.target.value.toUpperCase())} />
        </div>
        <div>
          <label style={{ fontSize:'.65rem', letterSpacing:'.5px', textTransform:'uppercase', opacity:.7 }}>Collateral Amount</label>
          <input className="input" value={collateralAmt} onChange={e=>setCollateralAmt(e.target.value)} />
        </div>
        <div style={{ display:'flex', gap:'1rem' }}>
          <div style={{ flex:1 }}>
            <label style={{ fontSize:'.65rem', letterSpacing:'.5px', textTransform:'uppercase', opacity:.7 }}>Duration (days)</label>
            <input className="input" type="number" value={duration} onChange={e=>setDuration(Number(e.target.value))} />
          </div>
          <div style={{ flex:1 }}>
            <label style={{ fontSize:'.65rem', letterSpacing:'.5px', textTransform:'uppercase', opacity:.7 }}>Interest bps</label>
            <input className="input" type="number" value={rate} onChange={e=>setRate(Number(e.target.value))} />
          </div>
        </div>
        <button className="btn" style={{ alignSelf:'flex-start' }}>Submit</button>
        {status && <div style={{ fontSize:'.7rem', opacity:.8 }}>{status}</div>}
      </form>
    </DashboardShell>
  );
}