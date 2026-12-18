# TODO-017 · 当前画面导出与完整 HTML 保留

状态：已完成

对应规格：[SPEC-ARCH-VIEWS-001](../specs/SPEC-ARCH-VIEWS-001.md)
关联需求：REQ-020
关联验收：AC-13
前置或阻塞：[TODO-015](TODO-015.md)

## 要交付什么
SVG/PNG/PDF 等可见图导出反映当前布局及折叠；导出完整 HTML 内嵌全部状态、隐藏模型与其他视图。

## 写入范围
engine/delivery.mjs、engine/render/viewer.js、engine/render/diagram.mjs、tests/export-view.cjs

## 怎样算完成
折叠分组并切换布局后导出图像与 HTML，比较可见元素与当前画面，重开完整 HTML 后恢复并查看隐藏模块及其他视图。
前置票完成须有测试或验收证据；按当前票公开入口执行测试先行。

## 完成结果
本票实施结果见下方本轮验收。

### 本轮验收（2026-12-18）
AC-13：panel-hierarchy-browser.cjs；折叠 SVG 与完整 HTML 导出、重开还原隐藏模型通过。
