# Use-Case Diagram (OpenPath)

This diagram shows the actors and use cases for OpenPath, clearly distinguishing **Day 1 (implemented)** from **Day 2 (planned)**.

```mermaid
flowchart LR
    Guest["Guest Visitor"]
    Learner["Learner (LEARNER)"]
    Contributor["Content Contributor (CONTRIBUTOR)"]
    Reviewer["Content Reviewer (REVIEWER)"]

    subgraph Day1["Day 1 Implemented Use Cases"]
        UC1["UC-1: View Landing Page & Workflow"]
        UC2["UC-2: Register Learner Account"]
        UC3["UC-3: Sign In with Email & Password (JWT)"]
        UC4["UC-4: View Verified Profile (/api/auth/me)"]
        UC5["UC-5: Access Role-Specific Dashboard"]
        UC6["UC-6: Verify Role Access Check (/api/test/*)"]
    end

    subgraph Day2["Day 2 Planned Use Cases"]
        UC7["UC-7: Search & Filter Accessible Resources"]
        UC8["UC-8: Bookmark Resources & Enroll in Paths"]
        UC9["UC-9: Track Completed Learning Steps"]
        UC10["UC-10: Submit Resource with Accessibility Metadata"]
        UC11["UC-11: Create Ordered Learning Paths"]
        UC12["UC-12: Review Queue & Accessibility Checklist"]
        UC13["UC-13: Approve or Request Corrections"]
        UC14["UC-14: View Learning-Access Analytics"]
    end

    Guest --> UC1
    Guest --> UC2

    Learner --> UC3
    Learner --> UC4
    Learner --> UC5
    Learner --> UC6
    Learner -. "Day 2" .-> UC7
    Learner -. "Day 2" .-> UC8
    Learner -. "Day 2" .-> UC9

    Contributor --> UC3
    Contributor --> UC4
    Contributor --> UC5
    Contributor --> UC6
    Contributor -. "Day 2" .-> UC10
    Contributor -. "Day 2" .-> UC11

    Reviewer --> UC3
    Reviewer --> UC4
    Reviewer --> UC5
    Reviewer --> UC6
    Reviewer -. "Day 2" .-> UC12
    Reviewer -. "Day 2" .-> UC13
    Reviewer -. "Day 2" .-> UC14
```

## Summary of Actor Permissions

- **Guest Visitor:** Can browse the landing page and register a new `LEARNER` account.
- **Learner:** Signs in to `/dashboard/learner`, verifies role access, and (in Day 2) discovers resources, bookmarks them, enrolls in paths, and tracks progress.
- **Content Contributor:** Provisioned via `.env` on Day 1 (`DemoAccountInitializer`), signs in to `/dashboard/contributor`, and (in Day 2) submits resources and creates learning paths.
- **Content Reviewer:** Provisioned via `.env` on Day 1 (`DemoAccountInitializer`), signs in to `/dashboard/reviewer`, and (in Day 2) audits accessibility metadata, approves/rejects submissions, and views analytics.
