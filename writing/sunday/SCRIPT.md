# Sunday, and Monday morning: the script

A draft for the author. This file is the source: `python3 build.py` makes the JSON files and `dialogue-sunday.js` from it, so change a line here and run it again.
`README.md` says what each step is for.

`###` is one conversation. A name in capitals speaks; *(a beat)* is something to see, and the number after it is how long it has, in ms; `- {700}` is silence before the next line; `again` is what they say if Eli comes back. *Won* and *lost* are Eli's result; the day goes on either way.

## 10:00 AM · Damage Control · `damage-control`

Five hours of sleep. Pembroke collected the keys last night in a tuxedo, going by Mrs. Thayer's list of colors. Eli is out of the tux and in his own clothes, and stays in them until Monday. The Porsche is in its bay in the student car park, where Vera's race left it.

### text: sun-vera-won · 09:40
Eli wakes, if he won the race with Vera on Saturday night (virgo.won = 1).
- `vera` you alive
- `eli>vera` yeah
- `vera` ok

### text: sun-vera-lost · 09:40
Eli wakes, if he lost it, and owes her the reading.
- `vera` hows the reading
- `eli>vera` good
- `vera` what page
- `vera` thats what i thought

### text: sun-summons · 09:52
Room 207. Charlie's bed is empty.
- `charlie` BRO
- `charlie` PEMBROKES OFFICE AT 10
- `charlie` WERE ON THE BENCH OUTSIDE
- `charlie` HE STILL HAS ALL 5 KEYS
- `charlie` DONT COME HERE
- `charlie` WAIT NO COME HERE

### sun-bench
The bench outside the Headmaster's office.
Seven boys on a bench for five: his five friends, then Elliot Marsh, then Teddy Lathrop. Charlie is still exactly half red.
- **JULIAN:** I told him my keys were at the dry cleaner's.
- **ELI:** Did that work?
- **JULIAN:** He waited.
- **ELI:** Why didn't he send for me?
- **DARIUS:** He did. That's you, down there.
- *(elliot-waves) At the far end of the bench Elliot Marsh raises a hand.* {1200}
- **ELLIOT:** Hey. Elliot Marsh. I had your essay.
- **THEO:** Mrs. Thayer's list says red. Pembroke asked Tripp whose. Tripp said "Elliot."
- **TEDDY:** Teddy Lathrop. Ashby's book just says "the new boy." I'm new.
- **ELI:** You guys can tell him it wasn't you.
- **ELLIOT:** Why would I do that?
- **ELLIOT:** Apparently I did a hundred and ten on the bridge.

### sun-plan
Theo's plan.
Straight after, still on the bench. The chapel bell stops.
- **THEO:** He's still in chapel, and his door's open. Get under his desk.
- **ELI:** And then what?
- **THEO:** He's got our keys. He puts them on the desk and walks up and down. He's done me six times.
- **ELI:** He'll see me.
- **THEO:** He looks at whoever's talking. So we talk.
- **ELI:** He'll see they're gone.
- *(theo-keys) Theo empties a pocket into Eli's hand: five old keys, one of them slimy.* {1200}
- **THEO:** So you swap them. Ours come off the tray, these go on.
- **ELI:** What do they open?
- **THEO:** One's the boathouse.
- **THEO:** And give me your car key. When you've got all five, Emmett starts it under his window.
- **ELI:** Emmett?
- **THEO:** My roommate. He loves your car. Pembroke hates it. He'll go and look.
- **SEBASTIAN:** I could faint.
- **ELI:** Can you do that?
- **SEBASTIAN:** I'm most of the way there.

### sun-benedict
Through the door.
Eli is in the office looking for somewhere to be. This is how long he has. Father Benedict, the chaplain, saw him go in, and is keeping the Headmaster talking in the corridor.
- **FATHER BENEDICT:** Headmaster. One more thing about the chapel roof.
- **PEMBROKE:** There has been one more thing about the roof since Easter, Father.
- **FATHER BENEDICT:** It's a different corner.

### sun-carpet
On the carpet.
Eli is under the desk. What he can see: seven pairs of shoes, the fringe of a rug, and the Headmaster's going past.
- **PEMBROKE:** On the carpet, gentlemen. Not on the border.
- *(keys-out) One at a time he lays five sets of keys on a silver tray on the desk.* {2600}
- **PEMBROKE:** Four motor cars. One motorcycle. One drainpipe.
- **THEO:** Yes, sir.
- **PEMBROKE:** It wasn't a question, Mr. Park.
- **PEMBROKE:** Mr. Whitmore. Why are you two colors?
- **CHARLIE:** I fell asleep, sir.
- **PEMBROKE:** At dinner last night Mrs. Thayer handed me four pages. This morning my sister telephoned.
- **PEMBROKE:** She lives on the coast road. She was watering.
- **PEMBROKE:** She used a word I haven't heard from her since her wedding.

The player taps a pair of shoes. Its owner speaks, Pembroke turns to him, and while he is turned a hand can come up and swap that boy's key. Five friends, five keys, any order. Elliot and Teddy have no key: they are only there to be good at it.

### sun-turn-charlie
Charlie turns him round.
- **CHARLIE:** Sir, I want to confess to something.
- **PEMBROKE:** Go on.
- **CHARLIE:** It's not this. It's a different thing.
- **PEMBROKE:** Is it the swan?
- **CHARLIE:** Which swan?
- *(pembroke-waits) Pembroke takes out his watch, looks at it, and puts it back.* {1500}

### sun-turn-julian
Julian turns him round.
- **JULIAN:** It can't have been me, sir. I was with someone.
- **PEMBROKE:** With whom?
- **JULIAN:** You don't know her.
- **PEMBROKE:** Her name, Mr. Reyes.
- **JULIAN:** Dana.
- **PEMBROKE:** Dana what?
- **JULIAN:** Point.
- **PEMBROKE:** That is a harbor.

### sun-turn-darius
Darius turns him round.
- **DARIUS:** It's the bottom button, sir.
- **PEMBROKE:** I beg your pardon?
- **DARIUS:** On the waistcoat. You leave that one open.
- **PEMBROKE:** I have fastened it for forty years.
- **DARIUS:** Yes, sir. It's in all the photographs.
- *(pembroke-looks) He looks at himself in the glass of the bookcase. He undoes it. He does it up again.* {2200}

### sun-turn-theo
Theo turns him round.
- **THEO:** Sir, is that barometer right?
- **PEMBROKE:** It was my father's.
- **THEO:** It says "Stormy."
- **PEMBROKE:** It has said that since you enrolled.

### sun-turn-sebastian
Sebastian turns him round.
- **SEBASTIAN:** Sir, can I sit down?
- **PEMBROKE:** You may not.
- **SEBASTIAN:** Okay.
- *(sebastian-faints) Sebastian faints. It takes him a while. He picks the rug.* {2400}
- **JULIAN:** He does this, sir.
- **PEMBROKE:** He has put his arm under his head.

### sun-turn-elliot
Elliot, who has no key.
- **ELLIOT:** It was all me, sir.
- **PEMBROKE:** Mr. Marsh, you do not own a red Porsche.
- **ELLIOT:** I could, though.
- **PEMBROKE:** You have been here three years, and I don't believe I've ever heard you speak.
- **ELLIOT:** Thank you, sir.

