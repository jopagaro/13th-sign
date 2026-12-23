/* The 13th Sign · Saturday, October 14 2006: dialogue, texts, road talk and overheard scraps (data only). A DRAFT, not wired in.
 * Written by build.py from SCRIPT.md. Change the line there. Load it after sign13.js, as dialogue-friday.js is.
 * Line format: see systems/README.md. `dorm-saturday`, the plan's own morning exchange, is in dialogue-friday.js and belongs between
 * `sat-wake` and `sat-essay`. D.repeat, D.road and D.overheard are read by the scenes, not by Sign13. */
(function (root) {
  'use strict';
  const D = root.Sign13Data = root.Sign13Data || {};
  for (const k of ['dialogue', 'texts', 'repeat', 'road', 'speakers']) D[k] = D[k] || {};

  // ------------------------------------------------------------ morning-after
  // Room 207. Black. Something taps on something. Then the plan's nine lines (`dorm-saturday` in systems/dialogue-friday.js), word for word, then sat-essay.
  D.dialogue["sat-wake"] = [
    {"cue": "ruler", "note": "Black. A ruler taps a forehead.", "pause": 1400},
    {"who": "CHARLIE", "text": "Is he dead?"},
    {"who": "THEO", "text": "He's warm."},
    {"who": "CHARLIE", "text": "That's not a no."},
    {"who": "ELI", "text": "What time is it?"},
    {"who": "JULIAN", "text": "Nine-thirty."},
    {"who": "ELI", "text": "No."},
    {"cue": "eyes-open", "note": "The picture opens. Four faces and a ruler. Nobody has changed since last night: Sebastian slept in his suit, Eli is in last night's clothes. Theo's hair is still wet from the pond.", "pause": 1400}
  ];
  // Straight after the plan's lines. Everyone still around the bed.
  D.dialogue["sat-essay"] = [
    {"who": "JULIAN", "text": "I wasn't in the city last night, by the way."},
    {"who": "ELI", "text": "You texted me you were."},
    {"who": "JULIAN", "text": "Different phone."},
    {"who": "THEO", "text": "Okay. The essay."},
    {"who": "ELI", "text": "Mine? It's due Monday."},
    {"who": "THEO", "text": "Not yours. The group one, for Sinclair. You're in our group."},
    {"who": "ELI", "text": "Since when?"},
    {"who": "THEO", "text": "Monday. We voted. It was due yesterday at five."},
    {"who": "CHARLIE", "text": "Gus Holloway had it! He was supposed to hand it in!"},
    {"who": "ELI", "text": "Did he?"},
    {"who": "THEO", "text": "He fell asleep on it. Common room, by the fire."},
    {"who": "SEBASTIAN", "text": "My group voted not to."},
    {"who": "CHARLIE", "text": "Not to what?"},
    {"who": "SEBASTIAN", "text": "Any of it."},
    {"who": "THEO", "text": "Hargreaves sorts the faculty mail at ten. Main building, by the Great Hall."},
    {"who": "THEO", "text": "If it's under the pile when he gets to it, it came in yesterday."},
    {"who": "CHARLIE", "text": "So somebody go."},
    {"cue": "all-look", "note": "Last night's clothes all round, slept in: a creased suit, a damp collar, one sock. Everyone looks at Eli, who still has his shoes on.", "pause": 1400},
    {"who": "ELI", "text": "Okay."}
  ];
  // At the door of 207, if he stops to talk to Theo.
  D.dialogue["sat-essay-about"] = [
    {"who": "ELI", "text": "What's it about?"},
    {"who": "THEO", "text": "Pigeons."},
    {"who": "ELI", "text": "For English?"},
    {"who": "THEO", "text": "There's one in the poem."}
  ];
  D.repeat["sat-essay-about"] = [
    {"who": "THEO", "text": "There might be two."}
  ];
  // The North Hall common room. Gus Holloway is asleep in the armchair by the fire, his cheek on the essay. Pull while he breathes out.
  D.dialogue["sat-gus"] = [
    {"cue": "gus-asleep", "note": "One corner of the essay sticks out from under his cheek.", "pause": 1400},
    {"who": "ELI", "text": "Gus. The essay."},
    {"who": "GUS", "text": "Can I get an extension?"},
    {"who": "ELI", "text": "Yeah."},
    {"who": "GUS", "text": "'Kay."},
    {"cue": "gus-rolls", "note": "He turns his head the other way. The page comes with him, then does not.", "pause": 1400}
  ];
  // If Eli pulls too hard. Then he is asleep again and Eli has another go.
  D.dialogue["sat-gus-wakes"] = [
    {"who": "GUS", "text": "Is my name on it?"},
    {"who": "ELI", "text": "Yeah."},
    {"who": "GUS", "text": "Put me first."},
    {"who": "ELI", "text": "It's alphabetical."},
    {"who": "GUS", "text": "Holloway. I'm an H."},
    {"who": "ELI", "text": "Then you're first."},
    {"who": "GUS", "text": "'Kay."}
  ];
  // The main building: the faculty pigeonholes on the cupboard by the Great Hall doors. Mr. Hargreaves has turned round. Eli is put back at the door.
  D.dialogue["sat-mail-caught"] = [
    {"who": "MR. HARGREAVES", "text": "Mr. Ophiuchus. It's Saturday."},
    {"who": "ELI", "text": "Yeah."},
    {"who": "MR. HARGREAVES", "text": "And that's the faculty mail."},
    {"who": "ELI", "text": "Yeah."},
    {"who": "MR. HARGREAVES", "text": "Two things I like to keep apart. Outside, please."}
  ];
  // The essay is in, at the bottom of the pile.
  D.dialogue["sat-mail-done"] = [
    {"cue": "under-the-pile", "note": "He finds it. He holds it up to the window. There is the print of an ear on it.", "pause": 1400},
    {"who": "MR. HARGREAVES", "text": "Hm. Yesterday's."},
    {"cue": "files-it", "note": "He puts it in Miss Sinclair's box.", "pause": 1400}
  ];
  // ------------------------------------------------------------ regents
  // The quad. Tripp's silver M6 stands on the one piece of grass nobody is allowed on. Tripp and Brooks are leaning on it. Ashby is holding the Keep Off the Grass board.
  D.dialogue["sat-quad"] = [
    {"who": "TRIPP", "text": "Elliot. You're up. Good for you."},
    {"who": "ELI", "text": "Eli."},
    {"who": "TRIPP", "text": "Right. I was just saying how nice your car sounded. Leaving, last night."},
    {"who": "BROOKS", "text": "Nice."},
    {"who": "TRIPP", "text": "You can hear it from Carrow House. You can probably hear it from the Headmaster's."},
    {"who": "CHARLIE", "text": "You're parked on the grass, Tripp."},
    {"who": "TRIPP", "text": "I didn't want to miss you. And my grandfather paid for the grass."},
    {"who": "BROOKS", "text": "The grass."},
    {"who": "CHARLIE", "text": "So what do you want?"},
    {"who": "TRIPP", "text": "I'm driving down to Ellery Cove. Try and keep up. Loser buys lunch."},
    {"who": "CHARLIE", "text": "We'd fucking smoke you."},
    {"who": "TRIPP", "text": "No, good. Bring everyone. Bring the one in the suit."},
    {"who": "SEBASTIAN", "text": "Do I need shoes?"},
    {"who": "TRIPP", "text": "Is yours all right on hills, Elliot? I think it's brave."},
    {"who": "ELI", "text": "It's all right going down."}
  ];
  // Student parking. Charlie has a canvas bag. Tripp is already in his car at the far end, with the engine running.
  D.dialogue["sat-radios"] = [
    {"who": "CHARLIE", "text": "Okay. Everybody gets one. Channel thirteen."},
    {"who": "ELI", "text": "Where'd you get these?"},
    {"who": "CHARLIE", "text": "My dad's boat."},
    {"who": "ELI", "text": "Does he know?"},
    {"who": "CHARLIE", "text": "He's got, like, nine."},
    {"who": "SEBASTIAN", "text": "Why thirteen?"},
    {"who": "CHARLIE", "text": "It's free. I listened all night. There's nobody on it."},
    {"who": "SEBASTIAN", "text": "Does Tripp get one?"},
    {"who": "CHARLIE", "text": "I threw one in his window. I want to hear him lose."},
    {"who": "CHARLIE", "text": "Don't say anything you wouldn't say to a coast guard."}
  ];
  // Only if Theo's card is on the M6 (flag tripp.calls). Plays once, as they get into the cars.
  D.dialogue["sat-m6-call"] = [
    {"cue": "tripp-phone", "note": "Tripp's phone rings. He looks at the number.", "pause": 1400},
    {"who": "TRIPP", "text": "Hello? No. No, it's not for sale."},
    {"who": "TRIPP", "text": "Four hundred what?"}
  ];
  // Ellery Cove, the Crab Pot. The oyster fair is on. Sebastian is in last night's suit, slept in, and nobody has looked twice. Fitz was already at the table. Brooks got out of Tripp's car. Eli beat Tripp, so Tripp pays.
  D.dialogue["sat-chowder-won"] = [
    {"who": "TRIPP", "text": "Loser buys. Get whatever you like. I mean that."},
    {"who": "SEBASTIAN", "text": "Can I get bread?"},
    {"who": "TRIPP", "text": "You can get bread."},
    {"who": "CHARLIE", "text": "Can I get a boat?"},
    {"who": "TRIPP", "text": "You went very wide at the bottom, Elliot. I thought, there he goes."},
    {"who": "ELI", "text": "I didn't, though."},
    {"who": "TRIPP", "text": "No. Good."}
  ];
  // The same table. Tripp won, so Eli pays.
  D.dialogue["sat-chowder-lost"] = [
    {"who": "CHARLIE", "text": "I've got four dollars. And this one's Canadian."},
    {"who": "SEBASTIAN", "text": "I slept in this suit. My wallet slept somewhere else."},
    {"who": "ELI", "text": "I've got it."},
    {"who": "TRIPP", "text": "You don't have to, Elliot. Really. I feel awful."},
    {"who": "BROOKS", "text": "I'll have two."}
  ];
  // Follows either one. Tripp is telling Eli he is not invited; Fitz is wondering about his size.
  D.dialogue["sat-chowder-tonight"] = [
    {"who": "TRIPP", "text": "You remember Fitz. He doesn't race. He orders."},
    {"who": "TRIPP", "text": "What are you doing tonight?"},
    {"who": "ELI", "text": "Nothing."},
    {"who": "TRIPP", "text": "That's a shame. There's a dinner in town. Families, mostly. Old ones."},
    {"who": "FITZ", "text": "Black tie. Do you even own a tux?"},
    {"who": "ELI", "text": "Yeah."},
    {"who": "FITZ", "text": "Huh."}
  ];
  // Charlie is reading over his shoulder.
  D.dialogue["sat-friend"] = [
    {"who": "CHARLIE", "text": "Who's Coralie?"},
    {"who": "ELI", "text": "Vera's friend. Maybe she knows where Vera is."},
    {"who": "CHARLIE", "text": "It says \"bring a friend.\""},
    {"who": "ELI", "text": "Charlie."},
    {"who": "CHARLIE", "text": "I'm the friend."},
    {"who": "SEBASTIAN", "text": "I'm also a—"},
    {"who": "CHARLIE", "text": "I'm the friend, Seb!"},
    {"who": "SEBASTIAN", "text": "Fine. I'm going back to bed."}
  ];
  // ------------------------------------------------------------ cancer
  // The Solarium. White linen, orange umbrellas. Coralie comes down the steps with tongs. Eli and Charlie have changed; Charlie, who came in his own car, still has his loafers on.
  D.dialogue["sat-beach-hello"] = [
    {"who": "CORALIE", "text": "You're Eli! I'm Coralie. You made it. Have you eaten?"},
    {"who": "ELI", "text": "We just had lunch."},
    {"who": "CORALIE", "text": "Okay, so you're hungry. Shoes off, you guys."},
    {"who": "CHARLIE", "text": "Hey. I'm Charlie. I'm the friend."},
    {"who": "CORALIE", "text": "Hi, friend! Can you carry ice?"},
    {"who": "CHARLIE", "text": "I can carry so much ice."},
    {"cue": "charlie-ice", "note": "He goes. He can be seen carrying ice for the rest of the scene.", "pause": 1400},
    {"who": "CORALIE", "text": "Vera said you don't talk."},
    {"who": "ELI", "text": "When'd she say that?"},
    {"who": "CORALIE", "text": "Last night. And this morning. And then she called back to say it again."},
    {"cue": "coralie-stops", "note": "Coralie hears what she has said.", "pause": 1400},
    {"who": "CORALIE", "text": "I wasn't supposed to say she called back. Three times is a lot."},
    {"who": "ELI", "text": "Okay."},
    {"who": "CORALIE", "text": "Don't tell her. Do you like butter?"}
  ];
  // By the grill. A bucket, with one small crab in it.
  D.dialogue["sat-kevin"] = [
    {"who": "CORALIE", "text": "Not that one. That's Kevin."},
    {"who": "ELI", "text": "The crab's got a name?"},
    {"who": "CORALIE", "text": "He's been through a lot."}
  ];
  D.repeat["sat-kevin"] = [
    {"who": "CORALIE", "text": "You can say hi. He can't hear you."},
    {"who": "CORALIE", "text": "He's been through a lot. We all have."}
  ];
  // The edge of the pool. A girl on a lounger takes her sunglasses off.
  D.dialogue["sat-tess"] = [
    {"who": "CHARLIE", "text": "Hey. I'm Charlie."},
    {"who": "TESS", "text": "Charlie Whitmore?"},
    {"who": "CHARLIE", "text": "Yeah! How'd you know?"},
    {"who": "TESS", "text": "Tess Marlowe. Saint Cecilia's. You texted me eleven times."},
    {"cue": "charlie-knows", "note": "It reaches him.", "pause": 1400},
    {"who": "TESS", "text": "On Tuesday."},
    {"who": "CHARLIE", "text": "I thought maybe they weren't sending."},
    {"who": "TESS", "text": "They were sending."},
    {"cue": "charlie-pool", "note": "Charlie gets into the pool. He does not take anything off first.", "pause": 1400},
    {"who": "TESS", "text": "Is Julian Reyes coming?"},
    {"who": "ELI", "text": "You know Julian?"},
    {"who": "TESS", "text": "My roommate does. She says he's very sweet."},
    {"cue": "charlie-under", "note": "Charlie goes under.", "pause": 1400}
  ];
  D.repeat["sat-tess"] = [
    {"who": "TESS", "text": "Is he okay down there?"}
  ];
  // The oceanfront parking. Coralie's 911 Turbo has its top down. She looks at Eli's.
  D.dialogue["sat-no-roof"] = [
    {"who": "CORALIE", "text": "You can't race in that. It's got a roof."},
    {"who": "ELI", "text": "Race where?"},
    {"who": "CORALIE", "text": "To the lighthouse and back. Tops down. Everybody does it. Take my mom's."},
    {"cue": "cream-cabriolet", "note": "An old 911 Cabriolet, cream, under a sheet. It is Eli's car without the hat.", "pause": 1400},
    {"who": "ELI", "text": "She doesn't mind?"},
    {"who": "CORALIE", "text": "She doesn't drive it. It messes up her hair."},
    {"cue": "key-toss", "note": "She throws him a key. Her own keys have a little silver tag on them: two curls, one above the other.", "pause": 1400},
    {"who": "CHARLIE", "text": "Does that say sixty-nine?"},
    {"who": "CORALIE", "text": "It's a crab."},
    {"who": "CHARLIE", "text": "Yeah. No, I see it now."}
  ];
  // Back at the Solarium. Charlie is asleep on a lounger, half of him under an umbrella.
  D.dialogue["sat-leave-charlie"] = [
    {"who": "CORALIE", "text": "Grant's doing lunch at his vineyard. You're coming."},
    {"who": "ELI", "text": "Who's Grant?"},
    {"who": "CORALIE", "text": "Grant Sterling. Vera's friend. It's his family's vineyard."},
    {"who": "ELI", "text": "Is Vera going?"},
    {"who": "CORALIE", "text": "She said maybe. She always says maybe."},
    {"who": "ELI", "text": "We just had lunch."},
    {"who": "CORALIE", "text": "You had crab."},
    {"who": "ELI", "text": "What about Charlie?"},
    {"who": "CORALIE", "text": "Aw. Leave him. He carried so much ice."},
    {"who": "ELI", "text": "He'll burn."},
    {"who": "CORALIE", "text": "Only that side."}
  ];
  // ------------------------------------------------------------ taurus
  // Sterling Vineyard. One long table under the oaks. Grant Sterling is at the head of it with a knife, a ham and his sleeves rolled up.
  D.dialogue["sat-grant"] = [
    {"who": "GRANT", "text": "You're late."},
    {"who": "CORALIE", "text": "We're on time. Eli, this is Grant. It's his vineyard."},
    {"who": "GRANT", "text": "I've been sitting here since one."},
    {"who": "GRANT", "text": "Eat that."},
    {"who": "ELI", "text": "I'm kind of full."},
    {"who": "GRANT", "text": "No rush."},
    {"cue": "eats", "note": "He waits. Everyone waits. Eli eats it. Grant pours him a glass of something dark from a bottle with nothing on the front but a bull.", "pause": 1400},
    {"who": "GRANT", "text": "Have some of the ninety-nine."},
    {"who": "ELI", "text": "I'm driving."},
    {"who": "GRANT", "text": "It's grape juice. We make that too. Nobody asks."},
    {"cue": "label", "note": "The bull on the front, once more, up close.", "pause": 1400},
    {"who": "ELI", "text": "Nice cow."},
    {"who": "GRANT", "text": "It's a bull."}
  ];
  D.repeat["sat-grant"] = [
    {"who": "GRANT", "text": "There's more ham."},
    {"who": "GRANT", "text": "You didn't finish."}
  ];
  // The chair beside Eli's. A peach stone on the plate.
  D.dialogue["sat-empty-chair"] = [
    {"who": "ELI", "text": "Who was here?"},
    {"who": "GRANT", "text": "Vera."},
    {"who": "ELI", "text": "Is she coming back?"},
    {"who": "GRANT", "text": "She had a peach. She left."},
    {"who": "ELI", "text": "When?"},
    {"who": "GRANT", "text": "When you turned in at the gate."},
    {"who": "ELI", "text": "Every time."}
  ];
  // Alexander Haddad walks up, in the middle of a story nobody has heard the start of.
  D.dialogue["sat-alexander"] = [
    {"who": "ALEXANDER", "text": "And that's why I can't go back to Portugal. Who's this?"},
    {"who": "CORALIE", "text": "Alex, this is Eli. Eli, Alexander."},
    {"who": "ALEXANDER", "text": "The Porsche! Vera says you brake early."},
    {"who": "ELI", "text": "When?"},
    {"who": "ALEXANDER", "text": "Every time, I think."},
    {"who": "CORALIE", "text": "Alex."},
    {"who": "ALEXANDER", "text": "What? I'd want to know."}
  ];
  D.repeat["sat-alexander"] = [
    {"who": "ALEXANDER", "text": "Do you know which way north is? No reason."}
  ];
  // Optional. A pair of boots under an old tractor. Nobody says whose they are (it is Naomi; he meets her on Sunday).
  D.dialogue["sat-boots"] = [
    {"who": "BOOTS", "text": "Is that a three-two?"},
    {"who": "ELI", "text": "Yeah."},
    {"who": "BOOTS", "text": "It's running rich."},
    {"who": "ELI", "text": "You can hear that?"},
    {"who": "BOOTS", "text": "I can smell it. Pass me the big one."},
    {"cue": "wrench", "note": "A hand comes out. He puts a wrench in it.", "pause": 1400},
    {"who": "BOOTS", "text": "The other big one."}
  ];
  D.repeat["sat-boots"] = [
    {"who": "BOOTS", "text": "Don't start it. I'm under it."}
  ];
  // The barn with the old cars. A green Jaguar is parked at the door. Miss Sinclair, his English teacher, has a cardboard box under one arm.
  D.dialogue["sat-sinclair"] = [
    {"who": "SINCLAIR", "text": "Mr. Ophiuchus."},
    {"who": "ELI", "text": "Miss Sinclair. Hi. What are you doing here?"},
    {"who": "SINCLAIR", "text": "Returning a carburetor. To Grant's father."},
    {"who": "ELI", "text": "You look really nice."},
    {"who": "SINCLAIR", "text": "I have oil on my sleeve."},
    {"who": "ELI", "text": "It's nice oil."},
    {"who": "SINCLAIR", "text": "Mr. Hargreaves telephoned. Your group's essay came in yesterday, he says."},
    {"who": "ELI", "text": "Yeah."},
    {"who": "SINCLAIR", "text": "He's never been so sure of anything. And yours? A thousand words, Monday."},
    {"who": "ELI", "text": "Good. It's coming."},
    {"who": "SINCLAIR", "text": "From where?"}
  ];
  D.repeat["sat-sinclair"] = [
    {"who": "SINCLAIR", "text": "Your car's running rich, by the way. I heard it come in."},
    {"who": "SINCLAIR", "text": "Monday, Mr. Ophiuchus."}
  ];
  // The table again. Nobody is in a hurry, least of all Grant.
  D.dialogue["sat-when-finished"] = [
    {"who": "ALEXANDER", "text": "Grant. Race him round the vines."},
    {"who": "GRANT", "text": "When I've finished."},
    {"cue": "grant-finishes", "note": "They watch him finish. It takes as long as it takes. He folds the napkin.", "pause": 1400},
    {"who": "GRANT", "text": "Right. One lap."},
    {"who": "ELI", "text": "What are we racing for?"},
    {"who": "GRANT", "text": "A case."},
    {"who": "ELI", "text": "Of what?"},
    {"who": "GRANT", "text": "Grape juice."}
  ];
  // ------------------------------------------------------------ sagittarius
  // The table, late sun. Cake.
  D.dialogue["sat-biancas"] = [
    {"who": "ALEXANDER", "text": "I'll race you back to your school."},
    {"who": "ELI", "text": "That's the other end of the coast."},
    {"who": "ALEXANDER", "text": "Is it? Great."},
    {"who": "CORALIE", "text": "He has to get back anyway. He has to change."},
    {"who": "ELI", "text": "For what?"},
    {"who": "CORALIE", "text": "For Bianca's."},
    {"who": "ELI", "text": "Who's Bianca?"},
    {"cue": "table-quiet", "note": "Forks stop. Everyone looks at Coralie.", "pause": 1400},
    {"who": "GRANT", "text": "He hasn't had the invitation yet."},
    {"who": "CORALIE", "text": "Okay. Forget I said Bianca."},
    {"who": "ELI", "text": "Okay."},
    {"who": "CORALIE", "text": "Do you own a tux?"},
    {"who": "ELI", "text": "Yeah."},
    {"who": "CORALIE", "text": "Forget I asked that too."}
  ];
  // Beside the Ford GT. There is a small silver arrow on his key.
  D.dialogue["sat-arrow"] = [
    {"who": "ELI", "text": "What's the arrow for?"},
    {"who": "ALEXANDER", "text": "So I know which end's the front."},
    {"who": "ELI", "text": "Do you know the way?"},
    {"who": "ALEXANDER", "text": "No. You lead. I'll follow your brake lights."}
  ];
  // ------------------------------------------------------------ black-tie
  // North Hall, the front doors. Mrs. Caldwell has an envelope the size of a menu.
  D.dialogue["sat-card"] = [
    {"who": "MRS. CALDWELL", "text": "Mr. Ophiuchus. This came for you."},
    {"who": "ELI", "text": "In the mail?"},
    {"who": "MRS. CALDWELL", "text": "With a man. He had gloves."},
    {"cue": "card", "note": "Thick card, gold edge: Mr. and Mrs. Philippe Beaumont, dinner, Saturday, eight o'clock, black tie. Underneath, in pen: Bianca.", "pause": 1400},
    {"who": "MRS. CALDWELL", "text": "Mrs. Beaumont has also telephoned. You're signed out until midnight."},
    {"who": "ELI", "text": "Thanks."},
    {"who": "MRS. CALDWELL", "text": "That's the one after eleven, Mr. Ophiuchus."},
    {"who": "ELI", "text": "Yeah."},
    {"who": "MRS. CALDWELL", "text": "I only mention it."}
  ];
  // Room 207. Darius has come to dress him. Charlie is exactly half red, with a straight line down the middle of his face. He stays that way until Monday.
  D.dialogue["sat-hanger"] = [
    {"who": "DARIUS", "text": "Caldwell says you've got a black-tie thing. Show me the tux."},
    {"who": "ELI", "text": "It's in the closet."},
    {"cue": "closet", "note": "The closet opens.", "pause": 1400},
    {"who": "DARIUS", "text": "That's a hanger."},
    {"who": "ELI", "text": "It was on that."},
    {"cue": "note", "note": "A note is pinned to the hanger.", "pause": 1400},
    {"who": "ELI", "text": "\"Borrowed this. Knew you'd be cool. Fitz.\""},
    {"who": "CHARLIE", "text": "Why does Fitz need a tux?"},
    {"who": "JULIAN", "text": "There's a dinner at Bianca Beaumont's tonight."},
    {"who": "ELI", "text": "Yeah. I'm going to that."},
    {"cue": "quiet", "note": "Nobody says anything for a while.", "pause": 1400},
    {"who": "CHARLIE", "text": "You're going to Bianca Beaumont's?"},
    {"who": "JULIAN", "text": "I know her."},
    {"who": "CHARLIE", "text": "No, you don't!"},
    {"who": "JULIAN", "text": "I know the house."},
    {"who": "DARIUS", "text": "Fitz is in Carrow House. Room 4. Get the pants too. People forget the pants."},
    {"who": "CHARLIE", "text": "Ashby's on the Carrow door. Anything you say, he writes down."}
  ];
  // Optional, before he leaves 207.
  D.dialogue["sat-charlie-face"] = [
    {"who": "CHARLIE", "text": "Be honest. Can you see it?"},
    {"who": "ELI", "text": "See what?"},
    {"who": "CHARLIE", "text": "Oh, thank God."}
  ];
  D.repeat["sat-charlie-face"] = [
    {"who": "CHARLIE", "text": "Which side's the good one?"}
  ];
  // Also in 207. Walk up to Julian before going over to Carrow.
  D.dialogue["sat-julian-calls"] = [
    {"who": "JULIAN", "text": "Text me when you're outside Fitz's door."},
    {"who": "ELI", "text": "Why?"},
    {"who": "JULIAN", "text": "I'll call him. I'll be somebody's dad."}
  ];
  // Carrow House, the foot of the stairs. Ashby is on the door again. Either get past him unseen, or walk up and talk to him.
  D.dialogue["sat-ashby-door"] = [
    {"who": "ASHBY", "text": "You can't be in here."},
    {"who": "ELI", "text": "Okay."},
    {"who": "ASHBY", "text": "North Hall stays in North Hall."},
    {"who": "ELI", "text": "You're not going to the dinner?"},
    {"who": "ASHBY", "text": "Somebody has to do the door."},
    {"who": "ELI", "text": "Who said?"},
    {"who": "ASHBY", "text": "Tripp says I'm good at it."},
    {"cue": "eli-lies", "note": "Tripp never said it. Eli says it as if he had.", "pause": 1400},
    {"who": "ELI", "text": "He said it today, too. At lunch."},
    {"who": "ASHBY", "text": "He did? What'd he say? Exactly?"},
    {"who": "ELI", "text": "\"Ashby's good at the door.\""},
    {"cue": "ashby-writes", "note": "Ashby opens the book and writes it down. He does it slowly, with his back to the stairs.", "pause": 1400}
  ];
  // Carrow 1. The door is open a hand's width. Tripp is tying Brooks's bow tie.
  D.dialogue["sat-carrow-tie"] = [
    {"who": "TRIPP", "text": "Chin up."},
    {"who": "BROOKS", "text": "It's choking me."},
    {"who": "TRIPP", "text": "It isn't. You say that every time."},
    {"who": "BROOKS", "text": "My dad used to do it."},
    {"who": "TRIPP", "text": "I know. Chin up."},
    {"cue": "tie-done", "note": "He steps back and looks at it. It is a good bow tie.", "pause": 1400},
    {"who": "TRIPP", "text": "There. Don't touch it."},
    {"who": "BROOKS", "text": "Is your dad coming?"},
    {"who": "TRIPP", "text": "He said he'd try."}
  ];
  // Carrow 4. Fitz, in Eli's tuxedo, in front of the mirror, with the door open so that people can pass.
  D.dialogue["sat-carrow-mirror"] = [
    {"who": "FITZ", "text": "Hey. No, I just threw it on."},
    {"who": "FITZ", "text": "This? It's Italian."}
  ];
  // Fitz's phone rings. Julian's voice is an octave lower than usual.
  D.dialogue["sat-carrow-dad"] = [
    {"who": "FITZ", "text": "Hello?"},
    {"who": "JULIAN", "text": "This is Caroline's father."},
    {"who": "FITZ", "text": "Who?"},
    {"who": "JULIAN", "text": "She's been crying since Tuesday."},
    {"who": "FITZ", "text": "Which Caroline?"},
    {"who": "JULIAN", "text": "How many are there?"},
    {"cue": "fitz-jacket", "note": "Fitz takes the jacket off, as if he could be seen in it.", "pause": 1400},
    {"who": "FITZ", "text": "One, sir."},
    {"who": "JULIAN", "text": "I'm in your parking lot. She's been crying since Wednesday."},
    {"cue": "fitz-goes", "note": "Fitz steps out of the pants and goes to look out of the window at the far end of the corridor, in his socks.", "pause": 1400}
  ];
  // Caught by Brooks, alone.
  D.dialogue["sat-carrow-brooks"] = [
    {"who": "BROOKS", "text": "You're not supposed to be in here."},
    {"who": "ELI", "text": "It's my tux."},
    {"who": "BROOKS", "text": "Oh."},
    {"who": "BROOKS", "text": "Do I yell?"},
    {"who": "ELI", "text": "It's up to you."},
    {"who": "BROOKS", "text": "I'll count to ten."}
  ];
  // Caught by Tripp. Back to the stairs.
  D.dialogue["sat-carrow-tripp"] = [
    {"who": "TRIPP", "text": "Elliot. No, stay, we were just saying."},
    {"who": "ELI", "text": "Saying what?"},
    {"who": "TRIPP", "text": "How you never come over."}
  ];
  // Room 207, the mirror. Darius is doing the tie.
  D.dialogue["sat-dressed"] = [
    {"who": "DARIUS", "text": "Stand still."},
    {"who": "ELI", "text": "Is it okay?"},
    {"who": "DARIUS", "text": "Bottom button stays open. Always."},
    {"cue": "scarf", "note": "He finds a silk scarf in the pocket, holds it up, folds it, and puts it back so that a corner shows.", "pause": 1400},
    {"who": "DARIUS", "text": "This isn't yours."},
    {"who": "ELI", "text": "Fitz's, probably."},
    {"who": "DARIUS", "text": "It's yours now."},
    {"who": "CHARLIE", "text": "Ask Bianca if she has a—"},
    {"who": "ELI", "text": "No."}
  ];
  // ------------------------------------------------------------ libra
  // Under the awning of the Beaumont townhouse. A valet with white gloves.
  D.dialogue["sat-keys-inside"] = [
    {"who": "VALET", "text": "Leave it right there, sir. Keys go inside."},
    {"who": "ELI", "text": "You don't park it?"},
    {"who": "VALET", "text": "Mrs. Beaumont keeps the keys."},
    {"who": "ELI", "text": "Why?"},
    {"who": "VALET", "text": "So people stay."}
  ];
  // The entrance hall. Lyle, the butler, with a list. On the table beside him, a big pair of brass scales, both pans full of car keys.
  D.dialogue["sat-lyle"] = [
    {"who": "LYLE", "text": "Good evening, sir. The name?"},
    {"who": "ELI", "text": "Eli Ophiuchus."},
    {"who": "LYLE", "text": "Would you spell that?"},
    {"who": "ELI", "text": "O, P, H—"},
    {"who": "LYLE", "text": "Ah. The long one."},
    {"who": "LYLE", "text": "Your keys, sir. Either side."},
    {"cue": "scales", "note": "Among the keys, small silver tags. Two curls. A bull's head. An arrow. He puts his own in, with nothing on it, and that pan goes down.", "pause": 1400},
    {"who": "ELI", "text": "I know that crab."},
    {"who": "LYLE", "text": "Very good, sir."}
  ];
  // The hall. Tripp and Brooks in evening dress. Fitz behind them in a gray suit.
  D.dialogue["sat-are-you-parking"] = [
    {"who": "TRIPP", "text": "Elliot. Are you parking cars tonight? I think that's great."},
    {"who": "ELI", "text": "I'm having dinner."},
    {"who": "TRIPP", "text": "Oh. No, good. Who with?"},
    {"who": "ELI", "text": "Bianca."},
    {"cue": "brooks-laugh", "note": "Brooks starts to laugh, looks at Tripp, and stops.", "pause": 1400},
    {"who": "TRIPP", "text": "She didn't mention it. Our families do this every year."},
    {"who": "FITZ", "text": "That's my tux."},
    {"who": "ELI", "text": "It's my tux."},
    {"who": "FITZ", "text": "It looks really good."}
  ];
  // The salon before dinner. Mrs. Aldrich, pearls.
  D.dialogue["sat-families"] = [
    {"who": "MRS. ALDRICH", "text": "And whose are you?"},
    {"who": "ELI", "text": "I'm Eli. Ophiuchus."},
    {"who": "MRS. ALDRICH", "text": "Is that a firm?"},
    {"who": "ELI", "text": "It's just a name."},
    {"who": "MRS. ALDRICH", "text": "Oh. Well, why not."}
  ];
  D.repeat["sat-families"] = [
    {"who": "MRS. ALDRICH", "text": "You look like somebody. Don't tell me."}
  ];
  // The long sofa under the mezzanine. A large man, very comfortable, shoes off.
  D.dialogue["sat-mr-walsh"] = [
    {"who": "MR. WALSH", "text": "You're at Redwood. You know my son."},
    {"who": "ELI", "text": "Sebastian. Yeah."},
    {"who": "MR. WALSH", "text": "Is he up?"},
    {"who": "ELI", "text": "He was this morning."},
    {"who": "MR. WALSH", "text": "Good man."}
  ];
  D.repeat["sat-mr-walsh"] = [
    {"who": "MR. WALSH", "text": "Would you pass me that olive?"}
  ];
  // By the windows. Tripp's father. It is the same voice, thirty years on.
  D.dialogue["sat-mr-kingsley"] = [
    {"who": "MR. KINGSLEY", "text": "You're the one with the car."},
    {"who": "ELI", "text": "Yeah."},
    {"who": "MR. KINGSLEY", "text": "My son talks about it."},
    {"who": "ELI", "text": "He says it's brave."},
    {"who": "MR. KINGSLEY", "text": "Does he? I must ask him what he'd know about that."}
  ];
  D.repeat["sat-mr-kingsley"] = [
    {"who": "MR. KINGSLEY", "text": "Don't let me keep you."}
  ];
  // The salon, by the dining room steps. Bianca Beaumont, ivory silk, two glasses of ginger ale in her hands (she is driving later, and so is he). She gives him one, looks at it, and swaps them.
  D.dialogue["sat-bianca"] = [
    {"who": "BIANCA", "text": "I'm Bianca. It's my house. Eli or Elliot? I've been told both."},
    {"who": "ELI", "text": "Eli."},
    {"who": "BIANCA", "text": "Good. You're between my aunt and the bear."},
    {"who": "ELI", "text": "The bear."},
    {"who": "BIANCA", "text": "We were fourteen. Vera's late, so now we're thirteen, and my mother won't sit down with thirteen."},
    {"who": "ELI", "text": "So you got a bear."},
    {"who": "BIANCA", "text": "He's very easy. My aunt's the work."},
    {"who": "BIANCA", "text": "Your headmaster's here too. My mother collects them."},
    {"who": "ELI", "text": "Vera's coming?"},
    {"who": "BIANCA", "text": "Is that a question, or are you hoping?"},
    {"who": "ELI", "text": "Question."},
    {"who": "BIANCA", "text": "Hm."}
  ];
  // The dining room. Thirteen people, candles, and on Eli's left a large old teddy bear with a napkin round his neck. Across from them, Grant, Coralie and Alexander, all of them very clean.
  D.dialogue["sat-dinner-scarf"] = [
    {"who": "MRS. BEAUMONT", "text": "Sit, sit. Grant, you are there. Headmaster, by me. Who has my scarf?"},
    {"who": "ELI", "text": "Sorry?"},
    {"who": "MRS. BEAUMONT", "text": "In your pocket. I lost it at Easter."},
    {"who": "ELI", "text": "It was in the jacket."},
    {"who": "MRS. BEAUMONT", "text": "It's not your jacket?"},
    {"who": "ELI", "text": "It's been out."},
    {"cue": "scarf-back", "note": "He gives it to her. Far down the table, Fitz studies a fork.", "pause": 1400}
  ];
  // Soup. Great-aunt Odette has been looking at Eli for some time.
  D.dialogue["sat-dinner-odette"] = [
    {"who": "ODETTE", "text": "What's wrong with this one?"},
    {"who": "BIANCA", "text": "Nothing, Tante. That's Eli."},
    {"who": "ODETTE", "text": "When were you born?"},
    {"who": "ELI", "text": "December second. People keep asking me that."},
    {"who": "ODETTE", "text": "December. Like Alexander."},
    {"who": "ALEXANDER", "text": "I'm November, Tante Odette."},
    {"who": "ODETTE", "text": "The end of it. You can both be December."},
    {"who": "ALEXANDER", "text": "We can't, though."},
    {"cue": "under-table", "note": "Something happens to Alexander's shin.", "pause": 1400},
    {"who": "ALEXANDER", "text": "I mean, we can. Sure."}
  ];
  // Fish. Mr. Beaumont is a kind man and is making conversation.
  D.dialogue["sat-dinner-tennis"] = [
    {"who": "MR. BEAUMONT", "text": "And how do you all know Eli?"},
    {"who": "GRANT", "text": "Tennis."},
    {"who": "CORALIE", "text": "Church."},
    {"who": "ALEXANDER", "text": "He saved my life."},
    {"cue": "all-turn", "note": "The table turns to Alexander.", "pause": 1400},
    {"who": "ALEXANDER", "text": "At tennis."},
    {"who": "PEMBROKE", "text": "I was not aware that you played, Mr. Ophiuchus."},
    {"who": "ELI", "text": "I'm new, sir."},
    {"who": "PEMBROKE", "text": "Nor that you attended chapel."},
    {"who": "ELI", "text": "I sit in the back."},
    {"who": "MR. BEAUMONT", "text": "And what are you studying, Eli?"},
    {"who": "ELI", "text": "Pigeons."},
    {"who": "MR. BEAUMONT", "text": "Is there money in that?"},
    {"who": "ELI", "text": "There's one in the poem."}
  ];
  // Only if Theo's card is on the M6 (flag tripp.calls). Between courses.
  D.dialogue["sat-dinner-m6"] = [
    {"cue": "tripp-phone", "note": "A phone vibrates against crystal.", "pause": 1400},
    {"who": "TRIPP", "text": "Excuse me. No. No, I'm at dinner. It has one owner. It's me."},
    {"who": "MR. KINGSLEY", "text": "Son. Are you selling something?"},
    {"who": "TRIPP", "text": "No, sir."}
  ];
  // The main course. Mrs. Thayer has not touched hers.
  D.dialogue["sat-dinner-road"] = [
    {"who": "MRS. THAYER", "text": "I haven't slept since Thursday."},
    {"who": "MRS. BEAUMONT", "text": "Poor Celia."},
    {"who": "MRS. THAYER", "text": "They come down that road like hornets. Right under my bedroom."},
    {"who": "PEMBROKE", "text": "Which road, Mrs. Thayer?"},
    {"who": "MRS. THAYER", "text": "Blackwood Pass. Down the mountain from your school. I've been writing down the colors."},
    {"cue": "forks", "note": "Four forks stop.", "pause": 1400},
    {"who": "MRS. THAYER", "text": "Last night there was a motorcycle. And a red one."},
    {"who": "CORALIE", "text": "Does anybody want potatoes?"},
    {"who": "GRANT", "text": "Yes."},
    {"who": "MR. BEAUMONT", "text": "What do you drive, Eli?"},
    {"who": "ELI", "text": "A Porsche."},
    {"who": "MR. BEAUMONT", "text": "Ah! What color?"},
    {"who": "GRANT", "text": "Brown."},
    {"who": "CORALIE", "text": "Blue."},
    {"who": "ELI", "text": "It's old."},
    {"who": "TRIPP", "text": "It's red, isn't it, Elliot? It's a lovely red."},
    {"who": "ELI", "text": "Yeah."},
    {"cue": "pembroke-glass", "note": "Pembroke puts down his glass.", "pause": 1400},
    {"who": "BIANCA", "text": "Daddy's is red."},
    {"who": "MR. BEAUMONT", "text": "Mine is red!"},
    {"who": "MRS. THAYER", "text": "Was it you, Philippe?"},
    {"who": "MR. BEAUMONT", "text": "I wish it had been."},
    {"who": "PEMBROKE", "text": "I should very much like to see those colors, Mrs. Thayer."},
    {"who": "MRS. THAYER", "text": "I have them with me."},
    {"cue": "list", "note": "Four pages come out of a very small handbag.", "pause": 1400}
  ];
  // The plates go out. Eli and the bear are left at their end of the table. Tripp is on the bear's other side, and has been all evening. Odette, on Eli's other side, is family.
  D.dialogue["sat-dinner-bear"] = [
    {"who": "TRIPP", "text": "I've been coming to these since I was nine."},
    {"who": "ELI", "text": "Yeah?"},
    {"who": "TRIPP", "text": "I've never been next to the aunt."},
    {"cue": "tripp-sees", "note": "Tripp looks at the bear, and at his own chair.", "pause": 1400},
    {"who": "TRIPP", "text": "No. Good."}
  ];
  // The mirrored passage, after dinner. Father and son. Eli can see them in the mirrors before he can hear them.
  D.dialogue["sat-kingsley-passage"] = [
    {"who": "MR. KINGSLEY", "text": "The new boy was next to Odette."},
    {"who": "TRIPP", "text": "He's a friend of somebody's."},
    {"who": "MR. KINGSLEY", "text": "And you're a friend of Bianca's."},
    {"who": "TRIPP", "text": "Yes, sir."},
    {"who": "MR. KINGSLEY", "text": "No, good. I only wondered what you were doing down by the bear."},
    {"cue": "tripp-collar", "note": "Tripp touches his tie. It is straight.", "pause": 1400},
    {"who": "MR. KINGSLEY", "text": "You did fine. For you."}
  ];
  // The salon, after dinner. Music. Fitz is alone by a console, in his gray suit.
  D.dialogue["sat-fitz-tray"] = [
    {"who": "MRS. THAYER", "text": "Young man. Another of these."},
    {"who": "FITZ", "text": "I'm a guest."},
    {"who": "MRS. THAYER", "text": "Of course you are. No ice."},
    {"cue": "fitz-tray", "note": "When Eli next passes him he is holding a tray. People keep putting things on it.", "pause": 1400}
  ];
  D.repeat["sat-fitz-tray"] = [
    {"who": "FITZ", "text": "They won't let me put it down."}
  ];
  // Bianca comes and takes Eli's glass away.
  D.dialogue["sat-dance"] = [
    {"who": "BIANCA", "text": "Do you lead, or do you just hold on?"},
    {"who": "ELI", "text": "Hold on."},
    {"who": "BIANCA", "text": "Good. Left or right?"},
    {"cue": "choose", "note": "The player steps left or right.", "pause": 1400}
  ];
  // If the player goes left.
  D.dialogue["sat-dance-left"] = [
    {"who": "BIANCA", "text": "Other left."},
    {"who": "ELI", "text": "Was that your foot?"},
    {"who": "BIANCA", "text": "I have two."}
  ];
  // If the player goes right.
  D.dialogue["sat-dance-right"] = [
    {"who": "BIANCA", "text": "Oh. Nice."},
    {"who": "ELI", "text": "That was luck."},
    {"who": "BIANCA", "text": "Was it? Do it again and I'll decide."}
  ];
  // On the stairs up to the landing, or on the dance floor if he never goes up. A young woman in pale silk is standing where nobody looks. He has stepped on her hem. She is not in the objective, has no name on the box, and is Marina.
  D.dialogue["sat-dress"] = [
    {"cue": "hem", "note": "Silk, under his shoe.", "pause": 1400},
    {"who": "ELI", "text": "Oh. Sorry."},
    {"who": "SOMEBODY", "text": "It's fine."}
  ];
  // The dance goes on. A slow turn, and the landing comes into the picture over her shoulder.
  D.dialogue["sat-dance-up"] = [
    {"who": "BIANCA", "text": "Aria says you're funny. Coralie says you're hungry. Which is it?"},
    {"who": "ELI", "text": "You know Aria?"},
    {"who": "BIANCA", "text": "That isn't one of the answers."},
    {"who": "ELI", "text": "Hungry."},
    {"who": "BIANCA", "text": "Hm. Don't look up."},
    {"who": "ELI", "text": "Why?"},
    {"cue": "looks-up", "note": "He looks up. On the landing, behind the glass, a black dress and a motorcycle helmet.", "pause": 1400},
    {"who": "BIANCA", "text": "Because Vera's been up there for three songs."},
    {"who": "BIANCA", "text": "You can finish the dance, or you can go upstairs."},
    {"who": "ELI", "text": "Which one's polite?"},
    {"who": "BIANCA", "text": "Oh, neither."},
    {"cue": "cake", "note": "The music stops. She puts a plate in his hand. Cake, one fork.", "pause": 1400},
    {"who": "BIANCA", "text": "She didn't eat."}
  ];
  // The landing. The helmet is on the console, next to the lamp and a silver frame. Vera has her elbows on the rail. The music is a floor away.
  D.dialogue["sat-landing"] = [
    {"who": "ELI", "text": "Hey."},
    {"who": "VERA", "text": "You dance."},
    {"who": "ELI", "text": "Not really."},
    {"who": "VERA", "text": "No. I saw."},
    {"who": "ELI", "text": "You missed dinner."},
    {"who": "VERA", "text": "Who got the bear?"},
    {"who": "ELI", "text": "Me."},
    {"who": "VERA", "text": "He's good company."},
    {"who": "ELI", "text": "Are you always late?"},
    {"who": "VERA", "text": "Always. That's what the bear's for."},
    {"cue": "cake-down", "note": "He puts the plate on the rail between them.", "pause": 1400},
    {"who": "ELI", "text": "Bianca sent cake."},
    {"who": "VERA", "text": "Bianca should mind her business."},
    {"cue": "vera-cake", "note": "She eats the cake.", "pause": 1400},
    {"who": "VERA", "text": "So. Coralie, Grant and Alex."},
    {"who": "ELI", "text": "Yeah."},
    {"who": "VERA", "text": "In one day."},
    {"who": "ELI", "text": "They kept feeding me."},
    {"who": "VERA", "text": "And Aria."},
    {"who": "ELI", "text": "She didn't feed me."},
    {"cue": "vera-nearly", "note": "Vera nearly smiles, and looks at the fork instead.", "pause": 1400}
  ];
  // The same. Eli picks up the silver frame: a night, a row of cars and motorcycles, people sitting on them.
  D.dialogue["sat-photograph"] = [
    {"who": "ELI", "text": "Is that Aria?"},
    {"who": "VERA", "text": "Yeah."},
    {"who": "ELI", "text": "That's Gemma. That's Grant."},
    {"who": "VERA", "text": "Grant's eating."},
    {"who": "ELI", "text": "Coralie."},
    {"who": "VERA", "text": "She blinked."},
    {"who": "ELI", "text": "That's you."},
    {"who": "VERA", "text": "It's mostly my bike."},
    {"who": "ELI", "text": "You all know each other."},
    {"who": "VERA", "text": "Everybody knows everybody. There's, like, forty people."},
    {"who": "ELI", "text": "There's twelve."},
    {"cue": "frame", "note": "She takes the frame out of his hand and puts it back where it was, turned a little to the wall. There is room in the picture at the end of the row.", "pause": 1400},
    {"who": "VERA", "text": "Nobody counts them."}
  ];
  // The same. Below in the salon the music has stopped. At the foot of the windows stand Aria, Gemma, Coralie, Grant and Alexander, in evening dress, in one group, looking up.
  D.dialogue["sat-wave"] = [
    {"who": "VERA", "text": "Don't wave."},
    {"cue": "wave", "note": "Eli waves. All five wave back, Alexander with both arms.", "pause": 1400},
    {"who": "VERA", "text": "Oh, my God."},
    {"who": "ELI", "text": "Did you tell all of them about me?"},
    {"who": "VERA", "text": "I told Coralie."},
    {"who": "ELI", "text": "So, yeah."},
    {"who": "VERA", "text": "So, yeah."},
    {"cue": "helmet", "note": "She picks up the helmet.", "pause": 1400},
    {"who": "ELI", "text": "You want to dance?"},
    {"who": "VERA", "text": "There's a quartet."},
    {"who": "ELI", "text": "Yeah."},
    {"who": "VERA", "text": "Ask me when there isn't a quartet."},
    {"cue": "vera-down", "note": "She goes down the stairs. Halfway she stops.", "pause": 1400},
    {"who": "VERA", "text": "If Bianca asks, say the hill."},
    {"who": "ELI", "text": "What hill?"},
    {"cue": "vera-gone", "note": "The front door. A moment later, outside, the Ducati.", "pause": 1400}
  ];
  // The salon, on the way to the door. Tripp has found Grant, who is eating.
  D.dialogue["sat-grant-tripp"] = [
    {"who": "TRIPP", "text": "Grant. I hear you have people out to the vineyard."},
    {"who": "GRANT", "text": "Sometimes."},
    {"who": "TRIPP", "text": "I'd love to see the cars."},
    {"who": "GRANT", "text": "It's a busy time."},
    {"who": "TRIPP", "text": "When isn't it?"},
    {"who": "GRANT", "text": "February."},
    {"who": "TRIPP", "text": "February's good for me."},
    {"who": "GRANT", "text": "We're closed in February."}
  ];
  // The entrance hall, nearly ten. Nobody is looking. Bianca has a coat over the ivory silk.
  D.dialogue["sat-hill-or-harbor"] = [
    {"who": "BIANCA", "text": "My mother keeps the keys until eleven."},
    {"who": "ELI", "text": "It's ten."},
    {"cue": "lifts-keys", "note": "She takes two keys out of the scales, one from each side, very slowly. The pans stay level.", "pause": 1400},
    {"cue": "his-key", "note": "One of them has no tag. She puts that one in his hand.", "pause": 1400},
    {"who": "BIANCA", "text": "Race me to Orpheus. It's a bar downtown. Last one there has to listen to Leo."},
    {"who": "ELI", "text": "Who's Leo?"},
    {"who": "BIANCA", "text": "You'll know when you hear him. There are two ways. The hill or the harbor?"},
    {"who": "ELI", "text": "Which one's faster?"},
    {"who": "BIANCA", "text": "I've never been able to decide."}
  ];
  // The front steps. Pembroke is waiting for his Jaguar. Eli is between him and the Porsche.
  D.dialogue["sat-steps-pembroke"] = [
    {"who": "PEMBROKE", "text": "Leaving us, Mr. Ophiuchus?"},
    {"who": "ELI", "text": "Just getting some air, sir."},
    {"who": "PEMBROKE", "text": "Midnight, Mr. Ophiuchus."},
    {"who": "ELI", "text": "Yes, sir."},
    {"cue": "maserati", "note": "At the curb behind him, with the lights off, a Maserati starts.", "pause": 1400},
    {"who": "PEMBROKE", "text": "Was that thunder?"},
    {"who": "ELI", "text": "I think so, sir."}
  ];
  // The curb. Tripp has come out without his coat. Brooks is not with him.
  D.dialogue["sat-steps-tripp"] = [
    {"who": "TRIPP", "text": "How did you do that?"},
    {"who": "ELI", "text": "Do what?"},
    {"who": "TRIPP", "text": "I've known them since I was nine."},
    {"who": "ELI", "text": "They just asked me."},
    {"who": "TRIPP", "text": "No. Good."},
    {"cue": "tripp-stands", "note": "He looks at the Porsche, and then at the windows.", "pause": 1400},
    {"who": "TRIPP", "text": "Good night, E—"},
    {"who": "TRIPP", "text": "Elliot."},
    {"cue": "tripp-goes", "note": "He goes back up the steps. Pembroke is still there, with four pages in his hand.", "pause": 1400},
    {"who": "PEMBROKE", "text": "Mr. Kingsley. Mrs. Thayer has a red car on her list. Would you know whose that was?"},
    {"cue": "tripp-decides", "note": "Tripp looks back at Eli across the street. It takes him a moment.", "pause": 1400},
    {"who": "TRIPP", "text": "That would be Elliot, sir."}
  ];
  // ------------------------------------------------------------ scorpio
  // Orpheus. Red velvet, candles, a piano nobody is playing. In the biggest booth, a man standing up.
  D.dialogue["sat-leo"] = [
    {"who": "LEONARDO", "text": "You don't know me."},
    {"who": "ELI", "text": "You're Leo."},
    {"who": "LEONARDO", "text": "He knows me! Leonardo. Sit. Not there, I can't see you there."},
    {"who": "LEONARDO", "text": "Tonight. Midnight. A race: eight of us, the whole city, over the bridge. I've planned nothing. It's going to be perfect."},
    {"who": "ELI", "text": "Who's the eighth?"},
    {"cue": "leo-waits", "note": "Leo looks at him, delighted, until he gets it.", "pause": 1400},
    {"who": "ELI", "text": "Me?"},
    {"who": "LEONARDO", "text": "Eight!"}
  ];
  D.repeat["sat-leo"] = [
    {"who": "LEONARDO", "text": "Did you tell them you met me?"}
  ];
  // The end of the piano. Scarlett Voss has been looking at him since he came in. She goes on doing it.
  D.dialogue["sat-scarlett"] = [
    {"who": "SCARLETT", "text": "Scarlett. That's a nice tie."},
    {"who": "ELI", "text": "Thanks."},
    {"who": "SCARLETT", "text": "Take it off."},
    {"who": "ELI", "text": "Why?"},
    {"who": "SCARLETT", "text": "At a hundred and ten it hits you in the face."},
    {"cue": "key", "note": "She slides a key down the lid of the piano. The silver tag is an M with a tail.", "pause": 1400},
    {"who": "ELI", "text": "Is that an M?"},
    {"who": "SCARLETT", "text": "No."},
    {"who": "ELI", "text": "What's it to?"},
    {"who": "SCARLETT", "text": "The black one."},
    {"cue": "the-black-one", "note": "Through the curtain: two MV Agustas at the curb. One is red and silver. One is black.", "pause": 1400},
    {"who": "ELI", "text": "You've got two."},
    {"who": "SCARLETT", "text": "You looked at it twice, coming in."},
    {"who": "SCARLETT", "text": "Race me to the plaza. Leo's thing starts there."},
    {"who": "SCARLETT", "text": "Have you ridden before?"},
    {"who": "ELI", "text": "Last night."},
    {"who": "SCARLETT", "text": "Did you drop it?"},
    {"who": "ELI", "text": "No."},
    {"who": "SCARLETT", "text": "I know. I wanted to see what you'd say."}
  ];
  // The curb. Bianca holds out a hand for his keys. Scarlett holds out a helmet and a pair of black gloves.
  D.dialogue["sat-your-car"] = [
    {"who": "BIANCA", "text": "I'll bring yours. Windows up or down?"},
    {"who": "ELI", "text": "It pulls to the left a little."},
    {"who": "BIANCA", "text": "Don't tell me. I'd rather find out."},
    {"who": "ELI", "text": "The helmet fits."},
    {"who": "SCARLETT", "text": "Yes."},
    {"cue": "ready", "note": "White shirt, bow tie undone, black bike.", "pause": 1400}
  ];
  // The plaza. Bianca gets out of the red Porsche she drove from Orpheus and gives Eli his keys. He races in the car; the black Agusta stays parked.
  D.dialogue["sat-car-or-bike"] = [
    {"who": "BIANCA", "text": "I drove it from Orpheus. It pulls to the left."},
    {"who": "ELI", "text": "I told you."},
    {"who": "BIANCA", "text": "I wanted to find out."},
    {"who": "BIANCA", "text": "There's a crab claw in the ashtray."},
    {"who": "ELI", "text": "That's Coralie."},
    {"cue": "two-keys", "note": "She drops his keys in his hand and takes the bike's.", "pause": 1400},
    {"who": "BIANCA", "text": "Leave the bike. You're in the car."}
  ];
  D.repeat["sat-car-or-bike"] = [
    {"who": "BIANCA", "text": "Mind the claw."}
  ];
  // ------------------------------------------------------------ leo
  // The plaza in front of City Hall, cars and motorcycles in a fan, engines running. Aria is sitting on the door of her red car.
  D.dialogue["sat-aria"] = [
    {"who": "ARIA", "text": "You lost the tie."},
    {"who": "ELI", "text": "Scarlett said."},
    {"who": "ARIA", "text": "We saw you on the landing."},
    {"who": "ELI", "text": "Everybody waved."},
    {"who": "ARIA", "text": "Alexander waved. What'd she say?"},
    {"who": "ELI", "text": "She asked about you."},
    {"cue": "aria-likes-it", "note": "Aria looks pleased for about a second.", "pause": 1400},
    {"who": "ARIA", "text": "\"She asked about you.\""}
  ];
  D.repeat["sat-aria"] = [
    {"who": "ARIA", "text": "Stay off the tracks."}
  ];
  // Leonardo De Luca is standing on the steps. He has a flashlight, pointed at himself.
  D.dialogue["sat-speech"] = [
    {"who": "LEONARDO", "text": "Everybody! This is Eli."},
    {"who": "ARIA", "text": "We've met. Last night, at Altair."},
    {"who": "ARIA", "text": "That's Gemma. From Siberia."},
    {"who": "GEMMA", "text": "He rode one of my bikes round the docks."},
    {"who": "CORALIE", "text": "I fed him lunch! At the beach!"},
    {"who": "GRANT", "text": "Then I fed him again. At the vineyard."},
    {"who": "ALEXANDER", "text": "I raced him home after."},
    {"who": "SCARLETT", "text": "I just raced him here."},
    {"who": "CORALIE", "text": "We should do this every weekend."},
    {"who": "ARIA", "text": "We do."},
    {"who": "LEONARDO", "text": "Fine. Everybody's met. Then I have a speech."},
    {"who": "ARIA", "text": "Leo."},
    {"who": "LEONARDO", "text": "It's a short speech."},
    {"who": "ALEXANDER", "text": "Which way are we going?"},
    {"who": "LEONARDO", "text": "That's the speech."},
    {"who": "ARIA", "text": "Over the bridge, back to Altair. It always ends at Altair."},
    {"cue": "bianca-scarf", "note": "Bianca walks out in front of the cars with her mother's scarf.", "pause": 1400},
    {"who": "BIANCA", "text": "When I drop it, or when it lands?"},
    {"cue": "leo-goes", "note": "The Murciélago has already left.", "pause": 1400}
  ];
  // Outside Altair, the cars and bikes at the kerb. Everyone is going in. Eli still has Scarlett's gloves on.
  D.dialogue["sat-wheres-vera"] = [
    {"who": "ELI", "text": "Where's Vera?"},
    {"who": "ARIA", "text": "She doesn't do Leo's."},
    {"who": "CORALIE", "text": "She's at—"},
    {"who": "ARIA", "text": "Coralie."},
    {"who": "CORALIE", "text": "I don't know where she is. She said don't say."},
    {"cue": "they-go-in", "note": "The black doors open and close, and take the noise with them.", "pause": 1400}
  ];
  // ------------------------------------------------------------ virgo
  // Outside Altair. Wet street, nobody. Eli is sitting on the hood of the Porsche. A Ducati comes round the corner slowly and stops behind it, where it stood on Friday. Vera has a leather jacket over the black dress. She sits down on the hood as well, not very near. Nobody hurries the talking here; let the pauses run.
  D.dialogue["sat-kerb"] = [
    {"who": "VERA", "text": "You're out here."},
    {"who": "ELI", "text": "Leo's telling it."},
    {"who": "VERA", "text": "Oh, God."},
    {"cue": "engine-ticks", "note": "The engine ticks as it cools.", "pause": 2200},
    {"who": "VERA", "text": "So who won?"},
    {"who": "ELI", "text": "Leo."},
    {"who": "VERA", "text": "Did he?"},
    {"who": "ELI", "text": "The way he tells it."},
    {"cue": "quiet", "note": "A cab goes by at the end of the street.", "pause": 2200},
    {"who": "VERA", "text": "What'd you think?"},
    {"who": "ELI", "text": "Of what?"},
    {"who": "VERA", "text": "Them."},
    {"who": "ELI", "text": "They're nice."},
    {"who": "VERA", "text": "Yeah."},
    {"who": "ELI", "text": "Coralie's got a crab named Kevin."},
    {"who": "VERA", "text": "That's the fourth Kevin."},
    {"who": "ELI", "text": "Alexander asked me if I liked somebody."},
    {"who": "VERA", "text": "What'd you say?"},
    {"who": "ELI", "text": "\"Who.\""},
    {"who": "VERA", "text": "What'd he say?"},
    {"who": "ELI", "text": "\"Okay.\""},
    {"cue": "vera-shoes", "note": "She looks at her boots for a bit.", "pause": 2200},
    {"who": "VERA", "text": "Yeah. That's Alex."}
  ];
  // The same. She has moved a little nearer, or he has.
  D.dialogue["sat-why"] = [
    {"who": "ELI", "text": "Why'd you want my number?"},
    {"who": "VERA", "text": "I wanted to see the car."},
    {"who": "ELI", "text": "You'd seen the car."},
    {"who": "VERA", "text": "I asked Fitz about his car once."},
    {"who": "ELI", "text": "What'd he say?"},
    {"who": "VERA", "text": "I don't know. He's still going."},
    {"cue": "laugh", "note": "He laughs. It is the first time all weekend.", "pause": 2200},
    {"who": "VERA", "text": "I asked you and you said, \"Yeah, just got it.\""},
    {"who": "ELI", "text": "I'd just got it."},
    {"who": "VERA", "text": "I know."},
    {"cue": "quiet", "note": "She turns the key over in her hand.", "pause": 2200},
    {"who": "VERA", "text": "I've known everyone in there since I was six. I know what they're going to say."},
    {"who": "ELI", "text": "Is that bad?"},
    {"who": "VERA", "text": "No. I just never know what you're going to say."},
    {"who": "ELI", "text": "Me neither."}
  ];
  // The same. He gets up. What music there is comes through the wall of Altair: bass, no tune.
  D.dialogue["sat-no-quartet"] = [
    {"who": "ELI", "text": "There isn't a quartet."},
    {"who": "VERA", "text": "What?"},
    {"who": "ELI", "text": "You said ask when there isn't a quartet."},
    {"who": "VERA", "text": "There isn't anything."},
    {"who": "ELI", "text": "There's the wall."},
    {"cue": "the-wall", "note": "They listen to the wall.", "pause": 2200},
    {"who": "VERA", "text": "That's half a song."},
    {"who": "ELI", "text": "Yeah."},
    {"cue": "helmet-roof", "note": "She puts her helmet on the roof of the Porsche.", "pause": 2200},
    {"cue": "dance", "note": "They dance on the wet street, not well, to the half that comes through.", "pause": 6000},
    {"who": "VERA", "text": "Left."},
    {"who": "ELI", "text": "My left?"},
    {"who": "VERA", "text": "Just stand there."},
    {"cue": "dance-still", "note": "He stands there. She leans on him. That is better.", "pause": 7000},
    {"cue": "nobody-moves", "note": "Neither of them says anything, and neither of them moves. Then one of the black doors opens and the rest of the song falls out into the street, very loud, with a tune and words.", "pause": 2200},
    {"who": "ALEXANDER", "text": "Sorry! Sorry. I thought this was the bathroom."},
    {"cue": "door-shuts", "note": "The door shuts. Bass.", "pause": 2200},
    {"who": "VERA", "text": "I liked it better without the words."}
  ];
  // The same. She has taken her helmet back down.
  D.dialogue["sat-challenge"] = [
    {"who": "VERA", "text": "It's one-thirty."},
    {"who": "ELI", "text": "I had till midnight."},
    {"who": "VERA", "text": "You should've left at midnight."},
    {"who": "ELI", "text": "Yeah."},
    {"cue": "vera-key", "note": "She takes out her key. The silver tag is an M with a loop at the end.", "pause": 2200},
    {"who": "ELI", "text": "Is that an M?"},
    {"who": "VERA", "text": "Sort of."},
    {"who": "ELI", "text": "Scarlett's got one. Hers has a tail."},
    {"who": "VERA", "text": "You noticed that."},
    {"who": "ELI", "text": "What is it?"},
    {"who": "VERA", "text": "Beat me home and I'll tell you."},
    {"who": "ELI", "text": "And if I don't?"},
    {"who": "VERA", "text": "You do the reading. Sinclair's book. All of it."},
    {"who": "ELI", "text": "You waited for me Friday. On the mountain."},
    {"who": "VERA", "text": "Yeah."},
    {"who": "ELI", "text": "Are you going to wait tonight?"},
    {"who": "VERA", "text": "No."}
  ];
  // The Lodge Gate, dark. He won, so she has to tell him. She holds the tag where the moon gets it.
  D.dialogue["sat-gates-won"] = [
    {"who": "VERA", "text": "It's not an M."},
    {"who": "ELI", "text": "What is it?"},
    {"who": "VERA", "text": "Me."},
    {"who": "ELI", "text": "That's you?"},
    {"who": "VERA", "text": "Yeah."},
    {"who": "ELI", "text": "What's mine?"},
    {"cue": "vera-looks", "note": "She looks at him a little too long.", "pause": 2200},
    {"who": "VERA", "text": "You don't have one."},
    {"who": "VERA", "text": "Go to bed, Eli."}
  ];
  // The Lodge Gate, dark. He lost.
  D.dialogue["sat-gates-lost"] = [
    {"who": "ELI", "text": "So I do the reading."},
    {"who": "VERA", "text": "All of it."},
    {"who": "ELI", "text": "He dies."},
    {"who": "VERA", "text": "That's only halfway."},
    {"cue": "vera-tag", "note": "She puts the key away. The tag catches the moon.", "pause": 2200},
    {"who": "VERA", "text": "And it's not an M."}
  ];
  // Follows either one. She is pushing the Ducati toward the trees.
  D.dialogue["sat-gates-end"] = [
    {"who": "VERA", "text": "Hey."},
    {"who": "ELI", "text": "Yeah?"},
    {"who": "VERA", "text": "You can't dance."},
    {"who": "ELI", "text": "You said just stand there."},
    {"who": "VERA", "text": "You were good at that."},
    {"cue": "vera-gone", "note": "She is gone. His phone, which has been off since Leo's race, starts to shake and does not stop.", "pause": 2200}
  ];

  // ------------------------------------------------------------ the phone
  // 10:31 · Eli steps out into the quad.
  D.texts["vera-aria"] = [
    {"from": "vera", "text": "how was aria", "delay": 800},
    {"from": "eli", "text": "fast", "to": "vera", "delay": 1180},
    {"from": "vera", "text": "ok", "delay": 1040}
  ];
  // 12:10 · Over the chowder.
  D.texts["coralie-hi"] = [
    {"from": "coralie", "text": "hi!! its coralie", "delay": 800},
    {"from": "coralie", "text": "veras friend. she gave me your number", "delay": 3490},
    {"from": "coralie", "text": "do you eat crab", "delay": 1950},
    {"from": "eli", "text": "yeah", "to": "coralie", "delay": 1180},
    {"from": "coralie", "text": "ok GOOD", "delay": 1390},
    {"from": "coralie", "text": "come to the solarium. up the coast road, the one with the orange umbrellas", "delay": 5000},
    {"from": "coralie", "text": "bring a friend! we have so many crabs", "delay": 3490}
  ];
  // 12:24 · On the coast road. Charlie has told Julian where they are going.
  D.texts["julian-coralie"] = [
    {"from": "julian", "text": "charlie says coralie hayes?", "delay": 800},
    {"from": "julian", "text": "i know her", "delay": 1600},
    {"from": "julian", "text": "she might not remember", "delay": 2440}
  ];
  // 14:20 · Leaving the Solarium.
  D.texts["vera-fed"] = [
    {"from": "vera", "text": "did she feed you", "delay": 800},
    {"from": "eli", "text": "twice", "to": "vera", "delay": 1250},
    {"from": "vera", "text": "did you meet kevin", "delay": 2160}
  ];
  // 14:50 · On the way up to the vineyard.
  D.texts["charlie-woke"] = [
    {"from": "charlie", "text": "WHERE DID YOU GO", "delay": 800},
    {"from": "charlie", "text": "WHERE DID EVERYBODY GO", "delay": 2440},
    {"from": "charlie", "text": "bro", "delay": 1110},
    {"from": "charlie", "text": "MY FACE FEELS WEIRD", "delay": 2230}
  ];
  // 18:52 · Outside Fitz's door, as Julian asked.
  D.texts["julian-outside"] = [
    {"from": "eli", "text": "outside his door", "to": "julian", "delay": 800}
  ];
  // 19:05 · Eli is back in 207 with the tuxedo, pants included.
  D.texts["fitz-tux"] = [
    {"from": "fitz", "text": "hey man", "delay": 800},
    {"from": "fitz", "text": "did u take my tux", "delay": 2090},
    {"from": "eli", "text": "its mine", "to": "fitz", "delay": 1460},
    {"from": "fitz", "text": "right but did u take it", "delay": 2510}
  ];
  // 23:20 · At the plaza, helmet off.
  D.texts["boys-tonight"] = [
    {"from": "charlie", "text": "THEO SAYS ITS A BURN", "delay": 800},
    {"from": "charlie", "text": "HALF OF ME IS FINE", "delay": 2160},
    {"from": "charlie", "text": "IS THERE A FRIEND", "delay": 2090},
    {"from": "darius", "text": "bottom button", "delay": 1810},
    {"from": "julian", "text": "tell bianca i said hi", "delay": 2370},
    {"from": "julian", "text": "actually dont", "delay": 1810},
    {"from": "sebastian", "text": "is there food", "delay": 1810}
  ];
  // 02:05 · Under the Lodge Gate. All eleven at once. They were sent between 12:20 and 1:00, while nobody was picking up.
  D.texts["charlie-eleven"] = [
    {"from": "charlie", "text": "PEMBROKE IS IN OUR HALL", "delay": 800},
    {"from": "charlie", "text": "IN A TUX", "delay": 1460},
    {"from": "charlie", "text": "HE HAS A LIST OF CAR COLORS", "delay": 2790},
    {"from": "charlie", "text": "FROM SOME LADY ON BLACKWOOD PASS", "delay": 3140},
    {"from": "charlie", "text": "HE ASKED WHAT COLOR MY CAR IS", "delay": 2930},
    {"from": "charlie", "text": "I SAID WHICH ONE", "delay": 2020},
    {"from": "charlie", "text": "HE ASKED WHERE YOU ARE", "delay": 2440},
    {"from": "charlie", "text": "SEB SAID SHOWER", "delay": 1950},
    {"from": "charlie", "text": "HE SAID IT ASLEEP", "delay": 2090},
    {"from": "charlie", "text": "HE TOOK OUR KEYS WE HAVE TO SEE HIM AT 10", "delay": 3770},
    {"from": "charlie", "text": "bro", "delay": 1110}
  ];
  // 02:20 · On black, before the title. The end of Saturday.
  D.texts["vera-night"] = [
    {"from": "vera", "text": "night", "delay": 800}
  ];

  // ------------------------------------------------------------ on the road
  D.road["cancer"] = {"title": "Cancer", "flag": "cancer.won", "note": "CANCER, 1:40 PM. Solarium to the lighthouse and back, about 4 km, tops down. Coralie: 911 Turbo Cabriolet. Eli: the cream Cabriolet. Radios on 13; Charlie has the third one on the deck.", "grid": [{"who": "CORALIE", "text": "Are you on thirteen?"}, {"who": "ELI", "text": "Yeah. Charlie said it was free."}, {"who": "CORALIE", "text": "It's not free. We're always on it. It's fine! Stay on."}], "at": [{"share": 0.06, "lines": [{"who": "CHARLIE", "text": "Is this on?"}, {"who": "CORALIE", "text": "Hi, friend!"}]}, {"share": 0.22, "lines": [{"who": "CORALIE", "text": "That's my dentist's house. Wave!"}]}, {"share": 0.43, "lines": [{"who": "CORALIE", "text": "Round the lighthouse. Keep it on your right!"}]}, {"share": 0.48, "lines": [{"who": "CORALIE", "text": "Honk at the lighthouse. You have to."}, {"cue": "honk", "note": "Two horns. After a moment, the lighthouse.", "pause": 1400}, {"who": "CORALIE", "text": "The keeper loves it."}]}, {"share": 0.72, "lines": [{"who": "CHARLIE", "text": "Eli. Tess moved her chair."}, {"who": "ELI", "text": "Closer?"}, {"who": "CHARLIE", "text": "No."}]}], "near": [{"who": "CORALIE", "text": "You're so close! Did you need something?"}], "pass": [{"who": "CORALIE", "text": "Hey! No. Hey!"}], "back": [{"who": "CORALIE", "text": "Sorry! I'm not sorry."}], "won": [{"who": "CORALIE", "text": "I'm not mad."}, {"who": "ELI", "text": "Okay."}, {"who": "CORALIE", "text": "Give me a second."}, {"cue": "coralie-bread", "note": "She eats a roll, with her back to him, looking at the sea.", "pause": 1400}, {"who": "CORALIE", "text": "Okay. Come here."}, {"cue": "hug", "note": "She hugs him. It is a long one. There is butter on his shirt now.", "pause": 1400}], "lost": [{"who": "CORALIE", "text": "You were so good! You were almost there!"}, {"who": "ELI", "text": "I was behind you."}, {"who": "CORALIE", "text": "For so long!"}, {"cue": "hug", "note": "She hugs him. There is butter on his shirt now.", "pause": 1400}]};
  D.road["taurus"] = {"title": "Taurus", "flag": "taurus.won", "note": "TAURUS, 4:00 PM. The estate road, one lap through the vines, about 3 km, dust. Grant: Aston Martin Vanquish. The table listens on 13.", "grid": [{"who": "GRANT", "text": "Don't touch the vines."}, {"who": "ELI", "text": "Okay."}, {"who": "GRANT", "text": "They're older than you."}], "at": [{"share": 0.12, "lines": [{"who": "ALEXANDER", "text": "Who's winning?"}, {"who": "GRANT", "text": "It's been nine seconds."}]}, {"share": 0.34, "lines": [{"who": "GRANT", "text": "That's Hank on the tractor. Wave."}]}, {"share": 0.66, "lines": [{"who": "CORALIE", "text": "You guys! There's cake!"}, {"who": "GRANT", "text": "What kind?"}, {"who": "CORALIE", "text": "Lemon."}, {"cue": "grant-cake", "note": "The Vanquish goes noticeably faster from here.", "pause": 1400}]}], "near": [{"who": "GRANT", "text": "No. Stay back there."}], "pass": [{"who": "GRANT", "text": "Fine. I'll wait."}], "back": [{"who": "GRANT", "text": "There."}], "won": [{"who": "GRANT", "text": "You touched a vine."}, {"who": "ELI", "text": "Which one?"}, {"who": "GRANT", "text": "I know which one."}, {"who": "GRANT", "text": "Take the case."}], "lost": [{"who": "ELI", "text": "What'd I do wrong?"}, {"who": "GRANT", "text": "You hurried."}, {"who": "GRANT", "text": "Take the case anyway. Nobody drinks it."}]};
  D.road["sagittarius"] = {"title": "Sagittarius", "flag": "sagittarius.won", "note": "SAGITTARIUS, 5:10 PM. The coast highway north, the long one: 9 to 10 km, wide and fast, the sun going into the sea on the left. Alexander: Ford GT. He talks the whole way.", "grid": [{"who": "ALEXANDER", "text": "It's one road. You can't get lost."}, {"who": "ALEXANDER", "text": "I've been lost on it twice."}], "at": [{"share": 0.08, "lines": [{"who": "ALEXANDER", "text": "Have you been to Norway?"}, {"who": "ELI", "text": "No."}, {"who": "ALEXANDER", "text": "You'd hate it. Come in June."}]}, {"share": 0.24, "lines": [{"who": "ALEXANDER", "text": "Look at that."}, {"who": "ELI", "text": "At what?"}, {"who": "ALEXANDER", "text": "All of it."}]}, {"share": 0.42, "lines": [{"who": "ALEXANDER", "text": "Do you like her?"}, {"who": "ELI", "text": "Who?"}, {"who": "ALEXANDER", "text": "Okay."}]}, {"share": 0.58, "lines": [{"who": "ALEXANDER", "text": "She doesn't usually call people, you know."}, {"who": "ELI", "text": "Who doesn't?"}, {"who": "ALEXANDER", "text": "Okay!"}]}, {"share": 0.76, "lines": [{"who": "ALEXANDER", "text": "I need gas."}, {"who": "ELI", "text": "Now?"}, {"who": "ALEXANDER", "text": "No. A while ago."}]}], "near": [{"who": "ALEXANDER", "text": "I can see you! Hi!"}], "pass": [{"who": "ALEXANDER", "text": "Oh, that's good. Do that again."}], "back": [{"who": "ALEXANDER", "text": "See, there, you braked."}], "won": [{"who": "ALEXANDER", "text": "That was great. Where are we?"}, {"who": "ELI", "text": "That's my school."}, {"who": "ALEXANDER", "text": "It looks like a hospital."}, {"who": "ALEXANDER", "text": "See you at eight. Be surprised."}], "lost": [{"who": "ALEXANDER", "text": "You brake early."}, {"who": "ELI", "text": "I heard."}, {"who": "ALEXANDER", "text": "No, early's good. You can't fix late."}, {"who": "ALEXANDER", "text": "See you at eight. Be surprised."}]};
  D.road["libra"] = {"title": "Libra", "flag": "libra.won", "note": "LIBRA, 10:05 PM. From the townhouse to Orpheus, about 4 km. After 1 km the road divides and the player chooses: over the hill (short, steep, tracks in the road, quicker if driven well) or round the harbor (wide, easy, longer). Bianca takes the other one. Bianca: Maserati GranSport. `hill` and `harbor` play when he has chosen.", "grid": [{"who": "BIANCA", "text": "Ready, or do you want a minute?"}, {"who": "ELI", "text": "Ready."}, {"who": "BIANCA", "text": "I want a minute."}], "at": [{"share": 0.1, "lines": [{"who": "BIANCA", "text": "Was that light red?"}, {"who": "ELI", "text": "Yours or mine?"}, {"who": "BIANCA", "text": "Either."}]}, {"share": 0.72, "lines": [{"cue": "phone", "note": "A phone rings in her car.", "pause": 1400}, {"who": "BIANCA", "text": "Maman? No, I'm in the library."}, {"who": "BIANCA", "text": "It's a very loud book."}]}], "hill": [{"who": "BIANCA", "text": "Vera told you."}, {"who": "ELI", "text": "No."}, {"who": "BIANCA", "text": "She did."}], "harbor": [{"who": "BIANCA", "text": "Oh, good. It's prettier."}], "near": [{"who": "BIANCA", "text": "Are you following me or chasing me?"}], "pass": [{"who": "BIANCA", "text": "Now I have to decide how I feel."}], "back": [{"who": "BIANCA", "text": "I've decided."}], "won": [{"who": "BIANCA", "text": "I let you."}, {"who": "ELI", "text": "Did you?"}, {"who": "BIANCA", "text": "I'm still deciding. I'll go and listen to Leo."}], "lost": [{"who": "BIANCA", "text": "You're last."}, {"who": "ELI", "text": "There's two of us."}, {"who": "BIANCA", "text": "Then you're also second. Leo's the loud one."}]};
  D.road["scorpio"] = {"title": "Scorpio", "flag": "scorpio.won", "note": "SCORPIO, 10:40 PM. About 5 km at night, from Orpheus through the long tunnel to the plaza. Motorcycles. Scarlett: MV Agusta F4, red and silver. Eli: the black one. Headsets; she hardly uses hers.", "grid": [{"who": "SCARLETT", "text": "This is on."}, {"who": "ELI", "text": "Okay."}, {"who": "SCARLETT", "text": "I won't use it much."}], "at": [{"share": 0.1, "lines": [{"who": "SCARLETT", "text": "You're holding on too tight."}, {"who": "ELI", "text": "To what?"}, {"who": "SCARLETT", "text": "Everything."}]}, {"share": 0.32, "lines": [{"who": "SCARLETT", "text": "Now watch."}, {"who": "ELI", "text": "Watch what?"}, {"cue": "lights-out", "note": "In the tunnel her tail lamp goes out. For four seconds there is only the sound. Then she is somewhere else.", "pause": 1400}]}, {"share": 0.6, "lines": [{"who": "SCARLETT", "text": "What did Vera say to you?"}, {"who": "ELI", "text": "When?"}, {"who": "SCARLETT", "text": "Tonight."}, {"who": "ELI", "text": "Nothing."}, {"who": "SCARLETT", "text": "That's a long time to say nothing."}]}], "near": [{"who": "SCARLETT", "text": "I know you're there."}], "pass": [{"who": "SCARLETT", "text": "I'll remember that."}], "back": [{"who": "SCARLETT", "text": "I remembered."}], "won": [{"who": "SCARLETT", "text": "Leave it by the column."}, {"who": "ELI", "text": "The bike?"}, {"who": "SCARLETT", "text": "I'll come and get it. You won't hear me."}], "lost": [{"who": "SCARLETT", "text": "You looked behind you."}, {"who": "ELI", "text": "You weren't in front."}, {"who": "SCARLETT", "text": "No."}, {"who": "SCARLETT", "text": "Leave it by the column. You'll want the car."}]};
  D.road["leo"] = {"title": "Leo", "flag": "leo.won", "note": "LEO, 11:50 PM. Eight racers, about 7 km: the plaza, downtown, the waterfront, the Ascension Bridge and back to Altair. Leo (Lamborghini Murciélago), Aria, Grant, Coralie and Alexander in cars; Scarlett and Gemma on motorcycles; Eli in the red Porsche (Virgo begins with it at Altair's kerb). All on channel 13. A cheerful mess.", "at": [{"share": 0.05, "lines": [{"who": "LEONARDO", "text": "Is everybody looking?"}, {"who": "GRANT", "text": "You went before the scarf."}, {"who": "LEONARDO", "text": "I am the scarf."}]}, {"share": 0.1, "lines": [{"who": "ALEXANDER", "text": "Was that the turn?"}, {"who": "GRANT", "text": "Yes."}, {"who": "ALEXANDER", "text": "Okay. See you over there."}, {"cue": "alexander-wrong", "note": "The Ford GT goes straight on at the corner. A few blocks on it comes back in from a side street, ahead of somebody.", "pause": 1400}]}, {"share": 0.17, "lines": [{"who": "CORALIE", "text": "Everyone's so fast!"}, {"who": "ARIA", "text": "That's the idea."}]}, {"share": 0.41, "lines": [{"who": "ARIA", "text": "At the top of the hill, round the island and back. Keep it on your left."}]}, {"share": 0.44, "lines": [{"who": "GEMMA", "text": "Right lane. Everybody in the right lane. Eli, not you, you're good."}]}, {"share": 0.62, "lines": [{"who": "LEONARDO", "text": "Slow down. Nobody's looking at the bridge."}, {"who": "ARIA", "text": "Nobody's slowing down, Leo."}]}, {"share": 0.8, "lines": [{"who": "CHARLIE", "text": "Is this on?"}, {"who": "LEONARDO", "text": "Who's that?"}, {"who": "CHARLIE", "text": "It's Charlie. I'm in bed. I can hear all of you."}, {"who": "CORALIE", "text": "Hi, friend!"}]}], "near": [{"who": "LEONARDO", "text": "Yes! Come up here, where they can see us!"}], "pass": [{"who": "LEONARDO", "text": "Beautiful! I'm furious!"}], "back": [{"who": "LEONARDO", "text": "And he returns!"}], "won": [{"who": "LEONARDO", "text": "You saw that! Everybody saw that!"}, {"who": "ELI", "text": "You lost."}, {"who": "LEONARDO", "text": "I lost magnificently. Come, I'll tell you how it was."}], "lost": [{"who": "LEONARDO", "text": "Did you see it? From the back?"}, {"who": "ELI", "text": "Most of it."}, {"who": "LEONARDO", "text": "Good. Come inside, I'll tell you the rest."}]};
  D.road["virgo"] = {"title": "Virgo", "flag": "virgo.won", "note": "VIRGO, 1:35 AM. Altair to Redwood's Lodge Gate and the student car park: the road of Keep Up, the other way. Porsche against Ducati 996. She does not wait, and the player can lose. The radio is on and almost nothing is said on it. No music until the bridge.", "grid": [{"who": "ELI", "text": "Is this on?"}, {"who": "VERA", "text": "Yeah."}], "at": [{"share": 0.28, "lines": [{"cue": "sits-up", "note": "On the bridge she sits up and takes one hand off the bars. For three seconds nobody is racing.", "pause": 2200}, {"who": "VERA", "text": "There's nobody on it."}, {"who": "ELI", "text": "On what?"}, {"who": "VERA", "text": "The bridge."}, {"cue": "down", "note": "She goes down behind the screen again. So that is over.", "pause": 2200}]}, {"share": 0.74, "lines": [{"who": "VERA", "text": "You always brake here."}]}, {"share": 0.96, "lines": [{"who": "VERA", "text": "Lights off. Briggs walks the gate."}, {"cue": "roll", "note": "They roll the last hundred yards with the lamps out and the engines off.", "pause": 2200}]}], "near": [{"who": "VERA", "text": "You're still here."}], "pass": [{"who": "VERA", "text": "Oh."}], "back": [{"who": "VERA", "text": "Hi."}], "won": [{"who": "VERA", "text": "Okay."}, {"who": "ELI", "text": "Okay, what?"}, {"who": "VERA", "text": "Okay, you won. Don't make it a thing."}], "lost": [{"who": "VERA", "text": "You brake early."}, {"who": "ELI", "text": "Everybody keeps saying that."}, {"who": "VERA", "text": "I told them to."}]};

  // ------------------------------------------------------------ overheard at Bianca's
  D.overheard = (D.overheard || []).concat([
    {"id": "boat", "where": "salon, west sofa", "spot": "Mr. Walsh, lying down. Mr. Moretti, standing over him with a small cup.", "who": ["mr-walsh", "mr-moretti"], "lines": [{"who": "MR. WALSH", "text": "How's the boat?"}, {"who": "MR. MORETTI", "text": "Which boat?"}, {"who": "MR. WALSH", "text": "The one you bought off me."}, {"who": "MR. MORETTI", "text": "It sank."}, {"who": "MR. WALSH", "text": "Ah. It was a good boat, though."}, {"who": "MR. MORETTI", "text": "It was a very good boat."}], "again": [{"who": "MR. WALSH", "text": "I've got another one."}]},
    {"id": "kitchen", "where": "entrance hall, the long mirror", "spot": "Two women, one mirror, both looking at somebody behind them.", "who": ["mrs-aldrich", "mrs-thayer"], "lines": [{"who": "MRS. ALDRICH", "text": "She's had something done."}, {"who": "MRS. THAYER", "text": "Her face?"}, {"who": "MRS. ALDRICH", "text": "Her kitchen."}, {"who": "MRS. THAYER", "text": "Oh, that's much worse."}], "again": [{"who": "MRS. THAYER", "text": "Both kitchens?"}]},
    {"id": "jet-ski", "where": "salon, the windows", "spot": "Two fathers with the city behind them.", "who": ["mr-ellery", "mr-malhotra"], "lines": [{"who": "MR. ELLERY", "text": "Somebody's stolen our jet ski."}, {"who": "MR. MALHOTRA", "text": "We just got a jet ski."}, {"who": "MR. ELLERY", "text": "Did you? What color?"}, {"who": "MR. MALHOTRA", "text": "Yellow."}, {"who": "MR. ELLERY", "text": "Ours was yellow. Good color."}, {"who": "MR. MALHOTRA", "text": "Very good color."}], "again": [{"who": "MR. ELLERY", "text": "Where'd you get yours?"}]},
    {"id": "quartet", "where": "salon, the quartet's corner", "spot": "Between two pieces, without moving their faces.", "who": ["viola", "cello"], "lines": [{"who": "VIOLA", "text": "If they ask for the movie one again, I'm leaving."}, {"who": "CELLO", "text": "You drove."}, {"who": "VIOLA", "text": "Then we're all leaving."}], "again": [{"who": "CELLO", "text": "It's the movie one."}]},
    {"id": "bear-fish", "where": "dining room, the sideboard", "spot": "A waiter and a waitress, clearing.", "who": ["waitress", "waiter"], "lines": [{"who": "WAITRESS", "text": "Does the bear get fish?"}, {"who": "WAITER", "text": "Everyone gets fish."}, {"who": "WAITRESS", "text": "He hasn't touched it."}, {"who": "WAITER", "text": "Clear from the left."}], "again": [{"who": "WAITRESS", "text": "He's got cake now."}]},
    {"id": "fitz-aria", "where": "salon, by the champagne", "spot": "Fitz has cornered Aria, who has a soda. He thinks he has cornered her, anyway.", "who": ["fitz", "aria"], "lines": [{"who": "FITZ", "text": "Vera and I have sort of a thing."}, {"who": "ARIA", "text": "Does she know?"}, {"who": "FITZ", "text": "It's early."}, {"who": "ARIA", "text": "\"It's early.\""}], "again": [{"who": "ARIA", "text": "Can you get me some ice?"}]},
    {"id": "presbyterian", "where": "dining room, after the cheese", "spot": "Odette has moved to the chair beside Pembroke.", "who": ["odette", "pembroke"], "lines": [{"who": "ODETTE", "text": "You were born in January."}, {"who": "PEMBROKE", "text": "I'm a Presbyterian, madam."}, {"who": "ODETTE", "text": "They all say that."}], "again": [{"who": "ODETTE", "text": "Show me your hand. The other one."}]},
    {"id": "count-them", "where": "the passage to the dining room", "spot": "Mrs. Beaumont and Lyle, low voices, before dinner.", "who": ["mrs-beaumont", "lyle"], "lines": [{"who": "MRS. BEAUMONT", "text": "Count them again."}, {"who": "LYLE", "text": "Thirteen, madam. And the bear."}, {"who": "MRS. BEAUMONT", "text": "And if Vera comes?"}, {"who": "LYLE", "text": "Then the bear goes, madam."}, {"who": "MRS. BEAUMONT", "text": "He'll be so disappointed."}], "again": [{"who": "LYLE", "text": "Still thirteen, madam."}]},
    {"id": "incentive", "where": "sitting room", "spot": "Mr. Beaumont, Mr. Kingsley, two armchairs.", "who": ["mr-beaumont", "mr-kingsley"], "lines": [{"who": "MR. BEAUMONT", "text": "You gave the boy an M6?"}, {"who": "MR. KINGSLEY", "text": "It wasn't a present. It was an incentive."}, {"who": "MR. BEAUMONT", "text": "For what?"}, {"who": "MR. KINGSLEY", "text": "We're waiting to see."}], "again": [{"who": "MR. BEAUMONT", "text": "Does it work?"}]},
    {"id": "tomorrow", "where": "upstairs, the dark end of the mezzanine", "spot": "A tall man in a very good coat, who has not been introduced. Gemma, with her shoes in her hand.", "who": ["conrad", "gemma"], "lines": [{"who": "CONRAD", "text": "He brakes early."}, {"who": "GEMMA", "text": "He's had one day."}, {"who": "CONRAD", "text": "He's had two."}, {"who": "GEMMA", "text": "So ask him."}, {"who": "CONRAD", "text": "Tomorrow."}], "again": [{"who": "CONRAD", "text": "Who brought the bear?"}]}
  ]);

  // ------------------------------------------------------------ names, contacts, places
  const color = {"CORALIE": "#5fb7b0", "GRANT": "#8c7a4e", "ALEXANDER": "#d9a441", "NAOMI": "#6f8fd8", "BIANCA": "#d8c7a6", "SCARLETT": "#a3283a", "LEONARDO": "#e2b23c", "CONRAD": "#8a93a0", "TRIPP": "#b9c0cb", "BROOKS": "#8f98a6", "FITZ": "#a7b59a", "ASHBY": "#9aa7c0"};
  for (const k in color) D.speakers[k] = D.speakers[k] || { color: color[k] };
  const add = (list, o) => { if (list && !list.some(x => x.id === o.id)) list.push(o); };
  add(D.contacts, {"id": "coralie", "name": "Coralie", "full": "Coralie Hayes", "note": "Porsche 911 Turbo Cabriolet"});
  add(D.contacts, {"id": "grant", "name": "Grant", "full": "Grant Sterling", "note": "Aston Martin Vanquish"});
  add(D.contacts, {"id": "alexander", "name": "Alexander", "full": "Alexander Haddad", "note": "Ford GT"});
  add(D.contacts, {"id": "bianca", "name": "Bianca", "full": "Bianca Beaumont", "note": "Maserati GranSport"});
  add(D.contacts, {"id": "scarlett", "name": "Scarlett", "full": "Scarlett Voss", "note": "MV Agusta F4"});
  add(D.contacts, {"id": "leonardo", "name": "Leonardo", "full": "Leonardo De Luca", "note": "Lamborghini Murciélago"});
  add(D.contacts, {"id": "fitz", "name": "Fitz", "full": "Fitzgerald Carrington", "note": "Aston Martin V8 Vantage"});
  add(D.locations, {"id": "solarium", "name": "Solarium", "kind": "place"});
  if (D.roads && !D.roads.some(r => r[1] === "solarium")) D.roads.push(["coast", "solarium"]);
  add(D.locations, {"id": "orpheus", "name": "Orpheus", "kind": "place"});
  if (D.roads && !D.roads.some(r => r[1] === "orpheus")) D.roads.push(["beaumont", "orpheus"]);
})(typeof window !== 'undefined' ? window : globalThis);
