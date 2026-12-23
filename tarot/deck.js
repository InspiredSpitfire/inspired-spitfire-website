/* Brain-State Tarot — deck data. Every card carries a traditional name and a brand name.
   Suits: Wands = Feral (yellow), Swords = Froggy (aqua), Cups = Foggy (steel), Pentacles = Fried (orange). */
window.TAROT_DECK = (function () {
  'use strict';

  var SUITS = {
    feral:  { trad: 'Wands',     brand: 'Feral',  color: '#f0ee3c', text: '#f0ee3c', mood: 'Hyperfocused. Electric.',   model: 'Fable',  ask: 'Build it.',  element: 'Fire' },
    froggy: { trad: 'Swords',    brand: 'Froggy', color: '#85ced1', text: '#85ced1', mood: 'Restless. Leaping.',        model: 'Opus',   ask: 'Design it.', element: 'Air' },
    foggy:  { trad: 'Cups',      brand: 'Foggy',  color: '#a9b0b6', text: '#a9b0b6', mood: 'Low bandwidth. Scattered.', model: 'Sonnet', ask: 'Cowork it.', element: 'Water' },
    fried:  { trad: 'Pentacles', brand: 'Fried',  color: '#d97757', text: '#d97757', mood: 'Depleted. Post-burnout.',   model: 'Haiku',  ask: 'Just talk.', element: 'Earth' }
  };

  var ROMAN = ['0', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII', 'XIII', 'XIV', 'XV', 'XVI', 'XVII', 'XVIII', 'XIX', 'XX', 'XXI'];

  /* Major Arcana: [traditional, brand, accent, pattern, upright line, the move] */
  var MAJORS = [
    ['The Fool', 'The Fresh Tab', 'ice', 'dots', 'You have a blank page and zero plan. That is not a problem, that is your Tuesday.', 'Open one tab, only one. Start before you are ready.'],
    ['The Magician', 'The Prompt', 'pink', 'stripes', 'You have every tool on the table. The trick was never the tools.', 'Say the ask out loud in one sentence, then hand it to the robot.'],
    ['The High Priestess', 'The Hyperfocus', 'purple', 'fall', 'Four hours just vanished on you. Something got built, though.', 'Protect the trance. Phone in another room, water within reach.'],
    ['The Empress', 'The Builder', 'pink', 'cataract', 'You make things constantly. Ask your seventeen half-done projects.', 'Finish one. Ugly is fine, shipped beats pretty.'],
    ['The Emperor', 'The System', 'blue', 'squares', 'Structure is not your enemy. Structure built for someone else’s brain is.', 'Build the rule that chases you, not the one you have to chase.'],
    ['The Hierophant', 'The Course You Never Finished', 'purple', 'stripes', 'You are on module 3 of 12. Since March.', 'Stop buying courses. Use the one lesson you already paid for today.'],
    ['The Lovers', 'The Two Doors', 'pink', 'squares', 'Chat or Code, talk it out or build it out. Both are Claude, and you are stalling at the door.', 'Decide in ten seconds. The wrong door still goes somewhere.'],
    ['The Chariot', 'The Momentum', 'ice', 'cataract', 'You are moving. Do not reorganize the folder or pick a new font right now.', 'Ride it to the next checkpoint before you touch anything else.'],
    ['Strength', 'The Audacity', 'pink', 'blaze', 'You know that thing you get sent to HR for saying? Say it anyway, that is your brand.', 'Post the version that scares you a little.'],
    ['The Hermit', 'The Deep Work', 'purple', 'fall', 'Everyone wants a piece of you. The work wants all of you.', 'Ninety minutes, door closed, one thing. Then go be a person.'],
    ['Wheel of Fortune', 'The Algorithm', 'ice', 'blaze', 'It giveth, it taketh, and it does not care about your feelings.', 'Post anyway. You can outlast a wheel.'],
    ['Justice', 'The Receipt', 'blue', 'stripes', 'Your proof beats your vibes. Your screenshots beat your memory.', 'Keep the receipt. Every win, one folder.'],
    ['The Hanged Man', 'The Pause', 'purple', 'dots', 'Nothing is happening, and that is the point. You are upside down and seeing it clearly for once.', 'Stop pushing. Let the thing stay stuck until it tells you why.'],
    ['Death', 'The Pivot', 'pink', 'fall', 'Something of yours has to die so the next thing can live. Probably that offer nobody bought.', 'Kill it clean, write the post-mortem, move.'],
    ['Temperance', 'The Routine', 'ice', 'stripes', 'Not sexy, not viral. Just you doing the same small thing until it compounds.', 'Keep the one habit you will actually do and drop the other six.'],
    ['The Devil', 'The Doomscroll', 'blue', 'dots', 'Forty minutes. You were going to check one thing.', 'Put it down and delete the app for a day. You will survive.'],
    ['The Tower', 'The Burnout', 'pink', 'fall', 'It fell apart because you built it on fumes. The crash is the receipt, not the verdict.', 'Rest is your task today. Rebuild smaller and hand the rest to the robot.'],
    ['The Star', 'The Spark', 'ice', 'cataract', 'There it is, the idea that makes your hands twitch. Do not let it cool.', 'Capture it in thirty seconds, voice note counts. Then protect tomorrow for it.'],
    ['The Moon', 'The 3 A.M. Idea', 'purple', 'blaze', 'You were brilliant at three and suspicious at nine. Still worth a look.', 'Write it down and sleep. Judge it in daylight.'],
    ['The Sun', 'The Launch', 'pink', 'blaze', 'Live, loud, public. Your thing exists now and people can see it.', 'Tell everyone twice. The algorithm missed the first one.'],
    ['Judgement', 'The Comeback', 'ice', 'squares', 'You left and now you are back. Nobody noticed you were gone, which is great news.', 'Post like you never stopped. No apology tour.'],
    ['The World', 'Chaos, Mastered', 'blue', 'cataract', 'You closed the loop. The scattered pieces became a system.', 'Take the win out loud. Then open a fresh tab.']
  ];

  /* Pips: numerology per rank, written per suit so each line sounds like that brain. */
  var PIPS = {
    feral: [
      ['The spark landed and your hands are twitching. Something big wants to exist today.', 'Open Claude Code before the feeling fades.'],
      ['You have two ideas, both huge, both yours. You cannot build two cathedrals at once.', 'Pick the one you can show someone by Friday.'],
      ['Your first version works and people are looking. Momentum has friends now.', 'Invite help before you need it.'],
      ['You finished something. Actually finished it.', 'Celebrate out loud, then do not start four new things.'],
      ['Five tabs are fighting for your one brain. Everything is urgent, so nothing is.', 'Close four. Fight one battle.'],
      ['You won, and there were witnesses. Take the credit.', 'Screenshot the praise and file it in the receipts folder.'],
      ['You are defending the thing you built against people who built nothing.', 'Hold the line. Do not rebuild it to please them.'],
      ['Everything is moving fast and all at once, and that is your plan working.', 'Ship the batch. Polish later, if ever.'],
      ['You are tired, bruised and still standing. One more push.', 'Finish it today, not tomorrow.'],
      ['You are carrying all of it, every project and every promise. Your back is a to-do list.', 'Put three things down. Automate one, delete one.']
    ],
    froggy: [
      ['A clean idea just cut through your noise. You see it whole.', 'Sketch it now. Three versions, five minutes each.'],
      ['You have two options and your eyes are closed, pretending you cannot choose. You can.', 'Flip a coin and notice which side you hoped for.'],
      ['Someone said the quiet part and it landed on you.', 'Feel it for a day, then keep the useful half.'],
      ['Your brain is full. No new input, not even the fun kind.', 'Nap, walk, shower. The leap comes after.'],
      ['You won the argument and lost the afternoon.', 'Stop debating and go design the thing you were arguing about.'],
      ['You are leaving the mess behind and taking only the good ideas.', 'Move the project to a fresh board. Leave the clutter.'],
      ['You found a shortcut and you are a little too proud of it.', 'Ask if the hack survives next week. If not, do it properly.'],
      ['You are stuck in a loop of your own ideas, blindfolded by options.', 'Pick any exit. Movement beats the perfect choice.'],
      ['You are awake at night running the worst version of the plan.', 'Write the fear down. It is smaller on paper.'],
      ['You overthought it into the ground. The idea died in committee, and the committee was you.', 'Let it go. The next one is already loading.']
    ],
    foggy: [
      ['A soft start. Low stakes, warm cup, one gentle task for you.', 'Hand it your files and let it sort the pile.'],
      ['You found two things that fit together. A cowork, not a solo.', 'Share the screen and let the robot drive for a bit.'],
      ['Small win, and you shared it. Three people clapping in a group chat.', 'Thank them properly, then rest.'],
      ['You are bored of the good things. Nothing is wrong and nothing is fun.', 'Change the input, not the project. New playlist, new room.'],
      ['Three cups spilled, two still standing, and you are staring at the spill.', 'Turn around. Count what is still full.'],
      ['Nostalgia hour. Old projects, old you, old wins.', 'Steal one idea from past you. You were onto something.'],
      ['Seven shiny options are floating in your fog and none of them are real yet.', 'Template, not vision board. Pick one and fill it in.'],
      ['You are walking away from something that worked but stopped feeding you.', 'Leave quietly. No announcement needed.'],
      ['You are content, full and done for the day. Yes, that is allowed.', 'Enjoy it. Do not optimize it.'],
      ['Everything is fine and you can finally feel it.', 'Write down what fine looks like so you can find it again.']
    ],
    fried: [
      ['You planted a seed, small and slow. Not everything has to be a launch.', 'Do one boring task that future you will thank you for.'],
      ['You are juggling the budget, the body and the deadline. One is about to drop.', 'Drop the smallest one on purpose.'],
      ['You are doing teamwork tired. Somebody else can carry a corner.', 'Delegate the thing you keep redoing.'],
      ['You are holding on too tight. Money, time, energy, all clenched.', 'Spend a little of one and buy back some brain.'],
      ['You are out in the cold, walking past the door that is open.', 'Ask for the help. The door is right there.'],
      ['You are giving and getting in the right amounts for once.', 'Pay the person and pay yourself. Both count.'],
      ['You are staring at the slow-growing thing, wondering if it is worth it.', 'Check the numbers, not the feelings, then decide.'],
      ['Head down, repetitive, getting better at the craft nobody sees you doing.', 'One more rep, then stop on time.'],
      ['You earned this comfort. The garden you planted exhausted is blooming.', 'Sit in it. Plant nothing today.'],
      ['Your long game paid out. Systems, stuff that runs without you.', 'Document it so it survives your next crash.']
    ]
  };

  /* Courts: [traditional rank, brand rank, line, move] per suit. */
  var COURT_NAMES = [['Page', 'Rookie'], ['Knight', 'Rebel'], ['Queen', 'Architect'], ['King', 'Oracle']];
  var COURTS = {
    feral: [
      ['You have a new obsession, zero skills and infinite enthusiasm. Dangerous and adorable.', 'Learn it in public. Post the day-one mess.'],
      ['You are charging in with half a plan and a full tank. It gets built or it explodes.', 'Aim before you floor it. Then floor it.'],
      ['You are warm, loud and magnetic. People build things near you just to be near you.', 'Lead the room. Delegate the spreadsheet.'],
      ['You already see the finished thing. Everyone else is catching up.', 'Say the vision out loud once more, then let them run.']
    ],
    froggy: [
      ['You are curious about everything, committed to nothing and dangerously good at questions.', 'Ask the one question that unlocks the project.'],
      ['You are fast, sharp, three ideas ahead and one apology behind.', 'Finish one leap before the next.'],
      ['You are clear-eyed and done with excuses, yours included.', 'Cut the fluff out of the plan. All of it.'],
      ['You see the whole board. You pick the move and explain it once.', 'Make the call and write it down.']
    ],
    foggy: [
      ['You are soft and dreamy today, full of feelings and half-finished poems.', 'Capture the feeling. Build nothing yet.'],
      ['You are in love with the idea of the idea.', 'Date it for a week before you marry it.'],
      ['You know what everyone needs before they do. You forgot to ask yourself.', 'Put your own cup on the list.'],
      ['You are the calm one in the fog, steady hands when nobody else has them.', 'Keep the thing moving. Quietly counts.']
    ],
    fried: [
      ['You are learning the slow stuff: money, systems, sleep. The unglamorous syllabus.', 'Take the boring lesson seriously.'],
      ['You are reliable, methodical and allergic to shortcuts. You finish what the Feral rebel started.', 'One step, then the next. No skipping.'],
      ['You feed everyone, the body and the budget included. You get fed last, eventually.', 'Cook, rest, invoice. In that order.'],
      ['You built the empire, kept the receipts and slept eight hours. Suspicious, and correct.', 'Run the system. Stop proving yourself.']
    ]
  };

  var SUIT_ORDER = ['feral', 'froggy', 'foggy', 'fried'];
  var RANK_NAMES = ['Ace', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten'];
  var RANK_SHORT = ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10'];
  var PIP_PATTERNS = { feral: 'cataract', froggy: 'squares', foggy: 'stripes', fried: 'dots' };
  var COURT_PATTERNS = ['fall', 'blaze', 'squares', 'blaze'];

  function slug(s) { return s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, ''); }

  var cards = [];
  MAJORS.forEach(function (m, i) {
    cards.push({
      id: 'major-' + i, arcana: 'major', number: i, numeral: ROMAN[i],
      trad: m[0], brand: m[1], accent: m[2], pattern: m[3], seed: 'major-' + i,
      kickerTrad: ROMAN[i] + ' · Major Arcana', kickerBrand: ROMAN[i] + ' · Major Arcana · ' + m[0],
      line: m[4], move: m[5], slugTrad: slug(m[0]), slugBrand: slug(m[1])
    });
  });
  SUIT_ORDER.forEach(function (s) {
    var suit = SUITS[s];
    PIPS[s].forEach(function (p, i) {
      var tradName = RANK_NAMES[i] + ' of ' + suit.trad, brandName = RANK_NAMES[i] + ' of ' + suit.brand;
      cards.push({
        id: s + '-' + (i + 1), arcana: 'minor', suit: s, rank: i + 1, numeral: RANK_SHORT[i],
        trad: tradName, brand: brandName, accent: s, pattern: PIP_PATTERNS[s], seed: s + '-' + (i + 1),
        kickerTrad: suit.trad + ' · ' + suit.element, kickerBrand: suit.brand + ' · ' + suit.mood,
        line: p[0], move: p[1], slugTrad: slug(tradName), slugBrand: slug(brandName)
      });
    });
    COURTS[s].forEach(function (c, i) {
      var tradName = COURT_NAMES[i][0] + ' of ' + suit.trad, brandName = COURT_NAMES[i][1] + ' of ' + suit.brand;
      cards.push({
        id: s + '-court-' + i, arcana: 'minor', suit: s, rank: 11 + i, numeral: COURT_NAMES[i][0].charAt(0) === 'K' && i === 1 ? 'Kn' : COURT_NAMES[i][0].charAt(0),
        trad: tradName, brand: brandName, accent: s, pattern: COURT_PATTERNS[i], seed: s + '-court-' + i, court: i,
        kickerTrad: suit.trad + ' · Court · ' + COURT_NAMES[i][0], kickerBrand: suit.brand + ' · Court · ' + COURT_NAMES[i][0],
        line: c[0], move: c[1], slugTrad: slug(tradName), slugBrand: slug(brandName)
      });
    });
  });

  return { suits: SUITS, cards: cards, slug: slug };
})();
