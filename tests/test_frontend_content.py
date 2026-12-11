from __future__ import annotations

import json
import re
import unittest
from html.parser import HTMLParser
from pathlib import Path


ROOT = Path(__file__).resolve().parents[1]
FRONTEND = ROOT / "frontend"


class IdParser(HTMLParser):
    def __init__(self) -> None:
        super().__init__()
        self.ids: set[str] = set()

    def handle_starttag(self, tag: str, attrs: list[tuple[str, str | None]]) -> None:
        del tag
        for name, value in attrs:
            if name == "id" and value:
                self.ids.add(value)


class FrontendContentTests(unittest.TestCase):
    def setUp(self) -> None:
        self.problems = json.loads(
            (FRONTEND / "problems.json").read_text(encoding="utf-8")
        )

    def test_contains_all_nine_units(self) -> None:
        self.assertEqual(
            [problem["id"] for problem in self.problems],
            [
                str(unit * 100 + number)
                for unit in range(1, 10)
                for number in range(1, 11)
            ],
        )

    def test_unit_problem_list_only_renders_problem_id_and_title(self) -> None:
        javascript = (FRONTEND / "app.js").read_text(encoding="utf-8")
        list_renderer = javascript.split("function createProblemListItem", 1)[1].split(
            "async function loadProblems", 1
        )[0]
        self.assertIn("problem.id", list_renderer)
        self.assertIn("problem.title", list_renderer)
        self.assertNotIn("problem.description", list_renderer)

    def test_tqc_opens_directly_to_nine_units(self) -> None:
        javascript = (FRONTEND / "app.js").read_text(encoding="utf-8")
        html = (FRONTEND / "index.html").read_text(encoding="utf-8")
        self.assertNotIn('id="catalog-list-view"', html)
        self.assertIn('id="unit-list-view"', html)
        self.assertIn('id="problem-list-view"', html)
        self.assertIn('href="../">← 回到題庫</a>', html)
        unit_definitions = javascript.split("const TQC_UNITS = [", 1)[1].split(
            "];", 1
        )[0]
        self.assertEqual(unit_definitions.count("{ id:"), 9)
        self.assertIn('updateRoute({ catalog: "tqc", unit: unit.id })', javascript)
        self.assertNotIn("openHome", javascript)

    def test_every_problem_has_public_tests_and_no_solution_field(self) -> None:
        forbidden = {"answer", "solution", "reference_code"}
        for problem in self.problems:
            self.assertTrue(problem["tests"], problem["id"])
            self.assertTrue(forbidden.isdisjoint(problem), problem["id"])
            self.assertTrue(problem["source"].startswith("https://hackmd.io/"))
            for test in problem["tests"]:
                self.assertIn("input", test)
                self.assertIn("expected_output", test)
                self.assertIn("files", test)
                self.assertIn("expected_files", test)

    def test_problem_610_covers_float_temperatures(self) -> None:
        problem = next(problem for problem in self.problems if problem["id"] == "610")

        self.assertEqual(problem["title"], "平均溫度")
        self.assertIn("浮點數", problem["input"])
        self.assertGreaterEqual(len(problem["tests"]), 5)
        self.assertTrue(
            any(
                any("." in value for value in test["input"].splitlines())
                for test in problem["tests"]
            )
        )
        self.assertTrue(
            any(
                "Highest: 31\nLowest: -2.5\n" in test["expected_output"]
                for test in problem["tests"]
            )
        )

    def test_javascript_selectors_exist_in_html(self) -> None:
        for javascript_name, html_name in (
            ("app.js", "index.html"),
            ("community.js", "community.html"),
        ):
            javascript = (FRONTEND / javascript_name).read_text(encoding="utf-8")
            html = (FRONTEND / html_name).read_text(encoding="utf-8")
            parser = IdParser()
            parser.feed(html)
            selectors = set(re.findall(r'querySelector\("#([^\"]+)', javascript))
            self.assertEqual(selectors - parser.ids, set(), javascript_name)

    def test_required_static_assets_exist(self) -> None:
        for filename in (
            "index.html",
            "account.html",
            "account.js",
            "community.html",
            "community.js",
            "api.js",
            "supabase-config.js",
            "style.css",
            "app.js",
            "pyodide-worker.mjs",
            "problems.json",
            ".nojekyll",
        ):
            self.assertTrue((FRONTEND / filename).exists(), filename)

    def test_global_community_board_is_linked_and_uses_safe_rendering(self) -> None:
        community_html = (FRONTEND / "community.html").read_text(encoding="utf-8")
        community_javascript = (FRONTEND / "community.js").read_text(
            encoding="utf-8"
        )
        api_javascript = (FRONTEND / "api.js").read_text(encoding="utf-8")
        linked_pages = (
            FRONTEND / "index.html",
            FRONTEND / "account.html",
            ROOT / "portal" / "index.html",
            ROOT / "dist" / "index.html",
        )

        self.assertIn('id="community-form"', community_html)
        self.assertIn('id="community-feed"', community_html)
        self.assertIn('name="problem_ref"', community_html)
        self.assertIn('name="code"', community_html)
        self.assertIn("message.textContent = post.message", community_javascript)
        self.assertIn("code.textContent = post.code", community_javascript)
        self.assertNotIn("innerHTML", community_javascript)
        self.assertIn("communityPosts", api_javascript)
        self.assertIn("createCommunityPost", api_javascript)
        self.assertIn("deleteCommunityPost", api_javascript)
        for page in linked_pages:
            self.assertIn("community", page.read_text(encoding="utf-8"), page)

    def test_account_page_uses_supabase_auth_and_progress(self) -> None:
        index_html = (FRONTEND / "index.html").read_text(encoding="utf-8")
        portal_html = (ROOT / "portal" / "index.html").read_text(encoding="utf-8")
        account_html = (FRONTEND / "account.html").read_text(encoding="utf-8")
        account_javascript = (FRONTEND / "account.js").read_text(encoding="utf-8")
        api_javascript = (FRONTEND / "api.js").read_text(encoding="utf-8")
        self.assertIn('href="account.html"', index_html)
        self.assertIn('href="./tqc/account.html"', portal_html)
        self.assertIn('id="login-form"', account_html)
        self.assertIn('id="register-form"', account_html)
        self.assertEqual(account_html.count('minlength="7"'), 2)
        self.assertIn("ButterflyAccount.login", account_javascript)
        self.assertIn("ButterflyAccount.register", account_javascript)
        self.assertIn("ButterflyAccount.progress", account_javascript)
        self.assertIn("auth.signInWithPassword", api_javascript)
        self.assertIn("auth.signUp", api_javascript)
        self.assertIn('from("submissions")', api_javascript)
        self.assertIn("async function solvedProblemIds", api_javascript)
        self.assertIn('.eq("status", "AC")', api_javascript)
        self.assertIn("@supabase/supabase-js@2.117.2", account_html)
        self.assertIn('api.js?v=20261205-1', account_html)
        self.assertIn('account.js?v=20261205-1', account_html)
        self.assertEqual(account_html.count('pattern="[A-Za-z0-9_\\-]+"'), 2)
        submit_credentials = account_javascript.split(
            "async function submitCredentials", 1
        )[1].split("accountElements.loginForm", 1)[0]
        self.assertLess(
            submit_credentials.index("const form = event.currentTarget"),
            submit_credentials.index("setFormsDisabled(true)"),
        )
        self.assertIn("credentialsFrom(form)", submit_credentials)
        self.assertIn("form.reset()", submit_credentials)
        self.assertEqual(submit_credentials.count("event.currentTarget"), 1)

    def test_browser_judge_saves_authenticated_practice_history(self) -> None:
        javascript = (FRONTEND / "app.js").read_text(encoding="utf-8")
        self.assertIn("async function saveCloudHistory", javascript)
        self.assertIn("ButterflyAccount.saveSubmission", javascript)
        self.assertIn("await saveCloudHistory(currentProblem, code, summary)", javascript)

    def test_authenticated_problem_lists_show_solved_badges(self) -> None:
        tqc_javascript = (FRONTEND / "app.js").read_text(encoding="utf-8")
        cpp_javascript = (ROOT / "dist" / "app.js").read_text(encoding="utf-8")
        for javascript in (tqc_javascript, cpp_javascript):
            self.assertIn("ButterflyAccount.solvedProblemIds()", javascript)
            self.assertIn("problem-status-badge", javascript)
            self.assertIn("已通過", javascript)
            self.assertIn("已登入 · ${currentStudent.username}", javascript)
            self.assertIn("SOLVED_CACHE_PREFIX", javascript)

    def test_snakify_saves_authenticated_practice_history(self) -> None:
        html = (ROOT / "dist" / "index.html").read_text(encoding="utf-8")
        javascript = (ROOT / "dist" / "app.js").read_text(encoding="utf-8")
        workflow = (ROOT / ".github" / "workflows" / "pages.yml").read_text(
            encoding="utf-8"
        )
        self.assertIn('id="account-link"', html)
        self.assertIn('id="cloud-save-status"', html)
        self.assertIn("@supabase/supabase-js@2.117.2", html)
        self.assertIn("ButterflyAccount.saveSubmission", javascript)
        self.assertIn("snakify-${problemId}", javascript)
        self.assertIn("await saveCloudHistory(problem, code, summary)", javascript)
        self.assertIn(
            "cp frontend/api.js frontend/supabase-config.js _site/snakify-cpp/",
            workflow,
        )

    def test_triangle_area_accepts_equivalent_numeric_output(self) -> None:
        catalog_source = (ROOT / "dist" / "problems.js").read_text(encoding="utf-8")
        catalog = json.loads(
            catalog_source.split("window.COURSE_PROBLEMS = ", 1)[1].rsplit(";", 1)[0]
        )
        triangle_area = next(problem for problem in catalog if problem["id"] == "U01-04")
        javascript = (ROOT / "dist" / "app.js").read_text(encoding="utf-8")

        self.assertEqual(triangle_area["comparison"], "numeric")
        self.assertIn(
            "outputMatches(result.stdout, expected, comparison)", javascript
        )
        self.assertIn("Number(numericActual)", javascript)

    def test_snakify_problems_include_bilingual_statements(self) -> None:
        catalog_source = (ROOT / "dist" / "problems.js").read_text(encoding="utf-8")
        catalog = json.loads(
            catalog_source.split("window.COURSE_PROBLEMS = ", 1)[1].rsplit(";", 1)[0]
        )
        html = (ROOT / "dist" / "index.html").read_text(encoding="utf-8")
        javascript = (ROOT / "dist" / "app.js").read_text(encoding="utf-8")

        self.assertEqual(len(catalog), 112)
        for problem in catalog:
            self.assertTrue(problem["statementZh"].strip(), problem["id"])
            self.assertTrue(problem["statementEn"].strip(), problem["id"])
        self.assertIn('id="problem-statement-zh"', html)
        self.assertIn('id="problem-statement-en"', html)
        self.assertIn('$("#problem-statement-zh").textContent', javascript)
        self.assertIn('$("#problem-statement-en").textContent', javascript)

    def test_sequence_average_accepts_normal_float_precision(self) -> None:
        catalog_source = (ROOT / "dist" / "problems.js").read_text(encoding="utf-8")
        catalog = json.loads(
            catalog_source.split("window.COURSE_PROBLEMS = ", 1)[1].rsplit(";", 1)[0]
        )
        sequence_average = next(
            problem for problem in catalog if problem["id"] == "U06-07"
        )
        javascript = (ROOT / "dist" / "app.js").read_text(encoding="utf-8")

        self.assertEqual(sequence_average["comparison"], "numeric-tolerance")
        self.assertIn("1e-5 * Math.max(1, Math.abs(expectedNumber))", javascript)

    def test_clock_face_2_accepts_float_roundoff(self) -> None:
        catalog_source = (ROOT / "dist" / "problems.js").read_text(encoding="utf-8")
        catalog = json.loads(
            catalog_source.split("window.COURSE_PROBLEMS = ", 1)[1].rsplit(";", 1)[0]
        )
        clock_face_2 = next(problem for problem in catalog if problem["id"] == "U02-10")

        self.assertEqual(clock_face_2["comparison"], "single-precision-tolerance")

    def test_supabase_schema_enforces_per_student_access(self) -> None:
        schema = (ROOT / "supabase" / "schema.sql").read_text(encoding="utf-8")
        config = (FRONTEND / "supabase-config.js").read_text(encoding="utf-8")
        self.assertIn("enable row level security", schema.lower())
        self.assertIn("auth.uid()) = user_id", schema)
        self.assertIn("for select", schema.lower())
        self.assertIn("for insert", schema.lower())
        self.assertNotIn("service_role", config)
        self.assertIn('authEmailDomain: "students.danny-owo.github.io"', config)
        self.assertRegex(
            config,
            r'publishableKey: "(?:YOUR_SUPABASE_PUBLISHABLE_KEY|sb_publishable_[^"]+)"',
        )

    def test_community_schema_is_public_read_but_owner_write(self) -> None:
        schema = (ROOT / "supabase" / "schema.sql").read_text(encoding="utf-8")

        self.assertIn("create table if not exists public.community_posts", schema)
        self.assertIn('"Anyone can read community posts"', schema)
        self.assertIn('"Students can create community posts"', schema)
        self.assertIn('"Students can delete their own community posts"', schema)
        self.assertIn("new.user_id := auth.uid()", schema)
        self.assertIn("new.author_username := resolved_username", schema)
        self.assertIn("Community post rate limit", schema)
        self.assertNotIn(
            "grant update on table public.community_posts", schema.lower()
        )

    def test_browser_judge_uses_strict_output_comparison(self) -> None:
        worker = (FRONTEND / "pyodide-worker.mjs").read_text(encoding="utf-8")
        self.assertNotIn("normalizeOutput", worker)
        self.assertIn("execution.stdout === (test.expected_output", worker)
        self.assertIn("actual !== expected", worker)

    def test_python_editor_has_syntax_highlighting(self) -> None:
        html = (FRONTEND / "index.html").read_text(encoding="utf-8")
        javascript = (FRONTEND / "app.js").read_text(encoding="utf-8")
        css = (FRONTEND / "style.css").read_text(encoding="utf-8")
        self.assertIn("codemirror@5.65.21", html)
        self.assertIn('mode: { name: "python", version: 3 }', javascript)
        self.assertIn("highlightedEditor.getValue()", javascript)
        self.assertIn(".cm-s-butterfly .cm-keyword", css)


if __name__ == "__main__":
    unittest.main()
