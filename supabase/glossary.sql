-- Run in Supabase: SQL Editor → New query → paste → Run. Safe to run again:
-- it creates the table if needed and updates every term to the text below.
--
-- The glossary: one row per term, and the site builds a page for each at
-- /glossary/<slug>. Add a row (here or in the Table Editor) and its page
-- appears within a day, with no code change. The body column is Markdown.

create table if not exists public.glossary_terms (
  slug text primary key check (slug ~ '^[a-z0-9-]+$'),
  term text not null,
  also_called text,
  category text not null
    check (category in ('cycle', 'hormones', 'symptoms', 'conditions')),
  short_definition text not null check (char_length(short_definition) <= 200),
  body text not null,
  -- A /blog slug that goes deeper, if we have one
  related_post text,
  related_terms text[] not null default '{}',
  -- [{"label": "...", "url": "https://..."}]
  sources jsonb not null default '[]',
  updated_at timestamptz not null default now()
);

-- Anyone may read the glossary with the public (publishable) key; only the
-- dashboard or the secret key can change it.
alter table public.glossary_terms enable row level security;

drop policy if exists "Anyone can read the glossary" on public.glossary_terms;
create policy "Anyone can read the glossary"
  on public.glossary_terms
  for select
  to anon, authenticated
  using (true);

insert into public.glossary_terms
  (slug, term, also_called, category, short_definition, body, related_post, related_terms, sources)
