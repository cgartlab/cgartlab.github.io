---
title: "Obsidian's New Diagram Engine Pele: 20 Chart Types Explained"
published: 2026-12-20
description: "Obsidian 1.15 replaced Mermaid with its own diagram engine, Pele. How this blog migrated, plus 20 diagram types with live examples: flowchart, sequence, mindmap, Gantt, Sankey and more."
tags:
    - Site Update
    - Blog Development
draft: false
lang: en
toc: true
abbrlink: obsidian-pele-diagrams
---

> **AI Disclosure:** The written content and diagram design in this article are original by the author. For the code migration, DeepSeek Harness handled the specific implementation; the author provided requirements, verification criteria, and final review.

![Cover: Pele diagram engine chart types — a gallery of twelve diagram-type cards with a tall state-diagram rail on the far right](./_images/diagram-engine-cover-en.png)

## What Changed: This Blog Now Uses Pele

Diagram rendering on this blog now runs on Pele, the open-source diagram engine built into Obsidian 1.15.

From this update on, diagrams here share the same look, colors, and behavior as the ones in Obsidian. Even the error messages for broken syntax come from the same engine.

```mermaid
flowchart LR
    A["Write an article"] --> B["Paste a mermaid block"]
    B --> C["It becomes a diagram"]
```

The engine switch is only half of what changed. The other half is a walk through the twenty diagram types that earn their keep in daily work: where each came from, how to read it, when to use it, and when not to.

Every diagram below is rendered live by Pele, not a screenshot.

## What Is Pele? Obsidian 1.15's New Diagram Engine

Obsidian has supported Mermaid code blocks in notes for a long time, rendering flowcharts and sequence diagrams.

