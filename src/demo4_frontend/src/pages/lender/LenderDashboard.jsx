import React, { useEffect, useState } from 'react';
import DashboardShell from '../../components/layout/DashboardShell';
import { listOpenLoans, invest } from '../../api/backend';

export default function LenderDashboard() {
  const [loans, setLoans] = useState([]);
  const [investingId, setInvestingId] = useState(null);

  async function load() {
    setLoans(await listOpenLoans());
  }
  useEffect(()=>{ load(); },[]);

  async function doInvest(id) {
    setInvestingId(id);
    const res = await invest(id, 10_000_000); // 0.1 token example
    console.log(res);
    await load();
    setInvestingId(null);
  }

  return (
    <DashboardShell>
      <h1 style={{ margin:'0 0 .4rem' }}>Dashboard</h1>
      <div className="grid" style={{ gridTemplateColumns:'repeat(auto-fit,minmax(220px,1fr))' }}>
        <div className="stat-card">
          <small>Active Loans (All)</small>
          <div style={{ fontSize:'2rem', fontWeight:600 }}>{loans.filter(l=> 'Active' in l.status).length}</div>
          <div style={{ fontSize:'.7rem', opacity:.8 }}>Across portfolio</div>
        </div>
        <div className="stat-card" style={{ background:'linear-gradient(140deg,#9D4DFF,#6366F1)' }}>
          <small>Pending Funding</small>
            <div style={{ fontSize:'1.8rem', fontWeight:600 }}>{loans.filter(l=> 'PendingFunding' in l.status).length}</div>
          <div style={{ fontSize:'.7rem' }}>Opportunities</div>
        </div>
        <div className="card" style={{ display:'flex', flexDirection:'column', justifyContent:'space-between' }}>
          <div style={{ fontSize:'.75rem', textTransform:'uppercase', opacity:.7, letterSpacing:'.5px' }}>Reinvest (Demo)</div>
          <div style={{ fontSize:'1.1rem', fontWeight:600 }}>$50,000</div>
          <div className="switch" data-on="true"><div className="knob"></div></div>
        </div>
      </div>

      <div className="card">
        <h2 style={{ margin:0, fontSize:'1.05rem', marginBottom:'.8rem' }}>Lending Opportunities</h2>
        <table className="table">
          <thead>
            <tr>
              <th>ID</th><th>Borrower</th><th>Principal</th><th>Funded</th><th>Status</th><th></th>
            </tr>
          </thead>
          <tbody>
          {loans.filter(l=> 'PendingFunding' in l.status).map(l=>(
            <tr key={Number(l.loan_id)}>
              <td>{Number(l.loan_id)}</td>
              <td>{l.borrower.toString().slice(0,8)}…</td>
              <td>{Number(l.amount_e8s)/1e8}</td>
              <td>{Number(l.total_invested_e8s)/1e8}</td>
              <td><span className="badge">Funding</span></td>
              <td>
                <button
                  className="btn"
                  disabled={investingId===Number(l.loan_id)}
                  style={{ '--btn-bg':'linear-gradient(120deg,#2CFF9D,#00F5FF)', padding:'.45rem .9rem', fontSize:'.7rem' }}
                  onClick={()=>doInvest(Number(l.loan_id))}
                >{investingId===Number(l.loan_id)?'...':'Lend Now'}</button>
              </td>
            </tr>
          ))}
          </tbody>
        </table>
      </div>
    </DashboardShell>
  );
}