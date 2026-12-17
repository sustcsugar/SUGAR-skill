# ISSUE-002 · 单技能安装缺少实施依赖和跨技能模板

状态：已解决。

## 现象与证据

以独立空目录运行 `python3 tools/install.py --skill sugar-implement-spec --dest <目录> --apply`，仅得到 sugar-implement-spec 和 sugar-assets。实施说明还要求调用 sugar-implement、sugar-tdd 和 sugar-review。基线 3b59a5e 已缺少这些依赖。单装 sugar-codebase 时，问题和待办模板链接也失效。

## 影响与解决条件

按需安装后，用户无法按说明完成整份规格交接。单技能安装与压缩包应能找到必要的执行技能及模板，可选交接应提供缺项时的处理方式。用独立目录逐项验收，避免模板之间形成依赖环。

## 关联与结果

关联 [REQ-3](../specs/workflow.md#req-3) 和 [REQ-4](../specs/workflow.md#req-4)。实施入口已补齐执行依赖，四份共享模板随 sugar-assets 分发。20 个技能已逐个安装到空目录并检查本地链接。
