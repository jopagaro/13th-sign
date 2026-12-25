/* The 13th Sign · Friday night: what Eli and the people around him say when he presses E on them (fun-reactions, 24 Dec 2026).
 *
 * Read by systems/interact13.js (see its header for the fields). Edit the words here; nothing else needs to change.
 * House voice (writing/VOICE.md): one line, two at most; clear first, then dry. Eli's lines are his thoughts (shown in italics).
 * Nobody says zodiac, sign, horoscope or club. Drivers never visibly drink. No line announces the plot.
 *
 * Places, by page and scene:
 *   opening  wing (the school building, 3:30 PM), yard (the quad and student car park, 3:30 PM and 10:50 PM),
 *            hall (North Hall, 3:30 PM and 10:40 PM), room (Room 207, 10:38 PM)
 *   altair   street (Marlowe Street outside Altair, 11:20 PM and 11:57 PM), club (inside Altair, 11:24 PM)
 *   siberia  siberia (the club at 1:00 AM, and 3:15 AM back from the docks)
 * Coordinates are each scene's own ground frame (x, y; z is the floor where a building has two).
 * Nothing here is on the 3:30 AM sneak back (step service-entrance: fun-sneak's).
 */
(function (root) {
  'use strict';
  const D = root.Interact13Data = root.Interact13Data || {};
  const day = c => c.step === 'hall';                    // the afternoon walk, 3:30 PM
  const late = c => c.step === 'going-home';             // Siberia at 3:15 AM, after the docks
  const W3 = 8.1, W0 = .3;                               // the school building's third floor and ground floor
  const GF = -3.06;                                      // North Hall's ground floor

  D.friday = {
    // ============================================================ THE SCHOOL (opening/)
    opening: [
      // ---------------- the school building, 3:30 PM, on his way out of Room 12 and down the stairs
      { id: 'wing-trophies', scene: 'wing', at: [29.45, 2.25], z: W3, r: 1.8, label: 'Trophy case', lines: [
        'Sailing cups back to 1931. Seventy-five years of winning sitting down.',
        'Every cup has the same six surnames on it. They take turns.'] },
      { id: 'wing-honours', scene: 'wing', at: [27.85, 4.6], z: W3, r: 1.5, label: 'Honours board', lines: [
        'Captains of the school since 1888. Four of them are called Kingsley.',
        'There\'s a gap for 1969. Nobody wanted to be in charge in 1969.'] },
      { id: 'wing-lockers', scene: 'wing', at: [25.5, 6.8], z: W3, r: 1.5, label: 'Lockers', lines: [
        'No locks on the lockers. Nobody here owns anything they\'d miss.'] },
      { id: 'wing-notices', scene: 'wing', at: [31.5, .4], z: W3, r: 1.5, label: 'Notice board', lines: [
        'Debating, chess, one lost cello. The cello has been lost since March.',
        '"Found: gold watch, by the pond." Three people have claimed it.'] },
      { id: 'wing-sebastian', scene: 'wing', person: 'sebastian', r: 1.7, label: 'Sebastian', lines: [
        { who: 'SEBASTIAN', text: 'Walk slower. You\'re making the rest of us look busy.' },
        { who: 'SEBASTIAN', text: 'I\'m going to sit at the bottom of the stairs. Then I\'ll see.' }] },
      { id: 'wing-teddy', scene: 'wing', person: 'teddy', r: 1.7, label: 'Teddy', lines: [
        { who: 'TEDDY', text: 'Is it true about the Porsche? Don\'t tell me. I want it to be true.' }] },
      { id: 'wing-clock', scene: 'wing', at: [25.95, 3.4], z: W0, r: 1.6, label: 'Long-case clock', lines: [
        'A grandfather clock. Of course it was somebody\'s grandfather\'s.',
        'Ten past nine. It\'s been ten past nine since before anybody\'s father.'] },
      { id: 'wing-menu', scene: 'wing', at: [26.75, 3.75], z: W0, r: 1.4, label: 'Dinner menu', lines: [
        'Friday: fish. Saturday: fish, in French.'] },
      { id: 'wing-founder', scene: 'wing', at: [28.85, 2.7], z: W0, r: 1.8, label: 'The founder', lines: [
        'Lord Ansel Redmayne, founder. He has the face of a man about to ask what your father does.',
        'He founded a school in California and still had himself painted in a fur collar.'] },
      { id: 'wing-bell', scene: 'wing', at: [33.3, 4.1], z: W0, r: 1.5, label: 'Office bell', lines: [
        '"Ring once." Under it, in pencil: "and wait." Under that: "and wait."'] },
      { id: 'wing-visitors', scene: 'wing', at: [32.95, -2.6], z: W0, r: 1.5, label: 'Visitors\' book', lines: [
        'The visitors\' book. Every parent writes in fountain pen, and half of them add the boat.'] },

      // ---------------- the quad and the car park: 3:30 PM (the afternoon's people) and 10:50 PM (empty, dark)
      { id: 'yard-curfew', scene: 'yard', at: [-20.7, 1.75], r: 1.6, label: 'Notice board', lines: [
        { text: 'HOUSE BY 9:30. LIGHTS OUT 10. CHAPEL SUNDAY. The whole weekend in three lines.' },
        { when: c => !day(c), text: 'Lights out at ten. It\'s ten to eleven. I\'m reading the rules on my way out.' }] },
      { id: 'yard-barrow', scene: 'yard', at: [-15.6, -13.8], r: 1.6, label: 'Wheelbarrow', lines: [
        { text: 'Mr. Briggs\'s barrow and rake. The only things here older than the money.' },
        { when: c => !day(c), text: 'His rake, left out for the morning. Mr. Briggs trusts the dark more than I do.' }] },
      { id: 'yard-founders', scene: 'yard', at: [-15.4, 23.3], r: 1.7, label: 'The founders', lines: [
        'THE FOUNDERS, in stone. Their great-grandsons park on the quad.'] },
      { id: 'yard-signpost', scene: 'yard', at: [3.05, -17.1], r: 1.5, label: 'Fingerpost', lines: [
        'North Hall, Carrow House, the chapel. No arrow for the way out. You\'re meant to ask.'] },
      { id: 'yard-bikes', scene: 'yard', at: [-7.4, -28.85], r: 1.8, label: 'Bike rack', lines: [
        'Six bikes, no locks. Stealing one here would mean wanting something.'] },
      { id: 'yard-silver911', scene: 'yard', at: [11.3, -34.3], r: 2.6, label: 'Silver 911', lines: [
        { text: 'Another 911. Older than mine, silver, looked after. Its owner checks mine every morning.' },
        { when: c => !day(c), text: 'The silver one\'s cold. Whoever owns it keeps curfew. Good for them.' }] },
      { id: 'yard-sedan', scene: 'yard', at: [-11.2, -35.2], r: 2.6, label: 'Grey sedan', lines: [
        { text: 'Mr. Hargreaves\'s. Parked dead center in the space. He measured.' },
        { when: c => !day(c), text: 'Mr. Hargreaves\'s car, nose to the gate. He likes to know he could leave.' }] },
      { id: 'yard-lodge', scene: 'yard', at: [12, -51.2], r: 2.2, label: 'Porter\'s lodge', lines: [
        { text: 'The porter\'s lodge. He waves every car through and remembers every one.' },
        { when: c => !day(c), text: 'The porter\'s light is on. The porter isn\'t. Keep walking.' }] },
      { id: 'yard-sam', scene: 'yard', person: 'SAM', r: 1.8, steps: ['hall'], label: 'Sam', lines: [
        { who: 'SAM', text: 'New boy. Is it true you drove here yourself? Like, personally?' }] },
      { id: 'yard-raj', scene: 'yard', person: 'RAJ', r: 1.8, steps: ['hall'], label: 'Raj', lines: [
        { who: 'RAJ', text: 'He\'s down two jet skis. I don\'t even want one. Where would I keep it?' }] },
      { id: 'yard-parker', scene: 'yard', person: 'PARKER', r: 1.8, steps: ['hall'], label: 'Parker', lines: [
        { who: 'PARKER', text: 'Bram\'s making a film. I\'m the lead. He hasn\'t said what it\'s about.' },
        { who: 'PARKER', text: 'We\'ve shot the ending four times. There\'s no beginning yet.' }] },
      { id: 'yard-callum', scene: 'yard', person: 'CALLUM', r: 1.8, steps: ['hall'], label: 'Callum', lines: [
        { who: 'CALLUM', text: 'Coach says I run like I\'m paid by the hour.' }] },
      { id: 'yard-briggs', scene: 'yard', person: 'BRIGGS', r: 1.9, steps: ['hall'], label: 'Mr. Briggs', lines: [
        { who: 'MR. BRIGGS', text: 'Off the edges, please. I\'ve just done the edges.' }] },

      // ---------------- North Hall: the corridor and common room (3:30 PM, and 10:40 PM with Mrs. Caldwell about), the ground floor
      { id: 'hall-portraits', scene: 'hall', at: [1.8, 5.5], z: 0, r: 1.6, label: 'Portraits', lines: [
        'Nine housemasters. Each one disappointed in a different direction.',
        { when: c => !day(c), text: 'Nine housemasters, and not one of them is looking at the stairs. Good.' }] },
      { id: 'hall-horse', scene: 'hall', at: [1.4, .42], z: 0, r: 1.4, label: 'Bronze horse', lines: [
        'A bronze horse. Its nose is shiny where a moustache keeps being drawn and cleaned off.'] },
      { id: 'hall-toby', scene: 'hall', person: 'toby', r: 1.7, steps: ['hall'], label: 'Toby', lines: [
        { who: 'TOBY', text: 'I write down who goes past. Don\'t worry. You\'re nobody yet.' }] },
      { id: 'hall-sebastian', scene: 'hall', person: 'sebastian', r: 1.9, steps: ['hall'], label: 'Sebastian', lines: [
        { who: 'SEBASTIAN', text: 'You again. Could you turn that lamp off? It\'s right there. By you.' }] },
      { id: 'hall-notices', scene: 'hall', at: [1.8, 29.6], z: 0, r: 1.5, label: 'Notice board', lines: [
        'Lights out at ten. Laundry Tuesdays. "Whoever took the kettle: we know."',
        { when: c => !day(c), text: '"Lights out at ten." I\'m dressed, and the lights are on. Two out of two.' }] },
      { id: 'hall-lost', scene: 'hall', at: [1.57, 30.4], z: 0, r: 1.3, label: 'Lost property', lines: [
        'Lost property. Three blazers, a cricket pad and an oar. Somebody lost an oar indoors.'] },
      { id: 'hall-boots', scene: 'hall', at: [1.56, 33.3], z: 0, r: 1.2, label: 'Muddy boots', lines: [
        'Charlie\'s boots, muddy. Charlie hasn\'t been outside since Tuesday.'] },
      { id: 'hall-darts', scene: 'hall', at: [2.75, 29], z: 0, r: 1.4, label: 'Dartboard', lines: [
        'The board is clean. The wall round it has had a very hard year.'] },
      { id: 'hall-tv', scene: 'hall', at: [4.36, 28.6], z: 0, r: 1.3, label: 'Television', lines: [
        'A television with a lace mat on it. Nobody has turned it on since it was given the mat.'] },
      { id: 'hall-phone', scene: 'hall', at: [-4.55, -4.85], z: GF, r: 1.4, label: 'House phone', lines: [
        'House phone. Eleven rules beside it. Rule eleven: "Mrs. Caldwell can hear you."'] },
      { id: 'hall-laundry', scene: 'hall', at: [-4.9, -11.9], z: GF, r: 1.4, label: 'Laundry notice', lines: [
        '"Name tapes in EVERYTHING." Somebody\'s written his name on the notice.'] },

      // ---------------- Room 207, 10:38 PM: waiting for her text
      { id: 'room-charlie', scene: 'room', person: 'charlie', r: 1.6, steps: ['room'], label: 'Charlie', lines: [
        { who: 'CHARLIE', text: 'Don\'t look at me. Look at your phone. It\'s more likely to have news.' },
        { who: 'CHARLIE', text: 'If she says no, I knew. If she says yes, I also knew.' }] },
      { id: 'room-homework', scene: 'room', at: [2.4, 3.45], r: 1.2, steps: ['room'], label: 'Homework', lines: [
        'Three pages for Miss Sinclair by Monday. I have the title. It\'s a good title.'] },
      { id: 'room-helmet', scene: 'room', at: [5.6, 5.0], r: 1.2, steps: ['room'], label: 'Helmet', lines: [
        'My helmet. Mrs. Caldwell thinks it\'s for a bicycle. I let her.'] },
      { id: 'room-calendar', scene: 'room', at: [3.37, 5.3], r: 1.0, steps: ['room'], label: 'Calendar', lines: [
        'Friday ringed in red, in Charlie\'s pen. "BIG NIGHT?" The question mark is doing a lot.'] },
      { id: 'room-poster', scene: 'room', at: [2.1, 1.42], r: 1.0, steps: ['room'], label: 'Poster', lines: [
        'Gran Premio della Notte, San Lazaro. Charlie thinks it\'s a band.'] }
    ],

    // ============================================================ ALTAIR (altair-one/)
    altair: [
      // ---------------- Marlowe Street, 11:20 PM, and again at 11:57
      { id: 'st-rope', scene: 'street', at: [8.7, 26.45], r: 1.4, label: 'The rope', lines: [
        'The rope\'s unhooked. It isn\'t there to stop you. It\'s there so they can watch you step over it.'] },
      { id: 'st-doorman', scene: 'street', person: 'doorman', r: 1.8, label: 'Doorman', lines: [
        { who: 'DOORMAN', text: 'You\'re on the list. I can tell. You look like a list.' },
        { when: c => c.step !== 'leaving' && c.won('race') === true, who: 'DOORMAN', text: 'You came in on her back wheel. Whole street saw. Go on in.' },
        { when: c => c.step !== 'leaving' && c.won('race') === false, who: 'DOORMAN', text: 'The Ducati got here first. She said you\'d be along.' },
        { when: c => c.step === 'leaving', who: 'DOORMAN', text: 'Leaving before midnight? People will say you had somewhere to be.' }] },
      { id: 'st-marina', scene: 'street', person: 'Marina', r: 1.6, label: 'In the queue', lines: [
        { who: 'MARINA', text: 'We\'re not waiting. We\'re being seen waiting. It\'s different.' }] },
      { id: 'st-valet', scene: 'street', at: [6.5, 28.25], r: 1.5, label: 'Valet stand', lines: [
        'VALET, in gold. The valet is up the street, asleep at the wheel of somebody else\'s car.'] },
      { id: 'st-ducati', scene: 'street', at: [4.72, 17.05], r: 1.9, label: 'Her Ducati', lines: [
        { when: c => c.step !== 'leaving', text: 'Her Ducati, still ticking. Parked facing out. She plans to leave fast.' },
        { when: c => c.step === 'leaving', text: 'A dry patch where her bike was. Still warm. I\'m not touching the road to check.' }] },
      { id: 'st-ariacar', scene: 'street', at: [4.52, 12.3], r: 2.6, label: 'The red car', lines: [
        { text: 'A red car with no dust on it. It hasn\'t been anywhere it didn\'t want to go.' },
        { when: c => c.step === 'leaving', text: 'Aria\'s. Engine still warm from the drive in. She doesn\'t let it get cold.' }] },
      { id: 'st-meter', scene: 'street', at: [6.02, 20.1], r: 1.2, label: 'Parking meter', lines: [
        'Free after six. The only free thing on this street.'] },
      { id: 'st-boutique', scene: 'street', at: [10.3, 11.6], r: 1.6, label: 'Oriel & Vane', lines: [
        'ORIEL & VANE. One handbag in the window. CLOSED, so you want it.'] },
      { id: 'st-grate', scene: 'street', at: [7.6, 16.2], r: 1.3, label: 'Steam', lines: [
        'Steam out of a grate, lit blue. Even the street is trying to get in.'] },

      // ---------------- inside Altair, 11:24 PM
      { id: 'cl-bartender', scene: 'club', person: 'bartender', r: 2.3, label: 'Bartender', lines: [
        { who: 'BARTENDER', text: 'Ginger ale. Don\'t tell me. It\'s the car keys.' },
        { when: c => c.won('race') === true, who: 'BARTENDER', text: 'You kept up with Moretti? This one\'s on the house. Still ginger ale.' }] },
      { id: 'cl-tap', scene: 'club', at: [2.44, 10.02], r: 1.3, label: 'Beer tap', lines: [
        'A beer tap, gleaming. Nobody here drinks anything that doesn\'t come with a story.'] },
      { id: 'cl-helmet', scene: 'club', at: [-2.47, 12.4], r: 1.3, label: 'The ledge', lines: [
        { text: 'Her helmet on the ledge. Close enough to grab on the way out.' },
        { when: c => c.veraGone, text: 'The ledge, empty. Helmet, glass, Vera. In that order, I\'d guess.' }] },
      { id: 'cl-booth', scene: 'club', person: 'booth', r: 1.6, label: 'Booth', lines: [
        { who: 'GUEST', text: 'They\'re all taken. They were taken in the spring.' }] },
      { id: 'cl-stool', scene: 'club', person: 'stool', r: 1.4, label: 'At the bar', lines: [
        { who: 'GUEST', text: 'I\'m waiting for someone who\'s late on purpose. You\'re not him.' }] },
      { id: 'cl-window', scene: 'club', at: [4.2, 19.9], r: 1.8, label: 'Harbour window', lines: [
        'The harbour, the bridge, the lights on the water. They charge for the view by never mentioning it.'] },
      { id: 'cl-sofa', scene: 'club', person: 'sofa', r: 1.7, label: 'On the sofa', lines: [
        { who: 'GUEST', text: 'Are you somebody? You have the face of somebody\'s son.' }] },
      { id: 'cl-dj', scene: 'club', person: 'dj', r: 1.9, label: 'DJ', lines: [
        { who: 'DJ', text: 'No requests. That was a request.' }] }
    ],

    // ============================================================ SIBERIA (siberia/)
    siberia: [
      { id: 'sb-flyers', scene: 'siberia', at: [1.29, -3.9], r: 1.4, label: 'Flyers', lines: [
        'PERMAFROST. ZERO KELVIN. COLD ROOM. Every night here is named after a fridge.'] },
      { id: 'sb-crts', scene: 'siberia', at: [-.83, -2.2], r: 1.2, label: 'Televisions', lines: [
        'Two TVs on the floor, showing snow. It\'s art, or it\'s broken. Same price.'] },
      { id: 'sb-prices', scene: 'siberia', at: [5.3, 10.3], r: 2.2, dz: .8, label: 'Price board', lines: [
        { text: 'ICE WATER, 2. Aria said not to order the water. Now I want to.' },
        { when: c => !!c.flag('dlg.siberia-barman'), text: 'ICE WATER, 2. He charged nine. The ice must be local.' }] },
      { id: 'sb-dancer', scene: 'siberia', person: 'black_shirt', r: 1.5, label: 'Dancing', lines: [
        { who: 'DANCER', text: 'Don\'t. You dance like you\'re parallel parking.' },
        { when: late, who: 'DANCER', text: 'You smell like the docks. It\'s working, actually.' }] },
      { id: 'sb-dj', scene: 'siberia', at: [0, 16.2], r: 1.4, dz: .8, label: 'DJ', lines: [
        { who: 'DJ', text: 'It\'s not loud. You\'re near it.' },
        { when: late, who: 'DJ', text: 'Back already? The docks are quicker at night.' }] },
      { id: 'sb-tvwall', scene: 'siberia', at: [-2.6, 16.2], r: 1.4, dz: .8, label: 'Television wall', lines: [
        'Twenty-six televisions. Three are dead. Nobody\'s noticed, or they\'re the best three.'] },
      { id: 'sb-kegs', scene: 'siberia', at: [5.55, 3.6], r: 1.4, dz: .8, label: 'Kegs', lines: [
        'Kegs, in a cage. The beer here has a record.'] },
      { id: 'sb-machines', scene: 'siberia', at: [5.2, 16.0], r: 1.5, dz: .8, label: 'The cage', lines: [
        'A cage of old computers, blinking. It runs the lights, or a bank.'] },
      { id: 'sb-extinguisher', scene: 'siberia', at: [1.62, .35], r: 1.3, dz: .8, label: 'Extinguisher', lines: [
        'Fire extinguisher. Last inspected 1997, by someone called "Yes."'] },
      { id: 'sb-prudence', scene: 'siberia', person: 'PRUDENCE', r: 1.5, label: 'At the bar', lines: [
        { who: 'PRUDENCE', text: 'Are you with the bikes? You don\'t look like the bikes.' },
        { when: late, who: 'PRUDENCE', text: 'Now you look like the bikes.' }] },
      { id: 'sb-gemmabike', scene: 'siberia', at: [-5.85, 15.55], r: 1.9, dz: .8, label: 'Blue bike', lines: [
        { text: 'A blue bike, cleaner than the rest. Whoever owns it lends out the others.' },
        { when: c => !!c.flag('dlg.siberia-gemma'), text: 'Gemma\'s. Spotless, never lent. She lends Marcus\'s.' }] },
      { id: 'sb-theobike', scene: 'siberia', at: [-5.8, 16.9], r: 1.9, dz: .8, label: 'Silver bike', lines: [
        { text: 'A silver bike with the key in it. Somebody spent all evening looking for that key.' },
        { when: c => !!c.flag('dlg.siberia-theo'), text: 'Theo\'s. The key is in it. He looked for it in his other jacket for an hour.' }] },
      { id: 'sb-engines', scene: 'siberia', at: [-4.8, 17.8], r: 1.3, dz: .8, label: 'The plate', lines: [
        { text: '"ENGINES OFF PAST THIS LINE." There\'s a tire mark straight through the line.' },
        { when: late, text: '"ENGINES OFF PAST THIS LINE." Two of the tire marks are mine now.' }] },
      { id: 'sb-ink', scene: 'siberia', person: 'ink_shirt', r: 1.6, label: 'By the bikes', lines: [
        { who: 'RIDER', text: 'You came in the front? Brave. The front is for people who pay.' },
        { when: c => !late(c) && !!c.flag('dlg.siberia-gemma'), who: 'RIDER', text: 'You\'re on Marcus\'s? Everyone\'s going to watch. Not for you.' },
        { when: c => late(c) && c.won('gemini') === true, who: 'RIDER', text: 'You beat Aria. I\'d leave before she finishes being nice about it.' },
        { when: c => late(c) && c.won('gemini') === false, who: 'RIDER', text: 'Second on a borrowed bike. Marcus will tell it as first.' }] }
    ]
  };
})(typeof window !== 'undefined' ? window : globalThis);
