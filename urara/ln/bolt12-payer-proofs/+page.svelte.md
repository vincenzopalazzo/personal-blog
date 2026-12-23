---
title: 'Introducing BOLT 12 Payer Proofs: Proving Your Lightning Payments Without Revealing Everything'
created: 2026-01-05
published: 2026-01-05
updated: 2026-01-05
tags:
  - 'Lightning Network'
---

If you've worked with the Lightning Network, you know it's a marvel of efficiency for Bitcoin payments—fast, cheap, and scalable. But there's a nagging issue: proving you made a payment. Sure, you can show a preimage as proof that someone paid an invoice, but how do you convincingly demonstrate that you were the payer, without leaking sensitive details like the exact amount or payment description? Enter BOLT 12 Payer Proofs, a proposed extension to the Lightning specs that's designed to solve this with cryptographic elegance.

In this post, I'll break down what payer proofs are, why they matter, and how they work under the hood. We'll assume you're familiar with Lightning basics like invoices, preimages, and public-key crypto, but I'll explain the BOLT 12 specifics step by step. By the end, you'll see how this feature could transform use cases from merchant receipts to privacy-preserving audits. Let's dive in.

## The Problem: "You Paid, But How Do You Prove It?"

In the current Lightning ecosystem, payments revolve around invoices. A recipient generates a BOLT 11 or BOLT 12 invoice with a payment hash, and the payer fulfills it by routing an HTLC (Hashed Time-Locked Contract) through the network, revealing the preimage upon success. The preimage proves the payment happened, it's the "receipt" in Lightning terms.

But here's the catch: that preimage doesn't tie back to you as the payer. Anyone who sees it can claim they paid the invoice. Worse, in BOLT 12 (which improves on BOLT 11 with features like offers and blinded paths), invoices are dynamic and often contain private details. Sharing the full invoice to prove payment could expose things like the exact amount, a sensitive description (e.g., "therapy session"), or even metadata about the recipient.

This creates real-world headaches:

Merchants and refunds: How does a customer prove they bought something without revealing too much?

Expense reports: Employees need to show they paid for travel without handing over full invoices.

Disputes: In a legal or arbitration scenario, you might need to prove payment selectively, hiding irrelevant details.

Privacy: Publicly attesting to a payment (e.g., for a subscription) shouldn't force you to dox the full context.

Existing workarounds, like custom-signed receipts from recipients, are clunky and require extra trust or coordination. Payer proofs aim to standardize a way for payers to generate verifiable proofs directly from the invoice and payment data.