### sun-turn-teddy
Teddy, who has no key either.
- **TEDDY:** Sir, I have a pass.
- *(teddy-pass) It is laminated.* {900}
- **PEMBROKE:** This is for the roof.
- **TEDDY:** Yes, sir.

### sun-caught-1
Caught under the desk.
No black. Pembroke walks him to the door himself and shuts it. In the corridor Elliot has left the side door on the latch; through it, on hands and knees, and he is under the desk again while the next boy is still talking. Keys already taken stay taken.
- **PEMBROKE:** A motor car, gentlemen, is not a right. It is a privilege, and it is extended to those who— those are loafers.
- **PEMBROKE:** Mr. Ophiuchus.
- **ELI:** Sir.
- **PEMBROKE:** What are you doing under my desk?
- **ELI:** I dropped a pen.
- **PEMBROKE:** When?

### sun-caught-2
Caught again, and out by the same door. After that Pembroke takes longer over every turn: nobody is sent out a third time.
- **PEMBROKE:** Is it the same pen?

### sun-window
The way out.
The fifth key is in his pocket. Under the window, as Theo arranged, an old flat six starts up, badly, then well: Emmett, in the Porsche.
- *(porsche-starts) Pembroke stops walking.* {1400}
- **PEMBROKE:** I know that motor car.
- *(eli-crawls-out) He goes to the window. Eli goes round the other side of the desk to the door, stands up and turns round.* {2600}
- **PEMBROKE:** Mr. Ophiuchus. I didn't send for you.
- **ELI:** No, sir. I was looking for Elliot.
- **ELLIOT:** Here.
- **PEMBROKE:** Your car is running under my window. And you are standing in here.
- **ELI:** Yes, sir.
- **PEMBROKE:** Then who is in it?
- **ELI:** Emmett Rourke, sir.
- **PEMBROKE:** To what end?
- **ELI:** I think he just likes it.
- *(the-photograph) On the wall by the door: a young man in goggles, very pleased, beside a Jaguar with a number on it.* {1600}
- **ELI:** Is that you, sir?
- **PEMBROKE:** Nineteen sixty-one.
- **ELI:** Nice car.
- **PEMBROKE:** That is a motor car. What you have is a noise.
- **PEMBROKE:** It is also red. But Mr. Kingsley says Elliot, and I am a fair man.
- **PEMBROKE:** It's a great inconvenience to me.
- **PEMBROKE:** At ten o'clock tonight the Lodge Gate will be shut, and I shall be standing at it.
- **PEMBROKE:** If one of you is outside, I will telephone seven fathers.
- **SEBASTIAN:** Mine'll be asleep.
- **PEMBROKE:** Get up, Mr. Walsh.

### sun-keys-back
Round the corner.
The cloister, walking fast. Eli hands the five keys back as they go.
- **CHARLIE:** Did you see the list?
- **ELI:** It was under the tray. It's just colors.
- **DARIUS:** What am I?
- **ELI:** "Black. Music."
- **DARIUS:** That's fair.
- **SEBASTIAN:** Tripp knows you're not Elliot, though.
- **ELI:** Yeah.
- **THEO:** Did you leave him all five of mine?
- **ELI:** Yeah.
- **THEO:** I think one of those was his.
- **ELI:** His what?
- **THEO:** I don't know. I found it in the pond.

### sun-vera-steps
The steps.
Vera is sitting on the wall by student parking with her helmet beside her. Her red Ducati is out of sight in the redwoods, where she pushed it last night. It is the first time since Friday's class that he has seen her in daylight.
- **ELI:** Did Pembroke get you too?
- **VERA:** He asked me to keep an eye out.
- **ELI:** For what?
- **VERA:** A young man on a red motorcycle.
- {700}
- **ELI:** Yours is red.
- **VERA:** I said I'd look.
- *(dust) She looks at his knees. They are gray.* {900}
- **ELI:** I was under a desk.
- **VERA:** Okay.
- **VERA:** Naomi wants to see your car. Noon, at her garage. The Boatyards, at the bottom of the pass.
- **ELI:** Who's Naomi?
- **VERA:** The boots under Grant's tractor. She fixes things.
- **ELI:** It isn't broken.
- **VERA:** She'll find something.
- *(vera-helmet-on) She has put the helmet on.* {1200}

## 12:00 PM · Garage Day · `garage`

Everyone here is nicer than they look, and Naomi looks fine.

### sun-garage-door
Shoes.
A steel door in an old boatyard on the bay. Two V-Rods, and the two largest jackets in Port Aurelia. Odell is in his socks. So is Pru.
- **ODELL:** Shoes.
- **ELI:** What?
- **ODELL:** Shoes off. Naomi did the floor.
- **PRU:** I'm Pru. That's Odell. We've been out here since ten.
- **ELI:** Why don't you go in?
- **PRU:** He's scared of her.
- **ODELL:** I'm not scared of her. It's a nice floor.

### sun-naomi
Naomi Akiyama.
White floor, twelve machines, one on the lift. He knows the boots. The rest of her is new, and has a stopwatch round its neck. Theo has come along on his Honda, to see the bikes; he told Charlie he was going to the library. (If he never met the boots on Saturday, leave out the tractor: the last two lines.)
- **NAOMI:** You're four minutes early.
- **ELI:** Sorry.
- **NAOMI:** No. I like it. I'm Naomi. What do you weigh?
- **ELI:** One seventy.
- **NAOMI:** With the shoes?
- **ELI:** Odell's got my shoes.
- *(naomi-writes) She writes it down.* {900}
- **THEO:** Theo Park. One fifty-one.
- **NAOMI:** I didn't ask.
- **THEO:** I thought I'd save you the time.
- *(naomi-writes-again) She writes that down too.* {900}
- **ELI:** You were under the tractor. At Grant's.
- **NAOMI:** You passed me the wrong one.

### sun-tape
The tape.
She is in the driver's seat of the 911, listening.
- **NAOMI:** What is this?
- **ELI:** The tape. It doesn't come out.
- **NAOMI:** Did you press eject?
- *(eject) She presses it. The tape comes out.* {1600}
- **ELI:** Huh.
- **THEO:** Who's singing?
- **ELI:** I don't know. It came with the car.

### sun-upgrades
What she can do by two.
Opens the upgrade bench: brakes, tires, springs. Two of the three.
- **NAOMI:** Brakes, tires, springs. I have time for two.
- **ELI:** Which would you do?
- **NAOMI:** Three. I have time for two.
- **NAOMI:** Paint?
- **ELI:** What's wrong with the paint?
- **NAOMI:** Nothing. People ask.
- **ELI:** Keep it red.

### sun-hooks
The hooks.
Optional. A board by the door: thirteen key hooks. Over twelve of them a small mark is painted, the same marks as on the silver key tags: two curls, a bull's head, an arrow, two wavy lines. Those twelve have keys on them. The thirteenth has no mark, and a broom hangs on it.
- **THEO:** Is that one plumbing?
- **NAOMI:** That's mine.
- **ELI:** That's Coralie's crab. That's Grant's bull.
- **NAOMI:** Spares. I do everybody's. I didn't want to write names.
- **ELI:** Whose is the last one?
- **NAOMI:** That's the broom.

