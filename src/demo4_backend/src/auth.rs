use crate::errors::{err, AppResult, ErrorCode};
use crate::types::{Role, UserProfile, NotificationPrefs, Theme};
use crate::state::PROFILES;
use candid::Principal;
use ic_cdk::api::time;

pub fn caller() -> Principal { ic_cdk::caller() }

pub fn get_profile(p: Principal) -> Option<UserProfile> {
    PROFILES.with(|m| m.borrow().get(&p).cloned())
}

pub fn require_profile() -> AppResult<UserProfile> {
    let c = caller();
    get_profile(c).ok_or_else(|| err(ErrorCode::NotRegistered, "Not registered"))
}

pub fn require_role(role: Role) -> AppResult<UserProfile> {
    let prof = require_profile()?;
    if prof.role != role {
        return Err(err(ErrorCode::WrongRole, format!("Role {:?} required", role)));
    }
    Ok(prof)
}

pub fn require_admin() -> AppResult<UserProfile> {
    let prof = require_profile()?;
    if prof.role != Role::Admin {
        return Err(err(ErrorCode::Unauthorized, "Admin only"));
    }
    Ok(prof)
}

pub fn register(role: Role) -> UserProfile {
    let c = caller();
    let now = time();
    PROFILES.with(|p| {
        let mut map = p.borrow_mut();
        map.entry(c)
            .and_modify(|existing| {
                // In production do not allow change if locked_role true
                if !existing.locked_role {
                    existing.role = role.clone();
                    existing.locked_role = true;
                }
                existing.last_login_ns = now;
            })
            .or_insert(UserProfile {
                principal: c,
                role,
                plug_principal: None,
                created_at_ns: now,
                last_login_ns: now,
                notif_prefs: NotificationPrefs::default(),
                theme: Theme::Neon,
                locked_role: true, // lock immediately in refactor
            })
            .clone()
    })
}