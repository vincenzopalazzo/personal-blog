---
title: 'Status Update on Lampo: A Modular Lightning Node SDK'
image: '/ln/lampo-modular-lightning-node-sdk-status/cover.jpg'
created: 2025-06-19
published: 2025-06-19
updated: 2025-06-19
tags:
  - 'Lightning Network'
---

## Lampo: Empowering Lightning Network Development with a Modular SDK

At BTC Prague Dev Hack Day, I had the pleasure of presenting the latest updates on Lampo ([https://lampo.devcrew.cc](https://lampo.devcrew.cc/)), a modular Lightning Network (LN) node SDK designed to empower developers to build and customize full Lightning nodes. In this post, I’ll share the key highlights from the presentation, including Lampo’s evolution, its current capabilities, and how it’s addressing gaps in the LN ecosystem. Plus, an invitation to join us at the PlanB Hackathon in Lugano to hack with Lampo!

## Why Lampo? The Need for a New Lightning Node

The Lightning Network has several implementations—CLN, LND, Eclair, Lightning-KMP, and LDK—but each comes with trade-offs. For example, CLN’s progress on modern features like BOLT12 is slow, LND prioritizes Taproot assets, and Eclair’s Scala codebase can be a barrier for Bitcoin developers. LDK, while production-ready, requires developers to build much of the node themselves or adopt pre-built solutions with limited flexibility.

Startups and developers need a node that’s fast to iterate, production-ready, and highly customizable. Lampo fills this gap with an SDK-first approach, allowing developers to compose full nodes and extend only the components they need, without forking entire implementations.

## From Node to SDK: Lampo’s Evolution

When we introduced Lampo in 2023, it was a full Lightning node with an SDK. Today, Lampo has evolved into an SDK for building full nodes, complete with a reference implementation (lampod-cli), similar to LDK’s ldk-sample. This shift reflects a key distinction in the LN ecosystem:

Protocol developers tackle low-level challenges, like BOLT specifications.

Node implementers focus on user-facing problems, such as usability and stability.

By prioritizing the SDK, Lampo enables developers to create custom nodes tailored to their needs. Our 2025 roadmap focuses on refining SDK APIs for better usability and enhancing stability for production environments.

## What Can You Do with Lampo Today?

Lampo is already usable and powering exciting projects like SatsDiffusion ([https://satsdiffusion.xyz](https://satsdiffusion.xyz/)), a tool that generates BOLT12 offers and triggers webhooks on payments. Here’s a glimpse of Lampo’s capabilities:

Simplified Workflows: Unlike LDK, Lampo’s SDK abstracts complex workflows, making integration easier for developers.

Building Lightning Apps: From payment processors to Lightning Service Providers (LSPs), Lampo supports a wide range of applications.

YOLO Channel Factories: Experimental support for scalable channel management, with more details to be shared soon.

Modular Design: Extend specific components, like routing or storage, without modifying unrelated parts.

## A Code Example

Here’s a simplified example of how to set up a Lampo node and register a custom handler:

```rust
async fn main() -> anyhow::Result<()> {
    let conf = LampoConf::default();
    let conf = Arc::new(conf);
    
    let (wallet, _) = BDKWalletManager::new(conf.clone()).await?;
    let wallet = Arc::new(wallet);
    wallet.clone().listen().await?;
    
    let chain = LampoChainSync::new(conf.clone())?;
    let chain = Arc::new(chain);
    
    let mut lampod = LampoDaemon::new(conf.clone(), wallet.clone());
    lampod.init(chain).await?;
    let lampod = Arc::new(lampod);
    
    let handler = lampod.handler();
    
    let in_memory_handler = MyHandler {};
    let in_memory_handler = Arc::new(in_memory_handler);
    lampod.add_external_handler(in_memory_handler).await?;
    
    let info: json::Value = handler.call("getinfo", json!({})).await?;
    log::info!("Info: {}", json::to_string(&info));
    Ok(())
}
```

This code sets up a basic node and demonstrates Lampo’s flexibility in handling custom RPC commands, such as those needed for mobile wallets.

## Powering SatsDiffusion: A Real-World Use Case

SatsDiffusion requires access to BOLT12 invoices from both the sender and receiver sides. While LDK’s API made this challenging, we proposed a new event (Event::InvoiceSent) in a pull request ([https://github.com/lightningdevkit/rust-lightning/pull/3853](https://github.com/lightningdevkit/rust-lightning/pull/3853)). Although the PR was closed in favor of a future “OfferFlow” solution, Lampo integrates this functionality by forking LDK and applying the necessary changes. This fork is seamlessly integrated into Lampo’s dependencies, ensuring SatsDiffusion can access the event without modifying Lampo’s core codebase.

## The Superpower of Lampo’s Architecture

Lampo’s modular architecture allows developers to swap out components like wallets or add custom APIs with ease. For example, Lampo can integrate with solutions like Ark to address liquidity challenges in the Lightning Network, enabling seamless channel funding. This flexibility makes Lampo a powerful tool for developers building innovative LN applications.

## We Want Your Feedback!

Lampo is designed for developers, and your input is critical to its future. We’re looking for feedback on:

SDK usability and developer experience.

Features needed to accelerate production use.

Pain points in existing LN implementations.

Your insights will help shape Lampo and make Lightning development more exciting and accessible.

## Join Us at the PlanB Hackathon!

Ready to build something amazing with Lampo? Join us at the PlanB Hackathon in Lugano ([https://planbhackathon.xyz](https://planbhackathon.xyz/)), where you can experiment with Bitcoin, AI, and Lampo. It’s the perfect opportunity to create a proof-of-concept and collaborate with the community.

Thank you for your interest in Lampo! Let’s make the Lightning Network faster, more flexible, and more developer-friendly together. Reach out with questions, feedback, or ideas, and we’ll see you in Lugano!

Follow Lampo’s progress at [https://lampo.devcrew.cc](https://lampo.devcrew.cc/) and join the conversation on Twitter: #Bitcoin #LightningNetwork

---

*Originally published on [X](https://x.com/PalazzoVincenzo/status/1935635403454730397).*
