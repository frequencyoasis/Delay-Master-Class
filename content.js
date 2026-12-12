// Frequency Oasis — Delay Masterclass content.

export const LESSONS = [
  {
    id: "what", level: "Foundation", title: "1. What delay actually is", mins: 6,
    essence: "Delay is a copy of the sound, arriving late. Everything else is how late, how many, and how it ages.",
    body: [
      "A delay records the input and plays it back a set time later. Feed some of that output back into the input and you get repeats. That is the whole machine: time, feedback, level, and whatever you do to the signal on its way round the loop.",
      "Time decides what your brain hears. Under about 30 ms the copy fuses with the original and you hear thickness or width, not an echo. From roughly 60 to 140 ms you hear a single slap. Past about 150 ms you hear distinct echoes that can be played in rhythm.",
    ],
    table: { head: ["Time", "You hear", "Typical use"], rows: [["1–30 ms", "Thickening, comb-filter colour", "Doubling, width"], ["60–140 ms", "Slapback", "Vocals, rockabilly guitar"], ["150 ms +", "Distinct echoes", "Rhythmic and tempo-synced delays"]] },
    keyPoints: ["Delay = a late copy; feedback = copies of copies.", "Under ~30 ms it thickens; ~60–140 ms it slaps; beyond that it echoes.", "Reverb is a room; delay is a pattern in time."],
    callout: { kind: "rule", title: "The one-sentence test", text: "Mute the delay. If you only notice it is gone because the part got smaller or flatter, it is working. If you notice it is gone because the echoes vanished, it is too loud." },
    tryIt: "Playground → Slapback, Sparse source. Then drag Time from 20 ms up to 300 ms and notice where thickness turns into echo.",
    check: { q: "A guitar sounds wider but you cannot hear a separate echo. Which delay time is most likely?", options: ["About 20 ms", "About 400 ms", "About 1 s", "About 250 ms"], answer: 0, why: "Under ~30 ms the copy fuses with the dry sound, so you get width and colour instead of an echo." },
  },
  {
    id: "time", level: "Foundation", title: "2. Time and tempo sync", mins: 8,
    essence: "A delay that is in time disappears into the groove. One that is not, drags it.",
    body: [
      "One beat in milliseconds is 60000 divided by the BPM. At 120 BPM a quarter note is 500 ms, an eighth is 250 ms, and a dotted eighth (three quarters of a beat) is 375 ms. Dotted eighth is the classic pop and rock delay because its repeats land between the beats and create motion.",
      "Synced delays feel locked and tight. Free times, set by ear, feel looser and can sit better on rubato or live parts. When a synced delay still feels wrong, try nudging it a few ms shorter so the repeats sit just behind the beat.",
    ],
    table: { head: ["BPM", "1/4", "1/8", "Dotted 1/8", "1/16"], rows: [["90", "667", "333", "500", "167"], ["120", "500", "250", "375", "125"], ["140", "429", "214", "321", "107"]] },
    keyPoints: ["ms per beat = 60000 / BPM.", "Dotted eighth = 0.75 of a beat, the groove delay.", "Synced = tight. Free = loose and human."],
    callout: { kind: "rule", title: "Pick the note by the part", text: "Busy part: use a longer note (quarter or dotted eighth) so repeats fall in the gaps. Sparse part: a shorter note adds movement." },
    tryIt: "Playground → Digital, Melody source. Tap each sync chip (¼, ⅛, ⅛., 1/16) and listen to which one makes the part groove and which one clutters it.",
    check: { q: "A song is at 100 BPM. What is a dotted-eighth delay time?", options: ["450 ms", "300 ms", "600 ms", "225 ms"], answer: 0, why: "A beat is 600 ms. Dotted eighth is 0.75 of a beat = 450 ms." },
  },
  {
    id: "fb", level: "Core", title: "3. Feedback: how many repeats", mins: 8,
    essence: "Feedback is the memory of the delay. Too little and it is a blip, too much and it never leaves.",
    body: [
      "Each trip round the loop multiplies the level by the feedback amount. At 50% every repeat is 6 dB quieter than the last. At 85% each one is only 1.4 dB quieter, so the tail stretches enormously.",
      "At or near 100% the loop keeps feeding itself and the delay self-oscillates, building into a roar. That is a creative effect used on purpose and automated away quickly. Never leave it there by accident.",
    ],
    table: { head: ["Feedback", "Repeats until 40 dB down"], rows: [["30%", "about 4"], ["50%", "about 7"], ["70%", "about 13"], ["85%", "about 28"]] },
    keyPoints: ["Each repeat = previous x feedback.", "30–45% is a normal range for most mixes.", "Near 100% = self-oscillation, so automate it in and out."],
    callout: { kind: "rule", title: "Count the repeats you need", text: "Most mixes want 2–4 audible repeats. Choose the feedback that gives that, not the one that sounds impressive soloed." },
    tryIt: "Playground → Digital, Sparse. Push Feedback from 20% to 95% and watch the rings on the scope pile up. Then pull it back before the loop runs away.",
    check: { q: "A vocal delay is washing over the next phrase. The dry/wet level is already modest. First fix?", options: ["Lower the feedback", "Raise the feedback", "Switch to ping-pong", "Increase wobble"], answer: 0, why: "Too many repeats are surviving. Lower feedback so the tail ends before the next line starts." },
  },
  {
    id: "tone", level: "Core", title: "4. Tone: filter the loop", mins: 7,
    essence: "A delay that gets darker with every repeat sounds like distance. A delay that does not sounds like a copy.",
    body: [
      "Real echo machines lose high frequencies on every pass through tape or bucket-brigade chips. That is why they sound warm and sit behind the dry sound. A digital delay is perfectly clean unless you filter it yourself.",
      "Put a low-pass filter inside the feedback loop so each repeat is darker than the last, and a high-pass to keep low-end mud out of the repeats. Bright, clean repeats compete with the lead; dark ones tuck in behind it.",
    ],
    keyPoints: ["Filter inside the loop = each repeat ages.", "Darker repeats sit behind the dry sound.", "High-pass the returns so bass does not smear."],
    callout: { kind: "rule", title: "Darker is further away", text: "If the delay is fighting the vocal, do not turn it down first. Turn the tone down. Dull repeats are heard as space, not as a second singer." },
    tryIt: "Playground → Digital. Raise Damping from 0% to 80% and listen to the repeats move from in-your-face to far away.",
    check: { q: "Digital delay repeats sound harsh and compete with the vocal. Best first move?", options: ["Darken the loop (more damping)", "Shorten the time to 20 ms", "Raise the wet level", "Turn feedback to 90%"], answer: 0, why: "Rolling off highs in the loop pushes repeats behind the lead without changing timing or level." },
  },
  {
    id: "types", level: "Core", title: "5. The delay types", mins: 9,
    essence: "Same machine, different personalities. Pick the one that matches the feel you want.",
    body: [
      "Slapback is one short echo. Tape wobbles and saturates; analog (bucket-brigade) is dark and grainy; digital is exact; ping-pong bounces repeats left and right; dotted delay is the synced groove.",
      "Tape-style machines also bend pitch when you change the time, because the repeat is being stretched or squeezed. Use that on purpose for dub-style throws and risers.",
    ],
    table: { head: ["Type", "Character", "Best on"], rows: [["Slapback", "One thick echo", "Vocals, guitar"], ["Tape", "Warm, wobbly, dark", "Guitars, keys, dub"], ["Analog", "Grainy, chorusy", "Synths, leads"], ["Digital", "Clean, exact", "Anything needing clarity"], ["Ping-pong", "Wide, bouncing", "Sparse parts, stereo space"], ["Dotted 1/8", "Rhythmic groove", "Guitar, pop vocal"]] },
    keyPoints: ["Type is a feel decision, not a quality ranking.", "Tape and analog age the repeats; digital does not.", "Ping-pong needs space in the arrangement or it turns to mush."],
    callout: { kind: "rule", title: "Contrast beats uniformity", text: "A dark tape delay on the guitars and a clean dotted delay on the vocal is more interesting than one delay on everything." },
    tryIt: "Playground → Cycle all six types with the Sparse source at the same Wet level. Write down one word for each.",
    check: { q: "You need a clean, tight delay that does not colour a busy lead. Best choice?", options: ["Digital", "Tape with high wobble", "Analog with dark tone", "Slapback at 300 ms"], answer: 0, why: "Digital repeats stay exact and clean, so they add rhythm without changing the tone of the source." },
  },
  {
    id: "mod", level: "Craft", title: "6. Wobble, grit and pitch", mins: 6,
    essence: "Small imperfections are what make a delay feel alive.",
    body: [
      "Tape and analog delays drift slightly in time (wow and flutter). That tiny modulation blurs repeats so they never line up perfectly with the dry sound, which is why they feel warm instead of mechanical.",
      "Saturation in the loop rounds off peaks and adds harmonics every pass, so repeats get warmer and denser. Both effects are subtle at low settings and obvious when pushed. Too much wobble turns a chord into seasick warble.",
    ],
    keyPoints: ["Wobble = slow, tiny time modulation.", "Saturation inside the loop gets stronger with every repeat.", "Moving Time live bends pitch like a real tape machine."],
    callout: { kind: "rule", title: "Wobble is seasoning", text: "Use enough that A/B with it off feels flat, and no more. On sustained chords, back it off first." },
    tryIt: "Playground → Tape, Melody source. Push Wobble to 100% and listen to the pitch seasickness. Then set it where you only notice it when you bypass.",
    check: { q: "A tape delay makes a held chord sound seasick. Likely cause and fix?", options: ["Too much wobble, so reduce it", "Too little feedback, so raise it", "Pre-delay too long", "Time not synced to BPM"], answer: 0, why: "Wobble modulates the delay time. On sustained notes that shows up as pitch wavering, so ease it back." },
  },
  {
    id: "duck", level: "Craft", title: "7. Ducking and throws", mins: 8,
    essence: "Make the delay appear exactly where the vocal is not.",
    body: [
      "Ducking lowers the delay level while the dry signal is playing and lets it swell back in the gaps. You get long, lush repeats that never cover the words. It is the standard fix for a delay that is great in the gaps and in the way during the phrase.",
      "A throw is a delay you automate in for one moment only, usually the last word of a line. The rest of the time the send is off. Throws give drama without a constant wash.",
    ],
    keyPoints: ["Ducked delay: loud in gaps, quiet under the dry.", "Throw: automate the send for one word or phrase.", "Both are cheaper than turning the whole delay down."],
    callout: { kind: "rule", title: "Words first", text: "If you cannot hear the lyric clearly with the delay on, you have a ducking or throw problem, not a level problem." },
    tryIt: "Playground → Digital, Melody, 60% Wet. Switch Ducking on and off and notice how the repeats come back between notes.",
    check: { q: "A vocal delay sounds great in gaps but covers the words in the phrases. Best fix?", options: ["Duck the delay from the dry vocal", "Raise feedback", "Add more wobble", "Use ping-pong"], answer: 0, why: "Ducking keeps the repeats low under the singing and lets them bloom only when the vocal stops." },
  },
  {
    id: "mix", level: "Craft", title: "8. Delay in the mix", mins: 9,
    essence: "Delay is a rhythm tool, a space tool and a width tool. Decide which before you reach for it.",
    body: [
      "Delay and reverb do different jobs. A short slap behind a vocal gives presence without a room. Sending the delay return into a reverb makes the repeats melt into space, so they feel like they were played in the room instead of pasted on top.",
      "Keep the centre clean. Ping-pong and wide delays are great on sparse parts but cancel in mono and swamp dense mixes. Check mono, and keep the lead centred and mostly dry.",
    ],
    keyPoints: ["Slapback for presence, long delay for space and rhythm.", "Feed delays into reverb to glue them in.", "Check mono. Wide delay on a dense mix is mud."],
    callout: { kind: "rule", title: "60-second pre-flight", text: "1) What is it for: rhythm, width or space? 2) Time in tempo? 3) Repeats counted (2–4)? 4) Loop filtered? 5) Words clear? 6) Mono check passed?" },
    tryIt: "Playground → Ping-pong, Sparse, then switch to Drums. Notice how the same setting is lovely on one and messy on the other.",
    check: { q: "A dense chorus gets cloudy when you add a wide ping-pong delay. Best correction?", options: ["Use a mono, filtered, ducked delay and keep ping-pong for sparse parts", "Raise feedback", "Add more wobble", "Make it longer"], answer: 0, why: "Dense parts need delays that stay out of the way. Save the wide bounce for parts with space around them." },
  },
];

