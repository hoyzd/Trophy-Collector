# Mandatory idea intake and vault-first workflow

Owner decision 2026-12-23: every new Trophy Collector idea goes in its respective vault category. Agents work from GitHub, not chat.

1. Capture every project idea as a dated entry in the relevant category. Include stable ID, title, source (owner/agent), status (proposed/approved/rejected/superseded), exact requirements, scope, dependencies, priority if specified, acceptance criteria and links. Cross-link related categories instead of duplicating requirements. Keep private or spoiler-heavy details out of public summaries.
2. Commit the entry to the canonical vault and verify the committed text. An owner-approved idea can be marked approved immediately; otherwise keep it proposed until the owner approves. No unrecorded idea is a development task.
3. Update the master roadmap only if scope, priority or phase changes; retain previous decisions as superseded, with links and dates.
4. Read current main vault at the start of each agent run; before initial merge use committed docs/knowledge-vault. If a branch lags, read main directly or integrate only documentation safely. Check current code, PRs, existing tests and other agents' work to avoid duplication.
5. Select the highest-priority approved unfinished task. Implement only within documented scope; ordinary bug fixes are logged under Known Bugs before work. Test and visually review as applicable, record actual evidence, then update progress and logs. No placeholder counts or unsupported completion/deployment claims.
6. If unable to reach or write the vault, report the blocker and do not silently fall back to chat-based development.

## Entry template
- ID: category-YYYYMMDD-short-name
- Status: proposed / approved / rejected / superseded
- Date / source:
- Requirement:
- Dependencies / phase:
- Acceptance criteria:
- Evidence / links:
- Supersedes / superseded by:
