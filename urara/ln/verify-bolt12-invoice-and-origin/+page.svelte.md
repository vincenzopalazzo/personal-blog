---
title: 'How to Verify a BOLT12 Invoice and Its Origin'
image: '/ln/verify-bolt12-invoice-and-origin/cover.jpg'
created: 2025-07-15
published: 2025-07-15
updated: 2025-07-15
tags:
  - 'Lightning Network'
---

BOLT12 (also known as Offers in the Lightning Network) represents a significant evolution in Lightning payments. Unlike traditional BOLT11 invoices, BOLT12 introduces static, reusable "offers" that act like [Lightning addresses](https://lightningaddress.com/). These offers support advanced features such as blinded paths for privacy, recurring payments, and even contact integration (as proposed in recent bLIPs like bLIP-0042 on Bolt 12 Contacts). This flexibility makes BOLT12 ideal for user-friendly wallets, but it also heightens the importance of verification: You need to ensure an invoice is cryptographically sound, hasn't been altered, and truly originates from the intended offer.

In this post, we'll dive into the verification process using the [rust-lightning](https://github.com/lightningdevkit/rust-lightning) library as our guide. Rust-Lightning provides robust tools for parsing, signing, and verifying BOLT12 elements, making it a go-to for developers building Lightning wallets or nodes. We'll cover:

Parsing and verifying the invoice's signature.

Ensuring the invoice derives from a specific offer.

Optional checks for proof of payment via preimage.

These steps are crucial for preventing attacks like invoice tampering or substitution, ensuring secure and reliable payments.

## 1. Understanding BOLT12 Basics

Before verification, a quick recap: A BOLT12 flow starts with an offer—a static invoice request template. The payer crafts an invoice request based on the offer, and the recipient responds with a signed invoice. The payer then settles via the Lightning Network, potentially providing a preimage as proof.

Verification focuses on the invoice:

It's signed with a Schnorr signature (using BIP340).

It includes a Merkle root for integrity.

It links back to the original offer via an ID.

Rust-Lightning handles much of this heavy lifting, but knowing the mechanics helps in custom implementations.

## 2. Parsing and Verifying a BOLT12 Invoice

When you receive a BOLT12 invoice (often as a Bech32-encoded string), follow these steps:

Parse the offer and invoice.

Extract the signed data (tagged hash), signature, and issuer's public key.

Verify the signature cryptographically.

Confirm the invoice matches the expected offer.

### Step-by-Step Example in Rust

Here's a complete function to verify an offer-derived payment. Assume you have the offer string, invoice string, and (optionally) a payment preimage hex:

```rust
use lightning::offers::offer::Offer;
use lightning::offers::invoice::Bolt12Invoice;
use lightning::offers::merkle;
use lightning::types::payment::{PaymentHash, PaymentPreimage};
use bitcoin::secp256k1::Secp256k1;
use hex;

fn verify_offer_payment(offer_str: &str, invoice_str: &str, preimage_hex: Option<&str>) -> Result<(), String> {
    // Parse the offer
    let offer = Offer::from_str(offer_str).map_err(|e| format!("Failed to parse offer: {:?}", e))?;

    // Parse the invoice (assuming Bech32 encoding)
    let invoice = Bolt12Invoice::from_str(invoice_str)
        .map_err(|e| format!("Failed to parse invoice: {:?}", e))?;

    // Step 1: Verify the cryptographic signature
    let issuer_sign_pubkey = offer.issuer_signing_pubkey()
        .ok_or("Offer does not contain issuer signing pubkey")?;
    let tagged_hash = invoice.tagged_hash();
    let signature = invoice.signature();

    let secp_ctx = Secp256k1::verification_only();
    merkle::verify_signature(&signature, tagged_hash, issuer_sign_pubkey)
        .map_err(|e| format!("Signature verification failed: {:?}", e))?;

    // Step 2: Ensure the invoice derives from this specific offer
    let offer_id = offer.id();
    let invoice_offer_id = invoice.offer_id().ok_or("Invoice does not contain an offer ID")?;
    if offer_id != invoice_offer_id {
        return Err(format!("Offer ID mismatch: {} != {}", offer_id, invoice_offer_id));
    }

    // Step 3: (Optional) Verify preimage matches payment hash for proof of payment
    if let Some(preimage_hex) = preimage_hex {
        let preimage_bytes = hex::decode(preimage_hex).map_err(|e| format!("Invalid preimage hex: {:?}", e))?;
        let preimage = PaymentPreimage::from_slice(&preimage_bytes)
            .map_err(|_| "Preimage must be 32 bytes".to_string())?;
        let computed_hash = PaymentHash::from(preimage);
        let payment_hash = invoice.payment_hash();
        if computed_hash != payment_hash {
            return Err("Preimage does not match payment hash".to_string());
        }
    }

    Ok(())
}
```
Breaking It Down:

Parsing: Use from_str for Bech32-encoded strings. Rust-Lightning handles TLV (Type-Length-Value) decoding internally.

Signature Verification: The tagged_hash() computes a Merkle root over the invoice's fields (as per BOLT12 specs). We verify the Schnorr signature against the issuer's pubkey from the offer. This ensures no tampering.

Offer Consistency: The offer_id is a unique hash derived from the offer's contents. Mismatches indicate the invoice wasn't generated from your intended offer—critical for avoiding phishing or relay attacks.

Preimage Check: If you have the preimage (from a successful payment), hash it and compare to the invoice's payment_hash. This proves the payment was for this exact invoice.

For real-world use, wrap this in your wallet's payment flow—e.g., after receiving an invoice via a QR code or link.

Common Pitfalls to Avoid:

Missing Pubkey: Not all offers include an issuer_signing_pubkey. If absent, fall back to blinded path verification (more complex; see [rust-lightning](https://github.com/lightningdevkit/rust-lightning) docs).

Encoding Issues: Ensure strings are Bech32-encoded correctly. Rust-Lightning also supports raw bytes if needed.

## 3. Why Verification Matters in BOLT12

BOLT12's reusability (e.g., static offers for contacts as in bLIP-0042) is powerful for UX—imagine seamless payments like Venmo but on Lightning. However:

Security Risks: Without verification, attackers could forge invoices, leading to fund loss or privacy leaks.

Authenticity: In contact scenarios, verifying origins prevents impersonation (e.g., leaked contact secrets).

Compliance: For wallets, robust proofs (like preimage checks) help with audits or disputes.

Privacy: Blinded paths in offers hide routes, but signature checks ensure the endpoint is trusted.

By verifying, you build resilient apps that align with Lightning's trust-minimized ethos.

## Conclusion

Verifying BOLT12 invoices in Rust-Lightning boils down to three essentials: signature checks for integrity, offer ID matching for origin, and preimage validation for payment proof. With [rust-lightning](https://github.com/lightningdevkit/rust-lightning)'s tools, this is efficient and straightforward, paving the way for advanced features like reusable contacts.

Whether you're building a mobile wallet or a payment gateway, prioritize these verifications to keep your users safe. Experiment with the code above, and explore extensions like deterministic contact secrets from bLIP-0042 for even better UX.

If you have questions, code snippets, or want deeper dives (e.g., into blinded paths), drop a comment below!

References:

[BOLT12 Specification](https://github.com/lightning/bolts/pull/798)

[rust-lightning BOLT12 Implementation](https://github.com/lightningdevkit/rust-lightning)

---

*Originally published on [X](https://x.com/PalazzoVincenzo/status/1945047919943471257).*
