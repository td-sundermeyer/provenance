// Input for the interactive demo: one fictional run with Alex Example (same person and job ad as the workflow).
// The model outputs here (rating, draft, fact check, fix) are written examples in the real output format.
// Everything the workflow does in plain code (form checks, findings, checking the fix) is computed by
// build.mjs with the real code nodes from workflows/evidence-checked-cover-letter.json.

export const rating = {
  appeal: { score: 8, reason: 'Onboarding sessions, feedback from users and better guidelines: close to what Alex says he wants to do ("help teams use AI tools safely, not just install them").' },
  chances: { score: 6, reason: 'Consulting with many client projects and occasional training fit. No experience leading workshops yet. Own LLM use is backed by the n8n workflow.' },
}

export const draft = [
  'Dear Northwind Analytics team,',
  '',
  'I am writing to apply for this role because helping people use AI safely is exactly the work I want to do next.',
  '',
  'For two years I worked as a process consultant at a logistics provider and supported more than 100 client projects per year, from the first requirements meeting to the handover. I like the moment when a messy process becomes clear enough to draw on one page; that clarity is what teams need before a new tool can help them.',
  '',
  'At an industrial client I analysed the packing process on site for three weeks and implemented a new machine solution. I also led workshops for client staff on the provider\'s software.',
  '',
  'In 2026 I completed a full-time AI program covering AI consulting and agents with n8n. I built a small n8n workflow that sorts incoming job ads, and I use it every day.',
  '',
  'Your onboarding sessions and the feedback loop with the project team are what draw me to Northwind. I want to help teams use AI tools safely, not just install them, and I would like to learn how you turn user questions into better guidelines.',
  '',
  'Kind regards',
  'Alex Example',
].join('\n')

// What the checking model returns, in the format of the "Findings format" parser.
export const factCheck = {
  findings: [
    {
      sentence: 'At an industrial client I analysed the packing process on site for three weeks and implemented a new machine solution.',
      problem: 'The result is stated stronger than its status: the facts sheet says analysed and recommended, implemented by a partner.',
      backed: 'Analysed the packing process on site over three weeks and compared two machine options, implemented by a partner.',
    },
    {
      sentence: 'I also led workshops for client staff on the provider\'s software.',
      problem: 'The facts sheet says Alex never led workshops.',
      backed: 'Occasionally trained client staff on the provider\'s software.',
    },
  ],
}

// What the writer returns when it revises only the flagged sentences.
export const fixed = draft
  .replace('I am writing to apply for this role because helping people use AI safely is exactly the work I want to do next.',
    'Helping people use AI safely is exactly the work I want to do next, and that is why this role caught my attention.')
  .replace('on one page; that clarity', 'on one page. That clarity')
  .replace('and implemented a new machine solution.', 'and recommended one of two machine options, which a partner then implemented.')
  .replace('I also led workshops for client staff', 'I also occasionally trained client staff')
