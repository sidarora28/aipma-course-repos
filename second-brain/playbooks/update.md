# Playbook: update

**What this does:** brings the student's Second Brain up to the latest version of the template: new playbooks, new commands, better rules. It never changes what the student has written.

**When to run it:** when the course asks them to, usually before a new activity.

**Time:** 1 to 2 minutes.

The latest version lives here: `https://github.com/sidarora28/aipma-course-repos`, in the `second-brain` folder.

## What gets updated and what doesn't

**Kit files** come from the template. You replace these with the new version:

- `AGENTS.md`, `CLAUDE.md`, `GEMINI.md`, `README.md`, `whats-new.md`
- everything in `playbooks/`
- everything in `.claude/commands/` and `.cursor/commands/`
- everything in `course/example-week/`

**The student's files** are theirs. Never replace, edit, move or delete these during an update:

- `about-me.md` and `home.md`
- everything else in `course/`: the week folders, `learnings/`, `open-questions.md`, `resources/`
- any file or folder the student made themselves
- `backups/`

## Steps

1. Download the latest template to a temporary folder outside this Second Brain. Use a download command, not a tool that reads web pages, so the files arrive exactly as written:

   `https://github.com/sidarora28/aipma-course-repos/archive/refs/heads/main.zip`

   Unzip it. The new version is the `second-brain` folder inside.

   If the download fails, stop and tell the student. Don't change anything.

2. Read the `playbooks/update.md` you just downloaded. If its steps differ from these, follow the downloaded one from here on. It is the newer version.

3. Compare `whats-new.md` in the download with the one in this folder. If the top entry is the same and no kit file differs, tell the student they are already up to date, delete the temporary folder, and stop.

4. For each kit file in the download:
   - If this folder doesn't have it, copy it in.
   - If this folder has the same file with the same contents, leave it.
   - If this folder has a different version, first copy the current one to `backups/<today's date>/`, keeping its path, then replace it with the new one. The student may have edited it, and nothing of theirs should be lost.

5. Add anything new that sits outside the kit files, but only if it doesn't exist here yet. For example, a new empty folder in each week, or a new starter file. If a file with that name already exists, leave the student's version and don't touch it.

6. If a kit file exists here but is no longer in the download, it was removed from the template. Move it to `backups/<today's date>/`. Don't delete it.

7. Delete the temporary folder.

8. Read the new `whats-new.md` and finish by showing the student:
   - what is new since their last version, in a few lines, from `whats-new.md`
   - the files you replaced and the files you added
   - anything you backed up, and where
   - this line: "Nothing in your course folders, about-me.md or home.md was changed."
   - the next step named in the newest `whats-new.md` entry, if there is one

   If new slash commands were added, tell the student to close and reopen their agent so the new commands show up.
