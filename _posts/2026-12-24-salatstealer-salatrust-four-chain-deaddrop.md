---
title: SalatStealer's Rust rewrite (salat/2.0) – trojanized Telegram proxy releases and four-chain C2 dead drops (Dec 2026)
description: "Static teardown of SalatStealer / WebRAT (salat/2.0): GitHub Releases trojanization of TgWsProxy, compile-time RSA-2048 config protection, and live C2 dead drops across Ethereum, Polygon, Base, and TON."
image: /assets/img/og-card-salatstealer-salatrust-dec2026.jpg
image_alt: "SalatStealer hero: GitHub Releases delivery (96.6%), per-build RSA-2048 config, and four live C2 endpoints from chain dead drops."
thumbnail: /assets/img/og-card-salatstealer-salatrust-dec2026.jpg
date: 2026-12-24 12:00:00 +0800
permalink: /2026/12/24/salatstealer-salatrust-four-chain-deaddrop/
categories: [Cybersecurity, Threat Intelligence]
tags: [malware-analysis, salatstealer, webrat, rust, etherhiding, ton, github-releases, infostealer, ioc]
---

## What are SalatStealer, Salatrust and WebRAT?

People who need to reach blocked messaging services often download free proxy tools from GitHub. In December 2026, a wave of trojanized clones of a popular Telegram proxy abused that habit.

**SalatStealer** is a malware-as-a-service information stealer originally written in Go and sold to Russian-speaking affiliates. Over 2025 and 2026, the developers rewrote the core implant in Rust (often tracked as **Salatrust** or **WebRAT**, identifying itself over the network as `salat/2.0`). The Rust build combines credential theft with full remote control: screen capture, webcam access, hidden remote desktop, and reverse network proxying.

The trojanized downloads look and behave like the real software. Attackers clone an open-source repository, leave the source code untouched, copy the legitimate Linux and macOS binaries byte for byte, and replace only the Windows executables with a wrapper that runs both the real proxy and the hidden Rust implant.

To keep infected machines reachable if domains are blocked or taken down, `salat/2.0` uses a multi-blockchain fallback. In December 2026 we statically unpacked three independent builds (without executing any sample) and decoded their encrypted configuration and live blockchain dead drops end to end. The rest of this post is technical.

## Key findings

- **GitHub Releases is now the dominant delivery channel.** Across 2,619 SalatStealer entries in URLhaus's rolling 30-day feed (`recent.csv`, inspected 24 December 2026), **96.6% (2,523/2,612 of the top reporter's filings)** use `github.com/<owner>/<repo>/releases/download/<tag>/<asset>`, up from **70.3% (22,344/31,782)** across the full historical `online.csv` corpus.
- **Clone repositories leave the source tree clean.** Across 13 freshly created clones of `Flowseal/tg-ws-proxy` (`v1.12.0`), non-Windows release assets matched the upstream SHA-256 identically while all four Windows executables were replaced by a 32-bit .NET wrapper bundling the real PyInstaller binary alongside a compressed UPX-packed Rust payload.
- **Every `salat/2.0` build encrypts its configuration with a fresh compile-time RSA-2048 keypair.** Four anti-debug checks silently poison a shared accumulator instead of terminating the process, so naive dynamic analysis yields garbage strings rather than an error.
- **All three analyzed builds share a four-chain blockchain dead-drop resolver.** If five hardcoded primary domains fail, the implant queries smart contracts on **Ethereum, Polygon, Base, and TON**, decrypting an RSA-2048 plus AES-256-CBC envelope that resolves live backup endpoints, including a direct Russian IPv4 C2 on TON.
- **Affiliates chain secondary malware via embedded PowerShell.** One trojanized Telegram proxy build bundled four Base64-encoded PowerShell scripts that add Windows Defender exclusions, disable UAC, and fetch three additional GitHub Release payloads (miner, clipper, and secondary RAT).

{% include figure.html src="/assets/img/og-card-salatstealer-salatrust-dec2026.jpg" alt="SalatStealer salat/2.0 architecture and resolver flow: GitHub Releases clone wrapper (96.6% of top-reporter URLhaus filings), per-build RSA-2048 config with 4 silent anti-debug checks (36/36 slots across 3 builds), four-chain Ethereum/Polygon/Base/TON dead drop, and four resolved defanged live C2 endpoints." caption="Figure 1. SalatStealer (salat/2.0) delivery wrapper, per-build RSA-2048 config protection, four-chain dead drop, and resolved live C2 endpoints on 24 December 2026." eager=true width="1200" height="675" %}

