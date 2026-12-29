---
title: "Q4 2026 SEO Poisoning: 40 Malaysian and Singaporean Sites Serving Gambling Spam"
description: "We tested 85 Malaysian and Singaporean sites linked to gambling spam. 40 were serving it, and nine of those showed no gambling title in Google."
image: /assets/img/figure1-q4-sile-cloak-vs-browser.jpg
thumbnail: /assets/img/figure1-q4-sile-cloak-vs-browser.jpg
date: 2026-12-29 00:00:00 +0800
permalink: /2026/12/29/q4-seo-poisoning-my-sg/
categories: [Cybersecurity, Threat Intelligence]
tags: [seo-cloaking, gambling, malaysia, singapore, website-hijack, seo-gate, brand-protection, threat-intelligence, gov-my, edu-sg]
---

We checked 85 websites in Malaysia and Singapore linked to gambling spam. **We confirmed that 40 were serving it** in December 2026.

| Confirmed serving gambling content | Malaysia | Singapore | Total |
|---|---|---|---|
| Shown to crawlers, not to normal visitors | 7 | 5 | 12 |
| In the page everyone receives, visible or hidden | 17 | 11 | 28 |
| **Total** | **24** | **16** | **40** |

For the other 45, we could not confirm gambling content. That is not a clean bill of health: many returned errors or did not respond, and two carried spam user profiles. Two of the 40 showed the casino on one test only. The tables below list only the 40 we confirmed.

**Disclosure:** we reported these hosts to MyCERT and SingCERT on 29 December 2026.

{% include figure.html src="/assets/img/figure1-q4-sile-cloak-vs-browser.jpg" alt="Same URL seen as Googlebot and as a normal browser" caption="Figure 1. www.sile.edu.sg, the Singapore Institute of Legal Education. Left: as Googlebot receives it. Right: in a normal browser. Captured 29 December 2026." eager=true width="1200" height="376" %}

## Why your own check can pass

You visit your site directly. The attacker is waiting for someone else: a search crawler, or a visitor arriving from Google.

Take `yide.com.my`, Yayasan Islam Darul Ehsan. Googlebot received a casino article inside the foundation's own header and menu. A browser received a 404.

{% include figure.html src="/assets/img/figure4-q4-yide-article-vs-404.jpg" alt="Casino article inside a foundation's navigation, beside a 404" caption="Figure 2. The same URL as Googlebot (left) and as a browser (right). Captured 29 December 2026." width="1200" height="376" %}

A clean search result is no guarantee either. Nine hosts were serving gambling content while Google showed no gambling title for them.

## Malaysia: one kit, three councils

Four government hosts returned a `robots.txt` signed by the seo-gate kit:

```
# seo-gate
User-agent: *
Allow: /
Disallow: /__seo_pool_refresh__
Sitemap: https://<host>/__seo_sitemap.xml
```

- **Batu Pahat:** `myep.mpbp.gov.my` and `smartgis.mpbp.gov.my`
- **Pulau Pinang:** `vip.mbpp.gov.my`
- **Sungai Petani:** `eaduan.mpspk.gov.my`

Each sitemap listed 21 to 61 Thai-language fake pages. Googlebot received about 318 KB of imitation app-store page; a browser got a 147-byte stub or a `403`.

The pages load assets from `cdn.tigerth.bid`, which the Malspark report marks as the attackers' server. That ties these four councils to the same kit build rather than to a lookalike; their survey counts 2,498 affected websites across 113 countries and names no victim.

{% include figure.html src="/assets/img/figure2-q4-my-gov-serp.jpg" alt="Google results for gov.my with Thai slot keywords" caption="Figure 3. Thai slot titles under .gov.my addresses. Search results show what Google indexed, not what a host serves today; no gambling content was found on the first host when checked. Captured 29 December 2026." width="1200" height="750" %}

### The 24 Malaysian hosts

Government hosts first, then the rest. `How` is the delivery: `Crawler only` means a different
page went to a crawler than to a visitor; `All visitors` means it was in the page everyone
received, visible or hidden with CSS.

