---
title: "Obsidian's New Diagram Engine Pele: 20 Chart Types Explained"
published: 2026-12-20
description: "Obsidian 1.15 replaced Mermaid with its own diagram engine, Pele. A plain-English look at how this blog made the switch, plus 20 diagram types with everyday examples: flowchart, sequence, mindmap, Gantt, Sankey and more."
tags:
    - Site Update
    - Blog Development
draft: false
lang: en
toc: true
abbrlink: obsidian-pele-diagrams
---

> **AI Disclosure:** This article is based on the author's own experience, original draft, and judgment. The text was organized, rewritten, and proofread with assistance from DeepSeek Harness; the author is responsible for the final review. The diagram concepts and hands-on checks were the author's; for the code migration, DeepSeek Harness handled the implementation, with requirements, verification criteria, and final review from the author.

![Cover: Pele diagram engine chart types — a gallery of twelve diagram-type cards with a tall state-diagram rail on the far right](./_images/diagram-engine-cover-en.png)

## What Changed in This Update

The diagrams on this blog have a new way of being drawn. They now use Pele, the diagram engine built into Obsidian 1.15.

Three words first, in case they get in the way. A "blog" is my own personal website, where I post my articles. A "web page" is what you see when you open a page in a browser (Edge, Chrome, and the like). A "diagram" is a picture that shows numbers or relationships at a glance. None of that is required reading — just keep going and it will make sense.

Obsidian is a popular note-taking app, and it's where I write. After the switch, the diagrams on this blog look the same as the ones I see in Obsidian: same shapes, same colors, even the same warning when I make a typo.

Here is a small diagram, drawn with the new setup:

```mermaid
flowchart LR
    A["Type a few lines"] --> B["The page draws a diagram"]
    B --> C["Reader sees a picture"]
```

Changing the drawing tool is only half of this update. The other half is a chance to go through 20 of the diagrams people actually use. The names sound like a lot, but each one is easy once you've seen the picture and one everyday example.

Every diagram below is drawn on the spot by your browser, not a screenshot.

## Where the New Tool Came From: Obsidian Built Its Own Diagram Engine

Two names to start with: Obsidian, the note-taking app; and Mermaid, a tool that draws diagrams from text.

Mermaid is easy to use: type a few lines with arrows in a note, and it arranges them into a diagram — a flowchart, a timeline. Obsidian used it in the past.

On November 2, 2026, Obsidian 1.15 arrived. It replaced Mermaid with Pele, which Obsidian wrote from scratch, and made the source code public (open source). Anyone can read it or use it; you only have to follow a permissive license called MIT.

Why the switch? Think of Mermaid as a Swiss Army knife with every tool you could ask for. All those tools make it big, though, and hard to restyle; the results also never quite matched the app around them. Obsidian wanted drawing to feel instant and easy to change, so it made its own.

Pele is small and tidy. It doesn't bring a pile of extra parts; it's one file, about 260KB zipped — smaller than a typical phone photo. It draws more than 30 kinds of diagrams, and it's fast.

Most important: the colors are no longer decided by Pele. The page it sits on decides.

Think of it this way: Pele draws a clean black-and-white outline; the page supplies the paint. On the light theme, it's dark lines on white. Flip to dark mode, and it switches to light lines on a dark background right away.

## What Was Wrong with the Old Way

The old blog drew its diagrams ahead of time. When the site updated, every diagram was drawn and shipped along with the page. Like preparing and plating every dish before anyone has sat down at the table.

That had two problems.

First, colors had to be prepared twice. Once a diagram was drawn, its colors were fixed. But the blog has a light look and a dark look, so a second night version had to be drawn just to keep the colors consistent. Every color tweak meant changing both; after a while, some corners never quite matched.

Second, the page got heavier. Each diagram is a full picture; with a long article and many diagrams, a reader has to download all of them before seeing any. That's like carrying your whole wardrobe on a two-day trip.

