---
title: 'TL;DR: BOLT 12 Recurrence Deep Dive'
created: 2025-04-28
published: 2025-04-28
updated: 2025-04-28
tags:
  - 'Lightning Network'
---

The Lightning Network is evolving, and one of the most exciting developments is the addition of recurrence to BOLT 12 offers. This proposal introduces the ability to set up repeating payments—like subscriptions or regular donations—directly through Lightning. In this article, we’ll break down what BOLT 12 is, what recurrence means in this context, and how the proposed changes will work.

## What is BOLT 12?

BOLT 12 is a specification for the Lightning Network that introduces offers. Think of an offer as a reusable payment request or a static "address" you can share with others. Unlike traditional Lightning invoices, which are typically one-time-use, a BOLT 12 offer allows someone to pay you multiple times using the same offer. It’s a more convenient and flexible way to receive payments over Lightning.

## What Does "Recurrence" Mean Here?

Recurrence refers to the ability to set up repeating payments. Imagine subscribing to a service where you pay $10 monthly or sending a weekly donation of 5,000 sats to a content creator. With recurrence in BOLT 12, you can automate these kinds of ongoing payments directly through Lightning, making it easier to manage subscriptions, memberships, or regular tips.

## What’s Being Added to BOLT 12?

The recurrence proposal introduces several key additions to make repeating payments possible. Let’s explore them step by step.

### 1. New Fields in Offers

These new fields will be part of the BOLT 12 offer, defining the recurring payment details:

offer_recurrence:

This field indicates that the offer is for a recurring payment and specifies how often the payment should repeat. For example, it could be set to "every 30 days" for a monthly subscription or "every 7 days" for a weekly donation.

offer_recurrence_limit (optional):

This sets a limit on how many times the payment will repeat. For instance, if it’s set to 12 for a monthly subscription, the recurrence stops after 12 payments (a year’s worth). If no limit is set, the recurrence can continue indefinitely.

offer_recurrence_start (optional):

This defines when the recurring payments begin. It could be a specific date (e.g., "Start on January 1st") or a condition (e.g., "Start after the first payment is made").

### 2. Updates to Existing Messages

BOLT 12 already uses two key messages—invoice_request and invoice—to handle payments. These will be extended to support recurrence:

invoice_request:

This is the message the payer sends to request an invoice. With recurrence, the payer can include details about the recurring payment they want to set up (e.g., "I’d like to start a weekly payment of 500 sats"). The request will reference the recurrence fields from the offer.

invoice:

This is the payee’s response, similar to a bill. If the offer supports recurrence, the invoice will include the recurrence details (e.g., "Here’s your invoice for 500 sats, due weekly").

### 3. New TLV Types

TLV (Type-Length-Value) is a way to add optional data to Lightning messages. The proposal introduces new TLV types to carry the specifics of the recurrence:

recurrence:

Details the frequency of the payments, such as "every 7 days" or "every month."

recurrence_paywindow:

Sets a time window for each payment. For example, "You have 3 days before and after the due date to make the payment." This adds flexibility for payers who might miss the exact due date.

recurrence_base:

Marks the starting point for the recurrence, like a specific timestamp or the date of the first payment.

recurrence_limit:

Matches the offer_recurrence_limit, capping the number of payments.

### 4. How Recurring Payments Will Work

Here’s a simplified flow of how recurring payments will function with these additions:

Step 1: The payer sees an offer with recurrence (e.g., "Pay 1,000 sats monthly") and sends an invoice_request saying, "I’d like to start this subscription."

Step 2: The payee (recipient) sends back an invoice with the recurrence details included, such as "Here’s your first monthly invoice for 1,000 sats."

Step 3: For each future payment period (e.g., every month), the payer requests a new invoice using the same offer, and the payee generates it, keeping track of how many payments have been made so far.

Step 4: If there’s a limit (e.g., 12 payments), the process stops after that limit is reached.

### 5. Wallet Support

To make recurrence work seamlessly, Lightning wallets will need to

---

*Originally published on [X](https://x.com/PalazzoVincenzo/status/1916769350981189978).*
