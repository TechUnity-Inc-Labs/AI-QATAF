// npm run incident: shows the escaped defect, INC-214, as production reported it.
const { read } = require('../lib/common');
const i = read('production/incident-INC-214.json');
console.log(`\nINCIDENT ${i.id}: ${i.title}`);
console.log(`  Introduced in:  release ${i.introducedIn}`);
console.log(`  First reported: ${i.firstReported}, by customers (${i.reports.supportTickets} support tickets, ${i.reports.appReviews} app reviews)`);
console.log(`  Severity:       ${i.severity}`);
console.log(`  Status:         ${i.status}`);
i.customerWords.forEach((w) => console.log(`  Customer:       "${w}"`));
console.log(`\nThis defect ESCAPED: customers found it before the tests did. (Illustrative data.)\nNext: npm run escaped, to see whether the release suite can see it.\n`);