### sun-crew
The V-Rods.
Optional. Odell and Pru, by their machines.
- **ELI:** Is it fast?
- **PRU:** In a line.
- **ELI:** What about corners?
- **PRU:** We go around a different way.
- **ODELL:** You want to sit on it? My niece sat on it. She's four.
- `again` **ODELL:** She made the noise and everything.
- `again` **PRU:** He cried.

### sun-cones
Cones.
Timed laps round cones in the yard. Said as he hits them, and at the end.
- **NAOMI:** That was seven.
- **NAOMI:** Seven again.
- **NAOMI:** You can just say you don't like him.
- **NAOMI:** Forty-one two.
- **ELI:** Is that good?
- **NAOMI:** It's forty-one two.
- **NAOMI:** Half past two, we ride up the mountain. Bikes. You can borrow one of mine.
- **ELI:** Why bikes?
- **NAOMI:** Cars lie.

### text: sun-charlie-noon · 13:10
In the garage. The others are out, with their own keys back. Charlie is at school.
- `charlie` WHERE ARE YOU
- `charlie` IS THEO WITH YOU
- `charlie` HE SAID HE WAS AT THE LIBRARY
- `darius` He has never been to the library.

## 2:30 PM · Aquarius · `aquarius`

Three motorcycles up the mountain in clear light: Naomi, Theo on his Honda, and Eli on one of Naomi's. The Porsche stays on her lift. No crowd, no music but her watch.

### road: aquarius
AQUARIUS, 2:30 PM.
- `grid` **NAOMI:** To the top. My best is a minute twenty-six.
- **ELI:** What if I do a minute twenty?
- **NAOMI:** Then I'll get a new watch.
- **THEO:** Is there a prize?
- **NAOMI:** No.
- **THEO:** Good.
- `at .18` **NAOMI:** You lean late.
- `at .44` **THEO:** I'm okay. That was a bush.
- `pass` **NAOMI:** Okay.
- `back` **NAOMI:** You lifted.
- `at .79` **NAOMI:** Look right.
- *(the-view) The trees stop. The whole bay, and the bridge, and nothing moving. Two seconds.* {1800}
- **ELI:** Wow.
- **NAOMI:** That cost you two seconds.
- `won` **NAOMI:** Minute twenty-four.
- **ELI:** Is your watch right?
- **NAOMI:** It was this morning.
- `lost` **NAOMI:** Minute twenty-five.
- **ELI:** You said a minute twenty-six was your best.
- **NAOMI:** You were right behind me. It was annoying.
- `after` *(theo-arrives) Theo rolls in. There is a small branch in his brake lever.* {1600}
- **THEO:** What'd I miss?
- **NAOMI:** The road.
- **NAOMI:** Your car's done, Eli. Odell's driving it down to Ellery Cove. In his socks.
- **NAOMI:** Theo. Do you want to see my spreadsheet?
- **THEO:** Yes.

### text: sun-theo-months · 15:40
After the race, on the way down the far side to Ellery Cove, where Odell is bringing the Porsche.
- `theo` naomis spreadsheet has all her friends birthdays
- `theo` theres twelve of them
- `theo` two in november, then one in every other month
- `theo` none in december
- `charlie` SO WHAT
- `theo` so nothing. its neat
- `charlie` WHO IS SHE

## 4:30 PM · The Rivalry · `rivalry`

Saturday was downhill. This one goes up.

### text: sun-tripp-harbor · 15:55
On the way down. Nobody gave Tripp the number. With their keys back, Charlie, Julian, Sebastian and Darius each drove down to the Crab Pot for lunch in his own car; the Regents came after them. Theo rides down with Eli.
- `tripp` Hi Elliot, it's Tripp.
- `tripp` We're at the Crab Pot, at Ellery Cove. Your friends are here too.
- `tripp` Come and say hi, if the car's working.
- `charlie` THEY SAT AT OUR TABLE
- `charlie` TRIPP ORDERED FOR US

### sun-terms
Ellery Cove.
Outside the Crab Pot again, the same table as Saturday's chowder. Odell has handed over the Porsche and gone. Five Regents, five friends, two tables.
- **TRIPP:** You all got your keys back. No, good. I'm glad.
- **JULIAN:** He apologized.
- **TRIPP:** Pembroke did?
- **JULIAN:** He got pretty emotional.
- **ELI:** You told him Elliot.
- **TRIPP:** Did I? I'm terrible with names.
- **TRIPP:** Three of us, three of you. Up the bay road to the Front Gates.
- **TRIPP:** Then we can all stop doing this.
- **CHARLIE:** Doing what?
- **TRIPP:** I don't know. This.
- **ELI:** For what?
- **TRIPP:** Your parking space. It's just that parents see it first.
- **DARIUS:** And if we win?
- **ELI:** Ashby's book.
- *(ashby-holds-it) Ashby puts both hands on it.* {1000}
- **ASHBY:** What? No. Tripp.
- **TRIPP:** Fine.
- **ASHBY:** There's three years in it. Everybody's ins and outs.
- **TRIPP:** It's fine, Preston.

### sun-m6-man
One careful owner.
Only if Theo's card is on the M6 (flag tripp.calls). A man in a windbreaker has walked over from the pier.
- **MAN WITH CASH:** Which one of you's Tripp?
- **TRIPP:** Yes?
- **MAN WITH CASH:** I got the four hundred. I can take it today.
- **TRIPP:** It's not for sale.
- **MAN WITH CASH:** It says one careful owner.
- **BROOKS:** That's you, Tripp.

### sun-who-drives
Who drives.
- **CHARLIE:** Me and Seb.
- **SEBASTIAN:** We raced yesterday.
- **CHARLIE:** So?
- **SEBASTIAN:** So I'm still tired.
- **DARIUS:** I'll go. Nobody touch the seat.
- **JULIAN:** I'm in. I used to race.
- **ELI:** Where?
- **JULIAN:** Europe.
- **HOLLIS:** Hollis Van Dorn. I'm driving for us, with Tripp and Fitz.
- **CHARLIE:** Fitz doesn't race. He orders.
- **HOLLIS:** Today he'd like to be seen.
- **HOLLIS:** My father knows the man who paved this road.
- **DARIUS:** Tell him it's bumpy.

### sun-judge
The judge.
Vera has ridden down and is standing by her Ducati. Both sides look at her. Nobody asked her; nobody minds.
- **VERA:** I heard you all on channel thirteen. I'll judge.
- **VERA:** I'll be at the top. At the Front Gates.
- **FITZ:** You could ride up with me.
- *(vera-looks-at-bike) She looks at her motorcycle, then at him.* {1100}
- **JULIAN:** Hi.
- **VERA:** Hi, Julian.
- *(vera-goes) She goes.* {1500}
- **JULIAN:** She knows my name.
- **ELI:** You sit next to her.
- **JULIAN:** Two years. That's all it took.

