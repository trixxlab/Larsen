# Changelog

**[Browse the changelog in English](https://trixxlab.github.io/Larsen/changelog/?lang=en) · [Consulter le journal des versions en français](https://trixxlab.github.io/Larsen/changelog/?lang=fr)**

## 3.1.1

**[English](#english-version) · [Français](#version-française)**

[Release & screenshots · Version et captures](https://github.com/trixxlab/Larsen/releases/tag/v3.1.1) · [Windows x64 · ZIP](https://github.com/trixxlab/Larsen/releases/download/v3.1.1/Larsen-Windows.zip) · [3.1.0 → 3.1.1](https://github.com/trixxlab/Larsen/compare/v3.1.0...v3.1.1)

### English version

- **Tours and Club.** Play four three-show tours, combine arrangements and rules to build challenges, or pass one instrument between two players. The results screen lets you practise your weakest ten seconds in Coach.
- **On stage.** New lighting, clearer notes and updated 3D models accompany the band’s playing. Guitarists prepare fret changes, the drummer tracks moving cymbals and the crowd claps on the beat.
- **Audio and controls.** Four mix profiles and optional early and late cues help with timing. Battles handle two controllers independently. Windows imports check the contents of files that share a name and size.
- **Charts.** Precision filters stray notes and protects fast runs by default. Compare Stage and Live, reanalyse older automatic imports or loop a selection in the editor. Manual edits take priority.

#### All 300 changes

Expand any of the six sections below. The same numbers identify the corresponding entries in [French](#version-française).

<details>
<summary><strong>001–050 · Tours, results, controls, battles, editor fixes and performance</strong></summary>

- **001 · Three shows per tour** — The twelve songs form four tours with progressively harder shows. Play three shows and aim to earn nine picks on each tour.
- **002 · Resume a tour after closing the game** — Larsen saves your place, picks and running score separately for each instrument and difficulty.
- **003 · Find the riff that cost you the most accuracy** — The results screen checks ten-second stretches at half-second intervals. Hits rated “Good” also count towards finding your weakest stretch.
- **004 · Replay the highlighted section** — One button opens those exact ten seconds in Coach, even when they straddle two sections.
- **005 · Search from the first session** — Search the built-in set list by title, artist, genre or rounded tempo.
- **006 · Recover from an empty search** — When there are no matches, the preview stops, the play button is disabled and a button lets you clear the filter.
- **007 · Keep “Take the stage” within thumb’s reach** — Cover art and controls adjust to the available height on smaller screens.
- **008 · A clearer results screen** — The trophy moves to the top left so you can see your accuracy and signature. Scroll to reach the remaining controls.
- **009 · Real timing errors in faster challenges** — The graph and timing correction use real elapsed time at every speed. For an even number of hits, the median averages the two middle values.
- **010 · Award the solo bonus on the final hit** — Chords count according to the control mode so the bonus lands at the end of the solo.
- **011 · A clean exit from a drum roll** — The grace period at the end of a roll lets the next playable strum through.
- **012 · Time to fret after strumming** — A valid strum reserves the note for the full 85 ms allowed for fretting before the game can count a miss.
- **013 · Sustain points start on the beat** — Hitting a note early can only earn sustain points from its charted start time.
- **014 · Credit the last fraction of a sustain** — Letting go between frames earns points right up to the moment of release.
- **015 · Separate feedback within a chord** — Only the interrupted sustain turns red. A shorter note you already played correctly keeps its colour.
- **016 · Measure timing before assistance** — The results log records the original timing error before the game adjusts its timing reference.
- **017 · Keep isolated accents on Easy** — Where spacing allows, the density filter keeps at least one attack in each non-empty window.
- **018 · Catch up after a slow frame** — The automatic demonstration plays every note that has come due in the same lane.
- **019 · Let the guitar finish** — At reduced speed, the engine keeps the longest track and pads the shorter one with silence.
- **020 · Preserve the count-in on resume** — Pausing during the lead-in now respects the actual start of the passage when you resume.
- **021 · One knockout per round** — A win for player one triggers a single announcement and a single burst of effects.
- **022 · Visible Feather cloud attack** — The feathers stay on screen as the effect builds up.
- **023 · The scoreboard decides the winner** — Battles use the same whole-number scores for the verdict as the ones shown to both players.
- **024 · Computer rivals keep their mistakes** — During rolls, assistance for human players leaves the computer rival’s planned misses intact.
- **025 · Clear both players’ inputs** — Pausing releases held frets and cancels pending strums for both players.
- **026 · F1 and 1 share a fret** — The fret stays down as long as you hold any key assigned to it.
- **027 · Guitar controls in Direct keys mode** — A connected guitar sends commands supported by the selected control mode.
- **028 · Two gamepads in the menus** — Each controller tracks its own direction, preventing runaway scrolling when two pads are connected.
- **029 · Independent whammy bars** — Each guitar controls the vibrato on its own highway. Both players still share the audio mix.
- **030 · Keep the pause button setup step** — After “Skip”, the setup wizard waits for a new input before advancing again.
- **031 · Select a passage without Shift** — “Select range” works with a mouse or a finger and follows the first point of contact.
- **032 · Listen to a selection on repeat** — The editor loops the selected passage and displays its start and end times.
- **033 · Undo all the way back to the original** — Restoring the opening state clears the edited flag and makes automatic chart processing available again.
- **034 · Paste exactly on the grid** — Pasting uses the exact start of the selection without rounding it to twelfths first.
- **035 · Copy Fury phrases with a riff** — Each pasted phrase gets a new identifier so it can earn its own reward.
- **036 · Protect existing notes near the end** — The editor checks what will fit before replacing notes and trims sustains to the end of the song.
- **037 · Show both audio channels to the end** — The waveform includes the lead-in, every relevant channel and the tail of the longest track.
- **038 · Preserve different note lengths in a chord** — Reimported charts retain the duration of each fret in a chord.
- **039 · Warn when edits are temporary** — If local storage is unavailable, the editor warns you and lets you retry.
- **040 · Keep different files with the same name and size** — Windows imports compare file contents before reusing an existing copy.
- **041 · Keep long sustains visible** — The highway still draws an earlier sustain when several later notes have already ended.
- **042 · End a missed note’s trail on time** — The trail of a missed note stops at its actual end.
- **043 · Show notes in time at slower speeds** — The highway looks far enough ahead even when its speed drops to 60%.
- **044 · Distinguish hammer-ons on the white string** — In the Contrast palette, a dark chevron with a white outline marks notes that can be played without strumming again.
- **045 · A steadier camera** — With reduced shaking enabled, the camera favours a fixed wide shot and spotlights alternate less often.
- **046 · Applause in time with the sound** — The crowd’s hands move on the beats selected for the claps.
- **047 · Clear the previous show’s effects** — Restarting clears confetti, particles and queued bursts.
- **048 · Avoid unnecessary quality drops at 90 Hz** — With a 60 fps cap on a 90 Hz screen, automatic quality adjustment checks the actual frame rate.
- **049 · Restore detail after a slowdown** — Once the load has eased, the engine tries to raise the detail level again in the menu.
- **050 · Smaller updates for sparks** — The renderer transfers only the parts of the spark data that changed.

</details>

<details>
<summary><strong>051–100 · Highway, stage sets, lighting, menus and readability</strong></summary>

- **051 · Graphite fretboard** — The grain of the fretboard and grooves along the sides separate the lanes. The board grows more transparent towards the back of the stage, keeping unlocked patterns visible.
- **052 · Wound strings** — Each raised strand of coloured wire casts a shadow and catches a metallic glint along its twist. The detail fades with distance to prevent moiré patterns.
- **053 · Inset side gauge** — Two bevelled steel edges frame the glowing segments. The fill still shows the exact gauge level and changes colour to warn of danger.
- **054 · Mother-of-pearl bar markers** — A pair of pearly diamonds sits between the strings on the double fret that marks the start of each bar.
- **055 · Steel and enamel notes** — Burnished steel rims and tighter highlights leave the face clear. The engravings have distinct outlines and the last stroke now renders consistently.
- **056 · Engraved targets** — A ring or diamond cut-out surrounds one to five engraved strokes. The backing lights up when you press a key or hit a note.
- **057 · Twin lines on sustains** — Highlights travel between two fine lines as you hold a note. A bright crossbar marks the end of the sustain as it comes into view.
- **058 · Chain links on rolls** — Two rows of links frame the chevrons on a dark strip. The links light up in time with your strums.
- **059 · Impact ring** — A crisp circle, inner arcs and eight short rays spread out from the string you hit. The effect lasts as long as before.
- **060 · Fury arcs** — Two electric filaments cross along each edge. The centre of each lane keeps the colour of its string.
- **061 · Followspots on faces** — A soft light follows each musician’s head so the masks stand out against the scenery as the players move.
- **062 · Fabric and metal accessories** — Matt fibres catch light at a shallow angle. Metallic highlights change width to suit the size of each accessory on screen.
- **063 · Hair highlights** — A second highlight takes on the colour of the hair. Individual strands gradually blend together in wider shots.
- **064 · Guitar lacquer** — Two bands of light glide across the finish, following the guitar’s curves and responding to its tilt and the camera angle.
- **065 · Speaker cones** — Concentric grooves, a raised dome that catches the light and a segmented rim make bass vibrations easier to see.
- **066 · Drum riser front** — Diamond grilles, mirrored lightning bolts and fine strips of light in the stage colours follow the uprights of the drum riser.
- **067 · Worn stage boards** — Each plank has its own colour, cuts and grain. Bevelled edges catch the light and the varnish reflects the colour of the riser.
- **068 · Contact shadows** — Six shadows follow the players’ feet and fade as they lift. Shadows also ground the riser, floor monitors and microphones.
- **069 · Beams in the haze** — The spotlights shine through a shared haze that stays in place as the lights move. Each beam has a denser core and looks whiter near the lens.
- **070 · Moving lights on the floor** — The position, oval shape and brightness of each pool of light follow the fixture casting it. Reflections in the varnish change with the viewing angle.
- **071 · Foundry · Blast furnaces** — Glowing fires show through the slats of seven ducts banded with cast iron. The centre duct stays darker to keep the piston’s silhouette clear in portrait mode.
- **072 · Foundry · Molten metal** — Orange-edged streams narrow as they fall. Veins of slag and bright flecks slide past at different speeds.
- **073 · Fjord · Snowy passes** — Two mountain ranges shift against each other as the viewpoint changes. Snow clings to the ridges according to height and steepness, with mist at the foot of the slopes.
- **074 · Storm · Electric rings** — Four rings of plasma coil around the terminals. Blue and purple filaments flare with each snare hit and note.
- **075 · Storm · LED wall waveforms** — Two glowing traces respond separately to the kick and snare. A grid and a sweep of tick marks carry the pattern out to the sides.
- **076 · Nave · Stained-glass rose window** — Lead strips and fine gold lines separate twelve lancets, twenty-four medallions and a central star. The grain of the glass varies the reflections.
- **077 · Desert · Telegraph line** — Ten poles with twin crossarms and sagging wires recede into the sunset. Copper-coloured insulators stand out against the backlit silhouette.
- **078 · Comet · Ringed giant** — A blue planet appears behind the small islands on the left. Cloud bands drift across the globe, which hides the far side of the tilted rings.
- **079 · Ossuary · Hanging censers** — Four bronze-framed lanterns hang at different heights. Behind the bars, each green flame flickers to its own rhythm.
- **080 · Cabaret · Art Deco fan** — Three brass rings, twenty-two cabochons and fourteen enamelled rays extend the rooster medallion towards the curtains.
- **081 · Halos around bright lights** — Perceived brightness and the strongest colour channel together determine the glow. Very bright sources are toned down and the threshold adapts to both rendering formats.
- **082 · Horizontal reflections** — Four samples from the halo form a fine horizontal streak. It appears only at HDR quality settings with multisampling and fades when flashes and shaking are reduced.
- **083 · Shadow and highlight tones** — Shadows look cooler and whites take on a hint of amber. Saturated colours shift less so the strings stay easy to tell apart.
- **084 · Fury and damage around the edges** — A rounded mask confines most of the warning colours and colour separation to the edges, keeping the centre of the highway clear.
- **085 · Stable gradient dithering** — A fine pattern fixed to the pixels softens colour transitions, especially in the midtones. Blacks and whites receive less grain.
- **086 · Screen-printed lettering** — An ink pattern, thin pale outline and shadow give the title depth. The rooster appears on an amber stamp with a clipped corner.
- **087 · Eleven navigation icons** — Original illustrations mark shows, battles, tours and tools. The narrowest buttons give text priority in landscape mode.
- **088 · Main controls** — The main action buttons have a hatched edge and the other controls have a subtle bevel. An inner outline shows keyboard focus.
- **089 · Numbered record sleeves** — Each album’s position appears on its spine or in the corner of the cover in portrait mode. Numbers follow the current sort order, even after filtering.
- **090 · Vinyl in its sleeve** — A black record with fine grooves peeks out of the sleeve on wide screens and during loading. On phones, a double line marks the selection.
- **091 · Intensity chart with scale markings** — Segmented bars sit on a dark grid. The peak stays white and the selected level is underlined. The peak description can wrap onto two lines in landscape mode.
- **092 · Printed tour tickets** — A perforated edge, paper grain and slightly offset ink around the title give each ticket texture. A separate strip marks the next show.
- **093 · Dressing room portraits** — A ticked seal marks your choice. Padlocks identify locked portraits and a border separates the cards from the stage.
- **094 · Backstage interlude** — The background darkens towards the corners. Two slanted lines mark a pause and a hatched strip tracks loading progress.
- **095 · Score visible under the spotlights** — A dark backing follows the score and song title. Earned picks have bevelled edges, while the rest are hollow. A bright marker tracks elapsed time.
- **096 · Multiplier ramp** — Angled segments take on the multiplier’s colour. The outlined number and note counter stand out against the sparks.
- **097 · Enamel Fury gauge** — The metal rim turns cyan when Fury is ready. The energy level stays visible behind the outlined text and streaks in the enamel.
- **098 · Raised keys and timing feedback** — Shaded edges separate the keys from the highway. A dark outline makes each judgement and timing offset stand out without shifting their position.
- **099 · End-of-show photo** — Two strips of tape hold the print to the page. The score appears in two colours, with fine lines separating the statistics.
- **100 · Early and late hits in the results** — The twelve bars on the left are blue and the twelve on the right are amber. The centre line marks perfect timing. Hatching also marks the target riff on the accuracy graph.

</details>

<details>
<summary><strong>101–150 · Gameplay, Club challenges and practice</strong></summary>

- **101 · Nearest note in direct mode** — On four lanes, a tap targets the nearest note. Skipping the previous note counts as a miss. If both are equally close, the earlier one wins.
- **102 · Full phrases on four lanes** — Four-lane play now counts every phrase that meets the Fury meter’s completion rules. The results show full phrases for both instruments.
- **103 · Overhits and Flawless runs** — Penalised overhits appear in the results and rule out a Flawless rating and its achievements. The grace period for rolls still applies.
- **104 · Dropped sustains** — Releasing a sustain too soon costs you a Flawless rating and counts towards “Dropped holds” in the results. Releasing a whole chord early counts as one interruption.
- **105 · Consistent Fury duration** — Fury now uses the actual time played even when a frame takes longer to render. Resuming after a pause no longer drains Fury twice for the same passage.
- **106 · Picking up a sustain again** — Hold the frets again during the rewind or up to 120 ms after the pause point. Scoring resumes without awarding the same points twice.
- **107 · Touch slides** — Enable sliding in Settings → Game. On four lanes, slide clearly across a divider to play the next lane. A small margin filters out finger tremors.
- **108 · Swipe up for Fury** — Enable the upward swipe in Settings → Game. In direct mode, a firm swipe up activates Fury when it’s available.
- **109 · Practise on the spot** — Pause a regular solo game and choose “Practice here”. A loop of up to twelve seconds opens around the nearest attack.
- **110 · Repeat a lesson** — Pause the tutorial and choose Repeat to replay the current lesson with a short lead-in. Restart still takes you back to the beginning of the tutorial.
- **111 · Top line** — In Club → Custom, choose Top line to play only the highest note of each attack.
- **112 · Two fingers** — Two fingers puts the whole song on the first two lanes, with one note per attack. You still need to strum in guitar mode.
- **113 · Pendulum** — Pendulum alternates between the left and right sides of the highway with every attack.
- **114 · Waves** — Play up and down the lanes, reversing direction each time you reach the edge of the highway.
- **115 · Pulse** — Play one attack per occupied beat, keeping the one closest to the beat. The original rests stay in place.
- **116 · Power chords** — On every other beat accent, Power chords adds a second string to single notes. Existing chords stay intact.
- **117 · Legato** — Legato fills gaps between attacks with sustains of up to four beats, leaving a short break before the next attack.
- **118 · Staccato** — Play each attack separately, with no hammer-ons, automatic rolls or sustains.
- **119 · Cross hands** — Cross hands swaps lanes one and two, then three and four. The fifth lane stays in place as a reference.
- **120 · Call & response** — The attacks switch between pairs of lanes every four bars of four beats.
- **121 · On fire** — This Club rule activates Fury automatically as soon as a completed phrase brings the meter to at least half charge.
- **122 · Pinpoint** — Play the same song with the hit window narrowed by a third and adaptive timing switched off.
- **123 · Last breath** — Start with four lives. Twelve Perfects in a row restore one life. A miss, a penalised overhit or a dropped sustain costs one.
- **124 · Armour** — A quarter of a Fury charge can automatically protect an active streak when you make a mistake. The miss still counts.
- **125 · Double or nothing** — Each Perfect adds 15 points to your stake. Ten in a row pay out double. A Good or a mistake wipes out the stake.
- **126 · Metronome** — Earn 30 points for consistency when two consecutive timing offsets differ by at most 20 ms. Automatic rolls are excluded.
- **127 · Jackpot** — Every hit puts 10 points in the bank. Activate Fury before your next mistake to collect them.
- **128 · Lightning rod** — If the crowd meter drops below 20%, half a Fury charge automatically restores part of it. If the room empties, you’re out.
- **129 · Flamethrower** — Start with a full charge. While Fury is active, Perfects restore energy and mistakes drain it faster.
- **130 · Ascent** — Every five consecutive Perfects raise the multiplier up to ×4. Breaking the Perfect streak starts the climb again.
- **131 · Sprint** — In Club → Custom, Sprint turns the 25 seconds with the most attacks into a score challenge.
- **132 · Finale** — Start 40 seconds before the last attack and play its sustain right to the end.
- **133 · Breather** — Breather finds a sparse 25-second passage with at least twelve attacks whenever the song allows.
- **134 · Offbeats** — Take on the 25-second stretch with the most attacks between the main beats.
- **135 · First 64 attacks** — The starting chart stops after 64 attacks and keeps chords intact. Chart variations can then simplify that passage.
- **136 · Mix and match goals** — In Custom, combine a section, chart and rule with one of six goals covering accuracy, streaks, picks or how you finish.
- **137 · Career by song** — In Club → Career, clear ten increasingly difficult challenges on your chosen song. Progress is saved separately for each chart, difficulty and instrument.
- **138 · Pass and play** — Hand the instrument to the other player after the first take. Meeting the goal comes first, followed by survival, score, accuracy and longest streak, in that order.
- **139 · Score gap every eight attacks** — The Club compares your score with your record or the first player’s take every eight judged attacks, up to the end of the saved scoring data.
- **140 · Records by variation** — Beat your best score for a particular Club setup. The game keeps the 60 most recently improved records separately. Editing a chart starts a fresh comparison.
- **141 · Adjust the loop** — In Practise → Coach, move the start or end by one beat at the song’s original tempo. The loop must contain at least one attack.
- **142 · Save a loop** — Save loop stores the passage for the current song, difficulty and instrument. Load loop recalls it from the 48 most recently saved loops.
- **143 · Peak density** — Open the busiest 25 seconds directly in Coach. You can still adjust both ends of the loop.
- **144 · Preview the passage** — Enable “Show the passage before my first try”. The game plays it once at your chosen speed, then hands over to you. The demo doesn’t count as an attempt.
- **145 · Set your target** — In Coach, choose one of five accuracy targets from 75% to 100%. With “Speed up” enabled, reaching that target moves you to the next tempo.
- **146 · Fixed practice sets** — Choose three or five attempts to see the report automatically at the end of the set. Unlimited attempts are still available.
- **147 · 2 wins in a row** — The session ends once you reach your accuracy target on two consecutive takes. Falling short resets the streak.
- **148 · Automatic slowdown** — Enable “Slow down if I fall over 15 points short”. Falling more than 15 percentage points below your target cuts speed by ten percentage points, down to a minimum of 50%.
- **149 · Session report** — Finish the set or choose Session report from the pause menu after an attempt. The last twelve takes show speed, accuracy, misses and median timing offset in milliseconds.
- **150 · Isolate errors** — Choose Isolate errors in the session report to focus on the last take. The game narrows the loop around a dip in accuracy or, for a short sequence, the first miss.

</details>

<details>
<summary><strong>151–200 · 3D models of musicians, instruments and stage equipment</strong></summary>

- **151 · Coq’n’Roll · Smouldering eyes** — Amber irises, ebony pupils with reduced shimmer and raised highlights sharpen the rooster’s gaze.
- **152 · Coq’n’Roll · Parade feathers** — Two fans of three sculpted feathers with gold shafts frame his head. Bevelled lightning bolts hang from the hoops.
- **153 · Coq’n’Roll · Stage spurs** — A cuff with two gold bands and a curved spur moves with each hock as it bends.
- **154 · Coq’n’Roll · Phoenix epaulettes** — Two brass-rimmed domes sit at the tops of the arms, each set with a gem and angled flight feathers.
- **155 · Toaster 3000 · Pressure gauge eyes** — Two graduated half-dials with red stops and two sloping covers give the eyes the look of pressure gauges.
- **156 · Toaster 3000 · Turbines** — Two fixed turbines, each with eight bevelled vanes, a glowing hub and copper rings, echo the shape of stage equipment.
- **157 · Toaster 3000 · Heating elements** — Ribbed heating elements run down the sides of the casing. A temperature scale and two indicator lights complete the front panel.
- **158 · Papy Larsen · Copper spectacles** — A double open frame with hinges and curved arms leaves both eyes clearly visible.
- **159 · Papy Larsen · Handlebar moustache** — Three tapered tufts curl up each cheek, picked out by fine silver lines.
- **160 · Papy Larsen · Ear trumpet** — The earpiece flares into a hollow copper horn with a rolled rim and an amber disc. It stays fixed to his head as he moves.
- **161 · Octo Diva · Deep-sea tiara** — Six enamelled points follow the curve of her head. A pearl tips each point and a raised opal sits in the centre.
- **162 · Octo Diva · Beaded fringe** — Two swags of mother-of-pearl and coral trace her temples beneath the tiara, with cabochons at the ends.
- **163 · Octo Diva · Cascading earrings** — Three strands of different lengths hang from each ear, ending in faceted pink and turquoise crystals.
- **164 · Blow-Dry the Yeti · Lacquered quiff** — Five raised locks follow the curve of the quiff, alternating between garnet, pink and gold.
- **165 · Blow-Dry the Yeti · Snow stars** — Each hoop earring carries a bevelled pink star with a turquoise stone set in silver.
- **166 · Blow-Dry the Yeti · Skating boots** — Two-tone criss-cross laces, turquoise trim and a raised star draw attention to the footwork.
- **167 · Magne · Foundry visor** — Ten copper bars, two riveted cheek guards and an amber stone reinforce the smith’s visor.
- **168 · Magne · Horn fittings** — Three dark metal bands edged in gold follow the curve of each horn. Topaz drops hang from the pair of hoops.
- **169 · Magne · Foundry crests** — Three overlapping fins on each shoulder echo the angles of the helmet. Fine orange lines pick out their edges.
- **170 · Ivory · Filigree beak** — A gold line follows the hooked beak to its tip. Two copper wires meet the spectacle rims and azure inlays.
- **171 · Ivory · Night plumage** — Two fans of five flight feathers extend the capelet, with silver shafts and flashes of blue, green and violet.
- **172 · Tonnerre · Goat’s bit** — A gold ring with two fastenings and a topaz cabochon outlines the muzzle even in wide shots.
- **173 · Tonnerre · Horn chains** — Twelve alternating links between two rivets and a central garnet trace the spiral of each horn.
- **174 · Vesper · Winged mask** — Two serrated wings of garnet enamel, with gold ribs and jewelled tips, spread from the temples without covering the eyes.
- **175 · Vesper · Dragon shoulder plates** — Each shoulder has three gold-edged scales and three curved claws. The plates move with their respective arms.
- **176 · Speaker cabinet corners and grips** — Notched brass brackets hug the front panel. A rivet secures each corner and handles sit on the sides.
- **177 · Amp meters** — Two recessed dials each have a needle and a graduated scale. Vents cut into the casing frame the pair.
- **178 · Lighting truss** — Metal brackets clamp the joints together. A bundle of cables sags under its own weight between them.
- **179 · Moving-head light motors** — Circular housings surround the pivots, plates cover the arms and a return cable runs to the fixed base.
- **180 · Spotlight optics** — A copper ring surrounds the lens. Eight cooling fins run along the moving barrel.
- **181 · Stage monitor speakers** — Two metal-rimmed cones follow the slope of the cabinet. Feet and a protective bar reinforce the back.
- **182 · Suspended speaker array** — Ribs flank the centre of each speaker and side plates mark the joints between units in the array.
- **183 · Wired microphone** — A grille ring, coupling and plug lead into a curved cable that runs down the stand and rests on the stage.
- **184 · Tour flight cases** — Folding handles sit in recessed cups. A ribbed label and diagonal stripes identify the cases.
- **185 · Riser steps** — A copper front edge and four anti-slip strips give each step more depth.
- **186 · Stage nozzles** — Each nozzle has two collars and six ribs. Uprights protect the boxes along the front of the stage.
- **187 · Bass drum microphones** — Brass teeth encircle the drumheads. Two cylindrical microphones sit in front of the ports, each with its own cable.
- **188 · Double-ringed gong** — Sixteen bevelled, riveted shields follow the rim. A copper ring picks out the centre.
- **189 · Cymbal fittings** — A nut with two wings holds each of the five cymbals in place. A fine copper line follows the slope of the metal.
- **190 · Drumstick grips** — A burgundy spiral wraps around each grip and three gold ferrules mark the shaft.
- **191 · Vesper · Cloisonné enamel** — Burgundy and gold enamel wings wrap around the pickups. An orange stone sits in the rear point.
- **192 · Magne · Central turbine** — The steel body carries an eight-bladed turbine, a ring of embers and two cut steel plates.
- **193 · Ivory · Mother-of-pearl and glass** — Slender points of mother-of-pearl frame a bevelled turquoise gem. Brass trim follows both horns.
- **194 · Miss Disco · Five cabochons** — Each of the five points carries a diamond-shaped setting, two chrome rays and a pink or ice-blue stone.
- **195 · Mohawk of fire · Forged flames** — Three raised copper flames with glowing ridges extend the motif on the large wing.
- **196 · Bluefin tuna · Side fins** — Two curved pectoral fins with three gold rays each stand out against the scales on the flanks.
- **197 · Barbecue · Kebab on the grill** — A chrome skewer runs through five cubes of pepper and a mushroom beneath the bridge.
- **198 · The Throne · Duck family** — Three rubber ducks of different sizes, with raised wings and orange beaks, line up along the rim.
- **199 · High voltage · Twisted cables** — Two cables, one black and one cyan, twist together from the coil to a copper-ringed terminal.
- **200 · Ghetto blaster · Cassette and guards** — Both reels have spokes and rims. Two hoops protect each speaker cone.

</details>

<details>
<summary><strong>201–250 · Mix, sound effects and audience</strong></summary>

- **201 · Independent music and effects controls** — Set Music to 0 to hear just the effects, or set Sound effects to 0 for the song alone. The heartbeat and calibration click now follow the effects level.
- **202 · A shared ceiling for music and effects** — A soft limiter kicks in above 0.81 amplitude, leaving headroom even when the crowd erupts as you trigger Fury.
- **203 · Cleaner low end** — A 21 Hz high-pass filter leaves more headroom for kick drums and reduces speaker cone movement from near-constant signals.
- **204 · Consistent song levels** — The mixer turns louder tracks down towards a reference input level of −9.5 LUFS. Compare Orage magnétique and Cendres with “Level the 12 built-in songs” on and off.
- **205 · Headroom for multitrack imports** — The player measures the combined peak on each channel. If it exceeds 1, all tracks turn down together, preserving their balance even at slower speeds.
- **206 · Smoother restarts** — Each take fades in and out over its first and last few milliseconds. Try looping a sustained guitar note.
- **207 · End-of-show fade** — The fade applies to the whole take. The final note and closing applause keep their own natural rise and fall.
- **208 · Quiet stands during pauses** — The active crowd channel fades out quickly when you pause. The next round of applause starts on a fresh channel.
- **209 · Menu track transitions** — A gentle fade-in starts as soon as the audio is ready. Each track fades out over its last 620 ms before the next one starts.
- **210 · Backup music for the title screen** — If a local file fails to decode, the title screen switches to the built-in backing tracks for the rest of the session.
- **211 · Guitar in isolation** — With separate tracks, set Backing track to 0 to hear just the guitar attacks in a preview, concert or practice session.
- **212 · Guitar level** — Guitar stem ranges from silence to 125%. Turn it all the way down to practise with just the rest of the band.
- **213 · Crowd distance** — The Crowd slider brings claps, chants and reactions closer or pushes them back in the mix while keeping highway cues clear.
- **214 · Individual voices** — The “Guitarist voices” slider controls each character’s signature sounds in the dressing room and during Fury. The previous voice fades out when you switch characters.
- **215 · Room reflections** — Three filtered reflections at 23, 39 and 69 ms give the crowd depth. Try Room reflections at 0 and then 100% during a cheer.
- **216 · Mono concert mix** — The mono setting blends the two concert channels equally and plays the same mix on both sides.
- **217 · Headphones profile** — A little extra bass accompanies a dip in the upper mids and treble. Compare the voices and cymbals with the Stage profile.
- **218 · Phone profile** — A cut below 140 Hz, stronger midrange and extra kick drum harmonics bring out the attack of each kick.
- **219 · Night profile** — A dedicated compression curve narrows the gap between loud and quiet sounds and softens both ends of the spectrum without delaying the direct signal.
- **220 · Instant mix preview** — In Settings → Sound, choose Preview game cues to compare clicks, misses, Fury charges and claps. Reset concert mix restores only the mix settings.
- **221 · Stereo output test** — The test follows the audio clock. In stereo, listen for a sound on the left, then on the right, then twice in the centre.
- **222 · Optional pick click** — Turn up Pick sound for a short scrape and a low pulse on each attack. It starts off disabled and avoids repeated clicks during rolls.
- **223 · Early and late cues** — Enable Different early and late cues for a dry snap when you play early and a dull scrape when you play late. Perfect hits trigger neither cue.
- **224 · Two players in headphones** — Player one’s clicks and misses sit on the left and player two’s on the right. Strings keep their order within each half of the stereo field.
- **225 · Miss cues by lane** — A muted string vibration and a falling tone identify the affected lane. The “Misses and extra strums” slider adjusts these cues independently of other effects.
- **226 · Extra strums** — A slipping pick makes a short squeak followed by a scrape. Compare an extra strum with a note you let pass.
- **227 · Missed chords** — Only one miss sounds in the first 32 ms. Follow-up cues get quieter if the misses continue, with each player handled separately.
- **228 · Guitar level after a miss** — Attenuation after a miss controls how much the separate guitar track drops. Set it to 0% to keep the guitar playing through mistakes while you study a passage.
- **229 · Selective cuts on imported tracks** — The dip centres on 1,100 Hz and eases off at 420 and 2,600 Hz. Listen to the bass and cymbals when you miss a note in one of your songs.
- **230 · Variable whammy depth** — The further you move the bar, the faster the vibrato and the darker the tone. On a single mixed track, the wah filter also changes width.
- **231 · Audible Fury charge** — A short locking sound marks each energy gain. A second chime tells you when you have enough to activate Fury.
- **232 · Fury in stereo** — A central impact sends two rushes of air out to either side, leaving space for the voice. Simultaneous activations in Battle share one impact.
- **233 · Stereo acceleration** — The sweep runs its full course with two bursts of acceleration, one on each side at slightly different times. Listen as the highway changes speed.
- **234 · Bass accents** — The louder the boost around 58 and 105 Hz, the more headroom the mix sets aside. A shorter pulse accompanies low drum hits and bass drops.
- **235 · Two-stage button sounds** — Buttons on the title screen and in the song list combine a muted press with a mechanical return 15 ms later. Simultaneous presses share one sound.
- **236 · Softer practice click** — Two short resonances give notes in the editor a woodblock sound. Gamepad input confirmations ring out more clearly and last longer.
- **237 · Claps on the beat** — The group starts clapping up to 24 ms early. A second pair of hands in the front row lands exactly on the scheduled beat.
- **238 · Depth in the stands** — Two groups on opposite sides of the stage answer each other with a slight delay. Longer cheers add an uneven burst of clapping and individual shouts.
- **239 · Encore chants** — Calls alternate between the two stands and move towards the centre as the encore approaches. A low hit reinforces the second syllable.
- **240 · Warning near the end of a round** — The two heartbeats draw closer together as you lose the crowd. A scrape and a second pitch keep the warning audible even on speakers with little bass.
- **241 · Defeat and boos** — Two falling tones mark defeat. With crowd anger enabled, a low swell and two thumps on the floor accompany the boos.
- **242 · Objects thrown on stage** — Fragments scatter to several sides, rubber squeaks a second time and soft objects bounce on the wooden floor. Several objects landing together produce a single controlled impact.
- **243 · Coq’n’Roll · Wingbeats** — Choose Coq’n’Roll in the dressing room and listen for two rustles of feathers, one at the start of the call and one on the last syllable.
- **244 · Toaster 3000 · Toast popping up** — The latch snaps at the start. After the bell, two progressively softer impacts mimic the toast bouncing.
- **245 · Papy Larsen · Softer whistle** — The hearing aid whistle fades sooner and plays more quietly. Two little switch clicks bracket the guitarist’s reaction.
- **246 · Octo Diva · Stereo suction cups** — Five pops alternate between your left and right ear as the suction cups come loose. The pitch rises quickly and the last pop coincides with the end of her vocal run.
- **247 · Blow-Dry the Yeti · Heavy footsteps** — Two sideways steps punctuate the start of the roar, each with a low thud, rustling fabric and a high scrape.
- **248 · Vesper · Gold mask** — The mask clacks with three metallic tones before a muffled exhalation. Try Vesper in the dressing room or during Fury.
- **249 · Ivory · Double raven call** — Two calls of different pitches and volumes blend a wingbeat with the rasp of a raven.
- **250 · Magne · Breath of the forge** — A hammer strike sets off two closely spaced resonances, followed by a deep exhalation that sounds filtered through the helmet.

</details>

<details>
<summary><strong>251–300 · Playing technique, stage movement and drumming</strong></summary>

- **251 · Alternate picking on the beat** — The hand winds up early, crosses the strings as the note starts and reverses direction. Strokes get quicker during fast runs.
- **252 · Accented chords** — The wrist swings through a wider arc on accents written into the rhythm part. Melody notes keep a shorter stroke.
- **253 · Palm-muted riffs** — On short rhythm notes, the palm turns towards the bridge and the picking hand shortens its stroke. It opens up again on longer notes.
- **254 · Plucking the bass** — The bassist’s wrist moves closer to the neck for the attack, brings the hand forwards and times the release of the strings to the gap before the next pluck.
- **255 · Preparing a position change** — The next interval determines when the fretting hand starts moving. It sets off earlier for a big stretch and waits longer for a short shift.
- **256 · Keeping a grip on the neck** — Shoulder reach limits travel along the neck before the joints are positioned. The hand stays aligned even on Ivory’s long-necked bass.
- **257 · Four moving fingers** — The index and ring fingers anchor chords. During solos, the next finger gets ready close to the string, even when the pitch value is negative.
- **258 · Wrist and finger vibrato** — Vibrato builds gradually on a sustain. The wrist turns, the fretting fingers flex and the motion fades before a position change. The oscillation follows the song’s timing.
- **259 · Eyes on the frets** — Before a big position change, the musician lowers their chin and turns towards the fretboard. They look up again once their hand arrives.
- **260 · Breathing between phrases** — During a rest, the shoulders rise with each breath, the instrument settles lower and head movements ease before the music resumes.
- **261 · Rallying the crowd** — In longer gaps between phrases, the guitarist swings an arm clear of the guitar body, raises it to the crowd and returns to the strings before the next note. This only happens in concert.
- **262 · Headbanging** — The chest leads, with the head following 9% of a cycle later. The upward swing takes longer than the dive.
- **263 · Coq’n’Roll · Double peck** — The torso dips into two quick pecks. The rooster then lifts his comb and tilts his head slightly.
- **264 · Toaster 3000 · Mechanical stops** — The neck pivots to two successive stops, holds the pose and returns to centre. The guitar neck moves with the mechanism as it resets.
- **265 · Papy Larsen · Listening in** — Papy leans forwards, lifts his chin and turns the bell of his ear trumpet towards the audience to hear the crowd.
- **266 · Octo Diva · Ripple** — A circular movement rolls through the shoulders and reaches the head a moment later. The tentacles follow the wave as the guitar neck counterbalances it.
- **267 · Blow-Dry the Yeti · Hair toss** — The Yeti raises his chin and shakes his head from side to side, his shoulders swaying with the motion.
- **268 · Vesper · Flourish** — Over a sixteen-beat cycle, Vesper rolls one shoulder back and lifts the guitar neck diagonally while keeping the mask turned towards the crowd.
- **269 · Magne · Hammer blow** — Once per bar, Magne drives the guitar neck down from the shoulder. The weight of his torso carries him through a turn and a gradual recovery.
- **270 · Ivory · Taking flight** — Ivory straightens up and raises the neck of the instrument. The beak turns away from the shoulders and the head tips briefly at the top of the arc.
- **271 · The trio steps out** — Before the first note, the players start slightly further back and turn to face the crowd. The two backing musicians set off just after the lead player.
- **272 · Leading foot** — A musician starts with the foot on the side they are moving towards or the foot furthest behind. They can then alternate feet.
- **273 · Variable stride length** — Steps quicken as the player moves. The feet anticipate the movement of the hips and lift higher on longer strides.
- **274 · Heel to toe** — The heel lifts first, the toes rise towards the end of the step and the sole gradually settles flat.
- **275 · Turning on a planted foot** — The supporting foot keeps its angle until the next step. The knee follows the pivot and the hips dip to reduce sliding.
- **276 · Tapping in time** — One foot taps out the beat with its toes while the other stays planted. Guitarists alternate sides and tap at half speed on fast songs.
- **277 · Jumps on the song’s beat grid** — Gravity shapes the jump so it peaks on the beat grid. The rhythm guitarist joins some of the bass and lead players’ jumps with a slight delay.
- **278 · Hang time and landing** — Knees bend before take-off. One foot tucks in further than the other in the air and the legs cushion the landing.
- **279 · Room for the solo** — During a solo, the backing musicians step towards the rear of the stage and turn to face the lead player. Where they look depends on the stage layout.
- **280 · Bass response** — During driving riffs, the bassist steps forwards for a few beats and both guitarists turn to watch.
- **281 · Chorus formation** — When the game identifies a chorus or finale, the bass and rhythm players move towards the crowd and the band spreads out.
- **282 · Breaks and staggered returns** — At a recognised break, the trio crouches and stops moving their heads. When the music picks up again, the three players step forwards in turn.
- **283 · Facing the crowd during Fury** — The backing musicians advance and the band bends at the knees as everyone turns towards the audience. Battle keeps its own formation.
- **284 · Trading places in Battle** — The rivals take turns stepping forwards in four-beat bars. The player stepping back faces their opponent while the bassist watches the exchange.
- **285 · End-of-song bow** — Just before the scheduled end of the song, the three musicians bow slightly out of step with one another, then straighten up. This only happens in concert.
- **286 · Two-stick count-in** — The upper pair of hands bring the stick tips together above the snare on each of the four clicks, then move apart before the first beat.
- **287 · Crash with the free hand** — When one upper hand is busy, Tonnerre plays the crash with the other. The choice of hand also takes the ride cymbal into account.
- **288 · Rolls on the drumhead** — The hands alternate during rapid repeats, aiming for two separate areas of the drumhead with a little variation around each target.
- **289 · Drumstick grip** — The calculation uses the model’s 327.25 mm from grip to tip. The stick’s angle adjusts to the shoulder’s reach until the tip hits its target.
- **290 · Wrist movement and elbow clearance** — Wrist angle and bend depend on which hand is playing and how high the stick is raised. The elbows swing out to clear nearby drums.
- **291 · Rebound and wind-up** — A short rebound follows each hit. A second arc prepares the next stroke, shortening during rolls and rising higher for a crash.
- **292 · Reset after a fill** — During a rest, the arms return in front of the body. The wrists turn towards the next target before the playing resumes.
- **293 · Independent double pedals** — Each foot prepares its own kick and lifts its toes according to the time available. The opposite heel finishes its movement.
- **294 · Weight on the drum stool** — Weight shifts towards the active leg. The pelvis dips on accents, moving both hips with it, and continues to rise and fall gently with each breath at rest.
- **295 · Reaching for the toms** — The back tilts and the shoulders move forwards before distant hits. The targets of all four arms help determine the position of the torso.
- **296 · Looking ahead** — Tonnerre looks towards each target before moving the arms. During a solo, the drummer also turns to face the soloist’s position on stage.
- **297 · Head movements on accents** — A nod follows the snare backbeat with a slight delay. The head takes longer to drop back down after cymbal accents.
- **298 · Open hi-hat** — The top cymbal lifts before an open hit and drops before a closed one. The stick follows the tilt of the moving cymbal.
- **299 · Striking moving cymbals** — The target follows the cymbal’s actual tilt. Vibration starts at the instant of impact and dies away according to the cymbal type, even after rewinding.
- **300 · Four-arm salute** — When a song rings out after the final drum hits, the upper sticks rise into a V. Tonnerre lifts his chin and rests his lower hands.

</details>

#### MP3 import · Precision

Precision reviews each attack proposed by Stage before the game assigns frets. It compares the contrast between consecutive sounds, the energy in different frequency bands, the beat and nearby attacks. Another 100 training passes, numbered 101 to 200, trained this filter while leaving the earlier networks unchanged. Audio analysis runs on your device.

1. For a song you imported automatically, open **Chart** and select **Analyse with the new model**. Your manual edits take priority. Community charts stay intact.
2. Compare **Precision**, **Stage** and **Live** when available. Each button shows the number of events.
3. By default, the fast-run lock preserves Stage attacks up to 110 ms apart before difficulty scaling. It can also keep some stray notes. The switch appears when it makes a difference. Your choice is saved for each song.

<details>
<summary>How the filter was evaluated</summary>

The test used 90 seconds from a single gameplay recording encoded as a 192 kbit/s stereo MP3. Each detected attack could match one visual reference within ±45 ms, with no reference counted twice. In this table, a fast attack has another attack within 100 ms.

| Measure | Stage | Precision, lock on | Precision, lock off |
|---|---:|---:|---:|
| Reference attacks matched out of 871 | 777 | 781 | 781 |
| Unmatched detections | 160 | 157 | 142 |
| Fast attacks matched out of 697 | 607 | 613 | 613 |
| Fast attacks previously matched but now missed | — | 0 | 0 |

These passages helped tune the protection rules. The figures measure attack timing on those excerpts. They do not measure fret accuracy or performance on an unseen song. The recording, audio and individual reference points remain private.

[Method and limitations](https://github.com/trixxlab/Larsen/blob/v3.1.1/apprentissage/README.md) · [Log of the 100 passes](https://github.com/trixxlab/Larsen/blob/v3.1.1/apprentissage/resultats/precision/journal.json)

</details>

<details>
<summary><strong>Checks before release</strong></summary>

All 192 automated tests passed. Browser testing covered the upgrade from an existing Stage library, manual edits and reanalysis. The Windows ZIP was extracted and launched with a test profile. Checks included the opening film, audio playback, importing files with identical names, starting a tour, pausing and returning to the menu.

</details>

---

### Version française

- **Tournées et Club.** Joue quatre tournées de trois concerts, compose des défis en combinant arrangements et règles ou passe un instrument à un ami pour jouer à tour de rôle. Depuis le bilan, retravaille tes dix secondes les moins précises dans l’entraîneur.
- **Sur scène.** L’éclairage, les formes des notes et les modèles 3D ont été retravaillés. Les guitaristes préparent leurs démanchés, le batteur suit les cymbales en mouvement et la foule tape des mains en rythme.
- **Son et commandes.** Quatre profils de mixage et des repères sonores facultatifs aident à entendre les avances et les retards. En duel, les manettes réagissent indépendamment. Sous Windows, l’import compare le contenu des fichiers de même nom et de même taille.
- **Partitions.** Précision filtre les notes parasites et protège les rafales par défaut. Compare les profils Scène et Live, réanalyse tes anciens imports automatiques ou écoute une sélection en boucle dans l’éditeur. Les retouches manuelles restent prioritaires.

#### Les 300 changements

Déplie l’une des six rubriques ci-dessous. Chaque numéro correspond à la même fiche en [anglais](#english-version).

<details>
<summary><strong>001–050 · Tournées, bilan, commandes, duel, éditeur et performances</strong></summary>

- **001 · Jouer une tournée en trois dates** — Les douze titres forment quatre affiches de trois concerts à difficulté croissante. Chaque tournée propose de décrocher neuf médiators.
- **002 · Retrouver sa place après avoir fermé le jeu** — Le jeu conserve l’étape, les médiators et le score cumulé pour chaque instrument et chaque difficulté.
- **003 · Repérer le riff qui coûte le plus de précision** — Le bilan cherche les dix secondes les moins précises par pas d’une demi-seconde, en tenant aussi compte des frappes classées « Bien ».
- **004 · Rejouer directement les secondes surlignées** — Un bouton ouvre ces dix secondes dans l’entraîneur, même quand elles chevauchent deux sections.
- **005 · Trouver une chanson dès le premier lancement** — La recherche par titre, artiste, genre et tempo arrondi fonctionne dès le catalogue de départ.
- **006 · Sortir d’une recherche vide sans planter** — Quand aucun titre ne correspond, la préécoute s’arrête, le lancement se désactive et un bouton efface le filtre.
- **007 · Garder « Monter sur scène » à portée de pouce** — Sur les petits écrans, la pochette et les commandes s’adaptent à la hauteur disponible.
- **008 · Dégager le centre du bilan** — Le trophée se range en haut à gauche pour laisser la précision et la signature visibles. Les actions restent accessibles au défilement.
- **009 · Afficher le retard réel des défis accélérés** — Le graphique et la correction utilisent le temps réel à toutes les vitesses. La médiane tient compte des deux valeurs centrales.
- **010 · Attribuer la prime du solo à la dernière frappe** — Les accords comptent selon le mode de jeu pour que la prime tombe à la fin du solo.
- **011 · Sortir naturellement d’un roulement** — La tolérance en fin de roulement laisse passer le prochain coup de médiator jouable.
- **012 · Respecter la tolérance entre médiator et doigt** — Quand le coup de médiator est valide, la note attend les 85 ms accordées au doigt avant un éventuel raté.
- **013 · Supprimer les points gagnés avant une tenue** — Le score d’une tenue commence au plus tôt au début écrit de la note.
- **014 · Payer aussi la dernière fraction d’une tenue** — Le relâchement entre deux images crédite aussi les derniers instants de la tenue.
- **015 · Distinguer les deux notes d’un accord mixte** — Seule la tenue interrompue devient rouge. La note courte déjà réussie garde sa couleur.
- **016 · Mesurer le geste avant d’adapter le jeu** — Le bilan enregistre l’écart de la frappe avant que l’assistance ajuste son repère.
- **017 · Garder les accents isolés en Facile** — Les fenêtres non vides conservent au moins une attaque lorsque l’espacement le permet.
- **018 · Rattraper les notes après une image en retard** — La démonstration automatique traite toutes les notes arrivées à échéance sur une même voie.
- **019 · Laisser finir la guitare quand le fond est plus court** — Au ralenti, le moteur conserve la piste la plus longue et ajoute du silence à la fin de la plus courte.
- **020 · Reprendre sans perdre le décompte** — Une pause pendant la préparation respecte le début du passage au moment de la reprise.
- **021 · Déclencher un seul K.-O. par manche** — Une victoire du premier joueur déclenche une seule annonce et une seule série d’effets.
- **022 · Rendre le coup de plumes visible** — L’attaque de plumes reste affichée pendant sa montée en intensité.
- **023 · Annoncer le gagnant affiché au tableau** — Le duel se décide sur les mêmes scores entiers que ceux affichés au tableau.
- **024 · Faire respecter les erreurs du rival** — Pendant un roulement, les erreurs prévues du rival informatique restent distinctes des aides au joueur.
- **025 · Vider les gestes des deux joueurs** — À la pause, les deux joueurs relâchent leurs frettes et les coups en attente sont annulés.
- **026 · Traiter F1 et 1 comme la même frette** — Le jeu garde la frette enfoncée tant qu’au moins une des touches associées reste pressée.
- **027 · Éviter une commande impossible en touches directes** — Une guitare connectée envoie les commandes adaptées au mode choisi.
- **028 · Empêcher le défilement fou à deux manettes** — Chaque manette conserve sa propre direction dans les menus.
- **029 · Laisser chaque guitariste contrôler son vibrato** — Les leviers des deux guitares pilotent leur manche indépendamment. Le son reste commun.
- **030 · Ne plus escamoter le réglage de la pause** — L’assistant attend un nouveau geste après « Passer » pour éviter de sauter le réglage suivant.
- **031 · Sélectionner un passage sans touche Maj** — La commande Sélectionner fonctionne à la souris et au doigt en suivant le premier contact.
- **032 · Écouter la sélection en boucle** — L’éditeur répète le passage sélectionné et indique ses deux limites temporelles.
- **033 · Rendre l’annulation vraiment réversible** — Revenir à l’état initial enlève le statut de modification et permet à nouveau les traitements automatiques.
- **034 · Coller sur la grille sans décalage** — Le collage s’appuie sur l’origine exacte de la sélection, sans arrondi intermédiaire en douzièmes.
- **035 · Conserver la Fureur avec le riff copié** — Chaque phrase collée reçoit son propre identifiant et garde sa récompense.
- **036 · Protéger les notes déjà présentes en fin de morceau** — L’éditeur vérifie les notes à coller avant de remplacer les anciennes et limite les tenues à la fin du morceau.
- **037 · Afficher les deux canaux jusqu’à la fin de la guitare** — La forme d’onde tient compte de l’amorce, de tous les canaux utiles et de la fin de la piste la plus longue.
- **038 · Préserver les durées différentes d’un accord** — Les partitions réimportées conservent la durée de chaque frette d’un accord.
- **039 · Prévenir quand les retouches restent temporaires** — Si le stockage local est indisponible, l’éditeur prévient le joueur et permet une nouvelle tentative.
- **040 · Garder deux fichiers homonymes de même taille** — Sous Windows, le jeu compare le contenu avant de réutiliser un fichier de même nom et de même taille.
- **041 · Afficher les tenues longues malgré les frappes intercalées** — Le manche retrouve les longues tenues même lorsque plusieurs notes plus récentes se terminent avant elles.
- **042 · Couper la traîne ratée à sa vraie fin** — La traîne d’une note ratée s’arrête à son instant de fin réel.
- **043 · Montrer les notes à temps quand la piste ralentit** — Le rendu anticipe aussi les notes lorsque la vitesse descend à 60 %.
- **044 · Distinguer les notes liées sur la corde blanche** — Dans la palette Contraste, un chevron sombre bordé de blanc distingue les notes liées sur la corde blanche.
- **045 · Stabiliser la caméra en mode calme** — La réduction des secousses privilégie un plan général fixe et limite les alternances de projecteurs.
- **046 · Faire applaudir la salle au moment du son** — Les mains du public suivent les temps choisis pour les applaudissements.
- **047 · Éteindre les feux du concert précédent** — Les confettis, particules et tirs en attente sont effacés au redémarrage.
- **048 · Éviter une baisse injustifiée sur un écran 90 Hz** — Avec une limite à 60 images par seconde sur écran 90 Hz, le réglage automatique tient compte du débit réel.
- **049 · Récupérer les détails après une surcharge** — Après une surcharge, le moteur réessaie de monter le niveau de détail au menu.
- **050 · Limiter les transferts pour les étincelles** — Les mises à jour graphiques des étincelles se limitent aux portions modifiées des tableaux.

</details>

<details>
<summary><strong>051–100 · Manche, scènes, éclairage, menus et lisibilité</strong></summary>

- **051 · Touche en graphite** — Le fond veiné et les rainures latérales séparent les voies. La transparence augmente vers le fond de la scène et les motifs débloqués restent visibles.
- **052 · Cordes filées** — Un fil coloré en relief associe ombre, torsade et reflet métallique. Le détail s’atténue avec la distance pour éviter le moiré.
- **053 · Jauge latérale sertie** — Deux biseaux en acier encadrent des segments lumineux. Le remplissage conserve la valeur exacte de la jauge et ses teintes de danger.
- **054 · Repères de mesure nacrés** — Deux losanges nacrés ponctuent la frette double de chaque début de mesure, entre les cordes.
- **055 · Notes en acier et émail** — Les tranches en acier bruni et les reflets resserrés dégagent la face. Les gravures sont détourées et le calcul du dernier trait est stabilisé.
- **056 · Cibles gravées** — Un anneau ou une découpe en losange entoure une gravure de un à cinq traits. Le fond s’éclaire à la pression et à la réussite.
- **057 · Tenues à double filet** — Des reflets circulent entre deux filets pendant la tenue. Une traverse lumineuse signale son extrémité quand celle-ci est en vue.
- **058 · Roulements à maillons** — Deux rangées de maillons encadrent les chevrons sur une bande sombre. Leur éclairage accompagne les coups de médiator.
- **059 · Couronne d’impact** — Un cercle net, des arcs intérieurs et huit rayons courts se déploient à partir de la corde frappée, selon la durée de l’effet existant.
- **060 · Arcs de Fureur** — Deux filaments électriques se croisent le long de chaque bord. Le centre des voies garde les couleurs des cordes.
- **061 · Poursuite sur les visages** — Un éclairage doux suit la tête de chaque musicien et détache les masques du décor pendant les mouvements.
- **062 · Étoffes et accessoires métalliques** — Les fibres mates accrochent la lumière rasante et la largeur des reflets métalliques s’adapte à leur taille à l’écran.
- **063 · Reflets dans les cheveux** — Un second reflet prend la couleur des cheveux et les brins se fondent progressivement en plan large.
- **064 · Vernis des guitares** — Deux bandes lumineuses glissent sur le vernis en suivant le galbe, la caméra et l’inclinaison de la guitare.
- **065 · Membranes des baffles** — Des rainures concentriques, un dôme éclairé en relief et une couronne segmentée rendent les vibrations des graves plus visibles.
- **066 · Façade de la batterie** — Des grilles en losanges, des éclairs en miroir et des filets lumineux aux couleurs du décor épousent les montants du podium.
- **067 · Plancher patiné** — La teinte, les coupes et les veines varient par lame. Les arêtes biseautées accrochent la lumière et le vernis reprend la couleur du podium.
- **068 · Ombres de contact** — Six ombres suivent les pieds et s’estompent quand ils se soulèvent. Des ombres ancrent aussi le podium, les retours et les micros.
- **069 · Faisceaux dans la brume** — Les projecteurs traversent une même brume fixée dans l’espace, avec un cœur plus dense et une lumière plus blanche près de la lentille.
- **070 · Projections des lyres au sol** — La position, l’ellipse et la luminosité de chaque projection suivent la lyre correspondante. Le reflet du vernis varie avec l’angle de vue.
- **071 · Fonderie · Hauts-fourneaux** — Sept conduits cerclés de fonte laissent voir des foyers incandescents entre leurs lames. Celui du centre reste plus sombre pour préserver la silhouette du piston en portrait.
- **072 · Fonderie · Métal en fusion** — Les coulées aux bords orangés se resserrent en tombant. Des veines de laitier et des éclats lumineux glissent à des vitesses différentes.
- **073 · Fjord · Cols enneigés** — Deux chaînes de montagnes en relief se décalent selon le point de vue. La neige accroche les crêtes selon leur altitude et leur pente, avec de la brume au pied des versants.
- **074 · Orage · Couronnes électriques** — Quatre couronnes de plasma s’enroulent autour des bornes. Leurs filaments bleus et mauves se renforcent sur la caisse claire et les notes.
- **075 · Orage · Oscillogramme sur le mur LED** — Deux courbes lumineuses réagissent séparément à la grosse caisse et à la caisse claire. Un quadrillage et des graduations balayées prolongent le motif sur les côtés.
- **076 · Nef · Rosace en verre serti** — Douze lancettes, vingt-quatre médaillons et une étoile centrale sont séparés par des joints de plomb et des filets dorés. Le grain du verre nuance les reflets.
- **077 · Désert · Ligne télégraphique** — Dix poteaux à doubles traverses et des câbles incurvés convergent vers le couchant. Les isolateurs cuivrés émergent de la silhouette en contre-jour.
- **078 · Comète · Géante à anneaux** — Une planète bleue apparaît derrière les îlots de gauche. Les bandes nuageuses dérivent et le globe masque la partie arrière des anneaux inclinés.
- **079 · Ossuaire · Encensoirs suspendus** — Quatre lanternes à armature de bronze pendent à des hauteurs décalées. Chaque flamme verte vacille à son propre rythme derrière les barreaux.
- **080 · Cabaret · Éventail Art déco** — Trois couronnes de laiton, vingt-deux cabochons et quatorze rayons émaillés prolongent le médaillon du coq vers les rideaux.
- **081 · Halos des lumières vives** — La luminosité perçue et le canal dominant déterminent ensemble le halo. Les sources très intenses sont comprimées et le seuil s’adapte aux deux formats de rendu.
- **082 · Reflets horizontaux** — Quatre prélèvements dans le halo dessinent un mince reflet horizontal. Il est réservé aux niveaux HDR avec multi-échantillonnage et s’atténue en mode calme.
- **083 · Nuances des ombres et des blancs** — Les ombres se refroidissent et les blancs tirent légèrement vers l’ambre. Le virage est réduit sur les couleurs saturées pour garder les cordes distinctes.
- **084 · Cadre de Fureur et de dégâts** — Un masque aux angles arrondis concentre les teintes d’alerte et le décalage des couleurs vers les bords. La zone centrale du manche reste dégagée.
- **085 · Tramage fixe des dégradés** — Une trame fine attachée aux pixels nuance surtout les demi-teintes. Les noirs et les blancs reçoivent moins de grain.
- **086 · Lettrage sérigraphié** — Une trame d’encre, un filet clair et une ombre donnent du relief au titre. Le coq signe une vignette ambrée au coin découpé.
- **087 · Onze pictogrammes de navigation** — Des dessins originaux identifient le concert, les duels, les tournées et les outils. Les boutons les plus étroits privilégient le texte en paysage.
- **088 · Commandes de premier plan** — Les grandes actions portent une tranche hachurée et les autres commandes un léger biseau. Un contour intérieur signale la sélection au clavier.
- **089 · Tranches de disques numérotées** — Le rang s’inscrit sur la tranche de chaque album ou dans le coin de la pochette en portrait. Il suit le tri en cours, y compris après filtrage.
- **090 · Vinyle sous pochette** — Un disque noir à microsillons dépasse de la pochette sur les écrans larges et au chargement. Sur téléphone, un double filet marque la sélection.
- **091 · Profil d’intensité gradué** — Les barres sont segmentées sur une grille sombre. Le pic reste blanc et le niveau choisi porte un trait sous son libellé. Le descriptif du pic peut passer sur deux lignes en paysage.
- **092 · Billets de tournée imprimés** — Un bord perforé, un grain de papier et une encre décalée autour du titre donnent du relief au billet. La date à jouer a son propre bandeau.
- **093 · Planche de portraits en loge** — Un sceau coché signale la sélection. Un cadenas marque les portraits encore verrouillés et une bordure sépare les cartes de la scène.
- **094 · Interlude en coulisses** — Le fond s’assombrit vers les coins. Un double trait incliné signe la pause et une bande hachurée suit la progression du chargement.
- **095 · Compteur protégé des projecteurs** — Un fond sombre épouse le score et le nom du morceau. Les médiators gagnés sont biseautés, les autres évidés. Un curseur clair suit le temps écoulé.
- **096 · Rampe du multiplicateur** — Les segments s’inclinent et prennent la teinte du multiplicateur. Le chiffre détouré et le compteur de notes se détachent des étincelles.
- **097 · Émail de Fureur** — Un bord métallique devient cyan quand la Fureur est prête. Le niveau d’énergie reste lisible derrière le texte détouré et les stries de l’émail.
- **098 · Touches et jugements en relief** — Une tranche ombrée sépare les touches de la piste. Chaque jugement et sa précision temporelle portent un contour sombre, sans décaler leur point d’ancrage.
- **099 · Photo de fin de concert** — Deux morceaux de ruban fixent le tirage sur la page. Le score est imprimé en deux tons et les statistiques sont séparées par des filets.
- **100 · Avance et retard sur le bilan** — Les douze colonnes de gauche sont bleues et les douze de droite sont ambre. Le trait central marque le temps juste. Le riff ciblé est également hachuré sur la courbe de précision.

</details>

<details>
<summary><strong>101–150 · Jeu, défis du Club et entraînement</strong></summary>

- **101 · Frappe directe au plus près** — Sur quatre cordes, la frappe vise la note la plus proche. La précédente est ratée si elle a été sautée. Une égalité conserve la première.
- **102 · Phrases complétées sur quatre cordes** — Sur quatre cordes, les phrases parfaites au sens de la jauge sont décomptées. Le bilan affiche le nombre de phrases complètes sur les deux instruments.
- **103 · Coups à vide et sans-faute** — Les coups à vide pénalisés figurent au bilan et empêchent le sans-faute et ses hauts faits. Les grâces de roulement sont préservées.
- **104 · Tenues lâchées au bilan** — Les tenues lâchées trop tôt retirent le sans-faute et sont comptées au bilan. Un accord abandonné ensemble compte pour une interruption.
- **105 · Fureur à durée constante** — Une image lente consomme désormais le temps réellement joué. La reprise après pause évite de décompter deux fois le même passage.
- **106 · Raccrocher une tenue** — Repose les doigts pendant le retour en arrière ou jusqu’à 120 ms après le point de pause. Le crédit repart sans doubler les points déjà gagnés.
- **107 · Glissés tactiles** — Dans Réglages puis Jeu, active le glissé. Sur quatre cordes, franchis franchement la séparation pour jouer la corde voisine. Une marge absorbe les petits tremblements.
- **108 · Fureur au geste** — Active le geste vertical dans Réglages puis Jeu. En mode direct, un glissé franc vers le haut active la Fureur disponible.
- **109 · Répétition à la volée** — Pendant le jeu solo classique, mets en pause et choisis Répéter ici. Une boucle de douze secondes au maximum s’ouvre autour de l’attaque la plus proche.
- **110 · Revoir une leçon** — Dans la pause du tutoriel, Revoir reprend la leçon active avec un temps de préparation. Recommencer conserve son rôle de reprise intégrale.
- **111 · Mélodie** — Dans Club puis Sur mesure, choisis Mélodie. Seule la corde la plus haute de chaque attaque reste à jouer.
- **112 · Deux doigts** — Choisis Deux doigts pour réduire le morceau aux deux premières voies, avec un geste par attaque. En mode guitare, il faut toujours gratter.
- **113 · Balancier** — Choisis Balancier pour alterner systématiquement la moitié gauche et la moitié droite du manche au fil des attaques.
- **114 · Vagues** — Dans Vagues, joue les attaques en montant puis en descendant les cordes, avec rebond aux extrémités.
- **115 · Pulsation** — Choisis Pulsation pour jouer une attaque par temps occupé, au plus proche de ce temps. Les silences d’origine restent intacts.
- **116 · Accords rock** — Accords rock ajoute une seconde corde aux attaques isolées sur les accents de deux temps. Les accords présents sont conservés.
- **117 · Legato** — Dans Legato, les espaces entre deux attaques deviennent des tenues allant jusqu’à quatre temps. Un court battement libre précède l’attaque suivante.
- **118 · Staccato** — Choisis Staccato pour rejouer chaque attaque séparément, sans liaison, roulement automatique ni tenue.
- **119 · Mains croisées** — Mains croisées permute les deux premières cordes et les deux suivantes. La cinquième reste un repère fixe.
- **120 · Question et réponse** — Choisis Question et réponse. Les attaques passent d’une paire de cordes à l’autre toutes les quatre mesures de quatre temps.
- **121 · Feu continu** — Dans les règles du Club, Feu continu déclenche la Fureur dès qu’une phrase terminée atteint la demi-charge disponible.
- **122 · Microchirurgie** — Choisis Microchirurgie pour réduire la fenêtre d’un tiers et supprimer le recalage progressif, sur le même morceau.
- **123 · Dernier souffle** — Pars avec quatre vies. Douze Parfaits consécutifs rendent une vie. Une faute, un coup à vide pénalisé ou une tenue abandonnée en coûte une.
- **124 · Armure** — Dans Armure, un quart de Fureur peut automatiquement préserver une série en cours malgré une faute. Le raté reste inscrit.
- **125 · Quitte ou double** — Chaque Parfait ajoute 15 points à la mise. Dix de suite l’encaissent au double. Un Bien ou une faute la perd.
- **126 · Métronome** — Avec Métronome, deux écarts consécutifs espacés d’au plus 20 ms rapportent 30 points de régularité. Le roulement automatique reste hors calcul.
- **127 · Cagnotte** — Chaque réussite met 10 points en réserve. Déclenche ta Fureur avant la prochaine erreur pour encaisser.
- **128 · Paratonnerre** — Dans Paratonnerre, sous 20 % de public, une demi-charge sauve automatiquement une partie de la jauge. La salle vide élimine le joueur.
- **129 · Lance-flammes** — Pars à pleine charge. Pendant la Fureur, les Parfaits rendent de l’énergie et les fautes accélèrent la décharge.
- **130 · Ascension** — Dans Ascension, chaque tranche de cinq Parfaits consécutifs fait grimper le multiplicateur jusqu’à ×4. Une rupture de précision relance la montée.
- **131 · Sprint** — Dans Club puis Sur mesure, Sprint sélectionne les 25 secondes les plus chargées en attaques et en fait une épreuve à score.
- **132 · Final** — Choisis Final pour entrer dans les quarante secondes précédant la dernière attaque et jouer sa tenue jusqu’au bout.
- **133 · Respiration** — Respiration recherche 25 secondes peu denses, avec au moins douze attaques quand le morceau le permet.
- **134 · Contretemps** — Contretemps ouvre une épreuve sur la fenêtre de 25 secondes qui concentre le plus d’attaques décalées du temps principal.
- **135 · Départ sur 64 attaques** — Premières 64 attaques limite la partition de départ à 64 attaques, accords inclus en entier. Les variantes de partition peuvent ensuite simplifier ce passage.
- **136 · Objectifs à composer** — Dans Sur mesure, combine le passage, la partition et la règle avec l’un des six objectifs de précision, de série, de médiators ou de fin de parcours.
- **137 · Carrière par morceau** — Dans Club puis Carrière, gagne dix épreuves de difficulté croissante sur la chanson choisie. La progression se conserve par partition, niveau et instrument.
- **138 · Duel à tour de rôle** — Dans À tour de rôle, passe le même instrument après la première prise. L’objectif, la survie, le score, la précision puis la série départagent les joueurs.
- **139 · Adversaire sur huit gestes** — Dans le Club, l’écart de score au record ou à la première prise du duel se met à jour toutes les huit attaques jugées, dans la limite de la trace enregistrée.
- **140 · Records par variante** — Bats ton record sur une configuration précise du Club. Les 60 derniers records améliorés sont gardés séparément et une partition modifiée démarre sa propre comparaison.
- **141 · Régler les bornes** — Dans Répéter puis Entraîneur, décale le début ou la fin d’un temps au tempo nominal. Une boucle sans attaque est refusée.
- **142 · Boucle gardée** — Garder mémorise le passage sur la chanson, le niveau et l’instrument. Retrouver recharge cette boucle parmi les 48 dernières mémorisées.
- **143 · Travailler le sommet** — Pic de densité ouvre directement les 25 secondes les plus actives dans l’entraîneur. Les bornes restent modifiables.
- **144 · Démonstration locale** — Active Montrer le passage. Le jeu effectue une prise automatique à la vitesse choisie puis te confie le passage, sans compter la démonstration comme essai.
- **145 · Seuil sur mesure** — Dans Entraîneur, choisis une cible entre 75 et 100 % parmi cinq valeurs. Le passage au tempo supérieur dépend de cette cible si l’accélération est activée.
- **146 · Séries limitées** — Choisis trois ou cinq essais pour obtenir automatiquement le bilan. L’option infinie reste disponible.
- **147 · Deux réussites de suite** — Ce programme attend deux prises consécutives au niveau de précision choisi avant de terminer la séance. Un échec remet la série à zéro.
- **148 · Repli automatique** — Active Ralentir. Un écart de plus de quinze points sous la cible réduit la vitesse de dix points, avec un plancher de 50 %.
- **149 · Bilan de séance** — Termine la série ou choisis Bilan de séance en pause après un essai. Les douze dernières prises donnent vitesse, précision, ratés et décalage médian en millisecondes.
- **150 · Isoler les erreurs** — Depuis le bilan de séance, Isole les erreurs sur le dernier essai. Le jeu resserre la fenêtre autour des pertes de précision ou de la première faute sur une courte séquence.

</details>

<details>
<summary><strong>151–200 · Modèles 3D des musiciens, des instruments et du plateau</strong></summary>

- **151 · Coq’n’Roll · Regard de braise** — Des iris ambrés, des pupilles en ébène protégées du scintillement et des reflets en relief accentuent le regard du coq.
- **152 · Coq’n’Roll · Plumes de parade** — Deux éventails de trois plumes sculptées avec nervure dorée encadrent la tête. Des éclairs biseautés pendent aux anneaux.
- **153 · Coq’n’Roll · Éperons de scène** — Une manchette à deux cercles dorés et un éperon recourbé prolongent chaque jarret et suivent sa flexion.
- **154 · Coq’n’Roll · Épaulettes du Phénix** — Deux dômes bordés de laiton, ornés d’une gemme et de pennes obliques, marquent le départ des bras.
- **155 · Grille-Pain 3000 · Regard de manomètre** — Les demi-cadrans gradués, leurs butées rouges et deux capots inclinés transforment le regard en instrument de mesure.
- **156 · Grille-Pain 3000 · Turbines** — Deux turbines fixes à huit ailettes biseautées, moyeux incandescents et bagues de cuivre reprennent la silhouette d’un appareil de scène.
- **157 · Grille-Pain 3000 · Résistances** — Les résistances nervurées soulignent les côtés du coffre. Une échelle de température et deux voyants complètent la façade.
- **158 · Papy Larsen · Binocles de cuivre** — Une double monture ouverte, ses charnières et ses branches recourbées encadrent les yeux sans les couvrir.
- **159 · Papy Larsen · Moustache en guidon** — Trois mèches effilées de chaque côté se recourbent sur les joues, avec une ligne argentée pour les séparer.
- **160 · Papy Larsen · Cornet acoustique** — Le retour auditif s’ouvre en cornet de cuivre creux, à bord roulé et pastille ambre. La pièce reste attachée à la tête.
- **161 · Pieuvra Diva · Diadème des abysses** — Un diadème à six lancettes émaillées suit le bombé du crâne. Chaque pointe porte une perle et le centre accueille une opale en relief.
- **162 · Pieuvra Diva · Franges perlées** — Deux festons de nacre et de corail suivent les tempes, sous le diadème. Des cabochons marquent les extrémités.
- **163 · Pieuvra Diva · Pendants en cascade** — Trois fils de longueurs différentes sous chaque oreille se terminent par des cristaux roses et turquoise à facettes.
- **164 · Brushing · Banane laquée** — Cinq mèches en relief épousent la banane, en alternant grenat, rose et or selon la courbure du volume.
- **165 · Brushing · Étoiles des Neiges** — Chaque créole reçoit une étoile rose biseautée, avec une pierre turquoise sertie d’argent.
- **166 · Brushing · Bottines de patineur** — Un lacet croisé en deux tons, un jonc turquoise et une étoile en relief soulignent les mouvements des pieds.
- **167 · Magne · Grille du fondeur** — Dix barreaux de cuivre, deux pare-joues rivetés et une pierre ambrée renforcent la visière de forge.
- **168 · Magne · Fers des cornes** — Trois frettes de métal sombre soulignées d’or épousent la courbe de chaque corne. Des gouttes de topaze pendent à la paire de créoles.
- **169 · Magne · Crêtes de fonderie** — Trois ailettes superposées par épaule reprennent les angles du casque. Des filets orangés soulignent leurs arêtes.
- **170 · Ivoire · Bec filigrané** — Un filet d’or suit le crochet jusqu’à sa pointe. Deux fils de cuivre rejoignent les cercles des lunettes et les incrustations azur.
- **171 · Ivoire · Plumage de nuit** — Deux éventails de cinq pennes, aux nervures argentées et aux reflets bleu, vert et violet, prolongent le mantelet.
- **172 · Tonnerre · Mors du bouc** — Un anneau d’or à double attache et cabochon de topaze dessine le museau jusque dans les plans larges.
- **173 · Tonnerre · Chaînettes des spirales** — Douze maillons alternés entre deux rivets et un grenat central soulignent la spirale de chaque corne.
- **174 · Vesper · Ailettes du masque** — Deux ailes crantées en émail grenat, à nervures d’or et pointes serties, se déploient aux tempes sans couvrir les yeux.
- **175 · Vesper · Spallières du dragon** — Trois écailles à liseré d’or et trois griffes recourbées par épaule prolongent le thème du dragon. Chaque côté suit le bras correspondant.
- **176 · Coins et prises des baffles** — Des équerres en laiton échancrées épousent la face. Un rivet fixe chaque angle et les flancs reçoivent des poignées.
- **177 · Galvanomètres de l’ampli** — Deux cadrans encastrés portent une aiguille et une graduation. Des évents taillés dans l’habillage les encadrent.
- **178 · Poutres de la rampe** — Les raccords sont bridés par des pattes de métal. Un faisceau de câbles plie sous son poids entre les jonctions.
- **179 · Motorisation des lyres** — Chaque axe reçoit un carter concentrique, les bras une applique et le bloc fixe son câble de retour.
- **180 · Optique des projecteurs** — Une bague de cuivre entoure l’optique. Huit ailettes prolongent le refroidissement sur le fût mobile.
- **181 · Pavillons des retours** — Deux cônes à contour métallique prennent l’inclinaison du coffret. Des patins et une barre de protection renforcent l’arrière.
- **182 · Enceintes suspendues** — Des nervures réparties de part et d’autre du centre et des platines aux flancs articulent chaque élément de la grappe.
- **183 · Micro filaire** — Bague de grille, raccord, prise et cordon courbe descendent le long du pied puis reposent sur le plateau.
- **184 · Malles de tournée** — Des poignées pliées se logent dans leurs cuvettes. Une étiquette striée et des bandes obliques identifient les malles.
- **185 · Escaliers du podium** — Un nez en cuivre et quatre barrettes antidérapantes donnent de l’épaisseur à chaque marche.
- **186 · Bouches de scène** — Deux colliers et six nervures habillent les buses. Des montants protègent aussi les caissons du bord de scène.
- **187 · Grosses caisses sonorisées** — Une couronne de dents en laiton souligne les peaux. Deux prises de son cylindriques devant les évents ont leur propre câblage.
- **188 · Gong à double couronne** — Seize écussons biseautés et rivetés suivent sa circonférence. Un anneau de cuivre détache le centre.
- **189 · Fixations des cymbales** — Un écrou papillon à deux ailettes tient chacune des cinq cymbales. Un filet cuivré suit la pente du métal.
- **190 · Baguettes à grip** — Une spirale bordeaux s’enroule sur la prise en main. Trois viroles dorées marquent la tige.
- **191 · Vesper, émail cloisonné** — Des ailes émaillées bordeaux et or enveloppent les micros. Une pierre orangée est enchâssée dans la pointe arrière.
- **192 · Magne, turbine centrale** — La caisse en acier porte une turbine à huit pales, une couronne de braise et deux plaques d’acier découpées.
- **193 · Ivoire, nacre et verre** — Des lancettes en nacre encadrent une gemme turquoise biseautée et les deux cornes reçoivent un filet de laiton.
- **194 · Miss Disco, cinq cabochons** — Chacune des cinq branches porte une monture taillée en losange, deux rayons de chrome et une pierre rose ou bleu glacier.
- **195 · Crête de feu, flammes forgées** — Trois flammes de cuivre en relief avec une nervure lumineuse prolongent le motif de la grande aile.
- **196 · Thon rouge, nageoires latérales** — Deux nageoires pectorales galbées et leurs trois rayons dorés se détachent des écailles sur les flancs.
- **197 · Braséro, brochette sur le gril** — Une broche chromée traverse cinq dés de poivron et un champignon sous le chevalet.
- **198 · Le Trône, famille de canards** — Trois canards de bain de tailles différentes avec ailes en relief et bec orange se suivent sur le rebord.
- **199 · Haute tension, faisceau torsadé** — Un double câble spiralé noir et cyan remonte de la bobine à une borne cerclée de cuivre.
- **200 · Ghetto-blaster, cassette et protections** — Les deux bobines reçoivent des rayons et des cerclages. Deux arceaux protègent chaque membrane.

</details>

<details>
<summary><strong>201–250 · Mixage, effets sonores et public</strong></summary>

- **201 · Mixage à deux commandes indépendantes** — Règle Musique à 0 pour écouter les effets seuls ou Bruitages à 0 pour ne garder que le morceau. Le cœur et le clic de calibration suivent désormais les effets.
- **202 · Plafond commun aux pistes et aux effets** — Une courbe douce intervient au-delà de 0,81 en amplitude et garde une marge même lors d’une ovation simultanée avec la Fureur.
- **203 · Nettoyage du sous-grave** — Un passe-haut à 21 Hz dégage de la réserve pour les frappes de grosse caisse et réduit les déplacements de membrane liés aux composantes quasi continues.
- **204 · Volumes cohérents sur le catalogue** — Le mixage atténue les titres les plus denses vers une référence de −9,5 LUFS à l’entrée. Compare Orage magnétique et Cendres avec et sans l’option d’égalisation de volume.
- **205 · Marge sur les imports multipistes** — Le lecteur mesure la crête de leur somme par canal et atténue les pistes ensemble si elle dépasse l’unité. La balance relative reste intacte, y compris au ralenti.
- **206 · Reprises sans coupure franche** — Une enveloppe propre à chaque prise amortit ses premières et dernières millisecondes. Écoute une boucle sur une guitare tenue.
- **207 · Transition de fin de concert** — Le fondu s’applique à la prise entière. La dernière note et les applaudissements de fin gardent leurs propres enveloppes.
- **208 · Pause silencieuse dans les gradins** — La voie de salle en cours s’éteint rapidement à la pause, puis les prochains applaudissements repartent sur une voie neuve.
- **209 · Enchaînement du menu** — Une montée douce commence quand le lecteur dispose du son. Les 620 dernières millisecondes s’estompent avant le changement de piste.
- **210 · Secours pour le son de l’accueil** — Si le décodage du fichier local échoue, l’accueil passe aux accompagnements déjà installés pour le reste de la session.
- **211 · Écoute de la guitare seule** — Baisse Accompagnement à 0 pour isoler les attaques de guitare dans un extrait, un concert ou une répétition à deux pistes.
- **212 · Guitare au premier plan** — Le niveau Guitare séparée va du silence à 125 %. Il permet aussi de travailler en écoutant le groupe seul.
- **213 · Distance du public** — Le niveau Public règle la place des mains, des appels et des réactions des gradins sans couvrir les signaux du manche.
- **214 · Voix individuelles isolées** — Le curseur Cris des guitaristes règle les signatures de la loge et de la Fureur. En changeant de personnage, le précédent s’efface progressivement.
- **215 · Réflexions de salle** — Trois réflexions filtrées à 23, 39 et 69 ms donnent de la profondeur aux sons du public. Essaie le réglage de salle à 0 puis à 100 % sur une ovation.
- **216 · Concert en mono** — Le réglage mono mélange les deux canaux du concert à parts égales et diffuse le résultat des deux côtés.
- **217 · Profil Casque** — Une légère assise grave accompagne une réduction de la zone de présence et des aigus. Compare les cris et les cymbales au profil Scène.
- **218 · Profil Téléphone** — Une atténuation sous 140 Hz, des médiums plus présents et un renfort harmonique des coups de grosse caisse privilégient leur attaque.
- **219 · Profil Nuit** — Une courbe de dynamique dédiée resserre l’écart entre petits et grands niveaux et allège les extrêmes du spectre sans ajouter de délai sur le trajet direct.
- **220 · Écoute immédiate du mixage** — Dans Réglages, Son, lance Écouter les retours de jeu pour comparer clics, faute, charge et mains. Le bouton de rétablissement remet seulement le mixage à son état initial.
- **221 · Test de sortie stéréo** — Le test suit l’horloge audio. En stéréo, écoute d’abord à gauche, puis à droite et enfin deux fois au centre.
- **222 · Clic de médiator optionnel** — Monte Clic du médiator pour entendre un frottement bref et une impulsion grave par attaque. Le réglage est désactivé au premier lancement et les roulements évitent les clics répétés.
- **223 · Repères d’avance et de retard** — Active Signal distinct pour avance ou retard pour entendre un claquement sec si tu anticipes et un frottement mat si tu tardes. Les frappes parfaites ne déclenchent pas cette correction.
- **224 · Duo séparé dans le casque** — Les clics et fautes du premier joueur occupent la partie gauche du champ stéréo, ceux du second la droite. Les cordes restent ordonnées dans chaque moitié.
- **225 · Fausse note localisée** — Une vibration de corde étouffée et une résonance descendante indiquent la voie concernée. Le réglage Fautes et cordes à vide dose ces retours indépendamment des autres effets.
- **226 · Coup à vide** — Le médiator qui ripe produit un grincement court suivi d’un frottement. Compare un coup à vide à une note laissée passer.
- **227 · Ratés d’accord maîtrisés** — Une seule attaque retentit dans les 32 premières millisecondes. Les suivantes sont moins fortes si le passage continue de déraper, séparément par joueur.
- **228 · Guitare dosable après une faute** — Atténuation après une faute contrôle la coupure de la piste séparée. À 0 %, la guitare continue pour étudier un passage même si l’on rate des notes.
- **229 · Atténuation sélective des fichiers importés** — Le creux est concentré vers 1 100 Hz et réduit à 420 et 2 600 Hz. Compare les basses et cymbales d’un morceau personnel pendant une faute.
- **230 · Vibrato à profondeur variable** — Le vibrato accélère avec le geste et la couleur de la piste s’assombrit progressivement. Sur une piste unique, le filtre wah évolue aussi en largeur.
- **231 · Charge de Fureur audible** — Une impulsion de verrouillage marque le gain d’énergie. Un second tintement indique que la réserve atteint le seuil d’activation.
- **232 · Départ de Fureur panoramique** — Un impact central lance deux souffles divergents. Ils dégagent l’espace de la voix, et les déclenchements simultanés du duel évitent un double choc.
- **233 · Accélération en éventail** — Le balayage poursuit son enveloppe jusqu’au bout avec deux accélérations latérales décalées. Écoute les transitions de vitesse du manche.
- **234 · Graves des moments forts** — Le renfort autour de 58 et 105 Hz libère un peu de marge à mesure qu’il augmente. Une composante plus brève accompagne les frappes graves et les chutes de basse.
- **235 · Boutons à double contact** — L’accueil et le catalogue combinent une pression mate avec un retour mécanique 15 ms plus tard. Les déclenchements simultanés sont fusionnés.
- **236 · Clic de travail moins agressif** — Deux résonances courtes donnent une couleur de bloc de bois aux notes de l’éditeur. La validation d’un geste sur la manette est plus claire et plus longue.
- **237 · Mains calées sur le temps** — Le groupe de mains est anticipé de 24 ms au maximum. Une seconde paire de mains au premier rang marque exactement le temps programmé.
- **238 · Gradins en profondeur** — Deux groupes légèrement décalés répondent de part et d’autre de la scène. Les ovations prolongées ajoutent une salve irrégulière de mains et des appels isolés.
- **239 · Rappel des deux tribunes** — Les appels alternent entre les tribunes et se recentrent à mesure que le rappel approche. Une frappe grave renforce la seconde syllabe.
- **240 · Alerte de fin de manche** — Les deux battements se rapprochent à mesure que la salle décroche. Un frottement et un second registre rendent l’alerte perceptible sans dépendre uniquement du grave.
- **241 · Défaite et huées** — Le son retombe en deux résonances, puis les huées s’accompagnent d’un reflux dans le grave et de deux coups sur le plancher si la colère du public est activée.
- **242 · Objets jetés sur scène** — Les éclats retombent de plusieurs côtés, le caoutchouc couine une seconde fois et les objets mous rebondissent sur le bois. Un groupe d’objets produit un impact maîtrisé.
- **243 · Coq’n’Roll, battements d’ailes** — En choisissant Coq’n’Roll dans la loge, écoute deux froissements de plumes au départ et pendant la dernière syllabe du cri.
- **244 · Grille-Pain 3000, retour du chariot** — Le loquet claque au lancement et deux impacts décroissants évoquent le rebond des tartines après la sonnerie.
- **245 · Papy Larsen, sifflement adouci** — Le signal de l’appareil auditif s’estompe plus tôt et à plus faible niveau. Deux petites commutations encadrent la réaction du guitariste.
- **246 · Pieuvra Diva, ventouses stéréo** — Cinq décollages de ventouses alternent dans le casque. Leur hauteur remonte rapidement et le dernier accompagne la fin de la vocalise.
- **247 · Brushing le Yéti, pas lourds** — Deux pas latéraux, avec choc grave, tissu et frottement aigu, ponctuent le départ du rugissement.
- **248 · Vesper, masque d’or** — Le masque claque en trois résonances métalliques avant une expiration voilée. Essaie Vesper dans la loge ou lors d’une Fureur.
- **249 · Ivoire, double cri de corbeau** — Deux appels de hauteur et de puissance différentes mêlent un battement d’aile et le grain rauque d’un corbeau.
- **250 · Magne, souffle de forge** — Le choc d’un marteau déclenche deux résonances rapprochées avant une expiration grave, filtrée comme à travers le casque.

</details>

<details>
<summary><strong>251–300 · Gestes des musiciens, déplacements et batterie</strong></summary>

- **251 · Aller-retour sur le temps** — La main arme son geste en avance, traverse la ligne des cordes à l’attaque puis repart en sens inverse. La durée du geste se resserre dans les rafales.
- **252 · Accords accentués** — Le balancement du poignet s’élargit sur les accents écrits dans la partie rythmique. Les mélodies conservent un geste plus court.
- **253 · Étouffement des riffs** — Sur une attaque rythmique courte, la paume pivote vers le chevalet et la main réduit sa course. Elle se rouvre avec les notes longues.
- **254 · Pincement de basse** — Le poignet de basse attaque plus près du manche, dégage la main vers l’avant et relâche les cordes selon le temps disponible avant le prochain pincement.
- **255 · Démanché préparé** — Le prochain intervalle détermine le temps de préparation. La main parcourt plus tôt les grands écarts et attend plus longtemps pour un déplacement court.
- **256 · Prise maintenue sur le manche** — La portée de l’épaule borne le trajet sur l’axe du manche avant le calcul des articulations. La prise reste alignée même sur la basse longue d’Ivoire.
- **257 · Articulation des quatre doigts** — L’index et l’annulaire forment la base des accords. En solo, le doigt suivant se prépare près de la corde, y compris pour une hauteur négative.
- **258 · Vibrato articulé** — Le vibrato arrive progressivement sur une tenue. Le poignet pivote, les doigts appuyés fléchissent et le geste s’efface avant le démanché. Sa phase suit le temps musical.
- **259 · Regard vers les frettes** — Avant un écart important, le musicien baisse le menton et tourne la tête vers le manche. Il relève les yeux après l’arrivée de la main.
- **260 · Souffle entre les phrases** — Dans un silence, les épaules se relèvent avec la respiration, l’instrument redescend et le mouvement de tête s’apaise avant la reprise.
- **261 · Appel aux gradins** — Entre deux phrases espacées, le guitariste dégage le bras devant la caisse, le lève vers le public et retrouve les cordes avant l’attaque. Le geste est réservé au concert.
- **262 · Fouetté de nuque** — Le sternum entraîne le mouvement, la tête suit avec un retard de 9 % du cycle et la remontée prend plus de temps que la plongée.
- **263 · Coq’n’Roll · Coups de bec** — Deux coups de bec rapprochés engagent le torse, puis le Coq redresse la crête et penche légèrement la tête.
- **264 · Grille-Pain 3000 · Butées** — Le cou pivote vers deux butées successives, maintient la pose puis revient au centre. Le manche marque le retour du mécanisme.
- **265 · Papy Larsen · À l’écoute** — Papy se penche, relève le menton et tourne son pavillon vers la salle pour écouter les gradins.
- **266 · Pieuvra Diva · Ondulation** — Un mouvement circulaire traverse les épaules puis gagne la tête en décalage. Les tentacules suivent cette impulsion et le manche fait contrepoids.
- **267 · Brushing · Coup de peigne** — Brushing redresse le menton et secoue la tête de gauche à droite pendant que les épaules accompagnent le balancement.
- **268 · Vesper · Parade** — Par cycles de seize temps, Vesper dégage une épaule, redresse le manche en diagonale et garde le masque tourné vers la salle.
- **269 · Magne · Coup de marteau** — Une fois par mesure, il abaisse le manche en engageant l’épaule, puis le poids du buste entraîne une rotation et un retour progressif.
- **270 · Ivoire · Envol** — Ivoire se redresse et lève le manche. Le bec pivote à l’opposé des épaules et la tête se penche brièvement au sommet de l’arc.
- **271 · Premier pas du trio** — Avant la première attaque, ils partent légèrement en retrait et s’orientent vers la salle. Le départ des deux accompagnateurs suit celui de la vedette.
- **272 · Choix du pied d’appel** — Le musicien commence du côté de son déplacement ou par le pied le plus en retard. Il peut ensuite alterner les appuis.
- **273 · Foulée à longueur variable** — Les pas accélèrent en déplacement, anticipent la course du bassin et montent plus haut sur les grandes enjambées.
- **274 · Talons et pointes** — Le talon décolle, la pointe se relève en fin de trajet et la semelle revient progressivement à plat.
- **275 · Appui dans le virage** — L’orientation du pied d’appui est mémorisée jusqu’au pas suivant. Le genou accompagne le pivot et le bassin fléchit pour limiter le glissement.
- **276 · Mesure au pied** — Un pied marque le tempo de la pointe, l’autre reste posé. Les guitaristes alternent le côté et passent à la demi-vitesse sur les morceaux rapides.
- **277 · Saut sur la grille réelle** — La trajectoire suit la gravité et atteint son sommet sur la grille du morceau. La rythmique rejoint certains sauts de la basse et de la vedette avec un léger décalage.
- **278 · Suspension et réception** — Les genoux plient avant l’appel. Un pied rentre davantage que l’autre en vol et les jambes amortissent la retombée.
- **279 · Place au solo** — Lors d’un solo, les accompagnateurs se décalent vers le fond et se tournent vers la vedette. Le sens du regard tient compte de la disposition du plateau.
- **280 · Réponse de basse** — Sur les riffs soutenus, le bassiste fait une avancée pendant quelques temps et les deux guitaristes tournent la tête vers lui.
- **281 · Ligne de refrain** — Les refrains et les finales identifiés dans le morceau ramènent la basse et la rythmique vers le public et ouvrent la formation.
- **282 · Cassure et reprise en cascade** — Lors des cassures identifiées, le trio se tasse et suspend ses mouvements de tête. Sur une reprise, les trois instrumentistes avancent à tour de rôle.
- **283 · Face au public en Fureur** — Pendant la Fureur, les accompagnateurs avancent et le groupe fléchit les jambes en se réalignant vers la salle. Le duel garde sa propre formation.
- **284 · Passe entre rivaux** — Ils avancent alternativement par mesures de quatre temps. Celui qui recule se tourne vers son rival et le bassiste suit l’échange des yeux.
- **285 · Salut en fin de morceau** — Avant la fin prévue du titre, les trois musiciens s’inclinent en léger décalage, puis se redressent. Le geste reste réservé au concert.
- **286 · Décompte à deux baguettes** — Les deux mains hautes rapprochent les olives au-dessus de la caisse sur les quatre clics puis s’ouvrent avant le départ.
- **287 · Crash à main libre** — Tonnerre dirige la crash vers l’autre main haute lorsque la première est occupée. La ride est également prise en compte.
- **288 · Roulements sur la peau** — Les mains alternent sur les répétitions serrées et visent deux zones décalées de la peau, avec une légère dispersion autour de chaque point.
- **289 · Prise des baguettes** — Le calcul utilise les 327,25 mm entre prise et extrémité du modèle. La direction du bois s’ajuste à la portée de l’épaule jusqu’au contact avec la cible.
- **290 · Poignets et dégagement des coudes** — La flexion et l’orientation du poignet dépendent du côté et de la hauteur d’armé. Les coudes s’ouvrent au-dessus des fûts proches.
- **291 · Rebond et armé** — Un rebond bref suit chaque impact et un second arc prépare la frappe suivante. L’arc se raccourcit dans les roulements et monte davantage pour une crash.
- **292 · Retour au poste après un fill** — Au cours d’un silence, les bras reviennent devant le corps. Les poignets se replacent vers la prochaine cible avant la reprise.
- **293 · Double pédale indépendante** — Chaque pied prépare son propre coup et relève sa pointe selon le délai disponible. Le talon opposé termine son mouvement.
- **294 · Appui sur le siège** — Le poids se décale sur la jambe active. Le bassin descend sur les accents, entraîne les deux hanches et conserve une respiration au repos.
- **295 · Allonge vers les toms** — Le dos s’incline et les épaules avancent avant les frappes éloignées. Les cibles des quatre bras contribuent à la pose du torse.
- **296 · Regard en avance** — Le regard prend de l’avance sur les déplacements des bras. Pendant un solo, Tonnerre se tourne aussi vers la position du soliste.
- **297 · Accents de nuque** — La nuque marque le contretemps de la caisse claire et retombe plus longtemps après les accents de cymbales, avec un bref retard sur le coup.
- **298 · Jeu de charleston ouvert** — La cymbale haute s’écarte avant un coup ouvert et se rabat avant une fermeture. La baguette suit le plan incliné du disque mobile.
- **299 · Frappe sur cymbales mobiles** — La cible suit l’inclinaison réelle du disque. La vibration part du temps du coup et s’amortit selon le type de cymbale, même après un retour en arrière.
- **300 · Salut à quatre bras** — Quand le morceau laisse une queue sonore après les dernières frappes, les deux baguettes hautes montent en V. Le menton se relève et les mains basses reviennent se poser.

</details>

#### Import MP3 · Précision

Le filtre Précision examine chaque attaque proposée par Scène avant l’attribution des frettes. Il compare notamment le contraste entre deux sons, l’énergie des bandes de fréquences, la pulsation et les attaques voisines. Les 100 passes complémentaires, de 101 à 200, ont entraîné ce filtre en gardant les réseaux précédents intacts. L’analyse musicale se fait sur ton appareil.

1. Pour un morceau déjà importé automatiquement, ouvre **Partition** et choisis **Analyser avec le nouveau modèle**. Les corrections manuelles gardent la priorité. Les partitions de la communauté restent intactes.
2. Compare **Précision**, **Scène** et **Live** quand ces profils sont disponibles. Chaque bouton indique le nombre d’événements.
3. Le verrou des rafales protège par défaut les attaques de Scène espacées de 110 ms ou moins avant simplification par difficulté. Il peut aussi conserver quelques notes parasites. Le bouton apparaît quand il y a une différence et le choix est mémorisé par morceau.

<details>
<summary>Comment le filtre a été évalué</summary>

Sur 90 secondes d’une même capture de jeu encodée en MP3 stéréo à 192 kbit/s, une attaque est associée à un seul repère visuel à ±45 ms près. Les attaques rapides du tableau ont une voisine à 100 ms ou moins.

| Mesure | Scène | Précision avec verrou | Précision sans verrou |
|---|---:|---:|---:|
| Repères retrouvés sur 871 | 777 | 781 | 781 |
| Détections sans correspondance | 160 | 157 | 142 |
| Attaques rapides retrouvées sur 697 | 607 | 613 | 613 |
| Anciennes attaques rapides perdues | — | 0 | 0 |

Ces passages ont servi à ajuster les règles de protection. Les chiffres mesurent les instants d’attaque sur ces extraits. Ils ne mesurent ni la justesse des frettes ni les résultats sur un nouveau titre. La capture, son audio et les repères individuels restent privés.

[Méthode et limites](https://github.com/trixxlab/Larsen/blob/v3.1.1/apprentissage/README.md) · [Journal des 100 passes](https://github.com/trixxlab/Larsen/blob/v3.1.1/apprentissage/resultats/precision/journal.json)

</details>

<details>
<summary><strong>Vérifications avant publication</strong></summary>

Les 192 tests automatisés passent. Le parcours de mise à jour a aussi été testé dans le navigateur avec une bibliothèque Scène, des retouches manuelles et une réanalyse. L’archive Windows a été décompressée et lancée avec un profil de test. L’introduction, la lecture audio, les imports homonymes, le départ en tournée, la pause et le retour au menu ont été vérifiés.

</details>

## 3.1.0

### Windows
Download `Larsen-Windows.zip`, extract it, run `Larsen.exe`. Nothing to install. Scores, settings and added songs from 3.0.0 are kept.

### Fixed
- Forearms no longer go through the guitar, heads no longer turn backwards, feet stay flat and in one piece, dresses and coats no longer stretch.
- Hair no longer explodes when an accessory is changed.
- Fewer stutters in long concerts: the game now prepares each stage before the show instead of during it, and allocates far less memory while you play.
- The "New" badge and the chart editor button are no longer cut off on the title screen. The achievements counter no longer covers its title on phones.
- On phones and slow computers, the set list could jump to another song by itself while it scrolled. It no longer does.
- "Remove" on an added song now asks for confirmation in English too.

### Redone
- The bone dragon: a full skeleton that fills the back of the stage, looks around, roars and breathes fire.
- The drummer, his kit, and the musicians on each side.
- The speakers of the title screen move with the music, and the band plays in time with it.

### New
- **Gig of the day:** one song and one challenge a day, with a streak.
- **Set list:** sort it, search it, and see how intense each song gets before you play it.
- **Fan signs** in the crowd, with the name you sign your scores with.
- **Concert poster** to save as a picture after a show.
- **Next goal** on the results screen: what was missing for one more pick.
- **Left-handed highway**, in Settings, Game.
- **New camera shots** on the drummer and on the side musicians.
- The website runs the game right inside the page, and each song has its "Play it" button.

### Good to know
- Smoothness was measured without a graphics card. If the game still stutters on yours, please open an issue with its model.

### Français
**Larsen 3.1.0**. Télécharge `Larsen-Windows.zip`, extrais-le et lance `Larsen.exe`. Scores, réglages et morceaux ajoutés sont repris.

- Corrigé : bras à travers la guitare, têtes à l'envers, pieds tordus, vêtements étirés, cheveux qui partaient dans tous les sens.
- Moins de saccades pendant les longs concerts.
- Corrigé : badge « New » coupé, et liste des morceaux qui sautait parfois toute seule d'un titre à l'autre.
- Refaits : le dragon d'os, le batteur et sa batterie, les musiciens de gauche et de droite.
- Les enceintes du menu bougent avec la musique.
- Nouveau : concert du jour, tri et recherche des morceaux, courbe d'intensité, pancartes à ton nom, affiche du concert, prochain objectif, manche pour gaucher, nouveaux plans de caméra.
- Le jeu se lance directement dans la page du site.

## 3.0.0

### Windows
Download `Larsen-Windows.zip`, extract it, run `Larsen.exe`. Nothing to install. The program is not signed, so Windows may show a warning: "More info", then "Run anyway".

### In this version
- Battle mode, against seven computer rivals or a second player on the same screen.
- Signed scores, with a wall of records for each song and difficulty.
- A chart editor for every song, built-in or imported.
- A crowd that throws things when the show goes really wrong. Can be turned off.
- Wired Xbox 360 guitars, plus a step-by-step setup for any other guitar.
- English and French.
- A choice of how the game follows your timing, including not at all.
- Charts and highway speed that follow the music more closely: calm parts breathe, fast parts speed up.
- The song listener was trained again from scratch, without any commercial song.

### Good to know
- Guitar support was tested with simulated guitars only. Reports from real ones are welcome.
- Charts written from an audio file are good, not perfect. The README gives the measured figures.
- The concerts contain flashes and blinking lights.


### Français
**Larsen 3.0.0**, première version publique. Télécharge `Larsen-Windows.zip`, extrais-le et lance `Larsen.exe`. Le jeu s'ouvre en anglais ; le bouton FR de l'accueil le passe en français.

- Mode Battle, contre sept rivaux ou un deuxième joueur sur le même écran.
- Scores signés et mur des records par morceau et par difficulté.
- Éditeur de partition pour tous les morceaux, livrés ou importés.
- Un public qui jette des objets quand le concert tourne vraiment mal. Désactivable.
- Guitares Xbox 360 filaires, et réglage pas à pas pour les autres.
- Anglais et français.
- Le jeu peut suivre ton retard, ou ne jamais s'ajuster.
- Partitions et vitesse de piste plus proches de la musique.
- L'oreille du jeu a été entraînée de zéro, sans aucun titre du commerce.

Si tu avais la version 2, tes scores, réglages et morceaux sont repris.
