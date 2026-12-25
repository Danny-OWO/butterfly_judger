// npm install --prefix /tmp/wasm-test playwright-core
// NODE_PATH=/tmp/wasm-test/node_modules CHROME=/path/to/chromium node tools/test_cpp_wasm.cjs
const { chromium } = require("playwright-core");
const fs = require("node:fs");
const assert = require("node:assert/strict");
const vm = require("node:vm");

async function check(browser) {
  const page = await browser.newPage();
  page.on("pageerror", console.error);
  await page.route("**/*", route => {
    const url = new URL(route.request().url());
    if (url.origin !== "http://localhost") return route.abort();
    if (url.pathname === "/") return route.fulfill({contentType:"text/html", body:"<button id='submit-button'></button>"});
    if (!url.pathname.startsWith("/wasm/")) return route.abort();
    return route.fulfill({path: "dist" + url.pathname});
  });
  await page.goto("http://localhost/");
  await page.addScriptTag({content: fs.readFileSync("dist/app.js","utf8").split("elements.unitBackButton.addEventListener")[0]});
  const run = (code, tests = [{input:"中文\n", output:"中文"}]) =>
    page.evaluate(({code, tests}) => executeLocal(code, tests), {code, tests});
  const echo = '#include <bits/stdc++.h>\nint main(){std::string s;std::cin>>s;std::cout<<s;}';
  const [result] = await run(echo);
  assert.equal(result.stdout, "中文", JSON.stringify(result));
  console.log("C++17 UTF-8 smoke passed");
  const problems = ["dist","bfp"].flatMap(dir => {
    const context = {window:{}};
    vm.runInNewContext(fs.readFileSync(dir+"/problems.js","utf8"),context);
    return context.window.COURSE_PROBLEMS;
  });
  const cases = problems.flatMap((p,i) => p.tests.map((test,j) => ({
    ...test, input: (i+1)+"\n"+test.input, label: (i+1)+" "+p.title+" #"+(j+1), comparison:p.comparison
  })));
  const code = fs.readFileSync("tests/cpp_catalog.cpp","utf8");
  const failures = await page.evaluate(async ({cases,code}) => {
    // Collect every mismatch, including tests after a wrong answer.
    const failed = [];
    const original = verdict;
    verdict = (result, expected) => {
      const item = cases[expected];
      const actual = original(result,item.output,item.comparison);
      if (actual.status !== "AC") failed.push([item.label,actual.error.slice(0,300)]);
      return {status: result.status.id===3 ? "AC" : actual.status};
    };
    try {
      const results = await executeLocal(code,cases.map(({input},i)=>({input,output:i})));
      if(results.length !== cases.length) failed.push(["incomplete",results.length]);
    } finally { verdict = original; }
    return failed;
  }, {cases,code});
  console.log(problems.length,"problems,",cases.length,"cases,",failures.length,"failures",failures.slice(0,15));
  assert.equal(failures.length,0);
  const [ce] = await run("int main() { return badName; }");
  assert.equal(ce.status.id,6);
  assert.match(ce.compile_output,/badName/);
  const [re] = await run("int main() { return 3; }");
  assert.equal(re.status.id,11);
  const [tle] = await run("int main() { volatile int i=0; while(true) i=1; }");
  assert.equal(tle.status.id,5);
  const wrong = await run(echo,[{input:"no",output:"yes"},{input:"x",output:"x"}]);
  assert.equal(wrong.length,1);
  assert.equal(wrong[0].stdout,"no");
  const fallback = await page.evaluate(async () => {
    const services = [];
    executeWithService = async (code,tests,comparison,service) => {
      services.push(service.name);
      if (services.length===1) throw new Error("offline");
      return [{status:{id:3},stdout:"remote"}];
    };
    const tests = [{input:"",output:"ok"}];
    const local = await executeBatch('#include <cstdio>\nint main(){printf("ok");}', tests);
    if (services.length || local[0].stdout!=="ok") throw new Error("local execution bypassed");
    const remote = await executeBatch("#include <ext/pb_ds/assoc_container.hpp>\nint main(){}", tests);
    return [services,remote[0].stdout];
  });
  assert.deepEqual(fallback,[["Judge0 Extra CE","Judge0 CE"],"remote"]);
  console.log("CE, RE, TLE, WA, local-first and mocked Judge0 fallback passed");
}
chromium.launch({executablePath:process.env.CHROME}).then(async browser => {
  try { await check(browser); } finally { await browser.close(); }
}).catch(error => {console.error(error); process.exitCode = 1;});
