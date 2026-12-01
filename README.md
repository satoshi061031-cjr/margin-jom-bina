# Margin

Margin helps a university student answer three questions before handing in an assignment. What do I submit? When is it due? Where did the lecturer say that?

The student brings together an assignment brief, marking rubric and staff clarifications for one course. Each requirement should lead back to the original passage. The examples cover design and business students with different deadlines for assignments both called A1.

## For reviewers

- **Competition work.** `main` starts with the build brief and fictional examples on 1 December 2026. Issue #1 adds the bilingual assignment workspace and independently saved checklists for DES2100 and BUS1100. [Build brief and acceptance cases](BUILD.md)
- **Desktop reference.** Before the event, Margin already had a PDF reader, a campus browser, course-scoped API chat, linked notes, lecture transcription and Moodle deadlines. Its source and build instructions are archived in one dated import. [Browse the desktop prototype](https://github.com/satoshi061031-cjr/margin-jom-bina/tree/reference/pre-event-margin)
- **Development replay.** Follow the 28–30 November prototype in order, from the first PDF reader to the weekly deadline view. The index links to each reconstructed change. The push log pairs its original edit time with the time this machine observed the successful December push, both in Malaysia time. The final verification entry has no original edit time. [Chronological replay](https://github.com/satoshi061031-cjr/margin-jom-bina/blob/replay/pre-event-margin/REPLAY.md) · [Individual push log](docs/prototype-replay-pushes.csv)
- **Team contributions.** Four teammates develop on branches in this repository. Pull requests identify the author, the change and how to verify it. [Team responsibilities](TEAM.md)

The demo video and consented user evidence will be added after the student trial. [Event details](https://hackathon.ilmu.ai/competitions/2)


## Run the assignment workspace

Open the [issue #1 preview](https://margin-jom-bina-a1.ipbgp-llc-6836.chatgpt.site), or run `python3 -m http.server 8000 --bind 127.0.0.1` from this checkout and open `http://127.0.0.1:8000/`. The sample workspace runs without an account, API key or build step. Run `node test.js` to verify the example sources, deadlines and course-scoped progress.

The active `<main class="app">` exposes `data-course-id` and `data-assignment-id` for the import, chat and reader components. Course IDs are `des2100` and `bus1100`; both assignments use `a1`. Source IDs and 1-based line numbers are defined in `data.js`. Selection, language and checklist progress persist in the same browser and site origin.
