# Margin

Margin helps a university student answer three questions before handing in an assignment. What do I submit? When is it due? Where did the lecturer say that?

The student brings together an assignment brief, marking rubric and staff clarifications for one course. Each requirement should lead back to the original passage. The examples cover design and business students with different deadlines for assignments both called A1.

## For reviewers

- **Competition work.** `main` starts with the build brief and fictional examples on 1 December 2026. Issue #1 adds the bilingual assignment workspace and independently saved checklists for DES2100 and BUS1100. [Build brief and acceptance cases](BUILD.md)
- **Project history.** A desktop prototype existed before the event and is archived locally. The team is rebuilding the workspace from the competition brief and fictional course materials. [Follow the competition commits](https://github.com/satoshi061031-cjr/margin-jom-bina/commits/main/)
- **Team contributions.** Four teammates develop on branches in this repository. Pull requests identify the author, the change and how to verify it. [Team responsibilities](TEAM.md)

The demo video and consented user evidence will be added after the student trial. [Event details](https://hackathon.ilmu.ai/competitions/2)


## Open the competition desktop app

On macOS 13 or later with the Xcode Command Line Tools installed, run the following from this checkout.

```sh
bash macos/build.sh
open macos/build/Margin.app
```

The left pane selects a course and its documents. The middle pane shows the original lines. In the right pane, choose **Source** beside a checklist item or rubric criterion to reveal the supporting line. Drag either divider to resize the desk. The current integration uses the fictional course texts. PDF and web reading, API chat and linked notes are part of the [four team workstreams](TEAM.md).

## Run the assignment workspace

Open the [issue #1 preview](https://margin-jom-bina-a1.ipbgp-llc-6836.chatgpt.site), or run `python3 -m http.server 8000 --bind 127.0.0.1` from this checkout and open `http://127.0.0.1:8000/`. The sample workspace runs without an account, API key or build step. Run `node test.js` to verify the example sources, deadlines and course-scoped progress.

The active `main.app` exposes `data-course-id` and `data-assignment-id` for the import, chat and reader components. Course IDs are `des2100` and `bus1100`; both assignments use `a1`. Source IDs and 1-based line numbers are defined in `data.js`. Selection, language and checklist progress persist in the same browser and site origin.
