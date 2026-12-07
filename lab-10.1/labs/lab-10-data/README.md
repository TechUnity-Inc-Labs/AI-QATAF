# Lab 10.1: Make Privacy-Safe Test Data with Edge Cases, Then Shrink It Without Losing Coverage

Book: AI-QATAF, Chapter 10 (Domain 5: Automation Data Intelligence)

- starter/                  Open this folder in VS Code and follow the lab steps in the book.
  - prod-export/            A pretend production export: 200 customers and 600 orders. Every person
                            in it is invented, but the lab treats it as real personal data.
  - data-rules.json         The six factors the generator combines, and the seed that makes it repeatable.
  - data/                   Starts empty. The steps write the masked copy and the test data here.
  - tests/checkout-data.spec.ts   One checkout test per data row, checked against the store's rules.
  - extras/                 What an AI assistant suggested (ai-edge-cases.json) and the prompt it was given.
  - lib/, scripts/          The small scripts behind the npm commands.
- solution/                 The final test set, leak check and provenance record, for comparison.

Commands (run in starter/):
  npm install                   install Playwright (the tests call the store's API; no browser needed)
  npm run scan                  find personal data in prod-export   (npm run scan masked: in data\masked)
  npm run mask naive            mask the export one value at a time
  npm run mask consistent       mask it so the same real value always gets the same fake value
  npm run links                 check that every order still belongs to a customer
  npm run generate              500 typical synthetic rows; a random 20 become the test set
  npm test                      run the checkout tests on the test set
  npm run break:shipping        run them with the "$50.00 shipping" defect switched on
  npm run edges                 every combination of the six factors the store can produce
  npm run minimize              the smallest set that covers every pair of factor values
  npm run add:ai                add the six AI-suggested rows
  npm run leakcheck             look for rows that copy a real customer   (npm run leakcheck fix removes them)
  npm run provenance            write data-provenance.json
  npm run reset                 start the lab again from the beginning

Expected: typical data passes with and without the defect (it never orders exactly $50.00).
The minimized edge set has 19 rows, covers 100% of the pairs, and catches the defect with 3 failures.
The leak check blocks 2 AI-suggested rows that copy real customers, even though both passed the tests.
