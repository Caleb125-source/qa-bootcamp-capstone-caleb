# AI log: Toolshop 2.4 capstone

How I used an AI assistant to build the final parts of this repo: the release recommendation, the screenshot evidence and the layout of the docs. I also used it to plan my handover presentation.

- **Tool:** Claude Code (Claude Opus 5.5), inside VS Code, with access to this repo
- **Date:** 11 Dec 2026
- **What this log covers:** the work from this session only. The prompts below are for the key parts of the repo, written out in full with the context and limits I set.

**My rules for working with the AI:**

- It explains its plan first, and edits only after I approve.
- It changes layout or wording only when the evidence supports the change. It never invents results.
- I decide what goes into the repo. It suggests, and I accept, change or reject.
- Nothing is committed until I've read the change.

---

## Summary

| # | Part of the repo | What the AI did | My decision |
| --- | --- | --- | --- |
| 1 | `docs/release-recommendation.md` | Found 8 claims the evidence didn't support, and linked every claim to its source | Accepted all 8 |
| 2 | `docs/evidence/` | Said where screenshots fill a gap, then cropped and linked mine | Accepted, with one limit recorded |
| 3 | Layout of the test plan, automation plan and defect log | Proposed per-doc changes, then changed layout only | Accepted, README left out |

---

## Prompts I used

### 1. Finish the release recommendation

**Prompt:**

> Act as a principal QA engineer. Finish docs/release-recommendation.md so a project manager can act on it. Read the draft side by side with the release criteria in docs/test-plan.md section 7 (hold triggers H1 to H7, known risks, ship), the scenario status in section 5, and docs/defects.md.
>
> For every claim in the draft, check two things: does the evidence support it, and does it match the release criteria? Flag anything that overstates the evidence, understates a gap, or puts a defect in the wrong category. Give me a table of each problem, why it's a problem, and the fix. Then list every claim that doesn't link to its evidence: a test file, a defect report, a product owner answer, or the CI run of record.
>
> Don't change the recommendation itself unless the evidence demands it. Wait for my approval before editing. Lay the final doc out so it reads easily on screen: the recommendation at the top, one heading per defect with the same labelled bullets, and tables where they help. Afterwards, check that every link and heading anchor resolves.

**What I got:** 8 problems, each with its reason, for example:

- DEF-002 (rentals in search) was listed as a small problem. Hold trigger H1 includes a search that "shows one it shouldn't", so it's a possible hold.
- The draft understated the gap. Scenarios were skipped for **every** risk scored 6 or more, not just three.
- The draft claimed more for DEF-003 than test R2-02 actually shows.
- The draft didn't say that DEF-006's evidence came from one run by hand.

**What I did with it:** approved all 8 changes. The recommendation stayed **hold**, and every claim now links to its source. All 17 links were checked.

---

### 2. Add screenshot evidence

**Prompt:**

> Look at the evidence behind each defect and each scenario I ran by hand, and tell me where a screenshot would fill a real gap and where it would just be decoration. For each one, say exactly what it must show.
>
> When I attach the screenshots, check each one against what its defect report claims, and tell me if a screenshot shows less than the report says. Crop them so only the web page shows (no browser tabs, profile, taskbar or other apps), save them in docs/evidence/ named by defect or scenario ID and date, and link them from the evidence sections. Update any doc that says there's no screenshot.
>
> Before linking them anywhere else in the repo, tell me whether it's wise: what a reviewer gains, and what it costs to keep duplicate links in sync. Check every link at the end.

**What I got:**

- Advice to add screenshots only where they fill a gap. DEF-001, DEF-003 and DEF-004 already have automated tests with traces. DEF-006 needed one most, because its only evidence was one run by hand.
- Six screenshots cropped and linked from the defect reports, the recommendation, the test plan and the README.
- A warning that my DEF-006 screenshot shows the price range resetting, but not the $20.14 hammer itself.
- Advice to link from the README, but not from the defects summary table, where the evidence is already one scroll away.

