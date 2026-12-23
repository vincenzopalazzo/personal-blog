---
title: 'Inkling-2-Mini vs Qwen3.8-27B Uncensored, measured on DGX Spark'
image: '/ai/inkling-2-mini-vs-qwen3-8-27b-dgx-spark/cover.jpg'
created: 2026-11-21
published: 2026-11-21
updated: 2026-11-21
tags:
  - 'AI'
---

I sat two reasoning models on a pair of DGX Sparks (GB10) and ran the same prompts through both. Temperature 0, streaming, localhost, so the network isn't in the numbers. One Spark served Qwen3.8-27B-Uncensored-NVFP4 with SGLang. The other served Inkling-2-Mini with official vLLM. Both advertised 262,144 context. 21 November 2026.

The speed gap is real. So is Qwen's habit of thinking until the token budget is gone.

## Decode

Median of three runs, short prompt, 1,024 completion tokens:

- Inkling-2-Mini: 33.918 tok/s. Time to first token 0.2042 s. It spent 231 tokens thinking, then wrote 793 tokens of content. The first visible word landed at 6.9598 s.
- Qwen3.8-27B Uncensored: 15.291 tok/s. Time to first token 0.2918 s. Content tokens: 0. All three runs stayed in the thinking channel until the cap.

![Decode speed](/ai/inkling-2-mini-vs-qwen3-8-27b-dgx-spark/inline-1.jpg)

A follow-up on Qwen without forcing the cap open (counting from 1 to 1,200, max_tokens=1,536) did emit content once, at 25.404 tok/s (1,438 content tokens). The next two identical temperature-0 runs burned the whole budget on reasoning again and wrote nothing. Inkling, every official run: 231 thinking tokens, then content, same shape.

## Prefill

I measured time to first token on long prompts (~8k, ~32k, ~128k), with a unique salt at the start of each prompt so prefix cache wouldn't flatter a repeat. Prefill tok/s is prompt tokens divided by that first-token time.

![Prefill speed](/ai/inkling-2-mini-vs-qwen3-8-27b-dgx-spark/inline-2.jpg)

The first 8k run was cold on both machines (829.336 tok/s for Inkling, 543.009 for Qwen). The second 8k was much faster (2,422.917 and 1,208.631). I would not treat that first 8k as the steady rate.

At 32k, the median was 2,258.592 tok/s for Inkling (TTFT 14.1633 s) and 1,040.574 tok/s for Qwen (TTFT 30.9101 s). At 128k, a single run each, neither OOM'd and both finished under ten minutes: Inkling 2,019.645 tok/s in 63.3953 s (128,036 prompt tokens); Qwen 776.580 tok/s in 164.8098 s (127,988 prompt tokens). That's about 2.2× at 32k and about 2.6× at 128k, Inkling ahead.

## Concurrency

Same writing prompt, 256 tokens per request, 1, 4, and 8 in parallel. Aggregate tok/s is total completion tokens over wall clock. No errors.

![Concurrent throughput](/ai/inkling-2-mini-vs-qwen3-8-27b-dgx-spark/inline-3.jpg)

- 1 request: Inkling 34.655 tok/s, Qwen 14.937
- 4 in parallel: 79.012 vs 63.420
- 8 in parallel: 143.781 vs 113.348

Inkling is faster at every n. Qwen scales further off its slower single-stream baseline (about 7.6× at 8-wide, versus about 4.1× for Inkling).

## Quality, and the overthinking problem

Ten prompts: five numeric word problems with checkable answers, two Python functions I ran through local tests, one JSON extract, one tool-call JSON, one short Italian explanation. Pass or fail only. Inkling at reasoning_effort=low, and again at high. Qwen with its default thinking and a 2,048-token cap.

![Quality set](/ai/inkling-2-mini-vs-qwen3-8-27b-dgx-spark/inline-4.jpg)

Inkling: 10/10 at low, 10/10 at high. High effort did not change the score. It only thought longer (merge-intervals went from 137 reasoning tokens to 1,113).

Qwen: 9/10. The miss was merge-intervals. finish_reason=length after 118.3254 s, 2,048 completion tokens, 2,050 reasoning tokens, empty content. The model never left the thinking channel, so there was nothing to test.

I retried the same prompt with max_tokens=8,192. It finished, passed all six tests — and only after 4,004 reasoning tokens and 236.9173 s. The first content token arrived at 231.0277 s. So it can solve it. You just have to leave it enough room to think, and then some.

If you are running Qwen like this, I would not rely on ignore_eos for a long generation, and I would not assume a 2,048 cap is enough for a coding task.

## RAM pressure, as measured

These boxes have 121.69 GiB of unified memory. nvidia-smi on GB10 does not report board memory in the summary table, so I used process allocations plus host MemAvailable.

On the Qwen Spark, process GPU memory went from 107.74 GiB at the start to 111.03 GiB after long context (peak 113,695 MiB). During the 32k prefill, host RAM available dropped to 0.94 GiB, with a few gigabytes of swap in use. It still completed 128k. There is not a lot of headroom left on that box.

On the Inkling Spark, process GPU memory went from 105.74 GiB to 106.47 GiB and then stayed put. Host RAM available stayed around 8 GiB. During the 128k prefill, Qwen's GPU was at 74 °C and 66.11 W; Inkling's was at 70 °C and 25.66 W. Both at 96% util.

## What I would not claim

Ten prompts is a sniff test, not a leaderboard. The 128k prefill is a single run per model. The two 8k runs disagree because the first one is warmup. Decode medians use a 1,024-token ignore_eos protocol that happened to keep Qwen inside the think channel, so that 15.291 tok/s is real generation speed, but it is not "1,024 tokens of essay." The 25.404 content tok/s figure is a follow-up, and I could not repeat it on the next two runs. This is also not a like-for-like engine or quantization study: I measured the two stacks as they were served that evening, NVFP4 SGLang on one side, official vLLM on the other.

## A question

If you have these two on a Spark: are you also seeing Qwen spend the entire max_tokens budget thinking, and never write the answer? How are you capping reasoning models so the reply actually shows up?

---

*Originally published on [X](https://x.com/PalazzoVincenzo/status/2124229097047851135).*
