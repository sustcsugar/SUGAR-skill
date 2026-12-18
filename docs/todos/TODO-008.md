# TODO-008 · 首次布局配置与缺项确认

状态：已完成
对应规格：[SPEC-ARCH-VIEWS-001](../specs/SPEC-ARCH-VIEWS-001.md)
关联需求：REQ-005、REQ-006
关联验收：AC-03
前置或阻塞：[TODO-007](TODO-007.md)

## 要交付什么
处理未配置阶段、泳道、区域的首次布局，候选确认后生成；区分结构确认与布局配置确认，保留原有 CLI 会话证据。

## 写入范围
engine/model/design.mjs、engine/layout、engine/session.mjs、engine/render/viewer.js 与 viewer.html、tests

## 怎样算完成
公开 HTML 进入缺少阶段的流水线，显示缺项，取消后保留画面；确认候选后生成。验证默认状态独立，旧 CLI 确认检查仍通过。
前置票完成须有测试或验收证据；按当前票公开入口执行测试先行。

## 实施过程记录与完成结果
已实现首次简易流水线候选确认，状态与浏览器回归通过。仍缺多泳道和 Panel 区域配置、CLI 会话授权集成，不满足整票验收。

### 本轮验收（2026-12-18）
AC-03：multi-layout.test.mjs 与 multi-layout-browser.cjs；首次流水线候选、取消与确认、Panel 区域候选及独立默认状态通过。CLI 确认契约回归通过。