**What I did with it:** re-ran R4-01 by hand to take the DEF-006 screenshots, recorded the screenshot's limit in the docs, and accepted README-only linking.

---

### 3. Make the docs easier to read

**Prompt:**

> You are a senior QA engineer helping me make the Markdown docs in this repo easier to read. First read each doc and tell me how squeezed it is (word count, very long table rows, dense paragraphs) and what you'd change. Recommend leaving a doc alone if it's already readable, and wait for my approval.
>
> Change layout only: every claim, number, ID, quote and link stays the same, and no existing heading is renamed, because other docs link to them. Split long paragraphs into short ones or bullets, add separators between sections, and split very long tables into smaller ones under sub-headings, using a script so no cell is retyped.
>
> Afterwards, prove nothing was lost: compare the words before and after, check every link, and tell me which line numbers moved. Don't commit.

**What I got:**

- An assessment of each doc. The test plan was very squeezed, with a 74-row scenario table. The automation plan was moderately squeezed. The defect log needed only spacing, and the README was fine.
- The scenario table split into one table per risk, and long paragraphs turned into bullets.
- A word-by-word comparison before and after, showing that only layout changed.

**What I did with it:** approved the changes for three docs and left the README alone. I kept this prompt to reuse on future docs.

---

## Suggestions I accepted

| Suggestion | Why I accepted it |
| --- | --- |
| Present from the repo, with no slides | My evidence is in the repo. Showing the real files is more convincing than slides. |
| Show DEF-001 as the main defect on screen | It has the strongest evidence: a UI test, an API test and the product owner's answer to Q1. |
| Cut the script to about 600 words | The first version would have run over 6 minutes. |
| Move DEF-002 to "possible holds" | Hold trigger H1 covers a search that shows a product it shouldn't. |
| Say DEF-006's evidence is by hand, and that the screenshot doesn't show the $20.14 hammer | A recommendation shouldn't claim more than its evidence shows. |
| Split the 74-row scenario table by risk | It was too long to read or present from. |
| Use a script for table changes, and check the words before and after | Retyping tables by hand risks changing evidence by accident. |
| Make two commits: content separate from layout | It shows the layout changes didn't change any evidence. |
| Keep a short recommendation summary in the README | The reader gets the answer first, and the details are one click away. |

---

## Suggestions I rejected

| Suggestion | Why I rejected it |
| --- | --- |
| Save the handover notes as `docs/handover-notes.md` | They're for my presentation, not the repo. I submitted them separately. |
| Save the handover script as `docs/handover-script.md` | Same reason: a script I read from doesn't belong with the test evidence. |
| Reformat the README | It was already readable. Changing it would only add noise to the history. |
| Add screenshot links to the defects summary table | Each report's screenshots are directly below the table. Duplicate links drift out of sync. |
| Cut the README recommendation to one line | The one-line reasons let a reader understand the call without opening another doc. |
| Run the R1-07 test live during the recording | Optional, and it costs 10–20 seconds I don't have. The CI run shows the same result. |

---

## Where I didn't just trust the AI

- **Timing.** I asked whether the script really fit in 6 minutes. It didn't, and the AI corrected it.
- **"Is it wise?"** I asked for the reasoning before accepting more evidence links. The AI advised against one of its own suggestions.
- **No lost content.** After each layout change, I asked for proof that only layout had changed: a word comparison and a link check. The AI's own check caught a bug where its script had dropped the "Risk 1" heading, and it fixed it before I saw the result.
- **CI.** The AI couldn't see my GitHub Actions runs, and said so instead of guessing. Checking that the run is green is my job.
- **Screenshots.** I took them myself by re-running R4-01. The AI only cropped them and wrote down exactly what they do and don't show.

---

## What I'd do the same way next time

- Ask for a plan before any edit, and approve it myself.
- Ask "is this supported by the evidence?" and "is this wise?" instead of accepting the first answer.
- Keep the AI to layout and checking when the content is evidence, and never let it write results I didn't observe.