### road: rivalry
THE RIVALRY, 4:30 PM.
Ellery Cove up the bay road to the Front Gates: Saturday's race, the other way. Eli, Darius and Julian against Tripp (Brooks beside him), Hollis and Fitz. Charlie and Sebastian follow in their own cars, not racing. Charlie's marine radios again, channel 13. The Regents have been given one each and cannot find the off switch.
- `grid` **TRIPP:** Everybody ready? Elliot?
- **FITZ:** Who waves the flag? Vera's at the top.
- **CHARLIE:** You guys know I can hear this, right?
- `at .06` **HOLLIS:** This is a lot of car for this road. I want to say that now.
- `at .19` **JULIAN:** Fitz. How's the back of my car look?
- `pass` **TRIPP:** It's much louder uphill.
- `back` **TRIPP:** It's just weight, Elliot. It's nobody's fault.
- `at .36` **DARIUS:** Hollis, your fog lights are on.
- **HOLLIS:** It's a look.
- **DARIUS:** It isn't.
- `at .56` **BROOKS:** I could've driven.
- **TRIPP:** I know, Brooks.
- `at .72` **JULIAN:** Fitz is in a hedge. He's fine. He's doing his hair.
- `at .89` **CHARLIE:** GO! GO GO GO!
- **SEBASTIAN:** Can you turn him down?

### sun-rivalry-won
The Front Gates, won. Vera is sitting on her Ducati by the stone pier.
- **ASHBY:** By my count it's very close.
- **VERA:** It isn't.
- **TRIPP:** There was a bit of traffic.
- **DARIUS:** There wasn't any traffic.
- **TRIPP:** There was Hollis.
- **TRIPP:** Give him the book, Preston.
- *(ashby-gives-it) Ashby does. The pencil comes with it, on its string.* {1600}
- **ELI:** Keep the pencil.
- **TRIPP:** Good race, Elliot.
- **CHARLIE:** It's Eli.
- **TRIPP:** That's what I said.

### sun-rivalry-lost
The Front Gates, lost. Vera is sitting on her Ducati by the stone pier.
- **VERA:** Them.
- **CHARLIE:** Are you sure?
- **VERA:** Yeah.
- **TRIPP:** No, you did really well. Your new space is behind the gym.
- **TRIPP:** There's a drain, but it's mostly flat.
- **TRIPP:** We're going to go and eat.
- **ASHBY:** Is there room?
- **TRIPP:** There really isn't, Preston. It's the bags.
- *(regents-go) Three cars go back out of the gates: Tripp and Brooks in the M6, Hollis and Fitz alone, a bag in every passenger seat. Ashby writes the time down. Then he looks at what he has written.* {2600}
- **SEBASTIAN:** Can you drive? I'll lie in the back.
- **ASHBY:** It's an Aston.
- **SEBASTIAN:** Yeah. It's mostly third.
- *(seb-keys) Sebastian holds out the keys of his DB7. After a moment Ashby gives Eli the book, to have a hand free.* {2000}

### sun-vera-gate
Vera, after.
The others have gone in. Both results.
- **VERA:** It's Bianca's birthday. Eight o'clock, at Elysium. In the city.
- **ELI:** I was at her house last night.
- **VERA:** That was her mother's party.
- **ELI:** Am I invited?
- **VERA:** I'm inviting you.
- **ELI:** Can the guys come?
- **VERA:** They'd come anyway.
- **ELI:** Do I bring something?
- **VERA:** Yeah.
- **ELI:** What?
- *(vera-rides-in) She has started the engine.* {1200}

## 6:00 PM · Capricorn · `capricorn`

### text: sun-conrad · 17:20
At the Front Gates. The number is new.
- `conrad` Dear Eli,
- `conrad` We have not met. I was at the Beaumonts' last night, upstairs.
- `conrad` Six o'clock, at Blackwell's Mountain. Dry weather only.
- `conrad` You will need a pen.
- `conrad` Regards, Conrad Blackwell

### text: sun-bianca · 17:24
Straight after.
- `bianca` Vera says you're coming tonight. How nice. Eight. I nearly said nine.
- `bianca` And don't let Conrad keep you. He has a form.

### sun-conrad-sign
The form.
A gatehouse at the foot of a private road up Blackwell's Mountain. A silver SLR, very straight in its bay. Conrad, tall, in the very good coat from the dark end of Bianca's landing.
- **CONRAD:** Conrad Blackwell. Initial every page.
- **ELI:** What does it say?
- **CONRAD:** That I told you.
- **ELI:** Told me what?
- **CONRAD:** Page four. Then we race to the top.
- **ELI:** Is this your road?
- **CONRAD:** The state closed it in seventy-one. My grandfather bought it.
- **ELI:** He bought a road?
- **CONRAD:** The mountain. It came with the road.

### sun-board
The board.
Optional. Enamel plates on the gatehouse wall, a name and a time on each. Near the top: V. SINCLAIR.
- **ELI:** Who's V. Sinclair?
- **CONRAD:** Vivienne. She has Tuesdays.
- **ELI:** Glasses? Dark hair?
- **CONRAD:** Green Jaguar.
- {700}
- **ELI:** That's my English teacher.
- **CONRAD:** Then I'd do the reading.

### sun-doors
Thirteen.
Optional. A row of old numbered garages.
- **ELI:** Which one do I use?
- **CONRAD:** Any with a number.
- **ELI:** Thirteen's open.
- **CONRAD:** That's the bathroom.

### road: capricorn
CAPRICORN, 6:10 PM.
- `grid` **CONRAD:** Thirty-one corners to the top. I would remember nineteen.
- **ELI:** What's nineteen?
- **CONRAD:** Page three.
- `at .17` **CONRAD:** You waived this one.
- `at .35` **CONRAD:** Careful. That wall is my mother's.
- `pass` **CONRAD:** Noted.
- `back` **CONRAD:** As discussed.
- `at .65` **CONRAD:** Nineteen.
- `won` **CONRAD:** I'd like that in writing.
- **ELI:** That I won?
- **CONRAD:** So I can dispute it.
- `lost` **CONRAD:** You brake early.
- **ELI:** Everybody says that.
- **CONRAD:** Everybody should be consistent.
- `after` *(one-light) The top of the mountain, the last of the sun on the sea. Above the parking lot, a white dome with one lit window.* {2000}
- **ELI:** Is somebody up there?
- **CONRAD:** Only Marina.
- **ELI:** Who's Marina?
- **CONRAD:** You've met her.
- **ELI:** I don't think so.
- **CONRAD:** That's what everyone says.

## 8:00 PM · Elysium · `elysium`

Bianca's birthday, at Elysium, in the city. White curtains, shallow water, stars on the ceiling. He knows nearly everybody in it. His five friends drove down at seven in Darius's car and Julian's (Vera asked them, through Eli), and Elliot Marsh came with them without telling anyone. Eli comes straight from Conrad's mountain, in the clothes he drove in.

### sun-door
The list.
A long white curtain, and Imogen, who runs the door, with a list. The Regents are in front of her, Tripp first. None of them is on it. They have been there for a while.
- **HOLLIS:** Van Dorn. It's two words. My father knows the owner.
- **IMOGEN:** She's inside. Should I get her?
- **HOLLIS:** The old owner.
- **TRIPP:** It's fine. We were just passing.
- **BROOKS:** We drove an hour.
- *(eli-arrives) Eli comes up behind them.* {900}
- **IMOGEN:** Name?
- **ELI:** Eli.
- **IMOGEN:** You're on here twice. Once in pen.
- *(the-regents) He looks at the Regents. The Regents look at the curtain.* {1500}
- **ELI:** They're with me.
- **IMOGEN:** All of them?
- **ELI:** Yeah.
- **TRIPP:** You don't have to do that.
- **ELI:** I know.
- {900}
- **TRIPP:** Thank you, Eli.
- **BROOKS:** Thank you, Eli.

