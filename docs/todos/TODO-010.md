# TODO-010 · 层级交互和实例切换独立开关

状态：已完成

对应规格：[SPEC-ARCH-VIEWS-001](../specs/SPEC-ARCH-VIEWS-001.md)
关联需求：REQ-008
关联验收：AC-04
前置或阻塞：[TODO-009](TODO-009.md)

## 要交付什么
每布局保存独立的允许层级交互与允许实例切换开关和当前显示状态。

## 写入范围
engine/model/design.mjs、engine/render/viewer.js 与 viewer.html、tests

## 怎样算完成
折叠并堆叠后分别关闭开关，画面保持；另一类交互仍可操作，切回该布局恢复开关、状态。
前置票完成须有测试或验收证据；按当前票公开入口执行测试先行。

## 完成结果
本票实施结果见下方本轮验收。

### 本轮验收（2026-12-18）
AC-04：multi-layout.test.mjs 与 panel-hierarchy-browser.cjs；独立层级和实例交互开关及布局状态恢复通过。
