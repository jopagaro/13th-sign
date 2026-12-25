/* The 13th Sign · Friday night's reply choices (data for systems/choices.js).
 *
 * Seven moments. Each one is felt later the same night (a line, a text, a reply). None changes the story.
 * The first option of each is the script as written (the user's words where they are his: the classroom,
 * "check again"), so pressing E through a choice plays Friday exactly as before.
 *
 * Anchors are speaker + text of a line in the existing talk (curly or straight quotes, either). If a trim
 * takes the anchor out, that moment or later line is left out and the talk plays as it is.
 * New lines only use people already in that talk.
 *
 * Relationship values (flags rel.<who>): vera, aria, charlie, gemma, theo, tripp.
 */
(function (root) {
  'use strict';
  const C = root.Sign13Choices; if (!C) return;
  const Q = s => '\u201c' + s + '\u201d';          // Aria says your own word back, in quotes

  // ------------------------------------------------------------------ 1 · 3:15 PM, English class: Vera asks for his number
  C.moment({
    id: 'number', in: 'classroom',
    after: { who: 'VERA', text: 'Can I get your number?' },
    options: [
      { key: 'give', tone: 'Easy', label: 'Give it to her.', main: true, set: { vera: 1 } },
      { key: 'car', tone: 'Cocky', say: 'Is this about the car?', then: [{ who: 'VERA', text: 'Mostly.' }], set: { charlie: 1 } },
      { key: 'new', tone: 'Honest', say: "It's new. I don't know it yet.", then: [{ who: 'VERA', text: 'Then read it to me.' }], set: { vera: 2 } }
    ]
  });
  // → 10:38 PM, Room 207: Charlie heard all of it, and says so before "Did she text you yet?"
  C.vary({
    id: 'number-charlie', in: 'dorm-friday', before: { who: 'CHARLIE', text: 'Did she text you yet?' },
    lines: a => ({
      car: [{ who: 'CHARLIE', text: '\u201cIs this about the car?\u201d Who says that to her?' }, { who: 'ELI', text: 'It worked.' }],
      new: [{ who: 'CHARLIE', text: 'You read her your number off the phone.' }, { who: 'ELI', text: "It's new." }, { who: 'CHARLIE', text: 'Off the phone, Eli.' }]
    })[a.pick('number')]
  });
  // → 11:20 PM, outside Altair: after "my friends are at the bar", one more text from Vera
  C.text({
    id: 'number-vera', afterText: { from: 'vera', text: 'my friends are at the bar' }, delay: 2600,
    texts: a => ({ car: [{ from: 'vera', text: 'car stays outside' }], new: [{ from: 'vera', text: 'learn your number' }] })[a.pick('number')]
  });

  // ------------------------------------------------------------------ 2 · 3:40 PM, the quad: Tripp's "Elliot"
  C.moment({
    id: 'elliot', in: 'chirp',
    after: { who: 'TRIPP', text: 'Welcome to Redwood, Elliot.' },
    options: [
      { key: 'nod', tone: 'Let it go', label: 'Let it go.', main: true },
      { key: 'eli', tone: 'Flat', say: 'Eli.', then: [{ who: 'TRIPP', text: "That's what I said." }] },
      { key: 'trip', tone: 'Cocky', say: 'Thanks, Trip.', then: [{ who: 'TRIPP', text: "Two P's." }, { who: 'BROOKS', text: 'Two.' }], set: { tripp: -1 } }
    ]
  });
  // → North Hall's back stair, minutes later: Darius and Theo hear about it
  C.vary({
    id: 'elliot-stair', in: 'shortcut',
    after: [{ who: 'ELI', text: 'Sort of.' }, { who: 'DARIUS', text: 'You met Kingsley? Silver M6, collar up.' }],
    lines: a => ({
      trip: [{ who: 'ELI', text: 'I called him Trip.' }, { who: 'DARIUS', text: 'One P?' }, { who: 'ELI', text: 'One P.' }, { who: 'THEO', text: "He'll be up all night." }],
      eli: [{ who: 'ELI', text: 'He kept calling me Elliot.' }, { who: 'DARIUS', text: "He'll do that till you graduate." }]
    })[a.pick('elliot')]
  });
  // → 10:40 PM, North Hall corridor, if Eli stops by Tripp: he is still on it
  C.vary({
    id: 'elliot-hall', after: { who: 'BROOKS', text: 'Brave.' },
    lines: a => a.pick('elliot') === 'trip' ? [{ who: 'TRIPP', text: "Two P's, by the way." }, { who: 'BROOKS', text: 'Two.' }] : null
  });

  // ------------------------------------------------------------------ 3 · 10:38 PM, Room 207: "Well, fucking check again."
  C.moment({
    id: 'check', in: 'dorm-friday',
    after: { who: 'CHARLIE', text: 'Well, fucking check again.' },
    options: [
      { key: 'check', tone: 'Humor him', label: 'Check again.', main: true, set: { charlie: 1 } },
      { key: 'friend', tone: 'Promise', say: "If she has a friend, I'll ask.", then: [{ who: 'CHARLIE', text: 'Thank you.' }, { who: 'CHARLIE', text: 'Not in a weird way.' }], set: { charlie: 2 } },
      { key: 'cool', tone: 'Cocky', say: "She'll text.", then: [{ who: 'CHARLIE', text: 'Say it like you mean it.' }, { who: 'ELI', text: "She'll text." }] }
    ]
  });
  // → 3:40 AM, in the dark. The promise is remembered; "she'll text" is said back to him just before she does.
  C.vary({
    id: 'check-dark', in: 'bed-dark', after: { who: 'CHARLIE', text: 'Did you ask about the friend?' },
    lines: a => ({ friend: [{ who: 'CHARLIE', text: "You said you'd ask." }], cool: [{ who: 'CHARLIE', text: 'Say it. \u201cShe\u2019ll text.\u201d' }] })[a.pick('check')]
  });
  C.vary({
    id: 'check-stand', in: 'bed-stand', after: { who: 'CHARLIE', text: 'Does the friend have a friend?' },
    lines: a => ({ friend: [{ who: 'CHARLIE', text: 'You promised.' }], cool: [{ who: 'CHARLIE', text: 'Say it. \u201cShe\u2019ll text.\u201d' }] })[a.pick('check')]
  });

  // ------------------------------------------------------------------ 4 · 11:30 PM, Altair: Aria, "You're Vera's."
  C.moment({
    id: 'veras',
    after: { who: 'ARIA', text: "I'm Aria. You're Vera's." },
    replace: [{ who: 'ELI', text: 'No.' }],
    options: [
      { key: 'no', tone: 'Flat', say: 'No.', main: true, set: { aria: 1 } },
      { key: 'like', tone: 'Honest', say: "I'd like to be.", then: [{ who: 'ARIA', text: Q('Like to be.') }], set: { aria: 1, vera: 1 } },
      { key: 'nobody', tone: 'Cocky', say: "I'm nobody's.", then: [{ who: 'ARIA', text: Q('Nobody\u2019s.') }], set: { aria: 2, vera: -1 } }
    ]
  });
  // → 1:00 AM, Siberia, by the bikes: Aria tells Gemma what he said
  C.vary({
    id: 'veras-gemma', in: 'siberia-gemma', after: { who: 'GEMMA', text: 'Vera said you were taller.' },
    lines: a => ({
      like: [{ who: 'ARIA', text: "He'd like to be Vera's." }, { who: 'GEMMA', text: 'Does Vera know?' }, { who: 'ARIA', text: 'Ask her.' }],
      nobody: [{ who: 'ARIA', text: "He says he's nobody's." }, { who: 'GEMMA', text: 'Good. Then he can borrow things.' }]
    })[a.pick('veras')]
  });

  // ------------------------------------------------------------------ 5 · 11:40 PM, Altair: if he goes over to Vera, "Are you just going to stand here?"
  C.moment({
    id: 'stand', in: ['altair-vera-lost', 'altair-vera-won'],
    after: { who: 'VERA', text: 'Are you just going to stand here?' },
    options: [
      { key: 'go', tone: 'Go', label: 'Go over to Aria.', main: true },
      { key: 'stay', tone: 'Honest', say: 'For a minute.', then: [{ who: 'VERA', text: 'Okay.', pause: 900 }], set: { vera: 2 } },
      { key: 'allowed', tone: 'Cocky', say: 'Is that allowed?', then: [{ who: 'VERA', text: 'Not for long.' }], set: { vera: 1 } }
    ]
  });
  // → 3:40 AM, in the dark, when Charlie asks what she said
  C.vary({
    id: 'stand-bed', in: 'bed-stand', after: { who: 'CHARLIE', text: 'And?' }, replace: [{ who: 'ELI', text: 'I walked off.' }],
    lines: a => ({
      stay: [{ who: 'ELI', text: 'I stood there.' }, { who: 'CHARLIE', text: 'And then?' }, { who: 'ELI', text: 'She said okay. Then I walked off.' }],
      allowed: [{ who: 'ELI', text: 'I asked if that was allowed.' }, { who: 'CHARLIE', text: 'Was it?' }, { who: 'ELI', text: 'Not for long. I walked off.' }]
    })[a.pick('stand')]
  });

  // ------------------------------------------------------------------ 6 · 1:00 AM, Siberia: Theo and the key
  C.moment({
    id: 'key', in: 'siberia-theo',
    after: { who: 'THEO', text: 'It was in the pond.' },
    replace: [{ who: 'ELI', text: 'Here, though?' }, { who: 'THEO', text: 'Everybody with a bike ends up here.' }],
    options: [
      { key: 'here', tone: 'Flat', say: 'Here, though?', main: true, set: { theo: 1 } },
      { key: 'why', tone: 'Smart', say: 'Why was it in the pond?', then: [{ who: 'THEO', text: 'Same reason I was.' }], set: { theo: 1 } },
      { key: 'okay', tone: 'Honest', say: 'Are you okay?', then: [{ who: 'THEO', text: "I'm wet. That's different." }], set: { theo: 2 } }
    ]
  });
  // → 3:30 AM, the car park, Theo soaked by the Porsche
  C.vary({
    id: 'key-yard', in: 'yard', after: { who: 'THEO', text: 'It was a deep shortcut.' },
    lines: a => ({
      why: [{ who: 'ELI', text: 'Same reason?' }, { who: 'THEO', text: 'Different pond.' }],
      okay: [{ who: 'THEO', text: "Before you ask. I'm okay." }]
    })[a.pick('key')]
  });

  // ------------------------------------------------------------------ 7 · 1:05 AM, Siberia, by the bikes: "Do you ride?"
  C.moment({
    id: 'wheels', in: 'siberia-gemma',
    after: { who: 'GEMMA', text: 'Do you ride?' },
    replace: [{ who: 'ELI', text: 'A dirt bike.' }, { who: 'GEMMA', text: 'How many wheels?' }, { who: 'ELI', text: 'Two.' }],
    options: [
      { key: 'dirt', tone: 'Honest', say: 'A dirt bike.', main: true, set: { gemma: 1 } },
      { key: 'notreally', tone: 'Modest', say: 'Not really.', then: [{ who: 'GEMMA', text: "That's a yes." }], set: { gemma: 1 } },
      { key: 'marcus', tone: 'Cocky', say: 'Better than Marcus.', then: [{ who: 'MARCUS', text: 'Hey.' }, { who: 'GEMMA', text: 'Everybody rides better than Marcus.' }], set: { gemma: 2, aria: 1 } }
    ]
  });
  // → 3:15 AM, back at Siberia after the race, before Gemma asks his birthday. Reads the race result too.
  C.vary({
    id: 'wheels-after', in: 'siberia-after', before: { who: 'GEMMA', text: 'Did you ask him his birthday?' },
    lines: a => {
      const won = a.won('gemini'), k = a.pick('wheels');
      if (k === 'marcus') return won ? [{ who: 'MARCUS', text: 'Better than Marcus, he said.' }, { who: 'GEMMA', text: 'He was.' }]
        : [{ who: 'GEMMA', text: 'Better than Marcus, he said.' }, { who: 'MARCUS', text: "He wasn't." }];
      if (k === 'notreally') return won ? [{ who: 'GEMMA', text: Q('Not really.') + ' Then you won.' }] : [{ who: 'GEMMA', text: Q('Not really.') + " You weren't lying." }];
      if (k === 'dirt' && won) return [{ who: 'GEMMA', text: 'A dirt bike.' }, { who: 'ARIA', text: "Don't." }];
      return null;
    }
  });

  // ------------------------------------------------------------------ the night adds up: a text at 3:30 AM in the car park
  // Aria, if he kept her interested (rel.aria 2+). Her texts are whole sentences; braking is her running complaint.
  C.text({
    id: 'aria-late', step: 'service-entrance', delay: 5200, when: a => a.rel('aria') >= 2,
    texts: [{ from: 'aria', text: 'You brake less than you did.' }]
  });
})(typeof window !== 'undefined' ? window : globalThis);
