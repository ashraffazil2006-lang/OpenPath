# Standard UML Use-Case Diagram (OpenPath)

Rendered as a clean SVG/HTML-free standard UML Use-Case diagram using **solid ovals** (`((Use Case))` in Mermaid) inside the `OpenPath System` boundary, with three primary actors (`Learner`, `Content Contributor`, `Content Reviewer`).

```mermaid
flowchart LR
    Guest["Guest Visitor"]
    Learner["Learner (LEARNER)"]
    Contributor["Content Contributor (CONTRIBUTOR)"]
    Reviewer["Content Reviewer (REVIEWER)"]

    subgraph System["OpenPath Inclusive Learning Access Platform"]
        UC1(("Register Learner Account"))
        UC2(("Sign In with JWT"))
        UC3(("Search & Filter Approved Resources"))
        UC4(("Set Language & Accessibility Preferences"))
        UC5(("Read PDF & Ask AI Companion"))
        UC6(("Bookmark Resources & Save Notes"))
        UC7(("Enroll & Track Learning Path Progress"))
        UC8(("Manage Study Goals, Tasks & Sessions"))
        UC9(("View Personal Analytics & Graphs"))
        UC10(("Rate & Review Resources"))
        UC11(("Share Experience & Adopt Study Plan"))
        UC12(("Submit & Resubmit Resources"))
        UC13(("Build Learning Paths & Prerequisites"))
        UC14(("View Reviewer Feedback & Ratings"))
        UC15(("Audit 6-Item Accessibility Checklist"))
        UC16(("Approve or Request Corrections"))
        UC17(("View SDG Analytics & Export CSV"))
        UC18(("Moderate Reported Content"))
    end

    Guest --> UC1
    Guest --> UC2

    Learner --> UC2
    Learner --> UC3
    Learner --> UC4
    Learner --> UC5
    Learner --> UC6
    Learner --> UC7
    Learner --> UC8
    Learner --> UC9
    Learner --> UC10
    Learner --> UC11

    Contributor --> UC2
    Contributor --> UC12
    Contributor --> UC13
    Contributor --> UC14

    Reviewer --> UC2
    Reviewer --> UC15
    Reviewer --> UC16
    Reviewer --> UC17
    Reviewer --> UC18
```
