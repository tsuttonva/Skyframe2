// One shape for every style. style: faces | where | timeline | alibi | case.
// The checker (tests/validate.js) proves the answer:
//   faces:    clue.ok(look)     true if that look fits the clue
//   where:    clue.ok(places)   true if that seating fits; culprit was in scene.crime
//   timeline: culprit is the only one alone for span.alone minutes
//   case:     clue.cuts         who this clue rules out
//   alibi:    a judgement call, so a person has to check it
const look = (hat, glasses, bandana) => ({ hat, glasses, bandana });
const at = (h, m) => h * 60 + m;

export const puzzles = [
  { style: 'alibi', title: 'Who took the gold mask?', answer: 'Theo',
    setup: "It vanished from a New York museum at midnight. One alibi can't be true.", clues: [],
    suspects: [
      { name: 'Ivy', quote: 'I was on a video call to Japan. It was the middle of the day there.' },
      { name: 'Gus', quote: 'I was in the park, listening to an owl.' },
      { name: 'Theo', quote: 'I was in the garden, checking the time on the sundial.' },
      { name: 'Uma', quote: 'I was at a diner, eating pancakes.' }],
    why: 'A sundial is no use at midnight. It needs the sun.' },

  { style: 'faces', title: 'Who popped the party balloons?', answer: 'Max', setup: 'Three guests saw the culprit run.',
    clues: [
      { text: 'They had glasses on.', ok: l => l.glasses },
      { text: "They weren't wearing a hat.", ok: l => !l.hat },
      { text: "Their bandana was the same color as Ivy's.", ok: l => l.bandana === 'red' }],
    suspects: [
      { name: 'Uma', look: look(true, false, 'green') }, { name: 'Max', look: look(false, true, 'red') },
      { name: 'Bea', look: look(true, true, 'red') }, { name: 'Gus', look: look(false, false, 'green') },
      { name: 'Ivy', look: look(true, false, 'red') }, { name: 'Theo', look: look(false, true, 'green') }],
    why: 'Max, Bea and Theo wore glasses. Bea had a hat on, and Theo wore green.' },

  { style: 'where', title: 'Who let the parrot out of the attic?', answer: 'Ivy',
    setup: 'Each suspect was in a different place: pool, kitchen, garage or attic. Only one person was in each. The culprit was in the attic.',
    scene: { places: ['pool', 'kitchen', 'garage', 'attic'], crime: 'attic' },
    clues: [
      { text: 'Theo was at the pool or in the garage.', ok: p => ['pool', 'garage'].includes(p.Theo) },
      { text: 'Either Max or Uma was busy cooking in the kitchen.', ok: p => p.Max === 'kitchen' || p.Uma === 'kitchen' },
      { text: 'Uma came back from a swim, dripping wet.', ok: p => p.Uma === 'pool' }],
    suspects: [{ name: 'Max' }, { name: 'Ivy' }, { name: 'Uma' }, { name: 'Theo' }],
    why: 'Uma was at the pool, so Theo was in the garage and Max was cooking. That leaves Ivy in the attic.' },

  { style: 'timeline', title: 'Who painted the statue pink?', answer: 'Uma',
    setup: 'It took 15 minutes alone in the courtyard. The bars show who was there, and when.', clues: [],
    span: { from: at(8, 0), to: at(9, 0), step: 15, alone: 15 },
    suspects: [
      { name: 'Theo', in: at(8, 0), out: at(8, 15) }, { name: 'Ivy', in: at(8, 10), out: at(8, 30) },
      { name: 'Gus', in: at(8, 20), out: at(8, 40) }, { name: 'Uma', in: at(8, 35), out: at(9, 0) }],
    why: 'Uma was alone from 8:40 to 9:00. Nobody else had more than 10 minutes.' },

  { style: 'case', title: 'Who stole the prize pumpkin?', answer: 'Gus', setup: 'It vanished from the garden between 8 and 9 pm.',
    clues: [
      { text: 'It was far too heavy to carry. Wheel tracks lead away.', cuts: ['Ivy'] },
      { text: "The dog next door barks at strangers. It didn't bark.", cuts: ['Max'] },
      { text: 'Anyone seen elsewhere at the time is innocent.', cuts: ['Bea'] }],
    suspects: [
      { name: 'Bea', facts: ['Owns a wheelbarrow', 'Walks the dog daily', 'Sang on stage from 7:30 to 9:30'] },
      { name: 'Gus', facts: ['Owns a wheelbarrow', 'Walks the dog daily', 'Home alone all evening'] },
      { name: 'Ivy', facts: ['Only has a backpack', 'The dog is hers', 'Home alone all evening'] },
      { name: 'Max', facts: ['Owns a wheelbarrow', 'Moved to town today', 'Home alone all evening'] }],
    why: 'Ivy had no wheels, the dog would have barked at Max, and Bea was on stage.' },

  { style: 'alibi', title: 'Who stole the lighthouse lamp?', answer: 'Max',
    setup: "It went missing in Maine at noon on the Fourth of July. One alibi can't be true.", clues: [],
    suspects: [
      { name: 'Bea', quote: 'I was on the phone to Sydney. It was already July 5 there.' },
      { name: 'Theo', quote: 'I was ice-skating at the indoor rink.' },
      { name: 'Max', quote: 'I was at the post office counter, mailing a package.' },
      { name: 'Uma', quote: 'I was grilling corn in the backyard.' }],
    why: 'Post offices are closed on the Fourth of July.' },

  { style: 'where', title: 'Who rang the tower bell?', answer: 'Bea',
    setup: 'Each suspect was in a different place: tower, chapel, cellar or stable. Only one person was in each. The culprit was in the tower.',
    scene: { places: ['tower', 'chapel', 'cellar', 'stable'], crime: 'tower' },
    clues: [
      { text: 'One of Gus and Ivy was in the cellar. The other was in the stable.', ok: p => ['cellar', 'stable'].includes(p.Gus) && ['cellar', 'stable'].includes(p.Ivy) },
      { text: 'The person in the chapel saw Bea run past the window.', ok: p => p.Bea !== 'chapel' }],
    suspects: [{ name: 'Theo' }, { name: 'Bea' }, { name: 'Ivy' }, { name: 'Gus' }],
    why: "Gus and Ivy fill the cellar and stable. Bea wasn't in the chapel, so Theo was, and Bea was in the tower." },

  { style: 'faces', title: 'Who stole the garden gnome?', answer: 'Theo', setup: 'Two neighbors saw the thief.',
    clues: [
      { text: 'The thief wore a hat or glasses, but not both.', ok: l => l.hat !== l.glasses },
      { text: "The thief's bandana was a different color from Gus's.", ok: l => l.bandana !== 'blue' }],
    suspects: [
      { name: 'Uma', look: look(true, true, 'red') }, { name: 'Max', look: look(true, false, 'blue') },
      { name: 'Bea', look: look(false, true, 'blue') }, { name: 'Gus', look: look(true, true, 'blue') },
      { name: 'Ivy', look: look(false, false, 'red') }, { name: 'Theo', look: look(true, false, 'red') }],
    why: "Only Max, Bea and Theo wore just one of the two, and only Theo's bandana isn't blue." },

  { style: 'timeline', title: 'Who ate the birthday cake?', answer: 'Max',
    setup: 'It took 10 minutes alone in the kitchen. The bars show who was there, and when.', clues: [],
    span: { from: at(2, 0), to: at(3, 0), step: 15, alone: 10 },
    suspects: [
      { name: 'Bea', in: at(2, 0), out: at(2, 20) }, { name: 'Uma', in: at(2, 5), out: at(2, 30) },
      { name: 'Max', in: at(2, 25), out: at(2, 50) }, { name: 'Gus', in: at(2, 45), out: at(2, 55) }],
    why: 'Max was alone from 2:30 to 2:45. Nobody else had more than five minutes.' },

  { style: 'where', title: 'Who took the ring from the study?', answer: 'Gus',
    setup: 'Each suspect was in a different place: kitchen, study, garage or garden. Only one person was in each. The culprit was in the study.',
    scene: { places: ['kitchen', 'study', 'garage', 'garden'], crime: 'study' },
    clues: [
      { text: 'Bea was in the garage or the garden.', ok: p => ['garage', 'garden'].includes(p.Bea) },
      { text: 'Max never set foot in the kitchen or the study.', ok: p => !['kitchen', 'study'].includes(p.Max) },
      { text: 'Uma phoned the person in the study.', ok: p => p.Uma !== 'study' }],
    suspects: [{ name: 'Uma' }, { name: 'Max' }, { name: 'Bea' }, { name: 'Gus' }],
    why: 'Bea and Max fill the garage and garden. Uma phoned the study, so Uma was in the kitchen.' },

  { style: 'alibi', title: 'Who stole the surfboard?', answer: 'Bea',
    setup: "It vanished in Sydney, Australia, at 3 pm on New Year's Day. One alibi can't be true.", clues: [],
    suspects: [
      { name: 'Uma', quote: 'I was swimming at the beach.' },
      { name: 'Max', quote: "I was on the phone to New York. It was still New Year's Eve there." },
      { name: 'Bea', quote: 'I was shoveling snow off my driveway.' },
      { name: 'Gus', quote: 'I was at a barbecue in the park.' }],
    why: 'January is the middle of summer in Sydney.' },

  { style: 'case', title: 'Who tore the last page out of the mystery novel?', answer: 'Gus',
    setup: 'It happened during a storm, while the power was out in the whole house.',
    clues: [
      { text: 'Wet footprints lead to the bookshelf.', cuts: ['Ivy'] },
      { text: 'The book was on the top shelf, with nothing to climb on.', cuts: ['Max'] },
      { text: "The culprit's alibi can't be true.", cuts: ['Uma', 'Max', 'Ivy'] }],
    suspects: [
      { name: 'Uma', facts: ['Tall, caught in the rain'], quote: 'I was reading by candlelight.' },
      { name: 'Max', facts: ['Short, caught in the rain'], quote: 'I was hunting for a flashlight.' },
      { name: 'Gus', facts: ['Tall, caught in the rain'], quote: 'I was watching the big TV in the den.' },
      { name: 'Ivy', facts: ['Tall, indoors all evening'], quote: 'I was playing cards by the fire.' }],
    why: "Ivy was dry and Max couldn't reach. A candle works in a blackout, but a TV doesn't." },

  { style: 'alibi', title: 'Who ate the last cookie on the plane?', answer: 'Uma',
    setup: "It disappeared at 35,000 feet, halfway across the Atlantic. One alibi can't be true.", clues: [],
    suspects: [
      { name: 'Gus', quote: 'I was in line for the bathroom.' },
      { name: 'Uma', quote: 'I had opened my window to get some fresh air.' },
      { name: 'Ivy', quote: 'I was asleep with my headphones on.' },
      { name: 'Max', quote: 'I was watching a movie.' }],
    why: "Airliner windows don't open." },

  { style: 'timeline', title: 'Who drank all the lemonade?', answer: 'Ivy',
    setup: 'It took 10 minutes alone on the porch. The bars show who was there, and when.', clues: [],
    span: { from: at(1, 0), to: at(2, 0), step: 15, alone: 10 },
    suspects: [
      { name: 'Gus', in: at(1, 0), out: at(1, 20) }, { name: 'Theo', in: at(1, 0), out: at(1, 10) },
      { name: 'Ivy', in: at(1, 15), out: at(1, 40) }, { name: 'Max', in: at(1, 35), out: at(1, 45) }],
    why: 'Ivy was alone from 1:20 to 1:35. Nobody else had more than five minutes.' },
];