export const QUIZ = [
  { q: "A vocal needs presence and thickness but no audible echo. First choice?", options: ["Slapback around 80–110 ms, low feedback", "Dotted 1/8 at 40% feedback", "Ping-pong at 600 ms", "Tape at 90% feedback"], answer: 0, why: "One short echo adds body without creating a rhythmic pattern." },
  { q: "Song at 120 BPM. Which time gives a dotted-eighth delay?", options: ["375 ms", "250 ms", "500 ms", "125 ms"], answer: 0, why: "A beat is 500 ms. Dotted eighth = 0.75 beats = 375 ms." },
  { q: "You want about three audible repeats on a guitar. Feedback roughly?", options: ["30–40%", "5%", "85%", "98%"], answer: 0, why: "Around 30–40% gives a few repeats. 85% runs for dozens, and near 100% self-oscillates." },
  { q: "Repeats are bright and fight the lead. Best first fix?", options: ["Darken the feedback loop", "Raise wet level", "Shorten to 20 ms", "Raise feedback"], answer: 0, why: "Rolling off highs in the loop pushes repeats back without changing rhythm." },
  { q: "Delay is perfect in the gaps but buries the words. Use:", options: ["Ducking from the dry vocal", "More wobble", "Ping-pong", "Longer time"], answer: 0, why: "Ducking lowers the delay under the singing and lets it bloom in the gaps." },
  { q: "A held pad sounds seasick through your tape delay. Cause?", options: ["Too much wobble", "Low feedback", "High-pass too high", "Delay too short"], answer: 0, why: "Wobble modulates time, which on sustained notes becomes pitch warble." },
  { q: "Busy chorus turns to cloud after adding wide ping-pong. Best correction?", options: ["Mono, filtered, ducked delay; save ping-pong for sparse parts", "Longer feedback", "More wobble", "Louder delay"], answer: 0, why: "Dense parts need delays that stay out of the way." },
  { q: "You change the delay time while a tape-style delay is running. What happens?", options: ["Repeats bend in pitch", "Nothing, it jumps cleanly", "Feedback resets", "The delay turns off"], answer: 0, why: "The repeat is stretched or squeezed as the time changes, like a real tape machine." },
  { q: "Where should the high-pass filter on a delay return usually go?", options: ["In the wet path so lows stay out of repeats", "On the dry vocal only", "After the master", "Nowhere"], answer: 0, why: "Low-end repeats smear into mud. High-passing the wet path keeps the delay clean and tight." },
  { q: "Which setup makes delay repeats feel like they are in the same room as the vocal?", options: ["Send the delay return into a reverb", "Use 100% feedback", "Pan delay hard left", "Remove all filtering"], answer: 0, why: "Putting reverb after the delay blends repeats into a shared space." },
];