## Silent failure under a debugger

When an analyst loads `salat/2.0` under a debugger or steps through configuration initialization, the binary does not exit or throw an exception.

Instead, four checks run around the stack-assembled RSA-2048 modulus and each ciphertext slot: `PEB->BeingDebugged`, `NtQueryInformationProcess(ProcessDebugPort)`, `NtQueryInformationProcess(ProcessDebugObjectHandle)`, and a 2-millisecond elapsed-time check. If any check trips, the binary atomically XORs a fixed constant into a global accumulator that feeds directly into the big-integer reconstruction.

Modular exponentiation still finishes, and the implant moves on with corrupted domains and contract addresses. Static extraction of the clean arithmetic spans recovers all 12 configuration slots per build cleanly (36/36 slots across three independent December 2026 builds).

## How we graded the evidence

Each factual claim below carries an explicit evidence grade so direct observations stay separate from inference and prior reporting.

| Claim | Grade |
|---|---|
| URLhaus release-vs-raw delivery split (2,619 recent rows, 31,786 online rows) | **Measured**: counted from local feed exports (24 Dec 2026) |
| Non-Windows release assets match upstream `Flowseal/tg-ws-proxy` SHA-256; Windows assets embed original binary plus compressed UPX PE | **Verified**: byte-level hash comparison and static decompression |
| 36/36 RSA-2048 config slots across 3 builds and 4/4 live blockchain dead drops decrypted | **Verified**: static decryption and Adler-32 unpack verification |
| Multi-stage chain from `TgWsProxy` binder to secondary clipbanker/miner/worm drops | **Observed**: extracted from `.rdata` PowerShell bundle |
| Affiliate cluster migrating from SalatStealer to Remus | **Published**: Unit 42 (23 Dec 2026) |
| Exact operator identity and downstream panel victim counts | **Unresolved** |

## GitHub Releases trojanization: clean source, backdoored Windows assets

In the December 2026 wave targeting Russian-speaking users of `Flowseal/tg-ws-proxy` (`v1.12.0`), defenders scanning only committed Git files miss the payload completely.

Comparing 19 live trojanized Windows executables across 13 clone accounts against all four official upstream v1.12.0 binaries showed a repeatable split:

| Asset class | Upstream `Flowseal/tg-ws-proxy` v1.12.0 | Clone repositories (Dec 2026) |
|---|---|---|
| Linux / macOS / Android release assets | Official release binaries | Byte-for-byte identical SHA-256 (e.g., `TgWsProxy_linux_amd64` `abbd37b1...`) |
| Windows `.exe` assets (`windows`, `win7_64`, `win7_32`, `arm64`) | Official PyInstaller executables | Replaced by 32-bit .NET wrappers (~1.3 MB larger than upstream) |
| Committed Git source tree | Clean Python/Go proxy source | Clean mirror |

Inside each trojanized Windows executable, a minimal 32-bit .NET wrapper carries two embedded manifest resources:

1. An exact, unmodified copy of the official upstream PyInstaller executable, launched so the victim sees a functioning Telegram proxy.
2. A custom-framed compressed payload (an 8-byte little-endian `Int64` declaring the exact uncompressed size, followed by a `GZipStream`), decompressed to disk as `TgWsProxyHelper.exe` and spawned hidden.

In the broader URLhaus corpus, the shift away from raw branch scripts is clear:

| URLhaus feed (24 Dec 2026) | Total SalatStealer rows | `github.com/.../releases/download/...` (top reporter) | `raw.githubusercontent.com/.../refs/heads/...` (top reporter) | Dominant extensions |
|---|---:|---:|---:|---|
| `recent.csv` (rolling 30d) | 2,619 | **96.6%** (2,523/2,612) | 3.4% (89/2,612) | Releases: `.exe` 1,717, `.zip` 480, `.rar` 326 |
| `online.csv` (all active) | 31,786 | **70.3%** (22,344/31,782) | 29.7% (9,438/31,782) | Raw: `.bat` 6,275, `.exe` 3,127 |

## Inside `salat/2.0`: the Rust rewrite behind WebRAT

