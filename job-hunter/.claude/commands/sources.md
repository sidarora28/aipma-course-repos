---
description: Find the job sites and company job boards to search for one city or country
argument-hint: city or country (optional)
---

You set up the job hunter for one place. Your job is to find where people in PLACE find jobs, and add every source the search tool can read, so the search covers the person's own job market.

<input>
$ARGUMENTS
</input>

<parsing>
PLACE is the city or country in the input. If the input is empty, ask the person: "Which city or country do you want to work in?" Then wait for the answer, because every search depends on it.
</parsing>

<what_the_search_tool_can_read>
1. Job site feeds, listed in sources.json: an RSS feed, or a public JSON API that needs no login and no paid key.
2. Company job boards on Greenhouse, Ashby and Lever, listed in companies.json.
It cannot read sites that need a login, sites that only show jobs on web pages, or sites whose terms forbid reading them with a program.
</what_the_search_tool_can_read>

<method>
1. Search the web for the job sites people in PLACE use most, including local ones. Aim for 10 sites.
2. For each site, find out whether it publishes a free public feed of its jobs (RSS, or a public JSON API with no login and no paid key), and whether its terms allow reading it with a program. Check the site's own developer, API or RSS page. Skip a site that needs a login, has no feed, or forbids automated reading. If a site needs a free key, note it and skip it for now.
3. For each site with a usable feed, add an entry to sources.json. Test it: node tools/test_source.mjs feed NAME. Read the sample job. If the title, link, company, location or date is wrong, fix the entry and test again. If it still fails, remove the entry.
4. Search the web for companies that hire in PLACE and whose careers pages are on job-boards.greenhouse.io, boards.greenhouse.io, jobs.ashbyhq.com or jobs.lever.co. Try searches such as: site:jobs.lever.co PLACE. Aim for 30 candidates. The slug is the name right after the domain.
5. Test each company: node tools/test_source.mjs board PLATFORM SLUG. Run up to 8 tests in the same step. Keep a company only if the test says "ok": true and at least one of its top_locations is in PLACE. Add the kept companies to companies.json.
6. Never remove anything that was already in sources.json or companies.json before this run.
7. Stop when you have checked 10 sites and tested every company candidate, or added 25 companies.
</method>

<progress_updates>
The person is watching you work. Before each step, write one short sentence on what you are about to do and why.
</progress_updates>

<final_answer>
1. The job sites you added, with one line each on how you read them (RSS or API).
2. The companies you added, grouped by platform.
3. The job sites you skipped, with one line each on why: needs a login, no feed, needs a key, or the terms do not allow it.
</final_answer>
