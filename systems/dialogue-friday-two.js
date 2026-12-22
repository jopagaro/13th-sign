/* The 13th Sign · Friday night, part two: dialogue, texts and what is said on the road (data only).
 * Written by writing/friday-part-two/make.py from the .json files there. Change those, not this. Drafts until the author has read them. */
(function (root) {
  'use strict';
  const D = root.Sign13Data = root.Sign13Data || {};
  D.dialogue = D.dialogue || {}; D.texts = D.texts || {}; D.road = D.road || {}; D.speakers = D.speakers || {};

  D.dialogue["altair-vera-lost"] = [
    {"who": "ELI", "text": "Hey."},
    {"who": "VERA", "text": "You found parking."},
    {"who": "ELI", "text": "I came over to see you."},
    {"cue": "vera-looks-past-him", "note": "She looks past him, at the bar.", "pause": 1100},
    {"who": "VERA", "text": "Aria's waiting for you."},
    {"who": "VERA", "text": "Are you just going to stand here?"}
  ];
  D.dialogue["altair-vera-lost.repeat"] = [
    {"who": "VERA", "text": "You're still here."}
  ];
  D.dialogue["altair-vera-won"] = [
    {"who": "ELI", "text": "Hey."},
    {"who": "VERA", "text": "I stopped for gas."},
    {"who": "ELI", "text": "I didn't say anything."},
    {"cue": "vera-looks-past-him", "note": "She looks past him, at the bar.", "pause": 1100},
    {"who": "VERA", "text": "Aria's waiting for you."},
    {"who": "VERA", "text": "Are you just going to stand here?"}
  ];
  D.dialogue["altair-vera-won.repeat"] = [
    {"who": "VERA", "text": "You're still here."}
  ];
  D.dialogue["altair-vera-watches"] = [
    {"cue": "vera-watches", "note": "After \"Ask her.\": Vera, over Aria's shoulder. She is looking at them. She looks at her glass. She is looking at them again.", "pause": 1900},
    {"cue": "vera-puts-glass-down", "note": "Unseen, while Aria asks about the color: she puts the glass down, takes the helmet and walks out along the far wall.", "pause": 0},
    {"cue": "vera-gone", "note": "After \"“Nice.”\": the same place from the same side. A glass of water, half full. Nobody. Eli has his back to it.", "pause": 1500}
  ];
  D.dialogue["altair-out"] = [
    {"who": "ELI", "text": "Is Vera still in there?"},
    {"who": "ARIA", "text": "She left while you were talking to me."},
    {"who": "ELI", "text": "I didn't see her go."},
    {"who": "ARIA", "text": "No. You were talking to me."},
    {"cue": "door-opens", "note": "The man on the door opens it. Cold air, a wet street.", "pause": 1200}
  ];
  D.dialogue["leaving"] = [
    {"cue": "the-dry-patch", "note": "Her red car is parked behind the Porsche, where Vera's Ducati was. Between them is a dry patch on the wet road, the size of a motorcycle.", "pause": 2200},
    {"who": "ELI", "text": "Her bike's gone."},
    {"who": "ARIA", "text": "Yeah."},
    {"who": "ELI", "text": "She was just in there."},
    {"who": "ARIA", "text": "She does that."},
    {"cue": "aria-looks-in", "note": "Aria bends down and looks into the Porsche.", "pause": 1400},
    {"who": "ARIA", "text": "Is that a tape deck?"},
    {"who": "ELI", "text": "Yeah."},
    {"who": "ARIA", "text": "Huh."},
    {"cue": "aria-at-her-car", "note": "She walks to her own car and opens the door.", "pause": 1600},
    {"who": "ARIA", "text": "I know where she went."},
    {"who": "ELI", "text": "Where?"},
    {"who": "ARIA", "text": "Race me to the Long Pier. Other end of the waterfront."},
    {"who": "ELI", "text": "And then you'll tell me?"},
    {"who": "ARIA", "text": "If you get there first."}
  ];
  D.dialogue["siberia-door"] = [
    {"who": "DOORMAN", "text": "Full."},
    {"who": "ELI", "text": "I'm with Aria."},
    {"who": "DOORMAN", "text": "Everybody's with Aria."},
    {"cue": "doorman-looks-at-car", "note": "He looks past Eli, at the Porsche parked next to her car.", "pause": 1300},
    {"who": "DOORMAN", "text": "Go on."}
  ];
  D.dialogue["siberia-theo"] = [
    {"who": "ELI", "text": "Theo?"},
    {"who": "THEO", "text": "Oh, hey."},
    {"who": "ELI", "text": "What are you doing here?"},
    {"who": "THEO", "text": "I found my bike key."},
    {"who": "THEO", "text": "It was in the pond."},
    {"who": "ELI", "text": "Here, though?"},
    {"who": "THEO", "text": "Everybody with a bike ends up here."},
    {"who": "ELI", "text": "How'd you get out?"},
    {"who": "THEO", "text": "Bathroom window. Drainpipe."},
    {"who": "ELI", "text": "How was it?"},
    {"who": "THEO", "text": "Fast. It came off the wall."}
  ];
  D.dialogue["siberia-theo.repeat"] = [
    {"who": "THEO", "text": "That one runs the lights. Don't touch it."},
    {"who": "THEO", "text": "I touched it."}
  ];
  D.dialogue["siberia-barman"] = [
    {"who": "BARMAN", "text": "What are you having?"},
    {"who": "ELI", "text": "Water."},
    {"who": "BARMAN", "text": "Nine dollars."},
    {"who": "ELI", "text": "For water?"},
    {"who": "BARMAN", "text": "It's imported."},
    {"cue": "barman-tap", "note": "He turns on the tap.", "pause": 1600}
  ];
  D.dialogue["siberia-barman.repeat"] = [
    {"who": "BARMAN", "text": "Another?"}
  ];
  D.dialogue["siberia-line"] = [
    {"who": "GIRL IN LINE", "text": "Are you in the line?"},
    {"who": "ELI", "text": "What's it for?"},
    {"who": "GIRL IN LINE", "text": "I don't know. I've been in it since eleven."},
    {"who": "ELI", "text": "There's nobody in front of you."},
    {"who": "GIRL IN LINE", "text": "I know. I'm next."}
  ];
  D.dialogue["siberia-line.repeat"] = [
    {"who": "GIRL IN LINE", "text": "There's a line."}
  ];
  D.dialogue["siberia-gemma"] = [
    {"who": "ARIA", "text": "Gemma, this is Eli."},
    {"who": "GEMMA", "text": "Vera said you were taller."},
    {"who": "ELI", "text": "Is she here?"},
    {"who": "GEMMA", "text": "You just missed her."},
    {"who": "ELI", "text": "Where'd she go?"},
    {"who": "GEMMA", "text": "Home. It's one in the morning."},
    {"who": "ELI", "text": "Right."},
    {"who": "GEMMA", "text": "Nobody leaves Siberia without one lap of the docks. House rule."},
    {"who": "GEMMA", "text": "Do you ride?"},
    {"who": "ELI", "text": "A dirt bike."},
    {"who": "GEMMA", "text": "How many wheels?"},
    {"who": "ELI", "text": "Two."},
    {"who": "GEMMA", "text": "Great. Take Marcus's."},
    {"who": "MARCUS", "text": "Take whose?"},
    {"who": "GEMMA", "text": "You've had four beers."},
    {"who": "MARCUS", "text": "Three."},
    {"who": "GEMMA", "text": "Take Marcus's."},
    {"cue": "theo-walks-up", "note": "Theo is standing there. Nobody saw him come over.", "pause": 1200},
    {"who": "THEO", "text": "Is this a race?"},
    {"who": "GEMMA", "text": "Who's that?"},
    {"who": "ELI", "text": "Theo."},
    {"who": "GEMMA", "text": "Can he ride?"},
    {"who": "THEO", "text": "I got here."},
    {"who": "GEMMA", "text": "Okay. Once around the docks, back to this door."},
    {"who": "ARIA", "text": "I'm bringing the car."},
    {"who": "GEMMA", "text": "She always brings the car."},
    {"cue": "marcus-gives-key", "note": "Marcus holds out a key and does not quite let go of it.", "pause": 1400},
    {"who": "MARCUS", "text": "Don't drop it."},
    {"who": "ELI", "text": "Does it drop?"},
    {"who": "MARCUS", "text": "It has."}
  ];
  D.dialogue["siberia-after"] = [
    {"cue": "marcus-finds-something", "note": "Marcus is crouched by his motorcycle with a flashlight.", "pause": 1200},
    {"who": "MARCUS", "text": "What's that?"},
    {"who": "ELI", "text": "What?"},
    {"who": "MARCUS", "text": "That."},
    {"who": "ELI", "text": "That scratch was there."},
    {"who": "MARCUS", "text": "That wasn't there."},
    {"who": "GEMMA", "text": "Did you ask him his birthday?"},
    {"who": "ARIA", "text": "December."},
    {"who": "GEMMA", "text": "December what?"},
    {"who": "ELI", "text": "The second."},
    {"cue": "gemma-looks-at-aria", "note": "Gemma looks at Aria. Aria looks at the floor.", "pause": 1600},
    {"who": "GEMMA", "text": "Huh."},
    {"who": "ELI", "text": "What?"},
    {"who": "GEMMA", "text": "Nothing."}
  ];
  D.dialogue["siberia-briggs"] = [
    {"who": "GEMMA", "text": "What's a Briggs?"},
    {"who": "ELI", "text": "The groundskeeper. He never checks rooms."},
    {"who": "ARIA", "text": "You have room checks."},
    {"who": "ELI", "text": "Yeah."},
    {"who": "ARIA", "text": "\"Yeah.\""},
    {"who": "THEO", "text": "That might be me."},
    {"who": "ELI", "text": "Why?"},
    {"who": "THEO", "text": "The drainpipe came off the wall. It's on the lawn."},
    {"cue": "everyone-looks-at-theo", "note": "Everyone looks at Theo.", "pause": 1300},
    {"who": "THEO", "text": "I wedged the service door open. Darius's shoe."},
    {"who": "ELI", "text": "Why didn't you go out that way?"},
    {"who": "THEO", "text": "That's for coming back."},
    {"who": "GEMMA", "text": "Go. Go to bed."}
  ];
  D.dialogue["yard"] = [
    {"who": "ELI", "text": "You're wet."},
    {"who": "THEO", "text": "The shortcut had a pond in it."},
    {"who": "THEO", "text": "Service door. The green one. Darius's shoe's still in it. You go first."},
    {"who": "THEO", "text": "I squeak."}
  ];
  D.dialogue["bed-made"] = [
    {"cue": "light-under-door", "note": "He is under the duvet in his clothes. Charlie has already put a pillow and a pair of loafers in the bed, the loafers sticking out at the foot. The door opens. A flashlight.", "pause": 1700},
    {"who": "MRS. CALDWELL", "text": "Mr. Whitmore."},
    {"who": "CHARLIE", "text": "We're asleep."},
    {"who": "MRS. CALDWELL", "text": "I count six feet."},
    {"who": "CHARLIE", "text": "What?"},
    {"who": "MRS. CALDWELL", "text": "In two beds."},
    {"cue": "feet-go-in", "note": "Two of the feet go back under the duvet.", "pause": 1300},
    {"who": "MRS. CALDWELL", "text": "Four. Thank you."},
    {"who": "MRS. CALDWELL", "text": "Does either of you know anything about a drainpipe?"},
    {"who": "CHARLIE", "text": "No."},
    {"who": "ELI", "text": "No."},
    {"who": "MRS. CALDWELL", "text": "Goodnight, gentlemen."},
    {"who": "MRS. CALDWELL", "text": "Shoes, Mr. Ophiuchus."},
    {"cue": "door-shuts", "note": "The door shuts. Dark.", "pause": 1600}
  ];
  D.dialogue["bed-late"] = [
    {"cue": "caldwell-at-the-bed", "note": "Mrs. Caldwell has her flashlight on Eli's bed: a pillow under the duvet, a pair of loafers sticking out. Eli is in the doorway behind her.", "pause": 1700},
    {"who": "MRS. CALDWELL", "text": "And this is Mr. Ophiuchus."},
    {"who": "CHARLIE", "text": "Yeah."},
    {"who": "MRS. CALDWELL", "text": "He's very flat."},
    {"who": "CHARLIE", "text": "He's tired."},
    {"cue": "caldwell-turns", "note": "The flashlight comes round to the door.", "pause": 1200},
    {"who": "MRS. CALDWELL", "text": "Where were you?"},
    {"who": "ELI", "text": "Bathroom."},
    {"who": "MRS. CALDWELL", "text": "Which one?"},
    {"who": "ELI", "text": "The good one."},
    {"who": "MRS. CALDWELL", "text": "With your car keys."},
    {"who": "ELI", "text": "It's a long way."},
    {"who": "MRS. CALDWELL", "text": "That's a demerit. Bed."},
    {"cue": "door-shuts", "note": "The door shuts. Dark.", "pause": 1600}
  ];
  D.dialogue["bed-dark"] = [
    {"who": "CHARLIE", "text": "So what'd she say?"},
    {"who": "ELI", "text": "Who?"},
    {"who": "CHARLIE", "text": "Vera!"},
    {"who": "ELI", "text": "I barely saw her."},
    {"who": "CHARLIE", "text": "All night?"},
    {"who": "ELI", "text": "Go to sleep."},
    {"who": "CHARLIE", "text": "Did you ask about the friend?"},
    {"cue": "phone-lights-up", "note": "He does not answer. After a while the phone lights up on the nightstand.", "pause": 1800}
  ];
  D.dialogue["bed-stand"] = [
    {"who": "CHARLIE", "text": "So what'd she say?"},
    {"who": "ELI", "text": "Who?"},
    {"who": "CHARLIE", "text": "Vera!"},
    {"who": "ELI", "text": "She asked if I was just gonna stand there."},
    {"who": "CHARLIE", "text": "And?"},
    {"who": "ELI", "text": "I walked off."},
    {"who": "CHARLIE", "text": "Where?"},
    {"who": "ELI", "text": "Over to her friend Aria."},
    {"cue": "charlie-thinks", "note": "Charlie rolls over to face him.", "pause": 1150},
    {"who": "CHARLIE", "text": "Aria. Is she the friend?"},
    {"who": "ELI", "text": "Go to sleep."},
    {"who": "CHARLIE", "text": "Does the friend have a friend?"},
    {"cue": "phone-lights-up", "note": "He does not answer. After a while the phone lights up on the nightstand.", "pause": 1800}
  ];

  D.texts["charlie-which-one"] = [
    {"from": "charlie", "text": "DUDE", "delay": 600},
    {"from": "charlie", "text": "CALDWELL JUST CAME IN", "delay": 1800},
    {"from": "charlie", "text": "SHE ASKED WHERE YOU ARE", "delay": 2200},
    {"from": "charlie", "text": "I SAID BATHROOM", "delay": 2000},
    {"from": "charlie", "text": "SHE SAID WHICH ONE", "delay": 2800},
    {"from": "charlie", "text": "I SAID THE GOOD ONE", "delay": 1800},
    {"from": "charlie", "text": "SHE SAID SHE WILL CHECK AGAIN", "delay": 3600},
    {"from": "charlie", "text": "bro", "delay": 1600}
  ];
  D.texts["charlie-seb"] = [
    {"from": "charlie", "text": "SEB WOKE UP", "delay": 0},
    {"from": "charlie", "text": "HE WENT BACK TO SLEEP", "delay": 2200}
  ];
  D.texts["julian-in-the-city"] = [
    {"from": "julian", "text": "im in the city too", "delay": 0},
    {"from": "julian", "text": "cant say where", "delay": 2000},
    {"from": "charlie", "text": "HE IS IN THE SHOWER", "delay": 2400}
  ];
  D.texts["aria-siberia"] = [
    {"from": "aria", "text": "Come down. We're at the back, by the bikes.", "delay": 0}
  ];
  D.texts["charlie-did-you-ask"] = [
    {"from": "charlie", "text": "DID YOU ASK", "delay": 0},
    {"from": "charlie", "text": "ABOUT THE FRIEND", "delay": 2600}
  ];
  D.texts["charlie-pipe"] = [
    {"from": "charlie", "text": "BRIGGS FOUND A DRAINPIPE ON THE LAWN", "delay": 0},
    {"from": "charlie", "text": "NOW EVERYBODY GETS CHECKED", "delay": 1600}
  ];
  D.texts["charlie-feet"] = [
    {"from": "charlie", "text": "HE WOKE UP CALDWELL", "delay": 0},
    {"from": "charlie", "text": "SHE COUNTS FEET IN EVERY BED", "delay": 1600}
  ];
  D.texts["theo-pond"] = [
    {"from": "theo", "text": "shortcut had a pond in it", "delay": 0},
    {"from": "theo", "text": "still faster", "delay": 1600}
  ];
  D.texts["charlie-your-feet"] = [
    {"from": "charlie", "text": "I PUT A PILLOW IN YOUR BED", "delay": 0},
    {"from": "charlie", "text": "AND SHOES SO IT HAS FEET", "delay": 1600}
  ];
  D.texts["charlie-shoe"] = [
    {"from": "charlie", "text": "DARIUS CANT FIND HIS SHOE", "delay": 0}
  ];
  D.texts["charlie-not-briggs"] = [
    {"from": "charlie", "text": "SHES ON OUR FLOOR", "delay": 900},
    {"from": "charlie", "text": "STARTING AT 201", "delay": 1400},
    {"from": "charlie", "text": "BRIGGS IS OUTSIDE", "delay": 1900},
    {"from": "charlie", "text": "DONT RUN SHE CAN HEAR RUNNING", "delay": 2600}
  ];
  D.texts["vera-home"] = [
    {"from": "vera", "text": "you home", "delay": 1800},
    {"from": "eli", "text": "yeah", "delay": 2600, "to": "vera"},
    {"from": "vera", "text": "good", "delay": 2200},
    {"from": "vera", "text": "december", "delay": 6500}
  ];

  D.road["aries"] = {"title": "ARIES, 12:10 AM", "flag": "aries.won", "grid": [{"who": "ARIA", "text": "Stay off the streetcar tracks."}, {"who": "ELI", "text": "Why?"}, {"who": "ARIA", "text": "They're slippery."}, {"who": "ARIA", "text": "That's me being nice."}], "grid_cold": [{"who": "ELI", "text": "Do you know where Vera went?"}, {"who": "ARIA", "text": "Beat me to the Long Pier and I'll tell you."}, {"who": "ELI", "text": "Where's that?"}, {"who": "ARIA", "text": "The end of the waterfront."}], "at": [{"s": 700, "texts": "charlie-friend"}, {"s": 2450, "texts": "charlie-seb"}], "won": [{"who": "ARIA", "text": "Siberia."}, {"who": "ELI", "text": "What?"}, {"who": "ARIA", "text": "That's where she went."}, {"who": "ELI", "text": "What's Siberia?"}, {"who": "ARIA", "text": "A basement bar. By the docks."}], "lost": [{"who": "ARIA", "text": "You lifted."}, {"who": "ELI", "text": "There was a car."}, {"who": "ARIA", "text": "Yeah. I went around it."}, {"who": "ELI", "text": "So you're not telling me."}, {"who": "ARIA", "text": "Siberia. A basement by the docks. I'm going anyway."}], "after": [{"who": "ARIA", "text": "When's your birthday?"}, {"who": "ELI", "text": "December. Why?"}, {"who": "ARIA", "text": "No reason."}, {"who": "ARIA", "text": "Follow me. And answer your phone."}]};
  D.road["cruise-altair-siberia"] = {"title": "The drive to Siberia, 12:40 AM. Aria is on the phone, her car ahead.", "at": [{"s": 110, "lines": [{"who": "ELI", "text": "Hello?"}, {"who": "ARIA", "text": "You drive like somebody's dad."}, {"who": "ELI", "text": "How'd you get my number?"}, {"who": "ARIA", "text": "Vera gave it to me."}]}, {"s": 300, "lines": [{"who": "ELI", "text": "I should be in bed. They check rooms."}, {"who": "ARIA", "text": "Then stop braking."}]}, {"s": 430, "lines": [{"who": "ELI", "text": "Does everybody have it?"}, {"who": "ARIA", "text": "No."}, {"who": "ARIA", "text": "Gemma does."}]}, {"s": 780, "lines": [{"who": "ELI", "text": "Who's Gemma?"}, {"who": "ARIA", "text": "Vera's friend. She has the bikes."}, {"who": "ARIA", "text": "Don't let her lend you anything."}]}, {"s": 1040, "lines": [{"who": "ARIA", "text": "What is that?"}, {"who": "ELI", "text": "The tape."}, {"who": "ARIA", "text": "Change it."}, {"who": "ELI", "text": "It doesn't come out."}]}, {"s": 1580, "texts": "julian-in-the-city"}, {"s": 1900, "cue": "vera-passes", "note": "On the drawbridge. One motorcycle has been waiting on the far side: light jacket, dark helmet. It leaves as the arms go up, comes the other way, and is gone.", "lines": [{"who": "ARIA", "text": "Did you see that bike?"}, {"who": "ELI", "text": "What bike?"}, {"who": "ARIA", "text": "Nothing."}], "after": "life.vera.passed"}], "when": "Saturday 12:40 AM"};
  D.road["gemini"] = {"title": "GEMINI, 2:00 AM", "flag": "gemini.won", "grid": [{"who": "GEMMA", "text": "One right. Then it's all left."}, {"who": "ELI", "text": "That's it?"}, {"who": "GEMMA", "text": "And the water."}, {"who": "THEO", "text": "Which water?"}], "at": [{"s": 2420, "near": "Theo", "lines": [{"who": "THEO", "text": "I'm fine!"}]}], "won": [{"who": "GEMMA", "text": "Aria. You lost to a dirt bike."}, {"who": "ARIA", "text": "There was a truck."}, {"who": "GEMMA", "text": "There's always a truck."}], "lost": [{"who": "GEMMA", "text": "You brake like you're sorry."}, {"who": "ELI", "text": "I was sorry."}, {"who": "THEO", "text": "Did anybody see that?"}, {"who": "GEMMA", "text": "Everybody saw that."}]};
  D.road["home"] = {"title": "GOING HOME, 3:15 AM", "flag": "home.won", "grid": [{"who": "THEO", "text": "I know a shortcut."}, {"who": "ELI", "text": "Is it a road?"}, {"who": "THEO", "text": "Part of it."}, {"who": "THEO", "text": "See you at your car."}], "at": [{"s": 1180, "texts": "charlie-pipe"}, {"s": 2900, "texts": "charlie-feet"}, {"s": 3650, "texts": "theo-pond"}, {"s": 4250, "texts": "charlie-your-feet"}, {"s": 5200, "texts": "charlie-shoe"}], "won": [], "lost": []};

  D.barks = Object.assign(D.barks || {}, {"caldwell_room_checks": [{"who": "MRS. CALDWELL", "text": "Mr. Hathaway. In your own room. Well done.", "room": 201}, {"who": "MRS. CALDWELL", "text": "Feet, please.", "room": 202}, {"who": "MRS. CALDWELL", "text": "Go back to sleep, Mr. Amory.", "room": 203}, {"who": "MRS. CALDWELL", "text": "Put the notebook down, Mr. Vance.", "room": 204}, {"who": "MRS. CALDWELL", "text": "That's a broom, Mr. Thorne.", "room": 205}, {"who": "MRS. CALDWELL", "text": "One, two, three. Try again.", "room": 206}], "briggs_outside": [{"who": "MR. BRIGGS", "text": "That was a good drainpipe."}, {"who": "MR. BRIGGS", "text": "Who goes down a drainpipe."}, {"who": "MR. BRIGGS", "text": "Thirty years, that was up."}]});
  for (const [who, color] of [['DOORMAN', '#8b97a8'], ['MARCUS', '#b5524a'], ['BARMAN', '#9aa7b5'], ['GIRL IN LINE', '#b9b4d0']]) D.speakers[who] = D.speakers[who] || { color };
})(typeof window !== 'undefined' ? window : globalThis);
