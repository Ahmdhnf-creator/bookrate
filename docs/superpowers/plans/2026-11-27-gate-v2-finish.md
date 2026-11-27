# Gate V2 Finish Implementation Plan
> **For agentic workers:** Use superpowers:executing-plans or subagent-driven-development. Checkbox steps.
**Goal:** Reach `006 ALL NEGATIVE TESTS PASSED: 76` + `007 VERIFY SCHEMA: ALL 31 CHECKS PASSED`, mark SCHEMA_STATE.
**Architecture:** Re-run clean `006_cleanup`→`005`→`006_patch`→`006`→`007`; fix remaining A16 `42501` + S01 ordering. **Do NOT add product code.**
**Tech Stack:** PostgreSQL/Supabase SQL, db/scripts.
**Spec:** docs/ROADMAP.md Gate V2; db/README.
## Global Constraints
- no product code; honest evidence; don't mark applied without run; `_t006...` cleanup; no residue.
## Tasks
### Task 1: A16 root `42501` on `reviews_update_own`
**Evidence so far:** grants `all true`, `auth.uid()=user_id`, `deleted_was_null=true`, policy `using(user_id=auth.uid() AND deleted_at IS NULL)` + `with_check=null`, trigger-disable + `using(true)` still `42501`, probe `_probe_a16_update`. 
- [ ] run `probe_a16` + live `set_config` `update...` + `pg_policies` + `pg_trigger`, capture `SQLSTATE`, fix root, → A16+A17-A19+P05. commit.
### Task 2: S01 ordering `profile_stats`
- [ ] confirm `profile_stats` counts; don't place `S01` after `A20`, or expect `currently_reading=1`. → S01. commit.
### Task 3: `SCHEMA_STATE.md`
- [ ] re-run `006`+`007` clean → `ALL 76`+`ALL 31` → mark applied/verified + Gate V2 complete. commit.
## Self-Review
- no product code; evidence required; ordering `gate-v2`→`schema-reconcile`. 