export const CHEATSHEET = [
  { title: "Lead vocal — slap", rows: [["Type", "Slapback / digital"], ["Time", "80–120 ms"], ["Feedback", "5–15%"], ["Wet", "Tucked: felt, not heard"], ["Watch", "Cluttered consonants → darken the loop"]] },
  { title: "Lead vocal — groove", rows: [["Type", "Dotted 1/8 or 1/4"], ["Time", "Synced to tempo"], ["Feedback", "25–40%"], ["Tone", "Medium-dark"], ["Watch", "Duck it so words stay clear"]] },
  { title: "Guitar (clean / rhythm)", rows: [["Type", "Tape or analog"], ["Time", "Dotted 1/8"], ["Feedback", "30–45%"], ["Wobble", "20–40%"], ["Watch", "Wide + busy part = mud"]] },
  { title: "Synth lead", rows: [["Type", "Analog or ping-pong"], ["Time", "1/4 or dotted 1/8"], ["Feedback", "35–50%"], ["Watch", "Check mono"]] },
  { title: "Snare / percussion", rows: [["Type", "Digital or slap"], ["Time", "1/8 or 1/16"], ["Feedback", "10–25%"], ["Watch", "High-pass the returns hard"]] },
  { title: "Kick and bass", rows: [["Type", "None (audible)"], ["Watch", "If a return catches them, high-pass it"]] },
];

export const GLOSSARY = [
  ["Feedback", "How much of the output is fed back to the input. Sets the number of repeats."],
  ["Slapback", "A single short echo, about 60–140 ms."],
  ["Dotted eighth", "A time of 0.75 beat; the classic groove delay."],
  ["Ping-pong", "Repeats alternate between left and right channels."],
  ["Self-oscillation", "Feedback so high the loop builds on itself indefinitely."],
  ["Ducking", "Lowering the delay level while the dry signal plays, so repeats bloom in the gaps."],
  ["Throw", "Automating a delay send in for one word or phrase only."],
  ["Wow and flutter", "Slow and fast pitch drift from tape speed variation, imitated by wobble."],
];

export const MISTAKES = [
  "Judging the delay solo. In the full mix you need roughly half the level.",
  "Leaving feedback so high that repeats pile into the next phrase.",
  "Bright, clean repeats on every part: they compete instead of tucking behind.",
  "Unsynced times on tight programmed parts, so repeats drag against the groove.",
  "No high-pass on the delay return. Low-end repeats are instant mud.",
  "Wide ping-pong on a dense arrangement with no mono check.",
  "Using one delay on everything instead of contrast between parts.",
  "Automating feedback to the maximum and leaving it there.",
];
