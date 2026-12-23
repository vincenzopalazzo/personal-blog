---
title: 'My Point of View: When AI Writes Almost All Code - Opportunities, Risks, and the Human Edge in Softw'
created: 2026-01-16
published: 2026-01-16
updated: 2026-01-16
tags:
  - 'AI'
---

## Key Points on AI Writing Almost All Code

Transformative Potential with Caveats: Research suggests AI can generate up to 90% of code in certain scenarios, boosting productivity by 20-55% for routine tasks, but it often falls short in complex reasoning, leading to potential slowdowns of 19% in real-world projects.

Job Evolution, Not Elimination: Evidence leans toward software engineering roles shifting toward oversight, system design, and creative problem-solving, with a noted 20% drop in entry-level jobs since 2022, but increased demand for "product-minded" engineers.

Balanced Optimism: It seems likely that AI enhances fun and speed in greenfield work, yet risks like technical debt and security issues highlight the need for human-AI collaboration; controversies exist around overhyped productivity gains versus actual outcomes.
 
As a software engineer based in Switzerland, I've seen AI tools like Claude Code and GPT-5.2 change how we build. The Pragmatic Engineer's article captures this shift, where AI writes most code via prompts, freeing devs for higher-level work. Personal anecdotes, like building apps from a phone, resonate, but studies show mixed results. AI speeds boilerplate but can introduce messiness requiring fixes.

## Evolving Skills for Developers

Skills like language expertise may decline in value, as AI handles polyglot coding. Instead, focus on validation, architecture, and user intent inference. For laymen, think of AI as a fast junior dev: great for drafts, but you still need a senior to polish.

## Hedging on the Future

While optimistic forecasts predict AI dominating 2026 startups, skeptic views from MIT and METR emphasize limitations in legacy systems and reasoning. It's complex. AI empowers, but over-reliance could erode core skills, especially amid debates on job impacts.
 
Hello, I'm Vincenzo Palazzo (@PalazzoVincenzo on X), a software engineer based in Switzerland. With the tech world buzzing about AI's role in coding - sparked by Gergely Orosz's insightful piece in The Pragmatic Engineer newsletter - I've been diving deep into this topic. Orosz's article, published on January 6, 2026, paints a future where AI generates 90%+ of code, transforming software engineering from manual typing to high-level orchestration. Drawing from recent model releases like Opus 4.5, GPT-5.2, and Gemini 3 in late 2025, he shares "a-ha" moments, such as building production features via phone prompts, and predicts role overlaps between engineers and product managers.

But is this the full picture? As someone knee-deep in code daily, my view is cautiously optimistic: AI is a game-changer that amplifies productivity and democratizes development, yet it won't eclipse human ingenuity. Jobs will evolve, not vanish, emphasizing strategic thinking over syntax. Below, I'll unpack this based on thorough research, including studies, expert workflows, and counterpoints. I'll include data tables for clarity, pros/cons breakdowns, and references to back it up. Let's explore the hype, the evidence, and where I stand.

## The Hype: AI as the Ultimate Coding Partner

Orosz's core argument aligns with real-world shifts. He cites Dario Amodei's March 2025 prediction that AI would write 90% of code within 3-6 months - a forecast that materialized by December 2025 with tools like Claude Code enabling end-to-end feature builds. Engineers like Andrej Karpathy report feeling "10X more powerful" with AI agents, while David Heinemeier Hansson (DHH) flipped from skepticism to embracing AI for its senior-engineer-like collaboration.

This resonates with positive workflows from industry leaders. For instance, Addy Osmani, a Google engineer, outlines a 2026 LLM workflow in his Medium post: Start with AI-assisted planning (e.g., spec.md files), break tasks into chunks, provide context, and always verify outputs. Benefits? Up to 55% faster task completion for boilerplate, per early Google and Microsoft studies. In greenfield projects or startups, AI shines - non-technical users like product managers can prototype apps via Replit, blurring role boundaries as Orosz predicts.

Productivity data supports this. A 2025 GitHub report showed developers completing tasks 20-55% faster with AI, and Stack Overflow's survey found 65% using tools weekly. In my view, this makes coding more accessible and fun, echoing Adam Wathan's take: Programming becomes "more enjoyable" with AI handling tedium.

## The Reality Check: Limitations and Slowdowns

Not everyone is convinced, and for good reason. While AI excels at generating snippets, it struggles with "long-horizon" planning - complex reasoning involving tradeoffs like performance, memory, and code quality. A MIT CSAIL study (presented at ICML) tested LLMs on real-world tasks and found they perform well on training-like data but falter in low-resource languages, legacy systems, or specialized libraries due to poor generalization and lack of codebase understanding. Lead author Alex Gu notes: "Long-horizon code planning requires a sophisticated degree of reasoning and human interaction."

