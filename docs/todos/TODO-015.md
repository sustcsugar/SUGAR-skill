# TODO-015 · 保存完整工作区及重开恢复

状态：已完成
对应规格：[SPEC-ARCH-VIEWS-001](../specs/SPEC-ARCH-VIEWS-001.md)
关联需求：REQ-017、REQ-018
关联验收：AC-11
前置或阻塞：[TODO-008](TODO-008.md)、[TODO-010](TODO-010.md)、[TODO-013](TODO-013.md)、[TODO-014](TODO-014.md)

## 要交付什么
离线 HTML 保存模型、完整命名视图和布局状态、当前页面，未保存提示、下载副本及新撤销历史。直接写回作为可选能力，不影响下载路径。

## 写入范围
engine/delivery.mjs、engine/render/viewer.js 与 viewer.html、bin/browser-engine.mjs、engine/model/design.mjs、tests/export-view.cjs及多布局测试

## 怎样算完成
修改多个视图布局、离开触发未保存提醒、下载后重开并恢复布局/位置/显示/当前指针；撤销历史重新开始，保存标记准确。
前置票完成须有测试或验收证据；按当前票公开入口执行测试先行。

## 实施过程记录与完成结果
已实现离线 HTML viewState 保存、重开及未保存提醒，浏览器测试通过基本回放。未完成所有前置行为，不能判为整票验收。

### 本轮验收（2026-12-18）
AC-11：multi-layout-browser.cjs 与 workspace-controls-browser.cjs；多布局及命名视图保存重开、未保存提示、新撤销历史通过。