| Host | Organisation | How | Detail |
|---|---|---|---|
| `eaduan.mpspk.gov.my` | Majlis Perbandaran Sungai Petani (MPSPK) | Crawler only | `aduan search.cfm เว็บตรง 2026 - Google Pl…` |
| `mdselama.gov.my` | Majlis Daerah Selama (MDS) | Crawler only | `Pools JAKARTAHOKI : Menyingkap Misteri di…` |
| `myep.mpbp.gov.my` | Majlis Perbandaran Batu Pahat (MPBP) | Crawler only | `สล็อต เว็บ 666 โบนัสแตกง่าย - Google Play` |
| `smartgis.mpbp.gov.my` | Majlis Perbandaran Batu Pahat (MPBP) | Crawler only | `pgslot เว็บตรง สล็อตเว็บตรง - Google Play` |
| `vip.mbpp.gov.my` | Majlis Bandaraya Pulau Pinang (MBPP) | Crawler only | `image coordinate system สล็อตออนไลน์ - Go…` |
| `www.ipptar.gov.my` | IPPTAR — Tun Abdul Razak Institute of Broadcasting and … | All visitors | `LIGACIPUTRA` casino page at `/en/` |
| `ginma.com.my` | not established | Crawler only | `เว็บบาคาร่า🌋สล็อตเว็บตรง ค่ายใหญ่ APIแท้ …` |
| `yide.com.my` | Yayasan Islam Darul Ehsan (YIDE) | Crawler only | Casino article to crawlers; 404 to a browser |
| `hualian.org.my` | not established | All visitors | French casino link block, off-screen; links 404 |
| `pws.com.my` | Premier Water Services | All visitors | `Hellmageddon Slot Mechanics Explained in …` |
| `rejang.com.my` | Rejang Medical Centre, Sibu | All visitors | `"Best Time To Play Slot Machine Game Mach…` |
| `thecourts.com.my` | The Courts at KLGCC Resort | All visitors | German, Dutch and Turkish casino text, off-screen |
| `thegemspa.com.my` | The Gem Spa | All visitors | `The ultimate guide to slot machines at Co…` |
| `www.168parkselayang.com.my` | not established | All visitors | `MJ89 Link Login Platform Slot Online Resm…` |
| `www.amca.org.my` | Association of Malaysia Chinese Artistes (AMCA) | All visitors | `LINKG.LIVING >> Viral di Dunia Digital! M…` |
| `www.jpzairport.com.my` | not established | All visitors | `EDDGRA - บาคาร่า สล็อต ฟุตบอล ออนไลน์ รวม…` |
| `www.mfs.org.my` | Malaysian Fisheries Society (MFS) | All visitors | `Festive Megaways Showdown: The Highest‑Pa…` |
| `ydsm.com.my` | Yayasan DiRaja Sultan Mizan (YDSM) | All visitors | `การวิเคราะห์เชิงเศรษฐกิจของสล็อตออนไลน์: …` |
| `apel.aeu.edu.my` | Asia e University (AeU) | All visitors | `Online Slot Malaysia 2026 / Mega888 & 5 L…` |
| `app.uum.edu.my` | Universiti Utara Malaysia (UUM) | All visitors | `History of Slot Machines: From Mechanical…` |
| `hrdf.nhna.edu.my` | Natural Health Naturopathic Academy (NHNA) | All visitors | Dutch casino text, off-screen |
| `situs.tic.edu.my` | TAJ International College | All visitors | `BETSPIN138 : Link Hoki Slot Gacor Hari In…` |
| `stamford.edu.my` | Stamford College | All visitors | `Stay Online Casino Australia / Stamford C…` |
| `study.umcced.edu.my` | Universiti Malaya Centre for Continuing Education (UMCCed) | All visitors | `Steampunk Queen Slot Review: A Victorian …` |

## Singapore

Five hosts cloaked. `www.sile.edu.sg` (a statutory body), `www.promanage.com.sg` and `greatcity.com.sg` did so every time we tested. A nursing home and an eye clinic did so once, then showed the real site.

`greatcity.com.sg` is easy to miss: its title looks normal, but Googlebot received 1,000 extra links under `/out/news/`.

{% include figure.html src="/assets/img/figure3-q4-sg-greatcity-serp.jpg" alt="Singapore supplier listed with an Indonesian casino title" caption="Figure 4. A Singapore sugarcane supplier listed by Google under a casino title. Captured 29 December 2026." width="1200" height="675" %}

### The 16 Singapore hosts

Same columns. None are government. Five are crawler-only, and two of those five were seen on one
test only.

