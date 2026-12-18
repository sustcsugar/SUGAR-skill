# TODO-013 · 区域整理、整体整理及重置与撤销

状态：已完成

对应规格：[SPEC-ARCH-VIEWS-001](../specs/SPEC-ARCH-VIEWS-001.md)
关联需求：REQ-014、REQ-015、REQ-016
关联验收：AC-07、AC-08、AC-10
前置或阻塞：[TODO-011](TODO-011.md)、[TODO-012](TODO-012.md)

## 要交付什么
区域和整体整理仅重算目标位置及路径；重置恢复初始配置；事务验证失败无状态污染，跨布局全局历史可撤销重做。

## 写入范围
engine/layout、engine/routing、engine/render/editor.js、engine/render/viewer.js 与 viewer.html、tests

## 怎样算完成
分别整理、重置、撤销并检查其他布局不变；制造非法拖动给出对象与原因，保持前一有效画面；跨布局编辑与显示交互逐步撤销重做。
前置票完成须有测试或验收证据；按当前票公开入口执行测试先行。

## 完成结果
本票实施结果见下方本轮验收。

### 本轮验收（2026-12-18）
AC-07、08、10：workspace-controls-browser.cjs 与 panel-hierarchy-browser.cjs；区域整理、整图整理、重置、冲突回退和跨布局撤销重做通过。