Now he can walk about. Everybody has one thing to say, in any order. Nobody has to be talked to.

### sun-talk-sebastian
Sebastian and Grant.
On the best sofa in the room.
- **SEBASTIAN:** Eli. Grant's got dogs.
- **GRANT:** Nine.
- **ELI:** You guys know each other?
- **GRANT:** He's been asleep on me since seven.
- `again` **SEBASTIAN:** Nine dogs.

### sun-talk-charlie
Charlie and Gemma.
He is standing in profile and will not turn round.
- **GEMMA:** What's wrong with his neck?
- **ELI:** He's got a good side.
- **GEMMA:** Show me the other one.
- **CHARLIE:** No, I'm okay.
- **GEMMA:** Show me.
- *(charlie-turns) He turns. Exactly half of him is red.* {1500}
- **GEMMA:** Oh, I like that. You look like a flag.
- `again` **CHARLIE:** Go away. It's going well.

### sun-talk-darius
Darius and Leo.
Darius is doing something to Leo's cuffs.
- **LEONARDO:** Who is this man? Where did you find this man?
- **ELI:** Down the hall.
- **LEONARDO:** I'm taking him to Milan!
- **DARIUS:** Hold still.
- `again` **LEONARDO:** Everybody! Look at my sleeve!

### sun-talk-theo
Theo and Naomi.
At the edge of the water. Theo is wet to the shins.
- **THEO:** It's four inches deep.
- **NAOMI:** Three and a half.
- **THEO:** I was in it.
- **NAOMI:** I know. I was timing you.
- `again` **THEO:** Three and a half.

### sun-talk-julian
Julian and Nell.
Julian is standing very straight and not saying anything. A girl nobody has met is holding his arm.
- **NELL:** Hi, I'm Nell. Tess's roommate, at Saint Cecilia's.
- **ELI:** Tess said her roommate knew Julian.
- **NELL:** Julian said you'd all be here.
- **ELI:** He didn't say you'd be here.
- {900}
- **JULIAN:** I was going to.
- **ELI:** You never said she was real.
- **JULIAN:** You don't know her.
- `again` **NELL:** He's really shy.

### text: sun-charlie-real · 20:20
Ten seconds after that. Charlie is across the room.
- `charlie` WHO IS THAT
- `charlie` WHY IS SHE HOLDING JULIAN
- `charlie` HE SAID MADRID
- `charlie` bro

### sun-talk-aria
Aria.
- **ARIA:** You parked next to me.
- **ELI:** Is that okay?
- **ARIA:** Two red cars. People will think they're a set.
- `again` **ARIA:** "Okay."

### sun-talk-scarlett
Scarlett.
- **SCARLETT:** You still have my gloves. From last night.
- **ELI:** Do you want them back?
- **SCARLETT:** No. I wanted to see your face.
- `again` **SCARLETT:** Gloves.

### sun-talk-coralie
Coralie.
- **CORALIE:** You came! Did you eat? There's cake. There isn't cake yet.
- **ELI:** I'm okay.
- **CORALIE:** You've still got sand in your ear. From my beach!
- `again` **CORALIE:** Other ear.
- `again` **CORALIE:** Kevin says hi.

### sun-talk-alexander
Alexander.
- **ALEXANDER:** You know it's only nine hours to Mexico?
- **ELI:** From where?
- **ALEXANDER:** From that door.
- **ELI:** I've got class at eight.
- *(looks-at-watch) Alexander works it out.* {1200}
- **ALEXANDER:** That's tight.
- `again` **ALEXANDER:** Is that the door? Which one's the door?

### sun-talk-conrad
Conrad.
- **CONRAD:** Did you read page four?
- **ELI:** No.
- **CONRAD:** Then have a nice evening.

### sun-talk-regents
The Regents, inside.
Along a wall that is an aquarium. Nobody has told them they can sit.
- **BROOKS:** There's a fish in the wall.
- **TRIPP:** I see it, Brooks.
- **BROOKS:** It's a really nice fish.
- **ELI:** You can sit down, you know.
- **TRIPP:** No, we're good. Are we? We're good.
- *(leo-glass) Leo goes by and puts an empty glass in Fitz's hand.* {1100}
- **LEONARDO:** Two more of these.
- **FITZ:** I'm a guest.
- `again` **BROOKS:** Hi, Eli.

### sun-talk-vera
Vera, across the water.
No words. If he goes toward her she is talking to somebody. If he stays where he is she looks over.
- *(vera-across) She lifts her glass of water about an inch.* {1500}

### sun-talk-bianca
The present. Required: her cake is waiting on this.
- **BIANCA:** You brought something. How kind. What is it?
- **ELI:** It's a tape. Happy birthday.
- **BIANCA:** Who's on it?
- **ELI:** Nobody knows. It was stuck in my car until today.
- **BIANCA:** I don't own anything that plays one.
- **ELI:** I do.
- **BIANCA:** Then I'll have to be driven around, or not listen to it.
- **ELI:** Which one?
- **BIANCA:** Don't make me choose on my birthday.

### sun-cake
The cake.
The lights go down. Round the pool stands a ring of white chairs. Twelve people have sat down without being told where. The thirteenth chair has everybody's coats on it.
- *(the-cake) The cake. Candles in the water. Somebody starts to sing and is stopped.* {2600}
- **LEONARDO:** Speech!
- **BIANCA:** No. Sit down.
- **GEMMA:** Whose birthday's next? Who's November?
- **SCARLETT:** Me.
- **ALEXANDER:** And me.
- **SCARLETT:** I'm first.
- **CORALIE:** And then it's January, and Conrad brings a form.
- **CONRAD:** Once.
- **ELI:** What about December?
- **GRANT:** It's quiet, December. I get a lot done.
- **GEMMA:** We don't have a December.
- {800}
- **ARIA:** He's a December.
- **ELI:** Why does everybody know that?
- **ARIA:** I asked you. Friday, on the pier.
- **ELI:** You said "no reason."
- **ARIA:** People say that when there's a reason.
- **LEONARDO:** Then give him December! He can be number thirteen!
- *(they-laugh) Everybody laughs. Eli laughs.* {1600}
- **BIANCA:** Not thirteen. Not at a table.
- **LEONARDO:** Get the bear!
- **BIANCA:** The bear's at my mother's.
- **LEONARDO:** I'm joking.
- {900}
- **GEMMA:** Are you, though?

