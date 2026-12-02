/**
 * What Pro members get at /pro/library: a follow-along movement session and a
 * deeper guide for each phase of the cycle. Only server code imports this:
 * the library, which checks for Pro first, and the home page's ProTeaser,
 * which shows titles and lengths only. Keep it out of client components so
 * the moves and guides never reach anyone else's browser.
 *
 * Each session can have a video: put the file in public/videos/ and set
 * `video` to its path (e.g. "/videos/menstruation.mp4"). Without one, the
 * page plays the session as a timed, step-by-step follow-along.
 */

export type Move = { name: string; seconds: number; cue: string };

export type MovementSession = {
  title: string;
  intensity: "Very gentle" | "Gentle" | "Moderate" | "Energetic";
  intro: string;
  video?: string;
  moves: Move[];
};

export type PhaseGuide = {
  focus: string;
  sections: { heading: string; points: string[] }[];
};

/** A longer follow-along from YouTube, shown under the timed session. */
export type YouTubeSession = { id: string; title: string; creator: string };

export type ProPhase = {
  phaseId: string;
  session: MovementSession;
  youtube?: YouTubeSession;
  guide: PhaseGuide;
};

export const proPhases: ProPhase[] = [
  {
    phaseId: "menstruation",
    youtube: { id: "ZzgURR39d3s", title: "20-minute gentle mobility for cramps and PMS", creator: "Julia Reppel" },
    session: {
      title: "Cramp-easing floor flow",
      intensity: "Very gentle",
      intro:
        "Slow stretches you can do on the floor or the bed, to ease cramps and a tight lower back. Skip anything that hurts.",
      moves: [
        { name: "Belly breathing", seconds: 60, cue: "Lie on your back, knees bent, hands on your belly. Breathe in through your nose for four, out for six." },
        { name: "Knees side to side", seconds: 60, cue: "Feet wide, let both knees drop slowly to one side, then the other. Keep your shoulders heavy." },
        { name: "Knees to chest", seconds: 45, cue: "Hug both knees in and rock gently from side to side to massage your lower back." },
        { name: "Child's pose", seconds: 60, cue: "Kneel, knees wide, and fold forward onto a pillow. Let your belly soften between your thighs." },
        { name: "Cat and cow", seconds: 60, cue: "On hands and knees, round your back on the out-breath and let it dip on the in-breath. Small and slow." },
        { name: "Supported butterfly", seconds: 90, cue: "Lie back with the soles of your feet together and pillows under your knees. Hot water bottle on your belly if you like." },
        { name: "Rest", seconds: 60, cue: "Stay still and breathe. Notice anything that feels a little easier than when you started." },
      ],
    },
    guide: {
      focus: "Rest, warmth and getting ahead of pain.",
      sections: [
        {
          heading: "Food and drink",
          points: [
            "Iron-rich foods such as lentils, beans, leafy greens, red meat or fortified cereals help replace what you lose, especially if your periods are heavy.",
            "Eat them with vitamin C (a squeeze of lemon, peppers, fruit) to absorb more of the iron.",
            "Warm drinks and regular meals can help with cramps and the energy dip. Caffeine and alcohol make some people's cramps worse, so notice how they affect you.",
          ],
        },
        {
          heading: "Pain",
          points: [
            "Anti-inflammatory painkillers such as ibuprofen work best taken early, as soon as cramps start or just before, if they're safe for you. Check with a pharmacist if you're unsure.",
            "Heat on your belly or lower back works about as well as painkillers for many people, and you can use both.",
            "Gentle movement helps more than you'd expect. Hard exercise is fine too if you feel like it.",
          ],
        },
        {
          heading: "Energy and mood",
          points: [
            "Hormones are at their lowest, so feeling flat is normal. Plan a lighter day if you can.",
            "Say no to one thing this week without explaining why.",
          ],
        },
        {
          heading: "Try this cycle",
          points: [
            "Note how many days you bleed and how many pads or tampons you use on your heaviest day. It's useful to have if you ever talk to a doctor.",
          ],
        },
      ],
    },
  },
  {
    phaseId: "follicular",
    youtube: { id: "xxa8IdKd8M0", title: "Follicular phase workout", creator: "Poosh" },
    session: {
      title: "Wake-up strength",
      intensity: "Moderate",
      intro:
        "A short bodyweight circuit for when your energy is climbing back. Go at your own pace and rest whenever you need to.",
      moves: [
        { name: "March on the spot", seconds: 60, cue: "Lift your knees, swing your arms. Get a little warm." },
        { name: "Squats", seconds: 45, cue: "Feet hip-width, sit back like there's a chair behind you, then stand tall. Hold on to something if you need to." },
        { name: "Rest", seconds: 15, cue: "Shake out your legs." },
        { name: "Wall or knee press-ups", seconds: 45, cue: "Hands a little wider than your shoulders. Lower slowly, push back up." },
        { name: "Rest", seconds: 15, cue: "Breathe." },
        { name: "Glute bridges", seconds: 45, cue: "On your back, knees bent. Press through your heels to lift your hips, squeeze, and lower." },
        { name: "Rest", seconds: 15, cue: "Arms by your sides." },
        { name: "Reverse lunges", seconds: 60, cue: "Step one foot back and bend both knees, then return. Swap legs each time." },
        { name: "Rest", seconds: 15, cue: "Nearly there." },
        { name: "Dead bug", seconds: 45, cue: "On your back, arms up, knees over hips. Slowly lower opposite arm and leg, keeping your lower back on the floor." },
        { name: "Cool down stretch", seconds: 90, cue: "Hug your knees, then stretch the fronts of your thighs and your chest. Slow your breathing." },
      ],
    },
    guide: {
      focus: "Rising energy: a good window for new things.",
      sections: [
        {
          heading: "Food and drink",
          points: [
            "Appetite is often lower now. Keep meals regular anyway, with protein at each one to help with any new training.",
            "Fibre from vegetables, oats and whole grains helps your body process estrogen as it rises.",
          ],
        },
        {
          heading: "Movement",
          points: [
            "Many people find strength work and trying new skills feel easier this week. If that's you, make the most of it.",
            "Keep rest days in. Feeling good isn't a reason to skip recovery.",
          ],
        },
        {
          heading: "Mood and focus",
          points: [
            "Rising estrogen often brings a lift in mood and motivation. Use it for the tasks you've been avoiding.",
            "Plan ahead: put a couple of easy, low-effort meals in the freezer for your luteal phase.",
          ],
        },
        {
          heading: "Try this cycle",
          points: [
            "Write down one thing you'd like to start this month and book the first step now, while it feels easy.",
          ],
        },
      ],
    },
  },
  {
    phaseId: "ovulation",
    youtube: { id: "2xNcUjKLZto", title: "Ovulatory phase workout", creator: "Poosh" },
    session: {
      title: "Feel-good cardio",
      intensity: "Energetic",
      intro:
        "Low-impact cardio with no jumping needed, for the days your energy peaks. Make each move bigger or smaller to suit you.",
      moves: [
        { name: "Step touch", seconds: 60, cue: "Step side to side, arms swinging. Find a rhythm." },
        { name: "Fast feet", seconds: 30, cue: "Quick little steps on the spot, staying light on your feet." },
        { name: "Rest", seconds: 15, cue: "Walk it out." },
        { name: "Squat to reach", seconds: 45, cue: "Squat down, then stand and reach both arms high, up on your toes." },
        { name: "Rest", seconds: 15, cue: "Shoulders down." },
        { name: "Skater steps", seconds: 45, cue: "Step wide to one side, swing the other leg behind you, then switch. Hop if you want more." },
        { name: "Rest", seconds: 15, cue: "Breathe in deeply." },
        { name: "Punch it out", seconds: 45, cue: "Soft knees, punch forward alternating arms. Fast as you like." },
        { name: "Rest", seconds: 15, cue: "Last round coming." },
        { name: "Knee drives", seconds: 45, cue: "Reach both arms up, then pull them down as you lift one knee. Alternate sides." },
        { name: "Cool down", seconds: 90, cue: "March slowly, then stretch your calves, thighs and the sides of your body." },
      ],
    },
    guide: {
      focus: "Peak energy, and the most fertile point in the cycle.",
      sections: [
        {
          heading: "Your body",
          points: [
            "Some people feel a one-sided twinge low in the belly (sometimes called mittelschmerz) and notice clear, stretchy discharge. Both are normal.",
            "Severe one-sided pain, or pain with a fever, isn't normal. Get it checked.",
          ],
        },
        {
          heading: "Movement",
          points: [
            "Energy and strength are often at their highest. If you train, this can be a good week for harder sessions.",
            "Warm up properly before anything fast or explosive.",
          ],
        },
        {
          heading: "Fertility",
          points: [
            "If you're trying to get pregnant, the few days up to and including ovulation are when sex is most likely to lead to pregnancy.",
            "If you're avoiding pregnancy, keep using your contraception as usual. Tracking alone isn't a reliable method unless you've been taught it properly.",
          ],
        },
        {
          heading: "Try this cycle",
          points: [
            "Notice the signs your body gives around ovulation. Over a few cycles, they help you predict your next period.",
          ],
        },
      ],
    },
  },
  {
    phaseId: "luteal",
    youtube: { id: "6H5j1TE59kA", title: "15-minute yoga stretches for cramps, lower back and hips", creator: "Marie Steffen" },
    session: {
      title: "Wind-down stretch",
      intensity: "Gentle",
      intro:
        "Slow, steady movement for PMS days, to loosen tight hips and shoulders and calm a busy mind. Good before bed.",
      moves: [
        { name: "Slow walk on the spot", seconds: 60, cue: "Easy pace. Roll your shoulders back a few times as you go." },
        { name: "Neck and shoulder release", seconds: 60, cue: "Drop one ear towards your shoulder and breathe, then the other side. Let your arms hang." },
        { name: "Standing forward fold", seconds: 45, cue: "Soft knees, fold forward and hold opposite elbows. Sway gently." },
        { name: "Low lunge", seconds: 60, cue: "Kneel on one knee and shift your hips forward to stretch the front of your hip. Swap sides halfway." },
        { name: "Seated side bend", seconds: 60, cue: "Sit cross-legged, reach one arm over your head and lean. Swap sides halfway." },
        { name: "Figure four", seconds: 60, cue: "On your back, cross one ankle over the other knee and draw both legs in. Swap sides halfway." },
        { name: "Legs up the wall", seconds: 120, cue: "Lie with your legs resting up a wall or on a sofa. Breathe out for longer than you breathe in." },
      ],
    },
    guide: {
      focus: "Steady blood sugar, good sleep, and being kind to yourself.",
      sections: [
        {
          heading: "Food and drink",
          points: [
            "Cravings and hunger often rise as progesterone does, and you burn slightly more energy. Eating a bit more is fine.",
            "Regular meals with protein and slow carbohydrates (oats, wholegrain bread, potatoes, beans) help keep your mood and energy steadier.",
            "Calcium-rich foods have some evidence behind them for easing PMS symptoms. Cutting back on salt can help with bloating.",
          ],
        },
        {
          heading: "Sleep",
          points: [
            "Your body temperature is slightly higher, which can make sleep lighter. A cooler bedroom helps.",
            "Keep caffeine to the morning this week if your sleep is suffering.",
          ],
        },
        {
          heading: "Mood",
          points: [
            "Irritability, sadness or anxiety in the week or two before a period are common. They're real, and they pass.",
            "If they're severe enough to affect your relationships or work, or you ever have thoughts of harming yourself, talk to a doctor. It might be PMDD, which is treatable.",
          ],
        },
        {
          heading: "Try this cycle",
          points: [
            "Rate your mood out of 10 each evening this week. Two or three cycles of notes show whether it follows your cycle, which really helps at a doctor's appointment.",
          ],
        },
      ],
    },
  },
];

export function sessionMinutes(session: MovementSession) {
  return Math.round(session.moves.reduce((sum, move) => sum + move.seconds, 0) / 60);
}
