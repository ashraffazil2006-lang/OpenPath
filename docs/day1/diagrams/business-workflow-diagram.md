# Complete Business Workflow Diagram (OpenPath)

Shows the complete learner journey (**Discover → Plan → Learn → Practise → Track → Achieve → Share**) and the quality-gated resource review pipeline.

```mermaid
flowchart TB
    subgraph QualityGate["1. Content Quality & Accessibility Pipeline"]
        C1["Contributor submits resource\n(status = PENDING_REVIEW, published = false)"]
        R1["Reviewer inspects metadata & 6-item accessibility checklist\n(Captions, Transcripts, Keyboard, Alt Text, Contrast, Format)"]
        D1{"Approved & metadataComplete?"}
        C2["CHANGES_REQUESTED / Notification sent\nContributor edits & resubmits"]
        P1["APPROVED & published = true\nVisible in Learner Discovery & Path Builder"]
        C1 --> R1 --> D1
        D1 -- "No" --> C2 --> C1
        D1 -- "Yes" --> P1
    end

    subgraph LearnerJourney["2. Complete Learner Journey"]
        J1["Discover: Search, Filter & Rule-Based Recommendations"]
        J2["Plan: Set Study Goals, Recurring Tasks & Daily Split"]
        J3["Learn: Enroll in Learning Paths + PDF.js Reader + AI Companion"]
        J4["Practise: Complete Practice Steps & Log Study Sessions"]
        J5["Track: 7 Real-Data Dashboard Graphs & 30-Day Heatmap"]
        J6["Achieve: 100% Path Completion & Streaks"]
        J7["Share: Rate Resources, Post Experience & 'Use This Study Plan'"]
        J1 --> J2 --> J3 --> J4 --> J5 --> J6 --> J7
    end

    P1 --> J1
```
