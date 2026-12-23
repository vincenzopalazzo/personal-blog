---
title: 'Palazzo''s Log – Week of January 13-19, 2026: BOLT12 Tweaks and Privacy Ponderings in LDK-Node'
created: 2026-01-20
published: 2026-01-20
updated: 2026-01-20
tags:
  - 'Log'
---

Hey folks, Vincenzo here—your friendly neighborhood indie dev, hacking away at the edges of privacy and Lightning Network tech. If you're new to Palazzo's Log, this is where I spill the beans on my weekly adventures in code, crypto, and the indie life. Let's dive into last week, which was pretty low-key but focused on some BOLT12 work in ldk-node. As always, shoutout to Grok for being my AI sidekick in brainstorming—practical, privacy-respecting, and a real booster for iterating on ideas.

This log is styled a bit like my lnprototest series: breaking down the tech with code, challenges, and why it matters. Consider this part 1 of my BOLT12-focused entries—more on payer proofs coming soon.

## A Slice of Indie Dev Life

The week kicked off with those crisp winter mornings in Lugano—serene lakeside vibes keeping things grounded. I squeezed in a relaxed walk along the lake: about 3 km, nothing intense, just enough to clear the mind before diving into code. Indie life means total flexibility: no corporate BS, just deep dives into what excites me. But it comes with its quirks; I fine-tuned my setup for remote node testing to keep things seamless. On a lighter note, I used Grok to sketch some BOLT12 flow diagrams—quick and effective without extra tools. No major travel this time, just that sweet Lugano calm.

## What I Worked On: BOLT12 Tweaks in LDK-Node

The core focus was on Lightning Network goodies, especially in ldk-node—the mobile-friendly node built atop the Lightning Development Kit. I've been forking and contributing there to make it smoother for building private, lightweight apps.

On January 15, I opened issue #757: "Expose PaidBolt12Invoice in bindings after UniFFI 0.29+ upgrade". UniFFI powers the cross-language bindings (Rust to stuff like Kotlin or Swift), and bumping to 0.29+ unlocks better features. But the PaidBolt12Invoice type wasn't exposed yet. This is key for apps to directly access paid BOLT12 invoices—straightforward for proof-of-payment, though it requires careful privacy handling to avoid data leaks.

Then, on January 16, I dropped a draft [PR #733](https://github.com/lightningdevkit/ldk-node/pull/733): "[RFC] event: expose BOLT12 invoice in PaymentSuccessful for proof of payment". This proposes adding the BOLT12 invoice right into the PaymentSuccessful event, so devs can snag proofs without jumping through hoops. It's in RFC mode for feedback, but it simplifies integrations big time.

Here's a code snippet from the PR to show the vibe:

```rust
// Updated event struct
pub struct PaymentSuccessful {
    pub payment_id: PaymentId,
    pub payment_hash: PaymentHash,
    pub fee_paid_msat: Option<u64>,
    pub bolt12_invoice: Option<Bolt12Invoice>, // New field for the invoice
}

// Example usage in an app
match event {
    Event::PaymentSuccessful { bolt12_invoice, .. } => {
        if let Some(invoice) = bolt12_invoice {
            // Handle proof securely, e.g., hash for storage
            app.verify_and_store_proof(invoice);
        }
    }
    _ => {}
}
```
I tested this locally with a mock setup, making sure it doesn't trigger extra network calls. No direct action in my rust-lightning or c-lightning forks this week, and goose stayed quiet too. Quick side note: On Jan 13, I submitted a PR to graphql-flutter (#1515) fixing timeout handling in the query manager with a completer—keeps my cross-project contribs rolling.

No fresh LDK releases or big upstream moves this week that I synced. For the deets, hit up my GitHub: [ldk-node issue #757](https://github.com/lightningdevkit/ldk-node/issues/757), [PR #733](https://github.com/lightningdevkit/ldk-node/pull/733).

## Reflections: Balancing Exposure with Lightning's Privacy Ethos

This week's work hammered home some trade-offs. Exposing BOLT12 invoices directly eases development—no more clunky workarounds for proofs—but it's not a privacy win on its own; if apps mishandle it, metadata could slip out. I learned to emphasize docs on this: Suggest things like encrypted storage or partial parsing. Grok was clutch here, running hypotheticals on potential leaks—saved me time debugging.

Why push this? Lightning thrives on usable tools for real-world adoption, especially mobile, but we can't sacrifice sovereignty. These tweaks help build wallets where users own their data. It's classic indie dev: Small changes unlock bigger possibilities, always with privacy in mind.

## Next Week Teaser and Open Question

Looking ahead, I'm pushing to merge that ldk-node PR, sync my rust-lightning fork if needed, and finish another iteration of the payer proof BOLT12 proposal and reference implementation inside my rust-lightning. Plus, eyeing any upstream Lightning shifts.

What's your angle? How do you handle proof-of-payment privacy in your Lightning projects? Drop ideas in the comments or on X @PalazzoVincenzo. If this log sparked something, share it—let's keep Bitcoin indie and unstoppable.

---

*Originally published on [X](https://x.com/PalazzoVincenzo/status/2013577973060747590).*
