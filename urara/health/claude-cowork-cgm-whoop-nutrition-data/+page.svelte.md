---
title: 'How I Used Claude Cowork to Cross-Reference My CGM, WHOOP, and 8 Years of Nutrition Data'
image: '/health/claude-cowork-cgm-whoop-nutrition-data/cover.jpg'
created: 2026-03-14
published: 2026-03-14
updated: 2026-03-14
tags:
  - 'Health'
---

At 2 AM on a Friday night, I was sitting at my desk unable to sleep. I'd been tossing the idea around in my head for a while — maybe I should try intermittent fasting, maybe skip breakfast to deal with this constant feeling of fullness. I mentioned this to Claude, my AI assistant running in Cowork mode on my desktop.

Its response was immediate: "You have 38% hypoglycemia with readings as low as 45 mg/dL every morning. Skipping breakfast with these numbers could be dangerous."

It was right. And it knew this because, over the course of a single session, it had analyzed 12,830 glucose readings from my CGM, 393 recovery cycles from my WHOOP strap, and 52 nutritional programs spanning 8 years of work with my sports nutritionist. Not by looking at a dashboard. By running Python scripts on the raw data, cross-referencing multiple sources, and connecting dots that no single app or wearable could connect on its own.

This is the story of how that happened.

---

## The Problem: Too Much Data, No Cross-Reference

I've been working with a sports nutritionist since 2017. Every 6-8 weeks I get a new program — a PDF with my updated diet plan, training split, and body composition measurements. After 8 years, that's 52 programs sitting in numbered folders on my computer.

I also wear a continuous glucose monitor (CGM) and a WHOOP strap. The CGM records my blood sugar every 5 minutes, 24/7. WHOOP tracks my heart rate variability (HRV), resting heart rate, sleep stages, recovery score, and workout strain.

Each of these tools is great in isolation. The CGM app shows me glucose trends. WHOOP gives me a daily recovery score. My nutritionist's PDFs tell me what I'm eating and taking.

But none of them talk to each other. And the most important insights live in the gaps between them.

---

## Building an AI That Understands My Health History

Claude Cowork is Anthropic's desktop tool that gives Claude access to your files and the ability to run code. Think of it as having a data scientist sitting next to you who can read your documents, write Python scripts, and maintain a running memory of everything discussed.

The first thing I did was build a custom "skill" — a set of instructions and scripts that teach Claude how to handle my specific data. The skill includes four Python scripts:

- **extract_programs.py** — Parses all 52 Italian-language nutrition PDFs using pdfplumber, extracting weight, body fat percentage, lean mass, and meal plans
- **calc_macros.py** — Takes each program's diet plan and calculates daily calories and macronutrients using a built-in Italian food database, differentiating between training days and rest days
- **generate_report.py** — Produces an HTML report with interactive Chart.js visualizations
- **memory.py** — Maintains a persistent JSON file that tracks decisions, notes, and action items between sessions

The skill format (a SKILL.md file with YAML metadata and markdown instructions) is an open standard. It works in Claude Cowork, Claude Code, and even Goose, Block's open-source AI agent. Write it once, use it everywhere.

When I tell Claude "analizza i miei programmi" (analyze my programs), it recognizes the trigger words in the skill description, loads the full instructions, and runs the pipeline end-to-end. From 52 PDFs to a structured timeline of my entire health history in under a minute.

---

## The CGM Revelation: 38% Hypoglycemia

In March 2026, I uploaded my CGM data export — a ZIP file containing 12,830 glucose readings across two sensor periods (September-October 2025 and March 2026).

Claude wrote a custom analysis script, split the data by period, and produced a comparison that stopped me in my tracks.

**September-October 2025:**
- Average glucose: 100 mg/dL
- Time in range (70-140): 98.8%
- Hypoglycemia (`<70` mg/dL): 0.1%

**March 2026:**
- Average glucose: 72 mg/dL
- Time in range: 61.9%
- Hypoglycemia: 38.1%
- Minimum recorded: 45 mg/dL

