---
title: The 404 that still calls home – auditing one PolinRider node a month after the wave (Dec 2026)
description: "One PolinRider node audited a month after the wave: two routes, one payload, a retired bootstrap path that still beacons, and 87% bot turnover in five weeks."
image: /assets/img/og-card-polinrider-node-autopsy-dec2026.jpg
thumbnail: /assets/img/figure1-polinrider-node-autopsy-dec2026.jpg
date: 2026-12-16 23:00:00 +0800
last_modified_at: 2026-12-23 00:00:00 +0800
permalink: /2026/12/16/polinrider-node-autopsy/
categories: [Cybersecurity, Threat Intelligence]
tags: [supply-chain, etherhiding, polinrider, devpopper, npm, github, detection, ioc]
---

## What are PolinRider and DEV#POPPER?

A developer downloads free packages and copies project templates, trusting they do what they say. PolinRider abuses that trust.

**PolinRider** is the name researchers give to a hacking campaign against software developers, which several firms [link to North Korea](https://www.securityweek.com/north-korean-hackers-target-open-source-developers-in-supply-chain-attacks/). The attackers hide code in places developers rarely inspect, such as a project's settings files. It can arrive through a [tampered package, an editor add-on or a fake job-interview coding test](https://anomity.ai/blog/polinrider-dprk-github-supply-chain-campaign/). When the developer builds or opens the project, the hidden code runs.

**DEV#POPPER** is one of the tools that code can [install](https://www.securityweek.com/north-korean-hackers-target-open-source-developers-in-supply-chain-attacks/): a remote access trojan, which is a program that lets someone else control your computer. In short, PolinRider is the operation and DEV#POPPER is one of its ways in once you are exposed.

This matters beyond developers. A developer's computer often holds the passwords and keys to company systems, cryptocurrency wallets and the software other people download. One infected machine can become a route to many more, and [thousands of code repositories](https://labs.cloudsecurityalliance.org/research/csa-research-note-polinrider-github-repo-poisoning-20261129/) have been affected.

To give instructions, the infected code first has to find the attackers' server. PolinRider looks up the address on a public blockchain, so there is no website or domain name to shut down, and the attackers can move the server cheaply. In December 2026 we examined one of these servers to see what had changed.

## Key findings

- A PolinRider command node was still live on 16 December 2026. It is the **third address we have seen in the same /24** since late October. Per-IP blocks written in November miss it; a /24 block does not.
- Two routes serve **byte-identical payloads once decoded**, so one hash of the decoded payload covers both.
- One route is **not a loader**. It loads a process-spawning module and builds both HTTP agents at load time, which points to a delivery utility.
- The node **no longer serves one of its two bootstrap paths**. Infected hosts still request it, receive a 404 and **beacon anyway**.
- Of the 1,715 bot identifiers recorded in November, only **150 (8.7%)** were still present five weeks later. Of December's 1,142, **992 (87%)** were new.

{% include figure.html src="/assets/img/figure1-polinrider-node-autopsy-dec2026.jpg" alt="Diagram of the PolinRider node: supply-chain infection via npm and build configs, an Ethereum resolver that decodes the node IP, a C2 node in one /24 serving /0x/clb and /0x/cb with an identical 158 KB payload and /0x/js as a 1.4 MB delivery tool, and a 404 beacon loop where the host keeps posting to /verify-human" caption="Figure 1. Infection, resolver, C2 and the 404 loop. The host asks for the bootstrap path, receives a 404, and still beacons." eager=true width="1200" height="1271" %}

## A failed request that still reports in

A host running an infected build config asks its node for a bootstrap script. The node returns the framework's stock 404 page: a few lines of HTML and no payload. A well-behaved loader would stop there.

This one does not. By this point it has already fetched the branch the node does serve. When the second path fails, it POSTs the machine's hostname and username to a verification route.

An analyst who closes the alert because the malicious request failed is closing it on a host that is still reporting in.

The repositories are built the same way: Mallory reported that December builds plant **redundant execution paths**, so closing one leaves others working. On the node, the bootstrap path was retired with the loader that calls it still active.

Whether today's fetch succeeded says little. What matters is what the loader left behind, and whether the host is still beaconing.

## How we graded the evidence

Much of this builds on other researchers' work, so each claim carries a grade and the open questions stay open.

| Claim | Grade |
|---|---|
| Node live, routes served, sizes measured | **Observed**: direct and repeatable |
| Payload routes return the same object once decoded | **Verified**: byte comparison |
| Only 8.7% of November's bot identifiers remain, and 87% of December's are new | **Measured**: two full snapshots |
| Resolver, markers, persistence | **Published**: prior work, cited |
| What the non-loader route ultimately does | **Unresolved** |

## The resolver: an address that is the message

The command node's address is not hard-coded. The loader derives it from Ethereum transaction data.

Starting from a known wallet, the loader reads the current block height and the wallet's transaction count at that height. That count only ever increases, so the block where it last changed can be found by binary search: each round fans out twelve evenly spaced probes and narrows the range until a single block remains. That is why one resolution makes around eighty count lookups rather than one. It then fetches that block with full transactions and takes the destination of the wallet's own transaction.

Every value in those requests is an absolute block height, not an offset from the head.

The destination encodes the IPv4 directly: four address bytes, repeated, followed by a fixed ASCII tail.

There is no contract to seize and no transaction data to revoke, so re-pointing the campaign costs a fraction of a cent and leaves nothing to take down.

The scheme has not changed since public reporting in October. The address it points to has, which matters for anyone maintaining a blocklist (see [Infrastructure](#infrastructure-three-generations-one-block)).

## What the node serves

The node exposes a small, stable set of routes. Two of them look like separate artefacts and are not:

- `/0x/clb` returns an envelope containing a marker string and a Base64 body.
- `/0x/cb` returns a bare blob.

Base64-decode the envelope body and the result is byte-for-byte what `/0x/cb` serves. XOR either one with the same repeating 16-byte key, and both yield the same 158,403-byte plaintext — one stage, two delivery formats.

**One payload hash therefore covers both routes.** Submissions, SIEM correlations and blocklist audits should all match them on the decoded payload. If they do not, check how the envelope is being handled before treating it as a second sample.

We are not publishing this key, or the two used on the node's other routes. They act as per-route stage fingerprints and rotate between builds, so a rule keyed to one would be short-lived. A rule keyed to the route structure lasts longer.

The largest route, `/0x/js` (1.4 MB), is not a loader. It is plain text, but every literal in it is encrypted behind a generated cipher: a per-character state advances by a golden-ratio constant, is reduced modulo a table lookup, and is seeded by an integer state machine instead of constants.

An empty string search finds nothing: searching for the process-spawning module, RPC provider names, route paths or `spawn` returns no hits, because the packer hides every literal behind the same table.

Driving the state machine recovers that table: roughly four dozen identifiers, followed by `child_process`, `http`, `https`, `zlib`, `url` and both HTTP agent constructors. A stage-two copy has no reason to set these up at load time. We assess that this route is a **download-and-execute utility**, the operator's delivery tool, separate from the loader chain covered in earlier reporting.

The body underneath is compressed, then encoded with a 91-character alphabet. Decoding it showed why the obvious shortcuts fail:

- The decoder is textbook basE91, with the 13/14-bit branch at a threshold of 88 visible in the source. However, the alphabet and input exist only in runtime state. A pairing guessed from static analysis is arbitrary and fails with an inflate error that looks like the data was never compressed.
- Removing the state machine's termination condition does not help. Its state sums cycle through a fixed set of values and never reach the decode branch. **There is no guard to patch.** The only route in is to supply the response the sample expects.

## What a bot registry can and cannot tell you

The campaign keeps its own list of infected machines. We hold two full snapshots, taken five weeks apart:

| Snapshot | Rows |
|---|---|
| November | 1,715 |
| December | 1,142 |
| Identifiers present in both | 150 (8.7% of November) |

The list is an activity window, not an infection census: rows expire as machines stop checking in, so both counts move with the pull date.

It is tempting to read this as 1,565 cleanups. The data does not support that, because the identifiers may not be stable. A missing identifier could mean remediation, re-imaging, a reinstall that issued a new identifier, or a machine that stopped checking in. The survivors are also spread out rather than clustered on a few dead networks.

The opposite reading is the one the data does support. Of December's 1,142 identifiers, 992 had not appeared in November:

| December snapshot | count | share |
|---|---|---|
| also present in November | 150 | 13% |
| new since November | 992 | 87% |

The population was replaced, not reduced. Usernames are the more stable unit and show the same churn: 637 in November, 454 in December, with 109 carried over and 345 never seen before. Of the 992 new identifiers, 432 reuse a November username — which is what a reinstall or a changed hostname looks like — and 560 carry a username we had not seen at all.

The survivors are not idle either. 119 of the 150 report a different variant tag than they did in November, so machines that stayed took the newer build.

## Infrastructure: three generations, one block

Earlier generations rotated roughly monthly within one provider's address blocks. Within this /24 the sequence runs a host first reported on 28 October, one tracked from 26 November, then one first reported on 10 December: three addresses in about six weeks. The November address was last seen on 6 December.

For blocklist maintainers:

1. **Block the /24, not the host.** A per-IP block lasts weeks; this /24 has now held three generations.
2. **Treat a silent node as a rotation, not an ending.** The successor does not take over on the same day. The November address was last seen on 6 December and the replacement was first reported on 10 December — a sequential swap with a gap, not overlapping service. A dead host is therefore not evidence the campaign lost its server; re-resolve the chain before concluding anything.

## Attribution

**EtherHiding** is a technique, not a malware family. DPRK-nexus groups, Iran-linked groups and ClickFix→Vidar chains have all used it, so calling something "EtherHiding malware" names a tactic, not a cluster.

The name does not fit perfectly here. Its best-known form stores payload code in smart-contract data; this campaign stores no code on chain, only an address that encodes an IPv4. We keep the term for continuity and say "address-encoded resolver" where the distinction matters.

Loader naming is unsettled: a BeaverTail variant in earlier reporting, NullReceiver for the December form. We treat those as labels for comparable artefacts unless the resolver address, route set, persistence filenames and markers say otherwise.

We make no actor attribution. The North Korea link in the opening is other researchers' reporting, not our finding, and nothing in a route table separates an operator from a reseller of the same kit.

## Detection: three rules and their blind spots

Behaviour strings do not survive this packer. In a sample of ten raw carriers, `eth_`, RPC provider names, `spawn(`, route paths and `child_process` appeared in **none**. Structural artefacts (an obfuscator prologue, a character-code unpacker, a typed-array decoder) appeared in nine or ten.

Our rules therefore key on structure:

- **Appended blob in an executed config.** High recall but low specificity: it identifies a shape, not intent. It misses carriers padded to a 4 KB boundary with a different whitespace character, so pair it with a size and offset check.
- **EtherHiding config loader.** Our best rule: it matched 35 of 40 known carriers with no false positives on a corpus of benign obfuscated JavaScript. It misses an entire packer family. The variant seen in the repository wave uses XOR-masked numeric constants, Unicode-escaped property names and no obfuscator prologue, so a prologue-based rule can score perfectly on one corpus and still miss it.
- **Host artefact check.** Look for three dotfiles in a hidden directory under the home directory. It is cheap and catches the persistence stage that carrier rules cannot.

The worst rule we built for this campaign — not one of the three above, since withdrawn from our store — scored best on the corpus we checked first, then produced a **54% false-positive rate** on benign obfuscated JavaScript.

## Remediation by effort

- **15 minutes:** Search build configs for a long whitespace run followed by JavaScript. Search the home directory for a hidden `.node_modules` folder holding three dotfiles, one of them containing a process ID.
- **One hour:** On every host that ran the config, rotate npm and GitHub tokens, SSH keys, cloud credentials and project secrets. Removal without rotation is not remediation.
- **One day:** Replace per-IP blocks with a /24 block and monitor for the resolver wallet. Add the beacon path: it fires even when a fetch fails, so it survives a partial takedown.
- **Ongoing:** When a carrier matches on a build server, treat the server as compromised. The loader prefers interactive, credential-rich workstations and skips hosts whose names look like CI runners, but do not rely on that filter.

## Open questions

- **What does `/0x/js` ultimately do?** Its modules suggest a delivery utility, but its body remains packed. Unpacking it requires the response the sample expects.
- **Are both payload routes always available?** They are identical on this node, but one node does not establish a rule.
- **Do bot identifiers survive a reinstall?** Partly answered: 432 of the 992 new identifiers reuse a November username, so the identifier is not stable across a reinstall but the username often is. We still cannot tell a returning machine from a re-imaged one.

## Indicators of compromise

**Resolver wallet:** `0x1eEf0849EDa15d87f64e51C73C8442Cf3c8bCEF3` (public chain data, first published by GitGuardian)

**Command nodes (plain HTTP on port 443, same /24):**

- `95.135.181[.]103:443`: live on 16 December 2026, first reported 10 December
- `95.135.181[.]84:443`: tracked 26 November to 6 December, retired
- `95.135.181[.]151:443`: earlier generation, first reported 28 October

**Routes:** `/0x/cls`, `/0x/clb`, `/0x/cb`, `/0x/js`, `/0x/ls`, `/0x/npm-migrate`, `/$/boot`

**Beacon:** `POST /verify-human/<tag>`

**Payload markers:** `/*RS260605*/`, `/*M260630A*/`

**Host:** A hidden `.node_modules` directory under the home directory containing an npm-workspace JSON file, a runner script and a process ID file. The second stage spawns a `python -c` child as well as `node`, so a hunt keyed only on `node` will miss it.

**Variant tags:** `A4`, `A8`, `A9`, `A10` and `A11`, often with a build suffix. These are build fingerprints, not a complete set to block.

**Closest ATT&CK mapping** (none is specific to blockchain dead drops): T1195.001 (compromised dependencies and development tools), T1059.007 (JavaScript), T1027 (obfuscated files), T1071.001 (web protocols), T1102.001 (dead drop resolver).

## References

Prior work this post builds on:

- GitGuardian: [GhostAction crosses paths with PolinRider](https://blog.gitguardian.com/ghostaction-x-polinrider/) (27 Oct 2026)
- Sonatype: [PolinRider loader reappears in hijacked npm packages](https://www.sonatype.com/blog/polinrider-loader-reappears-in-hijacked-npm-packages) (4 Nov 2026)
- CSA Labs: [PolinRider repository-poisoning research note](https://labs.cloudsecurityalliance.org/research/csa-research-note-polinrider-github-repo-poisoning-20261129/) (29 Nov 2026)
- Mallory: [PolinRider adds redundant repository traps and developer-tool persistence](https://mallory.ai/stories/01a23c10-cd86-7767-995c-f6334c24f8b9) (Dec 2026)
- `meSingh/polinrider-scanner`: [defensive scanner and IOC set](https://github.com/meSingh/polinrider-scanner)
- Related on this blog: [OPTIMJACK: Optimizely supply chain attack (Nov 2026)](/2026/11/16/optimjack-optimizely-skimmer/)

## Timeline

*(Updated 23 December 2026: added timeline and FAQ summary; original findings unchanged.)*

| Date | Event |
|---|---|
| 27 October 2026 | GitGuardian publishes initial reporting linking GhostAction and PolinRider, including the Ethereum resolver wallet |
| 28 October 2026 | First observed command node in the `/24` (`95.135.181[.]151:443`) reported |
| 4 November 2026 | Sonatype documents PolinRider loader reappearing in hijacked npm packages; November bot snapshot records 1,715 identifiers |
| 26 November – 6 December 2026 | Second node in the same `/24` (`95.135.181[.]84:443`) tracked and retired |
| 10 December 2026 | Third node in the same `/24` (`95.135.181[.]103:443`) first reported after a four-day rotation gap |
| 16 December 2026 | Audit snapshot confirms `95.135.181[.]103:443` live with 1,142 bot identifiers (992 new, 87% turnover; 150 retained from November) |

## FAQ

### How does PolinRider use EtherHiding to locate its C2 server?

Instead of storing code in a smart contract, the PolinRider loader binary-searches Ethereum block heights for the latest transaction from wallet `0x1eEf0849EDa15d87f64e51C73C8442Cf3c8bCEF3` (roughly 80 count lookups). The transaction's destination address directly encodes the C2 IPv4 bytes twice plus a fixed ASCII tail.

### Why do per-IP blocks fail against PolinRider?

The operator rotated through three separate hosts inside the same `/24` block (`95.135.181[.]151`, `[.]84`, and `[.]103`) over six weeks with a multi-day gap between swaps. Blocking the `/24` and monitoring the Ethereum resolver wallet survives rotations that stale per-IP rules miss.

### How do you check whether a host is still beaconing to PolinRider?

Even when a retired bootstrap path returns HTTP 404, infected loaders still POST the hostname and username to `/verify-human/<tag>`. Check egress logs for that beacon path, inspect build configs for long whitespace runs followed by JavaScript, and look for a hidden `.node_modules` directory in the home folder containing three dotfiles.
