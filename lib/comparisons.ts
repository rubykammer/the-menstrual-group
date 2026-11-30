/**
 * Landing pages for the questions people actually search: one product
 * against another at /compare/<slug>, and "which is best for me" at
 * /best-period-product. Same tone as the product guides: practical, no
 * winner for everyone, and every page links to its sources.
 */

import { heavyPeriodsSource, type Source } from "./products";

export type Faq = { question: string; answer: string };

export type Comparison = {
  slug: string;
  /** Product slugs from lib/products.ts, in the order the title names them. */
  a: string;
  b: string;
  /** For search results: under 45 characters before " | The Menstrual Group". */
  seoTitle: string;
  /** For search results and share cards: 110 to 160 characters. */
  seoDescription: string;
  title: string;
  intro: string;
  /** "The short answer", for people who read one paragraph. */
  shortAnswer: string;
  /** The side-by-side table: what each product is like on one point. */
  rows: { label: string; a: string; b: string }[];
  chooseA: string[];
  chooseB: string[];
  sections: { heading: string; body: string[] }[];
  faqs: Faq[];
  sources: Source[];
};

const sources = {
  nhsPeriods: {
    label: "Periods, NHS",
    url: "https://www.nhs.uk/conditions/periods/",
  },
  nhsTss: {
    label: "Toxic shock syndrome, NHS",
    url: "https://www.nhs.uk/conditions/toxic-shock-syndrome/",
  },
  acogFirst: {
    label: "Your first period, ACOG",
    url: "https://www.acog.org/womens-health/faqs/your-first-period",
  },
  lancetCups: {
    label:
      "Menstrual cup use, leakage, acceptability, safety and availability: a systematic review and meta-analysis, The Lancet Public Health (2019)",
    url: "https://doi.org/10.1016/S2468-2667(19)30111-2",
  },
} satisfies Record<string, Source>;

