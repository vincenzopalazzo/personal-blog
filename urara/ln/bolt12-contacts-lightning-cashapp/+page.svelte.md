---
title: 'Making Lightning Feel Like CashApp: Introducing Bolt 12 Contacts'
created: 2025-12-12
published: 2025-12-12
updated: 2025-12-12
tags:
  - 'Lightning Network'
---

Hey there, Lightning enthusiasts! If you've ever used apps like Venmo or Cash App, you know how seamless it feels to send money to friends. You tap a contact, send cash, and they instantly know it's from you—maybe even with a fun note. But in the Lightning Network, payments can feel a bit anonymous. Sure, you can zap sats to someone, but the recipient might not know it's you who sent it, and replying or refunding isn't always straightforward.

Enter bLIP-0042: Bolt 12 Contacts, a clever upgrade to Bolt 12 (Lightning's "static invoice" system). It lets you tie payments to your contacts list, making Lightning wallets act more like those fiat apps. No more guessing who paid you—it's automatic, private, and even recoverable from your wallet seed. Let's break it down simply, step by step, with some diagrams to make it visual.

## What's Bolt 12, Anyway?

Bolt 12 is like a reusable Lightning "address." Instead of generating a new invoice every time (like in Bolt 11), you share a static offer (e.g., via QR code or link). The payer sends an invoice request over Lightning, gets a custom invoice back, and pays. It's efficient for recurring stuff, like paying a friend or merchant repeatedly.

But Bolt 12 alone doesn't handle "contacts." That's where bLIP-0042 comes in—it adds optional fields to invoice requests so payments can reveal sender info securely.

## The Problem: Anonymous Zaps in a Social World

Imagine you're at a party and slip a $5 bill into your friend's pocket anonymously. Cool prank, but not great for real payments—they won't know to thank you or send money back easily.

In Lightning today:

Payments are pseudonymous by design (great for privacy!).

But for friends/contacts, this sucks: the recipient sees sats arrive but not who sent them.

Refunding or replying requires manual sharing of invoices or addresses every time.

Fiat apps solve this with built-in contacts. bLIP-0042 brings that to Lightning, optionally, without sacrificing privacy.

## How Bolt 12 Contacts Work: A Simple Breakdown

bLIP-0042 adds a few new fields to the invoice request (the message you send to fetch an invoice from someone's offer). These fields let you "sign" the payment with contact info. Here's the flow:

You Add a Contact: When you add a friend's Bolt 12 offer to your wallet's contacts list, your wallet generates (or derives) a unique contact secret—a 32-byte code tied to you and them.

Sending a Payment: When paying a contact:Include the contact secret in your invoice request.

Optionally add your own Bolt 12 offer (or BIP 353 name, like a silent disco handle) so they can pay you back easily.

Sign it all to prove it's really you.

Recipient Side: When they get your invoice request:They check if the contact secret matches one in their contacts list.

If yes: "Hey, this is from Alice!"

If not: They can auto-add you as a contact (using your shared offer or BIP 353 name) and pay you back later without asking.

Privacy Twist: This is optional—you only include it for contacts. Strangers won't see it, keeping things anonymous.

## Visual Diagram: Payment Flow

Here's a simple flowchart of how a payment works with contacts:

![Bolt 12 Contacts payment flow](/ln/bolt12-contacts-lightning-cashapp/inline-1.jpg)


## The Magic of Deterministic Secrets

One cool part: If both you and your friend use single, seed-derived Bolt 12 offers (common in wallets like Phoenix), the contact secret is generated automatically using math (ECDH + hash). No manual exchange needed!

You: Have Offer A (from your seed).

Friend: Has Offer B.

Secret = Hash(Your private key * Friend's public key).

This means:

Both sides compute the same secret independently.

If you both add each other at the same time? No conflicts—secrets sync up.

Lose your phone? Restore from seed, and contacts (with secrets) come back.

## Visual Diagram: Secret Derivation


![Deterministic contact secret derivation](/ln/bolt12-contacts-lightning-cashapp/inline-2.jpg)


## Why This Matters: Better UX Without Losing Lightning's Soul

Feels Familiar: Payments to friends now show "From: Bob" in your wallet history, just like fiat apps.

Easy Refunds/Replies: Recipients get your offer automatically, so they can zap back without chatting.

Privacy-First: Only for contacts you choose. No global IDs leaked.

Seed Recovery: Deterministic secrets mean your contacts list survives wallet restores.

No Extra Chats: No more "Hey, send me your LN address" texts.

This isn't mandatory—it's an opt-in extension to Bolt 12. Wallets like Phoenix and Lightning-KMP are already prototyping it (check the refs in the bLIP doc).

## Potential Downsides and Fixes

Size Limits: If your offer is too big (`>300` bytes), it suggests using a BIP 353 name instead (shorter, signed for proof).

Security: Signatures prevent fakes, and secrets are unique per pair to avoid collisions.

Adoption: Needs wallet support, but it's backward-compatible with plain Bolt 12.

## Wrapping Up

bLIP-0042 turns Lightning into a social payment network without the creepy tracking of big fintech. It's a small tweak with big UX wins—imagine zapping sats to friends as easily as liking a tweet. If you're a dev, dive into the [full spec on GitHub](https://github.com/t-bast/blips/blob/deterministic-contact-payer-key/blip-0042.md) and build it into your wallet!

What do you think? Drop a comment or zap me if this helped. ⚡

References: Original bLIP by Bastien Teinturier; implementations in Lightning-KMP and Phoenix.

---

*Originally published on [X](https://x.com/PalazzoVincenzo/status/1999366362196766810).*
