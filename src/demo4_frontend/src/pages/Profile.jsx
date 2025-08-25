import React, { useState } from 'react';
import DashboardShell from '../components/layout/DashboardShell';

export default function Profile() {
  const [notifications, setNotifications] = useState({
    email:true, transactions:true, sms:true, market:false
  });
  function toggle(k){ setNotifications(n=>({...n,[k]:!n[k]})); }
  return (
    <DashboardShell>
      <h1 style={{ margin:'0 0 1rem' }}>Profile Summary</h1>
      <div className="grid" style={{ gridTemplateColumns:'repeat(auto-fit,minmax(300px,1fr))' }}>
        <div className="card">
          <h3 style={{ marginTop:0 }}>Linked Wallet Info</h3>
          <ul style={{ listStyle:'none', margin:'1rem 0 0', padding:0, display:'flex', flexDirection:'column', gap:'.6rem' }}>
            <li style={{ display:'flex', justifyContent:'space-between' }}><span>ICP Wallet</span><strong>123.45</strong></li>
            <li style={{ display:'flex', justifyContent:'space-between' }}><span>ckBTC Wallet</span><strong>0.56</strong></li>
          </ul>
        </div>
        <div className="card">
          <h3 style={{ marginTop:0 }}>Notification Settings</h3>
            {Object.entries(notifications).map(([k,v])=>(
              <div key={k} style={{ display:'flex', justifyContent:'space-between', alignItems:'center', padding:'.4rem 0', fontSize:'.85rem' }}>
                <span style={{ textTransform:'capitalize' }}>{k}</span>
                <div className="switch" data-on={v} onClick={()=>toggle(k)}><div className="knob"></div></div>
              </div>
            ))}
        </div>
        <div className="card" style={{ gridColumn:'1 / -1' }}>
          <h3 style={{ marginTop:0 }}>Loan / Investment History</h3>
          <table className="table" style={{ marginTop:'.5rem' }}>
            <thead><tr><th>Type</th><th>Amount</th><th>Status</th><th>Date</th></tr></thead>
            <tbody>
              <tr><td>Loan</td><td>$51,500</td><td><span className="badge">Active</span></td><td>2024-01-03</td></tr>
              <tr><td>Investment</td><td>$2,322</td><td><span className="badge" style={{ background:'#FF38FF22' }}>Pending</span></td><td>2024-01-07</td></tr>
            </tbody>
          </table>
        </div>
      </div>
    </DashboardShell>
  );
}