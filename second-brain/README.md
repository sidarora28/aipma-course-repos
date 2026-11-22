# Your Second Brain

A folder of plain text files on your computer. You add to it. Your AI agent sorts it and answers from it.

This is how you learn in the course. Every session goes in, and you ask it questions all the way to Demo Day.

It works with any coding agent: Claude Code, Codex, Cursor and others. There is nothing to install and no code to write.

## Set it up (30 minutes)

**1. Copy the template to your computer** · 5 min

- Open the link from Skool or Slack.
- Click the green **Code** button, then **Download ZIP**.
- Unzip it. Inside is a folder called `second-brain`.
- Move `second-brain` somewhere you will find it again, such as Documents.

**2. Open it in your coding agent** · 5 min

Open the `second-brain` folder itself, not the folder above it.

**3. Start: a short tour, then an interview** · 10 min

Type `/start`, or:

> Run the start playbook

Your agent shows you round, then asks four questions about you, one at a time. Answer in your own words. Take it seriously: every later answer uses what you say here. When it finishes, open `home.md`.

**4. Add Week 1** · 7 min

Paste the links to the Week 1 pre-reads and say:

> These are the Week 1 pre-reads

Your agent saves a copy of each one in `course/week-1/pre-reads/` and pulls the key ideas into `course/week-1/overview.md`. Then paste your notes from today and say "Add this to my Week 1 notes". Then type `/reflect`, or:

> Run the reflect playbook

It asks three questions: What did I love? What did I learn? What do I still not understand?

**5. Ask it a question** · 3 min

> Explain the 7 questions using my notes

Check that the answer ends with the names of your files.

**Done = a screenshot of step 5 in Slack.** Stuck? Post in Slack now.

## Every week

| When | What you do | Say | Or type |
|---|---|---|---|
| Before the session | Add the pre-reads | "These are the Week 2 pre-reads" + the links | `/add` |
| During | Add your notes and activities | "Add this to my Week 2 notes" | `/add` |
| Any time | Add anything worth keeping: an article, a link, a file | "Save this for Week 2" + the link | `/add` |
| After | Reflect: three questions | "Run the reflect playbook" | `/reflect` |
| Any time | Ask about anything you have saved | Just ask | `/ask` |
| Once a week | Look back and pick a question to bring | "Run the review playbook" | `/review` |
| When the course asks | Get the latest version of this template | "Update my Second Brain" | `/update` |

The slash commands work in Claude Code and Cursor. In any other agent, type the sentence. You don't need exact words.

## What is in the folder

```
second-brain/
├── home.md                 your front page: where you stand, what is open
├── about-me.md             who you are, from the interview
├── course/
│   ├── week-1/ … week-6/   one folder per week
│   │   ├── overview.md     the map for the week: key ideas from everything you add
│   │   ├── pre-reads/      saved copies of the reading
│   │   ├── notes.md        your notes from the session
│   │   ├── activities/     what you made in the session
│   │   ├── resources/      anything else you add: articles, links, slides
│   │   └── reflection.md   loved, learned, still don't understand
│   ├── learnings/          one note per idea, in your words, tagged with week and topic
│   ├── open-questions.md   everything you still don't understand; it builds over time
│   ├── resources/          things you add that aren't tied to one week
│   └── example-week/       a filled-in example, so you can see what good looks like
├── playbooks/              plain-English steps your agent follows
├── whats-new.md            what changed in each version
└── AGENTS.md               the rules your agent follows
```

## Good to know

- **It is yours.** The files live on your computer. Open them in any text editor, or in Obsidian.
- **Answers name their source.** If an answer doesn't list the files it came from, ask "Which files did you use?"
- **It only knows what you add.** If your files don't cover a question, it should say so instead of guessing.
- **Nothing gets deleted.** Your agent adds to files and keeps your earlier answers.
- **Run start again** whenever your goals change. It shows your current answers and updates what is different.
- **Add anything, any time.** Give your agent a link, a file or pasted text and say which week it is for. It saves a copy and works the new ideas into that week's overview.
- **If a link fails,** the page isn't shared publicly. Paste the text to your agent instead, or drag the file into the week's folder.
- **Updates never touch your work.** `/update` replaces the playbooks, rules and commands with the latest version. Your course folders, `about-me.md` and `home.md` stay exactly as they are. If you had edited a playbook yourself, your version is saved in `backups/`.
- **If `/update` doesn't exist in your copy,** paste this instead: "Download the latest second-brain folder from https://github.com/sidarora28/aipma-course-repos and follow its playbooks/update.md. Don't change or delete any existing file in course/, about-me.md or home.md."
- **Back it up.** Keep the folder somewhere that is backed up, such as iCloud Drive, OneDrive or Dropbox.
