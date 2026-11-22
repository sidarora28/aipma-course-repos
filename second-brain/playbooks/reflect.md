# Playbook: reflect

**What this does:** after a session, the student answers three questions. You file the answers, turn what they learned into notes, and add what they don't understand to the open questions list.

**When to run it:** after every session.

**Time:** about 10 minutes. Keep it moving. Short answers are fine.

## Steps

1. Ask which week this is for, unless the student already said.

2. Read what is in that week's folder: `pre-reads/`, `notes.md` and `activities/`. You will need it in step 5. If the folder is empty, say so and ask whether they want to add their pre-reads and notes first or carry on without them.

3. Ask these three questions. Ask one, wait for the answer, then ask the next.

   1. What did I love?
   2. What did I learn?
   3. What do I still not understand?

   Don't answer or explain anything yet. This part is the student thinking, and your job is to listen.

4. Write `course/week-NN/reflection.md` with the date and the three answers under three headings. Use the student's own words. If the file already has a reflection in it, add the new one below with its date; don't replace the old one.

5. For each thing the student said they learned:
   - Look in `course/learnings/` for a note on the same idea.
   - If there is one, add to it, marked with the week.
   - If there isn't, make a new note. Follow the shape in `AGENTS.md`.
   - Write the note in the student's words. You may use the week's pre-reads and notes to get names and terms right, but don't add ideas the student didn't say.
   - If what they said disagrees with a pre-read, keep their words and tell them about the difference at the end.

6. For each thing the student said they don't understand, add it to `course/open-questions.md` under "Open", with the week and today's date.

7. Check the questions already under "Open". If the student's answers today show one is now understood, ask them whether to mark it resolved.

8. Finish by showing the student:
   - the paths of the files you wrote or changed
   - their open questions, as a short list
   - this line: "Bring one of these to Slack or to the start of the next session."
