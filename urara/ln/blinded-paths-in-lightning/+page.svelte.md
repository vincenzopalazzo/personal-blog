---
title: 'Blinded Paths in Lightning: A Deep Dive into Recipient Privacy'
image: '/ln/blinded-paths-in-lightning/cover.jpg'
created: 2026-01-21
published: 2026-01-21
updated: 2026-01-21
tags:
  - 'Lightning Network'
---

It is not important who you are, but what you do, and sometimes, in the Lightning Network, it's important that nobody knows who you are at all.

That's where blinded paths come in. I've been diving deep into the BOLT specifications lately, and I want to share what I've learned about one of the most interesting privacy features in Lightning: route blinding. If you've heard the terms "blinded path" and "blinded payment path" thrown around and wondered what the difference is (or what they even mean), this post is for you.

Let's get started 🔒

## The Problem: Privacy in Lightning

In normal Lightning routing, the sender knows the entire path to the recipient. This means:

The sender learns the recipient's node ID

The sender learns which channels the recipient uses

The sender can potentially correlate payments across time

This is... not great for privacy, right? If I'm a merchant accepting Lightning payments, I might not want every customer to know exactly which node I'm running and which channels I have. Blinded paths solve this by hiding the final portion of a route from the sender.

## What is a Blinded Path?

The core idea is beautifully simple: the recipient creates a path to themselves and "blinds" it cryptographically. Let me show you with an example.

Let's say Alice wants to pay Dave, but Dave wants privacy. Dave creates a blinded path:

```
Normal path:     Alice → Bob → Carol → Dave
                               ↑sender  ↑introduction    ↑recipient
  What Alice sees: Alice → Bob → Bob' → Carol' → Dave'
```

