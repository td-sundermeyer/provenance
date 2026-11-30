# PROVENANCE

**My job application system in n8n. AI reads and drafts, code checks the facts, I decide.**

[![check](https://github.com/td-sundermeyer/provenance/actions/workflows/check.yml/badge.svg)](https://github.com/td-sundermeyer/provenance/actions/workflows/check.yml)

**[Open the interactive demo](https://td-sundermeyer.github.io/provenance/)**: one run, step by step, from job ad to letter. You make the human decisions. No login, no costs.

```mermaid
flowchart LR
    A[Job postings<br/>alerts, job board API,<br/>manual form] --> B[AI rates fit<br/>and chances]
    B --> C([I choose])
    C --> D[Claude drafts letter<br/>from verified facts only]
    D --> E[Second model<br/>checks every fact]
    E --> F[Form checks in code<br/>fix flagged sentences]
    F --> G[Spelling check<br/>and PDF]
    G --> H([I read, edit and send])
    classDef ai fill:#e6f4ee,stroke:#067054,color:#111
    classDef code fill:#eeeeee,stroke:#555555,color:#111
    classDef me fill:#fbeedd,stroke:#9a5b13,color:#111
    class B,D,E ai
    class A,F,G code
    class C,H me
```
<sub>Green: language model · Grey: deterministic code · Orange: me</sub>

| Runs on | Models | Human decisions | Status |
|:---:|:---:|:---:|:---:|
| **my own server** | **Claude + GPT** | **2 per letter** | **in daily use** |

<sub>🇩🇪 PROVENANCE ist mein Bewerbungssystem in n8n. Es sammelt und bewertet Stellen und schreibt erst nach meinem Klick ein Anschreiben, nur aus belegten Fakten über mich. Lesen und abschicken tue ich immer selbst.</sub>

## Why

Reading job ads and writing cover letters takes hours. Language models make it faster, but they also invent things about you that sound right and are not. A letter with one made-up claim is worse than no letter. So the whole system is built around one rule: **the model may write, but it may not invent.**

## How it works

1. **Intake (code).** Job alert emails, a daily search through the German job board API and a form for jobs I find myself. Code removes duplicates.
2. **Rating (AI + code).** A model reads each ad and gives two scores: how much the work appeals to me, and how well I meet the requirements. A salary estimate is calculated in plain code, without AI.
3. **I choose.** Nothing is written until I click.
4. **Writing (AI).** Claude gets a short brief, the job ad, company research from my own search engine and a facts sheet. The facts sheet comes from my *evidence register*: every fact about me with its source (reference letter, certificate, project).
5. **Checking (AI + code).** A different model checks every statement about me against the facts sheet and returns findings in a fixed format. Code adds checks that never need a model: punctuation, salary, stock phrases, length. Only flagged sentences get revised, and code verifies that nothing else changed.
6. **I decide.** The PDF lands in my cloud storage. I read it, edit it and send it myself.

Afterwards an agent reads my application inbox, matches replies to the right application and moves the status up, never down.

## Design decisions

- **Evidence register instead of a CV prompt.** Facts live in a table with their source, not in a prompt. The writer and the checker see the same facts.
- **A different model checks.** The model that wrote the letter is not the one that checks it.
- **Code where code is enough.** Duplicates, salary, punctuation, word count and "did the fix only touch flagged sentences" are plain code: fast, free and always the same.
- **Two human gates.** I choose the job, and I send the letter. The system never sends anything.
- **Built to run unattended.** Global error alarm, a daily heartbeat, a kill switch and a cost log for every model call. Messages reach me on Telegram.
- **Tested before it goes live.** Every change runs against a fixed test row first. New prompt versions were compared blind against the old ones before I switched.

## What is in this repository

The production system runs on my own server and works with my personal data, so its workflows stay private. This repository shows the core:

- **[workflows/evidence-checked-cover-letter.json](workflows/evidence-checked-cover-letter.json):** the writing and checking chain as a standalone n8n workflow. Same structure and logic as production, with a fictional candidate (Alex Example), a fictional job ad and English prompts. Import it into n8n, add your own Anthropic and OpenAI credentials and click *Execute*. [tests/check-code-nodes.mjs](tests/check-code-nodes.mjs) runs its code nodes without any model call: a test letter with planted problems must get findings and come out clean after the fix.
- **[demo-src/](demo-src/):** the interactive demo. `node demo-src/build.mjs` runs the real code nodes on one example run and writes `demo/index.html`. Rating and fact check in the demo are example outputs in the model's real format.
- **Screenshots** from the production workflows below.

<table>
<tr>
<td><img src="docs/images/intake-and-rating.png" alt="n8n workflow: input check, AI extracts job data, duplicate search, job fit rating"></td>
</tr>
<tr>
<td><b>Intake and rating:</b> a model extracts company, title, location and salary from the ad, code searches for duplicates, then a sub-workflow rates the job.</td>
</tr>
<tr>
<td><img src="docs/images/write-and-check.png" alt="n8n workflow: writing context, Claude writes, GPT checks facts, findings, fix flagged sentences"></td>
</tr>
<tr>
<td><b>Writing and checking</b> in a real run: Claude writes, GPT checks facts with a fixed output format, code collects findings, Claude fixes only the flagged sentences.</td>
</tr>
</table>

## How I built it

I defined the process, the rules and the checks, and I decide what goes live. Claude Code and Codex build and change the workflows directly through the n8n MCP connection, inside rules I set in an `AGENTS.md`: back up before every change, test against a fixed test row, publish only after my approval.

## Honest limits

- Built for one user, not a product.
- Passed checks do not mean the letter is good. They mean it contains nothing invented. I read every letter.
- The rating sorts, it does not decide. Which job I apply for is always my choice.

## Stack

n8n · Claude Opus · GPT · NocoDB · SearXNG · LanguageTool · Gotenberg · Nextcloud · Telegram · Docker · Coolify on a Hetzner server

---

Built by [Timo Dorian Sundermeyer](https://td-sundermeyer.de) · [LinkedIn](https://www.linkedin.com/in/timo-dorian-sundermeyer)
