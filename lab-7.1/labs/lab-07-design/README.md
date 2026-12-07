# Lab 7.1: Turn a User Story into Reviewed Gherkin Scenarios

Book: AI-QATAF, Chapter 7 (Domain 2: Automation Design Intelligence)

Plain Node.js. Nothing to install: no npm install, no browser download.

- starter/               Open this folder in VS Code and follow the lab steps in the book.
  - story/               User story US-14 (cart pricing) and the step phrases the checker understands.
  - scenarios.feature    Your working copy of the scenarios (empty at the start).
  - extras/              The test lead's review decisions, used by npm run review.
  - prompts/             Optional prompt for asking your own AI assistant for scenarios.
  - scripts/             The small programs behind the npm commands.
- captured-ai-output/    Scenarios an AI assistant wrote: a first draft, an expanded set and a bulk set.
- solution/              The approved scenarios and the questions for the product owner you should end with.

Commands (run in starter/):
  npm run story      print the user story and its six acceptance criteria
  npm run draft      copy the AI's first draft into scenarios.feature and check it
  npm run map        build trace-map.html and open it in your browser
  npm run expand     copy the AI's expanded set into scenarios.feature and check it
  npm run review     apply the review decisions; saves questions-for-product-owner.md
  npm run bugs       count which planted cart bugs each set of scenarios would catch
  npm run approve    type your name to approve; saves cart-approved.feature
  npm run check      check scenarios.feature again at any time
  npm run mine       check your own AI's answer, saved as my-scenarios.feature

The checker is a small calculator written from the six acceptance criteria. It is the
"oracle" for this lab: it works out what the story says each result should be.

To start over: npm run reset
