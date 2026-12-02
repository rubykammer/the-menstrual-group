# Content strategy

How we decide what to write, how articles connect to the rest of the site, and how we keep them trustworthy. Read this before adding or revising an article in `content/posts/`.

## Who we write for

Two audiences, always named in the first line of the README:

1. **People with a cycle** who want plain answers: what's happening, what's normal, what helps.
2. **People supporting them**: partners, dads, friends. This is what makes us different from most period sites, so every topic should ask "what would a supporter need to know?" and usually answer it in a `> **If you're a partner:**` note.

## What makes an article ours

- **Answers one real question**, the way people search for it ("Why is my period late?", not "Menstrual irregularity"). The title and excerpt say plainly what the reader gets.
- **Sourced from clinical bodies**: NHS, ACOG, Office on Women's Health, WHO, IAPMD, Cleveland Clinic, or peer-reviewed research. Every factual claim should trace to a source in the frontmatter. No wellness-influencer claims; where the evidence is thin (cycle syncing, for example) we say so.
- **Ends with "when to see a doctor"** for anything health-related, and a crisis line wherever suicide or self-harm could come up.
- **Warm, short, plain.** Short paragraphs, `##` headings that work as a contents list, one highlighted `>` note at most two or three times per article. 400 to 1,000 words.

## Topic clusters

Each topic is a cluster: one broad pillar article that the narrower articles link up to, and that links down to them.

| Topic | Pillar | Supporting articles | Next step at the end of every article |
| --- | --- | --- | --- |
| Cycle Basics | The menstrual cycle, explained | Ovulation; Irregular or late periods | `/your-cycle` |
| Health | What's normal, and when to see a doctor | Cramps; PMS or PMDD; Luteal rage; Endometriosis | `/your-cycle#doctor-heading` |
| Everyday Life | Guide to period products | Talking to kids; Exercise and your cycle | `/best-period-product` |
| For Partners | How to be a good partner | What to say; Supporting a partner with PMDD | `/quiz/partners` |

The next step for each topic lives in `topicNextSteps` in `lib/site.ts` and shows as a card at the end of every article, so readers always have somewhere useful to go. Change it there, not in individual articles.

## Linking rules

Internal links are how readers (and search engines) find the next useful thing. For every new article:

- **Link up** to its pillar, and **link across** to at least one article in another topic where it genuinely helps.
- **Link back**: add a link to the new article from at least one existing article, so it isn't an orphan.
- **Pick `related`**: three slugs in the frontmatter, the reads that make most sense next. They show first under "Keep reading". A typo fails the build.
- **Link to tools when they fit**: products and comparisons from product talk, `/pro` only where movement or phase guides are the natural next step, never as a hard sell in a health article.

## The glossary

Short definitions live in Supabase (see the README), one page per term. When an article introduces a medical word, check the glossary has it, and set the term's `related_post` to the article that explains it best. New terms are a cheap way to answer "what is …" searches and lead readers to the articles.

## Keeping articles fresh

- When you meaningfully revise an article (new guidance, a corrected fact, a new section), set `updated:` in its frontmatter. It shows as "Updated …" on the page and feeds `dateModified` and the sitemap. Don't bump it for typo fixes.
- Review every article at least once a year, checking that sources still load and say what we quote. Health guidance changes (PCOS is now also called PMOS, for example).

## What to write next

Ordered by how many readers we think it would help and how well it fills a gap. Pick from the top.

1. **Heavy periods** (Health): how to tell, what causes them, and treatment. Links from the products guide and "What's normal".
2. **PCOS / PMOS explained** (Health): high search interest; links from irregular periods and ovulation.
3. **Perimenopause: the cycle changes nobody warns you about** (Cycle Basics): a large, under-served audience, with a supporter angle.
4. **Your first period: a guide for teens** (Everyday Life): pairs with the parents' guide and the dads' page.
5. **Supporting a friend through a hard period at work or school** (For Partners, or a new "For friends" topic): gives `/friends` its own articles.
6. **Food, cravings and your cycle** (Everyday Life): evidence-led, links to Pro's phase guides.
7. **Sleep and your cycle** (Everyday Life).
8. **Fibroids** (Health).

Aim for one new article and one refreshed article each month. When a topic reaches six or more articles, consider whether it needs splitting.

## Measuring it

Check monthly in Google Search Console and Vercel Analytics:

- Which articles get search impressions but few clicks: rewrite the title and excerpt.
- Which search queries we appear for but have no article answering: add them to the list above.
- How many readers click the next-step card or a "Keep reading" link: if a topic's next step gets no clicks, try a different one.