The proposal comes from a [pull request to the Lightning specs](https://github.com/lightning/bolts/pull/1295) ([PR #1295](https://github.com/lightning/bolts/pull/1295)), titled "BOLT 12: first draft of payer proofs." It's still in draft, but there's a proof-of-concept implementation in Lightning Development Kit (LDK), which we'll reference for examples.

## High-Level Solution: Cryptographic Proofs with Selective Disclosure

Payer proofs build on BOLT 12's invoice structure. BOLT 12 invoices are encoded as TLV (Type-Length-Value) streams, essentially a flexible list of key-value pairs like amount, description, and payment hash. These are signed by the recipient to ensure authenticity.

A payer proof is a compact, shareable artifact that includes:

The payment preimage (proving the payment settled).

A subset of the invoice's TLV fields (what you choose to reveal).

Cryptographic commitments (via Merkle trees) to the hidden parts.

Signatures tying it all together.

The key innovation is selective disclosure: you can prove specific facts (e.g., "I paid this merchant at least 10,000 sats") without revealing others (e.g., the exact amount was 15,000 sats). This is powered by Merkle trees, which allow efficient proofs of inclusion without the full dataset.

At a glance, the proof combines:

Recipient's invoice signature: Proves the invoice is authentic.

Payer's signature: Proves you authorized and made the payment.

Preimage: Proves settlement.

The result is encoded in a new bech32-like format with the prefix "lnp" (Lightning Network Proof), making it easy to share via QR codes or text.

## Diving into the Cryptography: Merkle Trees and Selective Disclosure

Let's get technical. BOLT 12 invoices are a stream of TLV records, each with a type (e.g., 1 for amount), length, and value. To create a payer proof, we treat this stream as leaves in a Merkle tree; a binary tree where each non-leaf node is the hash of its children.

### Building the Merkle Tree

Leaves: Each TLV record becomes a leaf, hashed with a domain separator to prevent collisions.

Tree Construction: Leaves are paired and hashed up to a single root (the Merkle root). If there's an odd number of leaves, the last one is duplicated or handled specially.

Omitted Fields: For hidden TLVs, we use a special "omitted_tlvs" marker in the proof. This marker indicates ranges of hidden fields, and the proof includes Merkle branches proving their hashes contribute to the root.

The payer chooses which TLVs to reveal. For hidden ones:

The proof includes the Merkle paths (branches) from those hidden leaves to the root.

Verifiers can recompute the root using revealed leaves and provided branches, confirming everything matches the signed invoice.

This is similar to how Bitcoin's Merkle proofs work for SPV wallets, but applied to invoice fields.

### The Three Signatures (or Proofs)

Invoice Signature: The recipient signs the entire TLV stream (as in standard BOLT 12). This binds all fields together.

Payer Signature: You sign a message that includes the Merkle root, preimage, and any additional context (e.g., a nonce for uniqueness). This proves you know the preimage and endorse the (possibly partial) invoice.

Preimage as Proof-of-Payment: Revealing the preimage inherently proves the HTLC resolved, as only successful payments yield it.

### Encoding: "lnp" Bech32 Strings

Proofs are serialized into a bech32-encoded string starting with "lnp1". This includes:

Revealed TLVs.

Omitted markers with Merkle branches.

Signatures and preimage.

It's compact, often shorter than the original invoice, and verifiable offline.

## Conceptual Code Example

Using LDK's POC as inspiration, here's how you might create and verify a proof in Rust-like pseudocode. (Note: This is illustrative; check the actual LDK impl for details.)

```rust
// Assuming we have an Invoice struct with TLV fields
use lightning::payer_proofs::{PayerProofBuilder, PayerProof};

// Creating a proof
let invoice = fetch_invoice(); // BOLT 12 invoice
let preimage = pay_invoice(&invoice)?; // Pay and get preimage

let mut builder = PayerProofBuilder::new(invoice, preimage)
    .reveal_field(FieldType::Amount)  // Show the amount
    .reveal_field(FieldType::Description)  // Show what it was for
    .hide_field(FieldType::Metadata);  // Hide sensitive notes

let proof = builder.sign(my_private_key)?; // Sign with your key
let encoded = proof.encode_bech32(); // "lnp1q..." string

// Verifying a proof
let received_proof = PayerProof::decode_bech32(encoded)?;
if !received_proof.verify() {
    return Err("Invalid proof");
}

// Access revealed fields
let amount = received_proof.get_revealed(FieldType::Amount)?;
assert!(amount >= 10000); // Prove at least 10k sats paid

// Even without full invoice, verify Merkle root matches signatures
assert!(received_proof.merkle_root_valid());
```
In the builder:

reveal_field includes the TLV in the proof plaintext.

hide_field computes Merkle branches for omission.

Verification reconstructs the tree: it hashes revealed leaves, combines with branches, and checks against the signed root.

This API makes selective disclosure intuitive—pick what to show, and the crypto handles the rest.

## Use Cases: Where Payer Proofs Shine

Payer proofs aren't just theoretical; they unlock practical applications:

Proof of Purchase/Receipts: A merchant can require a proof for refunds or warranties. The payer reveals the description ("1x Widget") and amount, hiding personal notes.

Expense Reporting and Accounting: Employees submit proofs to HR, revealing vendor and category but hiding exact details if needed. Auditors verify without full access.

Dispute Resolution: In a mediation scenario, selectively reveal fields like timestamp or amount to prove payment timing, without exposing the full context.

Subscription Verification: Prove you've paid for a service (e.g., "Premium Member") without revealing how much or when exactly, useful for zero-knowledge attestations.

Privacy-Preserving Payment Attestations: In DeFi or social apps, prove you've donated to a cause without doxxing the amount. Or in gaming, prove you've bought an item without revealing your full transaction history.

These cases benefit from the privacy angle: you control disclosure, reducing data leakage.

## Privacy Implications: What You Reveal vs. What Stays Hidden

Payer proofs are a privacy win, but they're not magic. What you reveal is explicit—e.g., showing the description leaks that string. Hidden fields are protected by hashes: a verifier knows something was there but not what.

Potential gotchas:

Inference Attacks: If you hide the amount but reveal it's to a known expensive merchant, someone might guess the ballpark.

Linkability: Sharing multiple proofs from the same payer key could link them. Use fresh keys or blinded paths for anonymity.

Recipient Cooperation: Proofs rely on the original invoice signature, so malicious recipients could generate fake invoices (but payers sign only real ones).

Overall, it's a step up from sharing full invoices, aligning with Lightning's privacy ethos via blinded paths and onion routing.

## Current Status and Next Steps

As of now, payer proofs are in draft form via [PR #1295](https://github.com/lightning/bolts/pull/1295). The spec outlines the Merkle construction, encoding, and verification rules, but it's open for feedback—especially on edge cases like handling variable-length TLVs or integration with blinded paths.

LDK is leading with a POC: their PayerProofBuilder and PayerProof types demonstrate the builder pattern for selective disclosure, complete with Merkle reconstruction for verifiers. If you're implementing a Lightning node, check it out for inspiration.

If this excites you, join the discussion on the Lightning-dev mailing list or the PR. Features like this could make Lightning even more user-friendly, bridging the gap to mainstream adoption.

In summary, payer proofs give you control over your payment history—prove what you need, hide what you don't. It's a small but powerful addition to BOLT 12, and I'm eager to see it land.

---

*Originally published on [X](https://x.com/PalazzoVincenzo/status/2008178728187375896).*
