"""手机宽度(390px)响应式回归：全部主路由无文档级横向溢出。"""
from __future__ import annotations

import json
import os
from pathlib import Path

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parent.parent
QA = ROOT / "docs" / "qa"
BASE = os.environ.get("ATLAS_BASE_URL", "http://127.0.0.1:4174/")
CHROME = os.environ.get("CHROME_PATH", r"C:\Program Files\Google\Chrome\Application\chrome.exe")

ROUTES = {
    "home": "",
    "learn": "#/learn/path.prompt_to_power?step=1",
    "map": "#/map",
    "legacyNode": "#/map/legacy.hardware.2e45137899",
    "curatedNode": "#/map/module.cdu",
    "materialNode": "#/map/material.stainless_steel_plate",
    "processNode": "#/map/process.vacuum_brazing",
    "equipmentNode": "#/map/equipment.vacuum_brazing_furnace",
    "inspectionNode": "#/map/inspection.helium_leak_testing",
    "teardown": "#/teardown",
    "opportunities": "#/opportunities",
    "opportunityDetail": "#/opportunities/opp.cdu_pump_components.draft",
    "methodology": "#/methodology",
    "workspace": "#/workspace",
}


def main() -> None:
    result: dict[str, object] = {}
    with sync_playwright() as p:
        browser = p.chromium.launch(executable_path=CHROME, headless=True)
        ctx = browser.new_context(viewport={"width": 390, "height": 844}, device_scale_factor=1)
        page = ctx.new_page()
        errors: list[str] = []
        page.on("pageerror", lambda e: errors.append(str(e)))
        metrics = {}
        for name, route in ROUTES.items():
            page.goto(BASE + route, wait_until="networkidle")
            page.wait_for_timeout(220)
            info = page.evaluate("({w:innerWidth,sw:document.documentElement.scrollWidth,h:document.documentElement.scrollHeight})")
            assert info["sw"] <= info["w"] + 1, f"{name} overflow: {info}"
            metrics[name] = {**info, "overflow": False}
            if name in {"home", "learn", "curatedNode", "teardown", "opportunityDetail"}:
                page.screenshot(path=str(QA / f"mobile-{name}.png"), full_page=True)
        assert not errors, f"page errors: {errors}"
        result["viewport"] = "390x844"
        result["routes"] = metrics
        result["pageErrors"] = errors
        browser.close()
    (QA / "responsive-results.json").write_text(json.dumps(result, ensure_ascii=False, indent=2), encoding="utf-8")
    print(json.dumps(result, ensure_ascii=False, indent=2))


if __name__ == "__main__":
    main()