| Host | Organisation | How | Detail |
|---|---|---|---|
| `www.thknh.org.sg` | Thye Hua Kwan (nursing home) | Crawler only | Casino page to crawlers, seen once only |
| `greatcity.com.sg` | Great City Sugarcane Supplier | Crawler only | 1,000 extra links under `/out/news/` to crawlers only |
| `www.eyespecialistclinic.com.sg` | Eye Specialist Clinic | Crawler only | Casino page to crawlers, seen once only |
| `www.promanage.com.sg` | ProManage Consulting & Management | Crawler only | `Pola Slot PG Scatter Terus - Info Jam Gac…` |
| `www.sile.edu.sg` | Singapore Institute of Legal Education (SILE) | Crawler only | `PASTIHOKI : Terus Cair Tanpa Proses Lama …` |
| `ifl.org.sg` | Institute for Financial Literacy (IFL) | All visitors | `A Slot Bonus Label Needs to Say What the …` |
| `www.shanyou.org.sg` | Shan You Social Service Agency | All visitors | `﻿How Slot RTP Affects Your Chances , Key …` |
| `www.youthreach.org.sg` | YouthReach | All visitors | `SLOT 4D Trik Kenali Simbol Slot Gacor JAM…` |
| `asiawidefranchise.com.sg` | Asiawide Franchise Consultants | All visitors | `สล็อต Archives - Asiawide Franchise Consu…` |
| `lew.com.sg` | LC Engineering Services (LEW) | All visitors | `Slot Volatility Explained Your Guide to H…` |
| `petmaster.com.sg` | Pet Master | All visitors | `Search - heading_tag【LXHJ.net】toto138 tog…` |
| `thehrecology.com.sg` | not established | All visitors | `SLOT TOTO Panduan Awal Togel Malam Ini Ga…` |
| `www.avertek.com.sg` | Avertek Enterprises Pte Ltd | All visitors | `﻿How to Read Slot Paytables Quickly , Saf…` |
| `www.dpmaster.com.sg` | DP-Master | All visitors | `Can a Slot Machine Be Due for a Win? / DP…` |
| `www.fgwilson.com.sg` | FG Wilson | All visitors | `How To Win At Slots: Top Ideas To Boost Y…` |
| `www.spi.edu.sg` | Singapore Polytechnic International | All visitors | `Spin Macho Slot Fever Explodes With Wild …` |

## Spam hidden in plain pages

Three Malaysian sites served every visitor the same page, with casino text pushed off-screen:

- `hualian.org.my`: French casino links, though the linked articles returned 404.
- `thecourts.com.my`: German, Dutch and Turkish casino text.
- `hrdf.nhna.edu.my`: Dutch casino text and links.

All three returned `403` to our imitation Googlebot, so a crawler test alone would have missed them.

## Check your site

```bash
SITE=your-site.example
PC="Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/143.0.0.0 Safari/537.36"
PHONE="Mozilla/5.0 (Linux; Android 14) Chrome/143.0.0.0 Mobile Safari/537.36"
BOT="Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)"

# 1. kit signature
curl -sSL -A "$PC" "https://$SITE/robots.txt" | grep -E 'seo-gate|__seo_pool_refresh__'

# 2. visitor vs crawler
curl -sSL -A "$PC"  "https://$SITE/" -o visitor.html
curl -sSL -A "$BOT" "https://$SITE/" -o bot.html
wc -c visitor.html bot.html

# 3. visitor arriving from Google
for L in th-TH pt-BR; do
  curl -sS -i -A "$PHONE" -e https://www.google.com/ -H "Accept-Language: $L" "https://$SITE/" | head -40
done

# 4. text pushed off-screen
grep -nE 'left:\s*-[0-9]{3,}px|text-indent:\s*-[0-9]{3,}px' visitor.html
```

Look for gambling text, unfamiliar links and unexpected redirects. Step 4 only finds leads: it misses other hiding methods and also matches legitimate code. Check inner pages too, and use **URL Inspection → Test live URL** in Google Search Console.

A negative result does not prove your site is clean.

## If you find something

1. Save logs and a copy of the server before changing anything.
2. Take affected pages offline, and tell your hosting provider and MyCERT or SingCERT.
3. Find the way in. On IIS, check for unexpected global modules such as `StaticSupportModule` and `HttpSupportModule`. On PHP, check `auto_prepend_file` and unfamiliar folders such as `.seo/`.
4. Rebuild from a clean backup, patch, and replace all passwords and keys.

---

## References

1. Malspark, *Hacked Government Sites Used for Online Casinos* — the report that describes the kit, its `robots.txt` signature and the `cdn.tigerth.bid` infrastructure: <https://malspark.com/blog/hacked-government-sites-online-casinos/>
2. Amirul Cyber, *Your Website Is a Casino on Google* (9 September 2026) — our first pass over the same campaign, with the September hosts we re-tested for this post: <https://amirulcyber.com/2026/09/09/your-website-is-a-casino-on-google/>

---

Amirul Cyber offers **security assessment and penetration testing consultation**, including checks for what your website serves to search engines. **[Contact us](https://amirulcyber.com)** or visit [amirulcyber.carrd.co](https://amirulcyber.carrd.co).
