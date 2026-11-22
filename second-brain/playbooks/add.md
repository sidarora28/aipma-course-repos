# Playbook: add

**What this does:** the student gives you something to keep: pre-reads, a link, an article, a file, pasted text, their notes. You save it in the right place and rebuild the week's map so the new material shows up in it.

**When to run it:** any time. The student doesn't need to name the playbook. "These are the Week 2 pre-reads" followed by links, "save this article for Week 3", or "add this to my Week 1 notes" are all enough.

**Time:** 2 to 3 minutes.

## Steps

1. Work out what it is and which week it belongs to. If the student didn't say the week, ask. If it isn't tied to one week, it goes in `course/resources/`.

2. Put it in the right place:

   | What it is | Where it goes |
   |---|---|
   | Pre-reads for a session | `course/week-N/pre-reads/` |
   | The student's own notes from a session | added to the bottom of `course/week-N/notes.md`, in their words |
   | Something they made in a session | `course/week-N/activities/` |
   | Anything else for that week: an article, a video, slides, a post, a link someone shared | `course/week-N/resources/` |
   | Anything not tied to one week | `course/resources/` |

3. For each link, download the text and save it as a markdown file.

   - **Google Docs links** (they contain `docs.google.com/document/d/<id>/`): the normal link opens the Google Docs app, not the text. Download this address instead, using the same `<id>`:

     `https://docs.google.com/document/d/<id>/export?format=md`

   - **Other web pages:** fetch the page and save the readable text.
   - **Links you can't read** (a video, a page behind a login, a file type you can't open): don't guess what it says. Save a short note file with the link, the title, and whatever the student tells you about it, and tell them you couldn't read the content itself.
   - **Pasted text:** save it as given.
   - **Files the student dropped into the folder themselves** (PDF, Word, markdown): leave them as they are. Move them to the right folder if they are in the wrong one.

   Name each file after its title, short, in lower case with dashes. Number pre-reads to keep their order: `1-what-is-an-ai-pm.md`.

   Put where it came from on the first line of each saved file: `Source: <link>`, and for resources, the date it was added.

4. Check each saved file. Open it and make sure it holds the real text. If it holds a sign-in page, an error, or nearly nothing, the link is not shared publicly. Delete that file, and tell the student which link failed. Give them two ways round it: paste the text here, or download the file and drag it into the folder.

   If a file with the same name already exists, it was added before. Tell the student and ask before replacing it.

5. Read what you saved.

6. Rebuild `course/week-N/overview.md` from everything now in the week's folder, as described under "Keeping the map current" in `AGENTS.md`:
   - **Topic:** one line saying what this week is about. If a topic is already set, keep it unless the new material changes it or the student wants it changed.
   - **Key ideas:** work the new material into the week's main ideas, each with a link to the file it came from. Name frameworks and lists in full. Where a new resource adds to, or disagrees with, what was already there, say so.
   - **What I added:** one line per file: its title, a link to the saved copy, the original link, and one sentence on what it covers.

   Leave "What I learned" alone. That part is the student's own words and comes from their reflection.

   For something saved in `course/resources/`, there is no week map to rebuild. List it on `home.md` under "Other resources".

7. Check `course/open-questions.md`. If the new material speaks to an open question, tell the student which one and where. Don't mark it resolved yourself.

8. Update `home.md`.

9. Finish by showing the student:
   - what you saved, with paths
   - anything that failed or that you couldn't read
   - what changed in the week's key ideas, so they can correct it
   - the next step. For pre-reads before a session: "Read them, then ask me anything about them." After a session: "Add your notes, then say: run the reflect playbook."

The key ideas are a map, not a replacement for the reading. Keep each one to a line or two, so the student still reads the material and writes what they learned in their own words.
