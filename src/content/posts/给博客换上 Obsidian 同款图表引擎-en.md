---
title: The Blog Now Renders Diagrams with Obsidian's Own Engine
published: 2026-12-20
description: "The blog's diagram rendering is now fully aligned with Obsidian: I switched to Pele, the open-source engine shipped with Obsidian 1.15. Build time only preserves the source text, diagrams render as they scroll into view, and styling follows the site's light/dark theme. This post records the full migration story, demonstrates twenty common diagram types with live examples, and closes with a short guide to picking the right diagram for your content."
tags:
    - Site Update
    - Blog Development
draft: false
lang: en
toc: true
abbrlink: obsidian-pele-diagrams
---

> **AI Disclosure:** The written content and diagram design in this article are original by the author. For the code migration, DeepSeek Harness handled the specific implementation; the author provided requirements, verification criteria, and final review.

![Cover: a gallery of twelve diagram-type cards, with a tall state-diagram rail on the far right](./_images/diagram-engine-cover-en.png)

## What Changed in This Update

One sentence: **every diagram on this blog is now rendered by the same engine Obsidian uses.**

If you've seen diagrams like this on the blog—

```mermaid
flowchart LR
    A["Draft in Obsidian"] --> B["Paste a mermaid block"]
    B --> C["It becomes a diagram"]
```

—as of this update, their look, colors, and behavior are exactly what I see in Obsidian. Even the error messages for broken syntax are the same.

This all started with a recent big move by Obsidian.

## Where the Engine Comes From: Obsidian Shipped a New Framework

Obsidian has shipped built-in diagram support for a long time: write a Mermaid code block in a note, get a rendered flowchart or sequence diagram. Diagrams are a high-frequency operation in my own writing—outlining long pieces, mapping architectures—and my workflow for the past year or so has been **writing the diagrams in Obsidian, then pasting the finished draft into the blog**.

