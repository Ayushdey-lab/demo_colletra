use crate::{
    auth::{caller, require_role},
    errors::{err, AppResult, ErrorCode},
    state::{LOANS, PRICES},
    types::*,
};
use crate::state::next_loan_id;
use ic_cdk::api::time;

pub fn apply_loan(
    amount_e8s: u128,
    collateral_symbol: String,
    collateral_amount_e8s: u128,
    duration_days: u32,
    interest_rate_bps: Option<u32>,
) -> AppResult<Loan> {
    let borrower = require_role(Role::Borrower)?;
    if amount_e8s == 0 { return Err(err(ErrorCode::Validation, "Amount must be > 0")); }
    if collateral_amount_e8s == 0 { return Err(err(ErrorCode::Validation, "Collateral must be > 0")); }
    if duration_days == 0 || duration_days > 3650 {
        return Err(err(ErrorCode::Validation, "Invalid duration"));
    }

    let price = PRICES.with(|p| p.borrow().get(&collateral_symbol).cloned())
        .ok_or_else(|| err(ErrorCode::PriceMissing, format!("Price missing for {}", collateral_symbol)))?;

    let collateral_value_now = collateral_amount_e8s.saturating_mul(price.price_e8s) / E8S;
    let init_ltv_bps = (amount_e8s.saturating_mul(10_000) / collateral_value_now.max(1)) as u32;
    if init_ltv_bps > INIT_MAX_LTV_BPS {
        return Err(err(ErrorCode::Validation, format!("Initial LTV {} > {} allowed", init_ltv_bps, INIT_MAX_LTV_BPS)));
    }

    let loan_id = next_loan_id();
    let now = time();
    let due_at = now + (duration_days as u64) * SECONDS_PER_DAY * 1_000_000_000;
    let loan = Loan {
        loan_id,
        borrower: borrower.principal,
        amount_e8s,
        collateral_symbol: collateral_symbol.clone(),
        collateral_amount_e8s,
        collateral_value_e8s_snapshot: collateral_value_now,
        interest_rate_bps: interest_rate_bps.unwrap_or(DEFAULT_INTEREST_BPS),
        duration_days,
        created_at_ns: now,
        due_at_ns: due_at,
        status: LoanStatus::PendingFunding,
        total_invested_e8s: 0,
        total_repaid_e8s: 0,
        lenders: vec![],
        last_health_check_ns: now,
    };
    LOANS.with(|l| l.borrow_mut().insert(loan_id, loan.clone()));
    Ok(loan)
}

pub fn get_loan(id: u64) -> Option<Loan> {
    LOANS.with(|l| l.borrow().get(&id).cloned())
}

pub fn list_borrower_loans(p: Option<candid::Principal>) -> Vec<Loan> {
    let who = p.unwrap_or_else(caller);
    LOANS.with(|l| l.borrow().values().filter(|ln| ln.borrower == who).cloned().collect())
}