My glucose had dropped 28 mg/dL on average, and more than a third of my readings were now in the hypoglycemic range. The hourly breakdown was even more alarming: from 4 AM to 11 AM, my average glucose was 59-63 mg/dL, with 90%+ of readings below 70. I was spending every morning in hypoglycemia.

The causes? Claude cross-referenced the CGM data with my current nutrition program: an aggressive cutting diet with very low carbohydrates on rest days. My liver was running out of glycogen overnight, and by morning there was nothing left to maintain blood sugar.

No glucose app would have told me this. The CGM just shows a line going down. Claude connected it to the specific caloric deficit and the macronutrient split from my nutritionist's PDF.

It also generated a professional 4-page PDF report for my nutritionist — with period comparison tables, daily glucose traces, hourly pattern charts, and a color-coded table marking every hour of the day as HYPOGLYCEMIA / Low / Normal. That report took Claude about 90 seconds to generate from scratch using ReportLab and matplotlib. It would have taken me hours in Excel, if I even knew where to start.

---

## Historical Pattern Analysis: 52 Programs Tell a Story

Before the CGM data even came in, Claude had already mapped my entire nutrition and training history across 52 programs. It built a timeline showing how my diet phases evolved — cutting, maintenance, bulking — and how my body composition changed across each one.

One finding was particularly useful: Claude detected a gap in my current program compared to historical patterns. A specific protective supplement I'd always taken in previous similar phases was missing from my current one. Nine weeks without it. This wasn't something my nutritionist or I had explicitly noticed — it emerged from the pattern analysis across years of data.

Claude also traced my decisions to their context. When I asked about a specific change I'd made a few months earlier, it initially flagged it incorrectly. I corrected it — the reason was different from what the data suggested. Claude updated every reference across the analysis report, the Notion page, and its persistent memory. That kind of contextual correction, propagated everywhere, is something spreadsheets simply can't do.

---

## The WHOOP Crash: Recovery at 1%

Then I uploaded my WHOOP data — 393 physiological cycles, 639 workouts, 435 sleep records.

Claude built another analysis pipeline and found something I hadn't connected: a complete physiological crash on March 12-13.

| Date | Recovery | HRV | Resting HR |
|------|----------|-----|------------|
| March 3 | 91% | 75 ms | 43 bpm |
| March 7 | 58% | 61 ms | 46 bpm |
| March 10 | 73% | 67 ms | 44 bpm |
| **March 12** | **1%** | **37 ms** | **54 bpm** |
| **March 13** | **7%** | **54 ms** | **55 bpm** |

My HRV had dropped 50% in 10 days. My resting heart rate had jumped 12 bpm. My skin temperature was rising. These were two of the worst recovery days I'd ever recorded.

But here's what made the analysis powerful: Claude didn't just flag the numbers. It asked *why*.

---

## The Missing Piece: Padel

By scanning 639 workout records, Claude identified that I normally play padel 3-4 times per week — 73 sessions total in my WHOOP history. It's my primary form of intense cardio and, as the data showed, my main circadian rhythm regulator.

My last padel session was March 7. From March 8 to 14: zero sessions. Seven days without my main physical outlet.

Claude correlated this with the sleep data and found the smoking gun: my sleep onset had been drifting later all month — from 00:07 on March 3 to 02:27 on March 13. Sleep consistency had dropped to 56% (target is above 75%). The duration was fine (8+ hours), the efficiency was fine (88-93%), but I was falling asleep later and later every night.

The conclusion was clear: **three things converged simultaneously.** An aggressive cutting diet causing overnight hypoglycemia (CGM), the removal of my primary exercise and circadian regulator (WHOOP workout data), and general accumulated fatigue from weeks of hard dieting. No single data source showed the full picture. The crash only became visible when all three were overlaid.

---

## What Claude Actually Did (Technically)

This wasn't a chatbot summarizing my data. Here's what actually happened in one session:

