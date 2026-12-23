---
title: 'Stratum V2 in C, why it went into DATUM Gateway, and why SRI ships it'
image: '/bitcoin/stratum-v2-in-c-datum-gateway-sri/cover.jpg'
created: 2026-12-11
published: 2026-12-11
updated: 2026-12-11
tags:
  - 'Bitcoin'
---

*Subtitle:* I wrote Stratum V2 in C to learn it. Three months later there is a small library, a C API merged in SRI, and a pull request that adds a Stratum V2 server to OCEAN's DATUM Gateway.

**TL;DR**

- In September I started to write Stratum V2 in C, to learn it with my own hands.
- Result: [libsv2](https://github.com/vincenzopalazzo/libsv2), a C API over SRI's crates merged in [stratum-mining/sv2-ffi](https://github.com/stratum-mining/sv2-ffi/pull/1), and [datum_gateway#264](https://github.com/OCEAN-xyz/datum_gateway/pull/264), a Stratum V2 server for mining devices. My own Bitaxe mines on OCEAN through it.
- The PR has two protocol layers. The default is SRI's, my C one is optional. This post is about why.

---

In September I started to write Stratum V2 in C, to learn it with my own hands. Three months later there is a small public library, libsv2, a C API over SRI's crates merged in stratum-mining/sv2-ffi, a pull request on OCEAN's DATUM Gateway that adds a Stratum V2 server for mining devices, and my own Bitaxe mining on OCEAN through it.

This post is the story of how I got there, and of three choices on the way: why I wrote my own implementation, why I put it inside DATUM Gateway and not somewhere else, and why, at the end, the default layer in the DATUM PR is SRI's and not mine. It is a long one, so if you already know Stratum and DATUM, skip the next section!

## Stratum V2 and DATUM, in two minutes

A mining machine does not talk to Bitcoin directly. It talks to a pool, or to a proxy in front of it, with a mining protocol:

- **Stratum V1** is what almost every machine speaks today. The pool sends the work, the machine sends back shares, all as JSON over plain TCP. It works, but the link is not encrypted or authenticated, so anyone on the path can read or change the work and redirect the hashrate, and the pool decides what goes in the block.
- **Stratum V2** is the newer standard. The messages are binary, the connection is encrypted with a Noise handshake, and the miner checks the server's key, so nobody in the middle can touch the work. It also defines roles that let the miner side choose the transactions of the block, instead of the pool. Its reference implementation is SRI, written in Rust.
- **DATUM** is OCEAN's way to let miners build their own blocks. The miner runs DATUM Gateway next to its own Bitcoin node: the gateway builds the block template, hands the work to the machines, and talks to OCEAN's pool with the DATUM protocol. Until now the machines connected to the gateway only over Stratum V1.

So Stratum V2 and DATUM want the same thing: the block template should come from the miner side. This is the reason why I think they fit together so well, and most of this post is about how.

## How it started

It all started at a lunch at Presidio Bitcoin with the Spiral team. One of them told me something like: in this era of open intelligence, you can write your own implementation of a protocol in an easy way, so there is no need to fight about which language is the best, Rust, Go, Zig, C or whatever. You write it in your language, you comply with the spec, and you are done.

In my mind I compared this with Lightning, where keeping different implementations at the same level is a real mess. However, a mining protocol could be way simpler, because it's a server: the miner talks to one server, and that's it. So I wanted to validate two things with my own hands:

- **How hard Stratum V2 really is to implement.** Its adoption was slowing down, and I wanted to see if the protocol itself is the problem.
- **How far AI agents can go in validating code and interoperability across different environments.** Not only "the tests pass", but different implementations, different machines, real firmware and a real pool.

Before writing any code I looked at what already exists, and the gap was not where I expected. The Bitaxe was ready: ESP-Miner already has its own Stratum V2 client. DATUM Gateway was not: it talks only Stratum V1 to the machines. That gap decided most of what came after.

The first version came together fast: the protocol core, a pool and a miner simulator, and a first Stratum V2 server for DATUM Gateway, all in C, with SRI's crates next to it as the reference. Then I wanted real mining, not only simulators, and from there the work followed real hardware, a real pool and real reviewers:

- **18 September:** the first notes and the first code, in [sv2.cc](https://github.com/vincenzopalazzo/sv2.cc).
- **28 and 29 October:** plebhash from SRI reviews the SRI build of the gateway and opens eleven issues.
- **31 October:** the first shares on mainnet, pooled to OCEAN, from my two Bitaxes.
- **27 November:** the C API over SRI's crates is merged in stratum-mining/sv2-ffi.
- **8 December:** libsv2 is public, and the Stratum V2 server is a pull request on OCEAN's DATUM Gateway.
- **9 December:** all 71 of SRI's interoperability checks pass on the gateway, and my own Bitaxe mines through a public test endpoint.

In between, the work to support Stratum V2 inside the gateway was still missing, and most of it was already done, so I brought my work to OCEAN and said: I can implement it!

## Why my own Stratum V2, and why in C

Once I decided to write my own, I picked C, for two reasons:

- **DATUM Gateway is plain C**, and that is where I wanted the server to run.
- **The Bitaxe firmware is C too.** A core that does not depend on the OS could one day fit on a device.

SRI, the Rust reference implementation, was my reference: the C one has to produce the same bytes and accept the same handshakes. The design rules came from DATUM itself:

- No dynamic allocation. The caller owns every buffer, and every message decodes into views over it.
- No OS calls in the core. The crypto sits behind one header, on libsodium for Linux, so mbedTLS on ESP-IDF can come later.
- Every read is bounds checked. A malformed frame is an error code, never a crash.

## What writing it taught me

The spec is precise! I ran the C decoders and SRI's decoders side by side on 18 million fuzzed payloads, and they agreed except in two places:

- **My BOOL decoding was too strict.** The spec says to read the lowest bit, and I rejected anything that was not 0 or 1. Sorry! Fixed.
- **SRI could not decode a SetupConnection with an unknown protocol value**, so the server closed the connection instead of answering with an error. plebhash found it too, and the C API over SRI now answers properly.

Both are edge cases. The hard parts were not in the spec, they were in the integration:

- **[ESP-Miner up to 2.14.x drops SV2 frames bigger than 2048 bytes](https://github.com/bitaxeorg/ESP-Miner/pull/1783)** (8192 from 2.15). When OCEAN's coinbase grew, the job message went over the limit and the Bitaxe reconnected every couple of seconds. Only real hardware on a real pool could show this one.
- **A DATUM bug, not SV2 at all.** After the gateway reconnects to the pool, miners kept hashing on work the gateway could no longer submit, for 20 seconds and sometimes 40. This hits the V1 miners too, and the fix is open upstream in [datum_gateway#260](https://github.com/OCEAN-xyz/datum_gateway/pull/260).
- **The coinbase layout.** [sv2-spec#259](https://github.com/stratum-mining/sv2-spec/pull/259) asks that the extranonce is the last push of the coinbase scriptSig, so a Stratum V2 miner never gets DATUM's OP_RETURN extranonce.

And performance? On the protocol layer alone, in my benchmark from October, the Rust one took up to 2.9 times longer, most of it in the Noise handshake. That was before noise_sv2 3.0.0, and both sides now reuse the key file's key, so the gap may be smaller today. Inside the gateway the difference was 0.36 ms per new connection, and at the Bitaxe I could not see any difference. So speed is not a reason to pick one or the other.

## From sv2.cc to libsv2

sv2.cc is the lab where all of this happened: the protocol core, a pool and a miner simulator, an interop harness on SRI's crates, ESP-Miner's own SV2 client compiled for Linux and pointed at the gateway, and the DATUM integration with its end to end tests.

A lab is not a library, though. On 8 December I cut the reusable part out as [libsv2](https://github.com/vincenzopalazzo/libsv2), MIT like DATUM, tagged v0.1.0:

- The Noise NX handshake with its certificates and key files. A responder holds its static key and the certificate the authority issued for it, never the authority's secret key.
- The framing, the binary encoding, and the Common and Mining protocol messages. `sv2_noise_write_message()` and `sv2_noise_read_message()` take a record in and give a record out, the frame in between is the library's business.
- Two dependencies, libsodium and libsecp256k1, no allocation, about 3,500 lines of C and 1,100 lines of tests.

New work on the library goes to libsv2, and sv2.cc stays as the lab, with its history.

## Why DATUM Gateway

The Bitaxe already speaks Stratum V2: since ESP-Miner 2.14.0 it is in the stock firmware. DATUM Gateway instead talks only Stratum V1 to the miners. So a Bitaxe that wants SV2 today mines on templates built by the pool, and the gap that I wanted to close is the following one: **a Stratum V2 server inside DATUM Gateway**, so the machine speaks SV2 and the templates still come from the operator's own Bitcoin Core node.

To me DATUM already lives inside the Stratum V2 picture. Stratum V2 is a standard, DATUM is a product, and if you map the roles of the spec onto DATUM:

| Stratum V2 role | In DATUM |
| :---- | :---- |
| Template Provider | The operator's Bitcoin node, over `getblocktemplate` |
| Job Declarator Client | DATUM Gateway (and the Translator for V1 machines) |
| Job Declarator Server and Pool | OCEAN's pool side |
| Mining Protocol, with the machines | Stratum V1, and now Stratum V2 too |

DATUM Gateway is OCEAN's Job Declarator. The only place where DATUM and the spec use a different wire is the link between the gateway and the pool, and the mining hardware never sees it. So the gateway can speak Stratum V2 to the machines and keep the DATUM protocol to the pool: nothing changes for the pool or for the V1 miners. For DATUM, every SV2 channel is just another miner.

![Stratum V2 is added on one link, between the mining machines and the DATUM Gateway. Stratum V1, the DATUM protocol to OCEAN and the Bitcoin node stay as they are.](/bitcoin/stratum-v2-in-c-datum-gateway-sri/inline-2.jpg)

Stratum V2 also fits DATUM's job model better than V1 does:

- DATUM sends an empty job on a new block and the full job once it is ready. In SV2 that is a future job plus a `SetNewPrevHash`, a message of about 50 bytes.
- Shares are a few dozen binary bytes instead of a JSON line.
- The link is encrypted and the server is authenticated, which V1 does not have at all.
- DATUM's extranonce (4 bytes of session id and 8 bytes the miner rolls) is negotiated up front as a prefix and a size.

The one structural change DATUM needs is small. Its sockets are line oriented, and SV2 is binary, so the socket layer gets a `client_data_func` callback for binary protocols, and V1 does not change. In [datum_gateway#146](https://github.com/OCEAN-xyz/datum_gateway/issues/146), where someone asked for a concept ACK on Stratum V2 in DATUM, the suggestion was to reuse the existing socket and threading framework and to keep the SV2 code in a library that DATUM links. That is the shape I followed: the server runs on DATUM's thread pool, and the protocol layer is a library picked at build time.

Then Jason Hughes from OCEAN suggested to run it pooled to OCEAN, with the DATUM protocol to the pool. This was a very easy way to get a real mining flow! Since 31 October my gateways mine on mainnet, pooled to OCEAN, on both layers, with my two Bitaxes on extended channels. It's a small setup, about 1.5 TH/s, but real templates, a real pool and real rewards. Up to 24 November the gateways counted 6,280 shares accepted and 2 rejected. When I checked, the shares OCEAN credited to the Bitaxes matched what the gateway counted, apart from the ones on the edge of the time window and the ones lost to the reconnect bug above.

One honest note: Stratum V2 on your own gateway pays off when the machines and the gateway are on different networks, for example a hosting site and your home node. Over V1 that hop is plaintext, so anyone on the path can read and rewrite jobs and shares, and redirect the hashrate. Over V2 it is encrypted, and the miner checks the gateway's key. If they sit on the same LAN, V1 is fine, and in both cases the gateway's link to OCEAN is the DATUM protocol, which is already encrypted.

![With your own DATUM Gateway, Stratum V2 protects the hop from a hosting site to the gateway at home. On the same LAN, Stratum V1 is fine. The link to OCEAN is the DATUM protocol in both cases.](/bitcoin/stratum-v2-in-c-datum-gateway-sri/inline-1.jpg)

## What happens when a Bitaxe connects

To make this less abstract, this is what happens when a Bitaxe connects to the gateway over Stratum V2, with the times a small test client measured on 9 December through the public test endpoint, over the internet:

1. **The Noise handshake, about 95 ms.** The miner sends an ephemeral key, the gateway answers with its own key and a certificate signed by the authority key. The miner checks that signature against the authority key it was configured with, and from here every message is encrypted.
2. **SetupConnection, about 60 ms.** The miner says that it speaks the Mining Protocol, with its vendor and the features it needs.
3. **OpenExtendedMiningChannel, about 60 ms.** The username (a Bitcoin address and a worker name) and the miner's hashrate. The gateway answers with the channel id, the extranonce prefix and the target, which is OCEAN's minimum difficulty.
4. **The first job, right after.** A `NewExtendedMiningJob` with the coinbase and the merkle path of a DATUM job built on the node's template, and a `SetNewPrevHash` that activates it. About a quarter of a second after the TCP connect, the miner is hashing.
5. **The shares.** Each `SubmitSharesExtended` is a few dozen bytes. The gateway checks it, answers the miner, and when the share meets OCEAN's target it sends it to OCEAN with the DATUM protocol, exactly like a share from a Stratum V1 machine.

## Finishing it for OCEAN, with SRI

On 28 and 29 October plebhash from SRI reviewed the SRI build of the gateway and opened eleven issues on sv2.cc. Two of them changed the direction of the work. The first asked to follow the codec, messages and channels split of SRI's own bindings instead of reimplementing the transport. The second proposed to move the channel layer onto SRI's `channels_sv2`. DATUM builds its own coinbase, which the crate did not support, so plebhash opened [stratum#2445](https://github.com/stratum-mining/stratum/pull/2445) to let the server channels take prebuilt jobs, and it was merged on 30 October. The reference crates changed for DATUM in two days!

From there the C API followed the same road. It started as a crate in sv2.cc, was proposed in SRI's [stratum#2131](https://github.com/stratum-mining/stratum/discussions/2131) discussion and as sv2-uniffi#15, and was merged as [stratum-mining/sv2-ffi#1](https://github.com/stratum-mining/sv2-ffi/pull/1) on 27 November: 40 functions in C11, the header generated by cbindgen, on the crates released with stratum v1.13.0, every exported function guarded against a Rust panic.

On 8 December I opened [datum_gateway#264](https://github.com/OCEAN-xyz/datum_gateway/pull/264), a Stratum V2 server for mining devices, with two layers picked at build time:

- `-DDATUM_SV2_BACKEND=sri`, the default, runs on SRI's crates through sv2-ffi.
- `-DDATUM_SV2_BACKEND=c` runs on libsv2, with no Rust at all.

Both are downloaded at a pinned commit and checked against their SHA-256, so there is no vendored code in the PR. The dashboard tabs, the endpoint URIs and the step by step guide are Pavlenex's work, thanks!

So why is SRI the default and not my own C code? Personally I think the protocol code that a pool ships should be maintained by the people who maintain the spec. When the spec moves, like the extranonce rule in sv2-spec#259, SRI's crates follow it, and OCEAN does not have to own a protocol implementation to keep up. It is also the layer I tested the most: SRI's interoperability software runs 71 checks against the gateway and they all pass, and two of the three gateways I run are on the SRI layer.

It has a cost. The SRI build needs a Rust toolchain, and the first binary was 5.8 MB stripped, against 0.36 MB for DATUM without SV2. Part of it was two copies of libsecp256k1 with 1.1 MB of tables each. Linking with `--gc-sections` and building secp256k1 in its low memory mode brought it down to 1.43 MB. The C layer adds less than 0.1 MB.

The C layer stays, for two reasons. It builds without Rust and without network, which is what a Debian or Guix package needs. And it keeps the two honest: the same `datum_sv2.c` runs on both layers, they produce the same bytes for every message and accept each other's handshakes, so any difference between them is a bug in one of them. Personally I like to have both, but if OCEAN prefers one, I'm open to drop the other.

## Try it without running anything

If you want to try Stratum V2 on OCEAN without running a node and a gateway, I run a test endpoint: a DATUM Gateway with the code of the PR, on the SRI layer, pooled to OCEAN. It is my own test, not run by OCEAN, so it can go down or change without notice. My own Bitaxe mines through it right now! The setup page is at [sv2.devcrew.cc](https://sv2.devcrew.cc), and these are the settings:

- **Host:** `sv2.devcrew.cc`, port `3336`
- **Authority key:** `9au6wSs6v5TE3gK4eaoCYoa1rLyGF5vCkKv2qQzvk8ih5nhVerj`
- **Username:** your Bitcoin address, optionally followed by `.workername`

On a Bitaxe with Stratum V2 in AxeOS, set the pool to the host and port above, the protocol to SV2, and paste the authority key in the SV2 authority field, so the miner checks that it is talking to the gateway and nobody in between. The small relay in front of the gateway only carries the encrypted bytes, the Noise session goes from your miner to the gateway.

One thing to keep in mind: whoever runs an endpoint sees your shares, as with any pool, and here that is me. So look up your address on OCEAN's dashboard and check that it is credited with the hashrate your miner reports!

## What is left

- **Review.** datum_gateway#264 is open and waits for OCEAN's review.
- **Certificates.** Today the gateway holds the authority key and signs its own certificates. libsv2 already reads key files issued where the authority key is kept; on the SRI layer it waits for the `noise_sv2` release that carries stratum#2497.
- **Packaging.** libsv2 has a tag a package can build from, and sv2-ffi will have releases from SRI.

## Thanks

A big thanks to the Spiral team for the lunch and the idea, to plebhash and the whole SRI team for the review and for changing the crates, to Pavlenex for the dashboard and the guide, and to Jason and the OCEAN folks for the suggestion that made real mining possible!

If you have a Bitaxe and a node, try the PR, break it, and open issues. What do you think? I'm missing something?

## Links

- The test endpoint's setup page: [https://sv2.devcrew.cc](https://sv2.devcrew.cc)
- libsv2: [https://github.com/vincenzopalazzo/libsv2](https://github.com/vincenzopalazzo/libsv2)
- sv2.cc, the lab: [https://github.com/vincenzopalazzo/sv2.cc](https://github.com/vincenzopalazzo/sv2.cc)
- The DATUM Gateway PR: [https://github.com/OCEAN-xyz/datum_gateway/pull/264](https://github.com/OCEAN-xyz/datum_gateway/pull/264)
- The C API in SRI: [https://github.com/stratum-mining/sv2-ffi/pull/1](https://github.com/stratum-mining/sv2-ffi/pull/1)
- The SRI discussion on a C API: [https://github.com/stratum-mining/stratum/discussions/2131](https://github.com/stratum-mining/stratum/discussions/2131)
- Prebuilt jobs in `channels_sv2`: [https://github.com/stratum-mining/stratum/pull/2445](https://github.com/stratum-mining/stratum/pull/2445)
- The DATUM reconnect fix: [https://github.com/OCEAN-xyz/datum_gateway/pull/260](https://github.com/OCEAN-xyz/datum_gateway/pull/260)
- The concept ACK request for SV2 in DATUM: [https://github.com/OCEAN-xyz/datum_gateway/issues/146](https://github.com/OCEAN-xyz/datum_gateway/issues/146)
- The extranonce rule: [https://github.com/stratum-mining/sv2-spec/pull/259](https://github.com/stratum-mining/sv2-spec/pull/259)

---

*Originally published on [X](https://x.com/PalazzoVincenzo/status/2131333253059457503).*