### sun-the-name
Conrad writes it down.
Straight on. Conrad has a pen out.
- **CONRAD:** What's your last name? I'm only writing it down.
- **ELI:** Ophiuchus.
- **CONRAD:** Spell it.
- **ELI:** O, P, H, I—
- **CONRAD:** One moment.
- **ELI:** U, C, H, U, S.
- **CORALIE:** Oh! I thought that man was sneezing.
- **GRANT:** I think I've got one of those by the pond.
- **LEONARDO:** I had that. On my foot.
- *(naomi-looks-up) Naomi is not laughing. She is looking at the ceiling. One after another the rest of them look up too.* {2600}
- **NAOMI:** He's up there.
- **GEMMA:** Shut up.
- **NAOMI:** Between Scarlett and Alexander. With the snake.
- *(the-ceiling) The projected stars, and the faint lines that join them: the scales, the scorpion, a man holding a snake, the archer. By twelve of the figures is a small silver mark, the same as on twelve key tags. By the man there is none.* {3200}
- **BIANCA:** I thought that was the fire exit.
- **ALEXANDER:** I told your aunt we couldn't both be it.
- **NAOMI:** He's standing on Scarlett, actually.
- **SCARLETT:** He's what?
- **GEMMA:** Did you know about this?
- **ELI:** It's my name.
- **GEMMA:** And you didn't say anything?
- **ELI:** Nobody asked.
- **GEMMA:** Vera. Did you know?
- **VERA:** Sinclair read it out on Monday. In class.
- *(eli-looks-at-vera) Eli looks at her. She is looking at the cake.* {1800}

### sun-the-rule
There is one rule.
Straight on. Nobody is laughing now, and nobody has noticed that they stopped.
- **CONRAD:** If he's going to be thirteen, there's a rule.
- **GEMMA:** There's one rule.
- **CONRAD:** Then it should be easy. He has to have raced everybody.
- **GRANT:** He's raced me.
- **ALEXANDER:** And me. It was too short.
- **CORALIE:** Me, Grant, Alexander, Bianca, Scarlett, Leo.
- **NAOMI:** Conrad. Me.
- **GEMMA:** Me and Aria. That's ten.
- **ARIA:** Vera?
- **VERA:** Last night.
- **CORALIE:** Eleven.
- **ELI:** What is this?
- **BIANCA:** It's my birthday.
- **CONRAD:** Eleven. Who haven't you raced?
- **ELI:** I don't know. Who's left?
- *(beside-him) On the next seat, not a yard from him, a young woman with a plate on her knee. She has nearly finished.* {1400}
- **MARINA:** Hi.
- **GEMMA:** How long have you been there?
- **MARINA:** Since Scarlett was November.
- *(the-coats) Aria gets up, takes the coats off the thirteenth chair and puts them on Leonardo. Eli goes to sit down.* {2600}
- **MARINA:** Not yet.

### sun-charlie-march
Charlie would like to join.
Optional, afterwards.
- **CHARLIE:** Are you in a gang now?
- **ELI:** I don't know.
- **CHARLIE:** Can I be in it?
- **ELI:** When's your birthday?
- **CHARLIE:** March.
- **ELI:** I think they have a March.
- **CHARLIE:** Fuck.

### sun-friends-go
Twenty to ten, after the cake. School is twenty minutes away, up Blackwood Pass.
- **DARIUS:** Pembroke shuts the Lodge Gate at ten. We're going.
- **CHARLIE:** I'm talking to Gemma.
- **GEMMA:** He told me about the swan.
- **JULIAN:** Eli's staying. What do we tell Caldwell?
- **SEBASTIAN:** He's in the shower.
- **DARIUS:** No.
- **ELLIOT:** I could be him.
- *(elliot-is-here) Elliot Marsh is standing there in somebody else's scarf.* {1300}
- **CHARLIE:** Where did you come from?
- **ELLIOT:** The back seat.
- **DARIUS:** Of my car?
- **ELLIOT:** It's very clean.

### sun-vera-stairs
The stairs.
Ten forty. The floating stairs, the water underneath. He sits down one step below her. Nobody hurries. This one is never skipped past by a timer: every line waits.
- **ELI:** You knew the whole time.
- **VERA:** Since Monday.
- {900}
- **ELI:** Last night you said you wanted my number for the car.
- **VERA:** It was the car.
- {700}
- **ELI:** And the name.
- **VERA:** The name was funny.
- {1200}
- **ELI:** Is it still funny?
- *(the-water) Below them somebody's shoe goes past, floating.* {2200}
- **VERA:** You've got frosting on your sleeve.
- *(the-sleeve) She takes it off with her thumb. She does not move away.* {1800}
- **ELI:** So which was it? The car or the name?
- **VERA:** Ask me Monday.
- **ELI:** That's in an hour.
- **VERA:** In class.
- *(vera-goes-down) She goes down the stairs. She does not look back. At the curtain she does.* {2600}

## 11:00 PM · Pisces · `observatory`

### sun-marina
Marina introduces herself.
Outside Elysium. Two Porsches at the curb: his, and a silver Carrera GT he has never noticed, which has been parked near his since Friday.
- **MARINA:** I should've done this on Friday. Marina Delphine.
- **ELI:** Friday?
- **MARINA:** You held the door for me. At Altair.
- **ELI:** I did?
- **MARINA:** And last night you stood on my dress.
- **ELI:** Oh. Sorry.
- **MARINA:** That's what you said then.
- {600}
- **ELI:** I don't remember.
- **MARINA:** Nobody does. I'm in the photograph, at Bianca's. I'm the elbow.
- **MARINA:** Do you have a coat?
- **ELI:** In the car.
- **MARINA:** Bring it. It's cold up there.
- **ELI:** Up where?
- **MARINA:** Work. The white dome, on Conrad's mountain.
- **ELI:** That light was you?
- **MARINA:** It usually is. Follow me.

### text: sun-chair · 23:15
On the mountain road, behind her tail lights.
- `charlie` WE MADE IT BACK. 9 58
- `charlie` PEMBROKE IS AT THE LODGE GATE
- `charlie` HE HAS A CHAIR
- `charlie` AND A BLANKET
- `charlie` ELLIOT IS IN YOUR BED
- `charlie` HE BROUGHT HIS OWN PILLOW

### sun-sandwich
Marina's job.
The observatory. Red lamps, a white dome, a kettle. She hangs up her coat on a hook that is plainly hers.
- **ELI:** You work here?
- **MARINA:** Sundays. Nobody wants Sundays.
- *(sandwich) She unwraps a sandwich and holds out half.* {1300}
- **ELI:** What is it?
- **MARINA:** Tuna. I know.

### sun-chart
The man with the snake.
Optional, on the wall: an engraved star chart, very old. A tired man with a beard, holding a snake. Under him in capitals: SERPENTARIUS.
- **ELI:** Who's he?
- **MARINA:** That's you. They changed it.
- **ELI:** To what?
- **MARINA:** Something harder to spell.
- {700}
- **ELI:** He looks tired.
- **MARINA:** He's holding a snake.

### sun-terrace
Where everybody is.
The terrace. No moon. She points without looking.
- **ELI:** Which one's me?
- **MARINA:** You've set.
- **ELI:** I've what?
- **MARINA:** Gone down. Over there, behind the gas station.
- **ELI:** Great.
- **MARINA:** You're very big, though.
- {700}
- **ELI:** Which one's you?
- **MARINA:** There.
- **ELI:** I don't see anything.
- **MARINA:** No. I'm extremely faint.
- **ELI:** I can see that one.
- **MARINA:** That's a plane.
- {1500}
- **ELI:** Where's Vera?
- **MARINA:** Behind the sun. All month. She comes up when it does.
- **ELI:** When's that?
- **MARINA:** Seven eighteen.
- {1400}
- **MARINA:** I'll get you home for it.