Alice knows Bob (the introduction point), but after that she only sees blinded node IDs (Bob', Carol', Dave') that she cannot correlate to real nodes. Pretty straightforward, right?

The data structure itself looks like this (from BOLT 4):

```
blinded_path:
first_node_id        # The introduction point (Bob) - real node ID
first_path_key       # E₀ - ephemeral public key to start the chain
 num_hops
path[]:              # Array of blinded_path_hop
blinded_node_id  # B_i - the blinded public key
encrypted_recipient_data  # Instructions for this node
```



## The Cryptography

I won't go too deep into the math (though I find it fascinating 🤓), but here's the gist of how the blinding works.

Dave (the recipient) generates a random starting point and then, for each node in the path, derives:

A shared secret via ECDH — only Dave and that specific node can compute this

A blinded node ID — the real node ID multiplied by a blinding factor derived from the shared secret

 An encryption key — to encrypt instructions for that node

 The next path key — so each node can derive the key for the next hop

The clever part: the path keys form a deterministic chain. If you know the current path key and the shared secret, you can compute the next path key. This means each node can derive the next key to pass along without Dave having to send it explicitly.

Each hop gets an encrypted blob (encrypted_recipient_data) containing instructions like:

Which channel to forward through (short_channel_id)

Or alternatively, the next node's real ID (next_node_id)

Private data for the recipient to verify the route (path_id)

For payments: fees, CLTV deltas, constraints

## Blinded Path vs Blinded Payment Path

When I started reading the specs, I was confused by these two terms. Here's the distinction:

A blinded path is the general-purpose cryptographic structure I described above. It's just a way to blind a sequence of nodes.

A blinded payment path is a blinded path where the encrypted_recipient_data contains payment-specific fields:

fee_base_msat / fee_proportional_millionths — fees for this hop

cltv_expiry_delta — timelock delta

htlc_minimum_msat — minimum payment size

max_cltv_expiry — expiration to prevent probing attacks

allowed_features — which features the sender can use

The structure is identical — it's the contents of the encrypted data that make it payment-specific.

For onion messages (like BOLT 12 offer requests), the encrypted data only needs routing info. For payments, it needs all the relay parameters too.

## How BOLT 12 Uses Blinded Paths

BOLT 12 uses blinded paths everywhere, and this is one of the things that makes it such a privacy improvement over BOLT 11.

### In Offers

When a merchant creates an offer (like a QR code):

```
offer:
  offer_paths: [blinded_path_1, blinded_path_2, ...]
  offer_issuer_id: (optional if paths are set)
```


If you only have private/unannounced channels, you MUST include offer_paths. Even public nodes can use them to hide their real node ID.


### In Invoice Requests

When a payer wants to receive an invoice back (for refunds, ATMs, etc.):

```
invoice_request:
  invreq_paths: [blinded_path_to_payer, ...]
```


### In Invoices

This is the big one — every BOLT 12 invoice MUST have blinded paths for payment:

```
invoice:
  invoice_paths: [blinded_path_1, blinded_path_2, ...]
  invoice_blindedpay: [payinfo_1, payinfo_2, ...]  # Aggregated fees per path
```

 
Here's something that blew my mind when I first read it: even if you don't care about privacy, you still use a 1-hop blinded path to yourself. From the spec:

"Even if invoice_node_id or invreq_payer_id is public, we force the use of blinding paths to keep these features. If the recipient does not care about the added privacy offered by blinded paths, they can create a path of length 1 with only themselves."

Blinded paths provide the equivalent of payment_secret and payment_metadata from BOLT 11, so they're mandatory regardless of privacy preferences.

## Why Not Rendezvous Routing?

You might have heard of rendezvous routing as another approach to recipient privacy. Let me explain why Lightning chose route blinding instead.

### Rendezvous: The Recipient Builds Part of the Onion

In rendezvous, the recipient creates a "partial onion" with the amounts and CLTVs baked in:

```
Recipient creates partial onion:
  R → N1 → N2 → Recipient  (with amounts fixed)
Sender:
  Builds route to R, attaches partial onion
  Cannot modify anything after R
```

Very strong privacy. But there's a problem.

### The Tradeoff


![Rendezvous routing compared with route blinding](/ln/blinded-paths-in-lightning/inline-1.jpg)

The spec explains it clearly: "While rendezvous is more private, it's also less flexible: senders cannot add data to the partial onion nor reuse it. When used for payments, the amount must be fixed ahead of time in the partial onion, which doesn't combine well with multi-part payments or temporary liquidity issues."

Route blinding chose flexibility over maximum privacy, then added multiple mitigation layers to reduce the attack surface.


## The Attacks

Here's where it gets interesting. Route blinding's flexibility creates attack surface. A malicious sender can try to probe the blinded route to figure out who's hiding behind those blinded node IDs.


### Attack 1: Fee Probing

This is the primary attack vector, and it's clever.

Setup: Attacker receives an invoice with blinded route Carol → B₁ → B₂. The actual route is Carol → Bob → Alice (hidden from attacker).

The Attack:

Attacker knows Alice is at most 2 hops from Carol (the introduction point)

Attacker monitors channel_update messages in a 2-hop radius around Carol

 Bob broadcasts a channel_update raising his fees from 100 to 150

Attacker sends a payment using the blinded route (which has fees = 100 baked in)

Bob rejects because fees are below his current settings

 Attacker receives failure → infers Bob is in the route → infers Alice is the recipient

Not good, right?

### Attack 2: Passive Invoice Monitoring

Even worse — this doesn't require sending payments:

Attacker requests invoices repeatedly from a BOLT 12 offer

Monitors all channel_update messages on the network

When the blinded route's fees change, correlate with recent channel updates

Identify which channel is in the route

### Attack 3: Node Uptime Probing

Suspect node N might be in a blinded route

Wait for N to go offline

Try to use the blinded route

If it fails when N is offline → N is likely in the route

## The Defenses

The spec includes multiple layers of defense:

1. Recipient Controls All Parameters

The sender does NOT set amt_to_forward or outgoing_cltv_value for blinded hops. Nodes follow instructions in their encrypted_data instead.

2. Uniform Error Responses

All errors from blinded routes return the same error code: invalid_onion_blinding. No matter what actually failed (wrong fees, channel offline, invalid data), the error is always the same. The attacker learns nothing about which node failed or why.

3. Strict Parameter Enforcement

Nodes MUST reject payments that don't use exactly the fees in encrypted_data — even if the attacker offers MORE fees. This prevents probing by trying higher fees to see if payments go through.

4. Route Expiration

The max_cltv_expiry field makes routes expire after a certain block height, limiting the probing window.

5. Safety Margins

Recipients should add margins to fee parameters. If Bob's actual fee is 50, set 100 in the blinded route. Bob can raise to 75 and the route still works.

6. Dummy Hops

Recipients can add fake hops at the end pointing to themselves:

```
Real route:     Carol → Bob → Alice
With dummies:   Carol → Bob → Alice → Alice' → Alice''
Attacker sees 4 blinded hops, doesn't know only 2 are real.
```

7. Padding

All encrypted_data blobs should be the same size. Otherwise the recipient's blob (which has more data like path_id) would be obviously larger.

## Wrapping Up

Route blinding is a fascinating piece of cryptographic engineering. It's not perfect — a determined attacker with long-term monitoring can still make statistical inferences — but it's practical and good enough for most threat models.

The key insight is that Lightning chose flexibility over maximum privacy. Rendezvous would be more private, but route blinding works with multi-part payments, allows reusable paths for messages, and is simpler to implement. The tradeoff is that we need all these mitigation layers against probing attacks.

If you're implementing Lightning or just curious about the protocol, I highly recommend reading:

[https://github.com/lightning/bolts/blob/master/04-onion-routing.md](https://github.com/lightning/bolts/blob/master/04-onion-routing.md) — the Route Blinding section

[https://github.com/lightning/bolts/blob/master/12-offer-encoding.md](https://github.com/lightning/bolts/blob/master/12-offer-encoding.md) — how blinded paths are used

[https://github.com/lightning/bolts/blob/master/proposals/route-blinding.md](https://github.com/lightning/bolts/blob/master/proposals/route-blinding.md) — the original detailed proposal with attack analysis

As always, the specs are the source of truth. But I hope this post helped demystify what's happening under the hood 🔐

---

*Originally published on [X](https://x.com/PalazzoVincenzo/status/2013994825876680889).*
