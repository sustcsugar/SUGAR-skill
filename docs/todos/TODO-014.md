# TODO-014 · 命名视图复制、新建和删除

状态：已完成

对应规格：[SPEC-ARCH-VIEWS-001](../specs/SPEC-ARCH-VIEWS-001.md)
关联需求：REQ-003
关联验收：AC-09
前置或阻塞：[TODO-007](TODO-007.md)

## 要交付什么
共享设计模型，支持命名视图复制、默认新建及删除；保留至少一个视图。

## 写入范围
engine/model/design.mjs、engine/render/viewer.js 与 viewer.html、engine/delivery.mjs、tests

## 怎样算完成
创建两个命名视图、复制后独立改动、删除非最后一个视图，最后一个视图不可删；模型身份和各视图配置均可验证。
前置票完成须有测试或验收证据；按当前票公开入口执行测试先行。

## 实施过程记录与完成结果
已实现命名视图复制、新建、删除及共享模型，AC-09 状态测试通过；浏览器已核对复制、切换及删除，已通过默认新建、跨视图撤销和原视图位置复验。


本轮审查修复布局切换丢失命名视图及首次切换撤销后控件不同步。补充单元测试和真实浏览器回归，覆盖切换后兄弟视图保留、撤销与重做、选择器和保存标记。日志 outputs/multiview-review-browser.log，完整验证见 outputs/install-views-release.log。

### 本轮验收（2026-12-18）
AC-09：multi-layout.test.mjs、multi-layout-browser.cjs；命名视图默认新建、复制、删除限制、独立配置通过。
