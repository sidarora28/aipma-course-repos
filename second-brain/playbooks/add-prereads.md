# Playbook: add-prereads

**What this does:** the student gives you links to a week's pre-reads. You save a copy of each one in that week's folder and fill in the week's map.

**When to run it:** before each session, when the pre-reads come out. The student doesn't need to name the playbook; "these are the Week 2 pre-reads" followed by links is enough.

**Time:** 2 to 3 minutes.

## Steps

1. Work out which week and which links. If the student didn't say the week, ask. If they gave no links, ask them to paste the links, one per line.

2. For each link, download the text and save it as a markdown file in `course/week-N/pre-reads/`.

   - **Google Docs links** (they contain `docs.google.com/document/d/<id>/`): the normal link opens the Google Docs app, not the text. Download this address instead, using the same `<id>`:

     `https://docs.google.com/document/d/<id>/export?format=md`

   - **Other web pages:** fetch the page and save the readable text.
   - **Files the student dropped into the folder themselves** (PDF, Word, markdown): leave them as they are.

   Name each file after the pre-read's title, short, in lower case with dashes, with a number in front to keep the order: `1-what-is-an-ai-pm.md`.

   Put the original link on the first line of the saved file: `Source: <link>`.

3. Check each saved file. Open it and make sure it holds the real text of the pre-read. If it holds a sign-in page, an error, or nearly nothing, the link is not shared publicly. Delete that file, and tell the student which link failed. Give them two ways round it: paste the text here, or download the file and drag it into `course/week-N/pre-reads/`.

   If a file with the same name already exists, the pre-read was added before. Tell the student and ask before replacing it.

4. Read the pre-reads you saved.

5. Update `course/week-N/overview.md`:
   - **Topic:** one line saying what this week is about, taken from the pre-reads. If a topic is already set, keep it unless the student wants it changed.
   - **Pre-reads:** one line per pre-read: its title, a link to the saved copy, the original link, and one sentence on what it covers.

   Leave the "What I learned" and "Open questions" parts alone. Those come from the student, not from the reading.

6. Update `home.md`.

7. Finish by showing the student:
   - the pre-reads you saved, with their paths
   - any link that failed
   - the week's topic as you wrote it, so they can correct it
   - the next step. Before the session: "Read them, then ask me anything about them." After the session: "Add your notes, then say: run the reflect playbook."

Don't summarise the pre-reads at length. The student learns by reading them and writing in their own words.
