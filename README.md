# SidelineReel: right kid, right cover

Clickable prototype for the Product Manager assessment at [Ajaia](https://ajaia.ai).

Live page: https://wangxuzhou666-arch.github.io/ajaia-pm-assessment/

1. The coach checks clips where the jersey number is in doubt.
2. The coach sees every kid's cover, then sends.
3. A parent opens the reel and can tap "Not my kid". The clip goes back to the coach.

In the coach flow, names are made up, clips are drawn in SVG, and the number reading is scripted.

`detect.html` runs a real person detector in the browser on a real photo. It finds people and cuts
them out. It does not recognize faces, and no photo is uploaded. The coach picks the name.

Plain HTML, CSS and JavaScript with no build step. Serve the folder to run it, for example with
`python3 -m http.server`. The coach flow also opens straight from `index.html`.

Credits: MediaPipe Tasks Vision 0.10.14 and EfficientDet Lite0 in `vendor/`, Apache 2.0.
`match.jpg` is a U.S. Navy photo in the public domain.
