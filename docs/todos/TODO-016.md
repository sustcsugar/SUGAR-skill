# TODO-016 · 旧版图迁移与原画面保持

状态：已完成

对应规格：[SPEC-ARCH-VIEWS-001](../specs/SPEC-ARCH-VIEWS-001.md)
关联需求：REQ-019
关联验收：AC-12
前置或阻塞：[TODO-015](TODO-015.md)

## 要交付什么
以可解析旧 IR 和 HTML 为输入，原始画面成为首个命名视图，保持坐标与显示；不推断不存在的硬件层级。

## 写入范围
engine/model/design.mjs、schemas/architecture.schema.json、engine/delivery.mjs、engine/render/viewer.js、tests/unified.test.mjs、tests/export-view.cjs

## 怎样算完成
导入 v1/v2/v3 可解析样例和旧 HTML，核对原位置、可见内容、真实拓扑相等；切换缺配置布局按待确认路径执行，回归原版导出。
前置票完成须有测试或验收证据；按当前票公开入口执行测试先行。

## 完成结果
本票实施结果见下方本轮验收。

### 本轮验收（2026-12-18）
AC-12：multi-layout.test.mjs 与 panel-hierarchy-browser.cjs；可解析旧 IR 和旧 HTML 迁移、原布局坐标保持及无伪造硬件层级通过。