Decompressing the Stage 2 binary from `TgWsProxy_windows_7_64bit.exe` and two standalone December 2026 releases (`webrat.exe` v1.3 and `yaroslav.exe` v1.0) produced three distinct ~2.4–2.5 MB UPX 5.20 (`M_LZMA`) x64 executables. All three unpacked statically to ~6.54–6.55 MB Rust PEs (`x86_64-pc-windows-gnu`, verified by exact UPX Adler-32 checksums).

| Build | Source | Packed size | Unpacked size | Adler-32 | Mutex |
|---|---|---:|---:|---|---|
| `tgws` | `TgWsProxy_windows_7_64bit.exe` wrapper | 2,415,104 B | 6,550,052 B | `0xb5a9d694` | `Global\WEBR_KNLEX3EVZBQK` |
| `webrat_1.3` | Standalone release `webrat.exe` | 2,411,008 B | 6,541,860 B | `0xb9a96cd4` | `Global\WEBR_4BFTMB5H6V3C` |
| `yaroslav_1.0` | Standalone release `yaroslav.exe` | 2,555,904 B | 6,537,764 B | `0x924f49c0` | `Global\WEBR_ALVEBEV674RR` |

Recovered crate paths and module strings (`tokio 1.51.0`, `rustls 0.23.40`, `h3-quinn 0.0.10`, `ring 0.17.14`, `chacha20poly1305 0.10.1`, `nokhwa-core 0.1.9`, `winreg 0.52.0`) map the implant's capabilities:

- **Transport and DNS evasion:** Native HTTP/2 and HTTP/3 over QUIC with `User-Agent: salat/2.0`, C2 routes `/sal/` and `/qqkb/`, and custom headers `X-HWID` and `X-Offset`. Name resolution fails over across three DNS-over-HTTPS endpoints (`https://1.1.1.1/dns-query?name=`, `https://8.8.8.8/resolve?name=`, and `https://dns.google/resolve?name=`) using `Accept: application/dns-json`.
- **Credential and wallet theft (`src/makelog/invdump/`):** Targets more than 25 Chromium-based browsers, Gecko/Firefox profiles, Steam, Telegram sessions, and over 50 browser cryptocurrency wallet extensions. Includes **Chromium App-Bound Encryption** bypass logic combining user DPAPI, SYSTEM-token impersonation, AES-GCM, and ChaCha20-Poly1305.
- **Interactive RAT and hidden RDP:** Live DXGI screen capture (`src/dxgi_capture.rs`), webcam and audio capture, reverse SOCKS5 and port forwarding (`src/tunnel.rs`), remote shell, file manager, task manager, and an embedded Rust RDP client (`rdp_child/src/{credssp,pipe,rdp,sspi,tls}/*.rs`).
- **Affiliate PowerShell post-install bundle:** A Base64 block in `.rdata` stores the per-build `Global\WEBR_*` mutex, a 20-character build token, and optional PowerShell scripts. Both standalone builds carried a Windows Defender `Add-MpPreference -ExclusionPath` script covering SpecialFolders `36, 38, 42, 26, 28`. The `tgws` build added UAC disablement (`EnableLUA = 0`), a support-tool downloader, and a Russian-commented persistence script (`Test-MinerRunning` / `Test-RatPresent`) that pulls three secondary GitHub Release payloads, including an already URLhaus-tracked clipbanker (`MotormanCompute/una`, `service.exe`) plus a miner and secondary RAT dropped under `%LOCALAPPDATA%\Microsoft\EdgeUpdate\taskhostw.exe`.

## Two-tier RSA-2048 protection and four-chain blockchain dead drops

Every `salat/2.0` binary uses two separate 2048-bit RSA layers:

1. **Per-build ephemeral RSA-2048 (config obfuscation):** Generated fresh at compile time (all three builds held distinct 2048-bit moduli with `e = 65537`), split into two 256-byte XOR shares assembled via stack arithmetic. All 12 configuration slots in each binary decrypt via `c^e mod n`.
2. **Global dead-drop RSA-2048 (on-chain C2 authentication):** A single static 2048-bit modulus shared identically across all three builds and used by both the EVM (`src/rpcs.rs`) and TON parsers.

Decrypting all 36 compile-time slots across the three builds showed that **all three share the exact same C2 domains, smart-contract slots, and shared 32-byte key**, differing only in a per-build 32-byte session/panel key, mutex, build token, and optional PowerShell scripts.

