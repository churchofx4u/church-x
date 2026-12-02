# Offline Bible text

Bundled for Worship With Me so scripture slides work with no network and no API keys.
Only public-domain translations are included.

| Folder | Translation | License | Source |
|--------|-------------|---------|--------|
| `web/` | World English Bible (WEB) | Public domain (Rainbow Missions / eBible.org) | [midvash/bible-data](https://github.com/midvash/bible-data) (public-domain WEB) |
| `kjv/` | King James Version (1769 standard text) | Public domain in the U.S. and most countries. In the United Kingdom, printing rights are held under Crown letters patent. | [eBible.org eng-kjv2006](https://ebible.org/find/details.php?id=eng-kjv2006) · [download](https://ebible.org/Scriptures/eng-kjv2006_vpl.zip) |
| `asv/` | American Standard Version (1901) | Public domain | [eBible.org eng-asv](https://ebible.org/find/details.php?id=eng-asv) · [download](https://ebible.org/Scriptures/eng-asv_vpl.zip) |
| `bsb/` | Berean Standard Bible (BSB) | Public domain: dedicated to the public domain on April 30, 2023 ([berean.bible/terms.htm](https://berean.bible/terms.htm), checked Nov 30, 2026) | [eBible.org engbsb](https://ebible.org/find/details.php?id=engbsb) · [download](https://ebible.org/Scriptures/engbsb_vpl.zip) |
| `rv1909/` | Reina-Valera 1909 (Spanish) | Public domain (dominio público) | [eBible.org spaRV1909](https://ebible.org/find/details.php?id=spaRV1909) · [download](https://ebible.org/Scriptures/spaRV1909_vpl.zip) |

Each folder has an `index.json` with the license note and source URL, and one JSON file per book (`{ "chapter": { "verse": "text" } }`). Book ids and file names are the same in every folder.

Notes on the text:

- KJV, ASV and RV1909: the square brackets the source uses to mark supplied words, and the KJV paragraph marks (¶), were removed. The words themselves are unchanged.
- BSB is verbatim. A few verses that the BSB itself leaves out (for example Matthew 17:21) are missing, and the app skips them inside a range.
- BSB attribution (appreciated, not required): *The Holy Bible, Berean Standard Bible, BSB is produced in cooperation with Bible Hub, Discovery Bible, OpenBible.com, and the Berean Bible Translation Committee. This text of God's Word has been dedicated to the public domain.*

**Not included:** NIV, ESV, NKJV, NLT, or any other licensed translation. Do not add those here.

Each `index.json` is listed in `sw.js` for install-time cache. Book files are fetched on demand and cached by the service worker on first use. "Save this translation for offline use" in the app fetches all 66 books of the chosen translation so it works later with no network.