Neither problem survives the new setup: a diagram is drawn only when the reader gets to it, and colors are handled by the page.

Getting my hands dirty, I hit a few small snags: some restyling tricks don't work here, some diagrams can't have a hyphen in their name, and some bits have to be in English. Small stuff; once you've tripped on one, you remember it.

## What Actually Changed

Three things, really.

First, the site no longer draws diagrams while publishing. It leaves a little placeholder slip with the few lines that describe the diagram. The page itself gets lighter, and if the drawing code ever fails, the reader still sees readable text instead of a blank space.

Second, the drawing waits until you get there. A tiny "supervisor" watches those placeholder slips. When a diagram is about to come into view — roughly 200 pixels before it appears — the supervisor picks up the brush and draws it on the spot. Opening an article no longer pays for diagrams further down the page.

Third, the colors come from the site. Background from the page background, lines from the text color, accents from the highlight color. Switch to dark mode, and the diagram changes with it. The old code that recolored every diagram on every theme switch is gone.

As a bonus, the install list got smaller by more than 1,100 lines, while the number of diagram types it can draw went up.

What I love most: how I write hasn't changed at all. I still open Obsidian, type a few lines, and paste them into the blog. Only now the two sides finally look the same.

## 20 Common Diagram Types, Each with an Everyday Example

Pele draws more than 30 kinds. These 20 are the ones that come up in daily work. Each gets one familiar situation as an example, and each picture is drawn live on the page, not screenshotted.

Honestly, after all these years in design and content, I could only draw two of them before this switch: the flowchart and the mind map. Designers have an occupational habit with charts: first check whether the layout and colors feel right; whether the structure makes sense comes later. For this article, I drew every type by hand to check it, and that turned into a bit of a chart lesson.

### Flowchart diagram

A flowchart is a recipe for getting something done: which step comes first, which comes next, and which way to turn at a fork. Boxes, diamonds and arrows string it together. Follow the arrows once and you've been through the whole thing.

The idea is more than a century old. In 1921, Frank and Lillian Gilbreth presented the "flow process chart" to the American Society of Mechanical Engineers, using boxes and arrows to record how a factory task got done. Programmers later borrowed it to sort out their own logic, and the flowchart spread from there.

In the picture, boxes are steps, diamonds are decisions, and words on an arrow say which way to go under which condition.

Take asking for leave: fill in a form, your teacher approves it; if it's more than three days, the department has to sign off too. That's the shape.

```mermaid
flowchart LR
    A["Fill in a leave form"] --> B["Teacher approves"]
    B --> C{"More than three days?"}
    C -- No --> E["Approved"]
    C -- Yes --> D["Department signs off"]
    D --> E
```

It's at its best when something has to be explained step by step: a tutorial, an approval process, a piece of software from the moment you click in to the moment you leave. Explaining a plan to a colleague who doesn't know the field often goes faster with one flowchart than with three paragraphs.

For two or three steps, skip the diagram — a plain list is simpler.

There's a less obvious use too: finding the bottleneck. Write "who is waiting on whom" on the arrows, and a simple task that somehow dragged on for two weeks shows its sticking point fast.

### Sequence diagram

A sequence diagram is about who says what to whom, and when: who speaks first, what comes back, and which step took forever.

Picture a call log. There is one vertical line for each participant, and time runs from top to bottom. Solid arrows are "I'm telling you something"; dashed arrows are "here's my reply."

It comes from a family of chart rules called UML (Unified Modeling Language). In the 1990s the software industry merged several drawing methods into one, so different teams would read the same picture the same way. The sequence diagram is the one for "who said what to whom, and when."

Take ordering takeout: I place the order, the app tells the restaurant, the restaurant accepts it and cooks, the app sends a rider. You can see each message in order.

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

Its specialty: Who spoke first? How did the messages go back and forth? Where did it get stuck?

An app asking a website for data, a message passed between departments, two systems failing to connect — all of these fit. Programmers also use it to trace bugs: two people look at the diagram, one line at a time — "the message I sent, did you get it?"

