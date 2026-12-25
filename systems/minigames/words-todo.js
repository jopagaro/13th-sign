/* The 13th Sign · free time: PLACEHOLDER WORDS (activities, 24 Dec 2026).
 *
 * TODO(play-design): every line in this file is a placeholder for writing/play/classes.json and errands.json, written to the house voice
 * (writing/VOICE.md) and to docs/design/WEEKEND-PLAY.md §3-4 so the systems can be played, but not approved. play-design's generated
 * systems/dialogue-play.js replaces them by id: an id it puts in Sign13Data.dialogue (talks) or Sign13Data.playWords (game words) wins
 * over this file. Ids all start with `play-`. Nothing here is the user's own script.
 */
(function (root) {
  'use strict';
  const D = root.Sign13Data = root.Sign13Data || {};
  D.speakers = D.speakers || {};
  for (const [who, color] of [['FINCH', '#9aa7b5'], ['DARIUS', '#c9a24a'], ['SINCLAIR', '#c08497'], ['MR. THACKERAY', '#8fa58a'], ['MR. FENNIMORE', '#b59a7a'], ['MRS. CALDWELL', '#a89cc0']])
    D.speakers[who] = D.speakers[who] || { color };

  // ---------------------------------------------------------------- talks (Sign13.dialogue.play by id)
  D.playTodo = Object.assign(D.playTodo || {}, {
    // TODO(play-design) dinner in the Great Hall, Friday 6:00 (spec §1.2: friends, gossip, Julian's stories)
    'play-dinner': [
      { who: 'CHARLIE', text: 'I kept you a seat. I had to sit on it.' },
      { who: 'JULIAN', text: 'Tripp\u2019s father once bought a restaurant because they lost his coat.' },
      { who: 'CHARLIE', text: 'Did they find the coat?' },
      { who: 'JULIAN', text: 'They found it the next day. He kept the restaurant.' }
    ],
    // TODO(play-design) §4 #2 The phone in the library: it rings on the gallery; Mrs. Finch asks him to find it before she does
    'play-err-library-phone-ask': [
      { who: 'FINCH', text: 'That is a telephone.' },
      { who: 'FINCH', text: 'Somewhere on my gallery. It plays a tune.' },
      { who: 'FINCH', text: 'Find it and stop it. Quietly. If I find it, I keep it.' },
      { who: 'ELI', text: 'Okay.' }
    ],
    'play-err-library-phone-done': [
      { who: 'FINCH', text: 'Thank you.' },
      { who: 'FINCH', text: 'You walked. Nobody walks.' }
    ],
    // TODO(play-design) §4 #3 Darius's shirts: the laundry gave his six shirts to Brooks (swapped name tapes); Carrow's lobby rail
    'play-err-shirts-ask': [
      { who: 'DARIUS', text: 'The laundry gave my shirts to Brooks.' },
      { who: 'DARIUS', text: 'Six of them. Somebody swapped the name tapes.' },
      { who: 'DARIUS', text: 'They\u2019re on the rail in Carrow\u2019s lobby. If he wears one, it\u2019s ruined. It\u2019ll know.' },
      { who: 'ELI', text: 'I\u2019ll get them.' }
    ],
    'play-err-shirts-give': [
      { who: 'ELI', text: 'Six shirts.' },
      { who: 'DARIUS', text: 'He had them on the wrong hangers.' },
      { who: 'DARIUS', text: 'I do looks. For you, half.' }
    ],
    // TODO(play-design) Saturday 10:40: Tripp gets off his car and comes across the grass for Eli (round 3; then sat-quad, the approved talk)
    'play-sat-tripp-comes': [
      { who: 'TRIPP', text: 'Ophiuchus. I’ve been sitting on a car for ten minutes.' },
      { who: 'TRIPP', text: 'It’s my car. Still. Walk with me.' }
    ],
    // TODO(play-design) Friday 9:30 PM, out of bounds: Eli sees Briggs's light (spec §1.2, §2.1)
    'play-oob-briggs': [
      { who: 'ELI', text: 'Mr. Briggs. With a torch. Doing his round.' },
      { who: 'ELI', text: 'Nobody is supposed to be out here. So he’s looking for nobody.' }
    ],
    // TODO(play-design) Sunday at Ellery Cove, 3:25-3:55 (spec §1.5): the three things in the window
    'play-cove-wall': [
      { who: 'ELI', text: 'Boats with names like Second Wife and Tax Write-Off.' },
      { who: 'ELI', text: 'Tripp is pretending not to look over here. Brooks is not pretending.' }
    ],
    'play-cove-chowder': [
      { who: 'ELI', text: 'Clam chowder in a bread bowl. You eat the bowl. Nobody tells you that, you just do it.' }
    ],
    'play-cove-porsche': [
      { who: 'ELI', text: 'Odell brought it down. Not a scratch. Mirrors where I left them.' },
      { who: 'ELI', text: 'The seat\u2019s been moved back two notches. Odell is taller than he looks.' }
    ],
    // TODO(play-design) the pizza runs (spec §4 #1): when he runs with it
    'play-err-pizza-slide': [
      { who: 'ELI', text: 'It slides. Large pizzas slide. Walk.' }
    ]
  });

  // ---------------------------------------------------------------- words inside the games
  D.playTodoWords = Object.assign(D.playTodoWords || {}, {
    // TODO(play-design) §3.1 English, "The Red Pen": Eli's first draft of "Is character destiny?"
    'play-english': {
      word: [
        { text: 'Caesar ignores the soothsayer because he is ___.', right: 'proud', pompous: 'hubristically overweening', wrong: 'deaf', charlie: 'built different', yes: 'Yes. That\u2019s the whole play.', pompous_note: 'Two words doing the work of one.' },
        { text: 'Cassius has a lean and ___ look.', right: 'hungry', pompous: 'famished-cum-ravenous', wrong: 'sleepy', charlie: 'shady', yes: 'You read Act One.', no: 'He is planning a murder, Mr. Ophiuchus.' },
        { text: 'Brutus is not wicked. He is ___.', right: 'honourable', pompous: 'magnanimously virtuous', wrong: 'Roman', charlie: 'chill', no: 'They\u2019re all Roman.' },
        { text: 'The crowd changes its mind because a crowd is ___.', right: 'fickle', pompous: 'protean in its allegiances', wrong: 'tall', charlie: 'a crowd, bro' },
        { text: 'Antony says he comes to bury Caesar, not to ___ him.', right: 'praise', pompous: 'panegyrize', wrong: 'sell', charlie: 'roast', no: 'Not in this play.' },
        { text: 'Portia wounds herself to prove she can keep a ___.', right: 'secret', pompous: 'confidence inviolate', wrong: 'diary', charlie: 'man' }
      ],
      cut: [
        { text: 'Brutus very much believes he is doing the right thing.', dead: 1, yes: 'Better.' },
        { text: 'Caesar is actually warned three times and listens to none.', dead: 2, yes: 'Yes. "Actually" is a boy clearing his throat.' },
        { text: 'In my opinion character is the only destiny a person gets.', dead: 2, yes: 'It\u2019s your essay. Everything in it is your opinion.' },
        { text: 'Cassius is kind of jealous of a man he calls a god.', dead: 3, yes: 'He\u2019s jealous. Commit.' }
      ],
      line: [
        { text: 'Brutus could have said no. He was asked politely, by friends, at night.', options: ['He said yes because of who he was, and that was the whole tragedy.', 'Therefore, in conclusion, it can be said that destiny is, in a sense, character.', 'Basically he messed up big time.'], yes: 'That\u2019s a last line.' },
        { text: 'The soothsayer tells Caesar the date. Caesar has a speech instead of a plan.', options: ['He was warned by everyone and believed only himself.', 'This shows that warnings are important in our lives today.', 'Never skip the soothsayer.'], yes: 'Keep that.' },
        { text: 'Antony never lies in the speech. He only repeats a word until it means its opposite.', options: ['By the fourth "honourable", the crowd has its answer.', 'This is an example of irony, which is when something is ironic.', 'Lowkey genius.'], yes: 'Yes. Count them again.' },
        { text: 'Every man in the play thinks he is the exception.', options: ['None of them is.', 'It is my belief that, upon reflection, they are mistaken in this.', 'Plot twist: nobody is.'], yes: 'Short. Good.' }
      ],
      ask: ['Not that one.', 'Not that. You know why.', 'That one is Mr. Whitmore\u2019s.'],
      late: ['I\u2019ll choose, then.', 'Time. I\u2019ll take that as a no.']
    },
    // TODO(play-design) §3.2 Chemistry, "The Titration": Mr. Thackeray and Theo
    'play-chem': {
      clear: 'Still clear. You stopped at the interesting part.', faint: 'Palest pink. That\u2019s the one.', pink: 'Pink. Keen.',
      loud: 'That\u2019s not pale. That\u2019s a sweater.', magenta: 'Magenta. Mr. Thackeray writes something down.',
      flame: { copper: 'Copper. Green, like money nobody here has to think about.', sodium: 'Sodium. Orange. Every streetlight in the world.', lithium: 'Lithium. Crimson.', potassium: 'Potassium. Lilac. Nobody gets potassium.' },
      flameNo: 'No. That was ', flameLate: 'Mr. Thackeray names it himself. It hurts him.',
      theo: ['Put a bit more of the white one in. For science.', 'If you hold the loop in longer it goes a colour they don\u2019t have a name for.', 'Last one. Both beakers at once. Trust me.'],
      refuse: ['You don\u2019t. Theo looks disappointed in you, briefly.', 'You keep the loop where it is. Theo writes "coward" on his notes, neatly.', 'You don\u2019t. Theo does nothing either, which is new.'],
      along: ['A foam climbs out of the beaker and goes for the edge of the bench. MR. THACKERAY: "Mr. Ophiuchus. Why."', 'The flame goes a colour. Mr. Thackeray looks at it the way he looks at most things.', 'The foam reaches the floor. Theo slides a film canister into your blazer pocket.'],
      ignore: 'You let it pass. Theo does it himself, smaller.'
    },
    // TODO(play-design) §3.4 Games, "Dodgeball": the calls during play (the talks before and after are play-design's play-dodge-*)
    'play-dodge': {
      tired: 'Brooks has his hands on his knees. He says it\u2019s tactical.',
      roundWon: 'North Hall takes the round. Charlie bows to the balcony. The balcony is reading.',
      roundLost: 'Carrow takes the round. Tripp writes something on his hand.',
      tie: 'TRIPP: "Tie goes to Carrow." Nobody has heard of that rule, including Coach Donnelly.',
      caught: 'Caught. One of ours comes back off the bench.',
      caughtBrooks: 'Caught. Brooks looks at his own hands as if they did it.',
      eliCaught: 'Hollis catches it, and looks surprised. Eli walks to the bench.',
      eliOut: 'Below the shoulders. Eli goes down like a man in an opera, and walks to the bench.',
      foul: 'Head. The thrower is out. The hit boy lies down for a while, on principle.',
      trippNo: 'TRIPP: "Shoulder. Doesn\u2019t count." It counts. Coach Donnelly counts it.'
    },
    // TODO(play-design) §3.3 Art, "Still Life": Mr. Fennimore and the room
    'play-art': {
      laughs: ['Charlie laughs. Fitz turns to look.', 'Somebody laughs at the back. Fitz moves his chin.', 'Bram laughs behind his camera. Fitz adjusts.'],
      notes: {
        pomegranate: { good: 'MR. FENNIMORE: "A pomegranate. Unmistakably."', ok: 'Mr. Fennimore says it is "a fruit", generously.', bad: 'Mr. Fennimore asks what it was before.' },
        founder: { good: 'The founder looks as disappointed as he does in bronze.', ok: 'Mr. Briggs says it\u2019s a good likeness of somebody.', bad: 'Mr. Fennimore calls the founder "brave".' },
        fitz: { good: 'Fitz looks at it for a long time. "It\u2019s flattering." "It\u2019s accurate." "That\u2019s what I said."', ok: 'Fitz says the nose is wrong. The nose is right.', bad: 'Fitz says it looks like Brooks. Brooks agrees.' }
      }
    }
  });
})(typeof window !== 'undefined' ? window : globalThis);