### sun-essay
Ten past twelve.
- **ELI:** What time is it?
- **MARINA:** Ten past twelve.
- **ELI:** Oh, fuck.
- **MARINA:** What?
- **ELI:** It's Monday. I've got an essay due at eight. For Miss Sinclair.
- **MARINA:** What's the question?
- **ELI:** "Is character destiny?"
- **MARINA:** Is it?
- **ELI:** I haven't read the book.
- **MARINA:** How long does it have to be?
- **ELI:** A thousand words. Typed.
- *(the-terminal) She clears a sweater off an old terminal. Beside it, a printer with a box of star charts in it.* {1500}
- **MARINA:** It only prints on those.
- {800}
- **ELI:** What happens in "Julius Caesar"?
- **MARINA:** He dies.
- **ELI:** I got that part.
- *(he-types) The keys. The dome turns. In the slit of the dome the stars go by, quickly, and at the bottom of it fog comes up. Marina moves about him too fast to see: tea, a lamp, a look over his shoulder. He does not move. Then it is five to two.* {4200}

### sun-the-map
Two o'clock.
The terrace again. Fog has come in from the sea and filled everything below them. The lights of the city are a glow underneath it. Two cars, nose to the gate.
- **MARINA:** There. Now there's nobody.
- **ELI:** You wait for fog?
- **MARINA:** I don't like being watched.
- **ELI:** So how does anyone know if you win?
- **MARINA:** They ask me.
- {700}
- **ELI:** So this is it. You're the last one.
- **MARINA:** I'm always the last one.
- **ELI:** Where to?
- **MARINA:** Your school. The long way. Alexander drew it.
- *(the-map) She gives him a star chart. On the back, in marker, a line that goes nearly everywhere.* {1600}
- **ELI:** Alexander gets lost.
- **MARINA:** That's why it's two hundred miles.
- **ELI:** I've got class at eight.
- **MARINA:** Then don't stop.
- **ELI:** What happens if I lose?
- **MARINA:** You're late.

## 2:00 AM · The Long Way Home · `long-way-home`

Six pieces of road, one race, no cut. At each join the car goes into something, a fog bank, the pier shed, a tunnel, the shadow of the bridge tower. The player keeps driving in there, the clock on the dashboard runs on, and the light at the other end is later light. The gap between the two cars carries over. Charlie's radio is still in the car, and everybody is on thirteen.

Marina says one thing at the start and then nothing until the end. Everyone else talks. The player never has to answer.

### road: long-1-mountain
2:00 AM. Down from the observatory, into the fog.
- `grid` **MARINA:** Can you hear me?
- **ELI:** Yeah.
- **MARINA:** Good. I'm going to stop talking now.
- `at .38` **CONRAD:** Nineteen.
- **ELI:** Are you watching this?
- **CONRAD:** I'm in bed.
- `at .72` **CHARLIE:** Is this on?
- **ELI:** It's two in the morning.
- **CHARLIE:** I know! What are you doing?

### road: long-2-docks
2:25 AM. Out of the fog at the docks, past Siberia.
Gemma and two others come out of Kessler Street and ride beside him for half a mile.
- `at .12` **GEMMA:** Is that you? That's you! You're getting company!
- `at .27` **MARCUS:** Is that my bike?
- **GEMMA:** It's a car, Marcus.
- `at .42` **GIRL IN LINE:** I got to the front.
- **ELI:** What was it?
- **GIRL IN LINE:** The coat check.
- `at .60` **ODELL:** Morning, Porsche!
- **PRU:** He can't hear you. Press the button.
- **ODELL:** I'm pressing the button.
- `at .77` **NAOMI:** You're four minutes early.
- **GEMMA:** This is us! Go, go, go!

### road: long-3-waterfront
2:50 AM. The waterfront, past Altair.
The sidewalk outside Altair is full of people in evening clothes, waving at the wrong car.
- `at .03` **LEONARDO:** We're all outside! Wave!
- **ELI:** I'm driving.
- **LEONARDO:** Wave!
- `at .23` **ARIA:** I can hear two of you. Which one's winning?
- **MARINA:** Mm.
- **ARIA:** "Mm."
- `at .47` **BIANCA:** I've found a car with a tape deck.
- **ELI:** It's three in the morning.
- **BIANCA:** He's dreadful. I've heard both sides.
- `at .75` **SCARLETT:** Gloves.
- **ELI:** They're on.
- **SCARLETT:** Good. Don't look behind you.
- *(scarlett-lamp) In the mirror, very close, a headlamp comes on, and goes out again.* {1500}
- **SCARLETT:** I said don't look.

### road: long-4-coast
4:40 AM. The coast road.
No town, no lamps. A very slow light coming up behind the hills.
- `at .10` **CORALIE:** I'm on the beach! I made soup!
- **ELI:** It's twenty to five.
- **CORALIE:** It's really good soup!
- `at .33` **GRANT:** Would you mind slowing down by our gate. It's the dogs.
- *(the-dogs) Nine dogs, sitting in a row at the roadside, watching them come. Both cars lift. This is the one place she does.* {2400}
- **GRANT:** Thanks. Off you go.
- `at .62` **ALEXANDER:** I can see you! I'm waving!
- *(alexander-waves) A Ford GT on the shoulder with its hazard lights on, and a man on its roof with both arms in the air.* {1700}
- **ELI:** Are you okay?
- **ALEXANDER:** I'm out of gas! It's beautiful!
- `at .81` **ASHBY:** Eli? It's Ashby. It's four fifty-one.
- **ELI:** Are you writing this down?
- **ASHBY:** No. I just thought you'd want the time.

### text: long-texts · 06:05
Over the coast leg, for anybody who has not got a radio. One at a time, at the top of the screen.
- `owen` hi its owen. 206, next door
- `owen` paige wrote back
- `owen` she said hey
- `owen` with a period
- `owen` is that bad

### road: long-5-bridge
6:20 AM. The bridge and the tunnels.
The bridge is gray and then, at the second tower, not quite gray.
- `at .07` **CHARLIE:** You up?
- **ELI:** I'm driving.
- **CHARLIE:** Still? Is she hot?
- **MARINA:** Everyone can hear you.
- **CHARLIE:** Oh, fuck.
- `at .27` **JULIAN:** Is Charlie on here?
- **CHARLIE:** No.
- **JULIAN:** I should've told you about Nell.
- **CHARLIE:** You said Madrid, Julian.
- **JULIAN:** I know.
- {900}
- **CHARLIE:** Does she have a roommate?
- **JULIAN:** It's Tess, Charlie.
- `at .43` **DARIUS:** There's a clean shirt in your locker. It's not the one you'd pick.
- `at .60` **ELLIOT:** It's Elliot. I'm in your bed. Caldwell came in and said, "Goodnight, Mr. Ophiuchus."
- **ELI:** What'd you say?
- **ELLIOT:** "Yeah."
- `at .77` **SEBASTIAN:** Who's in the shower?
- **DARIUS:** Go back to sleep, Seb.
- `at .90` **THEO:** I moved the tower clock. You've got ten minutes.
- **ELI:** Moved it where?
- **THEO:** Back.