But when there are more than five or six participants, the picture becomes a crowd. Merge some roles, or split it into two diagrams.

When reading, follow one vertical line: when does it speak, and when does it stay quiet? You can see who is waiting on whom. That's often how a slow refund or a complaint that bounces around for weeks gets located.

### Mindmap diagram

A mind map looks like a tree: one topic in the middle, branches growing outward, and smaller twigs off the branches.

It comes from a way of taking notes that Tony Buzan popularized in the 1970s. The name sounds fancy; the practice is plain. Write down what comes to mind, in no order and at no size — just spread what's in your head onto the page.

Packing for a weekend trip? Split it into "documents", "clothes", and "things in your bag"; then run down the branches before heading out.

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

It fits anything with a main topic, a few blocks, and sub-blocks inside them: planning an article outline, sorting meeting notes, dividing a field into sections.

But if you need "first A, then B" or "A because of B", it isn't the right tool — use a flowchart or a state diagram. Also keep branch text short; a whole sentence in one branch blows the layout apart.

My favorite side effect: empty branches stare back at you and say, "this part isn't thought through." Checking against a blank branch is easier than checking against a list.

### Timeline diagram

A timeline is a line with dates on it; at each date you hang one or two events. Think of a clothesline where the laundry goes up in order.

It's one of the oldest kinds of chart. In 1765, Joseph Priestley arranged many people's lives along one chart, and the kind of "history at a glance" you see today grew out of that. A modern timeline is simpler: one axis, events by date, only order — not how long each event lasted.

A wedding, for example: March for the date and budget, May for the venue and photographer, September for invitations and a dress fitting, October for the rehearsal, then the day itself.

```mermaid
timeline
    title A wedding timeline
    March : Set the date and budget
    May : Book the venue and photographer
    September : Send invitations and fittings
    October : Rehearsal
    October : Wedding day
```

Year-in-review posts, project milestones, a tool's version history, a post-mortem of an incident — all common uses. For writers, it's the simplest chronicle format: pick a few milestones and let the prose carry the rest.

If events depend on one another or happen at the same time, use a Gantt chart. If one thing changes from state to state, use a state diagram.

Incident reviews get a calmer use: put only the facts on the line first, without deciding who is to blame. Once everyone agrees on what happened at which minute, the argument over causes shrinks.

### Gantt chart

A Gantt chart looks like a schedule lying on its side: each task is a bar, and its length is how long the task takes.

Henry Gantt designed and popularized it in the 1910s for factory scheduling; today it is the most common progress chart in project management. The horizontal axis is a calendar. Each task gets one bar, from start date to end date, so the whole calendar reads at a glance.

Home renovation is the classic case: demolition, plumbing and wiring, tiling, carpentry, painting, inspection — which comes first, what can run side by side, where are we now.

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

It's at its best for "how many steps, how long each, and in what order": a project schedule, a delivery plan you agree on with a partner, your own plan for the year. One schedule in a group chat lets each person check their own stretch, saving several rounds of back-and-forth.

But once there are dozens of tasks, or you need to know who is carrying three things this month, bring in a real project-management tool.

It has another benefit: it forces "sometime later" onto a real date. Many plans stay in someone's head because they never got a start date. The moment you have to fill in a start and a duration, the question of what comes first answers itself.

### Pie chart

A pie chart is just that: a whole pie cut into slices. Each slice's size is its share.

Pie, bar, and line charts all trace back to one person: William Playfair, one of the founders of statistical graphics. In 1786 he drew line and bar charts; in 1801 he drew a pie chart. The whole circle is everything; one wedge is one part. Slices usually run clockwise from the top; put the biggest slice first.

Where the money went this month is the most direct use: housing, food, transport, other — one slice each.

```mermaid
pie showData
    title Monthly household spending (illustrative)
    "Housing" : 45
    "Food" : 25
    "Transport" : 12
    "Other" : 18
```