values
(
  'menstrual-cycle', 'Menstrual cycle', null, 'cycle',
  'The roughly monthly cycle of hormone changes that prepares the body for a possible pregnancy, counted from the first day of one period to the day before the next.',
  $$The menstrual cycle is the repeating pattern of hormone changes that prepares the body for a possible pregnancy each month. Day one is the first day of a period, and the cycle runs until the day before the next period starts.

For adults, a cycle anywhere from about 21 to 35 days long is typical. It's usually described in four phases: menstruation, the follicular phase, ovulation and the luteal phase.

Cycles vary from person to person, and a few days' difference from month to month is normal.$$,
  'menstrual-cycle-explained',
  array['menstruation', 'follicular-phase', 'ovulation', 'luteal-phase'],
  '[{"label": "Your menstrual cycle, Office on Women''s Health", "url": "https://womenshealth.gov/menstrual-cycle/your-menstrual-cycle"}, {"label": "Menstrual cycle, Cleveland Clinic", "url": "https://my.clevelandclinic.org/health/articles/10132-menstrual-cycle"}]'
),
(
  'menstruation', 'Menstruation', 'A period', 'cycle',
  'The shedding of the uterus lining, which leaves the body as a period. It marks day one of the menstrual cycle.',
  $$Menstruation is the part of the cycle most people know as a period. If no pregnancy has happened, hormone levels drop and the lining of the uterus sheds, leaving the body through the vagina as blood and tissue.

A period usually lasts two to seven days. The amount of blood varies, and blood that's red, pink or brown is all normal. Cramps, tiredness and low energy are common, especially on the first day or two.$$,
  'whats-normal-when-to-see-a-doctor',
  array['menstrual-cycle', 'dysmenorrhea', 'heavy-menstrual-bleeding'],
  '[{"label": "Periods, NHS", "url": "https://www.nhs.uk/conditions/periods/"}, {"label": "Your menstrual cycle, Office on Women''s Health", "url": "https://womenshealth.gov/menstrual-cycle/your-menstrual-cycle"}]'
),
(
  'follicular-phase', 'Follicular phase', null, 'cycle',
  'The first half of the cycle, from the first day of a period until ovulation, when estrogen rises and an egg matures.',
  $$The follicular phase starts on the first day of a period and lasts until ovulation. During it, the ovaries grow several follicles (small sacs that each hold an egg), and one usually becomes dominant.

Rising estrogen thickens the lining of the uterus again after the period. Many people notice their energy and mood picking up as this phase goes on.

This is the part of the cycle that varies most in length, which is why ovulation doesn't always land on day 14.$$,
  'menstrual-cycle-explained',
  array['estrogen', 'ovulation', 'menstrual-cycle'],
  '[{"label": "Menstrual cycle, Cleveland Clinic", "url": "https://my.clevelandclinic.org/health/articles/10132-menstrual-cycle"}, {"label": "Your menstrual cycle, Office on Women''s Health", "url": "https://womenshealth.gov/menstrual-cycle/your-menstrual-cycle"}]'
),
(
  'ovulation', 'Ovulation', null, 'cycle',
  'When an ovary releases an egg, usually about two weeks before the next period. It''s the main fertile point of the cycle.',
  $$Ovulation is when one of the ovaries releases an egg. A surge of luteinizing hormone (LH) triggers it, and the egg can be fertilized for about 12 to 24 hours afterwards.

Because sperm can survive for up to around five days, the fertile window is about six days long. Ovulation tends to happen about two weeks before the next period, rather than two weeks after the last one.

Some people notice stretchy, clear discharge or a one-sided twinge around ovulation. Many notice nothing at all.$$,
  'ovulation-explained',
  array['luteinizing-hormone', 'mittelschmerz', 'follicular-phase', 'luteal-phase'],
  '[{"label": "Ovulation, Cleveland Clinic", "url": "https://my.clevelandclinic.org/health/articles/23439-ovulation"}, {"label": "Your menstrual cycle, Office on Women''s Health", "url": "https://womenshealth.gov/menstrual-cycle/your-menstrual-cycle"}]'
),
(
  'luteal-phase', 'Luteal phase', null, 'cycle',
  'The second half of the cycle, from ovulation until the next period, when progesterone rises. PMS symptoms happen in this phase.',
  $$The luteal phase runs from ovulation until the day before the next period. The follicle that released the egg turns into the corpus luteum, which makes progesterone to keep the uterus lining ready for a possible pregnancy.

If no pregnancy happens, the corpus luteum breaks down, progesterone and estrogen fall, and a period begins. That fall is when premenstrual symptoms such as bloating, tender breasts and low mood tend to show up.

The luteal phase is fairly steady in length from month to month, usually around 12 to 14 days.$$,
  'luteal-rage-is-real',
  array['progesterone', 'pms', 'pmdd', 'ovulation'],
  '[{"label": "Menstrual cycle, Cleveland Clinic", "url": "https://my.clevelandclinic.org/health/articles/10132-menstrual-cycle"}, {"label": "Premenstrual syndrome, Office on Women''s Health", "url": "https://womenshealth.gov/menstrual-cycle/premenstrual-syndrome"}]'
),
(
  'estrogen', 'Estrogen', 'Oestrogen', 'hormones',
  'A hormone made mainly by the ovaries that rebuilds the uterus lining and peaks just before ovulation.',
  $$Estrogen (spelled oestrogen in the UK) is a group of hormones made mainly by the ovaries. In the menstrual cycle, it rises through the follicular phase, rebuilds the lining of the uterus after a period, and peaks just before ovulation, helping trigger the LH surge.

It falls after ovulation, rises a little again in the luteal phase, then drops before a period. Estrogen also affects bones, skin, mood and heart health, and levels fall around perimenopause and menopause.$$,
  'menstrual-cycle-explained',
  array['progesterone', 'follicular-phase', 'perimenopause'],
  '[{"label": "Estrogen, Cleveland Clinic", "url": "https://my.clevelandclinic.org/health/articles/22353-estrogen"}]'
),
(
  'progesterone', 'Progesterone', null, 'hormones',
  'A hormone made after ovulation that keeps the uterus lining ready for a possible pregnancy. When it falls, a period starts.',
  $$Progesterone is made mainly by the corpus luteum, which forms in the ovary after ovulation. It keeps the lining of the uterus thick and ready for a possible pregnancy, which is why it dominates the luteal phase.

If there's no pregnancy, progesterone falls and the lining sheds as a period. It also slightly raises resting body temperature, which is why temperature tracking can confirm ovulation after the fact.$$,
  'menstrual-cycle-explained',
  array['estrogen', 'luteal-phase', 'ovulation'],
  '[{"label": "Progesterone, Cleveland Clinic", "url": "https://my.clevelandclinic.org/health/body/24562-progesterone"}]'
),
(
  'luteinizing-hormone', 'Luteinizing hormone (LH)', 'LH', 'hormones',
  'A hormone from the pituitary gland whose sudden surge triggers ovulation. Ovulation tests measure it.',
  $$Luteinizing hormone, or LH, is made by the pituitary gland at the base of the brain. Low levels through most of the cycle support the ovaries, but when estrogen peaks, LH rises sharply. This LH surge triggers ovulation, usually within a day or two.

Home ovulation tests detect the LH surge in urine. A positive result means ovulation is likely soon, though it doesn't guarantee that it happened.$$,
  'ovulation-explained',
  array['ovulation', 'estrogen', 'pcos'],
  '[{"label": "Luteinizing hormone, Cleveland Clinic", "url": "https://my.clevelandclinic.org/health/body/22255-luteinizing-hormone"}]'
),
(
  'prostaglandins', 'Prostaglandins', null, 'hormones',
  'Chemicals made in the uterus lining that make it contract during a period. Higher levels mean stronger cramps.',
  $$Prostaglandins are natural chemicals made in many parts of the body, including the lining of the uterus. Just before and during a period they make the uterus contract so it can shed its lining.

Higher levels of prostaglandins usually mean stronger cramps, which is why pain is often worst on the first day or two. Anti-inflammatory painkillers such as ibuprofen and naproxen work by lowering prostaglandins, so they help most when taken early.$$,
  'cramps-what-actually-helps',
  array['dysmenorrhea', 'menstruation'],
  '[{"label": "Dysmenorrhea: Painful periods, ACOG", "url": "https://www.acog.org/womens-health/faqs/dysmenorrhea-painful-periods"}, {"label": "Period pain, NHS", "url": "https://www.nhs.uk/conditions/period-pain/"}]'
),
(
  'dysmenorrhea', 'Dysmenorrhea', 'Period pain, period cramps', 'symptoms',
  'The medical name for painful periods. It''s common, but pain that stops you doing your usual things deserves a doctor''s opinion.',
  $$Dysmenorrhea is the medical term for period pain. Primary dysmenorrhea is common cramping caused by prostaglandins, usually starting just before or as a period begins and easing over two or three days.

Secondary dysmenorrhea is pain caused by an underlying condition, such as endometriosis, adenomyosis or fibroids. It often starts later in life, lasts longer, or gets worse over time.

Heat, anti-inflammatory painkillers and gentle exercise help many people. See a doctor if pain keeps you from your usual activities or doesn't respond to pain relief.$$,
  'cramps-what-actually-helps',
  array['prostaglandins', 'endometriosis', 'menstruation'],
  '[{"label": "Dysmenorrhea: Painful periods, ACOG", "url": "https://www.acog.org/womens-health/faqs/dysmenorrhea-painful-periods"}, {"label": "Period pain, NHS", "url": "https://www.nhs.uk/conditions/period-pain/"}]'
),
(
  'heavy-menstrual-bleeding', 'Heavy menstrual bleeding', 'Menorrhagia', 'symptoms',
  'Periods heavy or long enough to get in the way of daily life, such as soaking a pad or tampon every hour or bleeding for over 7 days.',
  $$Heavy menstrual bleeding (once called menorrhagia) means losing more blood during a period than is typical, or bleeding for longer. Signs include soaking through a pad or tampon every hour for several hours, needing to double up on protection, changing it during the night, passing clots the size of a quarter or bigger, or bleeding for more than seven days.

It can cause anemia, leaving you tired and short of breath. Causes include fibroids, polyps, hormone changes and bleeding disorders, and it's very treatable, so it's worth raising with a doctor even if your periods have always been like this.$$,
  'whats-normal-when-to-see-a-doctor',
  array['menstruation', 'dysmenorrhea'],
  '[{"label": "Heavy menstrual bleeding, ACOG", "url": "https://www.acog.org/womens-health/faqs/heavy-menstrual-bleeding"}, {"label": "Heavy periods, NHS", "url": "https://www.nhs.uk/conditions/heavy-periods/"}]'
),
(
  'amenorrhea', 'Amenorrhea', 'Missed or absent periods', 'symptoms',
  'The absence of periods: either periods that haven''t started by 15, or periods that stop for three months or more outside pregnancy.',
  $$Amenorrhea means not having periods. Primary amenorrhea is when periods haven't started by age 15. Secondary amenorrhea is when periods that had been happening stop for three months or more.

Pregnancy, breastfeeding and menopause are the most common natural reasons. Others include stress, big changes in weight, eating too little for the energy you use, intense exercise, PCOS, thyroid problems and some medicines.

If you've missed three periods in a row and you're not pregnant, see a doctor.$$,
  'irregular-periods-explained',
  array['pcos', 'perimenopause', 'menstrual-cycle'],
  '[{"label": "Stopped or missed periods, NHS", "url": "https://www.nhs.uk/conditions/stopped-or-missed-periods/"}, {"label": "Irregular periods, NHS", "url": "https://www.nhs.uk/conditions/irregular-periods/"}]'
),
(
  'mittelschmerz', 'Mittelschmerz', 'Ovulation pain', 'symptoms',
  'A one-sided ache or twinge low in the tummy around ovulation, usually lasting from minutes to a day or two.',
  $$Mittelschmerz is German for "middle pain": a one-sided pain low in the abdomen around the middle of the cycle, when an ovary releases an egg. It can feel like a dull ache or a sudden sharp twinge, and may switch sides from month to month.

It usually lasts from a few minutes to a day or two and is harmless. See a doctor promptly if mid-cycle pain is severe, lasts longer than a couple of days, or comes with fever or vomiting.$$,
  'ovulation-explained',
  array['ovulation', 'dysmenorrhea'],
  '[{"label": "Ovulation, Cleveland Clinic", "url": "https://my.clevelandclinic.org/health/articles/23439-ovulation"}]'
),
(
  'pms', 'Premenstrual syndrome (PMS)', 'PMS', 'conditions',
  'Physical and emotional symptoms in the week or two before a period that ease once it starts. Most people get some.',
  $$Premenstrual syndrome is a mix of physical and emotional symptoms that show up in the luteal phase, a week or two before a period, and ease within a few days of it starting. Common symptoms include bloating, tender breasts, headaches, tiredness, irritability and low mood.

More than 90% of women report some premenstrual symptoms, usually mild. Regular exercise, enough sleep and steady meals help many people. Tracking symptoms for a couple of cycles shows whether they follow the cycle.$$,
  'pms-or-pmdd',
  array['pmdd', 'luteal-phase', 'progesterone'],
  '[{"label": "Premenstrual syndrome, Office on Women''s Health", "url": "https://womenshealth.gov/menstrual-cycle/premenstrual-syndrome"}, {"label": "PMS, NHS", "url": "https://www.nhs.uk/conditions/pre-menstrual-syndrome/"}]'
),
(
  'pmdd', 'Premenstrual dysphoric disorder (PMDD)', 'PMDD', 'conditions',
  'A severe, cyclical condition in which the brain reacts strongly to normal hormone changes before a period, causing intense mood symptoms.',
  $$PMDD is a severe premenstrual disorder that affects less than 5% of people of childbearing age. Symptoms appear in the luteal phase and ease shortly after a period starts, but they're much stronger than PMS: deep sadness or hopelessness, intense irritability or anger, anxiety, and feeling out of control. For some, it includes thoughts of suicide.

Research suggests it comes from how the brain responds to normal hormone changes, not from abnormal hormone levels. It's treatable with options such as SSRIs, hormonal treatments and talking therapy.

If you or someone you love is having thoughts of suicide, in the US call or text 988. Elsewhere, call your local emergency number.$$,
  'pms-or-pmdd',
  array['pms', 'luteal-phase', 'progesterone'],
  '[{"label": "Premenstrual dysphoric disorder, Office on Women''s Health", "url": "https://womenshealth.gov/menstrual-cycle/premenstrual-syndrome/premenstrual-dysphoric-disorder-pmdd"}, {"label": "What are premenstrual disorders?, IAPMD", "url": "https://www.iapmd.org/what-are-pmds"}]'
),
(
  'endometriosis', 'Endometriosis', null, 'conditions',
  'A long-term condition in which tissue similar to the uterus lining grows elsewhere in the body, often causing severe pain.',
  $$Endometriosis is a condition where tissue similar to the lining of the uterus grows outside it, often on the ovaries, fallopian tubes and other parts of the pelvis. It can cause severe period pain, pain during or after sex, pain when going to the toilet, heavy periods, tiredness and difficulty getting pregnant.

The World Health Organization estimates it affects about 10% of women of reproductive age. Diagnosis often takes years, so it's worth pushing for answers if period pain is disrupting your life.$$,
  'endometriosis-guide',
  array['dysmenorrhea', 'heavy-menstrual-bleeding'],
  '[{"label": "Endometriosis fact sheet, World Health Organization", "url": "https://www.who.int/news-room/fact-sheets/detail/endometriosis"}, {"label": "Endometriosis, NHS", "url": "https://www.nhs.uk/conditions/endometriosis/"}]'
),
(
  'pcos', 'Polycystic ovary syndrome (PCOS)', 'PCOS, PMOS', 'conditions',
  'A common hormone condition that can cause irregular or missing periods, excess hair growth, acne and difficulty getting pregnant.',
  $$Polycystic ovary syndrome is a common condition that affects how the ovaries work. Its three main features are irregular or missing periods (because ovulation doesn't happen regularly), higher levels of androgens, which can cause excess hair growth and acne, and ovaries that may look like they have many small follicles on a scan. You may now also see it called PMOS.

There's no cure, but symptoms can be managed with lifestyle changes, medicines and fertility treatment. If your periods are irregular or you recognise these signs, see a doctor.$$,
  'irregular-periods-explained',
  array['amenorrhea', 'ovulation', 'luteinizing-hormone'],
  '[{"label": "Polycystic ovary syndrome (PCOS), NHS", "url": "https://www.nhs.uk/conditions/polycystic-ovary-syndrome-pcos/"}]'
),
(
  'perimenopause', 'Perimenopause', null, 'conditions',
  'The years of changing hormones before menopause, when periods often become irregular. It usually begins in the 40s.',
  $$Perimenopause is the time leading up to menopause, when estrogen levels go up and down unpredictably before falling. It usually starts in the 40s and can last several years.

Periods often get shorter, longer, heavier, lighter or start skipping. Other common symptoms include hot flushes, night sweats, trouble sleeping, low mood and brain fog. Menopause itself is reached after 12 months in a row without a period.

Treatments such as hormone therapy can help a lot. Any bleeding after menopause should be checked by a doctor.$$,
  'irregular-periods-explained',
  array['estrogen', 'amenorrhea', 'menstrual-cycle'],
  '[{"label": "Menopause, NHS", "url": "https://www.nhs.uk/conditions/menopause/"}, {"label": "The menopause years, ACOG", "url": "https://www.acog.org/womens-health/faqs/the-menopause-years"}]'
),
(
  'toxic-shock-syndrome', 'Toxic shock syndrome (TSS)', 'TSS', 'conditions',
  'A rare but life-threatening reaction to bacterial toxins, linked to tampons and other products worn inside. It needs emergency care.',
  $$Toxic shock syndrome is a rare, life-threatening condition caused by toxins from certain bacteria. It's linked to tampons, menstrual cups and discs, though it can happen to anyone.

Symptoms come on suddenly and can include a high temperature, a sunburn-like rash, vomiting, diarrhoea, dizziness or fainting, and confusion. If you have these while using a product worn inside, take it out and get emergency help straight away.

To lower the risk, use the lowest absorbency you need, change tampons regularly, and follow the instructions for cups and discs.$$,
  'guide-to-period-products',
  array['menstruation'],
  '[{"label": "Toxic shock syndrome, NHS", "url": "https://www.nhs.uk/conditions/toxic-shock-syndrome/"}]'
)
on conflict (slug) do update set
  term = excluded.term,
  also_called = excluded.also_called,
  category = excluded.category,
  short_definition = excluded.short_definition,
  body = excluded.body,
  related_post = excluded.related_post,
  related_terms = excluded.related_terms,
  sources = excluded.sources,
  updated_at = now();