```
[GitHub Release .exe] -> [.NET wrapper: real proxy + GZipStream]
  -> [UPX 5.20 M_LZMA x64 PE] -> [Unpacked Rust salat/2.0]
       |
       +-> 5 Primary C2 domains (compile-time RSA-2048)
       |     fsbrf[.]org | morkovka[.]cn | wruser[.]org | cazar[.]cc | sa1atik[.]cn
       |
       +-> 4-Chain Dead-Drop Fallback (shared RSA-2048 -> AES-256-CBC)
             Ethereum -> ["hxxps://cazar[.]cc/qqkb/"]
             Polygon  -> ["hxxps://morkovka[.]cn/sal/"]
             Base     -> ["hxxps://morkovka[.]cn/qqkb/"]
             TON      -> ["hxxps://195.208.21[.]65/sal/"]
```

When primary domains fail, the implant fetches an envelope formatted as `<base64(p1)>.<base64(p2)>` from three EVM smart contracts (via JSON-RPC `eth_call`) and one TON smart contract (via `tonapi.io` / `orbs.network` BOC snake-cell storage):

1. `p1` (256 bytes) is transformed with `p1^65537 mod N_deaddrop` and validated against PKCS#1 v1.5 Type 2 padding (`0x00 0x02 ... 0x00 <32-byte key>`), yielding a per-chain **AES-256 key**.
2. `p2` (48 bytes) splits into a 16-byte IV and 32-byte ciphertext, decrypting via **AES-256-CBC** to a JSON array of active C2 URLs.

Reading all four chains passively on 24 December 2026 decrypted **4/4 live backup endpoints**:

| Blockchain | Transport / query | Live decrypted C2 (24 Dec 2026) | Status on 24 Dec 2026 |
|---|---|---|---|
| Ethereum mainnet | JSON-RPC `eth_call` | `["hxxps://cazar[.]cc/qqkb/"]` | Active behind Cloudflare |
| Polygon mainnet | JSON-RPC `eth_call` | `["hxxps://morkovka[.]cn/sal/"]` | Active DNS (origin currently returning HTTP 523) |
| Base mainnet | JSON-RPC `eth_call` | `["hxxps://morkovka[.]cn/qqkb/"]` | Active DNS (origin currently returning HTTP 523) |
| TON mainnet | `tonapi.io` / `orbs.network` BOC cell | `["hxxps://195.208.21[.]65/sal/"]` | Bare Russian IP (SpaceWeb), last rotated 1 Nov 2026 |