export const comparisons: Comparison[] = [
  {
    slug: "menstrual-cup-vs-tampons",
    a: "menstrual-cup",
    b: "tampons",
    seoTitle: "Menstrual cup vs tampons: which is better?",
    seoDescription:
      "Menstrual cup or tampons? How they compare on comfort, leaks, cost, waste, swimming and safety, and how to decide which suits you.",
    title: "Menstrual cup vs tampons",
    intro:
      "Both go inside the vagina, both are fine for swimming and sport, and both are invisible once they're in. The differences are in how long you can leave them, what they cost over time, and how much practice they take.",
    shortAnswer:
      "Tampons are easier to start with and easy to buy anywhere. A cup takes a few cycles to get used to, but then lasts for years, holds more and needs emptying less often. Plenty of people use both: a cup at home, tampons as a backup when they're out.",
    rows: [
      {
        label: "How it works",
        a: "Collects blood in a soft silicone cup",
        b: "Absorbs blood into cotton or rayon",
      },
      {
        label: "How long",
        a: "Empty every 8 to 12 hours",
        b: "Change every 4 to 8 hours",
      },
      {
        label: "Learning curve",
        a: "A few cycles to get right",
        b: "A few tries, then easy",
      },
      {
        label: "Cost",
        a: "More up front, then nothing for years",
        b: "Cheap per pack, but you keep buying",
      },
      {
        label: "Waste",
        a: "Very little",
        b: "One tampon (and often an applicator) each change",
      },
      {
        label: "Swimming and sport",
        a: "Yes",
        b: "Yes",
      },
      {
        label: "Toxic shock syndrome",
        a: "Small risk",
        b: "Small risk",
      },
    ],
    chooseA: [
      "You want to spend less and throw away less over the years",
      "Tampons feel dry or uncomfortable, especially on light days",
      "You'd like to go longer between changes",
      "You're happy to practise at home for a cycle or two",
    ],
    chooseB: [
      "You want something easy to use from day one",
      "You'd rather not empty and rinse anything in a public toilet",
      "You need to buy something today, wherever you are",
      "You have an IUD and haven't yet asked your doctor about a cup",
    ],
    sections: [
      {
        heading: "Comfort",
        body: [
          "Once either is in properly, most people can't feel it. Tampons can feel dry and scratchy to take out when your flow is light, because they absorb moisture as well as blood. A cup collects rather than absorbs, so it doesn't dry you out.",
          "A cup can feel strange at first, and if it sits too low or the stem is too long you'll notice it. Trimming the stem or trying a different size usually fixes that.",
        ],
      },
      {
        heading: "Leaks",
        body: [
          "A large review of studies in The Lancet Public Health found that cups leak no more than pads or tampons. Early leaks with a cup are usually because it hasn't opened fully or sealed. Leaks with tampons usually mean it's full, or the absorbency is too low for your flow.",
        ],
      },
      {
        heading: "Cost and waste",
        body: [
          "A cup costs more than a box of tampons, but one cup can last for years. Over a few years that's a lot of tampons you don't buy and don't throw away. Tampons win if you only want to spend a little at a time.",
        ],
      },
      {
        heading: "Safety",
        body: [
          "Both carry a small risk of toxic shock syndrome, which is rare but serious. With either, wash your hands before and after, and don't leave it in longer than the instructions say. Use the lowest tampon absorbency your flow needs.",
          "If you have an IUD (coil), ask your doctor or nurse before using a cup, and always break the seal before you pull it out.",
        ],
      },
    ],
    faqs: [
      {
        question: "Is a menstrual cup healthier than a tampon?",
        answer:
          "Neither is clearly healthier. A cup doesn't absorb your natural moisture, which some people find more comfortable, but both carry a small risk of toxic shock syndrome. Clean hands and changing on time matter more than which you choose.",
      },
      {
        question: "Can a menstrual cup hold more than a tampon?",
        answer:
          "Yes. Most cups hold more than even a high-absorbency tampon, which is why you can usually go 8 to 12 hours between emptying, as the instructions allow.",
      },
      {
        question: "Can I switch between a cup and tampons in the same period?",
        answer:
          "Yes. Lots of people use a cup at home and carry tampons for days out. Just remember to take one out before you put the other in.",
      },
    ],
    sources: [sources.lancetCups, sources.nhsTss, sources.nhsPeriods],
  },
  {
    slug: "menstrual-cup-vs-menstrual-disc",
    a: "menstrual-cup",
    b: "menstrual-disc",
    seoTitle: "Menstrual cup vs disc: the differences",
    seoDescription:
      "Menstrual cup or disc? How they differ in where they sit, suction, comfort, mess, heavy flow and IUDs, and how to tell which might suit you.",
    title: "Menstrual cup vs menstrual disc",
    intro:
      "Cups and discs look similar on the shelf and both collect blood rather than absorb it. But they sit in different places, hold on in different ways, and feel quite different to take out.",
    shortAnswer:
      "A cup sits low in the vagina and holds on with gentle suction. A disc sits higher, tucked behind the pubic bone, with no suction at all. Discs often suit people who find cups uncomfortable or who have a heavy flow. Cups are easier to take out without mess.",
    rows: [
      {
        label: "Where it sits",
        a: "Low in the vagina",
        b: "Higher up, behind the pubic bone",
      },
      {
        label: "How it stays in",
        a: "Gentle suction",
        b: "Wedged in place, no suction",
      },
      {
        label: "How long",
        a: "Empty every 8 to 12 hours",
        b: "Empty or change every 8 to 12 hours",
      },
      {
        label: "Taking it out",
        a: "Break the seal, then ease it out",
        b: "Hook the rim and keep it level; can be messy at first",
      },
      {
        label: "Reusable?",
        a: "Yes, for years",
        b: "Both reusable and single-use kinds",
      },
      {
        label: "During sex",
        a: "No",
        b: "Many can be worn, but it isn't contraception",
      },
    ],
    chooseA: [
      "You want something that's easier to remove without spills",
      "You like the reassurance of a seal",
      "You want one product that lasts for years",
      "You've found a disc hard to place correctly",
    ],
    chooseB: [
      "Cups have felt uncomfortable, or you don't like the suction",
      "You have a heavy flow and want to empty less often",
      "You have a low cervix and cups sit too low",
      "You want something you can wear during sex",
    ],
    sections: [
      {
        heading: "Comfort",
        body: [
          "Because a disc sits in the widest part of the vagina, many people can't feel it at all. A cup sits lower, so a poor fit or a long stem is easier to notice. If a cup has never felt right, a disc is worth trying before giving up on reusable products.",
        ],
      },
      {
        heading: "Taking it out",
        body: [
          "This is where cups win. You pinch the base to break the seal and bring it out upright. A disc has to be hooked with a finger and kept level, and until you get the knack it can spill. Most people take a disc out sitting on the toilet.",
        ],
      },
      {
        heading: "Heavy periods",
        body: [
          "Both hold more than a tampon, and discs often hold more still. If you regularly fill either one in an hour or two, though, talk to a doctor: it could be a heavy period worth checking.",
        ],
      },
      {
        heading: "If you have an IUD",
        body: [
          "Suction from a cup can pull on IUD strings, and the rim of a disc can catch them. Ask your doctor or nurse before you start with either, and take extra care when removing it.",
        ],
      },
    ],
    faqs: [
      {
        question: "Is a menstrual disc better than a cup?",
        answer:
          "Neither is better for everyone. A disc is often more comfortable and holds more; a cup is easier to remove cleanly and is always reusable. It depends on your body, your flow and what you find easier.",
      },
      {
        question: "Do menstrual discs leak more than cups?",
        answer:
          "Not when they're placed correctly. If a disc leaks, the front rim usually isn't tucked up behind the pubic bone. Some people also find a disc briefly leaks when they use the toilet, which a liner or period underwear can catch.",
      },
      {
        question: "Can you wear a menstrual disc during sex?",
        answer:
          "Many discs can be worn during penetrative sex because they sit high and flat. A disc is not contraception and doesn't protect against infections.",
      },
    ],
    sources: [sources.lancetCups, sources.nhsTss, heavyPeriodsSource],
  },
  {
    slug: "period-underwear-vs-pads",
    a: "period-underwear",
    b: "pads",
    seoTitle: "Period underwear vs pads: which is best?",
    seoDescription:
      "Period underwear (period pants) or pads? How they compare on comfort, leaks, heavy days, cost, washing and waste, and who each one suits.",
    title: "Period underwear vs pads",
    intro:
      "Neither goes inside your body, and neither carries a risk of toxic shock syndrome. Pads are cheap and easy to change anywhere. Period underwear, or period pants, feels like ordinary underwear and cuts waste, but needs washing.",
    shortAnswer:
      "Pads are the simpler choice on heavy days and when you're out, because you can change one in a minute. Period underwear is more comfortable, especially overnight and on lighter days, and saves money over time. Many people wear period underwear at night and pads during the day, or use them together as backup.",
    rows: [
      {
        label: "Feels like",
        a: "Normal underwear",
        b: "A layer stuck inside your underwear",
      },
      {
        label: "How long",
        a: "Up to about 12 hours, depending on flow",
        b: "Change every 4 to 8 hours",
      },
      {
        label: "Heavy days",
        a: "May not hold enough on its own",
        b: "Thicker and overnight pads cope well",
      },
      {
        label: "Changing when you're out",
        a: "Need a spare pair and a bag",
        b: "Quick and easy",
      },
      {
        label: "Cost",
        a: "More up front, lasts for years",
        b: "Cheap per pack, but you keep buying",
      },
      {
        label: "Waste",
        a: "Very little",
        b: "A lot, since most contain plastic",
      },
    ],
    chooseA: [
      "You want comfort above everything else",
      "Pads rub, chafe or irritate your skin",
      "You want reliable protection overnight without anything shifting",
      "You'd like to cut waste and you don't mind extra washing",
    ],
    chooseB: [
      "Your flow is heavy and you need to change often",
      "You'll be out all day without a chance to change underwear",
      "You'd rather not deal with rinsing and air-drying",
      "It's a first period and you want something cheap to try",
    ],
    sections: [
      {
        heading: "Comfort",
        body: [
          "This is period underwear's biggest advantage. There's nothing to stick on, bunch up or shift around, so it's especially good for sleeping and for people who find pads chafe. Pads come in many shapes, though, and a thin pad with wings can be very comfortable too.",
        ],
      },
      {
        heading: "Heavy days",
        body: [
          "Even heavy-flow period underwear can struggle with the heaviest days on its own. Pads come in long, thick overnight sizes, and you can change them as often as you need. A common mix is period underwear with a pad, cup or tampon on heavy days.",
        ],
      },
      {
        heading: "Washing and care",
        body: [
          "Period underwear needs a cold rinse, a cool wash and air-drying, which can take a day. You'll need several pairs to get through a period. Pads go in the bin wrapped up, never down the toilet.",
        ],
      },
      {
        heading: "Chemicals",
        body: [
          "Some period underwear brands have been found to contain PFAS chemicals. Look for brands that say they're PFAS-free and share independent test results. With pads, choose unscented ones, since fragrance can irritate sensitive skin.",
        ],
      },
    ],
    faqs: [
      {
        question: "Can period underwear replace pads completely?",
        answer:
          "For some people, yes, especially with lighter or average periods. On heavy days, many people find period underwear works best alongside a pad, tampon, cup or disc.",
      },
      {
        question: "Is period underwear more hygienic than pads?",
        answer:
          "Both are hygienic when you change them on time. Period underwear wicks moisture away from the skin, and pads should be changed every 4 to 8 hours or sooner when full.",
      },
      {
        question: "How many pairs of period underwear do I need?",
        answer:
          "Enough to wear one or two pairs a day while others are washed and drying. For many people that's five to seven pairs, or fewer if you only wear them at night or on light days.",
      },
    ],
    sources: [sources.nhsPeriods, heavyPeriodsSource],
  },
  {
    slug: "tampons-vs-pads",
    a: "tampons",
    b: "pads",
    seoTitle: "Tampons vs pads: which should you use?",
    seoDescription:
      "Tampons or pads? How they compare for comfort, swimming, sport, sleep, first periods and toxic shock syndrome, to help you choose what suits you.",
    title: "Tampons vs pads",
    intro:
      "Pads and tampons are the two most common period products, and both are cheap and sold almost everywhere. The big difference is that a tampon goes inside the vagina and a pad sits in your underwear.",
    shortAnswer:
      "Pads are the easiest place to start, with no learning curve and no risk of toxic shock syndrome. Tampons are better for swimming, sport and tight clothes, once you're comfortable putting one in. You don't have to pick one: lots of people use tampons by day and a pad at night.",
    rows: [
      {
        label: "Worn",
        a: "Inside the vagina",
        b: "Inside underwear",
      },
      {
        label: "How long",
        a: "Change every 4 to 8 hours, never longer than the pack says",
        b: "Change every 4 to 8 hours, or sooner when full",
      },
      {
        label: "Learning curve",
        a: "A few tries",
        b: "None",
      },
      {
        label: "Swimming",
        a: "Yes",
        b: "No",
      },
      {
        label: "Visible under clothes",
        a: "No",
        b: "Sometimes, under tight clothes",
      },
      {
        label: "Toxic shock syndrome",
        a: "Small risk",
        b: "No risk",
      },
    ],
    chooseA: [
      "You swim, play sport or wear tight clothes",
      "Pads feel bulky or rub",
      "You're comfortable putting something inside your vagina",
      "You'll remember to change it regularly",
    ],
    chooseB: [
      "It's a first period, or you're not ready for tampons",
      "You want to see how heavy your flow is",
      "You want simple protection overnight",
      "You'd rather not put anything inside your body",
    ],
    sections: [
      {
        heading: "First periods",
        body: [
          "Pads are usually the easiest place to start, because there's nothing to learn. That said, there's no age at which someone is too young for tampons. If you'd like to try them, start with a slim or light one with an applicator, on a medium day, when you're relaxed.",
        ],
      },
      {
        heading: "Overnight",
        body: [
          "Pads are the more common choice for sleep, because long overnight pads catch leaks when you're lying down. You can wear a tampon overnight if you put in a fresh one before bed and take it out as soon as you wake, as long as that's within the time on the pack.",
        ],
      },
      {
        heading: "Swimming and sport",
        body: [
          "Pads absorb water and won't work in a pool. Tampons, cups, discs and period swimwear all do. For running or the gym, either can work; it's about what feels most secure to you.",
        ],
      },
      {
        heading: "Safety",
        body: [
          "Tampons carry a small risk of toxic shock syndrome. Use the lowest absorbency your flow needs, and set a reminder if you tend to forget one is in. Pads don't carry this risk, but change them regularly and choose unscented ones to avoid irritation.",
        ],
      },
    ],
    faqs: [
      {
        question: "Are pads safer than tampons?",
        answer:
          "Pads don't carry a risk of toxic shock syndrome, which tampons do, though it's rare. Both are safe when used as the instructions say.",
      },
      {
        question: "Can tampons get lost inside you?",
        answer:
          "No. The cervix at the top of the vagina is far too small for a tampon to pass through. If you can't find the string, relax, squat and feel for it, or ask a doctor or nurse to help.",
      },
      {
        question: "Do tampons affect virginity?",
        answer:
          "No. Virginity isn't a physical state, and using a tampon has nothing to do with whether someone has had sex.",
      },
    ],
    sources: [sources.nhsPeriods, sources.nhsTss, sources.acogFirst],
  },
];

