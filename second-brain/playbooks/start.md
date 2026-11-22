# Playbook: start

**What this does:** a short tour of the folder, then an interview. At the end the student has an `about-me.md` and a `home.md`, and knows what to do next.

**When to run it:** the first time the student opens this folder. Run it again whenever their answers change.

**Time:** about 12 minutes. The tour is 2 minutes; the interview is 10.

This playbook stops after the interview. Adding material and reflecting are separate playbooks; don't start them here.

## Steps

1. Read `about-me.md`.
   - If it says "Not filled in yet", this is a first run. Go to step 2.
   - If it has answers, this is a re-run. Go to "Running it again" below.

2. Give the tour. Keep it short enough to read in under two minutes. Cover three things:

   **What this is.** A folder of plain text files on their computer. They add to it; you sort it and answer from it. It is how they learn in this course.

   **What is where.** Show this, with one line each:
   - `home.md` — their front page. Open it any time to see where they stand.
   - `course/week-1/` to `week-6/` — one folder per week: pre-reads, session notes, activities, anything else they add, their reflection, and an `overview.md` that pulls the key ideas out of all of it.
   - `course/learnings/` — one note per idea, in their own words.
   - `course/open-questions.md` — everything they still don't understand. It builds over the six weeks.
   - `about-me.md` — who they are. You are about to write it together.

   **What they can say.** These six things. Mention that in Claude Code and Cursor each also works as a slash command, and in any agent they can type the sentence.

   | Say | Or type | When |
   |---|---|---|
   | "Run the start playbook" | `/start` | Now, and whenever their goals change |
   | "These are the Week 2 pre-reads: …links…" or "Save this for Week 2: …" | `/add` | Before each session, and any time they find something worth keeping |
   | "Run the reflect playbook" | `/reflect` | After each session |
   | Any question about their notes | `/ask` | Any time |
   | "Run the review playbook" | `/review` | Once a week |
   | "Update my Second Brain" | `/update` | When the course asks, to get new playbooks and commands |

   Then ask: "Ready for four questions about you?"

3. Ask these four questions. Ask one, wait for the answer, then ask the next. Don't comment at length between questions. If an answer is very thin, ask one short follow-up, then move on.

   1. What is your role, and how do you use AI today?
   2. What do you want to be able to do by Week 6?
   3. How do you learn best?
   4. What product idea or problem is on your mind?

4. Write the answers into `about-me.md`, under the headings already in the file. Keep the student's own words as far as you can. Remove the "Not filled in yet" line. Add a change log line: the date and "First interview".

5. Write `home.md`. This is the moment the student sees their Second Brain come to life, so make it theirs. Use this shape, and leave out any part that has nothing in it yet:

   ```
   # My Second Brain

   *Updated 2026-11-22*

   ## Me
   Two or three lines from about-me.md: role, what they want by Week 6, how they learn.

   ## On my mind
   Their product idea or problem, in a line.

   ## The course so far
   | Week | Topic | Pre-reads | Reflection | Learnings | Open questions |
   One row per week. Use ✓ or a count, and "—" for weeks not started.

   ## What I've learned lately
   The newest learning notes, as links.

   ## Other resources
   Anything in course/resources/, as links.

   ## Still open
   Their open questions, newest first, as links to open-questions.md.

   ## Next
   The one thing to do next.
   ```

6. Finish by showing the student:
   - a three-line summary of what you now know about them
   - "Open `home.md` to see your Second Brain."
   - the next step: "Paste the links to your Week 1 pre-reads and say: these are the Week 1 pre-reads."

## Running it again

The student's answers already exist. Skip the tour unless they ask for it. Update the answers; don't start over.

1. Go through the four questions one at a time. For each, show the current answer in a line or two and ask: "Still true, or has something changed?"
2. Change only what the student says has changed.
3. Don't erase the old answer. Move it under a "Before" heading in `about-me.md`, with the date it was replaced.
4. Add a change log line: the date and what changed, in a few words.
5. Update `home.md`.
6. Finish by listing what changed and what stayed the same.
