# Playbook: reflect

**What this does:** after a session, the student answers three questions. You file the answers, turn what they learned into notes tagged with the week and topic, and add what they don't understand to the open questions list.

**When to run it:** after every session.

**Time:** about 10 minutes. Keep it moving. Short answers are fine.

## Steps

1. Ask which week this is for, unless the student already said.

2. Read that week's folder: `overview.md`, `pre-reads/`, `notes.md`, `activities/` and `resources/`. You will need them in step 5. If there are no pre-reads and no notes, say so and ask whether they want to add them first or carry on without.

3. Ask these three questions. Ask one, wait for the answer, then ask the next.

   1. What did I love?
   2. What did I learn?
   3. What do I still not understand?

   Don't answer or explain anything yet. This part is the student thinking, and your job is to listen.

4. Write `course/week-N/reflection.md` with the date and the three answers under three headings. Use the student's own words. If the file already has a reflection in it, add the new one below with its date; don't replace the old one.

5. For each thing the student said they learned:
   - Look in `course/learnings/` for a note on the same idea.
   - If there is one, add to it, marked with this week.
   - If there isn't, make a new note. Follow the shape in `AGENTS.md`, with the week and topic tag.
   - Write the note in the student's words. You may use the week's pre-reads and notes to get names and terms right, but don't add ideas the student didn't say.
   - If what they said disagrees with a pre-read, keep their words and tell them about the difference at the end.

6. For each thing the student said they don't understand:
   - Look in `course/open-questions.md` for the same question.
   - If it is already there, add a dated line under it with what they said today.
   - If it is new, add it under "Open" with the week, the topic and today's date. Follow the shape in `AGENTS.md`.

7. Check the other questions under "Open". If what the student said today shows one is now understood, ask them whether to mark it resolved. If they say yes, move it to "Resolved" with the answer in their words and a link.

8. Update the week's `overview.md` and `home.md`, as described under "Keeping the map current" in `AGENTS.md`.

9. Finish by showing the student:
   - the files you wrote or changed, as paths
   - their open questions, as a short list
   - this line: "Bring one of these to Slack or to the start of the next session."
   - one thing to try: "Ask me something about this week, for example: explain the 7 questions using my notes."
