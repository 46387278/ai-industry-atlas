"""阶段三A浏览器回归脚本。

前置：
  1. `npm run dev -- --port 4174 --strictPort`
  2. Python环境安装 playwright，并可使用本机Chrome/Chromium。

本脚本只操作本地开发站点，不使用真实账号或外部提交。
"""
from __future__ import annotations

import json
import os
import re
from pathlib import Path

from playwright.sync_api import expect, sync_playwright

ROOT = Path(__file__).resolve().parent.parent
QA = ROOT / "docs" / "qa"
QA.mkdir(parents=True, exist_ok=True)
BASE = os.environ.get("ATLAS_BASE_URL", "http://127.0.0.1:4174/")
CHROME = os.environ.get("CHROME_PATH", r"C:\Program Files\Google\Chrome\Application\chrome.exe")


def main() -> None:
    out: dict[str, object] = {}
    out["Stage3B"] = {}
    with sync_playwright() as p:
        browser = p.chromium.launch(executable_path=CHROME, headless=True)
        ctx = browser.new_context(viewport={"width": 1600, "height": 1000}, accept_downloads=True)
        page = ctx.new_page()
        page_errors: list[str] = []
        console_errors: list[str] = []
        page.on("pageerror", lambda e: page_errors.append(str(e)))
        page.on("console", lambda m: console_errors.append(m.text) if m.type == "error" else None)

        page.goto(BASE, wait_until="networkidle")
        page.wait_for_timeout(350)
        expect(page.locator(".mode-card")).to_have_count(3)
        expect(page.locator(".path-card")).to_have_count(2)
        out["home"] = {"title": page.title(), "modeCards": 3, "pathCards": 2}
        page.screenshot(path=str(QA / "01-home.png"), full_page=True)

        # 01 产业认知：按路线逐站学习
        page.get_by_role("link", name="开始 10 分钟认知路线").click()
        page.wait_for_timeout(250)
        expect(page.locator(".lesson-article h2")).to_contain_text("应用层")
        expect(page.locator(".lesson-block")).to_have_count(4)
        expect(page.locator(".next-question")).to_contain_text("大模型")
        out["learn"] = {"steps": page.locator(".lesson-nav-item").count(), "fieldsPerStep": 4}
        page.locator(".lesson-controls button").filter(has_text="标记为已读").click()
        page.wait_for_timeout(150)
        expect(page.locator(".lesson-controls")).to_contain_text("已读 · 取消标记")
        page.get_by_role("link", name="下一站", exact=False).first.click()
        page.wait_for_timeout(250)
        expect(page.locator(".lesson-article h2")).to_contain_text("基础模型")
        expect(page.locator(".path-progress-top")).to_contain_text("已读 1/10")
        page.screenshot(path=str(QA / "02-learning.png"), full_page=True)
        page.goto(BASE + "#/learn/path.prompt_to_power?step=10", wait_until="networkidle")
        page.wait_for_timeout(250)
        expect(page.locator(".finish-panel")).to_be_visible()
        out["learn"]["finishPanel"] = True

        # 02 旧版地图与旧节点未核验状态
        page.locator(".main-nav a").filter(has_text="产业地图").click()
        page.wait_for_timeout(250)
        expect(page.locator(".map-section")).to_have_count(5)
        page.locator(".map-section-head").first.click()
        page.wait_for_timeout(200)
        expect(page.locator(".map-section.open .map-child-card")).to_have_count(7)
        out["map"] = {"sections": 5, "expandedFirstSectionChildren": 7}
        page.screenshot(path=str(QA / "03-map.png"), full_page=True)
        page.locator(".map-child-card").filter(has_text="半导体设备").first.click()
        page.wait_for_timeout(350)
        expect(page.locator(".node-header h1")).to_have_text("半导体设备")
        expect(page.locator(".legacy-notice")).to_contain_text("只是旧版分类标签")
        expect(page.locator(".node-badges")).to_contain_text("旧版迁移")
        out["legacyNode"] = {
            "evidence": 0,
            "children": page.locator(".child-list>a").count(),
            "gapFields": page.locator(".gap-grid>div").count(),
            "oldLeadsLabeledUnverified": page.locator(".section-warn").count() > 0,
        }
        assert out["legacyNode"]["children"] == 10
        assert out["legacyNode"]["gapFields"] == 7

        # 03 个人研究工具：收藏、研究清单、标记、对比
        toolbar = page.locator(".node-toolbar")
        toolbar.get_by_role("button", name="收藏", exact=True).click()
        toolbar.get_by_role("button", name="加入研究清单", exact=False).click()
        toolbar.get_by_role("button", name="加入对比", exact=False).click()
        toolbar.locator("select").select_option("verify")
        page.wait_for_timeout(180)
        expect(toolbar).to_contain_text("已收藏")
        expect(toolbar).to_contain_text("在研究清单")
        expect(toolbar).to_contain_text("已进对比篮")
        expect(page.locator(".compare-bar")).to_contain_text("1/4")
        assert page.evaluate("!!localStorage.getItem('laminar.research.workspace.v1')")

        # 04 全局搜索按企业/部件直达，突出旧线索身份
        page.locator(".search-trigger").click()
        page.locator(".search-dialog-input input").fill("CDU")
        page.wait_for_timeout(250)
        assert page.locator(".search-result").count() > 0
        expect(page.locator(".search-result-body b").first).to_be_visible()
        assert set(page.locator(".search-type").all_text_contents()) >= {"节点", "企业"}
        out["searchCDU"] = {"results": page.locator(".search-result").count()}
        page.screenshot(path=str(QA / "04-search.png"), full_page=False)
        page.locator(".search-result").filter(has_text="冷量分配单元（CDU）").first.click()
        page.wait_for_timeout(350)
        expect(page.locator(".node-header h1")).to_have_text("冷量分配单元（CDU）")
        expect(page.locator(".explain-card")).to_have_count(4)
        assert page.locator(".evidence-card").count() >= 3
        expect(page.locator(".supplier-row")).to_have_count(2)
        expect(page.locator(".opportunity-link-card")).to_have_count(0)
        out["curatedCDU"] = {
            "explainCards": 4,
            "evidenceCards": page.locator(".evidence-card").count(),
            "supplierRows": 2,
        }
        page.locator(".node-toolbar").get_by_role("button", name="加入对比", exact=False).click()
        page.wait_for_timeout(180)
        expect(page.locator(".compare-bar")).to_contain_text("2/4")
        page.screenshot(path=str(QA / "05-node-cdu.png"), full_page=True)

        # 05 企业档案与披露证据
        page.keyboard.press("Control+k")
        page.wait_for_timeout(120)
        page.locator(".search-dialog-input input").fill("皖仪")
        page.wait_for_timeout(200)
        assert page.locator(".search-result").count() >= 1
        page.locator(".search-result").first.click()
        page.wait_for_timeout(300)
        expect(page.locator(".company-head h1")).to_have_text("皖仪科技")
        expect(page.locator(".offering-card")).to_have_count(1)
        expect(page.locator(".evidence-card").first).to_contain_text("企业披露")
        out["company"] = {"offerings": 1, "evidenceCards": page.locator(".evidence-card").count()}
        page.screenshot(path=str(QA / "06-company.png"), full_page=True)
        page.locator(".company-actions").get_by_role("button", name="加入对比", exact=False).click()
        page.wait_for_timeout(150)
        expect(page.locator(".compare-bar")).to_contain_text("3/4")

        # 06 对比工作区：混合对比，缺失字段不捏造
        page.locator(".compare-bar").get_by_role("link", name="打开对比").click()
        page.wait_for_timeout(300)
        expect(page.locator(".compare-table thead")).to_contain_text("半导体设备")
        expect(page.locator(".compare-table thead")).to_contain_text("冷量分配单元（CDU）")
        expect(page.locator(".compare-table thead")).to_contain_text("皖仪科技")
        expect(page.locator(".compare-table tbody")).to_contain_text("未建档")
        out["compare"] = {
            "selected": 3,
            "rows": page.locator(".compare-table tbody tr").count(),
        }
        page.screenshot(path=str(QA / "07-compare.png"), full_page=True)

        # 07 BOM拆解：只到阶段三A建立的模块/关键部件级
        page.locator(".main-nav a").filter(has_text="产品拆解").click()
        page.wait_for_timeout(300)
        expect(page.locator(".scope-banner")).to_contain_text("不是完整液冷BOM")
        expect(page.locator(".bom-row")).to_have_count(7)
        expect(page.locator(".next-layer-grid>div")).to_have_count(4)
        out["teardown"] = {"bomRows": 7, "bundledRelations": page.locator(".teardown-meta").inner_text()}
        page.locator(".bom-row").filter(has_text="CDU循环泵").first.click()
        page.wait_for_timeout(200)
        expect(page.locator(".bom-inspector h2")).to_have_text("CDU循环泵")
        expect(page.locator(".edge-detail")).to_contain_text("提供冷却液循环所需流量与扬程")
        expect(page.locator(".edge-evidence .evidence-badge")).to_have_count(3)
        out["teardown"]["inspector"] = "CDU循环泵"
        page.evaluate("window.scrollTo(0,0)")
        page.screenshot(path=str(QA / "08-teardown.png"), full_page=True)

        # 07B Stage 3B 深层样板链：板式换热器 → 材料 / 真空钎焊 → 真空钎焊炉
        page.locator(".bom-row").filter(has_text="板式换热器").first.click()
        page.wait_for_timeout(180)
        expect(page.locator(".bom-inspector h2")).to_have_text("板式换热器")
        expect(page.locator(".deep-relation")).to_have_count(3)
        expect(page.locator(".deep-relations")).to_contain_text("不锈钢板片")
        expect(page.locator(".deep-relations")).to_contain_text("纯铜钎料")
        deep_box = page.locator(".deep-relations")
        expect(deep_box).to_contain_text("真空钎焊")
        out["Stage3B"]["plateHeatExchangerRelations"] = page.locator(".deep-relation").count()
        page.evaluate("window.scrollTo(0,0)")
        page.screenshot(path=str(QA / "13-teardown-deep.png"), full_page=True)
        page.locator(".deep-relation").filter(has=page.locator(".deep-relation-top b", has_text=re.compile("^真空钎焊$"))).click()
        page.wait_for_timeout(200)
        expect(page.locator(".bom-inspector h2")).to_have_text("真空钎焊")
        expect(page.locator(".deep-relation")).to_have_count(4)
        assert page.locator(".deep-relation .rel-type").all_text_contents() == ["制造工艺", "制造工艺", "需要材料", "使用设备"]
        page.evaluate("window.scrollTo(0,0)")
        page.screenshot(path=str(QA / "14-process-deep.png"), full_page=True)
        page.locator(".deep-relation").filter(has=page.locator(".deep-relation-top b", has_text="真空钎焊炉")).click()
        page.wait_for_timeout(200)
        expect(page.locator(".bom-inspector h2")).to_have_text("真空钎焊炉")
        expect(page.locator(".bom-inspector")).to_contain_text("阶段三B · 来源关联")
        page.get_by_role("link", name="打开完整节点档案").click()
        page.wait_for_timeout(250)
        expect(page.locator(".node-header h1")).to_have_text("真空钎焊炉")
        expect(page.locator(".supplier-row")).to_contain_text("CONSARC")
        expect(page.locator(".evidence-card")).to_have_count(2)
        expect(page.locator(".semantic-link")).to_contain_text("真空钎焊")
        out["Stage3B"].update({"processRelations": 4, "furnaceSupplier": "CONSARC", "furnaceEvidence": 2})
        page.evaluate("window.scrollTo(0,0)")
        page.screenshot(path=str(QA / "15-furnace-node.png"), full_page=True)

        # 08 创业机会：两份D级草案，不是结论
        page.locator(".main-nav a").filter(has_text="创业机会").click()
        page.wait_for_timeout(300)
        expect(page.locator(".opportunity-card")).to_have_count(2)
        expect(page.locator(".opportunity-card .grade-stamp")).to_have_count(2)
        assert all("D" in t for t in page.locator(".opportunity-card .grade-stamp b").all_text_contents())
        expect(page.locator(".opportunity-disclaimer")).to_contain_text("0 个已证实结论")
        page.screenshot(path=str(QA / "09-opportunities.png"), full_page=True)
        page.locator(".opportunity-card").filter(has_text="真空钎焊与氦质谱检漏").get_by_role("link", name="打开完整研究档案").click()
        page.wait_for_timeout(300)
        expect(page.locator(".opportunity-detail-head h1")).to_contain_text("研究草案")
        expect(page.locator(".opportunity-detail-head h1")).to_contain_text("真空钎焊与氦质谱检漏")
        expect(page.locator(".draft-warning")).to_contain_text("不是创业建议")
        expect(page.locator(".question-card")).to_have_count(13)
        expect(page.locator(".assumption-row")).to_have_count(3)
        expect(page.locator(".validation-actions li")).to_have_count(5)
        expect(page.locator(".counter-empty")).to_contain_text("不代表负面证据不存在")
        out["opportunity"] = {
            "grade": "D",
            "isConclusion": False,
            "dossiers": 2,
            "opened": "opp.liquid_cooling_brazing_leak_service.draft",
            "questions": page.locator(".question-card").count(),
            "hypothesisAnswers": page.locator(".question-card.evidence-border-unverified_hypothesis").count(),
            "assumptions": page.locator(".assumption-row").count(),
            "nextActions": page.locator(".validation-actions li").count(),
            "evidenceCards": page.locator(".evidence-card").count(),
        }
        page.screenshot(path=str(QA / "10-opportunity-detail.png"), full_page=True)

        # 09 本机工作区：持久化、导出、清空、导入
        page.locator(".top-icon-link").click()
        page.wait_for_timeout(300)
        expect(page.locator("h1")).to_have_text("我的研究清单")
        rows_before = page.locator(".workspace-row").count()
        assert rows_before >= 6
        expect(page.locator(".workspace-progress-row")).to_have_count(2)
        page.screenshot(path=str(QA / "11-workspace.png"), full_page=True)
        page.reload(wait_until="networkidle")
        page.wait_for_timeout(200)
        assert page.locator(".workspace-row").count() == rows_before
        with page.expect_download() as download_info:
            page.locator(".workspace-toolbar button").filter(has_text="导出研究清单").click()
        download = download_info.value
        exported = QA / "workspace-export.json"
        download.save_as(str(exported))
        data = json.loads(exported.read_text(encoding="utf-8"))
        assert len(data["favorites"]) == 1 and len(data["compare"]) == 3
        assert data["completedSteps"] == {"path.prompt_to_power": [1]}
        page.once("dialog", lambda d: d.accept())
        page.locator(".workspace-toolbar button").filter(has_text="清空本机数据").click()
        page.wait_for_timeout(200)
        assert page.locator(".workspace-row").count() == 0
        page.locator(".workspace-toolbar input[type=file]").set_input_files(str(exported))
        page.wait_for_timeout(350)
        expect(page.locator(".inline-toast")).to_contain_text("导入成功")
        assert page.locator(".workspace-row").count() == rows_before
        out["workspace"] = {
            "rowsBefore": rows_before,
            "persistedAfterReload": True,
            "exportImportRoundTrip": True,
        }

        # 10 旧版企业线索可搜但标“未核验”
        page.keyboard.press("Control+k")
        page.wait_for_timeout(100)
        page.locator(".search-dialog-input input").fill("ASML")
        page.wait_for_timeout(200)
        titles = page.locator(".search-result-body b").all_text_contents()
        assert "光刻设备" in titles
        assert page.locator(".search-legacy").count() >= 1
        out["legacyCompanySearch"] = {"titles": titles[:4], "unverifiedBadge": True}
        page.keyboard.press("Escape")

        assert not page_errors, f"page errors: {page_errors}"
        assert not console_errors, f"console errors: {console_errors}"
        out["pageErrors"] = page_errors
        out["consoleErrors"] = console_errors
        browser.close()
    (QA / "e2e-results.json").write_text(json.dumps(out, ensure_ascii=False, indent=2), encoding="utf-8")
    print(json.dumps(out, ensure_ascii=False, indent=2))


if __name__ == "__main__":
    main()
