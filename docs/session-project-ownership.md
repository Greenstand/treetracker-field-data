# Session project ownership and multi-organization growers

A grower may have multiple active organization memberships in `treetracker.grower_account_org` and multiple project enrollments. `grower_account.organization_id` is legacy/primary context, not a capture-routing authority.

This PR adds a nullable session project UUID and its index only. It does not implement Android project selection, upload validation or automatic ownership confirmation. A project belongs to one `stakeholder.stakeholder` organization through `stakeholder.project.organization_id`. For a confirmed project allocation, that organization determines the capture owner. The session organization bridge must agree; disagreements require explicit reconciliation, never fallback to the grower's primary organization.

Android should cache available project choices per grower, save the intended project on each offline session and upload it later. The backend must validate membership and project ownership before confirming it. Unknown IDs, stale memberships or an unavailable catalogue must not lose offline captures or silently grant ownership; retain intended destinations separately and leave unresolved allocation pending. This intent/confirmation upload contract remains follow-up work, not a behavior delivered by adding this column. Legacy projectless sessions keep their explicit session organization bridge until reconciled; they must not be reassigned from account changes.

Adding organization B membership preserves organization A membership, both organizations' enrollments, and existing sessions/captures. Historical allocation corrections remain Greenstand-admin only, with exact preview, reason and audit. In the admin integration new explicit bulk allocations require a destination project; sessionless legacy captures need separate reconciliation.

The accepted 2022 organization-by-session bridge ADR remains historical. ADR 0024 in treetracker-decisions describes the broader membership/offline routing design; consult its current status separately from whether that proposal's PR has merged.