export function getComparison(slug: string) {
  return comparisons.find((comparison) => comparison.slug === slug);
}

/** "Which is best for me?": product picks by situation, for /best-period-product. */
export type Situation = {
  id: string;
  heading: string;
  body: string;
  /** Product slugs to show, most likely fit first. */
  picks: string[];
};

export const situations: Situation[] = [
  {
    id: "first-period",
    heading: "For a first period",
    body: "Pads are the simplest place to start: nothing to learn, easy to change, and you can see how heavy the flow is. Period underwear is a comfortable extra for nights and school days. Tampons can come later, whenever someone feels ready.",
    picks: ["pads", "period-underwear", "panty-liners"],
  },
  {
    id: "heavy-flow",
    heading: "For a heavy flow",
    body: "Discs and cups hold more than tampons, so you change less often. Overnight pads and period underwear make good backup. If you're soaking through something every hour or two, or passing large clots, talk to a doctor.",
    picks: ["menstrual-disc", "menstrual-cup", "pads"],
  },
  {
    id: "swimming-and-sport",
    heading: "For swimming and sport",
    body: "Anything worn inside the vagina works in water, and stays put when you run. Tampons are the easiest to start with; a cup or disc lasts longer between changes.",
    picks: ["tampons", "menstrual-cup", "menstrual-disc"],
  },
  {
    id: "overnight",
    heading: "For sleeping",
    body: "Period underwear and long overnight pads catch leaks when you're lying down. A cup or disc can be worn for up to 12 hours, as the instructions say, so it covers a full night too.",
    picks: ["period-underwear", "pads", "menstrual-cup"],
  },
  {
    id: "less-waste",
    heading: "To save money and cut waste",
    body: "Reusable products cost more at the start, then very little for years. A cup is the cheapest over time; reusable pads and period underwear suit people who don't want anything inside.",
    picks: ["menstrual-cup", "period-underwear", "reusable-pads"],
  },
  {
    id: "nothing-inside",
    heading: "If you'd rather not put anything inside",
    body: "Pads, reusable pads, period underwear and liners all sit outside the body, with no learning curve and no risk of toxic shock syndrome.",
    picks: ["period-underwear", "reusable-pads", "pads"],
  },
  {
    id: "sensitive-skin",
    heading: "If pads irritate your skin",
    body: "Try unscented pads first, then soft fabric options. Reusable pads and period underwear are often kinder to skin. Some people find a cup or disc avoids irritation altogether.",
    picks: ["reusable-pads", "period-underwear", "menstrual-cup"],
  },
  {
    id: "light-days",
    heading: "For light days and spotting",
    body: "Liners or period underwear are enough for the first and last days. Tampons can feel dry and uncomfortable when flow is light, so use the lowest absorbency or switch to something outside the body.",
    picks: ["panty-liners", "period-underwear"],
  },
];