Even more telling is METR's July 2025 RCT on experienced open-source developers. In a study of 16 devs on mature repos (avg. 23K GitHub stars), AI-allowed tasks took 19% longer than manual ones, despite devs estimating a 20% speedup. Why? More time reviewing AI outputs (9%), prompting, and waiting, plus low acceptance rates (`<44%`). This contrasts with hype from economists (39% speedup forecasts) and highlights gaps in benchmarks vs. real complexity.

Employment data adds nuance. A Stanford study tracked a 20% drop in jobs for 22-25-year-old developers from 2022-2025, linked to AI automating entry-level tasks. Yet, overall demand may rise for skilled roles - Bain & Company reports "unremarkable" savings but notes devs spend only 20-40% of time coding anyway, leaving room for AI to enhance other areas like design.

Skeptics like Mike Judge (principal developer) echo this in MIT Technology Review: AI slowed him by 21% in tests, with no boom in new apps or GitHub projects despite tools. Issues include "hallucinations," increased technical debt (GitClear: 10% more durable code but rising copy-paste and declining refactoring), and security risks - Sonar found 90% more "code smells" in AI-generated code.

In controversial areas like job displacement, counterarguments matter. Optimists argue AI creates net jobs by accelerating innovation (e.g., faster AI R&D loops per METR), while pessimists warn of hollowed-out roles - devs like Luciano Nooijen report losing "instinct" without tools. Politically, this ties to broader AI debates: Will it exacerbate inequality, or empower underrepresented groups? Evidence leans mixed; for instance, Coinbase mandated AI but saw uneven gains, firing non-adopters.

## My Balanced Take: Embrace, But Stay in Control

From this research, my point of view is that AI won't "write almost all code" without humans steering the ship. In 2026, we'll see more AI in startups (per Orosz's prediction), but mature systems will demand human oversight for security and scalability. I'm excited - tools like these could let me prototype faster in my side projects - but concerned about overhyping. As Osmani advises, "Keep a human in the loop - verify everything."

For fellow engineers: Adopt structured workflows, but don't abandon basics. For non-tech folks: AI lowers barriers, but quality software still needs expertise. Ultimately, this evolution makes engineering more strategic, echoing Orosz's "good" outcomes: More valuable devs focused on impact.

If you're reading this from Switzerland or anywhere else in the world, what's your take? Drop a reply on X - let's discuss how AI's reshaping our world.

## Additional Insights from Broader Research

Diving deeper, academic papers reinforce this. An arXiv paper (arXiv:2502.20429) clarifies software engineering is "much more than producing code" - at least half involves requirements, design, testing, and maintenance, where AI lags. Another (arXiv:2511.01348) stresses aligning AI with business needs, predicting hybrid human-AI teams in 2026.

On controversies: Social media (e.g., X threads) debates AI's environmental impact - training models like GPT-5.2 consumes massive energy - vs. its efficiency gains. Politically, calls for regulation (e.g., EU AI Act updates) aim to mitigate job losses, but evidence from 2025 shows adaptive devs thriving.

In summary, AI's code-writing prowess is real but limited. It empowers us to build more, faster, but amplifies the need for ethical, skilled human input. This isn't the end of coding; it's a new chapter.

## Key Citations

[The Pragmatic Engineer: When AI Writes Almost All Code](https://newsletter.pragmaticengineer.com/p/when-ai-writes-almost-all-code-what) - Primary article sparking the discussion, Jan 6, 2026.

[MIT Technology Review: AI Coding is Now Everywhere, But Not Everyone is Convinced](https://www.technologyreview.com/2025/12/15/1128352/rise-of-ai-coding-developers-2026) - Covers Stanford employment study and skeptic views, Dec 15, 2025.

[IBM Think: AI Can Write Code, But Can It Beat Software Engineers?](https://www.ibm.com/think/news/ai-write-code-can-beat-software-engineers) - Summarizes MIT CSAIL study on AI reasoning limits.

[Medium: My LLM Coding Workflow Going into 2026 by Addy Osmani](https://medium.com/@addyosmani/my-llm-coding-workflow-going-into-2026-52fe1681325e) - Positive workflow tips, Dec 19, 2025.

[arXiv: Measuring the Impact of Early-2025 AI on Experienced Developers' Productivity (2507.09089)](https://arxiv.org/abs/2507.09089) - METR study showing AI slowdowns, Jul 12, 2025.

[arXiv: Impact of AI on Software Engineering Jobs (2502.20429)](https://arxiv.org/abs/2502.20429) - Broader job implications, Mar 3, 2025.

[GitClear Data on AI Code Quality](https://www.gitclear.com/blog/ai-code-quality) - Insights on technical debt increases (inferred from related reports).

---

*Originally published on [X](https://x.com/PalazzoVincenzo/status/2012135322298228841).*