It's the right picture for "how much of the whole does each part take" — where the money went, where the time went.

But you need numbers first: to review where your time went, keep a log for a week or two. Otherwise there is nothing to slice.

If there are more than five or six categories, if several slices are about the same size, or if you want to compare two wholes, bars read better.

### Bar and line charts (xychart)

A bar chart is like stacking each month's income into a pile of coins; you see which pile is taller at a glance. A line chart is like joining your weight readings from the scale over time: did it go up, or down?

The same chart can hold both. In this small shop's year, the bars are this year and the line is the same month last year:

```mermaid
xychart-beta
    title "Monthly shop revenue (illustrative)"
    x-axis ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"]
    y-axis "Revenue (thousands)" 0 --> 60
    bar [22,25,28,32,35,41,48,46,40,38,52,58]
    line [20,23,26,30,33,37,43,41,36,35,47,52]
```

It fits "which of these numbers is bigger?" and "how does one number change over time": year-in-review posts, comparing a few sets of numbers, one metric over time. For people who don't write code, it may be the lowest-effort "proper data chart": list the numbers in order and the picture appears, with colors that follow the site.

One thing to check first: does the vertical axis start at 0? If it doesn't, the bars exaggerate tiny differences. It's like measuring height with a ruler that starts at 1.5 metres; 1.52 m and 1.55 m suddenly look far apart.

If you have more than a dozen data points, or need scatter plots or stacked bars, take it to a proper charting tool, export an image, and paste that in.

### Quadrant chart

A quadrant chart is a sheet of paper with a cross drawn on it: one thing on the horizontal axis, one on the vertical. Each item gets a score on both and lands in one of the four quarters.

It comes from a common management habit: put a pile of choices on two dimensions. A table is flat; a quadrant gives things a position — who is near whom, who is off in a corner.

What to do this weekend? Horizontal axis: how much effort. Vertical axis: how much fun. Movies land top-left (easy and fun); hiking top-right (hard but fun); deep cleaning bottom-right (tiring and no fun); cooking something new lands near the middle right.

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

Weigh a pile of things on two measures and the trade-off often shows itself: is this topic worth doing (effort × value), which tool to buy (cost × convenience), how to explain to the team "why this one first." For content people it's the most practical trade-off tool: drop the to-do list in, and "do it now" and "leave it for later" separate on their own.

But add a third criterion and it stops working — two dimensions is its ceiling; too many items and the dots pile into a blob.

It also works in a review meeting: use the chart as a whiteboard, place each item in front of the team, and talk while placing. The placing is the discussion.

### User journey map

A user journey map breaks an experience into stages and gives each step a score, then joins the scores into a line. Where the line rises and where it dips, you see which part felt good and which felt awful.

It comes from service design and "experience mapping," which became common in the 1990s. It doesn't order steps; it groups the experience into stages. Each row is one action, followed by a score from 0 to 10 and the person doing it.

Getting a document at a public office: take a number, wait, hand in the papers, be told one is missing, come back and collect the document. The score drops where the problem is.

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

It's for "an experience from start to finish, and how each step felt": how a reader finds, opens, and finishes an article; a service walkthrough; telling the team exactly where the user got upset. It doesn't have to be about software users — an audience after a talk or a customer after a purchase can be mapped the same way.

If several roles each have their own line, a swimlane diagram is clearer.

Read the curve by finding two points: the highest score is the step worth keeping; the lowest tells you what to fix next. The scores are subjective, but having to give one forces you to take a position on each step.

### UML class diagram

A class diagram is a programmer's relationship chart: what kinds of roles a system has, what each one carries and does, and how they relate.

It comes from UML, the shared drawing language from earlier. In the 1990s, as the software industry wrote more programs in an "object-oriented" style, the class diagram became a standard way to draw them. Each box is one kind of role: attributes on top (a name, a title), what it can do below; a line between boxes means the two are related.