export const bestProductFaqs: Faq[] = [
  {
    question: "What is the best period product?",
    answer:
      "There isn't one best product for everyone. The right one depends on your flow, your body, your budget and what you're doing that day. Many people use two or three: something for the day, something for the night, and something for backup.",
  },
  {
    question: "What is the most comfortable period product?",
    answer:
      "Many people find period underwear, cups or discs the most comfortable, because there's nothing to stick on or rub. Comfort is personal, though, so it's worth trying more than one.",
  },
  {
    question: "What is the most eco-friendly period product?",
    answer:
      "Reusable products create the least waste. A menstrual cup lasts for years and needs nothing but water to clean; reusable pads and period underwear are good options if you'd rather not put anything inside.",
  },
  {
    question: "Which period products are safe overnight?",
    answer:
      "Overnight pads, period underwear, cups and discs are all fine overnight. Tampons can be worn overnight if you put in a fresh one before bed and take it out as soon as you wake, within the time on the pack.",
  },
  {
    question: "Which period product is best for a teenager?",
    answer:
      "Pads are usually the easiest start, with period underwear for comfort and nights. Tampons, cups and discs are all fine for teenagers too, whenever they feel ready.",
  },
];

export const bestProductSources: Source[] = [
  sources.nhsPeriods,
  sources.nhsTss,
  heavyPeriodsSource,
  sources.lancetCups,
  sources.acogFirst,
];
