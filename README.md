# A-SSIST product website

The static product website is configured for [assist.nordiclabs.tech](https://assist.nordiclabs.tech/). It uses the A-SSIST brand and illustrative Northstar demonstration screens. Demo requests go to a-ssist@nordiclabs.tech.

Run `python3 -m http.server 8000 --directory website` from the application workspace, or `python3 -m http.server 8000` from this directory. Open `http://localhost:8000`.

`assets/site-chrome.css` follows the Nordic Labs Tech header and footer. The homepage banner uses the 720p and 480p MP4s and the static poster in `assets/film/`. The browser pauses the video when the banner leaves the viewport or the tab is hidden. Visitors who prefer reduced motion or use data saving can play it explicitly.
