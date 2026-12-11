# Design system

The reference is a contemporary architectural monograph. Use documentary building photography, negative space, an editorial grid, and concise labels. Keep the temporary wordmark typographic.

| Token | Value |
| --- | --- |
| Paper | `#F5F4EF` |
| Ink | `#181818` |
| Rule | `#D8D7D2` |
| Muted olive | `#555E49` |
| White | `#FFFFFF` |

Use a contemporary system sans-serif for navigation, controls, labels, and text, with Georgia for editorial headlines. Discovery photography uses a 3:2 crop, with larger plates for the homepage and profiles. Keep attribution on the hero and image plates, plus license and source links on the building profile. Pilot images are resized and may be cropped by the interface.

Use labeled forms, visible focus, accessible link text, 44px primary controls, and layouts that reflow at narrow widths. Canonical building profiles remain accessible independently of the map.

Cards, the map card and profiles share one hierarchy: place label, name, then verified facts (opened year, typology, style), omitting unknown values. The hero uses a 5:4 plate on desktop and 4:3 above the copy on mobile; the profile photograph uses a wide 2:1 plate (4:3 on mobile). Crops are set with `object-position` in `app/globals.css` and await Guillermo's approval.
