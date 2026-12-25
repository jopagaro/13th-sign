/* The 13th Sign · Friday dialogue and text threads (data only).
 * Spoken lines are word for word from docs/CAMPAIGN.md section 4 and section 9.
 *
 * Line format (see README.md):
 *   { who, text, pause, auto }   a spoken line; `pause` = ms of silence before it
 *   { cue, note, pause }         a beat with nothing on screen: the scene's onLine(who, line) callback gets
 *                                `line.cue` and has `pause` ms to play it (walk away, lean over, hand over a phone)
 */
(function (root) {
  'use strict';
  const D = root.Sign13Data = root.Sign13Data || {};
  D.dialogue = D.dialogue || {};
  D.texts = D.texts || {};

  // 3:15 PM, English classroom. CAMPAIGN.md "Revised opening dialogue".
  D.dialogue['classroom'] = [
    { cue: 'vera-approaches', note: 'Vera approaches Eli after English class.', pause: 1000 },
    { who: 'VERA', text: "Hey. You're Eli, right?" },
    { who: 'ELI', text: 'Yeah.' },
    { who: 'VERA', text: 'Is that your Porsche outside?' },
    { who: 'ELI', text: 'The red one?' },
    { who: 'VERA', text: 'Yeah.' },
    { who: 'ELI', text: 'Yeah, just got it.' },
    { who: 'VERA', text: "It's really nice." },
    { who: 'ELI', text: 'Thanks.' },
    { who: 'VERA', text: 'Can I get your number?' },
    { cue: 'eli-gives-number', note: 'Eli gives her his number.', pause: 1500 },
    { who: 'VERA', text: "Okay. I'll text you later." },
    { cue: 'vera-leaves', note: 'She leaves.', pause: 1500 },
    { cue: 'charlie-leans', note: 'Charlie immediately leans across his desk.', pause: 400 },
    { who: 'CHARLIE', text: 'Bro.' },
    { who: 'ELI', text: 'What?' },
    { who: 'CHARLIE', text: "She's so fucking hot." },
    { who: 'JULIAN', text: 'Did she just ask you for your number?' },
    { who: 'ELI', text: 'Yeah.' },
    { who: 'CHARLIE', text: "You've been here for like four fucking days." },
    { who: 'JULIAN', text: "I've been sitting next to her for two years." },
    { who: 'ELI', text: 'Have you ever spoken to her?' },
    { who: 'JULIAN', text: "That's not the point." }
  ];

  // Friday night in the dorm. CAMPAIGN.md "Ambient dormitory dialogue".
  D.dialogue['dorm-friday'] = [
    { who: 'CHARLIE', text: 'Did she text you yet?' },
    { who: 'ELI', text: 'No.' },
    { who: 'CHARLIE', text: 'Check.' },
    { who: 'ELI', text: 'I just checked.' },
    { who: 'CHARLIE', text: 'Well, fucking check again.' }
  ];

  // Saturday morning in the dorm (same section; kept here so it is not lost. Not used by the Friday mission).
  D.dialogue['dorm-saturday'] = [
    { who: 'JULIAN', text: 'Where the fuck were you last night?' },
    { who: 'ELI', text: 'In the city.' },
    { who: 'JULIAN', text: 'With who?' },
    { who: 'ELI', text: 'Vera.' },
    { who: 'CHARLIE', text: 'I fucking knew it.' },
    { who: 'SEBASTIAN', text: 'Was her friend there?' },
    { who: 'ELI', text: 'Which one?' },
    { who: 'SEBASTIAN', text: 'The really hot one.' },
    { who: 'ELI', text: "That doesn't narrow it down." }
  ];

  // 3:15 AM, Going Home. CAMPAIGN.md section 9. `delay` = ms before that text arrives.
  D.texts['charlie-room-checks'] = [
    { from: 'charlie', text: 'BRIGGS IS DOING ROOM CHECKS', delay: 600 },
    { from: 'charlie', text: 'bro', delay: 2600 },
    { from: 'charlie', text: 'BRO', delay: 1500 }
  ];

  // 11:20 PM, outside Altair. The two sentences Altair's own notice used to carry ("Go in." "My friends are at the bar."), typed the way Vera types.
  D.texts['vera-altair'] = [
    { from: 'vera', text: 'go in', delay: 900 },
    { from: 'vera', text: 'my friends are at the bar', delay: 2200 }
  ];

  // Aries, under the freeway. From writing/texts-friday-night.json (same words), where it was meant for the courtyard.
  D.texts['charlie-friend'] = [
    { from: 'charlie', text: 'ASK IF SHE HAS A FRIEND', delay: 500 },
    { from: 'charlie', text: 'NOT IN A WEIRD WAY', delay: 2600 },
    { from: 'charlie', text: 'SEB FELL ASLEEP COVERING FOR YOU', delay: 5000 }
  ];

  // 10:38 PM, Room 207: "Vera texts." The Lodge Gate, at the bottom of the student car park (the Front Gates are the east exit). From writing/texts-friday-night.json.
  D.texts['vera-gates'] = [
    { from: 'vera', text: 'hey', delay: 1200 },
    { from: 'vera', text: 'its vera', delay: 2600 },
    { from: 'vera', text: 'lodge gate', delay: 5200 },
    { from: 'vera', text: '11', delay: 1500 },
    { from: 'vera', text: 'bring the porsche', delay: 3200 }
  ];
})(typeof window !== 'undefined' ? window : globalThis);
