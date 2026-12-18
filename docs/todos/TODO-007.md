# TODO-007 · 实现双布局切换与独立状态

状态：已完成

对应规格：[SPEC-ARCH-VIEWS-001](../specs/SPEC-ARCH-VIEWS-001.md)
关联需求：REQ-001、REQ-004、REQ-005
关联验收：AC-01
前置或阻塞：无业务前置票；具备实施授权及源码基线。

## 要交付什么
用同一真实八路实例模型生成支持网格与流水线切换的 HTML，布局独立记录显示和位置；首次采用独立默认值。建立稳定模型身份核对及布局状态持久化契约的最小可用路径。

## 写入范围
engine/model/design.mjs、schemas/architecture.schema.json、engine/model/scene.mjs、engine/render/viewer.js 与 viewer.html、engine/delivery.mjs、bin/browser-engine.mjs、tests/新增多视图夹具与浏览器测试

## 怎样算完成
公开 HTML 的布局选择器，网格展开并移动 MEM，流水线堆叠并移动 BLEND，往返切换两次。独立比较导出的模块、端口、连接和位宽；两套状态分别恢复，首次进入不沿用上一布局的展开状态。
前置票完成须有测试或验收证据；按当前票公开入口执行测试先行。

## 实施过程记录与完成结果
状态测试和离线浏览器测试通过：独立布局位置、实例表达、端口及连接模型相等；工具快速回归通过。证据：skills/sugar-architecture-ic/tests/multi-layout.test.mjs、tests/multi-layout-browser.cjs。

本轮审查修复布局切换丢失命名视图及首次切换撤销后控件不同步。补充单元测试和真实浏览器回归，覆盖切换后兄弟视图保留、撤销与重做、选择器和保存标记。日志 outputs/multiview-review-browser.log，完整验证见 outputs/install-views-release.log。

### 本轮验收（2026-12-18）
AC-01：multi-layout.test.mjs、multi-layout-browser.cjs；两类布局独立保存显示及位置，模型端点与位宽保持。