The classic little example is a library: readers, books, and borrowing records. A reader borrows a book, and that leaves a record; each book has a matching record.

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

If something can be put as "which roles exist, what each carries, who relates to whom," this is the tool. Software structure, sure — but also a complicated system from the real world. Before showing it to a non-programmer, add one line: "boxes are roles, arrows mean they're related."

It only draws static relationships: who is whose what. Who calls whom and when, how messages travel, how things change state — those go to sequence and state diagrams.

### State diagram

A state diagram shows which "states" a thing moves through, and what makes it go from one to another.

It grew out of state machines that engineers studied in the 1950s. In 1987, David Harel proposed a way to draw complex systems as states and transitions, called Statecharts; it later became part of UML too. Rounded boxes are states, arrows are changes, and the words on an arrow name the trigger.

A delivery parcel is the clearest case: ordered, picked up, in transit, out for delivery, then signed for — or sent back.

```mermaid
stateDiagram-v2
    direction LR
    [*] --> Ordered
    Ordered --> PickedUp : Courier collects
    PickedUp --> InTransit : Leaves the depot
    InTransit --> OutForDelivery : Reaches local office
    OutForDelivery --> Delivered : Signed for
    OutForDelivery --> Returned : Refused
    Returned --> [*]
    Delivered --> [*]
```

It fits the "life" of one thing: an article from idea to draft to published to archived; an order from placed to complete; a feature from testing to launch.

If there's no clear notion of "state" and it's just a few steps in order, a flowchart is more natural.

It's most easily confused with a flowchart; one sentence settles it: a flowchart's box is "doing something", a state diagram's box is "being in a state." Look for arrows that point backward — refused, returned, timed out, rejected. Those loops are usually where the process needs the most repair.

### Git graph

A Git graph is for "changing something together": each person opens their own line from the main line, makes their changes, and joins it back.

Git is a tool that records the history of changes. It was created in 2005 by Linus Torvalds to manage program code. A Git graph draws the process as several lines: each row is a branch, each dot is a save, and where two lines join is a merge.

It's like two people editing the same document: each goes off from the original version, makes their edits, and finally the edits come back together. Who changed what, and when it all joined, is right there in the picture.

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

Its specialty is the story of "a line going out and coming back in": a Git tutorial, release notes showing how a change reached the official version, an explanation to a collaborator of "why this needed its own line."

It doesn't record dates or durations — the horizontal axis means order, not a calendar.

It's also a friendly way to explain version control to non-technical people: understand how two lines split and come together first, then learn the commands.

### Swimlane diagram

A swimlane diagram is a flowchart with one extra question: who is doing this? Divide the page into strips, one per role; each role's steps stay in their own strip. It looks like lanes in a swimming pool, which is where the name comes from.

The earliest form goes back to multi-column process charts in the 1940s. Later, business process modeling and UML activity diagrams adopted the idea, and the name stuck.

A hospital visit is a good one: the patient registers and waits in one lane; the doctor examines and writes orders in another; the cashier takes payment in a third. Where an arrow crosses lanes, two people are handing something over.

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

Whenever several people or departments each own a stretch of the process, use it. Who is waiting longest, which step keeps getting sent back — follow the arrows that cross lanes, and it's faster than reading paragraphs.

If one person does the whole thing from start to finish, skip the lanes; a plain flowchart is enough.

### Sankey diagram

A Sankey diagram is a river that splits: an amount of money or time flows out from upstream and divides into streams; the wider the line, the more flows that way.

It's named after Henry Sankey. In 1898 he drew a chart with lines of different widths showing where the energy in a steam engine went. Later the form was used widely for energy, budgets, and traffic flows.

Take a month's income: rent, food, savings, transport each take a share; the food stream splits again into groceries and eating out.

```mermaid
sankey

Income,Rent,40
Income,Food,25
Income,Savings,20
Income,Transport,15
Food,Groceries,15
Food,Dining out,10
```

