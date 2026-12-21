# Friday campus walk

The English classroom joins the teaching wing at 8.1 m above the quad. Follow the corridor to the tower, descend the three flights, and approach the west doors. Walk across the daylight quad to North Hall's main porch. The porch opens at ground floor. Room 207 is up two flights in North Hall. The whole trip uses the same WebGL context and the doorway system carries movement and camera position between interiors and the courtyard.

The courtyard daylight lighting and surface pack come from the saved campus work. The west door and North Hall porch use the same physical layout by day as the outdoor scene. Approaching the tower or porch opens the appropriate door. After the room's evening sequence the yard returns to night and the separate service entrance stays available on the return after Going Home.

From the game worktree, run the muted headless launcher with `PLAY.html` and `opening/wing/check.js`, using `LIVE=1`. Set `PROBE_OUT` to an existing directory for screenshots. The probe places Eli by the classroom door after Vera's dialogue, uses the game movement controls and collision from there, and arrives in Room 207. It is a repeatable traversal check, with scripted steering and a direct call to open the final room door. It does not play the full Friday campaign.

[Daylight quad](daylight-quad.jpg) · [North Hall entry](north-hall-ground.jpg) · [Room 207](room-207-arrival.jpg)
