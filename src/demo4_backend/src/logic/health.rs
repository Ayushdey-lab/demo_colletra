use crate::{
    errors::{err, AppResult, ErrorCode},
    state::{LOANS, PRICES},
    types::*,
};
use ic_cdk::api::time;

pub fn accrued_interest_e8s(loan: &Loan, now: u64) -> u128 {
    let elapsed_days = ((now - loan.created_at_ns) / (SECONDS_PER_DAY * 1_000_000_000)) as u128;
    let annual_rate = loan.interest_rate_bps as u128;
    loan.amount_e8s
        .saturating_mul(annual_rate)
        .saturating_mul(elapsed_days)
        / 10_000
        / 365
}

fn compute_ltv_bps(loan: &Loan, price: Option<u128>) -> u32 {
    let collateral_value = match price {
        Some(p) => loan.collateral_amount_e8s.saturating_mul(p) / E8S,
        None => loan.collateral_value_e8s_snapshot,
    };
    if collateral_value == 0 { return u32::MAX; }
    (loan.amount_e8s.saturating_mul(10_000) / collateral_value) as u32
}

fn classify(ltv: u32) -> RiskBand {
    if ltv < GREEN_LTV_MAX_BPS { RiskBand::Green }
    else if ltv < ORANGE_LTV_MAX_BPS { RiskBand::Orange }
    else { RiskBand::Red }
}

pub fn loan_health(loan_id: u64) -> Option<LoanHealthView> {
    LOANS.with(|l| {
        let loans = l.borrow();
        let loan = loans.get(&loan_id)?;
        let price_opt = PRICES.with(|p| p.borrow().get(&loan.collateral_symbol).map(|c| c.price_e8s));
        let ltv = compute_ltv_bps(loan, price_opt);
        let now = time();
        Some(LoanHealthView {
            loan_id,
            ltv_bps: ltv,
            risk_band: classify(ltv),
            liquidation_threshold_bps: LIQUIDATION_LTV_BPS,
            time_remaining_ns: loan.due_at_ns as i128 - now as i128,
            status: loan.status.clone(),
        })
    })
}

pub fn run_health_check(loan_id: u64) -> AppResult<LoanHealthView> {
    LOANS.with(|l| {
        let mut map = l.borrow_mut();
        let loan = map.get_mut(&loan_id).ok_or_else(|| err(ErrorCode::NotFound, "Loan"))?;
        let price_opt = PRICES.with(|p| p.borrow().get(&loan.collateral_symbol).map(|c| c.price_e8s));
        let ltv = compute_ltv_bps(loan, price_opt);
        let now = time();
        if ltv >= LIQUIDATION_LTV_BPS && loan.status == LoanStatus::Active {
            loan.status = LoanStatus::Liquidated;
        }
        Ok(LoanHealthView {
            loan_id,
            ltv_bps: ltv,
            risk_band: classify(ltv),
            liquidation_threshold_bps: LIQUIDATION_LTV_BPS,
            time_remaining_ns: loan.due_at_ns as i128 - now as i128,
            status: loan.status.clone(),
        })
    })
}