Where did the money go? Where did the time go? Which pages do visitors come from, and where do they leave to? — for any "from where, to where" question, a Sankey is the most direct picture.

If you only need "how much of each" with no flow, a pie is simpler. If there are too many nodes, the lines tangle and nothing is readable.

### Radar chart

A radar chart is like a "five-sided ability profile" for a few objects: spokes radiate from the center, one per aspect; the higher the score, the farther out the dot. Join the dots and you get a shape. Weak spots and strengths show at a glance.

The earliest trace goes back to 1877, when the German statistician Georg von Mayr used a star-shaped chart. It later became popular for quality management and multi-dimensional comparison, also called a spider or star chart.

Picking a phone, for example: value, battery, camera, screen, feel — give each a score and draw a loop for each phone. Different shapes suit different people.

```mermaid
radar-beta
    title Two phones compared
    axis price["Value"], battery["Battery"], camera["Camera"], screen["Screen"], feel["Feel"]
    curve a["Model A"]{5, 4, 3, 4, 4}
    curve b["Model B"]{3, 5, 5, 3, 3}
    graticule polygon
    max 5
```

Whenever you need to compare two or more objects on several aspects at once, it's the most direct tool: choosing a tool, comparing proposals, taking stock of skills.

But with only two or three aspects there's no shape to close; and if the reader only cares about one overall score, a number is clearer.

It's also better for finding weak spots than for adding up a total: two phones with the same total can have completely different shapes.

### Treemap chart

A treemap cuts a big sheet of paper into rectangles. The whole sheet is everything; the bigger the rectangle, the bigger the share. A large rectangle can be cut into smaller ones for subcategories.

Ben Shneiderman proposed it in 1992 as a way to show "a layer inside a layer" with area.

Take a month's spending: first housing, food, transport, other; then housing splits into rent and utilities, food into groceries and eating out. To find the biggest expense, look for the biggest block.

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

Whenever a big category has smaller categories inside, a treemap works: a budget, time, phone storage.

It's not good for exact numbers — the eye is not good at comparing areas. For "which is bigger," bars are more accurate.

### Venn diagram

A Venn diagram is a few circles overlapping. Each circle is a group; where circles overlap is "both"; the small area where all the circles overlap is "all three."

John Venn introduced it in 1880; earlier, similar pictures were called Euler diagrams.

Choosing a major, for example: one circle for "what I want to study," one for "what I can get into," one for "what leads to a job." The overlap of all three is what deserves a closer look.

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

Venn diagrams are handy when two or three things overlap and each also has something of its own. A classic: draw "want to," "can do," and "should do" as three circles; what sits in all three deserves action.

But with more than three sets, the circles turn into a mess — a table is better.

There's another benefit: give the "one-circle-only" regions a name. "Want to study" alone may be a passing interest; "can get into" alone may make for miserable years. Name each region, and the three circles turn from a drawing into a decision.

### Ishikawa (fishbone) diagram

An Ishikawa diagram looks like a fish skeleton: the head is the problem; a few big bones are the broad categories of causes; smaller bones carry the specific causes.

石川馨 popularized it in the 1960s, which is why it's also called an Ishikawa diagram. The basic idea reaches back to quality-management practice in the 1920s.

"Always late in the morning": causes can go under four big bones — alarm, commute, getting ready, weather — then list the small causes on each.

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

It's for asking "why did this bad thing happen?" A room full of people talking over each other's causes falls into place once they're hung on the skeleton.

But if the causes form a chain — A leads to B, which leads to C — a fishbone can't hold the sequence; use a flowchart.

### Cynefin framework

Cynefin is a chart that helps you first tell what kind of problem you're facing. Some things just follow the procedure; some need an expert; some you can only try and see; some need the bleeding stopped first. Sort it into the wrong bucket and the effort is wasted.

Dave Snowden proposed it in 1999 during knowledge-management research at IBM. It has four areas, four kinds of situation...