On November 2, 2026, Obsidian 1.15 shipped, replacing its built-in diagram engine Mermaid with **Pele**, a renderer they built in-house and [open-sourced](https://github.com/obsidianmd/pele) under the MIT license.

Why replace it? Mermaid is a very complete general-purpose diagram library, but for an application that treats diagrams as a core capability, "complete" comes with three costs: the size never comes down, the behavior is hard to customize, and rendered output never quite matches the look and feel of the app itself. So kepano's team wrote a new one from scratch:

- **Zero dependencies**, about 230KB gzipped in a single file;
- Covers all thirty-plus diagram types from Mermaid 12;
- Synchronous rendering that keeps up with your typing;
- Theming driven entirely by CSS variables, blending seamlessly with the host application.

That was exactly the problem I'd been meaning to cure on this site and never got around to: **the diagrams on the blog and the diagrams in Obsidian never quite matched.**

## The Trouble with the Old Setup

The blog used to render diagrams at build time: I build the site on the Astro framework, and its pipeline carried a Mermaid plugin that turned each mermaid code block into an SVG on the server and embedded it straight into the HTML page files.

That setup had been working well for a long time, but it had two costs.

**First, two sets of theme logic.** Build-time rendering means the colors are baked into the SVG at the moment of rendering. My site has light and dark themes, so the old pipeline carried a "theme re-render" routine: on theme switch, it reprocessed every already-rendered diagram. That routine kept getting more expensive to maintain, and there were always stray corners that didn't line up—a diagram that looked fine in Obsidian would come out with slightly different line weights, colors, and spacing on the blog.

Nor did I want to keep burning tokens on this kind of corner work.

**Second, the page carried the diagrams' weight.** In the built output, every diagram is a full SVG inline in the HTML. One diagram-heavy long post made the first screen of HTML noticeably heavier—while those diagrams were probably in the second half of the article, which the reader might never reach.

Pele solves both at once: it was designed for "host app + CSS variables" from day one, and rendering happens in the browser, which means it can wait until a diagram actually enters the viewport.

## What Actually Changed

The migration has three layers.

**At build time: placeholder only, no rendering.** A new rehype plugin turns each mermaid block into a plain-text `<pre>` placeholder—the source is preserved verbatim in the HTML and handed to the browser. The HTML gets lighter, and even if the rendering script fails, readers see readable diagram source instead of a blank hole.

**In the browser: render on scroll.** After the page loads, a small component watches every diagram placeholder; only when one comes within 200px of the viewport does it load the engine and render the SVG in place. The first screen pays nothing for diagrams further down.

**Theming: CSS variables wired to site tokens.** All of Pele's visuals (background, foreground, lines, corner radius, eight series colors) are controlled by `--pele-*` CSS variables—whatever the host feeds them, they use. I mapped background, lines, and accent onto the blog's own theme tokens: background to the site background, lines to the body text color, accent to the site highlight color; the series colors keep Pele's built-in palette, which stays stable across light and dark. When the light/dark theme flips, diagrams change together with the whole page—**no re-rendering logic at all**. That "theme re-render" routine was simply deleted.

Worth mentioning: the dependency change. Out with Mermaid and its build plugin, in with a single Pele package—the lockfile shrank by over eleven hundred lines. And the diagram vocabulary got wider, not narrower.

The most practical change for me: **nothing about how I write changed.** Still the same routine—open Obsidian, write a mermaid block, paste the draft into the blog. The only difference is that now both sides show the same picture.

## The Common Diagram Types, Fully Demonstrated

Pele supports all thirty-plus Mermaid diagram types; the ones that actually matter for daily writing are these twenty. Each one below is a complete, working example—**what you see on the blog is rendered live by Pele, not a screenshot.**

Alongside the demos, I've also noted what question each type of diagram answers. A confession first—I've done design and content work for years, and before this migration my diagram vocabulary had exactly two words: flowchart and mindmap.

Designers have an occupational hazard with diagrams: we judge the layout and the color palette before we check whether the structure is right. This time, for the full-coverage verification, I worked carefully through every type, and that was the make-up class.

Each section below runs the same way: the effect first, then a clear account of how to read this kind of diagram, when to use it, and when it's not a good fit.

### Flowchart: drawing the steps

The most-used type. Good for describing "do this, then that, and what to do when a condition appears"—tutorials, proposals, and workflow overviews all reach for it often.

```mermaid
flowchart LR
    A["Draft in Obsidian"] --> B["Paste into the blog source"]
    B --> C{"Has diagrams?"}
    C -- No --> D["Build the site"]
    C -- Yes --> E["Keep the source text at build time"]
    E --> F["Render on scroll into view"]
    F --> D
    D --> G["Publish"]
```

**How to read it:** Rectangular nodes are steps, diamond nodes are decision points, and the words on an arrow are the branch condition—follow the arrows and you've read the whole path.

**When to use it:** Tutorial steps, how an approval moves along, where users enter a feature and where they stall—content that sorts into "do this, then that, continue if so, otherwise something else" belongs on a flowchart. Explaining a plan to non-technical colleagues often goes faster with one flowchart than three paragraphs of text. This is the publishing pipeline of this very post.

**When not to use it:** When there are fewer than three steps, a plain list is simpler.

### Sequence diagram: who said what to whom, and when

A time-ordered view of message exchanges between participants. Good for protocols, interactions, and tracing a request end to end.

```mermaid
sequenceDiagram
    autonumber
    participant R as Reader
    participant B as Browser
    participant S as CDN
    participant P as Diagram engine
    R->>B: Open the article
    B->>S: Request the page
    S-->>B: Return static HTML
    Note over B,S: Page is readable immediately
    B->>P: Scroll reaches a diagram
    P-->>B: Render the SVG
    B-->>R: Diagram is ready
```

**How to read it:** Each participant owns a column with a vertical lifeline hanging below; time flows downward—the lower, the later. Arrows are messages: solid for requests, dashed for returns, the words on an arrow being its content—follow them down and one interaction reads end to end.

When reading, pick one lifeline and watch when it speaks and when it falls silent—who holds the initiative becomes clear.

**When to use it:** If the question is "who speaks first, how the messages travel back and forth, where it stalls," the sequence diagram takes it: the stages of an API call end to end, the user–frontend–backend triangle in a product, why an integration stalled (who is waiting on whose reply). For protocol analysis and incident post-mortems it's close to the only diagram that gets the order right. The loading chain in this post runs exactly these steps.

**When not to use it:** Past five or six participants the width collapses into a crowd—merge roles first, or split by phase into two diagrams.

### Mindmap: branching out from one topic

A center concept expanding into levels. Good for outlines, brainstorming, and structuring an article. The outline of this post started as one of these.

```mermaid
mindmap
  root((Blog diagram upgrade))
    Why
      Two renderers, two looks
      Obsidian switched engines
    What
      Mermaid 12 to Pele
      Writing workflow unchanged
    Benefits
      Consistent styling
      Light/dark theme follow
      More diagram types
    Demos
      Twenty common diagrams
```

**How to read it:** The whole picture is one tree branching out from a center: the topic at the middle; each ring outward is one more level of breakdown, and levels nest by subordination—follow any twig from root to leaf and you've read one complete line of thought.

No arrows, no order, no values in the picture—all it does is gather a web of thoughts into a tree.

**When to use it:** One topic splitting into blocks, each block into more blocks—content shaped like that fits: brainstorming before drafting, sorting meeting notes, splitting a field into columns. It's structurally identical to tools like XMind—sketches move over as-is. The side effect I value most: structural gaps turn into empty branches that stare back at you. A direction with a single lonely twig means that part hasn't been thought through yet.

**When not to use it:** When you need to express direction, order, or causality, switch to a flowchart or a state diagram. One practical constraint: node text must be short—a full sentence in one node wrecks the layout.

### Timeline: telling a story in chronological order

Events placed in sequence. Good for histories, project milestones, and how a thing evolved. The timeline below is how diagrams on this site got here.

```mermaid
timeline
    title A short history of diagrams on this blog
    2025-08 : Mermaid wired in, build-time rendering
    2026-07 : Dark-theme re-render patch added
    2026-11 : Obsidian 1.15 ships with Pele
    2026-12 : This blog follows with Pele
```

**How to read it:** One timeline; each point in time can carry a marker event, or several. It's good at "what came first, what came later," and not convenient for "how long it lasted."

**When to use it:** For anything telling "how a thing got here step by step": year-in-review posts, project milestones, a tool's version evolution, an incident timeline (what happened at which minute). For content people it's the cheapest chronicle format—keep the milestones, let the prose carry the rest.

**When not to use it:** Dependencies or parallel tracks between events—switch to a Gantt chart. One thing cycling through states—switch to a state diagram.

### Gantt chart: schedules and progress

Task bars on a time axis—who comes first, what runs in parallel, where things stand now. Good for project management, and for explaining "here's how I plan to do this."

```mermaid
gantt
    title Diagram engine migration schedule
    dateFormat YYYY-MM-DD
    axisFormat %b
    section Research
    Compare candidate engines :done, r1, 2026-12-15, 2d
    section Migration
    Replace the rendering pipeline :done, m1, 2026-12-16, 3d
    Theme adaptation :done, m2, after m1, 1d
    section Verification
    Full-type rendering tests :done, v1, 2026-12-18, 2d
    Real narrow-viewport tests :done, v2, after v1, 1d
    section Release
    Write this article :active, p1, 2026-12-20, 2d
```

**How to read it:** The horizontal axis is a real calendar; each task is one bar—the start date gives the start, the length gives the duration.

**When to use it:** A few steps, each lasting so long, in what order—schedules are exactly that shape, and the Gantt chart is built for them: project schedules, aligning on delivery rhythm with partners, a personal annual plan (it forces you to translate "later, maybe" into dates). In collaboration, one schedule chart in the group chat, each party checking their own stretch, saves several rounds of text back-and-forth. The migration ran on this schedule.

**When not to use it:** With dozens of tasks, or once you need resource scheduling (this person is carrying three things this month), hand it to a real project-management tool.

### Pie chart: shares of a whole

A circle sliced proportionally. Good for "what share each part takes."

```mermaid
pie showData
    title Article topics on this blog (illustrative)
    "Design & creation" : 35
    "Technical practice" : 30
    "Tools & methods" : 20
    "Notes & essays" : 15
```

**How to read it:** The whole circle is the whole; each slice's angle is its share. Slices fan out clockwise from the top, so have the data sorted from large to small—the chart reads much better that way. The human eye is poor at telling angle differences apart, which is why printing the numbers on the chart is worth it.

**When to use it:** "What share does each part take of one whole"—topic mix, where the time goes, how a budget splits—questions like that belong to the pie. But numbers first, pie second: track your spending for a week or two before drawing a time pie, otherwise there's nothing to slice. This site's article mix looks exactly like this (illustrative numbers).

**When not to use it:** More than five or six slices, several shares close in size, or a need to compare two wholes—switch to bars.

### Bar and line charts (xychart): comparisons and trends

Categories on the x-axis, values on the y-axis—bars for comparison, lines for trends, and both can share one chart. My go-to for year-in-review posts and data comparisons.

```mermaid
xychart-beta
    title "Posts per year (illustrative)"
    x-axis [2021, 2022, 2023, 2024, 2025, 2026]
    y-axis "Posts" 0 --> 60
    bar [12, 18, 25, 31, 42, 48]
    line [12, 18, 25, 31, 42, 48]
```

**How to read it:** In the demo, the bars and the line are the same set of numbers drawn twice. The classic bar-chart trap—an axis that doesn't start at zero exaggerates differences—deserves a glance at the y-axis before anything else.

**When to use it:** Which of these numbers is bigger, how one number moves over time—it covers both: year-in-review posts (the demo is posts per year), comparing a few sets of numbers, watching one metric move over time. For creators who don't write code it may be the lowest-barrier "real data chart"—list the numbers and it renders, in the site's theme colors.

**When not to use it:** Past a dozen or so data points, or once you need scatter plots or stacked series, take it to a proper charting tool, export an image, and paste that in.

### Quadrant chart: prioritizing on two axes

Two axes slicing the plane into four regions; each item lands by its two coordinates. Good for "which of these many things should I do first"—lay effort against value and the answer often surfaces on its own.

```mermaid
quadrantChart
    title Topic priority
    x-axis "Low effort" --> "High effort"
    y-axis "Low value" --> "High value"
    quadrant-1 "Worth doing properly"
    quadrant-2 "Do it right away"
    quadrant-3 "Quick notes"
    quadrant-4 "Drop it"
    "Tool quick tips": [0.25, 0.75]
    "Long deep dives": [0.7, 0.9]
    "Hot takes": [0.4, 0.5]
    "Rewriting old posts": [0.6, 0.65]
```

**How to read it:** Two axes, each one dimension, slicing the plane into four regions; each item is given a subjective score on both and lands as a point. The four quadrants can be named—in the demo, the top-right one is "Worth doing properly": high effort, high value. The same batch of things listed in a table lies flat; dropped into a quadrant, it gains position—one glance tells who sits where.

**When to use it:** Weigh a pile of things on two dimensions and the trade-off often surfaces on its own: topic priority (effort × value), tool selection (cost × benefit), showing the team "why this one first" in one picture. In review meetings there's another use: treat the axes as a whiteboard and plot items together with the team—the plotting itself is the discussion. Throw the to-do list in, and "do it right away" and "drop it" sort themselves. My own topic trade-offs are plotted here (illustrative coordinates).

**When not to use it:** A third consideration breaks it—two dimensions are its ceiling. Too many items pile into a blob—nobody reads a twenty-point quadrant.

### User journey: the ups and downs of an experience

An experience laid out in stages with a score per step; the score's rise and fall is the experience's rise and fall. Good for usage retrospectives and designing a reader's path.

```mermaid
journey
    title Reading a long article
    section Discovery
      Spot the title on the timeline: 3: Reader
      Click through: 4: Reader
    section Reading
      Read the body: 5: Reader
      Hit a diagram: 5: Reader
      Tap a glossary link: 4: Reader
    section Wrap-up
      Read the closing notes: 5: Reader
      Share or bookmark: 4: Reader
```

**How to read it:** Rows are grouped into stages; each row is one action, followed by a score (0–10) and the role, and one row can carry several roles. When reading the scores joined into a curve, look for two positions first: the highest score tells you which moment to amplify; the lowest tells you what to fix next.

**When to use it:** An experience from start to finish, and how each step felt—a reader's path through an article, a service-design walkthrough, showing the team where exactly the user got annoyed: all of these lay out naturally as a journey. The subject isn't limited to software users—an audience leaving a talk, a customer completing a purchase all work. A reader's experience with this post runs roughly along this line (the scores are illustrative).

**When not to use it:** A flow with several roles on stage at once it can't express—use a swimlane flowchart.

### Class diagram: the roles in a system and their relations

An object-oriented structural view: which classes exist, what members they carry, how they depend on each other. Good for explaining software structure and modeling systems. The one below is the cast of this very migration.

```mermaid
classDiagram
    class Post {
        +String body
        +String lang
    }
    class rehypeMermaidBlock {
        <<rehype plugin>>
    }
    class MermaidLazy {
        +setupMermaidLazy()
        +mountPele()
    }
    class Pele {
        +render() String
        +mount() void
    }
    Post --> rehypeMermaidBlock : at build time
    rehypeMermaidBlock --> MermaidLazy : emits placeholder
    MermaidLazy --> Pele : calls render
    note for Pele "The open-source diagram engine from Obsidian"
```

**How to read it:** One box is one class: attributes on top, methods below, and the `+` before a member is UML's visibility mark (public); `-` is private.

Arrows between boxes are relations. The demo uses the lightest kind—the dependency arrow; UML has a whole heavier vocabulary—inheritance, composition, aggregation—for "who owns whom, who inherits from whom."

The small text hung beside a box is a note—the one on Pele in the demo is its origin.

**When to use it:** Which roles exist, what each carries, how they connect—explaining a system's static structure, or drawing the roles of a complex topic (concepts, institutions, stakeholders) as boxes and lines, all come within its reach. The demo above is this migration's architecture at a glance: a post gets marked by the rehype plugin at build time, a placeholder stays in the page, and when it scrolls into view MermaidLazy calls Pele to render. Before showing it to non-software readers, add one sentence: "boxes are roles, arrows are calls."

**When not to use it:** It draws static structure only—who calls whom when, how messages travel, how states change, it leaves entirely to sequence and state diagrams.

### State diagram: the life stages of a thing

A state-machine view: where it starts, which states it passes through, which events trigger transitions, where it ends. Good for anything with a lifecycle—like an article, from spark to archive.

```mermaid
stateDiagram-v2
    [*] --> Idea
    Idea --> Draft : start writing
    Draft --> Revision : reread
    Revision --> Draft : not satisfied
    Revision --> Ready : finalized
    Ready --> Published : build
    Published --> Archived : six months later
    Archived --> [*]
```

**How to read it:** Rounded boxes are states (the states an article can be in: idea, draft, revision…), arrows are transitions, and the words on an arrow are the triggering event; the solid dots mark start and end.

It's the closest cousin of the flowchart, and the easiest to confuse with it: a flowchart's box is "doing a thing," a state diagram's box is "being in a state"; the flowchart's diamond branch is, in the state diagram, the same state receiving different events and flowing to different places.

Pay attention to arrows that point backward—"not satisfied, back to draft" is a loop, and the loops are where the workflow most wants optimizing.

The small text beside a state is a note—handy for saying how a state is judged.

**When to use it:** Which states a thing passes through, and how it moves from one to the next—an article from idea to archive, an order from payment to delivered: lifecycles like that are its home turf. Before designing a process, list the states the thing goes through—edge cases (rejected, expired, rolled back) surface on their own. Using "article states" for the demo was deliberate: for a content creator, the content pipeline is the state machine closest to home.

**When not to use it:** If there's no clear notion of state and it's just steps in order, a flowchart is more natural. And it tracks exactly one object—several objects influencing each other with messages flying back and forth belongs to a sequence diagram.

### Git graph: a repository's commit and merge history

Branches, commits, and merges drawn as a picture. Good for explaining collaboration flows in tutorials, or showing in release notes how a change landed on the main branch. The one below is this migration's branch history, with routine commits omitted.

```mermaid
gitGraph
    commit id: "routine build"
    commit id: "dependency updates"
    branch dev/pele-diagrams
    checkout dev/pele-diagrams
    commit id: "Adopt Pele"
    commit id: "Theme adaptation"
    commit id: "Full-type verification"
    checkout main
    merge dev/pele-diagrams id: "Switch diagram engine"
```

**How to read it:** Each row is a branch, dots are commits, and horizontal position is order—follow the main line left to right and you've read the repository's story; where two lines come back together is a merge.

**When to use it:** "A line grows out, then flows back in"—the collaboration story is what it tells best: teaching Git workflows in tutorials (how branches open, how they merge), showing in release notes how a change landed on the trunk, explaining to a collaborator "why this one gets its own branch." It's also the entry point for explaining Git to non-technical readers: understand the picture first, and the commands get much easier. This site's convention—one branch per topic, merged after verification—is exactly what this diagram shows.

**When not to use it:** It promises no date or duration precision—the horizontal axis is order, not a calendar.

### Swimlane: a flow across roles

A flowchart with the "who's responsible" dimension added: each role gets its own lane, draws its own steps inside it, and the handoffs stand out at a glance.

```mermaid
swimlane-beta LR
    subgraph Writer
        draft[Draft] --> polish[Polish]
    end
    subgraph Editor
        review[Review]
    end
    subgraph Platform
        publish[Schedule publish]
    end
    polish --> review
    review -->|approved| publish
    review -->|sent back| draft
```

**How to read it:** The vertical strips are lanes, one per role; arrows still mean order, and the steps to watch are the ones that cross a lane—every crossing is a handoff.

**When to use it:** Any process where several people or systems each own a stretch. Where work stalls longest, where things bounce back and forth—the picture shows it faster than prose ever will.

**When not to use it:** A solo process from start to finish doesn't need lanes—a plain flowchart does the job.

### Sankey: where the quantities come from and go

The diagram for "flows": how a total splits apart and gathers back, with the width of each line carrying the amount.

```mermaid
sankey

Writing time,Article body,40
Writing time,Diagrams,15
Writing time,Research,10
Article body,Finished draft,40
Research,Finished draft,5
Research,Diagrams,5
Diagrams,Finished draft,15
```

**How to read it:** Each rectangle is a node, and the wider the line, the bigger the amount—follow it left to right to see where a total comes from and where it drains to. This is a true week of my writing time.

**When to use it:** "Where did the time go," "how is the budget split," "which pages does the traffic enter by and leave to"—any income, outflow, or allocation question.

**When not to use it:** Shares without a direction to them read better as a pie; and once nodes multiply, the lines tangle into spaghetti.

### Radar: scoring a few things on many dimensions

How do you compare a few things when each has strengths and weaknesses? Score each on the same set of dimensions, and you get a radar chart.

```mermaid
radar-beta
    title Two topic directions compared
    axis demand["Reader demand"], depth["Content depth"], ease["Ease of writing"], fresh["Freshness"]
    curve a["Direction A"]{4, 5, 3, 2}
    curve b["Direction B"]{3, 3, 4, 5}
    graticule polygon
    max 5
```

**How to read it:** Each point of the star is a dimension, and distance from the center is the score; each object closes into a shape—the shape is its "capability profile," and lopsidedness shows instantly.

**When to use it:** Comparing two or more things that were scored on several dimensions: tool selection, proposal comparisons, skill inventories.

**When not to use it:** Fewer than three dimensions can't close a shape; and if the reader only cares about one overall score, a single number beats a picture.

### Treemap: shares nested inside shares

```mermaid
treemap-beta
    "A week of time"
        "Writing"
            "Article body": 12
            "Diagrams": 6
        "Maintenance"
            "Comment replies": 3
            "Link fixes": 1
        "Learning"
            "Reading docs": 4
            "Studying examples": 2
```

**How to read it:** The whole rectangle is everything, and area is share; a big block cut into smaller blocks is a category split into subcategories—"writing took 18 hours, 6 of them diagrams" reads off at a glance.

**When to use it:** When the shares have more than one layer. A pie chart flattens one layer; a treemap nests as deep as the data goes—budgets, time, storage all fit.

**When not to use it:** When exact numbers matter—the eye reads area poorly; hand rankings to bars.

### Venn: the overlaps between sets

```mermaid
venn-beta
    title What's worth building
    set A["Desirable"]
    set B["Feasible"]
    set C["Viable"]
    union A,B["Attractive"]
    union A,C["Passion work"]
    union B,C["Grunt work"]
    union A,B,C["Worth building"]
```

**How to read it:** Each circle is a set, and where circles overlap is "counts as both"—locate your target in a region, and the thing has defined itself.

**When to use it:** Two or three sets that partly overlap and partly stand alone; the classic is "desirable × feasible × viable."

**When not to use it:** Past three sets the circles tangle into mush—a table does better.

### Ishikawa: causes laid out on a skeleton

A bad outcome usually has a pile of causes hanging behind it—a fishbone gives them a skeleton.

```mermaid
ishikawa-beta
    Nobody finishes the article
    Title
        Doesn't match the content
        Flat, no information
    Opening
        Too much runway
        Doesn't say what you get
    Body
        Paragraphs too long
        No diagrams
        No subheadings
    Reader
        Reading long posts on a phone
```

**How to read it:** The head is the problem to explain, each big bone is a category of causes, and the small branches on each bone are the specific ones—group first, then fill in details.

**When to use it:** Post-mortems of a bad result—the "why did this happen" question. A room full of scattered causes falls into place once hung on the skeleton.

**When not to use it:** When the causes chain into each other, one triggering the next, a fishbone can't hold the sequence—that's flowchart territory.

### Cynefin: read the situation first, pick the playbook second

```mermaid
cynefin-beta
    title Sorting the things on my plate
    clear
        "Weekly publishing schedule"
    complicated
        "Swap the diagram engine"
    complex
        "Picking next month's topics"
    chaotic
        "The site suddenly won't load"
    clear --> chaotic : "Overconfidence turns routine into incident"
    complex --> clear : "A pattern emerges and becomes process"
```

**How to read it:** Each domain is a kind of situation—"follow the procedure," "ask an expert," "try and see," "stop the bleeding first." The arrows are movement between situations: what looked like routine turns into an incident; what needed experimenting settles into a process.

**When to use it:** When a pile of problems needs sorting before you know which playbook to run—different domains call for completely different moves.

**When not to use it:** It sorts the situations; it doesn't hand you the answer. The actual solution still comes from other tools.

### Wardley map: the value chain and where it's drifting

```mermaid
wardley-beta
    title An indie blog's value chain

    anchor "Readers" [0.90, 0.95]

    component "Articles" [0.75, 0.75]
    component "Topic ideas" [0.45, 0.50]
    component "Material" [0.30, 0.60]
    component "Writing tools" [0.45, 0.30]
    component "Static hosting" [0.85, 0.15]

    "Readers" -> "Articles"
    "Articles" -> "Topic ideas"
    "Articles" -> "Material"
    "Topic ideas" -> "Material"
    "Articles" -> "Writing tools"
    "Writing tools" -> "Static hosting"

    evolve "Writing tools" 0.85
```

**How to read it:** Higher on the vertical axis means closer to the user's eyes; further right means more standardized, more purchasable. The lines are the value chain—follow them to see who props up whom. The dashed line marks a component drifting toward commodity, the way writing tools are being pulled right by AI.

**When to use it:** In planning, to see which link of the chain you're standing on and whether that link is about to be swallowed by a commodity—strategy talks, build-vs-buy calls.

**When not to use it:** Everyday content explanation doesn't need it; strip away the evolution angle and it's just an ordinary dependency diagram.

That's all twenty. Beyond these, Pele also supports organization charts, ER diagrams, and more—describe what you want to an AI and it can draw these too, using the same syntax.

## How to Pick a Diagram for Your Content

Twenty types in one pass—time to wrap up. This section has no new demos, only one point: **don't start from "which types can I draw"; start from "what do you want the reader to understand."** Before drawing, answer one question—which question does this diagram answer for the reader? Write that question down as a single sentence and pin it beside your draft; the diagram type is just the shape of that sentence's answer. Most of the time, once the question is written down, the diagram has already chosen itself.

Lay the common questions out, and most everyday diagram decisions fall into just these:

**"What are the steps of this thing?"** — Flowchart.

**"How do the messages travel back and forth, and between whom?"** — Sequence diagram; merge participants before drawing once they pile up.

**"How does this idea split up?"** — Mindmap; drop it the moment you need order or causality.

**"When did this happen?"** — Timeline, order not duration; switch to a Gantt chart when dependencies and parallel tracks appear.

**"How are the tasks scheduled, and how far along?"** — Gantt chart.

**"How much does each part take?"** — Pie chart, two or three big slices are enough; switch to bars when categories multiply.

**"How do the numbers compare, and where's the trend?"** — Bar and line charts; hand dense points and many series to a proper charting tool.

**"Which of these many things first?"** — Quadrant chart; retreat to a list when a third consideration arrives.

**"Where was this experience good or bad?"** — User journey; switch to a swimlane for several parallel roles.

**"Which roles live in the system?"** — Class diagram.

**"Which stage is this thing in?"** — State diagram; several objects interacting is sequence-diagram territory.

**"How did this change reach the repository?"** — Git graph.

**"Which stretch belongs to which role?"** — Swimlane; once handoffs multiply, it beats a flowchart.

**"Where does this quantity flow from and to?"** — Sankey.

**"Which of these things is stronger overall?"** — Radar; too few or too many dimensions distort it.

**"How do shares nest inside shares?"** — Treemap; a single layer belongs to a pie.

**"How do these things overlap?"** — Venn; past three sets it can't hold together.

**"What caused this bad outcome?"** — Ishikawa.

**"What kind of situation is this problem?"** — Cynefin.

**"Should this link be built or bought?"** — Wardley map.

There's a quick rule for choosing, and a small rule for reading: first find the direction (where does the information flow), then the legend (what do the colors and shapes each stand for), and finally check the values and units (the axis range, what the scores measure). Every "how to read it" paragraph in this chapter, taken apart, is those three things.

If you're still unsure, three fallback habits:

First, **write the list, then pick the diagram**. Put what you want to express into bullet points and look at their natural shape: steps point to flowcharts; hierarchy points to mindmaps; numbers point to comparisons; exactly two dimensions point to a quadrant. Most choosing struggles disappear once the content sits in black and white. And if the list won't come out, the content probably isn't thought through yet—what needs patching then is the thinking, not the diagram type.

Second, **one diagram answers one question**. A diagram that tries to show both a flow and its shares leaves the reader remembering neither; draw two diagrams and bridge them with prose. The twenty demos in this post each standing alone is this principle applied directly—each diagram answers exactly one question for me.

Third, **start with the simplest one**. If a flowchart tells the story, don't reach for a class diagram; if a timeline suffices, don't set up a Gantt. Readers have default readings for simple forms—an arrow is a direction, a circle is a node; the simpler it is, the less explaining it needs. This whole migration story never needed more than these twenty—and the ones readers actually revisit are the simplest few.

One last thing: picking up diagrams feels like "one more tool" at first, and with use, more like "one more way to check your thinking." Once a diagram is drawn, the missing links, the detours, the priorities that don't hold—they all surface on their own. That's the biggest gain from this round of catch-up—**a diagram is expression, and a thinking scaffold too.**

And this question list grows: beyond the twenty, Pele supports thirty-plus types, each answering some question of its own. Next time you meet a new type in the docs, first ask what question it answers for you, then decide whether it earns a place in your toolbox.

## Wrapping Up

For readers, this update means: better-looking diagrams, colors that blend with the site's own palette, seamless light/dark theming, and no more horizontal overflow on phones (over-wide diagrams reflow or sit inside a scrollable strip).

For me, it's one less thing to carry: **Obsidian and the blog finally show the same picture.** While writing, I no longer wonder "how will this look when pasted onto the blog"; on the maintenance side, a whole re-rendering routine is gone; and the dependencies got lighter too.

The update also came with an unplanned bonus: to run the full-coverage verification, I used all twenty types one by one—and this make-up "diagram course" may end up helping my daily content work as much as the engine switch itself.

If any diagram looks off while you browse, or there's a type you'd like to see that hasn't shown up on the site yet, tell me.

---

## Reference Links

- [Pele repository](https://github.com/obsidianmd/pele) — Obsidian's diagram engine, MIT license
- [Pele website](https://pele.run) — API, theming, and compatibility notes
- [Obsidian 1.15 changelog](https://obsidian.md/changelog/2026-11-02-desktop-v1.15.0/) — the official note on the engine switch
- [Mermaid documentation](https://mermaid.js.org) — syntax reference for every diagram type
- [The flowchart in the glossary article](https://cgartlab.com/posts/auto-glossary-term-linking/) — the site's only pre-existing diagram, now re-rendered by Pele
