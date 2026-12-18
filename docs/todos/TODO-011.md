# TODO-011 · 展开放回与局部重排冲突恢复

状态：已完成

对应规格：[SPEC-ARCH-VIEWS-001](../specs/SPEC-ARCH-VIEWS-001.md)
关联需求：REQ-009、REQ-010、REQ-011、REQ-015
关联验收：AC-05
前置或阻塞：[TODO-009](TODO-009.md)

## 要交付什么
折叠保留内部位置及子状态；展开优先局部调整，空间冲突保留原画面并提供明确扩大区域或整理入口。

## 写入范围
engine/model/hierarchy.mjs、engine/layout、engine/routing、engine/model/scene.mjs、engine/render/viewer.js 与 editor.js、tests

## 怎样算完成
浏览器移动组内模块后折叠、展开，恢复位置；构造空间不足，指出冲突、保留原画面；经明确扩容或整理后恢复，未受影响区域的位置一致。
前置票完成须有测试或验收证据；按当前票公开入口执行测试先行。

## 完成结果
本票实施结果见下方本轮验收。

### 本轮验收（2026-12-18）
AC-05：panel-hierarchy-browser.cjs 与 workspace-controls-browser.cjs；内部坐标恢复，展开冲突回退、显式扩容后恢复，未受影响模块位置保持。
