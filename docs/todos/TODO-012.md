# TODO-012 · 限制布局编辑并支持显式区域移动

状态：已完成

对应规格：[SPEC-ARCH-VIEWS-001](../specs/SPEC-ARCH-VIEWS-001.md)
关联需求：REQ-012、REQ-013
关联验收：AC-06
前置或阻塞：[TODO-009](TODO-009.md)

## 要交付什么
新增多布局网页的结构数据不可由编辑器改变；位置、尺寸、路径与展示归属可修改。旧单图及空白画布按兼容模式保留现行编辑能力，迁移为新视图后应用限制。

## 写入范围
engine/render/editor.js、engine/render/viewer.js 与 viewer.html、engine/model/design.mjs、tests/editor.cjs及多布局测试

## 怎样算完成
在多布局 HTML 跨区拖动不改归属，显式区域移动改变展示分组；改线端点、增删模块和 IR 结构写入不可用，导出身份一致；旧单图编辑测试继续通过。
前置票完成须有测试或验收证据；按当前票公开入口执行测试先行。

## 完成结果
本票实施结果见下方本轮验收。

### 本轮验收（2026-12-18）
AC-06：workspace-controls-browser.cjs；跨区拖动、显式移动、路径编辑、结构入口限制及身份校验通过。旧单图回归通过。
