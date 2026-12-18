# TODO-018 · 集成验收、审查与安装后 OSD 实图

状态：已完成

对应规格：[SPEC-ARCH-VIEWS-001](../specs/SPEC-ARCH-VIEWS-001.md)
关联需求：REQ-001、REQ-002、REQ-003、REQ-004、REQ-005、REQ-006、REQ-007、REQ-008、REQ-009、REQ-010、REQ-011、REQ-012、REQ-013、REQ-014、REQ-015、REQ-016、REQ-017、REQ-018、REQ-019、REQ-020
关联验收：AC-01、AC-02、AC-03、AC-04、AC-05、AC-06、AC-07、AC-08、AC-09、AC-10、AC-11、AC-12、AC-13
前置或阻塞：[TODO-016](TODO-016.md)、[TODO-017](TODO-017.md)

## 要交付什么
所有功能集成后重跑 13 项验收，sugar-review 以提交基线审查全部变化；完成套件检查、安装新版并使用当前已确认 OSD 拓扑生成独立可编辑 HTML。

## 写入范围
skills/sugar-architecture-ic/tests、benchmarks中允许发布的通用夹具、技能README及references、docs/specs与docs/todos；安装工具仅按既有入口调用；OSD 工作区独立成果

## 怎样算完成
逐项记录 AC-01～13 原始命令、结果及证据；运行 tools/check.py --quick 和适用完整检查；新安装技能与源码哈希一致；实际 OSD HTML 可切换布局、独立状态并保存重开，结构身份不变。
前置票完成须有测试或验收证据；按当前票公开入口执行测试先行。

## 完成结果
本票实施结果见下方本轮验收。

### 本轮验收（2026-12-18）
AC-01 至 AC-13 集成复验通过，完整套件检查通过；源码审查修复只读控件、真实父组校验和实例别名映射问题。安装校验通过，实际项目图经浏览器核验六个分组、六种布局及保存重开。复杂聚合网络的原生自动路由仍有适用边界，已记录 ISSUE-008。