### road: long-6-pass
7:02 AM. Blackwood Pass.
Friday's road, the other way, as on Saturday night. In the last tunnel a single headlamp comes up in the mirror. She rides beside his door, where he was on Friday. The radio goes quiet.
- `at .14` **VERA:** It's quiet in there.
- **ELI:** I gave Bianca the tape.
- **VERA:** I know. She called and played it to me.
- {900}
- **VERA:** He's terrible.
- **ELI:** Yeah.
- `at .34` **VERA:** Don't brake here.
- `at .50` **EMMETT:** It's Emmett. I can hear you from my window.
- **ELI:** Can you?
- **EMMETT:** You're in third.
- **ELI:** Fourth.
- **EMMETT:** Nice.
- `at .75` *(sunrise) The road comes out of the trees at the top, and the sun comes up. Vera is in front of it.* {2600}
- **VERA:** Don't be late.
- *(vera-turns-off) She turns off by the girls' dormitory. What is left is two cars and six hundred meters.* {1400}
- `won` **MARINA:** Huh.
- **ELI:** What?
- **MARINA:** I've never seen one of these from behind.
- **ELI:** You drive one.
- **MARINA:** I'm always in it.
- `lost` **MARINA:** You're late.
- **ELI:** How late?
- **MARINA:** About a car.
- **ELI:** So that's it?
- **MARINA:** Everybody loses to me. The rule just says race.

## 7:20 AM · The Gates · `gates`

### sun-number
Above the school.
A turnout on the redwood lane, two hundred yards short of the Lodge Gate. Both engines ticking. The sun is on the clock tower, which says ten minutes less than it is.
- **ELI:** Can I get your number?
- **MARINA:** No.
- {800}
- **MARINA:** I have yours.
- *(the-chair) At the Lodge Gate, shut, a man in tweed gets up out of a folding chair. He folds the blanket. Beside him, immaculate, the Jaguar.* {2000}
- **MARINA:** Is that your headmaster?
- **ELI:** Yeah.
- **MARINA:** Is he any good?
- **ELI:** There's a picture. Nineteen sixty-one.
- **MARINA:** He can't stand loud cars?
- **ELI:** No.
- **MARINA:** Then he'll want the loud one.
- *(marina-goes) She goes past the gate in second, all ten cylinders. A moment later the Jaguar goes after her. It goes quite well.* {3400}

### sun-briggs
The service gate.
While the Jaguar is away, the back way in: round the outside of the car park by the lane, to the service gate in its west wall (the path to the Athletic Building). Lamps off, coasting. The gate is shut. Mr. Briggs, the groundskeeper, is standing on the other side of it with his dog.
- **MR. BRIGGS:** Nope.
- **ELI:** I was just—
- **MR. BRIGGS:** Nope.
- *(briggs-opens) He takes out his keys and opens it.* {2200}
- **MR. BRIGGS:** Mind the hedge.

### sun-quite-good
Inside the service gate, engine off.
Charlie's radio on the seat, very faint.
- **MARINA:** Your headmaster's quite good.

### text: unknown-number · 07:49
Word for word from the plan. Arrived, parked, nobody about. He takes the phone out to see the time.
- `unknown` welcome to the club, serpentarius.

## 8:02 AM · Late · `late-for-class`

The sneak is a proposal (see README): about a minute, and the play is in `docs/CAMPUS-ACTIVITIES.md`, section 2. Without it, go from the text straight to `mon-class`.

### mon-caldwell
The cloister.
Two lines in passing. Mrs. Caldwell, North Hall's housemother, is going the other way with a pile of sheets. From behind, Eli looks like Elliot; last night Elliot slept in Eli's bed.
- **MRS. CALDWELL:** Good morning, Mr. Marsh.
- **ELI:** Morning.
- **MRS. CALDWELL:** Tell Mr. Ophiuchus he talks in his sleep.

### mon-register-1
The register.
Room 12, the back door. Miss Sinclair has her back to the room, writing on the board and calling names over the chalk. While the chalk goes, he can move.
- **SINCLAIR:** Kingsley.
- **TRIPP:** Here.
- **SINCLAIR:** Marsh.
- **ELLIOT:** Here.
- **SINCLAIR:** Moretti.
- *(vera-at-the-chair) Vera is looking at the empty chair by the windows.* {1200}
- **VERA:** Here.
- **SINCLAIR:** Okafor.
- **DASH:** Here.

### mon-register-elliot
The register, his chair still empty.
Works once.
- **SINCLAIR:** Ophiuchus.
- **ELLIOT:** Here.
- *(chalk-stops) The chalk stops. It is a different "Here," lower, and rather good. The chalk goes on.* {1900}
- **SINCLAIR:** Park.

### mon-charlie
Charlie buys him time.
Once, when he is in the open and the sentence on the board is nearly finished.
- **CHARLIE:** Miss Sinclair? In the play. Why doesn't anyone just tell him?
- **SINCLAIR:** They do, Mr. Whitmore. Several times.
- **CHARLIE:** So he's an idiot.
- **SINCLAIR:** Keep going.

### mon-brooks
A foot in the aisle.
Brooks is asleep with his leg out. He opens one eye.
- **BROOKS:** Oh. Sorry.
- *(foot-moves) The foot goes in.* {700}

### mon-fitz-won
Somebody tries, if the Regents lost on Sunday.
Fitz has asked Vera out three times. He puts his hand up.
- **FITZ:** Miss Sinclair?
- **TRIPP:** No, he's good. You're good, aren't you, Fitz?
- **FITZ:** I'm good.

### mon-fitz-lost
Somebody tries, if the Regents won.
The same, but Tripp lets him get further. The chalk stops: the player has to freeze.
- **FITZ:** Miss Sinclair? Somebody's—
- *(chalk-stops) The chalk stops.* {1400}
- **SINCLAIR:** Somebody's what, Mr. Carrington?
- **TRIPP:** Wondering about the reading.
- **SINCLAIR:** I should think somebody is.

### mon-caught-1
Heard.
She does not turn round and she does not say who. He backs out into the corridor; everything he had used up is there again.
- **SINCLAIR:** Third board from the door. Everybody knows about that board. Again.

### mon-caught-2
Heard again.
- **SINCLAIR:** Better. No.

### mon-caught-3
The third time.
She writes until he is in his chair, however long that takes. Nobody can fail this.
- **SINCLAIR:** I'm now going to write out a very long quotation.

## 8:40 AM · English · `class`

### mon-class
English class.
He sits. Nobody looks at him. The star chart comes out of his jacket and goes on the desk, and his head goes down on it. The picture stays. The patches of sun slide along the wall and over his hair, the board fills up and is wiped, everybody round him turns pages too fast, and he does not move. Then the room slows down to one pair of heels.
- *(the-essays) Miss Sinclair comes down the row collecting essays. Four of them are on white paper. She slides the fifth out from under his arm: it is typed on the back of a star chart. She reads the first line. She turns it over and looks at the man with the snake. She turns it back, and reads the second line.* {5200}
- **SINCLAIR:** Mr. Ophiuchus.
- **ELI:** Hm?
- **SINCLAIR:** Was there something particularly exhausting about your weekend?
- *(vera-looks) Vera looks over at him from across the classroom.* {2600}
- *(eli-smiles) He smiles.* {1800}
- *(credits) Roll credits.* {0}

### text: after-credits
Optional, after the last name in the credits, on black.
- `charlie` SHE HAS A FRIEND
- `charlie` bro
