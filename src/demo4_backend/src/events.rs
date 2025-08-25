// Placeholder for Iteration 2 expansion
use candid::{CandidType, Deserialize};
use crate::types::Role;

#[derive(Clone, Debug, CandidType, Deserialize)]
pub enum EventKind {
    LoanApplied { loan_id: u64 },
    LoanFunded { loan_id: u64, amount_e8s: u128 },
    LoanActivated { loan_id: u64 },
    LoanRepaid { loan_id: u64 },
    LoanLiquidated { loan_id: u64 },
    PriceUpdated { symbol: String },
    UserRegistered { role: Role },
}

#[derive(Clone, Debug, CandidType, Deserialize)]
pub struct EventRecord {
    pub id: u64,
    pub ts_ns: u64,
    pub kind: EventKind,
}

thread_local! {
    static EVENTS: std::cell::RefCell<Vec<EventRecord>> = std::cell::RefCell::new(Vec::new());
    static EVENT_COUNTER: std::cell::RefCell<u64> = std::cell::RefCell::new(0);
}

pub fn push(kind: EventKind) {
    use ic_cdk::api::time;
    EVENTS.with(|ev| {
        EVENT_COUNTER.with(|ctr| {
            let mut c = ctr.borrow_mut();
            *c += 1;
            ev.borrow_mut().push(EventRecord {
                id: *c,
                ts_ns: time(),
                kind,
            });
        })
    });
}

pub fn list_recent(limit: usize) -> Vec<EventRecord> {
    EVENTS.with(|ev| {
        let data = ev.borrow();
        let len = data.len();
        let start = len.saturating_sub(limit);
        data[start..].to_vec()
    })
}