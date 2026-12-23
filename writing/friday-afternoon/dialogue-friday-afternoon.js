/* The 13th Sign, Friday, October 13 2006, 3:30 PM: the errand, the library, the Regents, the back stair. Data only.
 * Written by writing/friday-afternoon/build.py from SCRIPT.md. Load it after sign13.js and dialogue-friday.js. */
(function (root) {
  'use strict';
  const D = root.Sign13Data = root.Sign13Data || {};
  for (const k of ['dialogue', 'texts', 'repeat', 'speakers', 'scraps']) D[k] = D[k] || {};
  // The foot of the tower stair. Tucker stands by the doors to the library with a folder held in both hands.
  D.dialogue["lib-errand"] = [
    {"who": "TUCKER", "text": "You're Eli. The new one."},
    {"who": "ELI", "text": "Yeah."},
    {"who": "TUCKER", "text": "Tucker. From English. Miss Sinclair left you something in the library."},
    {"who": "ELI", "text": "What?"},
    {"who": "TUCKER", "text": "An essay. A thousand words. By Monday."},
    {"who": "ELI", "text": "I got here Monday."},
    {"who": "TUCKER", "text": "She wrote you a whole assignment. By hand, probably."},
    {"who": "TUCKER", "text": "She's never written me anything."}
  ];
  D.repeat["lib-errand"] = [{"who": "TUCKER", "text": "Don't run in there."}, {"who": "TUCKER", "text": "Mrs. Finch can hear a mint."}];
  // He comes out with the book.
  D.dialogue["lib-tucker-after"] = [
    {"who": "TUCKER", "text": "Is that her handwriting?"},
    {"who": "ELI", "text": "It's typed."},
    {"who": "TUCKER", "text": "The signature?"},
    {"who": "ELI", "text": "Typed."},
    {"who": "TUCKER", "text": "She's so thorough."}
  ];
  D.repeat["lib-tucker-after"] = [{"who": "TUCKER", "text": "Could I see it again?"}];
  // Mrs. Finch at the front desk. She does not look up.
  D.dialogue["lib-finch"] = [
    {"who": "FINCH", "text": "Walk."},
    {"who": "ELI", "text": "I am walking."},
    {"who": "FINCH", "text": "Less."},
    {"who": "ELI", "text": "Miss Sinclair left something for me. Ophiuchus."},
    {"who": "FINCH", "text": "You collected it."},
    {"who": "ELI", "text": "I haven't."},
    {"who": "FINCH", "text": "An hour ago. You were very polite."},
    {"who": "ELI", "text": "Where am I now?"},
    {"who": "FINCH", "text": "At the back. Reading."}
  ];
  D.repeat["lib-finch"] = [{"who": "FINCH", "text": "You're still at the back."}, {"who": "FINCH", "text": "I can hear you standing there."}];
  // The last table, under the south wall. A boy with dark hair in a navy sweater. From the door he could be Eli.
  D.dialogue["lib-elliot"] = [
    {"who": "ELI", "text": "Are you me?"},
    {"who": "ELLIOT", "text": "Since lunch. Elliot Marsh. People keep thinking I'm you."},
    {"who": "ELI", "text": "You took my essay."},
    {"who": "ELLIOT", "text": "She said Ophiuchus. I said yes. She looked so relieved."},
    {"who": "ELI", "text": "Where is it?"},
    {"who": "ELLIOT", "text": "In the book. I put the book back."},
    {"who": "ELI", "text": "Why?"},
    {"who": "ELLIOT", "text": "It's a library."},
    {"cue": "elliot-points", "note": "He points up at the gallery.", "pause": 1400},
    {"who": "ELLIOT", "text": "Gallery. Shelf eight twenty-two. Watch the boards."}
  ];
  D.repeat["lib-elliot"] = [{"who": "ELLIOT", "text": "People hold doors for you. Did you know that?"}, {"who": "ELLIOT", "text": "Up there. The pale boards are the loud ones."}];
  // The gallery. A thin red book with an envelope in it. The slip, the borrowing card and the title page are seen on a card; on the title page, in pencil, small: he dies
  D.dialogue["lib-book"] = [
    {"who": "ELI", "text": "He dies."},
    {"who": "FINCH", "text": "Shh."}
  ];
  // The front desk, with the book.
  D.dialogue["lib-desk"] = [
    {"who": "FINCH", "text": "You've had that out already."},
    {"who": "ELI", "text": "That wasn't me."},
    {"who": "FINCH", "text": "It never is."},
    {"who": "FINCH", "text": "It's due Monday."},
    {"who": "ELI", "text": "The book?"},
    {"who": "FINCH", "text": "All of it."}
  ];
  D.repeat["lib-desk"] = [{"who": "FINCH", "text": "Goodbye, Mr. Ophiuchus. Both of you."}];
  // The third noise. She opens the door for him herself.
  D.dialogue["lib-put-out"] = [
    {"who": "FINCH", "text": "Out."},
    {"who": "ELI", "text": "I need the book."},
    {"who": "FINCH", "text": "It doesn't need you."}
  ];
  // He comes straight back.
  D.dialogue["lib-back-in"] = [
    {"who": "FINCH", "text": "Which one are you?"},
    {"who": "ELI", "text": "The other one."},
    {"who": "FINCH", "text": "Be the first one."}
  ];
  // He is put out a second time. Elliot comes to the door with the book.
  D.dialogue["lib-elliot-brings"] = [
    {"who": "ELLIOT", "text": "You're really loud."},
    {"who": "ELI", "text": "Is that mine?"},
    {"who": "ELLIOT", "text": "I told her I was you again."},
    {"who": "ELLIOT", "text": "She smiled at me."}
  ];
  // Four of them by the path, up from the car park. The plan's exchange about the Porsche is word for word.
  D.dialogue["chirp"] = [
    {"who": "TRIPP", "text": "You must be Elliot."},
    {"who": "ELI", "text": "Eli."},
    {"who": "TRIPP", "text": "That's it. Tripp Kingsley. Carrow House. Brooks, Fitz, Ashby."},
    {"who": "TRIPP", "text": "Nice Porsche. Was it your grandfather's?"},
    {"who": "ELI", "text": "Yeah. He had good taste."},
    {"who": "BROOKS", "text": "Good taste."},
    {"who": "TRIPP", "text": "Brooks."},
    {"who": "FITZ", "text": "Did Vera Moretti ask for your number?"},
    {"who": "ELI", "text": "Yeah."},
    {"who": "FITZ", "text": "She asked for mine last spring."},
    {"who": "ELI", "text": "What happened?"},
    {"who": "FITZ", "text": "She wanted a ride in the Aston."},
    {"who": "ASHBY", "text": "Is the car registered?"},
    {"who": "ELI", "text": "With the DMV."},
    {"cue": "ashby-writes", "note": "Ashby writes that down.", "pause": 1400},
    {"who": "TRIPP", "text": "Welcome to Redwood, Elliot."}
  ];
  D.repeat["chirp"] = [{"who": "TRIPP", "text": "Elliot."}, {"who": "BROOKS", "text": "Elliot."}, {"who": "ASHBY", "text": "Three forty-four. Back again."}];
  // Said across the grass if he walks by without stopping.
  D.dialogue["chirp-call"] = [
    {"who": "TRIPP", "text": "Nice Porsche."}
  ];
  // The west end of North Hall, by a plain green door with no handle to speak of. Darius stands in front of it in one shoe.
  D.dialogue["shortcut"] = [
    {"who": "DARIUS", "text": "You're Charlie's roommate. 207."},
    {"who": "ELI", "text": "Yeah."},
    {"who": "DARIUS", "text": "Darius. 209, next door. Sorry about Charlie."},
    {"who": "ELI", "text": "Where's your shoe?"},
    {"who": "DARIUS", "text": "Holding the door."},
    {"who": "ELI", "text": "The door's shut."},
    {"who": "DARIUS", "text": "Yeah."},
    {"cue": "theo-knocks", "note": "A knock, from inside.", "pause": 1400},
    {"who": "THEO", "text": "Did it work?"},
    {"who": "DARIUS", "text": "No."},
    {"who": "THEO", "text": "Push it."},
    {"who": "DARIUS", "text": "It's a pull."},
    {"cue": "theo-opens", "note": "The door opens. Theo has the shoe.", "pause": 1400},
    {"who": "THEO", "text": "Theo. 210. It only locks if it shuts."},
    {"who": "DARIUS", "text": "That was a clean shoe."},
    {"who": "ELI", "text": "Where does it go?"},
    {"who": "THEO", "text": "Up. It comes out by your room."},
    {"who": "THEO", "text": "Any door stays open if you've got a shoe."},
    {"who": "DARIUS", "text": "You met Kingsley? Silver M6, collar up."},
    {"who": "ELI", "text": "Sort of."},
    {"who": "THEO", "text": "The Regents. Carrow House. They named themselves."},
    {"who": "DARIUS", "text": "Nobody else would."}
  ];
  D.repeat["shortcut"] = [{"who": "DARIUS", "text": "Use your own shoe."}, {"who": "THEO", "text": "Second floor. Mind the bucket."}];
  // Only if he has the book with him.
  D.dialogue["shortcut-book"] = [
    {"who": "THEO", "text": "Is that the Sinclair book?"},
    {"who": "ELI", "text": "Yeah. Somebody wrote \"he dies\" in it."},
    {"who": "THEO", "text": "Yeah. Me."},
    {"who": "THEO", "text": "Sorry. It's a good one."}
  ];
  // Elliot in the corridor, in place of "Are you Eli? / I'm Elliot", when they have met in the library.
  D.dialogue["hall-elliot-after"] = [
    {"who": "ELLIOT", "text": "Six guys have high-fived me today."},
    {"who": "ELI", "text": "Sorry."},
    {"who": "ELLIOT", "text": "No, it was great. I didn't tell them."},
    {"who": "ELLIOT", "text": "Are we writing the essay?"},
    {"who": "ELI", "text": "We've got till Monday."}
  ];
  // Two boys at the near table. The answer comes from the desk, ten yards away.
  D.scraps["lib-listening"] = [{"who": "MAX", "text": "Is she watching?"}, {"who": "LOUIS", "text": "She doesn't watch. She listens."}, {"who": "MAX", "text": "Can she hear this?"}, {"who": "FINCH", "text": "Yes."}];
  // Gus has a blank sheet in front of him and a dictionary.
  D.scraps["lib-words"] = [{"who": "GUS", "text": "How long is a thousand words?"}, {"who": "JASPER", "text": "Four pages."}, {"who": "GUS", "text": "What if I use long ones?"}, {"who": "JASPER", "text": "Three."}];
  // Mr. Hargreaves has caught Teddy between lessons.
  D.scraps["stair-maths"] = [{"who": "HARGREAVES", "text": "What's x, Mr. Lathrop?"}, {"who": "TEDDY", "text": "Is it seven, sir?"}, {"who": "HARGREAVES", "text": "It was on Tuesday."}];
  // Emmett is listening to a car on the drive.
  D.scraps["stair-gears"] = [{"who": "EMMETT", "text": "Hear that? He missed third."}, {"who": "ADRIAN", "text": "Who did?"}, {"who": "EMMETT", "text": "Everyone here."}];
  // The Headmaster and the groundskeeper are looking at a tire track.
  D.scraps["quad-lawn"] = [{"who": "PEMBROKE", "text": "Who drove on my lawn, Mr. Briggs?"}, {"who": "MR. BRIGGS", "text": "Want it alphabetical?"}, {"who": "PEMBROKE", "text": "By donation."}];
  // 
  D.scraps["quad-track"] = [{"who": "COACH DONNELLY", "text": "Drake. Jog."}, {"who": "CALLUM", "text": "I am jogging, Coach."}, {"who": "DASH", "text": "He is, Coach. That's his jog."}, {"who": "COACH DONNELLY", "text": "Laps."}];
  // Ford is down one jet ski.
  D.scraps["quad-cards"] = [{"who": "FORD", "text": "Double or nothing."}, {"who": "RAJ", "text": "You have nothing."}, {"who": "FORD", "text": "I have another jet ski."}, {"who": "RAJ", "text": "Your brother has another jet ski."}];
  // 
  D.scraps["quad-film"] = [{"who": "BRAM", "text": "Say something honest."}, {"who": "PARKER", "text": "I can give you two minutes."}, {"who": "BRAM", "text": "That was it. Cut."}];
  // Kip has a towel and no shoes. It is October.
  D.scraps["quad-towel"] = [{"who": "SAM", "text": "The ocean's an hour away."}, {"who": "KIP", "text": "I left early."}];
  // Nate walks three steps behind Father Benedict, exactly like Father Benedict.
  D.scraps["quad-walk"] = [{"who": "NATE", "text": "Bless you, my child."}, {"who": "BENEDICT", "text": "Thank you, Nathaniel."}];
  // 
  D.scraps["quad-phone"] = [{"who": "HUGO", "text": "Mama, they're all in coats. It isn't even cold."}];
  // Only if the errand was left undone. It is on the phone when the evening is over.
  D.texts["elliot-left-a-book"] = [{"from": "charlie", "text": "ELLIOT MARSH LEFT A BOOK FOR YOU", "delay": 800}, {"from": "charlie", "text": "ITS ON YOUR DESK", "delay": 2020}, {"from": "charlie", "text": "HE WOULDNT LEAVE", "delay": 2020}];
  const color = {"FINCH": "#7f9c86", "TUCKER": "#b8a47c", "ELLIOT": "#8fa3bf", "TRIPP": "#b9c0cb", "BROOKS": "#8f98a6", "FITZ": "#a7b59a", "ASHBY": "#9aa7c0"};
  for (const k in color) D.speakers[k] = D.speakers[k] || { color: color[k] };
})(typeof window !== 'undefined' ? window : globalThis);