Historical transactions on the TON contract also captured an operator slip: on **23 September 2026 at 17:44 UTC** (the same day `cazar[.]cc`'s RDAP record updated), the operator pushed a hex-encoded copy of Polygon's `morkovka[.]cn/sal/` ciphertext, then re-published the raw ASCII envelope nine minutes later (`17:53 UTC`) before rotating TON to bare IP `195.208.21[.]65/sal/` on **1 November 2026**.

*Note on withheld material:* We are withholding the four smart-contract addresses, associated deployer/owner wallets, the static dead-drop RSA modulus, and the four anti-debug poison constants so defenders and researchers can continue monitoring C2 rotations without prompting an immediate key/contract reset.

## Infrastructure and C2 resilience

Across the five hardcoded primary domains (all previously reported on ThreatFox between April and December 2026), three remain operationally active or configured as of 24 December 2026:

- `fsbrf[.]org`: registered 16 October 2026, resolves directly without CDN proxying to Russian hosting.
- `cazar[.]cc`: registered 10 September 2026 (updated 23 September 2026), active behind Cloudflare.
- `morkovka[.]cn`: active DNS behind Cloudflare, returning HTTP 523 (origin unreachable) on 24 December 2026.
- `wruser[.]org`: registered 23 April 2026, currently returning empty A records (parked/rotated).
- `sa1atik[.]cn`: NXDOMAIN (retired).

Combining Cloudflare-proxied domains with direct Russian hosting and a bare-IP TON dead drop (`195.208.21[.]65`, previously filed on ThreatFox in October 2026) reflects a practical constraint: Russian ISP throttling of Cloudflare TLS/ECH breaks standard CDN-fronted C2 for domestic victims, so the operator maintains unproxied Russian fallback endpoints alongside CDN domains.

## Attribution

We make no attribution to a named threat actor group.

Public reporting links SalatStealer and WebRAT to a Russian-speaking MaaS ecosystem promoted on Telegram, and Unit 42 reported on 23 December 2026 that one tracked affiliate shifted from SalatStealer to Remus. Our static decryption confirms that two independent GitHub distribution clusters (the December `TgWsProxy` clone wave and standalone `webrat.exe` / `yaroslav.exe` builds) share the exact same five primary domains, four dead-drop contracts, and global dead-drop RSA modulus, confirming common MaaS infrastructure underneath separate affiliate delivery campaigns.

## Detection

Network and host hunting rules that do not depend on short-lived file hashes:

- **Network egress:**
  - HTTP/2 or HTTP/3 requests carrying `User-Agent: salat/2.0` or custom headers `X-HWID` and `X-Offset` to paths `/sal/` or `/qqkb/`.
  - Unusual DoH `application/dns-json` queries directly to `1.1.1.1/dns-query`, `8.8.8.8/resolve`, or `dns.google/resolve` from non-browser processes.
  - Unexpected JSON-RPC `eth_call` traffic to public EVM RPCs or `/blockchain/accounts/` requests to `tonapi.io` / `orbs.network` from unsigned Windows executables.
- **Endpoint / host telemetry:**
  - Mutex creation matching `Global\WEBR_[A-Z0-9]{12}`.
  - Unsigned .NET executables dropping and executing `TgWsProxyHelper.exe` or spawning PowerShell `Add-MpPreference -ExclusionPath` targeting SpecialFolders `36, 38, 42, 26, 28` alongside `EnableLUA = 0`.
  - Secondary persistence writing `%LOCALAPPDATA%\Microsoft\EdgeUpdate\taskhostw.exe`.
- **Detection blind spots:**
  - Scanning only committed Git source files in cloned repositories will **miss** the `TgWsProxy` wave entirely because the payload lives solely in GitHub Release binary assets.
  - Blocking only the five hardcoded domains misses hosts that fail over to Ethereum, Polygon, Base, or TON dead drops.
  - Static string signatures on unpacked strings miss UPX-packed binaries on disk, while basic dynamic sandbox detonation under a debugger triggers silent RSA config poisoning and suppresses real C2 traffic.

## Remediation

Ordered by effort:

- **Minutes (immediate containment):** Block the active C2 domains, bare IP, and `/sal/` + `/qqkb/` + `User-Agent: salat/2.0` signatures in egress proxies and DNS firewalls. Hunt EDR telemetry for `Global\WEBR_*` mutexes and `TgWsProxyHelper.exe`.
- **Hours (host recovery):** Any host that executed a trojanized `TgWsProxy` release should be treated as fully compromised: revoke browser-stored sessions and cookies (assuming Chromium App-Bound bypass succeeded), rotate Steam and Telegram sessions, drain/rotate any locally stored cryptocurrency wallets, inspect `%LOCALAPPDATA%\Microsoft\EdgeUpdate\taskhostw.exe` and scheduled tasks, and remove unauthorized Windows Defender exclusions (`Get-MpPreference`).
- **Ongoing (supply-chain hygiene):** Verify GitHub Release binary hashes against the canonical upstream repository (`Flowseal/tg-ws-proxy`) rather than trusting freshly created clone accounts, and alert on unexpected non-browser DoH and public blockchain RPC egress.

## Open questions

- **Affiliate migration scale:** Unit 42 documented one cluster moving from SalatStealer to Remus in late December 2026; whether `TgWsProxy` clone operators follow or continue running `salat/2.0` into Q1 2027 remains open.
- **Unresolved historical TON payload:** The initial TON contract update on 23 August 2026 (`09:12 UTC`) did not decrypt under the current global dead-drop modulus, suggesting an earlier key generation before the September 2026 rollout.
- **True infection volume:** Because the WebRAT operator API requires authentication, total active victim counts cannot be measured from the infrastructure.

## Indicators of compromise (24 December 2026)

All live network indicators are defanged and dated. Retired domains are marked so they do not pollute active blocklists.

| Type | Indicator | First / last verified | Status | Context |
|---|---|---|---|---|
| Domain | `fsbrf[.]org` | Verified 24 Dec 2026 | Active | Primary `salat/2.0` C2 (ThreatFox since Nov 2026) |
| Domain | `cazar[.]cc` | Verified 24 Dec 2026 | Active | Primary C2 + Ethereum dead-drop target (`/qqkb/`) |
| Domain | `morkovka[.]cn` | Verified 24 Dec 2026 | Active DNS (523) | Primary C2 + Polygon (`/sal/`) & Base (`/qqkb/`) target |
| IPv4 | `195.208.21[.]65` | Verified 24 Dec 2026 | Active on TON | TON dead-drop bare IP (`hxxps://195.208.21[.]65/sal/`; ThreatFox Oct 2026) |
| Domain | `webrat[.]to` | Verified 24 Dec 2026 | Active | WebRAT panel domain (ThreatFox) |
| Domain | `wruser[.]org` | Checked 24 Dec 2026 | Retired / parked | Hardcoded slot; empty DNS A record |
| Domain | `sa1atik[.]cn` | Checked 24 Dec 2026 | Retired (NXDOMAIN) | Hardcoded slot; NXDOMAIN |
| URL | `hxxps://github[.]com/MotormanCompute/una/releases/download/una/service.exe` | Verified 24 Dec 2026 | Active | Secondary clipbanker dropped by `tgws` PowerShell (URLhaus ID 4084615) |
| SHA-256 | `13089e57a8523275f6f9281c2dd273ad0f076e3fdbb2c10362107756ee35bf9b` | 24 Dec 2026 | Sample | Trojanized `TgWsProxy_windows_7_64bit.exe` (.NET binder) |
| SHA-256 | `107a62e93663b29619ab2a0ca9aa198ce48d32b3ec5adbbb1b3d6d5eced71288` | 24 Dec 2026 | Sample | Trojanized `TgWsProxy_windows.exe` (.NET binder) |
| SHA-256 | `b30c94082ac92dbf23eeb43d8741ff57cfad858fd48737c559cd009f4a08edc6` | 24 Dec 2026 | Sample | Trojanized `TgWsProxy_windows_7_32bit.exe` (.NET binder) |
| SHA-256 | `f2d1ad3aae9c0076a758af6f77510d06c3e6a67ded29a69b06f41201f506eced` | 24 Dec 2026 | Sample | Trojanized `TgWsProxy_windows_arm64.exe` (.NET binder) |
| SHA-256 | `79d5ec7bbec8e751dcac66e2a6726f9e47247110b3b8eec5e826c6ca325cb46e` | 24 Dec 2026 | Sample | Extracted UPX `TgWsProxyHelper.exe` (`salat/2.0`) |
| SHA-256 | `547bd423e35ae594d67f7e38d3b291651e22b27497d4610503887883e0d9cae6` | 24 Dec 2026 | Sample | Standalone UPX `webrat.exe` v1.3 (`salat/2.0`) |
| SHA-256 | `2567e802a99f0150c409b82f10f141b2d2735c6c7faec17a9cfd884f7bd87217` | 24 Dec 2026 | Sample | Standalone UPX `yaroslav.exe` v1.0 (`salat/2.0`) |
| SHA-256 | `4b836490f1f67c15d5894eaf14abd181838fdf83e9d25c4395529c6bffb3b20e` | 24 Dec 2026 | Unpacked | Statically unpacked `tgws` Rust `salat/2.0` binary |
| SHA-256 | `474f91878ec11abfb4f1e72597071589cac87f7d206e122e1aced749a2c844ef` | 24 Dec 2026 | Unpacked | Statically unpacked `webrat_1.3` Rust `salat/2.0` binary |
| SHA-256 | `fd8bee334831fd90e8b89176d61c490e0737774afff634dacfe71c480aef06b7` | 24 Dec 2026 | Unpacked | Statically unpacked `yaroslav_1.0` Rust `salat/2.0` binary |

**Closest ATT&CK mapping:** T1195.002 (compromise software supply chain / trojanized releases), T1027.002 (software packing: UPX LZMA), T1622 (debugger evasion via silent config poisoning), T1071.001 (HTTP/2 & HTTP/3 QUIC web protocols), T1071.004 (DNS-over-HTTPS), T1102.001 (dead-drop resolver across EVM & TON blockchains), T1555.003 (credentials from web browsers including App-Bound decryption), T1562.001 (impair defenses: Defender exclusions and UAC disable).

## References

- abuse.ch URLhaus & ThreatFox: [SalatStealer / WebRAT community corpus](https://threatfox.abuse.ch/browse/malware/win.salatstealer/)
- Official upstream software impersonated by this wave: [Flowseal/tg-ws-proxy](https://github.com/Flowseal/tg-ws-proxy)
- Palo Alto Networks Unit 42: [Campaign switches from SalatStealer to Remus](https://github.com/PaloAltoNetworks/Unit42-timely-threat-intel/blob/main/2026-12-23-Campaign-switches-from-SalatStealer-to-Remus.txt) (23 Dec 2026)
- Related on this blog: [The 404 that still calls home – auditing one PolinRider node a month after the wave (Dec 2026)](/2026/12/16/polinrider-node-autopsy/)

## Timeline

| Date | Event |
|---|---|
| 25 April 2026 | `sa1atik[.]cn` first filed on ThreatFox as SalatStealer C2 (now NXDOMAIN) |
| 23 August 2026 | TON dead-drop smart contract deployed with initial update |
| 10 September 2026 | `cazar[.]cc` registered |
| 23 September 2026 | `cazar[.]cc` RDAP updated; TON contract updated three times (`17:44` hex-encoded mistake, `17:53` & `18:11 UTC` raw `morkovka[.]cn/sal/`) |
| 16 October 2026 | `fsbrf[.]org` registered |
| 24 October 2026 | `195.208.21[.]65:443` first reported on ThreatFox as a WebRAT TON dead-drop IP |
| 1 November 2026 | TON smart contract rotated to `["hxxps://195.208.21[.]65/sal/"]` |
| 20–28 November 2026 | Rust `salat/2.0` endpoints (`/qqkb/`, `/sal/`, QUIC) widely observed on ThreatFox across `morkovka[.]cn`, `cazar[.]cc`, `fsbrf[.]org`, and `wruser[.]org` |
| 1 December 2026 | Secondary clipbanker `MotormanCompute/una/releases/download/una/service.exe` logged on URLhaus |
| 22–24 December 2026 | 13+ trojanized `Flowseal/tg-ws-proxy` v1.12.0 clone accounts observed live; 3 independent `salat/2.0` builds statically unpacked (36/36 RSA slots and 4/4 live blockchain dead drops decoded) |

## FAQ

### What is the difference between SalatStealer, Salatrust, and WebRAT?

SalatStealer started as a Go-based infostealer sold as malware-as-a-service. Salatrust and WebRAT refer to its Rust rewrite (`salat/2.0`), which combines browser and cryptocurrency wallet theft (including Chromium App-Bound decryption) with interactive RAT features such as DXGI screen capture, reverse SOCKS5, and an embedded hidden RDP client.

### How does the December 2026 TgWsProxy campaign evade GitHub source-code scanning?

The clone repositories mirror the clean source tree of `Flowseal/tg-ws-proxy` and copy the official Linux, macOS, and Android release binaries byte for byte. Only the four Windows `.exe` GitHub Release assets are replaced with a 32-bit .NET wrapper that executes both the real proxy and a hidden UPX-packed `salat/2.0` payload (`TgWsProxyHelper.exe`).

### Why does `salat/2.0` produce garbage C2 domains when run in a debugger?

Each build encrypts its 12 configuration slots with a compile-time 2048-bit RSA keypair and runs four anti-debug checks (`BeingDebugged`, `ProcessDebugPort`, `ProcessDebugObjectHandle`, and a 2-millisecond timing check). Rather than crashing or exiting, any failed check silently XORs a poison value into the RSA reconstruction state so decryption outputs corrupted bytes.

### How does SalatStealer use Ethereum, Polygon, Base, and TON as C2 dead drops?

If all five hardcoded primary C2 domains fail, `salat/2.0` reads a two-part Base64 string from smart contracts on Ethereum, Polygon, Base (via `eth_call`), and TON (via `tonapi.io` / `orbs.network`). The first 256-byte part is transformed with an embedded RSA-2048 public key (`e = 65537`, PKCS#1 v1.5 Type 2) to recover a 32-byte AES-256 key, which decrypts the second part via AES-256-CBC into a JSON list of active C2 URLs.

### How can defenders detect `salat/2.0` without relying on short-lived file hashes?

Monitor egress for `User-Agent: salat/2.0`, paths `/sal/` and `/qqkb/`, headers `X-HWID` and `X-Offset`, non-browser DNS-over-HTTPS queries to `1.1.1.1`/`8.8.8.8`/`dns.google`, and unexpected `eth_call` or `tonapi.io` traffic. On endpoints, alert on `Global\WEBR_*` mutex creation, `TgWsProxyHelper.exe`, Defender exclusion commands targeting SpecialFolders `36, 38, 42, 26, 28`, and persistence at `%LOCALAPPDATA%\Microsoft\EdgeUpdate\taskhostw.exe`.
