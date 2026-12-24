# SidelineReel: right kid, right cover

Clickable prototype for the Product Manager assessment at [Ajaia](https://ajaia.ai).

Live page: https://wangxuzhou666-arch.github.io/ajaia-pm-assessment/

1. A real person detector finds the players in a photo and cuts each one out. The coach names them.
2. The coach sees every family's cover, then sends. Anyone not confirmed gets an avatar.
3. A parent plays the reel and can tap "Not my kid". It goes back to the coach.

The detector runs in the browser. It finds people, it does not recognize faces, and no photo is
uploaded. Names are made up, adults stand in for kids, and the reel is a camera move on one photo.

`numbers.html` shows the look-alike number case, where 4 is read as 14. Its clips are drawn in SVG
and the number reading is scripted.

Plain HTML, CSS and JavaScript with no build step. Serve the folder to run it, for example with
`python3 -m http.server`.

Credits: MediaPipe Tasks Vision 0.10.14 and EfficientDet Lite0 in `vendor/`, Apache 2.0.
`match.jpg` is a U.S. Navy photo in the public domain.
