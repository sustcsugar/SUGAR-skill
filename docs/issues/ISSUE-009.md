# ISSUE-009 · 缺少数字 IC 的 Verilog、SystemVerilog 与 UVM 设计验证及审查技能

状态：已解决

## 现象与证据

数字 IC 设计与验证的日常材料是规格、接口契约、RTL、SystemVerilog、SVA、UVM 环境、编码规范、waiver 和 EDA 日志。现有 SUGAR 套件只有通用的 `$sugar-review`、`$sugar-audit`、`$sugar-codebase` 以及硬件架构绘图技能 `$sugar-architecture-ic`，没有技能负责数字 IC 的设计收敛、验证闭环和签核边界。

这会让同一类判断取决于临时提示词：编码规则与项目规则容易混在一起，lint、仿真、形式验证和签核结论容易混为一谈，waiver 和回归证据也缺少固定格式。公开基线可参考 IEEE 1364、IEEE 1800、IEEE 1800.2，以及 lowRISC Verilog/SystemVerilog DV 编码风格和可选的 Verible、Verilator 诊断，但项目规范和已批准 waiver 始终优先。

## 影响与解决条件

设计或验证人员需要在一个入口中完成设计简报、验证计划、RTL/SystemVerilog/UVM 代码审查、失败分诊和签核复盘，并能区分静态观察、已复现结果、未验证假设和受阻项。

具备以下能力后即可关闭：

- `$sugar-digital-ic` 覆盖 Verilog、SystemVerilog、SVA 和 UVM，并提供 Design、Verify、Review、Close 四条路径。
- 先读取项目规范、接口契约、waiver 和工具证据，再使用公共审查基线；结论标明 Reproduced、Static、Unverified 或 Blocked。
- 提供设计简报、验证计划和审查报告模板，以及 RTL/SystemVerilog、UVM 和工具证据参考。
- 技能完成注册，进入 `$sugar-go` 导航、用户文档、站点入口和自动化测试。

## 关联与结果

实施记录见 [TODO-019](../todos/TODO-019.md)，技能入口见 [`sugar-digital-ic`](../../skills/sugar-digital-ic/SKILL.md)。

已完成：`skills/sugar-digital-ic`、注册表、导航、README 与手册、站点交互和 `test_digital_ic_skill` 均通过快速检查和完整检查；完整检查包含浏览器、打印和 PDF 验证。