On November 2, 2026, Obsidian 1.15 shipped, replacing its built-in Mermaid renderer with **Pele**, a renderer built in-house and [open-sourced](https://github.com/obsidianmd/pele) under the MIT license.

Mermaid is a remarkably complete general-purpose diagram library. In an application that treats diagrams as a core capability, that completeness brings costs: the size never comes down, the behavior is hard to bend, and rendered output never quite matches the host application's own visual language.

Pele was written from scratch for exactly that. It has zero dependencies, weighs about 260KB gzipped in a single file, supports all thirty-plus diagram types in Mermaid 12, and renders synchronously.

The decisive detail is theming: colors come entirely from CSS variables supplied by the host, so diagrams follow the light or dark theme of the page around them instead of carrying a fixed palette of their own.

## The Problem with Build-Time Mermaid Rendering

The blog used to render diagrams at build time: an Astro Mermaid plugin turned each code block into an SVG on the server and embedded it straight into the HTML.

That approach had two costs. The first was two sets of theme logic. Colors were baked into the SVG at the moment of rendering, while the site has both light and dark themes. A "theme re-render" routine had to reprocess every diagram on a theme switch.

It grew harder to maintain, and line weights, colors, and spacing still never quite lined up.

The second was weight. Every diagram sat in the HTML as a full SVG, making the first screen of a long, diagram-heavy post noticeably heavier, even though most of those diagrams were in the second half.

Pele addresses both: rendering happens in the browser, so it can wait until a diagram enters the viewport.

A few boundaries are worth knowing in practice. `%%{init}%%` and `themeVariables` have no effect under Pele, so colors go through `--pele-*`; a state diagram ID containing a hyphen fails to parse; Chinese category labels in xychart need quotes; Sankey node names accept ASCII only.

The syntax is still a normal mermaid block, but styling now belongs to the host.

## How I Migrated the Blog from Mermaid to Pele

Three layers. At build time, placeholder only: a rehype plugin turns each mermaid block into a plain-text `<pre>` placeholder, leaving the source verbatim in the HTML for the browser.

The page gets lighter, and if the rendering script ever fails, readers see readable source instead of a blank hole.

In the browser, rendering waits until a diagram is close. A small component watches every placeholder; when one comes within 200px of the viewport, it loads the engine and renders the SVG in place. The first screen pays nothing for diagrams further down.

Theming connects directly to site tokens: background uses the site background, lines use the body text color, accent uses the highlight color, and the series colors keep Pele's built-in palette. A theme switch changes diagrams along with the whole page, and the old "theme re-render" routine was deleted.

Dependencies got lighter too: Mermaid and its build plugin are gone, replaced by a single Pele package, and the lockfile shrank by over eleven hundred lines while the diagram vocabulary grew.

Nothing about writing Markdown changed; what changed is that diagrams and site styling finally agree.

The rest of this article goes through twenty common diagram types in order, starting with the first one.

## 20 Common Diagram Types, with Live Examples

Pele supports all thirty-plus Mermaid diagram types; the ones that actually earn their keep in daily work are these twenty. Each one gets a complete, working example, and **what you see on the page is rendered live by Pele, not a screenshot**.

Alongside the demos, I've also noted what question each type answers. A confession first: I've done design and content work for years, and before this migration my diagram vocabulary had exactly two words, flowchart and mindmap.

Designers have an occupational hazard with diagrams: we judge the layout and the palette before we check whether the structure is right. This time, running every type for the full-coverage verification was the make-up class.

### Flowchart diagram

The most-used type.

It grew out of early twentieth-century industrial engineering: in 1921, Frank and Lillian Gilbreth presented the flow process chart to the American Society of Mechanical Engineers, using boxes and arrows to record what comes first and what comes next. Programming later adopted the form to describe steps and branches. Rectangles are steps, diamonds are decisions, and the words on an arrow are the condition — follow the arrows and you've read the whole path.

```mermaid
flowchart LR
    A["Submit expense form"] --> B["Manager approves"]
    B --> C{"Over one thousand?"}
    C -- No --> E["Finance pays"]
    C -- Yes --> D["Finance double-checks"]
    D --> E
```

It fits **tutorial steps, how an approval moves along, where users enter a feature and where they stall** — content that sorts into "do this, then that, continue if so, otherwise something else." Explaining a plan to non-technical colleagues often goes faster with one flowchart than three paragraphs of text.

With **fewer than three steps**, a plain list is simpler.

There is also a use that gets less attention: finding the bottleneck. Mark who is waiting on whom along the arrows, and a task that somehow took two weeks gives up its sticking point immediately.

### Sequence diagram

A time-ordered view of message exchanges between participants.

It comes from the interaction diagrams of the Unified Modeling Language. UML was standardized in the 1990s from three object-oriented methods by Booch, Rumbaugh, and Jacobson; sequence diagrams specifically describe the time order of messages between participants. Each participant owns a column with a vertical lifeline, time flows downward, solid arrows are requests, dashed arrows are returns, and the words on an arrow are the message.

```mermaid
sequenceDiagram
    autonumber
    participant U as Customer
    participant P as Platform
    participant M as Restaurant
    participant R as Courier
    U->>P: Place and pay for order
    P->>M: Forward the order
    M-->>P: Accept and prepare food
    P->>R: Assign delivery
    R-->>U: Deliver
```

If the question is **"who speaks first, how the messages travel back and forth, where it stalls,"** the sequence diagram takes it: the stages of an API call end to end, the user–frontend–backend triangle in a product, why an integration stalled (who is waiting on whose reply). For protocol analysis and incident post-mortems it is close to the only diagram that gets the order right.

**Past five or six participants** the width collapses into a crowd, so merge roles first or split by phase into two diagrams.

When reading, pick one lifeline and watch when it speaks and when it falls silent; that is usually how you find out why a refund is slow or a complaint keeps going back and forth.

### Mindmap diagram

A center concept expanding into levels.

It comes from the radial note-taking method Tony Buzan popularized in the 1970s. The whole point is gathering a scattered web of thoughts into a tree: a center topic, then levels of breakdown, with levels nesting by subordination. There are no arrows, no order, and no values.

```mermaid
mindmap
  root((Weekend trip))
    Documents
      ID card
      Tickets
    Clothes
      Spare set
      Jacket
    Essentials
      Charger
      Umbrella
      Medicine
```

**One topic splitting into blocks, each block into more blocks**: brainstorming before drafting, sorting meeting notes, splitting a field into columns — anything shaped like that fits. It is structurally identical to tools like XMind, so sketches move over as-is.

For **direction, order, or causality**, switch to a flowchart or a state diagram. And **keep node text short**; a full sentence in one node wrecks the layout.

The side effect I value most: structural gaps turn into empty branches that stare back at you. A direction with a single lonely twig means that part hasn't been thought through yet.

### Timeline diagram

Events placed in sequence.

The timeline is one of the oldest forms in visualization: in 1765, Joseph Priestley's A Chart of Biography placed people's lives on a chart, which is usually treated as the start of the modern timeline. Today a timeline puts milestones on one axis, showing order but not duration; each point in time can carry one marker event, or several.

```mermaid
timeline
    title A wedding timeline
    March : Set the date and budget
    May : Book the venue and photographer
    September : Send invitations and fittings
    October : Rehearsal
    October : Wedding day
```

For **"how a thing got here step by step"**: year-in-review posts, project milestones, a tool's version evolution, an incident timeline. For content people it's the cheapest chronicle format — keep the milestones, let the prose carry the rest.

When events depend on each other or run in parallel, a Gantt chart fits better; when one thing moves through states, use a state diagram.

In an incident post-mortem it has a calmer use too: lay out facts in time order before assigning blame. Once everyone agrees on what happened at which minute, the argument over causes gets much shorter.

### Gantt chart

Task bars on a time axis — who comes first, what runs in parallel, where things stand now.

It was designed and popularized by Henry Gantt in the 1910s for factory scheduling and later became a standard of project management. The horizontal axis is a real calendar; each task is a bar whose start is the start date and whose length is the duration.

```mermaid
gantt
    title Home renovation schedule
    dateFormat YYYY-MM-DD
    axisFormat %b
    section Early work
    Demolition :done, a1, 2026-03-01, 5d
    Electrical and plumbing :done, a2, after a1, 7d
    section Build
    Tiling :active, a3, after a2, 10d
    Carpentry :a4, after a3, 7d
    Painting :a5, after a4, 5d
    section Finish
    Inspection :a6, after a5, 2d
```

**A few steps, each lasting so long, in what order** — schedules are exactly that shape, and the Gantt chart is built for them: project schedules, aligning on delivery rhythm with partners, a personal annual plan. In collaboration, one schedule chart in the group chat, each party checking their own stretch, saves several rounds of text back and forth.

**With dozens of tasks**, or once you need resource scheduling (this person is carrying three things this month), hand it to a real project-management tool.

Its quieter value is forcing "sometime later" onto a calendar. Plans stay vague partly because no start date was ever assigned; once durations must be filled in, priority conflicts surface at once.

### Pie chart

A circle sliced proportionally, showing how much each part takes.

Pie, bar, and line charts all trace back to William Playfair, a founder of statistical graphics: in 1786 he drew line and bar charts, and in 1801 he drew a pie chart. The whole circle is the whole; each slice's angle is its share. Slices fan out clockwise from the top, so sort the data from large to small — the chart reads much better that way. The human eye is poor at telling angle differences apart, which is why printing the numbers on the chart is worth it.

```mermaid
pie showData
    title Monthly household spending (illustrative)
    "Housing" : 45
    "Food" : 25
    "Transport" : 12
    "Other" : 18
```

**"What share does each part take of one whole"** — topic mix, where the time goes, how a budget splits — is a pie's job. But numbers first, pie second: track your spending for a week or two before drawing a time pie, otherwise there's nothing to slice.

More than five or six slices, several shares close in size, or a need to compare two wholes — bars read better.

### Bar and line charts (xychart)

Categories on the x-axis, values on the y-axis: bars for comparison, lines for trends, and both can share one chart.

```mermaid
xychart-beta
    title "Monthly shop revenue (illustrative)"
    x-axis ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"]
    y-axis "Revenue (thousands)" 0 --> 60
    bar [22,25,28,32,35,41,48,46,40,38,52,58]
    line [20,23,26,30,33,37,43,41,36,35,47,52]
```

Bars are this year, the line is last year. **Which of these numbers is bigger, how one number moves over time** — it covers both: year-in-review posts, comparing a few sets of numbers, watching one metric move over time. For creators who don't write code, it may be the lowest-barrier "real data chart": list the numbers and it renders, in the site's theme colors.

**Past a dozen or so data points**, or once you need scatter plots or stacked series, take it to a proper charting tool, export an image, and paste that in.

One habit is worth forming: check whether the y-axis starts at zero. A bar chart with a truncated axis turns small differences into dramatic ones, and glancing at the scale matters more than reading the bars.

### Quadrant chart

Two axes slicing the plane into four regions; each item lands by its two coordinates.

It comes from the 2×2 matrix commonly used in management: two axes, one dimension each. The same batch of things listed in a table lies flat; dropped into a quadrant, it gains position — one glance tells who sits where.

```mermaid
quadrantChart
    title What to do this weekend
    x-axis "Low effort" --> "High effort"
    y-axis "Not fun" --> "Fun"
    quadrant-1 "Worth planning properly"
    quadrant-2 "Do it right away"
    quadrant-3 "Get it out of the way"
    quadrant-4 "Skip it"
    "A movie": [0.2, 0.75]
    "A hike": [0.7, 0.9]
    "Deep cleaning": [0.65, 0.25]
    "Cooking class": [0.55, 0.6]
```

**Weigh a pile of things on two dimensions** and the trade-off often surfaces on its own: topic priority (effort × value), tool selection (cost × benefit), showing the team "why this one first" in one picture. In review meetings there's another use: treat the axes as a whiteboard and plot items together with the team — the plotting itself is the discussion.

A third consideration breaks it — two dimensions are its ceiling. Too many items pile into a blob, and nobody reads a twenty-point quadrant.

### User journey map

An experience laid out in stages with a score per step; the score's rise and fall is the experience's rise and fall.

It comes from service design and experience mapping, which became a common tool in the 1990s. Rather than ordering steps, it groups rows into stages, with one action per row, followed by a score (0–10) and the role; one row can carry several roles.

```mermaid
journey
    title Getting a document at a public office
    section Arrival
      Take a number: 4: Applicant
      Wait in line: 2: Applicant
    section Counter
      Submit forms: 4: Applicant
      Told a page is missing: 1: Applicant
    section Finish
      Return and collect: 5: Applicant
```

**An experience from start to finish, and how each step felt**: a reader's path through an article, a service-design walkthrough, showing the team where exactly the user got annoyed. The subject isn't limited to software users — an audience leaving a talk, a customer completing a purchase all work.

**A flow with several roles on stage at once** needs a swimlane flowchart.

When reading the scores joined into a curve, look for two positions first: the highest score tells you which moment to amplify; the lowest tells you what to fix next. The scores are subjective, but having to assign one forces a stance on each step.

### UML class diagram

An object-oriented structural view: which classes exist, what members they carry, how they depend on each other.

It is a structural diagram from UML, which became the standard notation for object-oriented modeling in the 1990s. One box is one class: attributes on top, methods below, `+` for public, `-` for private, and the lightest arrows are dependencies.

```mermaid
classDiagram
    class Reader {
        +String name
        +borrow()
    }
    class Book {
        +String title
        +String status
    }
    class Loan {
        +Date dueDate
    }
    Reader --> Loan : creates
    Book --> Loan : refers to
    note for Loan "A loan connects one reader to one book"
```

**Which roles exist, what each carries, how they connect** — explaining a system's static structure, or drawing the roles of a complex topic (concepts, institutions, stakeholders) as boxes and lines. Before showing it to non-software readers, add one line: "boxes are roles, arrows are relationships."

It **draws static structure only**. Who calls whom when, how messages travel, and how states change are left to sequence and state diagrams.

### State diagram

A state-machine view: where it starts, which states it passes through, which events trigger transitions, where it ends.

It has its roots in 1950s state machines. David Harel proposed Statecharts in 1987 as a visual formalism for complex systems, and the idea was later folded into UML. Rounded boxes are states, arrows are transitions, and words on an arrow name the triggering event; the solid dots mark start and end.

```mermaid
stateDiagram-v2
    [*] --> Ordered
    Ordered --> PickedUp : Courier collects
    PickedUp --> InTransit : Leaves the depot
    InTransit --> OutForDelivery : Reaches local office
    OutForDelivery --> Delivered : Signed for
    OutForDelivery --> Returned : Refused
    Returned --> [*]
    Delivered --> [*]
```

**Which states a thing passes through, and how it moves from one to the next**: an article from idea to archive, an order from payment to delivered, a feature from experiment to production.

**Without a clear notion of state**, and with just steps in order, a flowchart is more natural.

The easiest distinction from a flowchart: a flowchart's box is an action, a state diagram's box is a condition. Look specifically for arrows that point backward — refusals, returns, expirations, and rejections are the loops where a process most needs repair.

### Git graph

Branches, commits, and merges drawn as a picture.

It comes directly from Git version control. Git was created by Linus Torvalds in 2005, and a Git graph draws commits, branches, and merges as lines: each row is a branch, dots are commits, horizontal position is order, and where two lines come together is a merge.

```mermaid
gitGraph
    commit id: "First draft"
    branch alice
    checkout alice
    commit id: "Add section 1"
    checkout main
    branch bob
    checkout bob
    commit id: "Add section 2"
    checkout main
    merge alice id: "Merge Alice"
    merge bob id: "Merge Bob"
```

**"A line grows out, then flows back in"** — the collaboration story is what it tells best: teaching Git workflows in tutorials (how branches open, how they merge), showing in release notes how a change landed on the trunk, explaining to a collaborator "why this one gets its own branch."

It gives you **no date or duration precision** — the horizontal axis is order, not a calendar.

It is also a gentle way to explain version control to someone who has never used Git. Seeing two lines grow out and come back together before learning the commands makes "nothing got lost" much easier to believe.

### Swimlane diagram

A flowchart with the "who's responsible" dimension added: each role gets its own lane, draws its own steps inside it, and the handoffs stand out at a glance.

It first appeared as the multi-column flow process chart in the 1940s; the name and form became standard later through business process modeling and UML activity diagrams. Each role owns a lane, arrows still mean order, and the steps crossing a lane are the handoffs.

```mermaid
swimlane-beta LR
    subgraph Patient
        register[Register] --> wait[Wait]
        pay[Pay] --> collect[Collect medicine]
    end
    subgraph Doctor
        diagnose[Examine and prescribe]
    end
    subgraph Cashier
        charge[Charge]
    end
    wait --> diagnose
    diagnose -->|Prescription| charge
    charge --> pay
```

**Any process where several people or systems each own a stretch** fits. Where work stalls longest, where things bounce back and forth — the picture shows it faster than prose ever will.

**A solo process from start to finish** doesn't need lanes; a plain flowchart does the job.

### Sankey diagram

The diagram for "flows": how a total splits apart and gathers back, with the width of each line carrying the amount.

It is named after Henry Sankey, who in 1898 used line width to chart the thermal efficiency of a steam engine; today it is common in energy, budget, and traffic analysis. Rectangles are nodes, wider lines carry larger amounts, and reading left to right shows where a total ends up.

```mermaid
sankey

Income,Rent,40
Income,Food,25
Income,Savings,20
Income,Transport,15
Food,Groceries,15
Food,Dining out,10
```

**"Where did the time go," "how is the budget split," "which pages does the traffic enter by and leave to"** — any income, outflow, or allocation question.

**Shares without a direction** read better as a pie; and once nodes multiply, the lines tangle into spaghetti.

### Radar chart

Score a few objects on the same set of dimensions, join the scores into a shape, and you get a radar chart.

It goes back to 1877, when German statistician Georg von Mayr used a star-shaped plot; it later became a common tool for multivariate comparison, also called a spider or star chart. Each point of the star is a dimension, and distance from the center is the score; each object closes into a shape — its "capability profile," where lopsidedness shows instantly.

```mermaid
radar-beta
    title Two phones compared
    axis price["Value"], battery["Battery"], camera["Camera"], screen["Screen"], feel["Feel"]
    curve a["Model A"]{5, 4, 3, 4, 4}
    curve b["Model B"]{3, 5, 5, 3, 3}
    graticule polygon
    max 5
```

**Comparing two or more things that were scored on several dimensions**: tool selection, proposal comparisons, skill inventories.

**Fewer than three dimensions** can't close a shape; if the reader only cares about one overall score, a single number is more direct.

Use the shape to look for specialization rather than to compute a winner — two options with nearly the same total can suit completely different people.

### Treemap chart

For shares with more than one layer. A pie flattens one layer; a treemap nests as deep as the data goes — budgets, time, storage all fit.

It was proposed by Ben Shneiderman in 1992 as a space-filling way to show hierarchy. The whole rectangle is everything, area is share, and a large block subdivided into smaller ones is a category split into subcategories.

```mermaid
treemap-beta
    "Monthly spending"
        "Housing"
            "Rent": 35
            "Utilities": 5
        "Food"
            "Groceries": 15
            "Dining out": 10
        "Transport": 10
        "Other": 25
```

**When a composition needs two or more layers**: household spending split into categories, then categories into line items — budgets, time, and storage all fit.

**Exact readings are not its strength**, since the eye judges area poorly; leave rankings to bars.

### Venn diagram

Two or three sets that partly overlap and partly stand alone, drawn as overlapping circles; locate your target in a region, and the thing has defined itself.

It was formalized by John Venn in 1880, building on earlier Euler diagrams. Each circle is a set, and where circles overlap is "counts as both."

```mermaid
venn-beta
    title Choosing a major
    set A["Interested"]
    set B["Admittable"]
    set C["Good prospects"]
    union A,B["Enjoyable and reachable"]
    union A,C["Liked but competitive"]
    union B,C["Easy to enter, dull later"]
    union A,B,C["Worth applying"]
```

**Two or three sets that partly overlap and partly stand alone**; the classic is "desirable × feasible × viable."

**Past three sets** the circles tangle into mush; a table does better.

Naming the single-circle regions is what turns three circles into a decision: anything sitting only in "interested" is usually passion, anything only in "admittable" makes for a long few years.

### Ishikawa (fishbone) diagram

A bad outcome usually has a pile of causes hanging behind it — a fishbone gives them a skeleton.

It is a cause-and-effect chart that Kaoru Ishikawa popularized in the 1960s, which is why it is also called an Ishikawa diagram; the basic idea dates back to quality-management practice in the 1920s. The problem sits at the head, categories on the big bones, specific causes on the small branches.

```mermaid
ishikawa-beta
    Always late in the morning
    Alarm
        Set too late
        Snoozed
    Commute
        Traffic jams
        Long wait for the bus
    Morning routine
        Looking for keys
        Cooking breakfast
    Weather
        Rain slows walking
```

For **post-mortems of a bad result** — the "why did this happen" question — a room full of scattered causes falls into place once hung on the skeleton.

**When the causes chain into each other**, one triggering the next, a fishbone can't hold the sequence; that's flowchart territory.

### Cynefin framework

Four domains of situations, each calling for a completely different set of moves.

Dave Snowden proposed it in 1999 during knowledge-management research at IBM. Each domain is a kind of situation — "follow the procedure," "ask an expert," "try and see," "stop the bleeding first." The arrows are movement between situations: what looked like routine turns into an incident; what needed experimenting settles into a process.

```mermaid
cynefin-beta
    title Sorting household tasks
    clear
        "Change a light bulb"
        "File an expense claim"
    complicated
        "Fix a leaky pipe"
        "File taxes"
    complex
        "Renovate a room"
        "Choose a school"
    chaotic
        "A pipe bursts"
    clear --> chaotic : "Overconfidence turns routine into incident"
    complex --> clear : "A pattern emerges and becomes a checklist"
```

**When a pile of problems needs sorting before you know which playbook to run**, use it: whether a new project should start with research or a prototype, whether a recurring team argument needs an expert or just an experiment, whether an outage and a routine release deserve the same process — the answer depends on which domain the problem sits in.

But it **sorts the situations without handing you the answer**; the actual solution still comes from other tools.

What it prevents is applying one playbook to everything. Many disagreements are not about who is right, but about which domain the problem sits in.

### Wardley map

A value chain laid out by proximity to the user and degree of standardization.

Simon Wardley introduced it in 2005 while working at Fotango. Higher on the vertical axis means closer to the user's eyes; further right means more standardized, more purchasable. The lines are the value chain — follow them to see who props up whom. The dashed line marks a component drifting toward commodity.

```mermaid
wardley-beta
    title The value chain of three meals a day

    anchor "A meal on the table" [0.90, 0.95]

    component "Cooking" [0.40, 0.70]
    component "Grocery shopping" [0.55, 0.50]
    component "Meal kits" [0.70, 0.45]
    component "Delivery" [0.85, 0.25]

    "A meal on the table" -> "Cooking"
    "A meal on the table" -> "Meal kits"
    "A meal on the table" -> "Delivery"
    "Cooking" -> "Grocery shopping"

    evolve "Grocery shopping" 0.85
```

**In planning**, to see which link of the chain you're standing on and whether that link is about to be swallowed by a commodity: whether to keep tuning a writing tool or just buy an existing SaaS, whether to build topic selection yourself or hand it to AI, and whether a capability that is drifting toward commodity still deserves investment.

**Everyday content explanation doesn't need it**; strip away the evolution angle and it's just an ordinary dependency diagram.

Seen that way, it helps decide what deserves to stay in your own hands — whatever is being pulled quickly toward commodity rarely deserves more effort.

That is twenty types, and Pele supports many more. When an unfamiliar one appears, asking what question it answers for the reader is more useful than memorizing every name.

## How to Choose the Right Diagram for Your Content

The twenty sections above already map scenarios to types. One check comes before all of them: **write down the single question the diagram answers for the reader, then choose the shape.**

"What comes first, what comes next" settles into a flowchart. "Who is waiting on whose reply" settles into a sequence diagram. Most indecision comes from skipping the question and reaching for a type name too early.

Three habits help.

List the content before choosing a diagram. Put the points in writing and look at their natural shape: steps point to flowcharts, hierarchy to mindmaps, numbers to comparisons, two dimensions to a quadrant. If the list won't come out, the thinking isn't ready yet.

One diagram answers one question. Asking one picture to show both a flow and its shares leaves the reader remembering neither; draw two and connect them with prose.

Start with the simplest form. If a flowchart tells the story, don't reach for a class diagram; if a timeline suffices, don't set up a Gantt. Readers have default readings for arrows and circles, so simpler forms need less explanation.

Reading diagrams has a short order too: find the direction of flow, then the legend, then the axis ranges and units.

## Wrapping Up: One Diagram Engine, Twenty Chart Types

For readers, this update means better-looking diagrams, colors that belong to the site, light and dark themes switching together, and no horizontal overflow on phones.

For me, the change is more tangible. I still open Obsidian, write a mermaid block, and paste the draft into the blog. I no longer wonder whether it will come out looking different; the whole re-rendering routine is gone, and the dependencies are lighter.

There was one gain I didn't plan for: to verify every type, I actually drew all twenty of them. I came into this knowing only flowcharts and mindmaps. That little diagram course may end up helping my daily writing as much as the engine switch itself.

A diagram is not only for explaining to others; it often catches what I've missed myself. If any diagram renders incorrectly, or a type you'd like to see is missing, tell me.

---

## Reference Links

- [Pele repository](https://github.com/obsidianmd/pele) — Obsidian's diagram engine, MIT license
- [Pele website](https://pele.run) — API, theming, and compatibility notes
- [Obsidian 1.15 changelog](https://obsidian.md/changelog/2026-11-02-desktop-v1.15.0/) — the official note on the engine switch
- [Mermaid documentation](https://mermaid.js.org) — syntax reference for every diagram type
- [The flowchart in the glossary article](https://cgartlab.com/posts/auto-glossary-term-linking/) — the site's only pre-existing diagram, now re-rendered by Pele
