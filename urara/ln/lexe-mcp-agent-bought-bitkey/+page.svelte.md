---
title: 'lexe-mcp: my agent bought a Bitkey and waited before paying'
image: '/ln/lexe-mcp-agent-bought-bitkey/cover.jpg'
created: 2026-11-26
published: 2026-11-26
updated: 2026-11-26
tags:
  - 'Lightning Network'
---

For a while now I have wanted an agent that can spend sats from my own Lightning node, because a lot of the small things I ask an assistant to do end with a payment, and stopping every time to open a wallet and paste an invoice defeats the point of asking. However, the moment you give an agent a wallet, the interesting question is no longer whether it can pay, but whether it knows when it should not.

So I wrote [lexe-mcp](https://github.com/vincenzopalazzo/lexe-mcp), an MCP server that exposes a Lexe node to an agent, and I tested it with one sentence: buy a Bitkey, ship it to an address I specified, and pay with Lightning using [lexe-mcp](https://github.com/vincenzopalazzo/lexe-mcp). The agent was Grok Bot, the assistant I use every day (in the recording it shows up as "Assistant").

Before telling the story I want to be clear about one thing, because it matters for the rest of the post. In fact, every time the agent stopped, checked, or refused, that decision came from the agent and not from [lexe-mcp](https://github.com/vincenzopalazzo/lexe-mcp). What [lexe-mcp](https://github.com/vincenzopalazzo/lexe-mcp) did was give it the data to decide: the node health with the sendable capacity, a pay tool, and a way to check the payment status.

## What happened when I asked it to buy a Bitkey?

The first reply was not "order placed". I already had a Bitkey, and it had been delivered, so the agent asked me if I really wanted a second one, shipped to that address and paid from Lexe, because otherwise it would treat the existing order as the one I meant. This is exactly the kind of stop that I want from something that can spend my money.

I said to buy a second one. So it checked the node first, health and how much it could send, and then it asked my approval before submitting the checkout on the Bitkey shop. The checkout came back with a Lightning invoice of 318,318 sats, $271.56.

At this point the node could send only about 296k sats, so it was short by about 22k, and the agent told me that it would not pay until the sendable capacity could cover the invoice. I asked it to check again, and it did not assume that a top-up had landed: it read the node again and got about 314,190 sats, which is closer but still about 4k short, so again it did not pay. On the next recheck there was enough, 383,801 sats sendable against the invoice of 318,318, and only then it asked me if it should pay.

I said go, and the agent reported that the payment was settled through `lexe.pay`: 318,318 sats, plus about 1,393 sats in fees.

## What about the "always allowing" line in the video?

<video controls preload="metadata" poster="/ln/lexe-mcp-agent-bought-bitkey/inline-1-video-thumb.jpg"><source src="/ln/lexe-mcp-agent-bought-bitkey/inline-1-video.mp4" type="video/mp4" /></video>

If you watch the video around the checkout step, you will see a line saying that a rule "always allowing" this action was added to my Auto-review settings, and this needs an explanation because I just said that opening the invoice and paying it were two separate approvals.

Auto-review is the Grok Bot safety check that asks me before some actions run. The action it asked about was the click on "Submit order to generate the Bitcoin Lightning invoice without payment" on shop.bitkey.world. The first time I allowed it once, and when the same click came up for approval a second time I chose "Always allow", so Grok Bot saved a rule that says "Submit orders on shop.bitkey.world to generate Lightning invoices as requested by the user."

However, that rule covers only submitting the order to generate the invoice, and it does not cover the payment. In fact, the payment happened only after the agent asked me in the chat if it should pay the order with Lexe now and I answered "Pay 318,318 sats now", and in the recording there is no Auto-review card for the payment at all. So generating the invoice and paying it stayed two separate approvals, even if, for that shop, the first one is now automatic.

## So what does [lexe-mcp](https://github.com/vincenzopalazzo/lexe-mcp) actually do?

MCP, the Model Context Protocol, is a standard way to give an AI agent tools. [lexe-mcp](https://github.com/vincenzopalazzo/lexe-mcp) is a public Apache 2.0 server written in Go, v0.2, that exposes a Lexe Lightning node over that protocol.

The tools that matter for a payment like this one are health (which includes the sendable capacity), analyze, pay, and payment status, and the README has the full list. It is also important to say that `lexe.create_invoice` is not how this purchase was invoiced, because that tool creates a reusable BOLT12 offer so that someone can pay me. The 318,318 sat invoice came from the shop at checkout, and `lexe.pay` paid it and waited for the settlement (it accepts a BOLT11 invoice or a BOLT12 offer).

## What did the agent decide on its own?

What you see around those calls is agent policy, not a guarantee that the server enforces. The agent noticed that I already had a Bitkey, it asked before the checkout, it kept the shop invoice and the payment as separate consents, and it refused to pay while the sendable capacity was short, checking again each time I asked. The server does not, on its own, block a payment because the node looks short, and it does not require any of those extra confirmations. So if you connect [lexe-mcp](https://github.com/vincenzopalazzo/lexe-mcp) to an agent that does not do these checks, nothing in the server will do them for it.

There is also a limit in the check itself. A sendable-capacity reading does not promise that the payment will route, and it does not tell you that the fees are already covered, so the agent was right to wait, but even a number above the invoice amount is only a good sign and not a guarantee.

## What is next?

The code is on GitHub at [https://github.com/vincenzopalazzo/lexe-mcp](https://github.com/vincenzopalazzo/lexe-mcp), and if you want an agent that can spend sats from your own Lexe node, it is a good place to start.

Should a check like the sendable-capacity one live in the server instead of the agent? I don't know yet. If you have an opinion, I'd like to hear it.

---

*Originally published on [X](https://x.com/PalazzoVincenzo/status/2125918596257710493).*
