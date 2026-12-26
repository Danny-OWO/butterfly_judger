// Publish just the IDs, without loading statements or test cases on the account page.
const tqc = require("../frontend/problems.json");
global.window = {};
require("../dist/problems.js");
const snakify = window.COURSE_PROBLEMS;
require("../bfp/problems.js");
const bfp = window.COURSE_PROBLEMS;
const ids = [
  ...tqc.map(p => p.id),
  ...snakify.map(p => "snakify-" + p.id),
  ...bfp.map(p => p.id),
];
if (new Set(ids).size !== ids.length) throw new Error("Duplicate cloud problem ID");
console.log(JSON.stringify(ids));