1. **PDF extraction** — Ran pdfplumber on 52 Italian-language PDFs, parsing tables and meal plans into structured JSON
2. **Macro enrichment** — Calculated daily calories and macros for each program using a custom Italian food database, handling training vs rest day splits
3. **CGM analysis** — Loaded 12,830 CSV rows, computed Time in Range, hourly glucose patterns, hypoglycemic episodes, estimated HbA1c, and generated matplotlib charts
4. **WHOOP analysis** — Processed 393 cycles for recovery/HRV/RHR trends, 639 workouts for activity patterns, 435 sleep records for onset/consistency analysis
5. **Cross-correlation** — Connected padel frequency to sleep quality, glucose patterns to dietary macros, recovery trends to exercise gaps
6. **PDF report generation** — Built a 4-page clinical-grade PDF with ReportLab for my nutritionist, with color-coded tables and comparison charts
7. **Notion sync** — Updated a Notion page via MCP (Model Context Protocol) with the full analysis, keeping a living document I can reference anytime
8. **Persistent memory** — Maintained a JSON file tracking 22 action items and 10 clinical notes, so the next session picks up where this one left off

All of this ran locally on my machine. My health data never left my computer — Claude Cowork executes in a sandboxed VM with access to my selected folder.

One detail worth highlighting: the persistent memory. Claude maintains a JSON file in my project folder that tracks action items (blood tests to schedule, things to discuss with my nutritionist), clinical notes (corrections I've made, contextual details about past decisions), and decisions with their reasoning. When I open a new session days later, Claude reads this memory first and picks up exactly where we left off. It's like having a health analyst who takes meticulous notes and never forgets a conversation.

---

## The Decisions That Came Out of It

Based on the integrated analysis, I made several decisions that same night:

- **Adjusted my nutrition plan** — Timeline analysis confirmed it was the right moment to make changes based on historical patterns
- **Rejected intermittent fasting** — The CGM data made it obvious that skipping breakfast with 38% morning hypoglycemia was a terrible idea
- **Prioritized resuming padel** — The WHOOP data showed it was the single biggest lever for sleep, recovery, and circadian regulation
- **Generated a clean CGM report** — A professional PDF to bring to my nutritionist, stripped of personal context — just the data, charts, and tables he needs to adjust my next program

---

## Why This Matters Beyond My Specific Case

The quantified self community has been collecting data for years — Oura rings, WHOOP straps, CGMs, Apple Watches, food trackers. The hardware is incredible. The software ecosystem is fragmented.

Each app gives you a vertical slice of your health. Glucose trends here. Sleep stages there. Workout strain somewhere else. The insights that matter most — the ones that actually change your behavior — live in the horizontal connections between these data sources.

AI agents like Claude Cowork can be that horizontal layer. Not as a replacement for medical professionals, but as a data integration tool that turns your scattered health exports into a coherent narrative.

The skill I built is reusable. The SKILL.md format is an open standard. The scripts work with standard CSV exports from CGM apps and WHOOP. Anyone with similar data could adapt this workflow to their own health stack.

And the bar for creating a skill is low. The SKILL.md file is just markdown with a YAML header that tells the AI when to activate it and how to use the supporting scripts. You don't need to be a developer — if you can describe your workflow in plain language and have some data files, Claude can help you build the skill itself.

---

## What's Next

I'm seeing my nutritionist this weekend. For the first time, I'm walking in with a cross-referenced analysis that covers not just the diet plan he gave me, but how my body actually responded to it — measured in glucose readings, recovery scores, HRV trends, and sleep architecture.

The data was always there. It was sitting in folders, in app dashboards, in CSV exports. What was missing was something that could read all of it at once, remember the context from session to session, and say: "Your HRV crashed 50% in 10 days, your glucose is hypoglycemic 38% of the time, you haven't done your main exercise in a week, and your carb intake on rest days is too low to sustain overnight blood sugar. These are all connected."

No single wearable does that. No app does that. But an AI agent with access to your files and the ability to run code? That does.

---

*Originally published on [X](https://x.com/PalazzoVincenzo/status/2032796504360996911).*
