/* The 13th Sign · Sunday, October 15 and Monday, October 16 2006: dialogue, texts and road talk (data only). A DRAFT, not wired in.
 * Written by build.py from SCRIPT.md. Change the line there. Load it after sign13.js, as dialogue-friday.js is.
 * Line format: see systems/README.md. D.repeat and D.road are read by the scenes, not by Sign13. */
(function (root) {
  'use strict';
  const D = root.Sign13Data = root.Sign13Data || {};
  for (const k of ['dialogue', 'texts', 'repeat', 'road', 'speakers']) D[k] = D[k] || {};

  // ------------------------------------------------------------ damage-control
  // The bench outside the Headmaster's office. Seven boys on a bench for five: his five friends, then Elliot Marsh, then Teddy Lathrop. Charlie is still exactly half red.
  D.dialogue["sun-bench"] = [
    {"who": "JULIAN", "text": "I told him my keys were at the dry cleaner's."},
    {"who": "ELI", "text": "Did that work?"},
    {"who": "JULIAN", "text": "He waited."},
    {"who": "ELI", "text": "Why didn't he send for me?"},
    {"who": "DARIUS", "text": "He did. That's you, down there."},
    {"cue": "elliot-waves", "note": "At the far end of the bench Elliot Marsh raises a hand.", "pause": 1200},
    {"who": "ELLIOT", "text": "Hey. Elliot Marsh. I had your essay."},
    {"who": "THEO", "text": "Mrs. Thayer's list says red. Pembroke asked Tripp whose. Tripp said \"Elliot.\""},
    {"who": "TEDDY", "text": "Teddy Lathrop. Ashby's book just says \"the new boy.\" I'm new."},
    {"who": "ELI", "text": "You guys can tell him it wasn't you."},
    {"who": "ELLIOT", "text": "Why would I do that?"},
    {"who": "ELLIOT", "text": "Apparently I did a hundred and ten on the bridge."}
  ];
  // Theo's plan. Straight after, still on the bench. The chapel bell stops.
  D.dialogue["sun-plan"] = [
    {"who": "THEO", "text": "He's still in chapel, and his door's open. Get under his desk."},
    {"who": "ELI", "text": "And then what?"},
    {"who": "THEO", "text": "He's got our keys. He puts them on the desk and walks up and down. He's done me six times."},
    {"who": "ELI", "text": "He'll see me."},
    {"who": "THEO", "text": "He looks at whoever's talking. So we talk."},
    {"who": "ELI", "text": "He'll see they're gone."},
    {"cue": "theo-keys", "note": "Theo empties a pocket into Eli's hand: five old keys, one of them slimy.", "pause": 1200},
    {"who": "THEO", "text": "So you swap them. Ours come off the tray, these go on."},
    {"who": "ELI", "text": "What do they open?"},
    {"who": "THEO", "text": "One's the boathouse."},
    {"who": "THEO", "text": "And give me your car key. When you've got all five, Emmett starts it under his window."},
    {"who": "ELI", "text": "Emmett?"},
    {"who": "THEO", "text": "My roommate. He loves your car. Pembroke hates it. He'll go and look."},
    {"who": "SEBASTIAN", "text": "I could faint."},
    {"who": "ELI", "text": "Can you do that?"},
    {"who": "SEBASTIAN", "text": "I'm most of the way there."}
  ];
  // Through the door. Eli is in the office looking for somewhere to be. This is how long he has. Father Benedict, the chaplain, saw him go in, and is keeping the Headmaster talking in the corridor.
  D.dialogue["sun-benedict"] = [
    {"who": "FATHER BENEDICT", "text": "Headmaster. One more thing about the chapel roof."},
    {"who": "PEMBROKE", "text": "There has been one more thing about the roof since Easter, Father."},
    {"who": "FATHER BENEDICT", "text": "It's a different corner."}
  ];
  // On the carpet. Eli is under the desk. What he can see: seven pairs of shoes, the fringe of a rug, and the Headmaster's going past.
  D.dialogue["sun-carpet"] = [
    {"who": "PEMBROKE", "text": "On the carpet, gentlemen. Not on the border."},
    {"cue": "keys-out", "note": "One at a time he lays five sets of keys on a silver tray on the desk.", "pause": 2600},
    {"who": "PEMBROKE", "text": "Four motor cars. One motorcycle. One drainpipe."},
    {"who": "THEO", "text": "Yes, sir."},
    {"who": "PEMBROKE", "text": "It wasn't a question, Mr. Park."},
    {"who": "PEMBROKE", "text": "Mr. Whitmore. Why are you two colors?"},
    {"who": "CHARLIE", "text": "I fell asleep, sir."},
    {"who": "PEMBROKE", "text": "At dinner last night Mrs. Thayer handed me four pages. This morning my sister telephoned."},
    {"who": "PEMBROKE", "text": "She lives on the coast road. She was watering."},
    {"who": "PEMBROKE", "text": "She used a word I haven't heard from her since her wedding."}
  ];
  // Charlie turns him round.
  D.dialogue["sun-turn-charlie"] = [
    {"who": "CHARLIE", "text": "Sir, I want to confess to something."},
    {"who": "PEMBROKE", "text": "Go on."},
    {"who": "CHARLIE", "text": "It's not this. It's a different thing."},
    {"who": "PEMBROKE", "text": "Is it the swan?"},
    {"who": "CHARLIE", "text": "Which swan?"},
    {"cue": "pembroke-waits", "note": "Pembroke takes out his watch, looks at it, and puts it back.", "pause": 1500}
  ];
  // Julian turns him round.
  D.dialogue["sun-turn-julian"] = [
    {"who": "JULIAN", "text": "It can't have been me, sir. I was with someone."},
    {"who": "PEMBROKE", "text": "With whom?"},
    {"who": "JULIAN", "text": "You don't know her."},
    {"who": "PEMBROKE", "text": "Her name, Mr. Reyes."},
    {"who": "JULIAN", "text": "Dana."},
    {"who": "PEMBROKE", "text": "Dana what?"},
    {"who": "JULIAN", "text": "Point."},
    {"who": "PEMBROKE", "text": "That is a harbor."}
  ];
  // Darius turns him round.
  D.dialogue["sun-turn-darius"] = [
    {"who": "DARIUS", "text": "It's the bottom button, sir."},
    {"who": "PEMBROKE", "text": "I beg your pardon?"},
    {"who": "DARIUS", "text": "On the waistcoat. You leave that one open."},
    {"who": "PEMBROKE", "text": "I have fastened it for forty years."},
    {"who": "DARIUS", "text": "Yes, sir. It's in all the photographs."},
    {"cue": "pembroke-looks", "note": "He looks at himself in the glass of the bookcase. He undoes it. He does it up again.", "pause": 2200}
  ];
  // Theo turns him round.
  D.dialogue["sun-turn-theo"] = [
    {"who": "THEO", "text": "Sir, is that barometer right?"},
    {"who": "PEMBROKE", "text": "It was my father's."},
    {"who": "THEO", "text": "It says \"Stormy.\""},
    {"who": "PEMBROKE", "text": "It has said that since you enrolled."}
  ];
  // Sebastian turns him round.
  D.dialogue["sun-turn-sebastian"] = [
    {"who": "SEBASTIAN", "text": "Sir, can I sit down?"},
    {"who": "PEMBROKE", "text": "You may not."},
    {"who": "SEBASTIAN", "text": "Okay."},
    {"cue": "sebastian-faints", "note": "Sebastian faints. It takes him a while. He picks the rug.", "pause": 2400},
    {"who": "JULIAN", "text": "He does this, sir."},
    {"who": "PEMBROKE", "text": "He has put his arm under his head."}
  ];
  // Elliot, who has no key.
  D.dialogue["sun-turn-elliot"] = [
    {"who": "ELLIOT", "text": "It was all me, sir."},
    {"who": "PEMBROKE", "text": "Mr. Marsh, you do not own a red Porsche."},
    {"who": "ELLIOT", "text": "I could, though."},
    {"who": "PEMBROKE", "text": "You have been here three years, and I don't believe I've ever heard you speak."},
    {"who": "ELLIOT", "text": "Thank you, sir."}
  ];
  // Teddy, who has no key either.
  D.dialogue["sun-turn-teddy"] = [
    {"who": "TEDDY", "text": "Sir, I have a pass."},
    {"cue": "teddy-pass", "note": "It is laminated.", "pause": 900},
    {"who": "PEMBROKE", "text": "This is for the roof."},
    {"who": "TEDDY", "text": "Yes, sir."}
  ];
  // Caught under the desk. No black. Pembroke walks him to the door himself and shuts it. In the corridor Elliot has left the side door on the latch; through it, on hands and knees, and he is under the desk again while the next boy is still talking. Keys already taken stay taken.
  D.dialogue["sun-caught-1"] = [
    {"who": "PEMBROKE", "text": "A motor car, gentlemen, is not a right. It is a privilege, and it is extended to those who— those are loafers."},
    {"who": "PEMBROKE", "text": "Mr. Ophiuchus."},
    {"who": "ELI", "text": "Sir."},
    {"who": "PEMBROKE", "text": "What are you doing under my desk?"},
    {"who": "ELI", "text": "I dropped a pen."},
    {"who": "PEMBROKE", "text": "When?"}
  ];
  // Caught again, and out by the same door. After that Pembroke takes longer over every turn: nobody is sent out a third time.
  D.dialogue["sun-caught-2"] = [
    {"who": "PEMBROKE", "text": "Is it the same pen?"}
  ];
  // The way out. The fifth key is in his pocket. Under the window, as Theo arranged, an old flat six starts up, badly, then well: Emmett, in the Porsche.
  D.dialogue["sun-window"] = [
    {"cue": "porsche-starts", "note": "Pembroke stops walking.", "pause": 1400},
    {"who": "PEMBROKE", "text": "I know that motor car."},
    {"cue": "eli-crawls-out", "note": "He goes to the window. Eli goes round the other side of the desk to the door, stands up and turns round.", "pause": 2600},
    {"who": "PEMBROKE", "text": "Mr. Ophiuchus. I didn't send for you."},
    {"who": "ELI", "text": "No, sir. I was looking for Elliot."},
    {"who": "ELLIOT", "text": "Here."},
    {"who": "PEMBROKE", "text": "Your car is running under my window. And you are standing in here."},
    {"who": "ELI", "text": "Yes, sir."},
    {"who": "PEMBROKE", "text": "Then who is in it?"},
    {"who": "ELI", "text": "Emmett Rourke, sir."},
    {"who": "PEMBROKE", "text": "To what end?"},
    {"who": "ELI", "text": "I think he just likes it."},
    {"cue": "the-photograph", "note": "On the wall by the door: a young man in goggles, very pleased, beside a Jaguar with a number on it.", "pause": 1600},
    {"who": "ELI", "text": "Is that you, sir?"},
    {"who": "PEMBROKE", "text": "Nineteen sixty-one."},
    {"who": "ELI", "text": "Nice car."},
    {"who": "PEMBROKE", "text": "That is a motor car. What you have is a noise."},
    {"who": "PEMBROKE", "text": "It is also red. But Mr. Kingsley says Elliot, and I am a fair man."},
    {"who": "PEMBROKE", "text": "It's a great inconvenience to me."},
    {"who": "PEMBROKE", "text": "At ten o'clock tonight the Lodge Gate will be shut, and I shall be standing at it."},
    {"who": "PEMBROKE", "text": "If one of you is outside, I will telephone seven fathers."},
    {"who": "SEBASTIAN", "text": "Mine'll be asleep."},
    {"who": "PEMBROKE", "text": "Get up, Mr. Walsh."}
  ];
  // Round the corner. The cloister, walking fast. Eli hands the five keys back as they go.
  D.dialogue["sun-keys-back"] = [
    {"who": "CHARLIE", "text": "Did you see the list?"},
    {"who": "ELI", "text": "It was under the tray. It's just colors."},
    {"who": "DARIUS", "text": "What am I?"},
    {"who": "ELI", "text": "\"Black. Music.\""},
    {"who": "DARIUS", "text": "That's fair."},
    {"who": "SEBASTIAN", "text": "Tripp knows you're not Elliot, though."},
    {"who": "ELI", "text": "Yeah."},
    {"who": "THEO", "text": "Did you leave him all five of mine?"},
    {"who": "ELI", "text": "Yeah."},
    {"who": "THEO", "text": "I think one of those was his."},
    {"who": "ELI", "text": "His what?"},
    {"who": "THEO", "text": "I don't know. I found it in the pond."}
  ];
  // The steps. Vera is sitting on the wall by student parking with her helmet beside her. Her red Ducati is out of sight in the redwoods, where she pushed it last night. It is the first time since Friday's class that he has seen her in daylight.
  D.dialogue["sun-vera-steps"] = [
    {"who": "ELI", "text": "Did Pembroke get you too?"},
    {"who": "VERA", "text": "He asked me to keep an eye out."},
    {"who": "ELI", "text": "For what?"},
    {"who": "VERA", "text": "A young man on a red motorcycle."},
    {"who": "ELI", "text": "Yours is red.", "pause": 700},
    {"who": "VERA", "text": "I said I'd look."},
    {"cue": "dust", "note": "She looks at his knees. They are gray.", "pause": 900},
    {"who": "ELI", "text": "I was under a desk."},
    {"who": "VERA", "text": "Okay."},
    {"who": "VERA", "text": "Naomi wants to see your car. Noon, at her garage. The Boatyards, at the bottom of the pass."},
    {"who": "ELI", "text": "Who's Naomi?"},
    {"who": "VERA", "text": "The boots under Grant's tractor. She fixes things."},
    {"who": "ELI", "text": "It isn't broken."},
    {"who": "VERA", "text": "She'll find something."},
    {"cue": "vera-helmet-on", "note": "She has put the helmet on.", "pause": 1200}
  ];
  // ------------------------------------------------------------ garage
  // Shoes. A steel door in an old boatyard on the bay. Two V-Rods, and the two largest jackets in Port Aurelia. Odell is in his socks. So is Pru.
  D.dialogue["sun-garage-door"] = [
    {"who": "ODELL", "text": "Shoes."},
    {"who": "ELI", "text": "What?"},
    {"who": "ODELL", "text": "Shoes off. Naomi did the floor."},
    {"who": "PRU", "text": "I'm Pru. That's Odell. We've been out here since ten."},
    {"who": "ELI", "text": "Why don't you go in?"},
    {"who": "PRU", "text": "He's scared of her."},
    {"who": "ODELL", "text": "I'm not scared of her. It's a nice floor."}
  ];
  // Naomi Akiyama. White floor, twelve machines, one on the lift. He knows the boots. The rest of her is new, and has a stopwatch round its neck. Theo has come along on his Honda, to see the bikes; he told Charlie he was going to the library. (If he never met the boots on Saturday, leave out the tractor: the last two lines.)
  D.dialogue["sun-naomi"] = [
    {"who": "NAOMI", "text": "You're four minutes early."},
    {"who": "ELI", "text": "Sorry."},
    {"who": "NAOMI", "text": "No. I like it. I'm Naomi. What do you weigh?"},
    {"who": "ELI", "text": "One seventy."},
    {"who": "NAOMI", "text": "With the shoes?"},
    {"who": "ELI", "text": "Odell's got my shoes."},
    {"cue": "naomi-writes", "note": "She writes it down.", "pause": 900},
    {"who": "THEO", "text": "Theo Park. One fifty-one."},
    {"who": "NAOMI", "text": "I didn't ask."},
    {"who": "THEO", "text": "I thought I'd save you the time."},
    {"cue": "naomi-writes-again", "note": "She writes that down too.", "pause": 900},
    {"who": "ELI", "text": "You were under the tractor. At Grant's."},
    {"who": "NAOMI", "text": "You passed me the wrong one."}
  ];
  // The tape. She is in the driver's seat of the 911, listening.
  D.dialogue["sun-tape"] = [
    {"who": "NAOMI", "text": "What is this?"},
    {"who": "ELI", "text": "The tape. It doesn't come out."},
    {"who": "NAOMI", "text": "Did you press eject?"},
    {"cue": "eject", "note": "She presses it. The tape comes out.", "pause": 1600},
    {"who": "ELI", "text": "Huh."},
    {"who": "THEO", "text": "Who's singing?"},
    {"who": "ELI", "text": "I don't know. It came with the car."}
  ];
  // What she can do by two. Opens the upgrade bench: brakes, tires, springs. Two of the three.
  D.dialogue["sun-upgrades"] = [
    {"who": "NAOMI", "text": "Brakes, tires, springs. I have time for two."},
    {"who": "ELI", "text": "Which would you do?"},
    {"who": "NAOMI", "text": "Three. I have time for two."},
    {"who": "NAOMI", "text": "Paint?"},
    {"who": "ELI", "text": "What's wrong with the paint?"},
    {"who": "NAOMI", "text": "Nothing. People ask."},
    {"who": "ELI", "text": "Keep it red."}
  ];
  // The hooks. Optional. A board by the door: thirteen key hooks. Over twelve of them a small mark is painted, the same marks as on the silver key tags: two curls, a bull's head, an arrow, two wavy lines. Those twelve have keys on them. The thirteenth has no mark, and a broom hangs on it.
  D.dialogue["sun-hooks"] = [
    {"who": "THEO", "text": "Is that one plumbing?"},
    {"who": "NAOMI", "text": "That's mine."},
    {"who": "ELI", "text": "That's Coralie's crab. That's Grant's bull."},
    {"who": "NAOMI", "text": "Spares. I do everybody's. I didn't want to write names."},
    {"who": "ELI", "text": "Whose is the last one?"},
    {"who": "NAOMI", "text": "That's the broom."}
  ];
  // The V-Rods. Optional. Odell and Pru, by their machines.
  D.dialogue["sun-crew"] = [
    {"who": "ELI", "text": "Is it fast?"},
    {"who": "PRU", "text": "In a line."},
    {"who": "ELI", "text": "What about corners?"},
    {"who": "PRU", "text": "We go around a different way."},
    {"who": "ODELL", "text": "You want to sit on it? My niece sat on it. She's four."}
  ];
  D.repeat["sun-crew"] = [
    {"who": "ODELL", "text": "She made the noise and everything."},
    {"who": "PRU", "text": "He cried."}
  ];
  // Cones. Timed laps round cones in the yard. Said as he hits them, and at the end.
  D.dialogue["sun-cones"] = [
    {"who": "NAOMI", "text": "That was seven."},
    {"who": "NAOMI", "text": "Seven again."},
    {"who": "NAOMI", "text": "You can just say you don't like him."},
    {"who": "NAOMI", "text": "Forty-one two."},
    {"who": "ELI", "text": "Is that good?"},
    {"who": "NAOMI", "text": "It's forty-one two."},
    {"who": "NAOMI", "text": "Half past two, we ride up the mountain. Bikes. You can borrow one of mine."},
    {"who": "ELI", "text": "Why bikes?"},
    {"who": "NAOMI", "text": "Cars lie."}
  ];
  // ------------------------------------------------------------ rivalry
  // Ellery Cove. Outside the Crab Pot again, the same table as Saturday's chowder. Odell has handed over the Porsche and gone. Five Regents, five friends, two tables.
  D.dialogue["sun-terms"] = [
    {"who": "TRIPP", "text": "You all got your keys back. No, good. I'm glad."},
    {"who": "JULIAN", "text": "He apologized."},
    {"who": "TRIPP", "text": "Pembroke did?"},
    {"who": "JULIAN", "text": "He got pretty emotional."},
    {"who": "ELI", "text": "You told him Elliot."},
    {"who": "TRIPP", "text": "Did I? I'm terrible with names."},
    {"who": "TRIPP", "text": "Three of us, three of you. Up the bay road to the Front Gates."},
    {"who": "TRIPP", "text": "Then we can all stop doing this."},
    {"who": "CHARLIE", "text": "Doing what?"},
    {"who": "TRIPP", "text": "I don't know. This."},
    {"who": "ELI", "text": "For what?"},
    {"who": "TRIPP", "text": "Your parking space. It's just that parents see it first."},
    {"who": "DARIUS", "text": "And if we win?"},
    {"who": "ELI", "text": "Ashby's book."},
    {"cue": "ashby-holds-it", "note": "Ashby puts both hands on it.", "pause": 1000},
    {"who": "ASHBY", "text": "What? No. Tripp."},
    {"who": "TRIPP", "text": "Fine."},
    {"who": "ASHBY", "text": "There's three years in it. Everybody's ins and outs."},
    {"who": "TRIPP", "text": "It's fine, Preston."}
  ];
  // One careful owner. Only if Theo's card is on the M6 (flag tripp.calls). A man in a windbreaker has walked over from the pier.
  D.dialogue["sun-m6-man"] = [
    {"who": "MAN WITH CASH", "text": "Which one of you's Tripp?"},
    {"who": "TRIPP", "text": "Yes?"},
    {"who": "MAN WITH CASH", "text": "I got the four hundred. I can take it today."},
    {"who": "TRIPP", "text": "It's not for sale."},
    {"who": "MAN WITH CASH", "text": "It says one careful owner."},
    {"who": "BROOKS", "text": "That's you, Tripp."}
  ];
  // Who drives.
  D.dialogue["sun-who-drives"] = [
    {"who": "CHARLIE", "text": "Me and Seb."},
    {"who": "SEBASTIAN", "text": "We raced yesterday."},
    {"who": "CHARLIE", "text": "So?"},
    {"who": "SEBASTIAN", "text": "So I'm still tired."},
    {"who": "DARIUS", "text": "I'll go. Nobody touch the seat."},
    {"who": "JULIAN", "text": "I'm in. I used to race."},
    {"who": "ELI", "text": "Where?"},
    {"who": "JULIAN", "text": "Europe."},
    {"who": "HOLLIS", "text": "Hollis Van Dorn. I'm driving for us, with Tripp and Fitz."},
    {"who": "CHARLIE", "text": "Fitz doesn't race. He orders."},
    {"who": "HOLLIS", "text": "Today he'd like to be seen."},
    {"who": "HOLLIS", "text": "My father knows the man who paved this road."},
    {"who": "DARIUS", "text": "Tell him it's bumpy."}
  ];
  // The judge. Vera has ridden down and is standing by her Ducati. Both sides look at her. Nobody asked her; nobody minds.
  D.dialogue["sun-judge"] = [
    {"who": "VERA", "text": "I heard you all on channel thirteen. I'll judge."},
    {"who": "VERA", "text": "I'll be at the top. At the Front Gates."},
    {"who": "FITZ", "text": "You could ride up with me."},
    {"cue": "vera-looks-at-bike", "note": "She looks at her motorcycle, then at him.", "pause": 1100},
    {"who": "JULIAN", "text": "Hi."},
    {"who": "VERA", "text": "Hi, Julian."},
    {"cue": "vera-goes", "note": "She goes.", "pause": 1500},
    {"who": "JULIAN", "text": "She knows my name."},
    {"who": "ELI", "text": "You sit next to her."},
    {"who": "JULIAN", "text": "Two years. That's all it took."}
  ];
  // The Front Gates, won. Vera is sitting on her Ducati by the stone pier.
  D.dialogue["sun-rivalry-won"] = [
    {"who": "ASHBY", "text": "By my count it's very close."},
    {"who": "VERA", "text": "It isn't."},
    {"who": "TRIPP", "text": "There was a bit of traffic."},
    {"who": "DARIUS", "text": "There wasn't any traffic."},
    {"who": "TRIPP", "text": "There was Hollis."},
    {"who": "TRIPP", "text": "Give him the book, Preston."},
    {"cue": "ashby-gives-it", "note": "Ashby does. The pencil comes with it, on its string.", "pause": 1600},
    {"who": "ELI", "text": "Keep the pencil."},
    {"who": "TRIPP", "text": "Good race, Elliot."},
    {"who": "CHARLIE", "text": "It's Eli."},
    {"who": "TRIPP", "text": "That's what I said."}
  ];
  // The Front Gates, lost. Vera is sitting on her Ducati by the stone pier.
  D.dialogue["sun-rivalry-lost"] = [
    {"who": "VERA", "text": "Them."},
    {"who": "CHARLIE", "text": "Are you sure?"},
    {"who": "VERA", "text": "Yeah."},
    {"who": "TRIPP", "text": "No, you did really well. Your new space is behind the gym."},
    {"who": "TRIPP", "text": "There's a drain, but it's mostly flat."},
    {"who": "TRIPP", "text": "We're going to go and eat."},
    {"who": "ASHBY", "text": "Is there room?"},
    {"who": "TRIPP", "text": "There really isn't, Preston. It's the bags."},
    {"cue": "regents-go", "note": "Three cars go back out of the gates: Tripp and Brooks in the M6, Hollis and Fitz alone, a bag in every passenger seat. Ashby writes the time down. Then he looks at what he has written.", "pause": 2600},
    {"who": "SEBASTIAN", "text": "Can you drive? I'll lie in the back."},
    {"who": "ASHBY", "text": "It's an Aston."},
    {"who": "SEBASTIAN", "text": "Yeah. It's mostly third."},
    {"cue": "seb-keys", "note": "Sebastian holds out the keys of his DB7. After a moment Ashby gives Eli the book, to have a hand free.", "pause": 2000}
  ];
  // Vera, after. The others have gone in. Both results.
  D.dialogue["sun-vera-gate"] = [
    {"who": "VERA", "text": "It's Bianca's birthday. Eight o'clock, at Elysium. In the city."},
    {"who": "ELI", "text": "I was at her house last night."},
    {"who": "VERA", "text": "That was her mother's party."},
    {"who": "ELI", "text": "Am I invited?"},
    {"who": "VERA", "text": "I'm inviting you."},
    {"who": "ELI", "text": "Can the guys come?"},
    {"who": "VERA", "text": "They'd come anyway."},
    {"who": "ELI", "text": "Do I bring something?"},
    {"who": "VERA", "text": "Yeah."},
    {"who": "ELI", "text": "What?"},
    {"cue": "vera-rides-in", "note": "She has started the engine.", "pause": 1200}
  ];
  // ------------------------------------------------------------ capricorn
  // The form. A gatehouse at the foot of a private road up Blackwell's Mountain. A silver SLR, very straight in its bay. Conrad, tall, in the very good coat from the dark end of Bianca's landing.
  D.dialogue["sun-conrad-sign"] = [
    {"who": "CONRAD", "text": "Conrad Blackwell. Initial every page."},
    {"who": "ELI", "text": "What does it say?"},
    {"who": "CONRAD", "text": "That I told you."},
    {"who": "ELI", "text": "Told me what?"},
    {"who": "CONRAD", "text": "Page four. Then we race to the top."},
    {"who": "ELI", "text": "Is this your road?"},
    {"who": "CONRAD", "text": "The state closed it in seventy-one. My grandfather bought it."},
    {"who": "ELI", "text": "He bought a road?"},
    {"who": "CONRAD", "text": "The mountain. It came with the road."}
  ];
  // The board. Optional. Enamel plates on the gatehouse wall, a name and a time on each. Near the top: V. SINCLAIR.
  D.dialogue["sun-board"] = [
    {"who": "ELI", "text": "Who's V. Sinclair?"},
    {"who": "CONRAD", "text": "Vivienne. She has Tuesdays."},
    {"who": "ELI", "text": "Glasses? Dark hair?"},
    {"who": "CONRAD", "text": "Green Jaguar."},
    {"who": "ELI", "text": "That's my English teacher.", "pause": 700},
    {"who": "CONRAD", "text": "Then I'd do the reading."}
  ];
  // Thirteen. Optional. A row of old numbered garages.
  D.dialogue["sun-doors"] = [
    {"who": "ELI", "text": "Which one do I use?"},
    {"who": "CONRAD", "text": "Any with a number."},
    {"who": "ELI", "text": "Thirteen's open."},
    {"who": "CONRAD", "text": "That's the bathroom."}
  ];
  // ------------------------------------------------------------ elysium
  // The list. A long white curtain, and Imogen, who runs the door, with a list. The Regents are in front of her, Tripp first. None of them is on it. They have been there for a while.
  D.dialogue["sun-door"] = [
    {"who": "HOLLIS", "text": "Van Dorn. It's two words. My father knows the owner."},
    {"who": "IMOGEN", "text": "She's inside. Should I get her?"},
    {"who": "HOLLIS", "text": "The old owner."},
    {"who": "TRIPP", "text": "It's fine. We were just passing."},
    {"who": "BROOKS", "text": "We drove an hour."},
    {"cue": "eli-arrives", "note": "Eli comes up behind them.", "pause": 900},
    {"who": "IMOGEN", "text": "Name?"},
    {"who": "ELI", "text": "Eli."},
    {"who": "IMOGEN", "text": "You're on here twice. Once in pen."},
    {"cue": "the-regents", "note": "He looks at the Regents. The Regents look at the curtain.", "pause": 1500},
    {"who": "ELI", "text": "They're with me."},
    {"who": "IMOGEN", "text": "All of them?"},
    {"who": "ELI", "text": "Yeah."},
    {"who": "TRIPP", "text": "You don't have to do that."},
    {"who": "ELI", "text": "I know."},
    {"who": "TRIPP", "text": "Thank you, Eli.", "pause": 900},
    {"who": "BROOKS", "text": "Thank you, Eli."}
  ];
  // Sebastian and Grant. On the best sofa in the room.
  D.dialogue["sun-talk-sebastian"] = [
    {"who": "SEBASTIAN", "text": "Eli. Grant's got dogs."},
    {"who": "GRANT", "text": "Nine."},
    {"who": "ELI", "text": "You guys know each other?"},
    {"who": "GRANT", "text": "He's been asleep on me since seven."}
  ];
  D.repeat["sun-talk-sebastian"] = [
    {"who": "SEBASTIAN", "text": "Nine dogs."}
  ];
  // Charlie and Gemma. He is standing in profile and will not turn round.
  D.dialogue["sun-talk-charlie"] = [
    {"who": "GEMMA", "text": "What's wrong with his neck?"},
    {"who": "ELI", "text": "He's got a good side."},
    {"who": "GEMMA", "text": "Show me the other one."},
    {"who": "CHARLIE", "text": "No, I'm okay."},
    {"who": "GEMMA", "text": "Show me."},
    {"cue": "charlie-turns", "note": "He turns. Exactly half of him is red.", "pause": 1500},
    {"who": "GEMMA", "text": "Oh, I like that. You look like a flag."}
  ];
  D.repeat["sun-talk-charlie"] = [
    {"who": "CHARLIE", "text": "Go away. It's going well."}
  ];
  // Darius and Leo. Darius is doing something to Leo's cuffs.
  D.dialogue["sun-talk-darius"] = [
    {"who": "LEONARDO", "text": "Who is this man? Where did you find this man?"},
    {"who": "ELI", "text": "Down the hall."},
    {"who": "LEONARDO", "text": "I'm taking him to Milan!"},
    {"who": "DARIUS", "text": "Hold still."}
  ];
  D.repeat["sun-talk-darius"] = [
    {"who": "LEONARDO", "text": "Everybody! Look at my sleeve!"}
  ];
  // Theo and Naomi. At the edge of the water. Theo is wet to the shins.
  D.dialogue["sun-talk-theo"] = [
    {"who": "THEO", "text": "It's four inches deep."},
    {"who": "NAOMI", "text": "Three and a half."},
    {"who": "THEO", "text": "I was in it."},
    {"who": "NAOMI", "text": "I know. I was timing you."}
  ];
  D.repeat["sun-talk-theo"] = [
    {"who": "THEO", "text": "Three and a half."}
  ];
  // Julian and Nell. Julian is standing very straight and not saying anything. A girl nobody has met is holding his arm.
  D.dialogue["sun-talk-julian"] = [
    {"who": "NELL", "text": "Hi, I'm Nell. Tess's roommate, at Saint Cecilia's."},
    {"who": "ELI", "text": "Tess said her roommate knew Julian."},
    {"who": "NELL", "text": "Julian said you'd all be here."},
    {"who": "ELI", "text": "He didn't say you'd be here."},
    {"who": "JULIAN", "text": "I was going to.", "pause": 900},
    {"who": "ELI", "text": "You never said she was real."},
    {"who": "JULIAN", "text": "You don't know her."}
  ];
  D.repeat["sun-talk-julian"] = [
    {"who": "NELL", "text": "He's really shy."}
  ];
  // Aria.
  D.dialogue["sun-talk-aria"] = [
    {"who": "ARIA", "text": "You parked next to me."},
    {"who": "ELI", "text": "Is that okay?"},
    {"who": "ARIA", "text": "Two red cars. People will think they're a set."}
  ];
  D.repeat["sun-talk-aria"] = [
    {"who": "ARIA", "text": "\"Okay.\""}
  ];
  // Scarlett.
  D.dialogue["sun-talk-scarlett"] = [
    {"who": "SCARLETT", "text": "You still have my gloves. From last night."},
    {"who": "ELI", "text": "Do you want them back?"},
    {"who": "SCARLETT", "text": "No. I wanted to see your face."}
  ];
  D.repeat["sun-talk-scarlett"] = [
    {"who": "SCARLETT", "text": "Gloves."}
  ];
  // Coralie.
  D.dialogue["sun-talk-coralie"] = [
    {"who": "CORALIE", "text": "You came! Did you eat? There's cake. There isn't cake yet."},
    {"who": "ELI", "text": "I'm okay."},
    {"who": "CORALIE", "text": "You've still got sand in your ear. From my beach!"}
  ];
  D.repeat["sun-talk-coralie"] = [
    {"who": "CORALIE", "text": "Other ear."},
    {"who": "CORALIE", "text": "Kevin says hi."}
  ];
  // Alexander.
  D.dialogue["sun-talk-alexander"] = [
    {"who": "ALEXANDER", "text": "You know it's only nine hours to Mexico?"},
    {"who": "ELI", "text": "From where?"},
    {"who": "ALEXANDER", "text": "From that door."},
    {"who": "ELI", "text": "I've got class at eight."},
    {"cue": "looks-at-watch", "note": "Alexander works it out.", "pause": 1200},
    {"who": "ALEXANDER", "text": "That's tight."}
  ];
  D.repeat["sun-talk-alexander"] = [
    {"who": "ALEXANDER", "text": "Is that the door? Which one's the door?"}
  ];
  // Conrad.
  D.dialogue["sun-talk-conrad"] = [
    {"who": "CONRAD", "text": "Did you read page four?"},
    {"who": "ELI", "text": "No."},
    {"who": "CONRAD", "text": "Then have a nice evening."}
  ];
  // The Regents, inside. Along a wall that is an aquarium. Nobody has told them they can sit.
  D.dialogue["sun-talk-regents"] = [
    {"who": "BROOKS", "text": "There's a fish in the wall."},
    {"who": "TRIPP", "text": "I see it, Brooks."},
    {"who": "BROOKS", "text": "It's a really nice fish."},
    {"who": "ELI", "text": "You can sit down, you know."},
    {"who": "TRIPP", "text": "No, we're good. Are we? We're good."},
    {"cue": "leo-glass", "note": "Leo goes by and puts an empty glass in Fitz's hand.", "pause": 1100},
    {"who": "LEONARDO", "text": "Two more of these."},
    {"who": "FITZ", "text": "I'm a guest."}
  ];
  D.repeat["sun-talk-regents"] = [
    {"who": "BROOKS", "text": "Hi, Eli."}
  ];
  // Vera, across the water. No words. If he goes toward her she is talking to somebody. If he stays where he is she looks over.
  D.dialogue["sun-talk-vera"] = [
    {"cue": "vera-across", "note": "She lifts her glass of water about an inch.", "pause": 1500}
  ];
  // The present. Required: her cake is waiting on this.
  D.dialogue["sun-talk-bianca"] = [
    {"who": "BIANCA", "text": "You brought something. How kind. What is it?"},
    {"who": "ELI", "text": "It's a tape. Happy birthday."},
    {"who": "BIANCA", "text": "Who's on it?"},
    {"who": "ELI", "text": "Nobody knows. It was stuck in my car until today."},
    {"who": "BIANCA", "text": "I don't own anything that plays one."},
    {"who": "ELI", "text": "I do."},
    {"who": "BIANCA", "text": "Then I'll have to be driven around, or not listen to it."},
    {"who": "ELI", "text": "Which one?"},
    {"who": "BIANCA", "text": "Don't make me choose on my birthday."}
  ];
  // The cake. The lights go down. Round the pool stands a ring of white chairs. Twelve people have sat down without being told where. The thirteenth chair has everybody's coats on it.
  D.dialogue["sun-cake"] = [
    {"cue": "the-cake", "note": "The cake. Candles in the water. Somebody starts to sing and is stopped.", "pause": 2600},
    {"who": "LEONARDO", "text": "Speech!"},
    {"who": "BIANCA", "text": "No. Sit down."},
    {"who": "GEMMA", "text": "Whose birthday's next? Who's November?"},
    {"who": "SCARLETT", "text": "Me."},
    {"who": "ALEXANDER", "text": "And me."},
    {"who": "SCARLETT", "text": "I'm first."},
    {"who": "CORALIE", "text": "And then it's January, and Conrad brings a form."},
    {"who": "CONRAD", "text": "Once."},
    {"who": "ELI", "text": "What about December?"},
    {"who": "GRANT", "text": "It's quiet, December. I get a lot done."},
    {"who": "GEMMA", "text": "We don't have a December."},
    {"who": "ARIA", "text": "He's a December.", "pause": 800},
    {"who": "ELI", "text": "Why does everybody know that?"},
    {"who": "ARIA", "text": "I asked you. Friday, on the pier."},
    {"who": "ELI", "text": "You said \"no reason.\""},
    {"who": "ARIA", "text": "People say that when there's a reason."},
    {"who": "LEONARDO", "text": "Then give him December! He can be number thirteen!"},
    {"cue": "they-laugh", "note": "Everybody laughs. Eli laughs.", "pause": 1600},
    {"who": "BIANCA", "text": "Not thirteen. Not at a table."},
    {"who": "LEONARDO", "text": "Get the bear!"},
    {"who": "BIANCA", "text": "The bear's at my mother's."},
    {"who": "LEONARDO", "text": "I'm joking."},
    {"who": "GEMMA", "text": "Are you, though?", "pause": 900}
  ];
  // Conrad writes it down. Straight on. Conrad has a pen out.
  D.dialogue["sun-the-name"] = [
    {"who": "CONRAD", "text": "What's your last name? I'm only writing it down."},
    {"who": "ELI", "text": "Ophiuchus."},
    {"who": "CONRAD", "text": "Spell it."},
    {"who": "ELI", "text": "O, P, H, I—"},
    {"who": "CONRAD", "text": "One moment."},
    {"who": "ELI", "text": "U, C, H, U, S."},
    {"who": "CORALIE", "text": "Oh! I thought that man was sneezing."},
    {"who": "GRANT", "text": "I think I've got one of those by the pond."},
    {"who": "LEONARDO", "text": "I had that. On my foot."},
    {"cue": "naomi-looks-up", "note": "Naomi is not laughing. She is looking at the ceiling. One after another the rest of them look up too.", "pause": 2600},
    {"who": "NAOMI", "text": "He's up there."},
    {"who": "GEMMA", "text": "Shut up."},
    {"who": "NAOMI", "text": "Between Scarlett and Alexander. With the snake."},
    {"cue": "the-ceiling", "note": "The projected stars, and the faint lines that join them: the scales, the scorpion, a man holding a snake, the archer. By twelve of the figures is a small silver mark, the same as on twelve key tags. By the man there is none.", "pause": 3200},
    {"who": "BIANCA", "text": "I thought that was the fire exit."},
    {"who": "ALEXANDER", "text": "I told your aunt we couldn't both be it."},
    {"who": "NAOMI", "text": "He's standing on Scarlett, actually."},
    {"who": "SCARLETT", "text": "He's what?"},
    {"who": "GEMMA", "text": "Did you know about this?"},
    {"who": "ELI", "text": "It's my name."},
    {"who": "GEMMA", "text": "And you didn't say anything?"},
    {"who": "ELI", "text": "Nobody asked."},
    {"who": "GEMMA", "text": "Vera. Did you know?"},
    {"who": "VERA", "text": "Sinclair read it out on Monday. In class."},
    {"cue": "eli-looks-at-vera", "note": "Eli looks at her. She is looking at the cake.", "pause": 1800}
  ];
  // There is one rule. Straight on. Nobody is laughing now, and nobody has noticed that they stopped.
  D.dialogue["sun-the-rule"] = [
    {"who": "CONRAD", "text": "If he's going to be thirteen, there's a rule."},
    {"who": "GEMMA", "text": "There's one rule."},
    {"who": "CONRAD", "text": "Then it should be easy. He has to have raced everybody."},
    {"who": "GRANT", "text": "He's raced me."},
    {"who": "ALEXANDER", "text": "And me. It was too short."},
    {"who": "CORALIE", "text": "Me, Grant, Alexander, Bianca, Scarlett, Leo."},
    {"who": "NAOMI", "text": "Conrad. Me."},
    {"who": "GEMMA", "text": "Me and Aria. That's ten."},
    {"who": "ARIA", "text": "Vera?"},
    {"who": "VERA", "text": "Last night."},
    {"who": "CORALIE", "text": "Eleven."},
    {"who": "ELI", "text": "What is this?"},
    {"who": "BIANCA", "text": "It's my birthday."},
    {"who": "CONRAD", "text": "Eleven. Who haven't you raced?"},
    {"who": "ELI", "text": "I don't know. Who's left?"},
    {"cue": "beside-him", "note": "On the next seat, not a yard from him, a young woman with a plate on her knee. She has nearly finished.", "pause": 1400},
    {"who": "MARINA", "text": "Hi."},
    {"who": "GEMMA", "text": "How long have you been there?"},
    {"who": "MARINA", "text": "Since Scarlett was November."},
    {"cue": "the-coats", "note": "Aria gets up, takes the coats off the thirteenth chair and puts them on Leonardo. Eli goes to sit down.", "pause": 2600},
    {"who": "MARINA", "text": "Not yet."}
  ];
  // Charlie would like to join. Optional, afterwards.
  D.dialogue["sun-charlie-march"] = [
    {"who": "CHARLIE", "text": "Are you in a gang now?"},
    {"who": "ELI", "text": "I don't know."},
    {"who": "CHARLIE", "text": "Can I be in it?"},
    {"who": "ELI", "text": "When's your birthday?"},
    {"who": "CHARLIE", "text": "March."},
    {"who": "ELI", "text": "I think they have a March."},
    {"who": "CHARLIE", "text": "Fuck."}
  ];
  // Twenty to ten, after the cake. School is twenty minutes away, up Blackwood Pass.
  D.dialogue["sun-friends-go"] = [
    {"who": "DARIUS", "text": "Pembroke shuts the Lodge Gate at ten. We're going."},
    {"who": "CHARLIE", "text": "I'm talking to Gemma."},
    {"who": "GEMMA", "text": "He told me about the swan."},
    {"who": "JULIAN", "text": "Eli's staying. What do we tell Caldwell?"},
    {"who": "SEBASTIAN", "text": "He's in the shower."},
    {"who": "DARIUS", "text": "No."},
    {"who": "ELLIOT", "text": "I could be him."},
    {"cue": "elliot-is-here", "note": "Elliot Marsh is standing there in somebody else's scarf.", "pause": 1300},
    {"who": "CHARLIE", "text": "Where did you come from?"},
    {"who": "ELLIOT", "text": "The back seat."},
    {"who": "DARIUS", "text": "Of my car?"},
    {"who": "ELLIOT", "text": "It's very clean."}
  ];
  // The stairs. Ten forty. The floating stairs, the water underneath. He sits down one step below her. Nobody hurries. This one is never skipped past by a timer: every line waits.
  D.dialogue["sun-vera-stairs"] = [
    {"who": "ELI", "text": "You knew the whole time."},
    {"who": "VERA", "text": "Since Monday."},
    {"who": "ELI", "text": "Last night you said you wanted my number for the car.", "pause": 900},
    {"who": "VERA", "text": "It was the car."},
    {"who": "ELI", "text": "And the name.", "pause": 700},
    {"who": "VERA", "text": "The name was funny."},
    {"who": "ELI", "text": "Is it still funny?", "pause": 1200},
    {"cue": "the-water", "note": "Below them somebody's shoe goes past, floating.", "pause": 2200},
    {"who": "VERA", "text": "You've got frosting on your sleeve."},
    {"cue": "the-sleeve", "note": "She takes it off with her thumb. She does not move away.", "pause": 1800},
    {"who": "ELI", "text": "So which was it? The car or the name?"},
    {"who": "VERA", "text": "Ask me Monday."},
    {"who": "ELI", "text": "That's in an hour."},
    {"who": "VERA", "text": "In class."},
    {"cue": "vera-goes-down", "note": "She goes down the stairs. She does not look back. At the curtain she does.", "pause": 2600}
  ];
  // ------------------------------------------------------------ observatory
  // Marina introduces herself. Outside Elysium. Two Porsches at the curb: his, and a silver Carrera GT he has never noticed, which has been parked near his since Friday.
  D.dialogue["sun-marina"] = [
    {"who": "MARINA", "text": "I should've done this on Friday. Marina Delphine."},
    {"who": "ELI", "text": "Friday?"},
    {"who": "MARINA", "text": "You held the door for me. At Altair."},
    {"who": "ELI", "text": "I did?"},
    {"who": "MARINA", "text": "And last night you stood on my dress."},
    {"who": "ELI", "text": "Oh. Sorry."},
    {"who": "MARINA", "text": "That's what you said then."},
    {"who": "ELI", "text": "I don't remember.", "pause": 600},
    {"who": "MARINA", "text": "Nobody does. I'm in the photograph, at Bianca's. I'm the elbow."},
    {"who": "MARINA", "text": "Do you have a coat?"},
    {"who": "ELI", "text": "In the car."},
    {"who": "MARINA", "text": "Bring it. It's cold up there."},
    {"who": "ELI", "text": "Up where?"},
    {"who": "MARINA", "text": "Work. The white dome, on Conrad's mountain."},
    {"who": "ELI", "text": "That light was you?"},
    {"who": "MARINA", "text": "It usually is. Follow me."}
  ];
  // Marina's job. The observatory. Red lamps, a white dome, a kettle. She hangs up her coat on a hook that is plainly hers.
  D.dialogue["sun-sandwich"] = [
    {"who": "ELI", "text": "You work here?"},
    {"who": "MARINA", "text": "Sundays. Nobody wants Sundays."},
    {"cue": "sandwich", "note": "She unwraps a sandwich and holds out half.", "pause": 1300},
    {"who": "ELI", "text": "What is it?"},
    {"who": "MARINA", "text": "Tuna. I know."}
  ];
  // The man with the snake. Optional, on the wall: an engraved star chart, very old. A tired man with a beard, holding a snake. Under him in capitals: SERPENTARIUS.
  D.dialogue["sun-chart"] = [
    {"who": "ELI", "text": "Who's he?"},
    {"who": "MARINA", "text": "That's you. They changed it."},
    {"who": "ELI", "text": "To what?"},
    {"who": "MARINA", "text": "Something harder to spell."},
    {"who": "ELI", "text": "He looks tired.", "pause": 700},
    {"who": "MARINA", "text": "He's holding a snake."}
  ];
  // Where everybody is. The terrace. No moon. She points without looking.
  D.dialogue["sun-terrace"] = [
    {"who": "ELI", "text": "Which one's me?"},
    {"who": "MARINA", "text": "You've set."},
    {"who": "ELI", "text": "I've what?"},
    {"who": "MARINA", "text": "Gone down. Over there, behind the gas station."},
    {"who": "ELI", "text": "Great."},
    {"who": "MARINA", "text": "You're very big, though."},
    {"who": "ELI", "text": "Which one's you?", "pause": 700},
    {"who": "MARINA", "text": "There."},
    {"who": "ELI", "text": "I don't see anything."},
    {"who": "MARINA", "text": "No. I'm extremely faint."},
    {"who": "ELI", "text": "I can see that one."},
    {"who": "MARINA", "text": "That's a plane."},
    {"who": "ELI", "text": "Where's Vera?", "pause": 1500},
    {"who": "MARINA", "text": "Behind the sun. All month. She comes up when it does."},
    {"who": "ELI", "text": "When's that?"},
    {"who": "MARINA", "text": "Seven eighteen."},
    {"who": "MARINA", "text": "I'll get you home for it.", "pause": 1400}
  ];
  // Ten past twelve.
  D.dialogue["sun-essay"] = [
    {"who": "ELI", "text": "What time is it?"},
    {"who": "MARINA", "text": "Ten past twelve."},
    {"who": "ELI", "text": "Oh, fuck."},
    {"who": "MARINA", "text": "What?"},
    {"who": "ELI", "text": "It's Monday. I've got an essay due at eight. For Miss Sinclair."},
    {"who": "MARINA", "text": "What's the question?"},
    {"who": "ELI", "text": "\"Is character destiny?\""},
    {"who": "MARINA", "text": "Is it?"},
    {"who": "ELI", "text": "I haven't read the book."},
    {"who": "MARINA", "text": "How long does it have to be?"},
    {"who": "ELI", "text": "A thousand words. Typed."},
    {"cue": "the-terminal", "note": "She clears a sweater off an old terminal. Beside it, a printer with a box of star charts in it.", "pause": 1500},
    {"who": "MARINA", "text": "It only prints on those."},
    {"who": "ELI", "text": "What happens in \"Julius Caesar\"?", "pause": 800},
    {"who": "MARINA", "text": "He dies."},
    {"who": "ELI", "text": "I got that part."},
    {"cue": "he-types", "note": "The keys. The dome turns. In the slit of the dome the stars go by, quickly, and at the bottom of it fog comes up. Marina moves about him too fast to see: tea, a lamp, a look over his shoulder. He does not move. Then it is five to two.", "pause": 4200}
  ];
  // Two o'clock. The terrace again. Fog has come in from the sea and filled everything below them. The lights of the city are a glow underneath it. Two cars, nose to the gate.
  D.dialogue["sun-the-map"] = [
    {"who": "MARINA", "text": "There. Now there's nobody."},
    {"who": "ELI", "text": "You wait for fog?"},
    {"who": "MARINA", "text": "I don't like being watched."},
    {"who": "ELI", "text": "So how does anyone know if you win?"},
    {"who": "MARINA", "text": "They ask me."},
    {"who": "ELI", "text": "So this is it. You're the last one.", "pause": 700},
    {"who": "MARINA", "text": "I'm always the last one."},
    {"who": "ELI", "text": "Where to?"},
    {"who": "MARINA", "text": "Your school. The long way. Alexander drew it."},
    {"cue": "the-map", "note": "She gives him a star chart. On the back, in marker, a line that goes nearly everywhere.", "pause": 1600},
    {"who": "ELI", "text": "Alexander gets lost."},
    {"who": "MARINA", "text": "That's why it's two hundred miles."},
    {"who": "ELI", "text": "I've got class at eight."},
    {"who": "MARINA", "text": "Then don't stop."},
    {"who": "ELI", "text": "What happens if I lose?"},
    {"who": "MARINA", "text": "You're late."}
  ];
  // ------------------------------------------------------------ gates
  // Above the school. A turnout on the redwood lane, two hundred yards short of the Lodge Gate. Both engines ticking. The sun is on the clock tower, which says ten minutes less than it is.
  D.dialogue["sun-number"] = [
    {"who": "ELI", "text": "Can I get your number?"},
    {"who": "MARINA", "text": "No."},
    {"who": "MARINA", "text": "I have yours.", "pause": 800},
    {"cue": "the-chair", "note": "At the Lodge Gate, shut, a man in tweed gets up out of a folding chair. He folds the blanket. Beside him, immaculate, the Jaguar.", "pause": 2000},
    {"who": "MARINA", "text": "Is that your headmaster?"},
    {"who": "ELI", "text": "Yeah."},
    {"who": "MARINA", "text": "Is he any good?"},
    {"who": "ELI", "text": "There's a picture. Nineteen sixty-one."},
    {"who": "MARINA", "text": "He can't stand loud cars?"},
    {"who": "ELI", "text": "No."},
    {"who": "MARINA", "text": "Then he'll want the loud one."},
    {"cue": "marina-goes", "note": "She goes past the gate in second, all ten cylinders. A moment later the Jaguar goes after her. It goes quite well.", "pause": 3400}
  ];
  // The service gate. While the Jaguar is away, the back way in: round the outside of the car park by the lane, to the service gate in its west wall (the path to the Athletic Building). Lamps off, coasting. The gate is shut. Mr. Briggs, the groundskeeper, is standing on the other side of it with his dog.
  D.dialogue["sun-briggs"] = [
    {"who": "MR. BRIGGS", "text": "Nope."},
    {"who": "ELI", "text": "I was just—"},
    {"who": "MR. BRIGGS", "text": "Nope."},
    {"cue": "briggs-opens", "note": "He takes out his keys and opens it.", "pause": 2200},
    {"who": "MR. BRIGGS", "text": "Mind the hedge."}
  ];
  // Inside the service gate, engine off. Charlie's radio on the seat, very faint.
  D.dialogue["sun-quite-good"] = [
    {"who": "MARINA", "text": "Your headmaster's quite good."}
  ];
  // ------------------------------------------------------------ late-for-class
  // The cloister. Two lines in passing. Mrs. Caldwell, North Hall's housemother, is going the other way with a pile of sheets. From behind, Eli looks like Elliot; last night Elliot slept in Eli's bed.
  D.dialogue["mon-caldwell"] = [
    {"who": "MRS. CALDWELL", "text": "Good morning, Mr. Marsh."},
    {"who": "ELI", "text": "Morning."},
    {"who": "MRS. CALDWELL", "text": "Tell Mr. Ophiuchus he talks in his sleep."}
  ];
  // The register. Room 12, the back door. Miss Sinclair has her back to the room, writing on the board and calling names over the chalk. While the chalk goes, he can move.
  D.dialogue["mon-register-1"] = [
    {"who": "SINCLAIR", "text": "Kingsley."},
    {"who": "TRIPP", "text": "Here."},
    {"who": "SINCLAIR", "text": "Marsh."},
    {"who": "ELLIOT", "text": "Here."},
    {"who": "SINCLAIR", "text": "Moretti."},
    {"cue": "vera-at-the-chair", "note": "Vera is looking at the empty chair by the windows.", "pause": 1200},
    {"who": "VERA", "text": "Here."},
    {"who": "SINCLAIR", "text": "Okafor."},
    {"who": "DASH", "text": "Here."}
  ];
  // The register, his chair still empty. Works once.
  D.dialogue["mon-register-elliot"] = [
    {"who": "SINCLAIR", "text": "Ophiuchus."},
    {"who": "ELLIOT", "text": "Here."},
    {"cue": "chalk-stops", "note": "The chalk stops. It is a different \"Here,\" lower, and rather good. The chalk goes on.", "pause": 1900},
    {"who": "SINCLAIR", "text": "Park."}
  ];
  // Charlie buys him time. Once, when he is in the open and the sentence on the board is nearly finished.
  D.dialogue["mon-charlie"] = [
    {"who": "CHARLIE", "text": "Miss Sinclair? In the play. Why doesn't anyone just tell him?"},
    {"who": "SINCLAIR", "text": "They do, Mr. Whitmore. Several times."},
    {"who": "CHARLIE", "text": "So he's an idiot."},
    {"who": "SINCLAIR", "text": "Keep going."}
  ];
  // A foot in the aisle. Brooks is asleep with his leg out. He opens one eye.
  D.dialogue["mon-brooks"] = [
    {"who": "BROOKS", "text": "Oh. Sorry."},
    {"cue": "foot-moves", "note": "The foot goes in.", "pause": 700}
  ];
  // Somebody tries, if the Regents lost on Sunday. Fitz has asked Vera out three times. He puts his hand up.
  D.dialogue["mon-fitz-won"] = [
    {"who": "FITZ", "text": "Miss Sinclair?"},
    {"who": "TRIPP", "text": "No, he's good. You're good, aren't you, Fitz?"},
    {"who": "FITZ", "text": "I'm good."}
  ];
  // Somebody tries, if the Regents won. The same, but Tripp lets him get further. The chalk stops: the player has to freeze.
  D.dialogue["mon-fitz-lost"] = [
    {"who": "FITZ", "text": "Miss Sinclair? Somebody's—"},
    {"cue": "chalk-stops", "note": "The chalk stops.", "pause": 1400},
    {"who": "SINCLAIR", "text": "Somebody's what, Mr. Carrington?"},
    {"who": "TRIPP", "text": "Wondering about the reading."},
    {"who": "SINCLAIR", "text": "I should think somebody is."}
  ];
  // Heard. She does not turn round and she does not say who. He backs out into the corridor; everything he had used up is there again.
  D.dialogue["mon-caught-1"] = [
    {"who": "SINCLAIR", "text": "Third board from the door. Everybody knows about that board. Again."}
  ];
  // Heard again.
  D.dialogue["mon-caught-2"] = [
    {"who": "SINCLAIR", "text": "Better. No."}
  ];
  // The third time. She writes until he is in his chair, however long that takes. Nobody can fail this.
  D.dialogue["mon-caught-3"] = [
    {"who": "SINCLAIR", "text": "I'm now going to write out a very long quotation."}
  ];
  // ------------------------------------------------------------ class
  // English class. He sits. Nobody looks at him. The star chart comes out of his jacket and goes on the desk, and his head goes down on it. The picture stays. The patches of sun slide along the wall and over his hair, the board fills up and is wiped, everybody round him turns pages too fast, and he does not move. Then the room slows down to one pair of heels.
  D.dialogue["mon-class"] = [
    {"cue": "the-essays", "note": "Miss Sinclair comes down the row collecting essays. Four of them are on white paper. She slides the fifth out from under his arm: it is typed on the back of a star chart. She reads the first line. She turns it over and looks at the man with the snake. She turns it back, and reads the second line.", "pause": 5200},
    {"who": "SINCLAIR", "text": "Mr. Ophiuchus."},
    {"who": "ELI", "text": "Hm?"},
    {"who": "SINCLAIR", "text": "Was there something particularly exhausting about your weekend?"},
    {"cue": "vera-looks", "note": "Vera looks over at him from across the classroom.", "pause": 2600},
    {"cue": "eli-smiles", "note": "He smiles.", "pause": 1800},
    {"cue": "credits", "note": "Roll credits.", "pause": 0}
  ];

  // ------------------------------------------------------------ the phone
  // 09:40 · Eli wakes, if he won the race with Vera on Saturday night (virgo.won = 1).
  D.texts["sun-vera-won"] = [
    {"from": "vera", "text": "you alive", "delay": 800},
    {"from": "eli", "text": "yeah", "to": "vera", "delay": 1180},
    {"from": "vera", "text": "ok", "delay": 1040}
  ];
  // 09:40 · Eli wakes, if he lost it, and owes her the reading.
  D.texts["sun-vera-lost"] = [
    {"from": "vera", "text": "hows the reading", "delay": 800},
    {"from": "eli", "text": "good", "to": "vera", "delay": 1180},
    {"from": "vera", "text": "what page", "delay": 1530},
    {"from": "vera", "text": "thats what i thought", "delay": 2300}
  ];
  // 09:52 · Room 207. Charlie's bed is empty.
  D.texts["sun-summons"] = [
    {"from": "charlie", "text": "BRO", "delay": 800},
    {"from": "charlie", "text": "PEMBROKES OFFICE AT 10", "delay": 2440},
    {"from": "charlie", "text": "WERE ON THE BENCH OUTSIDE", "delay": 2650},
    {"from": "charlie", "text": "HE STILL HAS ALL 5 KEYS", "delay": 2510},
    {"from": "charlie", "text": "DONT COME HERE", "delay": 1880},
    {"from": "charlie", "text": "WAIT NO COME HERE", "delay": 2090}
  ];
  // 13:10 · In the garage. The others are out, with their own keys back. Charlie is at school.
  D.texts["sun-charlie-noon"] = [
    {"from": "charlie", "text": "WHERE ARE YOU", "delay": 800},
    {"from": "charlie", "text": "IS THEO WITH YOU", "delay": 2020},
    {"from": "charlie", "text": "HE SAID HE WAS AT THE LIBRARY", "delay": 2930},
    {"from": "darius", "text": "He has never been to the library.", "delay": 3210}
  ];
  // 15:40 · After the race, on the way down the far side to Ellery Cove, where Odell is bringing the Porsche.
  D.texts["sun-theo-months"] = [
    {"from": "theo", "text": "naomis spreadsheet has all her friends birthdays", "delay": 800},
    {"from": "theo", "text": "theres twelve of them", "delay": 2370},
    {"from": "theo", "text": "two in november, then one in every other month", "delay": 4120},
    {"from": "theo", "text": "none in december", "delay": 2020},
    {"from": "charlie", "text": "SO WHAT", "delay": 1390},
    {"from": "theo", "text": "so nothing. its neat", "delay": 2300},
    {"from": "charlie", "text": "WHO IS SHE", "delay": 1600}
  ];
  // 15:55 · On the way down. Nobody gave Tripp the number. With their keys back, Charlie, Julian, Sebastian and Darius each drove down to the Crab Pot for lunch in his own car; the Regents came after them. Theo rides down with Eli.
  D.texts["sun-tripp-harbor"] = [
    {"from": "tripp", "text": "Hi Elliot, it's Tripp.", "delay": 800},
    {"from": "tripp", "text": "We're at the Crab Pot, at Ellery Cove. Your friends are here too.", "delay": 5000},
    {"from": "tripp", "text": "Come and say hi, if the car's working.", "delay": 3560},
    {"from": "charlie", "text": "THEY SAT AT OUR TABLE", "delay": 2370},
    {"from": "charlie", "text": "TRIPP ORDERED FOR US", "delay": 2300}
  ];
  // 17:20 · At the Front Gates. The number is new.
  D.texts["sun-conrad"] = [
    {"from": "conrad", "text": "Dear Eli,", "delay": 800},
    {"from": "conrad", "text": "We have not met. I was at the Beaumonts' last night, upstairs.", "delay": 5000},
    {"from": "conrad", "text": "Six o'clock, at Blackwell's Mountain. Dry weather only.", "delay": 4750},
    {"from": "conrad", "text": "You will need a pen.", "delay": 2300},
    {"from": "conrad", "text": "Regards, Conrad Blackwell", "delay": 2650}
  ];
  // 17:24 · Straight after.
  D.texts["sun-bianca"] = [
    {"from": "bianca", "text": "Vera says you're coming tonight. How nice. Eight. I nearly said nine.", "delay": 800},
    {"from": "bianca", "text": "And don't let Conrad keep you. He has a form.", "delay": 4050}
  ];
  // 20:20 · Ten seconds after that. Charlie is across the room.
  D.texts["sun-charlie-real"] = [
    {"from": "charlie", "text": "WHO IS THAT", "delay": 800},
    {"from": "charlie", "text": "WHY IS SHE HOLDING JULIAN", "delay": 2650},
    {"from": "charlie", "text": "HE SAID MADRID", "delay": 1880},
    {"from": "charlie", "text": "bro", "delay": 1110}
  ];
  // 23:15 · On the mountain road, behind her tail lights.
  D.texts["sun-chair"] = [
    {"from": "charlie", "text": "WE MADE IT BACK. 9 58", "delay": 800},
    {"from": "charlie", "text": "PEMBROKE IS AT THE LODGE GATE", "delay": 2930},
    {"from": "charlie", "text": "HE HAS A CHAIR", "delay": 1880},
    {"from": "charlie", "text": "AND A BLANKET", "delay": 1810},
    {"from": "charlie", "text": "ELLIOT IS IN YOUR BED", "delay": 2370},
    {"from": "charlie", "text": "HE BROUGHT HIS OWN PILLOW", "delay": 2650}
  ];
  // 06:05 · Over the coast leg, for anybody who has not got a radio. One at a time, at the top of the screen.
  D.texts["long-texts"] = [
    {"from": "owen", "text": "hi its owen. 206, next door", "delay": 800},
    {"from": "owen", "text": "paige wrote back", "delay": 2020},
    {"from": "owen", "text": "she said hey", "delay": 1740},
    {"from": "owen", "text": "with a period", "delay": 1810},
    {"from": "owen", "text": "is that bad", "delay": 1670}
  ];
  // 07:49 · Word for word from the plan. Arrived, parked, nobody about. He takes the phone out to see the time.
  D.texts["unknown-number"] = [
    {"from": "unknown", "text": "welcome to the club, serpentarius.", "delay": 800}
  ];
  // Optional, after the last name in the credits, on black.
  D.texts["after-credits"] = [
    {"from": "charlie", "text": "SHE HAS A FRIEND", "delay": 800},
    {"from": "charlie", "text": "bro", "delay": 1110}
  ];

  // ------------------------------------------------------------ on the road
  D.road["aquarius"] = {"title": "Aquarius", "note": "AQUARIUS, 2:30 PM.", "flag": "aquarius.won", "grid": [{"who": "NAOMI", "text": "To the top. My best is a minute twenty-six."}, {"who": "ELI", "text": "What if I do a minute twenty?"}, {"who": "NAOMI", "text": "Then I'll get a new watch."}, {"who": "THEO", "text": "Is there a prize?"}, {"who": "NAOMI", "text": "No."}, {"who": "THEO", "text": "Good."}], "at": [{"share": 0.18, "lines": [{"who": "NAOMI", "text": "You lean late."}]}, {"share": 0.44, "lines": [{"who": "THEO", "text": "I'm okay. That was a bush."}]}, {"share": 0.79, "lines": [{"who": "NAOMI", "text": "Look right."}, {"cue": "the-view", "note": "The trees stop. The whole bay, and the bridge, and nothing moving. Two seconds.", "pause": 1800}, {"who": "ELI", "text": "Wow."}, {"who": "NAOMI", "text": "That cost you two seconds."}]}], "pass": [{"who": "NAOMI", "text": "Okay."}], "back": [{"who": "NAOMI", "text": "You lifted."}], "won": [{"who": "NAOMI", "text": "Minute twenty-four."}, {"who": "ELI", "text": "Is your watch right?"}, {"who": "NAOMI", "text": "It was this morning."}], "lost": [{"who": "NAOMI", "text": "Minute twenty-five."}, {"who": "ELI", "text": "You said a minute twenty-six was your best."}, {"who": "NAOMI", "text": "You were right behind me. It was annoying."}], "after": [{"cue": "theo-arrives", "note": "Theo rolls in. There is a small branch in his brake lever.", "pause": 1600}, {"who": "THEO", "text": "What'd I miss?"}, {"who": "NAOMI", "text": "The road."}, {"who": "NAOMI", "text": "Your car's done, Eli. Odell's driving it down to Ellery Cove. In his socks."}, {"who": "NAOMI", "text": "Theo. Do you want to see my spreadsheet?"}, {"who": "THEO", "text": "Yes."}]};
  D.road["rivalry"] = {"title": "The Rivalry", "note": "THE RIVALRY, 4:30 PM. Ellery Cove up the bay road to the Front Gates: Saturday's race, the other way. Eli, Darius and Julian against Tripp (Brooks beside him), Hollis and Fitz. Charlie and Sebastian follow in their own cars, not racing. Charlie's marine radios again, channel 13. The Regents have been given one each and cannot find the off switch.", "flag": "rivalry.won", "grid": [{"who": "TRIPP", "text": "Everybody ready? Elliot?"}, {"who": "FITZ", "text": "Who waves the flag? Vera's at the top."}, {"who": "CHARLIE", "text": "You guys know I can hear this, right?"}], "at": [{"share": 0.06, "lines": [{"who": "HOLLIS", "text": "This is a lot of car for this road. I want to say that now."}]}, {"share": 0.19, "lines": [{"who": "JULIAN", "text": "Fitz. How's the back of my car look?"}]}, {"share": 0.36, "lines": [{"who": "DARIUS", "text": "Hollis, your fog lights are on."}, {"who": "HOLLIS", "text": "It's a look."}, {"who": "DARIUS", "text": "It isn't."}]}, {"share": 0.56, "lines": [{"who": "BROOKS", "text": "I could've driven."}, {"who": "TRIPP", "text": "I know, Brooks."}]}, {"share": 0.72, "lines": [{"who": "JULIAN", "text": "Fitz is in a hedge. He's fine. He's doing his hair."}]}, {"share": 0.89, "lines": [{"who": "CHARLIE", "text": "GO! GO GO GO!"}, {"who": "SEBASTIAN", "text": "Can you turn him down?"}]}], "pass": [{"who": "TRIPP", "text": "It's much louder uphill."}], "back": [{"who": "TRIPP", "text": "It's just weight, Elliot. It's nobody's fault."}]};
  D.road["capricorn"] = {"title": "Capricorn", "note": "CAPRICORN, 6:10 PM.", "flag": "capricorn.won", "grid": [{"who": "CONRAD", "text": "Thirty-one corners to the top. I would remember nineteen."}, {"who": "ELI", "text": "What's nineteen?"}, {"who": "CONRAD", "text": "Page three."}], "at": [{"share": 0.17, "lines": [{"who": "CONRAD", "text": "You waived this one."}]}, {"share": 0.35, "lines": [{"who": "CONRAD", "text": "Careful. That wall is my mother's."}]}, {"share": 0.65, "lines": [{"who": "CONRAD", "text": "Nineteen."}]}], "pass": [{"who": "CONRAD", "text": "Noted."}], "back": [{"who": "CONRAD", "text": "As discussed."}], "won": [{"who": "CONRAD", "text": "I'd like that in writing."}, {"who": "ELI", "text": "That I won?"}, {"who": "CONRAD", "text": "So I can dispute it."}], "lost": [{"who": "CONRAD", "text": "You brake early."}, {"who": "ELI", "text": "Everybody says that."}, {"who": "CONRAD", "text": "Everybody should be consistent."}], "after": [{"cue": "one-light", "note": "The top of the mountain, the last of the sun on the sea. Above the parking lot, a white dome with one lit window.", "pause": 2000}, {"who": "ELI", "text": "Is somebody up there?"}, {"who": "CONRAD", "text": "Only Marina."}, {"who": "ELI", "text": "Who's Marina?"}, {"who": "CONRAD", "text": "You've met her."}, {"who": "ELI", "text": "I don't think so."}, {"who": "CONRAD", "text": "That's what everyone says."}]};
  D.road["long-1-mountain"] = {"title": "The Long Way Home", "note": "2:00 AM. Down from the observatory, into the fog.", "grid": [{"who": "MARINA", "text": "Can you hear me?"}, {"who": "ELI", "text": "Yeah."}, {"who": "MARINA", "text": "Good. I'm going to stop talking now."}], "at": [{"share": 0.38, "lines": [{"who": "CONRAD", "text": "Nineteen."}, {"who": "ELI", "text": "Are you watching this?"}, {"who": "CONRAD", "text": "I'm in bed."}]}, {"share": 0.72, "lines": [{"who": "CHARLIE", "text": "Is this on?"}, {"who": "ELI", "text": "It's two in the morning."}, {"who": "CHARLIE", "text": "I know! What are you doing?"}]}]};
  D.road["long-2-docks"] = {"title": "The Long Way Home", "note": "2:25 AM. Out of the fog at the docks, past Siberia. Gemma and two others come out of Kessler Street and ride beside him for half a mile.", "at": [{"share": 0.12, "lines": [{"who": "GEMMA", "text": "Is that you? That's you! You're getting company!"}]}, {"share": 0.27, "lines": [{"who": "MARCUS", "text": "Is that my bike?"}, {"who": "GEMMA", "text": "It's a car, Marcus."}]}, {"share": 0.42, "lines": [{"who": "GIRL IN LINE", "text": "I got to the front."}, {"who": "ELI", "text": "What was it?"}, {"who": "GIRL IN LINE", "text": "The coat check."}]}, {"share": 0.6, "lines": [{"who": "ODELL", "text": "Morning, Porsche!"}, {"who": "PRU", "text": "He can't hear you. Press the button."}, {"who": "ODELL", "text": "I'm pressing the button."}]}, {"share": 0.77, "lines": [{"who": "NAOMI", "text": "You're four minutes early."}, {"who": "GEMMA", "text": "This is us! Go, go, go!"}]}]};
  D.road["long-3-waterfront"] = {"title": "The Long Way Home", "note": "2:50 AM. The waterfront, past Altair. The sidewalk outside Altair is full of people in evening clothes, waving at the wrong car.", "at": [{"share": 0.03, "lines": [{"who": "LEONARDO", "text": "We're all outside! Wave!"}, {"who": "ELI", "text": "I'm driving."}, {"who": "LEONARDO", "text": "Wave!"}]}, {"share": 0.23, "lines": [{"who": "ARIA", "text": "I can hear two of you. Which one's winning?"}, {"who": "MARINA", "text": "Mm."}, {"who": "ARIA", "text": "\"Mm.\""}]}, {"share": 0.47, "lines": [{"who": "BIANCA", "text": "I've found a car with a tape deck."}, {"who": "ELI", "text": "It's three in the morning."}, {"who": "BIANCA", "text": "He's dreadful. I've heard both sides."}]}, {"share": 0.75, "lines": [{"who": "SCARLETT", "text": "Gloves."}, {"who": "ELI", "text": "They're on."}, {"who": "SCARLETT", "text": "Good. Don't look behind you."}, {"cue": "scarlett-lamp", "note": "In the mirror, very close, a headlamp comes on, and goes out again.", "pause": 1500}, {"who": "SCARLETT", "text": "I said don't look."}]}]};
  D.road["long-4-coast"] = {"title": "The Long Way Home", "note": "4:40 AM. The coast road. No town, no lamps. A very slow light coming up behind the hills.", "at": [{"share": 0.1, "lines": [{"who": "CORALIE", "text": "I'm on the beach! I made soup!"}, {"who": "ELI", "text": "It's twenty to five."}, {"who": "CORALIE", "text": "It's really good soup!"}]}, {"share": 0.33, "lines": [{"who": "GRANT", "text": "Would you mind slowing down by our gate. It's the dogs."}, {"cue": "the-dogs", "note": "Nine dogs, sitting in a row at the roadside, watching them come. Both cars lift. This is the one place she does.", "pause": 2400}, {"who": "GRANT", "text": "Thanks. Off you go."}]}, {"share": 0.62, "lines": [{"who": "ALEXANDER", "text": "I can see you! I'm waving!"}, {"cue": "alexander-waves", "note": "A Ford GT on the shoulder with its hazard lights on, and a man on its roof with both arms in the air.", "pause": 1700}, {"who": "ELI", "text": "Are you okay?"}, {"who": "ALEXANDER", "text": "I'm out of gas! It's beautiful!"}]}, {"share": 0.81, "lines": [{"who": "ASHBY", "text": "Eli? It's Ashby. It's four fifty-one."}, {"who": "ELI", "text": "Are you writing this down?"}, {"who": "ASHBY", "text": "No. I just thought you'd want the time."}]}]};
  D.road["long-5-bridge"] = {"title": "The Long Way Home", "note": "6:20 AM. The bridge and the tunnels. The bridge is gray and then, at the second tower, not quite gray.", "at": [{"share": 0.07, "lines": [{"who": "CHARLIE", "text": "You up?"}, {"who": "ELI", "text": "I'm driving."}, {"who": "CHARLIE", "text": "Still? Is she hot?"}, {"who": "MARINA", "text": "Everyone can hear you."}, {"who": "CHARLIE", "text": "Oh, fuck."}]}, {"share": 0.27, "lines": [{"who": "JULIAN", "text": "Is Charlie on here?"}, {"who": "CHARLIE", "text": "No."}, {"who": "JULIAN", "text": "I should've told you about Nell."}, {"who": "CHARLIE", "text": "You said Madrid, Julian."}, {"who": "JULIAN", "text": "I know."}, {"who": "CHARLIE", "text": "Does she have a roommate?", "pause": 900}, {"who": "JULIAN", "text": "It's Tess, Charlie."}]}, {"share": 0.43, "lines": [{"who": "DARIUS", "text": "There's a clean shirt in your locker. It's not the one you'd pick."}]}, {"share": 0.6, "lines": [{"who": "ELLIOT", "text": "It's Elliot. I'm in your bed. Caldwell came in and said, \"Goodnight, Mr. Ophiuchus.\""}, {"who": "ELI", "text": "What'd you say?"}, {"who": "ELLIOT", "text": "\"Yeah.\""}]}, {"share": 0.77, "lines": [{"who": "SEBASTIAN", "text": "Who's in the shower?"}, {"who": "DARIUS", "text": "Go back to sleep, Seb."}]}, {"share": 0.9, "lines": [{"who": "THEO", "text": "I moved the tower clock. You've got ten minutes."}, {"who": "ELI", "text": "Moved it where?"}, {"who": "THEO", "text": "Back."}]}]};
  D.road["long-6-pass"] = {"title": "The Long Way Home", "note": "7:02 AM. Blackwood Pass. Friday's road, the other way, as on Saturday night. In the last tunnel a single headlamp comes up in the mirror. She rides beside his door, where he was on Friday. The radio goes quiet.", "flag": "pisces.won", "at": [{"share": 0.14, "lines": [{"who": "VERA", "text": "It's quiet in there."}, {"who": "ELI", "text": "I gave Bianca the tape."}, {"who": "VERA", "text": "I know. She called and played it to me."}, {"who": "VERA", "text": "He's terrible.", "pause": 900}, {"who": "ELI", "text": "Yeah."}]}, {"share": 0.34, "lines": [{"who": "VERA", "text": "Don't brake here."}]}, {"share": 0.5, "lines": [{"who": "EMMETT", "text": "It's Emmett. I can hear you from my window."}, {"who": "ELI", "text": "Can you?"}, {"who": "EMMETT", "text": "You're in third."}, {"who": "ELI", "text": "Fourth."}, {"who": "EMMETT", "text": "Nice."}]}, {"share": 0.75, "lines": [{"cue": "sunrise", "note": "The road comes out of the trees at the top, and the sun comes up. Vera is in front of it.", "pause": 2600}, {"who": "VERA", "text": "Don't be late."}, {"cue": "vera-turns-off", "note": "She turns off by the girls' dormitory. What is left is two cars and six hundred meters.", "pause": 1400}]}], "won": [{"who": "MARINA", "text": "Huh."}, {"who": "ELI", "text": "What?"}, {"who": "MARINA", "text": "I've never seen one of these from behind."}, {"who": "ELI", "text": "You drive one."}, {"who": "MARINA", "text": "I'm always in it."}], "lost": [{"who": "MARINA", "text": "You're late."}, {"who": "ELI", "text": "How late?"}, {"who": "MARINA", "text": "About a car."}, {"who": "ELI", "text": "So that's it?"}, {"who": "MARINA", "text": "Everybody loses to me. The rule just says race."}]};

  // ------------------------------------------------------------ names, contacts, places
  const color = {"NAOMI": "#6f8fd8", "CONRAD": "#8a93a0", "MARINA": "#9fc4d6", "PEMBROKE": "#9a7b4f", "SINCLAIR": "#c2a15a", "ELLIOT": "#c9a24a", "TRIPP": "#b9c0cb", "BROOKS": "#8f98a6", "FITZ": "#a7b59a", "HOLLIS": "#a89f8c", "ASHBY": "#9aa7c0"};
  for (const k in color) D.speakers[k] = D.speakers[k] || { color: color[k] };
  const add = (list, o) => { if (list && !list.some(x => x.id === o.id)) list.push(o); };
  add(D.contacts, {"id": "naomi", "name": "Naomi", "full": "Naomi Akiyama", "note": "Honda CBR1000RR"});
  add(D.contacts, {"id": "conrad", "name": "Conrad", "full": "Conrad Blackwell", "note": "Mercedes SLR McLaren"});
  add(D.contacts, {"id": "tripp", "name": "Tripp", "full": "Lowell Thatcher Kingsley III", "note": "BMW M6"});
  add(D.contacts, {"id": "owen", "name": "Owen", "full": "Owen Prewitt", "note": "Volvo V70 R"});
  add(D.locations, {"id": "elysium", "name": "Elysium", "kind": "place"});
  if (D.roads && !D.roads.some(r => r[1] === "elysium")) D.roads.push(["altair", "elysium"]);
  add(D.locations, {"id": "mountain", "name": "Blackwell's Mountain", "kind": "place"});
  if (D.roads && !D.roads.some(r => r[1] === "mountain")) D.roads.push(["industrial", "mountain"]);
})(typeof window !== 'undefined' ? window : globalThis);
