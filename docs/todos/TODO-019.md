# TODO-019 · 创建并注册 sugar-digital-ic 设计验证技能

状态：已完成

对应问题：[ISSUE-009](../issues/ISSUE-009.md)

## 要交付什么

创建一个数字 IC 设计与验证的统一入口技能，覆盖 Verilog、SystemVerilog、SVA 和 UVM 的设计、验证、代码审查与签核复盘，并把技能接入注册表、导航、文档、站点和测试。

## 写入范围

`skills/sugar-digital-ic`、`skills.json`、`skills/sugar-go`、`README.md`、`docs/package-readme.md`、`docs/guide/04.md`、`tools/ui.js`、`tools/art/flow.js`、`tools/site-test.cjs`、`tests/test_kit.py`、`docs/issues`、`docs/todos`，以及 `tools/build.py` 正常生成的发布与站点文件。

## 怎样算完成

- 技能入口、`agents/openai.yaml`、3 个 references 和 3 个 assets 完整可读，且与 `sugar-assets` 依赖一致。
- 注册表、`$sugar-go`、用户文档、站点意图与目录入口均能找到 `$sugar-digital-ic`。
- 静态测试覆盖技能文件、规则编号、依赖和导航；浏览器测试覆盖数字 IC 选择、目录详情和搜索。
- `python tools/check.py --quick` 与适用的完整检查通过，生成物保持可复现。

## 完成结果

- 新建 `skills/sugar-digital-ic/SKILL.md`、`agents/openai.yaml`、`references/rtl-sv-review.md`、`references/uvm-verification.md`、`references/tool-evidence.md` 和 3 个 assets 模板。
- 注册了 `sugar-digital-ic` 及 `sugar-assets` 必需依赖，接入 `$sugar-go`、README、手册、站点意图、流程分组、站点测试和 `test_digital_ic_skill`。
- 2026-12-21 验证：`python tools/check.py --quick` 通过（55 项 Python 测试，1 项因本机符号链接权限跳过；架构图 Node 测试全部通过）；`python tools/build.py` 生成 303 个包文件；使用本机 Playwright 1.62.0 与 PyMuPDF 1.28.2 运行完整 `tools/check.py --full` 通过；`node tools/site-test.cjs` 在 1440、390、1024、340 四种宽度通过。
