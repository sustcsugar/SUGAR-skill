# TODO-009 · Panel 内流水线与统一分组折叠

状态：已完成

对应规格：[SPEC-ARCH-VIEWS-001](../specs/SPEC-ARCH-VIEWS-001.md)
关联需求：REQ-002、REQ-007、REQ-009
关联验收：AC-02
前置或阻塞：[TODO-007](TODO-007.md)、[TODO-008](TODO-008.md)

## 要交付什么
统一可见图投影，区分真实硬件组与展示分组及分区；Panel 内流水线也支持层级折叠。

## 写入范围
engine/model/hierarchy.mjs、engine/model/scene.mjs、engine/model/design.mjs、engine/compiler.mjs、engine/layout、engine/publication、engine/render/viewer.js 与 viewer.html、tests

## 怎样算完成
HTML 内建立 Panel 流水线区域，分别折叠真实组和展示组，选择分组查看类型；跨界连接保留真实端点，内部连接隐藏并恢复，结构数据未变。
前置票完成须有测试或验收证据；按当前票公开入口执行测试先行。

## 完成结果
本票实施结果见下方本轮验收。

### 本轮验收（2026-12-18）
AC-02：panel-hierarchy.test.mjs 与 panel-hierarchy-browser.cjs；Panel 流水线内真实硬件组和展示分组可折叠，网络端点及内部连接身份保持。
