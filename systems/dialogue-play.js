/* The 13th Sign · the weekend game: talks, barks, texts and screen words for free time, classes, errands, mischief, the Book (data only).
 * Written by writing/play/make.py from the .json files there. Change those, not this. Design: docs/design/WEEKEND-PLAY.md. Drafts until the author has read them. */
(function (root) {
  'use strict';
  const D = root.Sign13Data = root.Sign13Data || {};
  D.dialogue = D.dialogue || {}; D.texts = D.texts || {}; D.speakers = D.speakers || {};

  D.dialogue["play-fri-turn-in"] = [
    {"who": "ELI", "text": "Lights out's at ten."},
    {"who": "CHARLIE", "text": "It's seven."},
    {"who": "ELI", "text": "I'm early."},
    {"who": "CHARLIE", "text": "You're weird. Check your phone."}
  ];
  D.dialogue["play-fri-lastcall"] = [
    {"who": "MRS. CALDWELL", "text": "Lights out was at ten, Mr. Ophiuchus."},
    {"who": "ELI", "text": "It's ten thirty."},
    {"who": "MRS. CALDWELL", "text": "Then you're very late for it."},
    {"cue": "caldwell-waits", "note": "She holds the door. He goes in. She does not close it until he has sat down.", "pause": 1400}
  ];
  D.dialogue["play-sat-lastcall"] = [
    {"who": "CHARLIE", "text": "Eli. Is this on?"},
    {"who": "THEO", "text": "It's on, Charlie."},
    {"who": "CHARLIE", "text": "Tripp's walking over to you."},
    {"who": "CHARLIE", "text": "He's got Brooks. Look busy."}
  ];
  D.dialogue["play-satdusk-lastcall"] = [
    {"who": "MRS. CALDWELL", "text": "Mr. Ophiuchus. A moment, please."},
    {"who": "MRS. CALDWELL", "text": "I'm not shouting it across the grass."}
  ];
  D.dialogue["play-eng-start"] = [
    {"who": "SINCLAIR", "text": "Mr. Ophiuchus. Show me the essay."},
    {"who": "ELI", "text": "It's mostly in my head."},
    {"who": "SINCLAIR", "text": "Then we'll start there."},
    {"who": "SINCLAIR", "text": "Ten sentences. I'll underline. You'll improve."}
  ];
  D.dialogue["play-eng-extra"] = [
    {"who": "SINCLAIR", "text": "Extra credit doesn't exist, Mr. Ophiuchus."},
    {"who": "ELI", "text": "Oh."},
    {"who": "SINCLAIR", "text": "Sit down anyway."}
  ];
  D.dialogue["play-eng-bronze"] = [
    {"who": "SINCLAIR", "text": "One sentence. Hold on to it."},
    {"who": "ELI", "text": "It's a good one?"},
    {"who": "SINCLAIR", "text": "It's one."}
  ];
  D.dialogue["play-eng-silver"] = [
    {"who": "SINCLAIR", "text": "You've learned to choose a word."},
    {"who": "SINCLAIR", "text": "You'll lie better now. Try not to."},
    {"who": "ELI", "text": "No promises."}
  ];
  D.dialogue["play-eng-gold"] = [
    {"who": "SINCLAIR", "text": "That's a paragraph, Mr. Ophiuchus."},
    {"who": "ELI", "text": "Is it good?"},
    {"who": "SINCLAIR", "text": "It's a paragraph. On Monday, I'll want nine more."}
  ];
  D.dialogue["play-eng-none"] = [
    {"who": "SINCLAIR", "text": "We'll call that a draft."},
    {"who": "ELI", "text": "Of what?"},
    {"who": "SINCLAIR", "text": "Exactly."}
  ];
  D.dialogue["play-chem-start"] = [
    {"who": "MR. THACKERAY", "text": "Goggles on. Today we disappoint sodium."},
    {"who": "THEO", "text": "Don't look at me. Look at the board."},
    {"who": "ELI", "text": "I'm looking at the board."},
    {"who": "THEO", "text": "The prep room. Through that door. Behind his board, more or less."},
    {"who": "THEO", "text": "There's a bottle of nitrous on the shelf."},
    {"who": "ELI", "text": "Why does a school have nitrous?"},
    {"who": "THEO", "text": "The kitchens. Whipped cream. Catering grade."},
    {"who": "THEO", "text": "Your Porsche could have it by tonight."},
    {"who": "ELI", "text": "The Porsche is fine."},
    {"who": "THEO", "text": "Fine comes second."},
    {"who": "THEO", "text": "The key's on the hook by his desk. I'll give him something to look at."},
    {"who": "ELI", "text": "Like what?"},
    {"who": "THEO", "text": "A small fizz. Educational. Nod when you want it."},
    {"who": "MR. THACKERAY", "text": "Mr. Park. Mr. Ophiuchus. A question?"},
    {"who": "ELI", "text": "No, sir."},
    {"who": "MR. THACKERAY", "text": "There never is."}
  ];
  D.dialogue["play-chem-makeup"] = [
    {"who": "MR. THACKERAY", "text": "Make-up work. Stand anywhere. Touch nothing."},
    {"who": "THEO", "text": "I'm here too. Different reason."},
    {"who": "ELI", "text": "What did you do?"},
    {"who": "THEO", "text": "Something with a magnet. The key's still on the hook."}
  ];
  D.dialogue["play-chem-fizz"] = [
    {"who": "THEO", "text": "Oh. Oh, it's going."},
    {"who": "MR. THACKERAY", "text": "Mr. Park. What did you add?"},
    {"who": "THEO", "text": "Everything, sir. In order."},
    {"who": "MR. THACKERAY", "text": "Everybody, admire Mr. Park from a distance."}
  ];
  D.dialogue["play-chem-caught-1"] = [
    {"who": "MR. THACKERAY", "text": "Mr. Ophiuchus. You appear to be elsewhere."},
    {"who": "ELI", "text": "I dropped my pen."},
    {"who": "MR. THACKERAY", "text": "Then it's gone. Back to your bench."}
  ];
  D.dialogue["play-chem-caught-2"] = [
    {"who": "MR. THACKERAY", "text": "Again. Is my room a corridor now?"},
    {"who": "ELI", "text": "It's a big room."},
    {"who": "MR. THACKERAY", "text": "It's a demerit. Bench, Mr. Ophiuchus."}
  ];
  D.dialogue["play-chem-caught-3"] = [
    {"who": "MR. THACKERAY", "text": "Out, Mr. Ophiuchus."},
    {"who": "MR. THACKERAY", "text": "Make-up work at five fifteen. If you're sorry."},
    {"who": "ELI", "text": "Yes, sir."}
  ];
  D.dialogue["play-chem-done"] = [
    {"who": "THEO", "text": "Well?"},
    {"who": "ELI", "text": "It's in my bag."},
    {"who": "THEO", "text": "The whole bottle?"},
    {"who": "ELI", "text": "You said the bottle."},
    {"who": "THEO", "text": "I meant a little cartridge. No. This is better."},
    {"who": "MR. THACKERAY", "text": "Monday, potassium. Somebody try to be excited."}
  ];
  D.dialogue["play-chem-out"] = [
    {"who": "THEO", "text": "Is it—"},
    {"who": "ELI", "text": "In the bag."},
    {"who": "MR. THACKERAY", "text": "Today, Mr. Ophiuchus."}
  ];
  D.dialogue["play-chem-door"] = [
    {"who": "MR. THACKERAY", "text": "Mr. Ophiuchus?"},
    {"who": "THEO", "text": "Dentist, sir."},
    {"who": "MR. THACKERAY", "text": "On a Friday. Brave."}
  ];
  D.dialogue["play-chem-bell"] = [
    {"who": "MR. THACKERAY", "text": "That's the bell. Out, all of you. Slowly."},
    {"who": "THEO", "text": "Did you—"},
    {"who": "ELI", "text": "Walk normally."}
  ];
  D.dialogue["play-chem-failed"] = [
    {"who": "THEO", "text": "So that's a no."},
    {"who": "ELI", "text": "That's a not yet."},
    {"who": "THEO", "text": "He stays late on Fridays. Make-up work, five fifteen."}
  ];
  D.dialogue["play-chem-failed-2"] = [
    {"who": "THEO", "text": "So that's a no."},
    {"who": "ELI", "text": "That's a no."},
    {"who": "THEO", "text": "Then the Porsche will have to be good at driving."}
  ];
  D.dialogue["play-chem-missing"] = [
    {"who": "MR. THACKERAY", "text": "Somebody took the kitchens' cream bottle."},
    {"who": "MR. HARGREAVES", "text": "For cream?"},
    {"who": "MR. THACKERAY", "text": "One hopes."}
  ];
  D.dialogue["play-art-start"] = [
    {"who": "MR. FENNIMORE", "text": "The studio roof is being looked at."},
    {"who": "MR. FENNIMORE", "text": "It has been looked at since March."},
    {"who": "MR. FENNIMORE", "text": "Look at the pomegranate. Really look. It's been here since Tuesday."},
    {"who": "ELI", "text": "It looks it."},
    {"who": "MR. FENNIMORE", "text": "That's seeing. Good."}
  ];
  D.dialogue["play-art-founder"] = [
    {"who": "MR. BRIGGS", "text": "Where d'you want him."},
    {"who": "MR. FENNIMORE", "text": "In the light, Mr. Briggs."},
    {"who": "MR. BRIGGS", "text": "He's bronze. He doesn't care."}
  ];
  D.dialogue["play-art-fitz"] = [
    {"who": "FITZ", "text": "Do my left. The left's the one."},
    {"who": "MR. FENNIMORE", "text": "Hold still, please."},
    {"who": "FITZ", "text": "I am still. This is me still."},
    {"who": "CHARLIE", "text": "He's moving his eyebrows."},
    {"who": "FITZ", "text": "They move on their own. It's a gift."}
  ];
  D.dialogue["play-art-bronze"] = [
    {"who": "MR. FENNIMORE", "text": "It's a start. Mine was in 1979."},
    {"who": "ELI", "text": "How did it go?"},
    {"who": "MR. FENNIMORE", "text": "It sold."}
  ];
  D.dialogue["play-art-silver"] = [
    {"who": "MR. FENNIMORE", "text": "A steady hand."},
    {"who": "MR. FENNIMORE", "text": "Don't do anything with it."}
  ];
  D.dialogue["play-art-gold"] = [
    {"who": "FITZ", "text": "I'll buy that."},
    {"who": "ELI", "text": "Forty."},
    {"who": "FITZ", "text": "It's flattering."},
    {"who": "ELI", "text": "It's accurate."},
    {"who": "FITZ", "text": "That's what I said."}
  ];
  D.dialogue["play-art-charlie"] = [
    {"who": "MR. FENNIMORE", "text": "Fruit doesn't smile, Mr. Whitmore."},
    {"who": "CHARLIE", "text": "This one's happy."},
    {"who": "MR. FENNIMORE", "text": "It's the only one."}
  ];
  D.dialogue["play-dodge-start"] = [
    {"who": "COACH DONNELLY", "text": "North Hall, Carrow. Below the shoulders."},
    {"who": "COACH DONNELLY", "text": "Mr. Kingsley is refereeing."},
    {"who": "TRIPP", "text": "For fairness."},
    {"who": "BROOKS", "text": "Fairness."},
    {"who": "CHARLIE", "text": "He's on their side."},
    {"who": "TRIPP", "text": "I'm on the side of fairness, Charlie."}
  ];
  D.dialogue["play-dodge-foul"] = [
    {"who": "COACH DONNELLY", "text": "Head. Out, Brooks."},
    {"who": "BROOKS", "text": "It was a shoulder."},
    {"who": "COACH DONNELLY", "text": "It was a head. It's got a face on it."}
  ];
  D.dialogue["play-dodge-won"] = [
    {"who": "COACH DONNELLY", "text": "You ran. I like a boy who runs."},
    {"who": "TRIPP", "text": "Close one."},
    {"who": "ELI", "text": "It wasn't."}
  ];
  D.dialogue["play-dodge-gold"] = [
    {"who": "COACH DONNELLY", "text": "Keep the whistle."},
    {"who": "COACH DONNELLY", "text": "Don't blow it at me."}
  ];
  D.dialogue["play-dodge-lost"] = [
    {"who": "COACH DONNELLY", "text": "Everybody does a lap. Winners too."},
    {"who": "TRIPP", "text": "We won."},
    {"who": "COACH DONNELLY", "text": "So you'll be quick."}
  ];
  D.dialogue["play-dinner"] = [
    {"who": "CHARLIE", "text": "Is it fish?"},
    {"who": "SEBASTIAN", "text": "It's Friday."},
    {"who": "CHARLIE", "text": "So it's fish."},
    {"who": "JULIAN", "text": "I had fish in Cabo once. A girl caught it for me."},
    {"who": "DARIUS", "text": "With what?"},
    {"who": "JULIAN", "text": "Her father's boat."},
    {"who": "THEO", "text": "Last week it was her boat."},
    {"who": "JULIAN", "text": "He gave it to her. People give boats, Theo."}
  ];
  D.dialogue["play-sat-tripp-comes"] = [
    {"cue": "tripp-comes", "note": "Tripp crosses the quad at the speed of a man who has never been late, because things wait.", "pause": 900},
    {"who": "TRIPP", "text": "There he is. Walk with me."},
    {"who": "ELI", "text": "Where?"},
    {"who": "TRIPP", "text": "My car. I've been sitting on it for ten minutes and it wasn't built for that."},
    {"who": "ELI", "text": "It's a car."},
    {"who": "TRIPP", "text": "Exactly. Come on. Brooks is guarding it."}
  ];
  D.dialogue["play-oob-briggs"] = [
    {"who": "MR. BRIGGS", "text": "Somebody's out. I can smell shampoo."},
    {"who": "ELI", "text": "Mr. Briggs. Torch. On his round."},
    {"who": "ELI", "text": "Nobody's supposed to be out here. So he's looking for nobody."}
  ];
  D.dialogue["play-cove-wall"] = [
    {"cue": "the-boats", "note": "Boats called Second Wife, Tax Write-Off, and Daddy's Other Boat.", "pause": 1400},
    {"who": "ELI", "text": "Tripp's pretending not to look over here."},
    {"who": "ELI", "text": "Brooks isn't pretending."}
  ];
  D.dialogue["play-cove-chowder"] = [
    {"who": "ELI", "text": "Four dollars. You eat the bowl."},
    {"who": "ELI", "text": "Best thing anyone's sold me all weekend, and nobody told me what year it was."}
  ];
  D.dialogue["play-cove-porsche"] = [
    {"who": "ELI", "text": "Odell brought it down. Not a scratch. Mirrors where I left them."},
    {"who": "ELI", "text": "Seat's back two notches. And somebody turned the tape over."}
  ];
  D.dialogue["play-err-pizza-ask"] = [
    {"who": "ADRIAN", "text": "Eli. My pizza's at the Lodge Gate."},
    {"who": "ELI", "text": "It's after curfew."},
    {"who": "ADRIAN", "text": "That's why it's at the gate."},
    {"who": "ADRIAN", "text": "Briggs is out. I'm not built for crouching."}
  ];
  D.dialogue["play-err-pizza-yes"] = [
    {"who": "ELI", "text": "What kind?"},
    {"who": "ADRIAN", "text": "Large."}
  ];
  D.dialogue["play-err-pizza-no"] = [
    {"who": "ELI", "text": "No."},
    {"who": "ADRIAN", "text": "Then I'll starve. Quietly. Next to you."}
  ];
  D.dialogue["play-err-pizza-drop"] = [
    {"who": "MR. BRIGGS", "text": "Well."},
    {"who": "MR. BRIGGS", "text": "Nobody's coming back for that."},
    {"cue": "briggs-eats", "note": "He takes a slice. He looks at the drainpipe's wall while he eats.", "pause": 1600}
  ];
  D.dialogue["play-err-pizza-slide"] = [
    {"who": "ELI", "text": "It slid."},
    {"who": "ELI", "text": "Large pizzas don't run. Neither do I, apparently."}
  ];
  D.dialogue["play-err-pizza-give"] = [
    {"who": "ADRIAN", "text": "Is it warm?"},
    {"who": "ELI", "text": "It was."},
    {"who": "ADRIAN", "text": "Fifteen. Keep the slice."},
    {"who": "ADRIAN", "text": "I owe you. I'm big. Use it."}
  ];
  D.dialogue["play-err-pizza-pay"] = [
    {"who": "ADRIAN", "text": "Hi."},
    {"cue": "rethink", "note": "The other boy looks up at Adrian for some time.", "pause": 1200},
    {"who": "BROOKS", "text": "Another time."},
    {"who": "ADRIAN", "text": "Okay."}
  ];
  D.dialogue["play-err-library-phone-ask"] = [
    {"who": "FINCH", "text": "There is a telephone ringing in my library."},
    {"who": "ELI", "text": "I don't hear it."},
    {"cue": "ring", "note": "It rings. Eight bars of something cheerful.", "pause": 1500},
    {"who": "FINCH", "text": "Find it. Quietly. You have forty seconds."}
  ];
  D.dialogue["play-err-library-phone-done"] = [
    {"who": "FINCH", "text": "Whose?"},
    {"who": "ELI", "text": "Jasper's."},
    {"who": "FINCH", "text": "Of course it is."},
    {"who": "FINCH", "text": "You were quiet. Come in after nine if you need to be quiet again."}
  ];
  D.dialogue["play-err-library-phone-pay"] = [
    {"who": "ASHBY", "text": "Ophiuchus was in here last night."},
    {"who": "FINCH", "text": "He was quiet."},
    {"who": "ASHBY", "text": "Quiet how?"},
    {"who": "FINCH", "text": "Quieter than you."}
  ];
  D.dialogue["play-err-shirts-ask"] = [
    {"who": "DARIUS", "text": "Brooks has my shirts."},
    {"who": "ELI", "text": "On him?"},
    {"who": "DARIUS", "text": "Not yet. Somebody swapped the name tapes at the laundry."},
    {"who": "DARIUS", "text": "They're on Carrow's rail. Six. White. Spread collars."},
    {"who": "DARIUS", "text": "He'll stretch them. He's shaped like a fridge."}
  ];
  D.dialogue["play-err-shirts-give"] = [
    {"who": "DARIUS", "text": "Did he wear one?"},
    {"who": "ELI", "text": "No."},
    {"who": "DARIUS", "text": "Good. Then I can look at them again."},
    {"who": "DARIUS", "text": "Looks are half price. For you. Don't tell Charlie."}
  ];
  D.dialogue["play-err-shirts-pay"] = [
    {"who": "DARIUS", "text": "You got my shirts back. I'll do your studs properly."}
  ];
  D.dialogue["play-err-radio-ask"] = [
    {"who": "CHARLIE", "text": "The radios don't reach the bay road."},
    {"who": "ELI", "text": "So don't use them."},
    {"who": "CHARLIE", "text": "Put one up the clock tower. For height."},
    {"who": "CHARLIE", "text": "Theo says height."},
    {"who": "THEO", "text": "I said it might."}
  ];
  D.dialogue["play-err-radio-give"] = [
    {"cue": "radio", "note": "Through it, faintly: Charlie, from the quad below.", "pause": 600},
    {"who": "CHARLIE", "text": "Is this on?"},
    {"who": "ELI", "text": "It's on."},
    {"who": "CHARLIE", "text": "You sound like God."},
    {"who": "ELI", "text": "I'm in a clock."}
  ];
  D.dialogue["play-err-radio-pay"] = [
    {"who": "CHARLIE", "text": "Is this on?"},
    {"who": "THEO", "text": "It's on the clock, Charlie."}
  ];
  D.dialogue["play-err-candles-ask"] = [
    {"who": "FATHER BENEDICT", "text": "Mr. Ophiuchus. The candles won't go out."},
    {"who": "ELI", "text": "Isn't that good?"},
    {"who": "FATHER BENEDICT", "text": "Not at evensong. There are spares in the vestry."},
    {"who": "FATHER BENEDICT", "text": "I'd do it myself, but they'd see me."}
  ];
  D.dialogue["play-err-candles-give"] = [
    {"who": "FATHER BENEDICT", "text": "Thank you. Somebody has a sense of humor."},
    {"who": "ELI", "text": "Theo."},
    {"who": "FATHER BENEDICT", "text": "I didn't ask."},
    {"who": "FATHER BENEDICT", "text": "The chapel's open, by the way. To anyone. Whoever's following them."}
  ];
  D.dialogue["play-err-candles-pay"] = [
    {"who": "FATHER BENEDICT", "text": "The candles behaved."}
  ];
  D.dialogue["play-err-valet-ask"] = [
    {"who": "DOORMAN", "text": "You drive?"},
    {"who": "ELI", "text": "Yeah."},
    {"who": "DOORMAN", "text": "Valet's gone for cigarettes."},
    {"who": "DOORMAN", "text": "Black one. Round the block, into the garage."},
    {"who": "DOORMAN", "text": "She's out in ten. Not a scratch."}
  ];
  D.dialogue["play-err-valet-tip"] = [
    {"who": "THE GUEST", "text": "You're the boy?"},
    {"who": "ELI", "text": "I'm a boy."},
    {"who": "THE GUEST", "text": "Twenty. Don't tell your manager."},
    {"who": "ELI", "text": "I won't."}
  ];
  D.dialogue["play-err-valet-pay"] = [
    {"who": "THE GUEST", "text": "That's the boy who parks."},
    {"who": "THE GUEST", "text": "He's very good. Tip him."}
  ];
  D.dialogue["play-err-record-ask"] = [
    {"who": "DJ", "text": "You. My bag's in the bike bay. Black. Heavy."},
    {"who": "ELI", "text": "Why me?"},
    {"who": "DJ", "text": "You're standing still."},
    {"who": "DJ", "text": "Ninety seconds. Go."}
  ];
  D.dialogue["play-err-record-give"] = [
    {"who": "DJ", "text": "Lifesaver."},
    {"who": "DJ", "text": "Water's on me. All night."}
  ];
  D.dialogue["play-err-record-miss"] = [
    {"cue": "quiet", "note": "Silence. Two hundred people and a bag.", "pause": 1600},
    {"who": "DJ", "text": "Other side it is."}
  ];
  D.dialogue["play-err-naomi-ask"] = [
    {"who": "NAOMI", "text": "You can wait or you can work."},
    {"who": "NAOMI", "text": "Working's twenty-five a job."},
    {"who": "ELI", "text": "Doing what?"},
    {"who": "NAOMI", "text": "Things I'd do slower if I were talking to you."}
  ];
  D.dialogue["play-err-naomi-brake"] = [
    {"who": "NAOMI", "text": "Pump. Hold. Release."},
    {"who": "NAOMI", "text": "In that order, which is the order."}
  ];
  D.dialogue["play-err-naomi-rattle"] = [
    {"who": "ELI", "text": "It's a tape."},
    {"who": "NAOMI", "text": "It's always a tape."}
  ];
  D.dialogue["play-err-naomi-socket"] = [
    {"who": "NAOMI", "text": "Ten millimeter. Nobody's seen it."},
    {"who": "ODELL", "text": "Oh."},
    {"who": "ODELL", "text": "I had it."}
  ];
  D.dialogue["play-err-naomi-pay"] = [
    {"who": "NAOMI", "text": "Twenty-five. Or forty in parts."},
    {"who": "NAOMI", "text": "Parts is smarter."},
    {"who": "NAOMI", "text": "You're useful. Don't let it get round."}
  ];
  D.dialogue["play-err-light-ask"] = [
    {"who": "CORALIE", "text": "Okay, so my mother needs the card photo."},
    {"who": "ELI", "text": "What card?"},
    {"who": "CORALIE", "text": "Christmas! From the top of the lighthouse, with the house in it."},
    {"who": "CORALIE", "text": "She does it every year. I'm scared of the stairs."},
    {"who": "CORALIE", "text": "I'll feed you!"}
  ];
  D.dialogue["play-err-light-give"] = [
    {"who": "CORALIE", "text": "Is the house in it?"},
    {"who": "ELI", "text": "Mostly."},
    {"who": "CORALIE", "text": "She'll crop it! Here. Turkey and brie. I cut the crusts off, sorry."}
  ];
  D.dialogue["play-err-light-pay"] = [
    {"who": "CORALIE", "text": "My mother framed your picture."},
    {"who": "CORALIE", "text": "She thinks it's mine. I didn't correct her!"}
  ];
  D.dialogue["play-err-grapes-ask"] = [
    {"who": "GRANT", "text": "One crate before we race."},
    {"who": "ELI", "text": "Of what?"},
    {"who": "GRANT", "text": "Cabernet. The dark ones. Not the sour ones."},
    {"who": "GRANT", "text": "My father sells it at three hundred a bottle. Don't drop any."}
  ];
  D.dialogue["play-err-grapes-give"] = [
    {"who": "GRANT", "text": "One crate."},
    {"who": "ELI", "text": "How many did you do?"},
    {"who": "GRANT", "text": "The row."},
    {"who": "GRANT", "text": "Take a bottle. The '03."},
    {"who": "ELI", "text": "I'm driving."},
    {"who": "GRANT", "text": "It's not for drinking. It's for giving."}
  ];
  D.dialogue["play-err-grapes-pay"] = [
    {"who": "MR. BEAUMONT", "text": "Sterling '03."},
    {"who": "MR. BEAUMONT", "text": "Grant's father won't sell me any."},
    {"who": "MR. BEAUMONT", "text": "I've asked. At funerals."}
  ];
  D.dialogue["play-fight-tripp-declines"] = [
    {"who": "TRIPP", "text": "No, good."},
    {"who": "TRIPP", "text": "Brooks would love to, though."},
    {"who": "BROOKS", "text": "Love to."}
  ];
  D.dialogue["play-fight-ashby"] = [
    {"who": "ASHBY", "text": "Ophiuchus."},
    {"cue": "ashby-writes", "note": "He writes it down. He says it as he writes it.", "pause": 600},
    {"who": "ASHBY", "text": "Fisticuffs."}
  ];
  D.dialogue["play-fight-caldwell"] = [
    {"who": "MRS. CALDWELL", "text": "That's a demerit, Mr. Ophiuchus."},
    {"who": "MRS. CALDWELL", "text": "And tuck your shirt in. It's not a fight if you look like that."}
  ];
  D.dialogue["play-fight-hargreaves"] = [
    {"who": "MR. HARGREAVES", "text": "I saw nothing."},
    {"who": "MR. HARGREAVES", "text": "I'd like to keep it that way. Demerit."}
  ];
  D.dialogue["play-fight-donnelly"] = [
    {"who": "COACH DONNELLY", "text": "Laps."},
    {"who": "ELI", "text": "How many?"},
    {"who": "COACH DONNELLY", "text": "One. Make it a good one."}
  ];
  D.dialogue["play-fight-pembroke"] = [
    {"who": "PEMBROKE", "text": "I'm told there were fisticuffs on my quad."},
    {"who": "PEMBROKE", "text": "On the grass my benefactors paid for."}
  ];
  D.dialogue["play-detention-start"] = [
    {"who": "ASHBY", "text": "Saturday detention. Sit anywhere."},
    {"who": "ASHBY", "text": "Not there. That's Pierce's."},
    {"who": "ASHBY", "text": "No talking, no leaving, no windows."}
  ];
  D.dialogue["play-detention-caught"] = [
    {"who": "ASHBY", "text": "That's a window, Ophiuchus."},
    {"who": "ELI", "text": "I was looking at it."},
    {"who": "ASHBY", "text": "From outside."}
  ];
  D.dialogue["play-prank-stink"] = [
    {"who": "MR. BRIGGS", "text": "Who's dead in Carrow."}
  ];
  D.dialogue["play-prank-itch"] = [
    {"who": "TRIPP", "text": "Stop that."},
    {"who": "BROOKS", "text": "Stop that."},
    {"who": "TRIPP", "text": "I meant you."},
    {"who": "BROOKS", "text": "I know."}
  ];
  D.dialogue["play-prank-cushion-pembroke"] = [
    {"cue": "noise", "note": "He sits. The noise is long and comes from his chair. The hall is silent.", "pause": 1500},
    {"who": "PEMBROKE", "text": "For what we are about to receive."},
    {"cue": "pause", "note": "He does not look down.", "pause": 1100},
    {"who": "PEMBROKE", "text": "May we be truly thankful."}
  ];
  D.dialogue["play-prank-cushion-sinclair"] = [
    {"who": "SINCLAIR", "text": "Thank you, Mr. Ophiuchus."},
    {"who": "ELI", "text": "I didn't—"},
    {"who": "SINCLAIR", "text": "Thank you."}
  ];
  D.dialogue["play-prank-cushion-pay"] = [
    {"who": "PEMBROKE", "text": "There was an incident at grace."},
    {"who": "PEMBROKE", "text": "I am not going to describe it."}
  ];
  D.dialogue["play-prank-tapes"] = [
    {"who": "DARIUS", "text": "That collar's better than you."},
    {"who": "CHARLIE", "text": "It fits."},
    {"who": "DARIUS", "text": "It doesn't. That's how you know it's good."},
    {"who": "TRIPP", "text": "Mine's comfortable."},
    {"who": "BROOKS", "text": "Comfortable."}
  ];
  D.dialogue["play-prank-board"] = [
    {"who": "PEMBROKE", "text": "Somebody has been at the benefactors."},
    {"who": "PEMBROKE", "text": "In gold leaf. Correctly spelled. That's what worries me."}
  ];
  D.dialogue["play-prank-board-tripp"] = [
    {"cue": "tripp-reads", "note": "Tripp stands in front of the board for a while. He straightens his tie.", "pause": 1800},
    {"who": "TRIPP", "text": "Good lettering."}
  ];
  D.dialogue["play-prank-barrow"] = [
    {"who": "MR. BRIGGS", "text": "Carrow."},
    {"cue": "briggs-looks", "note": "He looks up at Carrow's windows for some time.", "pause": 1200},
    {"who": "MR. BRIGGS", "text": "Right."}
  ];
  D.dialogue["play-steal-cufflinks"] = [
    {"who": "TRIPP", "text": "Those were my grandfather's."},
    {"who": "ELI", "text": "He had good taste."},
    {"cue": "tripp-smiles", "note": "Tripp smiles at him for slightly too long.", "pause": 1200},
    {"who": "TRIPP", "text": "Thank you, Elliot."}
  ];
  D.dialogue["play-steal-leaper-sell"] = [
    {"who": "EMMETT", "text": "Late sixties."},
    {"who": "EMMETT", "text": "He's had it re-chromed."},
    {"who": "EMMETT", "text": "Eighty. Don't tell me where it's from."}
  ];
  D.dialogue["play-steal-leaper-pay"] = [
    {"who": "PEMBROKE", "text": "And somebody has my cat."},
    {"who": "CHARLIE", "text": "You have a cat?"},
    {"who": "PEMBROKE", "text": "Mr. Whitmore."}
  ];
  D.dialogue["play-steal-locker"] = [
    {"who": "FITZ", "text": "Somebody's been in my locker."},
    {"who": "FITZ", "text": "It smells of me."}
  ];
  D.dialogue["play-steal-raj"] = [
    {"who": "RAJ", "text": "A third. And I write it down."},
    {"who": "ELI", "text": "Why write it down?"},
    {"who": "RAJ", "text": "So it's fair."}
  ];
  D.dialogue["play-steal-cup"] = [
    {"who": "ASHBY", "text": "That's the Cup."},
    {"who": "SEBASTIAN", "text": "It's a lamp now."},
    {"who": "ASHBY", "text": "It's going back."},
    {"who": "SEBASTIAN", "text": "With the bulb?"}
  ];
  D.dialogue["play-note-ask"] = [
    {"who": "CHARLIE", "text": "I wrote her friend a note."},
    {"who": "ELI", "text": "Whose friend?"},
    {"who": "CHARLIE", "text": "Vera's. Whichever one. Vera'll know."},
    {"who": "ELI", "text": "Give it to Vera, then."},
    {"who": "CHARLIE", "text": "You give it to Vera. You've got an in."},
    {"who": "ELI", "text": "I've got her number."},
    {"who": "CHARLIE", "text": "That's an in, bro."}
  ];
  D.dialogue["play-note-no"] = [
    {"who": "ELI", "text": "I'm not going in there."},
    {"who": "CHARLIE", "text": "Fine. I'll go."},
    {"cue": "charlie-sits", "note": "He sits down.", "pause": 900},
    {"who": "CHARLIE", "text": "Tomorrow."}
  ];
  D.dialogue["play-note-yes"] = [
    {"who": "ELI", "text": "Where?"},
    {"who": "CHARLIE", "text": "Under her door. Upstairs. The end."},
    {"who": "CHARLIE", "text": "Don't read it."},
    {"who": "ELI", "text": "It's in capitals."},
    {"who": "CHARLIE", "text": "So she knows it's important."}
  ];
  D.dialogue["play-rook-leaves"] = [
    {"who": "MISS ROOK", "text": "Sloane. The house is yours."},
    {"who": "SLOANE", "text": "Yes, Miss Rook."},
    {"who": "MISS ROOK", "text": "Nobody in, nobody out, nobody singing."}
  ];
  D.dialogue["play-rook-back"] = [
    {"who": "SLOANE", "text": "You're early, Miss Rook."},
    {"who": "MISS ROOK", "text": "Mrs. Caldwell cheats."},
    {"who": "SLOANE", "text": "At bridge?"},
    {"who": "MISS ROOK", "text": "At everything. Where's Bursar?"}
  ];
  D.dialogue["play-vera-door"] = [
    {"cue": "the-door", "note": "V. MORETTI on a card. No light under the door. The hook beside it, where a helmet would hang, is empty.", "pause": 1800},
    {"cue": "under", "note": "The note goes under. It doesn't come back out.", "pause": 900}
  ];
  D.dialogue["play-caught-paige"] = [
    {"who": "PAIGE", "text": "Is that a note?"},
    {"cue": "hand", "note": "She holds out her hand. He gives it to her.", "pause": 800},
    {"who": "PAIGE", "text": "'To Vera's friend.'"},
    {"who": "PAIGE", "text": "'I'm Charlie. M3. The loud one.'"},
    {"who": "PAIGE", "text": "'Are you free Saturday. Or ever.'"},
    {"cue": "pen", "note": "She corrects something.", "pause": 900},
    {"who": "PAIGE", "text": "Back stair. Rook's in."}
  ];
  D.dialogue["play-caught-clem"] = [
    {"who": "CLEM", "text": "Oh my God, there's a boy."},
    {"who": "CLEM", "text": "There's a boy, and he's holding a note."},
    {"who": "CLEM", "text": "He's very calm about it."},
    {"who": "ELI", "text": "I'm leaving."},
    {"who": "CLEM", "text": "He's leaving!"}
  ];
  D.dialogue["play-caught-margot"] = [
    {"who": "MARGOT", "text": "North Hall?"},
    {"who": "ELI", "text": "Yeah."},
    {"who": "MARGOT", "text": "They always look like that."},
    {"who": "MARGOT", "text": "Go on. Mind the third stair, it talks."}
  ];
  D.dialogue["play-caught-sloane"] = [
    {"who": "SLOANE", "text": "North Hall."},
    {"who": "ELI", "text": "Just leaving."},
    {"who": "SLOANE", "text": "Ophiuchus. Nine fifty-two. Holding a note."},
    {"who": "SLOANE", "text": "I'll take that. I'll see it gets where it's going."},
    {"who": "SLOANE", "text": "Front door. Walk."}
  ];
  D.dialogue["play-caught-rook"] = [
    {"who": "MISS ROOK", "text": "Mr. Ophiuchus."},
    {"who": "ELI", "text": "Miss Rook."},
    {"who": "MISS ROOK", "text": "North Hall is that way. It hasn't moved since 1912."},
    {"who": "MISS ROOK", "text": "I'll telephone ahead. So they can put the kettle on."}
  ];
  D.dialogue["play-caught-rook-caldwell"] = [
    {"who": "MRS. CALDWELL", "text": "Whitcombe telephoned."},
    {"who": "ELI", "text": "I was returning something."},
    {"who": "MRS. CALDWELL", "text": "You were delivering something. I know Mr. Whitmore's handwriting."},
    {"who": "MRS. CALDWELL", "text": "Bed, Mr. Ophiuchus."}
  ];
  D.dialogue["play-bursar"] = [
    {"who": "MISS ROOK", "text": "Bursar. What is it."},
    {"who": "MISS ROOK", "text": "Is it the Bursar? It's not the Bursar."}
  ];
  D.dialogue["play-bursar-tart"] = [
    {"cue": "bursar-eats", "note": "Bursar eats it with his eyes closed. He has never been so loyal to anybody.", "pause": 1600}
  ];
  D.dialogue["play-note-back"] = [
    {"who": "CHARLIE", "text": "She wrote back."},
    {"who": "ELI", "text": "She wants to know which friend."},
    {"who": "CHARLIE", "text": "That's a yes, bro."},
    {"who": "THEO", "text": "It's a no with handwriting."}
  ];
  D.dialogue["play-note-graded"] = [
    {"who": "CHARLIE", "text": "C-plus."},
    {"who": "ELI", "text": "From who?"},
    {"who": "CHARLIE", "text": "Doesn't matter. It's a pass."}
  ];
  D.dialogue["play-book-open"] = [
    {"who": "ANSEL", "text": "You're in the book."},
    {"who": "ELI", "text": "What book?"},
    {"who": "ANSEL", "text": "Everybody you've raced. Odds. Results."},
    {"who": "ANSEL", "text": "I'm scrupulously fair."},
    {"who": "THEO", "text": "That's the worst thing about him."}
  ];
  D.dialogue["play-book-aria"] = [
    {"who": "ARIA", "text": "'Again.' Fine."},
    {"who": "ARIA", "text": "A hundred. Don't spend it on tape."}
  ];
  D.dialogue["play-book-gemma"] = [
    {"who": "GEMMA", "text": "How many wheels this time?"},
    {"who": "ELI", "text": "Four."},
    {"who": "GEMMA", "text": "Then I owe you a hundred and a rematch on two."}
  ];
  D.dialogue["play-book-theo"] = [
    {"who": "THEO", "text": "Twenty. And my lunch."},
    {"who": "ELI", "text": "What is it?"},
    {"who": "THEO", "text": "Soup. It's in a bag."}
  ];
  D.dialogue["play-book-tripp"] = [
    {"who": "TRIPP", "text": "Two hundred. It's nothing."},
    {"who": "BROOKS", "text": "Nothing."},
    {"who": "TRIPP", "text": "Brooks will write you a check. Brooks?"}
  ];
  D.dialogue["play-book-coralie"] = [
    {"who": "CORALIE", "text": "Fifty! And a sandwich, you look hungry."}
  ];
  D.dialogue["play-book-grant"] = [
    {"who": "GRANT", "text": "A case."},
    {"who": "ELI", "text": "Of what?"},
    {"who": "GRANT", "text": "The good one."}
  ];
  D.dialogue["play-book-alexander"] = [
    {"who": "ALEXANDER", "text": "Did I bet? I bet."},
    {"who": "ALEXANDER", "text": "Three hundred, I think. It's in my other jacket. In Verbier."}
  ];
  D.dialogue["play-book-bianca"] = [
    {"who": "BIANCA", "text": "Two fifty or five hundred."},
    {"who": "BIANCA", "text": "I'll send both. You send one back."}
  ];
  D.dialogue["play-book-scarlett"] = [
    {"who": "SCARLETT", "text": "What would you have bet?"},
    {"who": "ELI", "text": "Nothing."},
    {"who": "SCARLETT", "text": "Good."}
  ];
  D.dialogue["play-book-leonardo"] = [
    {"who": "LEONARDO", "text": "Magnificent. Take it. Take all of it."},
    {"who": "LEONARDO", "text": "Not the car."}
  ];
  D.dialogue["play-book-naomi"] = [
    {"who": "NAOMI", "text": "Two hundred in parts."},
    {"who": "NAOMI", "text": "You'll want the parts."}
  ];
  D.dialogue["play-book-conrad"] = [
    {"who": "CONRAD", "text": "Better."}
  ];
  D.dialogue["play-book-rivalry"] = [
    {"who": "TRIPP", "text": "Three hundred. It's nothing."},
    {"who": "BROOKS", "text": "Nothing."},
    {"who": "FITZ", "text": "Mine's in the Aston. Somewhere."}
  ];
  D.dialogue["play-dobbs"] = [
    {"who": "MR. DOBBS", "text": "Evening, Mr. Ophiuchus."},
    {"who": "MR. DOBBS", "text": "I'll be right behind you. At thirty-five."}
  ];
  D.dialogue["play-dobbs-lost"] = [
    {"who": "MR. DOBBS", "text": "Good night, then."},
    {"who": "MR. DOBBS", "text": "I'll tell Mr. Briggs it was a deer."}
  ];
  D.dialogue["play-dobbs-caught"] = [
    {"who": "MR. DOBBS", "text": "Thirty-five, Mr. Ophiuchus."},
    {"who": "MR. DOBBS", "text": "It's enough, if you know the road."}
  ];
  D.dialogue["play-style-altair-good"] = [
    {"who": "DOORMAN", "text": "Evening."}
  ];
  D.dialogue["play-style-altair-bad"] = [
    {"who": "DOORMAN", "text": "You can leave it there. Or there."}
  ];
  D.dialogue["play-style-solarium-good"] = [
    {"who": "TESS", "text": "Bay four. Perfect."}
  ];
  D.dialogue["play-style-solarium-bad"] = [
    {"who": "TESS", "text": "That's two bays. It's fine. It's eight dollars a bay."}
  ];
  D.dialogue["play-style-vineyard-good"] = [
    {"who": "GRANT", "text": "Good."}
  ];
  D.dialogue["play-style-vineyard-bad"] = [
    {"who": "GRANT", "text": "Gravel's raked."}
  ];
  D.dialogue["play-style-beaumont-good"] = [
    {"who": "VALET", "text": "Very good, sir."}
  ];
  D.dialogue["play-style-beaumont-bad"] = [
    {"who": "VALET", "text": "I'll straighten it, sir."}
  ];
  D.dialogue["play-style-orpheus-good"] = [
    {"who": "SCARLETT", "text": "Quiet."}
  ];
  D.dialogue["play-style-orpheus-bad"] = [
    {"who": "SCARLETT", "text": "I heard you from Union Street."}
  ];
  D.dialogue["play-style-garage-good"] = [
    {"who": "NAOMI", "text": "Square. Thank you."}
  ];
  D.dialogue["play-style-garage-bad"] = [
    {"who": "NAOMI", "text": "You hit my cone. It was the only cone."}
  ];
  D.dialogue["play-style-elysium-good"] = [
    {"who": "IMOGEN", "text": "You're on the list. Obviously."}
  ];
  D.dialogue["play-style-elysium-bad"] = [
    {"who": "IMOGEN", "text": "You're on the list. Regrettably."}
  ];

  D.texts["play-fri-house"] = [
    {"from": "charlie", "text": "CALDWELL SAYS HOUSE TIME", "delay": 900},
    {"from": "charlie", "text": "SHE SAID IT TO THE BACK OF MY HEAD", "delay": 1800},
    {"from": "charlie", "text": "WHERE ARE YOU", "delay": 1400}
  ];
  D.texts["play-darius-sixthirty"] = [
    {"from": "darius", "text": "Six thirty. Your room.", "delay": 900},
    {"from": "darius", "text": "I'm bringing the studs. Don't touch the shirt.", "delay": 2000}
  ];
  D.texts["play-sun-lastcall"] = [
    {"from": "charlie", "text": "TRIPP IS HERE", "delay": 800},
    {"from": "charlie", "text": "HE BROUGHT A CLIPBOARD", "delay": 1600},
    {"from": "charlie", "text": "WHY DOES HE HAVE A CLIPBOARD", "delay": 1800}
  ];
  D.texts["play-adrian-owes"] = [
    {"from": "adrian", "text": "still thinking about that pizza", "delay": 900},
    {"from": "adrian", "text": "i owe you one", "delay": 1600},
    {"from": "adrian", "text": "say the word and i stand behind you. i'm very wide", "delay": 2200}
  ];
  D.texts["play-vera-again"] = [
    {"from": "vera", "text": "again", "delay": 900}
  ];
  D.texts["play-ansel-odds"] = [
    {"from": "ansel", "text": "I've shortened your odds.", "delay": 900},
    {"from": "ansel", "text": "Don't thank me. It's math.", "delay": 1800}
  ];
  D.texts["play-book-thirteen"] = [
    {"from": "unknown", "text": "see you in october, serpentarius.", "delay": 1400}
  ];
  D.texts["play-photo-1"] = [
    {"from": "charlie", "text": "IT'S A CLOCK", "delay": 1500}
  ];
  D.texts["play-photo-2"] = [
    {"from": "theo", "text": "frame it", "delay": 1500}
  ];
  D.texts["play-photo-3"] = [
    {"from": "theo", "text": "thats my window", "delay": 1500}
  ];
  D.texts["play-photo-4"] = [
    {"from": "julian", "text": "i know that door. they know me there", "delay": 1500}
  ];
  D.texts["play-photo-5"] = [
    {"from": "charlie", "text": "IS THAT THE PIER. IS ARIA THERE. IS HER FRIEND THERE", "delay": 1500}
  ];
  D.texts["play-photo-6"] = [
    {"from": "theo", "text": "the red one is marcuss dont tell him you took that", "delay": 1500}
  ];
  D.texts["play-photo-7"] = [
    {"from": "vera", "text": "you stopped", "delay": 1500}
  ];
  D.texts["play-photo-8"] = [
    {"from": "charlie", "text": "WHOSE HOUSE IS THAT", "delay": 1500}
  ];
  D.texts["play-photo-9"] = [
    {"from": "julian", "text": "i once picked grapes. in spain. with a duchess", "delay": 1500}
  ];
  D.texts["play-photo-10"] = [
    {"from": "darius", "text": "Nice house. Wrong tie.", "delay": 1500}
  ];
  D.texts["play-photo-11"] = [
    {"from": "theo", "text": "is that your car on a lift or a lift with your car on it", "delay": 1500}
  ];
  D.texts["play-photo-12"] = [
    {"from": "charlie", "text": "WHERE IS THAT. IS THERE FOOD", "delay": 1500}
  ];

  D.barks = Object.assign(D.barks || {}, {"play-greet-crew": [{"who": "CHARLIE", "text": "Did she text you? Check."}, {"who": "JULIAN", "text": "There he is. I was just telling them about you. Not the true parts."}, {"who": "SEBASTIAN", "text": "Eli. Get me a water. You're up."}, {"who": "DARIUS", "text": "Your collar's under. Both sides."}, {"who": "THEO", "text": "I've had an idea. You won't like it."}, {"who": "WES", "text": "Air-cooled. Respect. I'd still take the Mustang.", "min": 1}, {"who": "EMMETT", "text": "Three-two?"}, {"who": "NICO", "text": "I did the pass in four eleven. Roughly. Ish."}, {"who": "SEBASTIAN", "text": "We were just saying good things about you. I was lying down for it.", "min": 2}, {"who": "WES", "text": "Nobody touches the 911 guy.", "min": 3}, {"who": "CHARLIE", "text": "Oh. You.", "max": -1}, {"who": "DARIUS", "text": "I can't be seen with you. It's not personal. It's the shoes.", "max": -1}, {"who": "THEO", "text": "Charlie's not speaking to you. He told me to tell you, loudly.", "max": -2}], "play-greet-carrow": [{"who": "TRIPP", "text": "Elliot. No, good. Carry on."}, {"who": "BROOKS", "text": "Elliot."}, {"who": "HOLLIS", "text": "My father knows the man who sold you that car. Sold, I think. Gave."}, {"who": "FITZ", "text": "Have you seen my hair? Today, I mean."}, {"who": "ASHBY", "text": "I'm watching you, Ophiuchus. Not in a strange way."}, {"who": "TRIPP", "text": "Elliot. We should have you over. Not tonight.", "min": 1}, {"who": "TRIPP", "text": "Ophiuchus.", "min": 2}, {"who": "BROOKS", "text": "Ophiuchus. Tripp says Ophiuchus now.", "min": 2}, {"who": "TRIPP", "text": "Eli— Elliot. Elliot.", "min": 3}, {"who": "HOLLIS", "text": "I'd tell my father about you, but he'd want to meet you.", "max": -1}, {"who": "TRIPP", "text": "Elliot. I'd stand somewhere else.", "max": -2}, {"who": "BROOKS", "text": "Somewhere else.", "max": -2}], "play-greet-staff": [{"who": "MRS. CALDWELL", "text": "Mr. Ophiuchus."}, {"who": "MR. HARGREAVES", "text": "Ophiuchus. Walking. Good. Keep doing it."}, {"who": "FINCH", "text": "Less."}, {"who": "COACH DONNELLY", "text": "You run like you've been chased. Good."}, {"who": "FATHER BENEDICT", "text": "Afternoon. I've seen nothing all day. It's restful."}, {"who": "MR. BRIGGS", "text": "Mind the grass. It's had a week."}, {"who": "PEMBROKE", "text": "Ah. The new boy. Still."}, {"who": "SINCLAIR", "text": "Mr. Ophiuchus. A thousand words."}, {"who": "MR. THACKERAY", "text": "Ophiuchus. Your eyebrows are still on. Well done."}, {"who": "MRS. CALDWELL", "text": "Mr. Ophiuchus. You're dressed. I'm surprised and pleased.", "min": 2}, {"who": "PEMBROKE", "text": "Ophiuchus. I hear promising things. I'm wary of them.", "min": 2}, {"who": "MRS. CALDWELL", "text": "Mr. Ophiuchus. I have my eye on you. Both of them.", "max": -1}, {"who": "PEMBROKE", "text": "Ophiuchus. I have your file open. Constantly.", "max": -2}], "play-greet-scholarship": [{"who": "ANNIE", "text": "Tray's there. You can carry it, it's light."}, {"who": "SIMON", "text": "My uncle says your lamps were on at three."}, {"who": "NEIL", "text": "You're the one with the old Porsche. The one who says thank you.", "min": 1}, {"who": "ANNIE", "text": "I saved you the end of the tart. Don't tell Carrow.", "min": 2}, {"who": "SIMON", "text": "The wicket's off the latch tonight. I didn't say that.", "min": 2}, {"who": "NEIL", "text": "Do you want your change, or do you want me to keep it like Fitz does?", "max": -1}, {"who": "ANNIE", "text": "Someone's tipped me again. Two dollars. I'm framing it.", "max": -1}], "play-greet-riders": [{"who": "MARCUS", "text": "Don't lean on it."}, {"who": "GEMMA", "text": "You came back. People don't.", "min": 1}, {"who": "DOORMAN", "text": "Full.", "max": 0}, {"who": "DOORMAN", "text": "In.", "min": 2}, {"who": "MARCUS", "text": "You can lean on it.", "min": 2}, {"who": "GEMMA", "text": "He rides. Tell them he rides.", "min": 2}, {"who": "MARCUS", "text": "Car guy.", "max": -2}], "play-greet-altair": [{"who": "DOORMAN", "text": "Evening."}, {"who": "ARIA", "text": "'Again.'"}, {"who": "ARIA", "text": "Vera's.", "max": 0}, {"who": "CORALIE", "text": "You're here! Did you eat?", "min": 1}, {"who": "BIANCA", "text": "You came. I'm still deciding whether I'm pleased.", "min": 1}, {"who": "LEONARDO", "text": "The boy with the tape deck! Magnificent!", "min": 2}, {"who": "ARIA", "text": "One of ours.", "min": 3}, {"who": "ALEXANDER", "text": "Whose are you? Sorry. Who are you? No, whose.", "max": -1}, {"who": "DOORMAN", "text": "Is it supposed to make that noise?", "max": -2}], "play-students": [{"who": "HOLLIS", "text": "He's selling the boat. It was a hundred-footer. He's devastated. He has another one."}, {"who": "PARKER", "text": "I've given him two minutes. He's had three."}, {"who": "CYRUS", "text": "Lunch was tragic. The fish knew."}, {"who": "MAX", "text": "I'm smoking, but in my mind."}, {"who": "LOUIS", "text": "The roads here are so straight. Nobody has to try."}, {"who": "JASPER", "text": "Elliot Marsh got a car for his birthday. A Lexus. On purpose."}, {"who": "RHYS", "text": "Teddy, go and ask Briggs for the quad stretcher."}, {"who": "TEDDY", "text": "What's the quad stretcher?"}, {"who": "FORD", "text": "I bet him my Ferrari. It's my father's Ferrari. He'll understand."}, {"who": "RAJ", "text": "Ford owes me a Ferrari and a sweater."}, {"who": "ANSEL", "text": "Even money he's late. Fair price. I hate it."}, {"who": "HENRY", "text": "Wake me for dinner. Or don't. I'll know."}, {"who": "MILES", "text": "Girls like a man who knows wine. I knew a wine once."}, {"who": "OWEN", "text": "It's 'whom'. Sorry. It's 'whom'."}, {"who": "HUGO", "text": "My girlfriend's in Connecticut. It's three hours later there. She's asleep. I'm loyal."}, {"who": "BRAM", "text": "Don't look at the camera. You're doing it again."}, {"who": "TOBY", "text": "Caldwell's early on Fridays. Four minutes a room."}, {"who": "ELLIOT", "text": "Hi. I'm Elliot. Not you. Me."}, {"who": "GUS", "text": "Is anything due? Don't tell me. Tell me later."}, {"who": "TUCKER", "text": "Is Miss Sinclair still in Room 12? I need to ask a question about a comma."}, {"who": "PIERCE", "text": "Is Tripp in that corridor? Which one? Both?"}], "play-whitcombe": [{"who": "PAIGE", "text": "Is that a Porsche or is it a Volkswagen? I can never tell the old ones."}, {"who": "CLEM", "text": "Margot, there's a North Hall boy looking at the sundial."}, {"who": "MARGOT", "text": "Let him. It's the only thing here that tells the time properly."}, {"who": "SLOANE", "text": "Lawn's closed at nine. It's on the board."}, {"who": "HATTIE", "text": "Lights out in ten, ladies. Lights out means out."}, {"who": "CLEM", "text": "Is Fitz's car covered in paper? I love it.", "kit": "aston"}, {"who": "PAIGE", "text": "Your friend Charlie can't spell Saturday.", "at": "sat"}, {"who": "MARGOT", "text": "Daddy says the Kingsleys only paid half. Somebody's fixed the board.", "kit": "board"}], "play-staffroom": [{"who": "MR. HARGREAVES", "text": "I gave them a proof. They gave me an excuse. Theirs was longer."}, {"who": "MR. THACKERAY", "text": "He asked me what a mole was. I said I'd tell him when he's older."}, {"who": "MR. FENNIMORE", "text": "I sold one in 1979. A dentist. He's dead now. The painting's fine."}, {"who": "COACH DONNELLY", "text": "Laps. The answer's always laps."}, {"who": "SINCLAIR", "text": "He wrote 'irregardless'. In ink."}, {"who": "MRS. CALDWELL", "text": "Nineteen years. I've had every excuse twice. I'm waiting for a new one."}, {"who": "PEMBROKE", "text": "The Kingsleys have offered a fountain. I'm considering where it would least offend."}], "play-taunt": [{"who": "TRIPP", "text": "Elliot. Is that blazer yours, or is it the school's?"}, {"who": "BROOKS", "text": "The school's."}, {"who": "HOLLIS", "text": "Nice car. Does it come in new?"}, {"who": "FITZ", "text": "He's looking at my hair. Everybody saw that."}, {"who": "TRIPP", "text": "No, it's brave. Driving that. Here."}, {"who": "BROOKS", "text": "Brave."}, {"who": "HOLLIS", "text": "My father's driver has a 911. He uses it for errands."}, {"who": "TRIPP", "text": "We'd have you over, Elliot, but it's a small table. Twenty."}], "play-fight": [{"who": "CHARLIE", "text": "Get him! Get the— not his face, his face is fine!"}, {"who": "WES", "text": "Hedge! Put him in the hedge!"}, {"who": "BROOKS", "text": "I'm winning. Am I winning?"}, {"who": "HOLLIS", "text": "Not the blazer! The blazer's from London!"}, {"who": "FITZ", "text": "Not the hair. Anything but the— okay, the hair."}, {"who": "BROOKS", "text": "I slipped. On the grass. It's wet.", "after": "lost"}, {"who": "HOLLIS", "text": "My father will hear about this. From me. Eventually.", "after": "lost"}, {"who": "FITZ", "text": "Is it bad? Tell me it's not bad.", "after": "lost"}, {"who": "TRIPP", "text": "Good. Everyone's had some exercise.", "after": "lost"}, {"who": "JULIAN", "text": "That was nothing. I once fought a waiter in Cabo. He apologized.", "after": "won"}, {"who": "SEBASTIAN", "text": "I saw all of it. From here. Lying down.", "after": "won"}, {"who": "BROOKS", "text": "Shake? No? Okay.", "after": "won"}], "play-prank": [{"who": "TRIPP", "text": "Someone has put a card on my car. With my number. And a price. Low.", "kit": "owner"}, {"who": "BROOKS", "text": "Low.", "kit": "owner"}, {"who": "ASHBY", "text": "Something has died in the vent. Something rich.", "kit": "stink"}, {"who": "CYRUS", "text": "Carrow smells tragic. Finally.", "kit": "stink"}, {"who": "BROOKS", "text": "It's my kit. My kit is angry with me.", "kit": "itch"}, {"who": "FITZ", "text": "My blazer's itchy. Is it the wool? It's never the wool.", "kit": "itch"}, {"who": "NATE", "text": "For what we are about to receive.", "kit": "cushion"}, {"who": "TUCKER", "text": "She said thank you to him. She said thank you.", "kit": "cushion"}, {"who": "MR. BRIGGS", "text": "That alarm. Again. That's a German alarm.", "kit": "alarm"}, {"who": "FITZ", "text": "Who's touching my car? Somebody's touching my car!", "kit": "alarm"}, {"who": "CHARLIE", "text": "Why am I comfortable? Why do I look rich?", "kit": "tapes"}, {"who": "BROOKS", "text": "It cleared. Tripp says it cleared.", "kit": "board"}, {"who": "WES", "text": "Hey Fitz. What's it got? Under the hood?", "kit": "aston"}, {"who": "FITZ", "text": "It's a V8. Four point three. Thank you for asking. Who else wants to ask?", "kit": "aston"}], "play-theft": [{"who": "ASHBY", "text": "Has anybody seen a book? Small. Everything's in it.", "thing": "notebook"}, {"who": "ASHBY", "text": "If anyone finds a book, don't read it. Especially Tuesday.", "thing": "notebook"}, {"who": "ASHBY", "text": "My keys. I had them on a ring. The ring's still here.", "thing": "keys"}, {"who": "TRIPP", "text": "My cufflinks are gone. Odd. They're not worth anything. To anyone else.", "thing": "cufflinks"}, {"who": "DASH", "text": "Somebody's got the Cup in the common room. It's a lamp.", "thing": "cup"}, {"who": "COACH DONNELLY", "text": "Whoever has the Cup, it goes back. Then laps.", "thing": "cup"}, {"who": "PEMBROKE", "text": "My bonnet is bare.", "thing": "leaper"}, {"who": "HOLLIS", "text": "Somebody's been through my locker. They left the money. Insulting.", "thing": "locker"}, {"who": "MRS. CALDWELL", "text": "Somebody's had the tart. It was going to the masters.", "thing": "tart"}], "play-caught": [{"who": "ASHBY", "text": "You're in Chemistry, Ophiuchus. In theory.", "at": "truant"}, {"who": "ASHBY", "text": "Name. I know your name. I'm writing it anyway.", "at": "truant"}, {"who": "MR. HARGREAVES", "text": "Shouldn't you be in a room?", "at": "truant"}, {"who": "MR. BRIGGS", "text": "Nope.", "at": "night"}, {"who": "MR. BRIGGS", "text": "Back the way you came. It's still there.", "at": "night"}, {"who": "MRS. CALDWELL", "text": "Bed, Mr. Ophiuchus. It's the rectangle in your room.", "at": "night"}, {"who": "COACH DONNELLY", "text": "Running! Good! Wrong way!"}, {"who": "FINCH", "text": "Out."}, {"who": "PEMBROKE", "text": "Ophiuchus. You're somewhere. Go elsewhere."}, {"who": "SLOANE", "text": "North Hall's that way. You can see it from here.", "at": "whitcombe"}, {"who": "MISS ROOK", "text": "Wrong house, Mr. Ophiuchus.", "at": "whitcombe"}, {"who": "HATTIE", "text": "Boy on the corridor! Boy on the corridor!", "at": "whitcombe"}, {"who": "MR. DOBBS", "text": "Evening, Mr. Ophiuchus. Lovely night for being in bed.", "at": "night"}], "play-detention": [{"who": "ASHBY", "text": "No talking."}, {"who": "PIERCE", "text": "Is Tripp coming in here? He's not, is he?"}, {"who": "KIP", "text": "Sorry. Sorry, that was my chair. Sorry, chair."}, {"who": "ASHBY", "text": "I can hear you thinking, Ophiuchus."}], "play-altair-crowd": [{"who": "ALEXANDER", "text": "We were in Gstaad. Or Aspen. One of the cold ones."}, {"who": "BIANCA", "text": "I'll have the champagne. Or the other champagne."}, {"who": "LEONARDO", "text": "Tonight I buy everyone a drink! Tomorrow I buy a boat!"}, {"who": "CORALIE", "text": "You guys. You guys. Okay, I forgot."}, {"who": "THE GUEST", "text": "Darling, is that boy staff? He's holding my keys."}, {"who": "DOORMAN", "text": "Coats to the left. Opinions to the right."}, {"who": "MR. BEAUMONT", "text": "Lovely view. My wife owns it."}], "play-siberia-crowd": [{"who": "MARCUS", "text": "Red one's mine. Red one is always mine."}, {"who": "GEMMA", "text": "He took the R1 out in the rain. Nobody tell his mother."}, {"who": "DJ", "text": "Four more bars. Three. There."}, {"who": "MARCUS", "text": "Car guys stand by the wall. It's not a rule. It's a habit."}], "play-coast": [{"who": "TESS", "text": "Bays are eight dollars. The shade is ten."}, {"who": "GRANT", "text": "Rain on Tuesday. Good for the grapes."}, {"who": "NAOMI", "text": "Don't touch the lift. The lift is mine."}, {"who": "ALEXANDER", "text": "This is the vineyard? I thought it was bigger. I was thinking of ours."}], "play-dusk": [{"who": "JULIAN", "text": "Golden hour. Everybody looks rich. Even Charlie.", "at": "dusk"}, {"who": "CHARLIE", "text": "Darius says six thirty. He said it like a man holding studs.", "at": "dusk"}, {"who": "THEO", "text": "The light does this for twenty minutes. Then the redwoods take it back.", "at": "dusk"}, {"who": "FATHER BENEDICT", "text": "Evensong at six. You'll hear it from anywhere. That's rather the idea.", "at": "dusk"}, {"who": "MR. BRIGGS", "text": "Lamps at quarter past. Don't lean on them. They're older than you.", "at": "dusk"}, {"who": "MR. DOBBS", "text": "Lovely evening. Somebody will ruin it. Not you, I hope.", "at": "dusk"}, {"who": "ANSEL", "text": "Two to one the lamps beat the chapel bell. Taking money. Not yours, you're too lucky.", "at": "dusk"}, {"who": "MARGOT", "text": "The chapel sounds lovely from out here. From inside it's mostly breathing.", "at": "dusk"}, {"who": "HUGO", "text": "It's night in Connecticut now. She's asleep. I'm still loyal. Nobody's checking.", "at": "dusk"}, {"who": "HOLLIS", "text": "Supper's cold on Saturdays. It's a tradition. Nobody remembers whose.", "at": "dusk"}], "play-chem-drone": [{"who": "MR. THACKERAY", "text": "Sodium burns orange. Like every streetlight, and about as interesting."}, {"who": "MR. THACKERAY", "text": "Copper burns green. Like envy. Like Carrow."}, {"who": "MR. THACKERAY", "text": "Potassium is lilac. Nobody ever asks about potassium."}, {"who": "MR. THACKERAY", "text": "If it fizzes, step back. If it sings, leave."}, {"who": "MR. THACKERAY", "text": "Twenty-two years. My eyebrows have grown back twice."}, {"who": "MR. THACKERAY", "text": "Write that down. Mr. Ashby, not all of it."}, {"who": "MR. THACKERAY", "text": "Lithium is crimson. The color of a Regent who's been told no."}, {"who": "MR. THACKERAY", "text": "This is on Monday's quiz. It's on every quiz."}], "play-chem-board": [{"who": "MR. THACKERAY", "text": "I'll write it slowly."}, {"who": "MR. THACKERAY", "text": "Copy this. Don't improve it."}, {"who": "MR. THACKERAY", "text": "Eyes on the board. Mine are."}], "play-chem-check": [{"who": "MR. THACKERAY", "text": "Mr. Lindqvist. Your phone is not a reagent."}, {"who": "MR. THACKERAY", "text": "Miss Kendrick. Correct. Don't look so pleased."}, {"who": "MR. THACKERAY", "text": "Mr. Calloway. That isn't a flask. That's a vase."}, {"who": "MR. THACKERAY", "text": "Mr. Ashby. Yes, you're right. Stop telling people."}, {"who": "MR. THACKERAY", "text": "Mr. Park. Put that down. Whatever it is."}], "play-chem-crawl": [{"who": "PAIGE", "text": "Are you on the floor on purpose?"}, {"who": "HUGO", "text": "No, babe. Nothing. A boy is crawling."}, {"who": "WES", "text": "Respect. Whatever this is."}, {"who": "ASHBY", "text": "Should I be writing this down?"}], "play-chem-ashby": [{"who": "ASHBY", "text": "Sir. Ophiuchus is out of his—"}, {"who": "MR. THACKERAY", "text": "Mr. Ashby, nobody likes a commentary."}], "play-chem-knock": [{"who": "MR. THACKERAY", "text": "Who broke something?"}, {"who": "MR. THACKERAY", "text": "Glass doesn't break itself. Usually."}], "play-chem-bottle": [{"who": "WES", "text": "Is that nitrous? Can I hold it?"}, {"who": "PAIGE", "text": "That's for whipped cream."}, {"who": "HUGO", "text": "Babe, I'll call you back."}]});
  D.playWords = {"prompts": {"turnIn": "Turn in (lights out at ten)", "letTimePass": "Let the afternoon go", "letEveningPass": "Let the evening go", "notNow": "Not now. Caldwell's on the stairs.", "notNowRook": "Not now. Miss Rook's in the hall.", "freeUntil": "Free until {time}", "orEnd": "or: {place}", "classStart": "Sit down · {class}", "extraCredit": "Extra credit · {class}", "leaveClass": "Esc · leave (no medal)", "squareUp": "Q · square up", "humiliate": "E · {move}", "placeKit": "E · {kit}", "take": "E · take {thing}", "photo": "E · take the picture", "style": "Arrived in style", "styleBad": "Arrived", "demerit": "Demerit", "demerits": "Demerits: {n}", "medal": {"bronze": "Bronze", "silver": "Silver", "gold": "Gold"}}, "humiliations": {"wedgie": "Wedgie", "hedge": "Into the hedge", "pond": "Into the pond", "noogie": "Noogie"}, "locked": {"library": "Locked. It's a library, not a hotel.", "library_sat": "Saturday. Out.", "room12": "Locked. Miss Sinclair has gone home, in a much better car.", "room10": "Locked. It smells faintly of eyebrows.", "longroom": "Locked. The honor boards are sleeping.", "carrow": "Carrow House. Regents only, it says, in nobody's handwriting.", "carrow_dusk": "Locked. Somebody upstairs is admiring himself.", "pembroke": "Pembroke's office. The door says HEADMASTER. So does the silence.", "masters": "Masters' common room. Laughter, then none.", "athletic": "Locked. The trophies can't be trusted alone.", "main_front": "Locked. Use the quad door. Everybody does.", "whitcombe": "Whitcombe House. Not for you. Not at this hour.", "northhall_dusk": "Mrs. Caldwell is at the door with a card. Go in when you're ready.", "prep_room": "Mr. Thackeray's prep room. The key is somewhere.", "lodge": "The Lodge. Mr. Dobbs is reading."}, "periods": [["15:30", "15:45", "Break"], ["15:45", "16:30", "Chemistry · Room 10"], ["16:30", "17:15", "Art · the Long Room"], ["17:15", "18:00", "Games · the gym"], ["18:00", "18:45", "Dinner · the Great Hall"], ["18:45", "19:30", "Free"], ["19:30", "21:00", "Prep · the Long Room"], ["21:00", "21:30", "Free"], ["21:30", "22:00", "House time"], ["22:00", "22:30", "Lights out"]], "phone": {"menu": ["Messages", "Contacts", "Camera", "My Pictures", "Map", "Go to", "The Book", "Pockets", "Favors", "Marks", "Records", "Save game"], "camera": "Camera", "saved": "Saved to My Pictures", "file": "PIC{n:04}.JPG", "pictures": "My Pictures", "picturesCount": "{n} of 12", "map": "Map", "mapTitle": "PORT AURELIA AND THE NORTH BAY · 1998", "directions": "Directions to: {place}", "directionsTime": "Total Est. Time: {min} minutes", "book": "The Book", "bookRow": "{name} · {won}-{lost} · rematch", "bookBlank": "—", "pockets": "Pockets", "pocketsEmpty": "Lint. A Summit Gas receipt.", "records": "Records", "recordsRows": ["Cash", "Demerits", "Races", "Medals", "The Book", "Marks", "Pictures", "Favors"], "freeNote": "Free until {time}"}, "repTiers": {"crew": ["That guy", "Theo's roommate", "The new one", "Ours", "One of us", "The one with the 911"], "carrow": ["A problem", "Elliot", "Elliot", "Elliot, actually", "Ophiuchus", "Eli"], "staff": ["Known to us", "Mr. Ophiuchus", "The new boy", "Mr. Ophiuchus", "Promising", "A credit to the house"], "scholarship": ["One of them", "Another one", "New", "All right", "Decent", "Not like them"], "riders": ["Car guy", "Aria's", "Who?", "Gemma's friend", "Rides", "Family"], "altair": ["Whose is he?", "The tape deck", "Vera's", "Aria's", "Fun", "One of ours"]}, "repNames": {"crew": "The crew", "carrow": "Carrow", "staff": "Staff", "scholarship": "Scholarship", "riders": "Riders", "altair": "Altair"}, "kits": {"owner": "One careful owner (card)", "stink": "Stink bomb", "itch": "Itching powder", "cushion": "Whoopee cushion", "alarm": "A lean on the car", "tapes": "Name tapes and a needle", "board": "Gold paint", "aston": "Sticky notes", "barrow": "Briggs's barrow"}, "things": {"notebook": "Ashby's notebook", "keys": "The prefect's keys", "cufflinks": "Cufflinks (not yours)", "cup": "The Regents Cup", "leaper": "A silver cat", "locker": "Locker money", "tart": "Treacle tart", "sterling": "Sterling 2003 (not for drinking)", "portrait": "Fitz, in pencil"}, "fitzNotes": "ASK ME ABOUT MY CAR", "ownerCard": "FOR SALE · $400 · one careful owner", "boardBefore": "THE KINGSLEY FAMILY, 1998", "boardAfter": "THE KINGSLEY FAMILY, 1998 (CHECK CLEARED 2001)", "charlieNote": "TO VERAS FRIEND. YOU DONT KNOW ME BUT IM CHARLIE. M3. 207. THE LOUD ONE. ARE YOU FREE SATTURDAY OR EVER. CHARLIE W.", "noteReply": "which friend", "noteGrade": "C+  Saturday has one T.", "ashbyBook": ["Mon. Fitz: hair. Again.", "Mon. Kingsley said good morning. To me? Check.", "Tues. Brooks: a laugh, late.", "Tues. Whitmore: language, in the lobby, at volume.", "Wed. Ophiuchus. New. With the DMV.", "Wed. Kingsley: nothing. Kingsley is always nothing. Admirable.", "Thurs. Park: wet.", "Fri. Ophiuchus: fisticuffs?", "Fri. Kingsley looked at me in the lobby. Possibly at the mirror."], "play-english": {"word": [{"text": "Most people think they choose. Mostly they ___ themselves.", "right": "repeat", "pompous": "replicate", "wrong": "repeal", "charlie": "text", "yes": "Good.", "pompous_note": "Too many letters.", "no": "That's Congress.", "charlie_note": "That's Mr. Whitmore's."}, {"text": "A man drives the way he ___.", "right": "is", "pompous": "comports himself", "wrong": "isn't", "charlie": "parks", "yes": "Yes.", "pompous_note": "Nobody comports.", "no": "Then how does he drive?", "charlie_note": "Is that Charlie again?"}, {"text": "Character is what you do when nobody is ___.", "right": "watching", "pompous": "observing one's conduct", "wrong": "washing", "charlie": "texting back", "yes": "Yes.", "pompous_note": "Somebody's being paid by the word.", "no": "No.", "charlie_note": "Ah."}, {"text": "Destiny sounds bigger than it is. Usually it's a ___.", "right": "habit", "pompous": "predilection", "wrong": "rabbit", "charlie": "girl", "yes": "Good.", "pompous_note": "Show-off.", "no": "Mr. Ophiuchus.", "charlie_note": "Mr. Whitmore's essay. Not yours."}, {"text": "The rich call it destiny. Everyone else calls it ___.", "right": "money", "pompous": "pecuniary advantage", "wrong": "Monday", "charlie": "Tripp", "yes": "Careful. Good.", "pompous_note": "Say money. It's shorter and ruder.", "no": "No.", "charlie_note": "Not in writing."}, {"text": "His father had the same temper and a bigger ___.", "right": "boat", "pompous": "maritime vessel", "wrong": "goat", "charlie": "girlfriend", "yes": "Yes. That's the essay, really.", "pompous_note": "It's a boat. Let it be a boat.", "no": "Perhaps at a different school.", "charlie_note": "Mr. Whitmore."}], "cut": [{"text": "I actually think character is destiny.", "dead": 1, "yes": "'Actually' is a boy clearing his throat."}, {"text": "It is really a question of habit.", "dead": 2, "yes": "Shorter."}, {"text": "Honestly, nobody is surprised by themselves.", "dead": 0, "yes": "Never tell me you're being honest. It worries me."}, {"text": "Destiny is basically a habit with a budget.", "dead": 2, "yes": "Good. Now it sounds like you meant it."}], "line": [{"text": "Most people think they choose. Mostly they repeat themselves.", "options": ["Destiny is a big word for a small thing we keep doing.", "In conclusion, character is destiny, as this essay has shown.", "Character is destiny, until somebody changes lanes."], "yes": "Yes. Stop there.", "no": "Not that. You're showing me your car."}, {"text": "Now the first sentence, since you know the last.", "options": ["Nobody I know has ever surprised themselves.", "Since the dawn of time, man has asked whether character is destiny.", "Is character destiny? Let's find out!"], "yes": "Good. Now it's yours.", "no": "No. The dawn of time had other things on."}, {"text": "The rich call it destiny. Everyone else calls it money.", "options": ["Either way, somebody else is paying.", "This raises important questions about fate in our modern society.", "Money can't buy character, but it can lease one."], "yes": "Short. Good.", "no": "Shorter, Mr. Ophiuchus."}], "ask": ["Not that one.", "Two of those are words.", "That one's Mr. Whitmore's.", "The shortest one that's true."], "late": ["I'll choose, then. As usual.", "Time. I'll take that as a no."]}, "play-chem": {"title": "Chemistry", "hint": "Mr. Thackeray. Theo has a plan for the prep room.", "plan": "Theo has a plan", "objective": {"key": "The prep-room key · the hook by Mr. Thackeray’s desk", "door": "The prep room · the door at the back of Room 10", "bottle": "The nitrous · the shelf in the prep room", "back": "Back to your place at the bench before the bell · or out of the door", "seat": "Your place, at the back bench"}, "tip": "<b>C</b>Crouch behind the benches · move when his back is turned", "prompt": {"fizz": "Nod to Theo · the fizz", "knock": "Knock the beaker over", "key": "Take the key", "door": "Unlock the prep room", "locked": "The prep room · locked", "bottle": "Take the nitrous", "donot": "Take the box marked DO NOT", "sheet": "Copy Monday’s answers"}, "thought": {"key": "A brass key on a wooden fob. PREP, in his handwriting. Underlined.", "door": "The prep room. It smells like a matchbook.", "bottle": "N2O · CATERING GRADE · FOR CREAM. Bigger than Theo said.", "bag": "It goes in my bag. My bag was not built for this.", "donot": "A box in his hand: DO NOT. Under it, in Theo’s: DO.", "sheet": "Monday’s quiz, with the answers. Most of them are sodium.", "locked": "Locked. The key’s on the hook by his desk.", "fizzUsed": "Theo has used his fizz. He looks proud of it.", "lost": "He's put it back on the shelf. He didn't ask why. That's worse."}, "grade": {"clean": "Clean", "seen": "Seen", "out": "Thrown out, with it", "door": "Walked out with it", "bell": "Saved by the bell", "failed": "Empty-handed"}, "clock": "The bell · 4:30", "got": "Nitrous · six shots · N in a race"}, "play-art": {"laughs": ["Charlie laughs. Fitz turns to look.", "Somebody laughs at the back. Fitz moves his chin.", "Bram laughs behind his camera. Fitz adjusts."], "notes": {"pomegranate": {"good": "MR. FENNIMORE: \"A pomegranate. Unmistakably.\"", "ok": "Mr. Fennimore says it is \"a fruit\", generously.", "bad": "Mr. Fennimore asks what it was before."}, "founder": {"good": "The founder looks as disappointed as he does in bronze.", "ok": "Mr. Briggs says it's a good likeness of somebody.", "bad": "Mr. Fennimore calls the founder \"brave\"."}, "fitz": {"good": "Fitz looks at it for a long time. \"It's flattering.\" \"It's accurate.\" \"That's what I said.\"", "ok": "Fitz says the nose is wrong. The nose is right.", "bad": "Fitz says it looks like Brooks. Brooks agrees."}}}, "play-garage-open": "Prices are on the board. They don't go down for good manners or up for bad ones.", "play-garage-buy": ["Done by two.", "On. Drive it like it cost you something.", "Fitted. The receipt's the only thing in here that's gold.", "Done. Go be quick somewhere that isn't my door.", "On. You can stop standing like that.", "Fitted. I'd say thank you, but you paid me."], "play-garage-fit": "Swapped. No charge. Don't make it a hobby.", "play-garage-broke": "That's more than you've got. I counted while you were deciding.", "play-garage-owned": "It's already on. You're looking at it.", "play-garage-paint": "It's red. It stays red. People ask. I tell them no.", "play-garage-n2o-buy": ["Two shots. Straight roads only. It's a bottle, not a personality.", "Same gas the dairy uses. The dairy drives slower.", "Topped up. Proper fittings this time, not whatever your friend did with tape."], "play-garage-n2o-full": "It's full. I don't sell air to people who already have it.", "play-garage-buy-tyres-s1": "Road tires. It'll go where you point it now. Mostly.", "play-garage-buy-tyres-s2": "Track tires. Warm them up before you show off. Nobody does.", "play-garage-buy-tyres-s3": "Semi-slicks. If it rains, call somebody else.", "play-garage-buy-brakes-s1": "Pads and lines. You'll stop where you meant to. That'll be new.", "play-garage-buy-brakes-s2": "Drilled discs. They look fast parked. They're also good, which is rarer.", "play-garage-buy-brakes-s3": "Six pistons a corner. Brake later. Not much later.", "play-garage-buy-gearing-short": "Short gears. Busy off every corner. You'll love it. Your neighbors won't.", "play-garage-buy-gearing-long": "Long gears. More at the top. Most people never get there.", "play-garage-buy-suspension-s1": "Springs. It sits down and turns in. Slow for the speed bumps at your school.", "play-garage-buy-suspension-s2": "Coilovers. It's lower now. So is your opinion of gravel.", "play-garage-buy-suspension-s3": "Coilovers and bars. It'll corner flat and tell you about every pebble.", "play-garage-buy-wheels-classic": "The five-petal ones. Somebody's grandfather will nod at you.", "play-garage-buy-wheels-black": "Black. Hides brake dust. Hides most things.", "play-garage-buy-wheels-gold": "Gold. I fitted them. I'm not proud. I took the money.", "play-garage-buy-paint-silver": "Silver. Very sensible. You'll never find it in a parking lot again.", "play-garage-buy-paint-black": "Black. Wash it on Tuesday. It's dirty by Wednesday.", "play-garage-buy-paint-blue": "Midnight blue. They'll say it's black. You'll correct them. Everyone will hate that.", "play-garage-buy-paint-green": "Green. Somebody will ask if it's English. Let them.", "play-garage-buy-plates-newboy": "NEWBOY. The man at the DMV smiled. First time since the eighties.", "play-garage-buy-plates-room207": "RM 207. So the police know where to bring you.", "play-garage-buy-plates-keepup": "KEEP UP. Somebody's going to take that personally.", "play-garage-buy-plates-thirteen": "OLD MNY. On a plate. Which is how they'll know it isn't.", "play-garage-buy-tapes-came": "It came with the car. So did the smell.", "play-garage-buy-tapes-night": "Eight dollars. Best money you'll spend in here.", "play-garage-buy-tapes-fast": "Somebody's brother. I knew him. He was slower than this tape.", "play-garage-buy-tapes-jungle": "I was at that party. Side B is me asking for my jacket.", "play-garage-buy-tapes-lounge": "That DJ owes me forty dollars. Play it loud so he hears.", "play-garage-buy-tapes-house": "Coast road music. Drive it at night, windows down, don't sing.", "play-garage-buy-tapes-dorm": "Theo's. He's called twice.", "play-garage-items": {"tyres": {"name": "Tires", "items": {"stock": {"name": "Stock tires", "note": "What it came on. Fine for church."}, "s1": {"name": "Road-sport tires", "note": "Softer. Holds a corner like it means it."}, "s2": {"name": "Track-day tires", "note": "Grip like an argument."}, "s3": {"name": "Semi-slicks", "note": "Street legal, in the sense that nobody's checked."}}}, "brakes": {"items": {"stock": {"note": "They stop it. Eventually."}, "s1": {"note": "Stops shorter. Feels like you meant it."}, "s2": {"note": "Brake later. Look good doing it."}, "s3": {"note": "Six pistons a corner. Overkill is a kind of manners."}}}, "gearing": {"items": {"stock": {"note": "Porsche thought about it. Longer than you have."}, "short": {"note": "Quick off every corner, out of breath at the top."}, "long": {"note": "More at the top. You have to get there first."}}}, "suspension": {"items": {"stock": {"note": "Comfortable. For a 911."}, "s1": {"note": "Turns in quicker. Sits a finger lower."}, "s2": {"note": "Lower, and it means it."}, "s3": {"note": "Flat through anything. Feels everything."}}}, "wheels": {"items": {"stock": {"note": "Silver. Correct. Boring is a kind of correct."}, "classic": {"note": "Five petals, like the old ones. Uncles notice."}, "black": {"note": "For people who park in the shade."}, "gold": {"note": "Somebody will say something. It'll be true."}}}, "paint": {"items": {"silver": {"note": "Every orthodontist in the North Bay."}, "black": {"note": "Shows every fingerprint. Usually the valet's."}}}, "plates": {"items": {"stock": {"note": "Issued by the state. Says nothing, which is a talent."}, "newboy": {"note": "Forty-five dollars to tell people what they already know."}, "room207": {"note": "In case he forgets where he lives."}, "keepup": {"note": "Vera will see it. Vera will say nothing."}, "thirteen": {"name": "OLD MNY", "plate": "OLD MNY", "note": "It isn't. Everyone can tell. That's the joke, and it's on you."}}}, "tapes": {"items": {"came": {"name": "No label (came with the car)", "note": "Nobody knows who's singing. Nobody has asked."}, "night": {"name": "NIGHT DRIVE — DON'T TAPE OVER", "note": "Silver pen on the spine. Rain on side A, on purpose."}, "fast": {"name": "FAST!!! (side B faster)", "note": "Somebody's older brother made it. He peaked."}, "jungle": {"name": "jungle / siberia / 4am", "note": "Recorded at a party. You can hear the party. Somebody loses a shoe."}, "lounge": {"name": "ALTAIR off the radio (fri)", "note": "The DJ talks over the end of every song. He sounds expensive."}, "house": {"name": "coast rd — 122", "note": "For the coast road. Tested on the coast road."}, "dorm": {"name": "RAIN for sleeping — THEO'S, GIVE IT BACK", "note": "His name is on it three times, in two colors of pen."}}}, "nitrous": {"name": "Nitrous refill", "items": {"refill": {"name": "Nitrous refill", "note": "Two shots, from a supplier with a license. Novel."}}}}, "play-phone13": {"notHere": "Ansel says later.", "menu": "From the race menu.", "free": "When you're free.", "busy": "Finish this first.", "outside": "Ansel's on the quad.", "spots": {"tower": {"label": "Photograph the clock tower", "line": "Half past three. The only time anyone here is free."}, "m6-card": {"label": "Photograph the M6", "line": "FOR SALE. One careful owner. Tripp will never know who."}, "vii-pane": {"label": "Photograph the quad through the VII", "line": "The quad, upside down in old glass."}, "altair-doors": {"label": "Photograph Altair's doors", "line": "Black doors, no name. If you need the name, you're not going in."}, "long-pier": {"label": "Photograph the city", "line": "The city, all lit up, and none of it is yours."}, "siberia-bikes": {"label": "Photograph the bikes", "line": "Somebody's going to ask you to delete that."}, "ascension": {"label": "Photograph the bridge", "line": "Postcard. You'd send it if you knew anyone poor."}, "lighthouse": {"label": "Photograph the house from the top", "line": "With the house in it. Coralie's mother will cry, then crop."}, "vines": {"label": "Photograph the vines", "line": "Grapes in rows, like a seating plan."}, "beaumont": {"label": "Photograph No. 13", "line": "Every window lit. Somebody's paying for that."}, "lift": {"label": "Photograph the 911 on the lift", "line": "Naomi says don't put her in it. She's in it."}, "cove": {"label": "Photograph the cove", "line": "The Crab Pot's sign. The only honest thing on the coast."}}}, "play-dodge": {"tired": "Brooks has his hands on his knees. \"Tactical,\" he tells his knees.", "roundWon": "North Hall takes the round. TRIPP: \"Under protest.\" COACH DONNELLY: \"There's no protest.\" TRIPP: \"Then under my breath.\"", "roundLost": "Carrow takes the round. Tripp signals it to the balcony. Nobody is on the balcony.", "tie": "TRIPP: \"Tie goes to Carrow. It's in the charter.\" COACH DONNELLY: \"It isn't.\" TRIPP: \"It's implied.\"", "caught": "Caught. One of ours comes back off the bench, already explaining.", "caughtBrooks": "Caught. Brooks looks at his hands like they went behind his back.", "eliCaught": "Hollis catches it and is more surprised than anyone. Eli walks to the bench.", "eliOut": "Hit. TRIPP: \"Out, Elliot. Beautiful. I'd have it framed.\" Eli walks to the bench.", "foul": "Head. COACH DONNELLY: \"Thrower's out!\" TRIPP: \"He leaned into it.\" The hit boy lies down, on principle.", "trippNo": "TRIPP: \"Shoulder. Doesn't count.\" COACH DONNELLY: \"It counts, Kingsley.\" It counts."}};
  const color = {"MR. THACKERAY": "#7fae8c", "MR. FENNIMORE": "#b58fc4", "MISS ROOK": "#8e9a7a", "SLOANE": "#a7b6a0", "HATTIE": "#b7c2a8", "PAIGE": "#c79a9a", "CLEM": "#d0a7b8", "MARGOT": "#b8a3c9", "NEIL": "#9fb0c4", "ANNIE": "#c4b49f", "SIMON": "#a4a89a", "MR. DOBBS": "#9a8f7a", "DJ": "#58a6ff", "THE GUEST": "#d8c48a", "ADRIAN": "#8aa0b5", "ANSEL": "#a3b58a"};
  for (const k in color) D.speakers[k] = D.speakers[k] || { color: color[k] };
})(typeof window !== 'undefined' ? window : globalThis);
