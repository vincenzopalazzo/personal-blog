---
title: 'We Are Making the Same Mistake Again'
image: '/ln/we-are-making-the-same-mistake-again/cover.jpg'
created: 2026-08-09
published: 2026-08-09
updated: 2026-08-09
tags:
  - 'Lightning Network'
---

Looking back, one of the early mistakes of the Lightning Network was exposing too much complexity to the user. Managing channels, rebalancing, waiting for gossip - and after all that effort the payments still often failed.

We spent years fighting that. Now we claim to be in the “payments just work” era. But that only holds if Lightning is treated as the common layer.

We are making the same mistake again. Services still advertise “Powered by Spark” or “Powered by Ark”. The user does not care. The brand of the plumbing is noise.

Imagine sending a wire transfer across the world and having to worry about which protocol the other bank speaks. Banking would be a joke. Nobody would use it. That is still Bitcoin for too many people: too many terms, too many silos, not enough abstraction.

Bolt12 is the closest thing we have to an IBAN or account number for Bitcoin. As bitcoiners we often fail to grasp it because it is too simple to explain.

## What an offer actually is

An offer (the `lno1…` string) is a static, reusable payment request that lives natively on the Lightning Network. You publish it once - on a website, a Nostr profile, a tip jar, a printed QR at a coffee shop, or a mining pool page.

The payer’s wallet requests a fresh invoice over onion messages, receives one that can use blinded paths for privacy, and pays. No more single-use BOLT11 invoices that expire. No LNURL server that has to stay online. Just the common layer.

Wallets can turn these offers into a real contact list. Save an offer under a name once and pay that person or service with a single tap,  no more asking for a fresh invoice. You can attach a short message. This is formalized in bLIP-42. BIP-353 lets the same offer live behind a simple human-readable name, and payer proofs give the sender a verifiable receipt they can share without extra servers.

This unlocks use cases that were painful or impossible before:

Static donation and tip addresses that never expire  

Contact lists for friends, family, and regular merchants  

Native recurring payments and subscriptions  

Merchant point-of-sale with a single unchanging QR code  

Mining pool payouts (OCEAN has been running this in production)  

Self-custodial social tips and zaps without extra servers  

Cleaner refunds and independently verifiable payer proofs  

## Why this matters right now

A few days ago Boltz went offline indefinitely after sustained AI-assisted attacks. Wallets and users that depended on it for Lightning access or swaps suddenly found themselves without Lightning. We were back to asking “#whenlightning” and looking at Liquid again.

That disruption is exactly what a solid common language prevents.

I already have a plan: Bolt12 as the unified language.

Whether the liquidity underneath comes from classic channels, an LSP, Spark, Ark, or whatever comes next, the user only ever needs the offer (or the human-readable name that points to it). The brand of the plumbing is irrelevant.

Hide the complexity. Make payments just work.

Pretty straightforward, right?

---

*Originally published on [X](https://x.com/PalazzoVincenzo/status/2086546644057645227).*
