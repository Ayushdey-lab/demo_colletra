use crate::types::*;
use candid::Principal;
use std::cell::RefCell;
use std::collections::BTreeMap;

thread_local! {
    pub static PROFILES: RefCell<BTreeMap<Principal, UserProfile>> = RefCell::new(BTreeMap::new());
    pub static LOANS: RefCell<BTreeMap<u64, Loan>> = RefCell::new(BTreeMap::new());
    pub static PRICES: RefCell<BTreeMap<String, CollateralPrice>> = RefCell::new(BTreeMap::new());
    pub static LOAN_ID_COUNTER: RefCell<u64> = RefCell::new(0);
}

pub fn next_loan_id() -> u64 {
    LOAN_ID_COUNTER.with(|c| {
        let mut v = c.borrow_mut();
        *v += 1;
        *v
    })
}

pub fn with_profile<R, F: FnOnce(&UserProfile) -> R>(p: Principal, f: F) -> Option<R> {
    PROFILES.with(|map| map.borrow().get(&p).map(f))
}