Around the house: change a light bulb — follow the instructions. A leaking pipe — call a plumber. Renovating a room — feel your way one step at a time. A pipe bursts — shut off the main valve first.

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

When a pile of problems leaves you unsure which playbook to use, sort them first: should a new project start with research or a prototype? A long-running team argument — call in an expert, or just give it a try? Should an outage get the same process as a routine release? The answer depends on which area it lands in.

But it only helps you recognize the situation; it doesn't give you the answer. What to do still comes from other tools.

What it really protects against is forcing one method onto everything. Many arguments are really two problems in different areas.

### Wardley map

A Wardley map is like an "evolution map of an industry." It breaks a thing into components and lays them out along two directions: vertically, higher means closer to ordinary users and more visible; horizontally, further right means more standardized and easier to buy. Lines show who needs whom; a dashed line means a component is moving toward the standardized end.

Simon Wardley introduced it in 2005, while working at Fotango.

Take three meals a day: cooking at home, meal kits, delivery. Further right means closer to "just pay and it's solved."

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

It's usually used in planning: see which link of the chain you're on, and whether that link might one day become cheap and easy to buy. Should a writing tool be something you keep tuning or a service you buy? Should topic selection be your job or AI's? If something is moving from "do it yourself" to "buy it," is it still worth investing in?

For everyday illustration in an article, it isn't needed. Without the line pointing right, it's just an ordinary dependency diagram.

Put the other way, it helps you decide what is worth doing yourself for the long haul. The part being pushed toward the standardized end usually doesn't need more effort; the part close to you that nobody else can replace is worth keeping.

## How to Pick the Right Diagram

Twenty kinds is a lot. Picking one starts with a single question: what do I want the reader to understand?

If you want to say "first this, then that," the answer is probably a flowchart. If you want to say "who is waiting on whom," it's probably a sequence diagram. Many people can't pick a diagram because they haven't yet decided what they're saying — not because they don't know enough diagrams.

Three small rules.

First, list what you want to say. See what shape it naturally takes: steps point to flowchart; layers inside layers point to a mind map; numbers raise the question of comparison; two criteria suggest a quadrant. If you can't list it, the content isn't ready; what's missing is a thought, not a chart.

Second, one diagram, one job. Explain both a process and a proportion in one picture and the reader remembers neither. Split it into two, and connect them with one sentence.

Third, use the simplest diagram that works. If a flowchart will do, skip the class diagram; if a timeline is enough, skip the Gantt chart. Readers already know how to read boxes and arrows; the simpler the shape, the less explanation it needs.

Reading a chart also has an order: where does it flow, what do the colors and shapes mean, and finally — check the scale and the units.

## Wrapping Up

For readers, what changed is this: diagrams look better, their colors match the site, they switch with light and dark mode, and a too-wide diagram no longer runs off a phone screen.

For me, the change is more concrete. I still open Obsidian, write a few lines, and paste the article into the blog — only now I don't worry about whether it will change shape on the way. The code that recolored every diagram is gone, and the site is a little lighter.

And one thing I didn't expect: to test all 20 diagrams, I — someone who could only draw flowcharts and mind maps — drew every one by hand, and got a bit of a chart education in the process. That may help my writing as much as the new engine itself.

Drawing a diagram is not only for explaining to others; it often catches what I've missed myself. If any diagram looks wrong on a page, or there's a type you haven't seen and want to, tell me.

---

## Reference Links

- [Pele repository](https://github.com/obsidianmd/pele) — Obsidian's diagram engine, MIT license
- [Pele website](https://pele.run) — API, theming, and compatibility notes
- [Obsidian 1.15 changelog](https://obsidian.md/changelog/2026-11-02-desktop-v1.15.0/) — the official note on the engine switch
- [Mermaid documentation](https://mermaid.js.org) — syntax reference for every diagram type
- [The flowchart in the glossary article](https://cgartlab.com/posts/auto-glossary-term-linking/) — the site's only pre-existing diagram, now re-rendered by Pele
