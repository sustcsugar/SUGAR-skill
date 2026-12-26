# SUGAR 项目记录位置

约定文件为工作项目根目录的 `.sugar/project.md`。在具体项目中填写，所有路径相对该项目根目录。下表是格式示例。

| 机制 | 用户选择 | 权威入口 | 详情位置或写法 |
|---|---|---|---|
| TODO | 沿用 | planning/tasks.md | 在同一文件的“进行中”和“完成”小节更新 |
| ISSUE | 沿用 | engineering/issues/README.md | engineering/issues/ 下每个问题一份 Markdown |
| ADR | 迁移完成 | docs/adr/ADR-index.md | docs/adr/ADR-编号.md，保留原编号 |

每行只记录实际确认的选择。可用“沿用”“采用默认”“迁移完成”“暂缓”。默认位置可在首次写入记录时创建。暂缓时写明当前可读入口和待确认事项。外部跟踪器填稳定地址或项目标识，并说明如何定位条目。仅记录位置与使用约定。

## 其他技能如何使用

读写项目记录前，先查工作项目根目录的 `.sugar/project.md`，取对应机制的一行，按其权威入口、详情位置和原有格式操作。单文件清单就在原文件更新，索引与详情分开时两处同步。模板提供字段建议，以该项目确认的存储方式为准。

若文件或对应行缺失，先看项目说明和实际记录；发现自定义位置或多个候选时，交给 `$sugar-check` 确认。只有项目确实尚无对应机制时，才建议默认目录。遇到暂缓、路径失效、设置与现场冲突时，报告具体差异，确认后再写。外部系统沿用本次任务已有的授权。

## 其他资产

同一张表可选填 SPEC、GLOSSARY、架构归档，以及 work、outputs、reports、cache、tmp。每类独立沿用实际位置，省略的行按技能入口检查现有项目再决定。运行目录填分类根，技能名去掉 sugar- 前缀，再追加任务名。示例：

| 机制 | 用户选择 | 权威入口 | 详情位置或写法 |
|---|---|---|---|
| SPEC | 沿用 | design/specs/ | 每个功能一个文件 |
| GLOSSARY | 沿用 | GLOSSARY.md | 更新现有词条 |
| outputs | 沿用 | build/figures/ | 绘图传 --outputs build/figures |

共享设置不写入个人绝对路径、答复或密钥。默认按需建议以下 Git 规则，已有项目按实际目录调整。已跟踪文件需另行核实，忽略规则对它们无效。

```gitignore
/.sugar/work/
/.sugar/outputs/
/.sugar/reports/
/.sugar/cache/
/.sugar/tmp/
```

## 启用 Spec 登记工具

先核对现有 Spec、归档、Task 和索引布局。经项目确认后，在 .sugar/project.md 加一个配置块。enabled 设为 true 表示选择该流程；每次写入仍需当前授权。省略路径时用项目默认位置，沿用实际位置时显式填写。

```sugar-spec
{"enabled": true, "specs": "docs/specs", "tasks": "docs/todos", "indexes": "docs/specs"}
```

specs 指向包含活跃和归档文件的共同目录，tasks 指向既有本地镜像的一票一文件目录，indexes 可指向单独的生成视图目录。已存在的表格与配置块应一致。非默认编号、索引独有历史或自定义记录结构先从原入口核对；参见 [Spec 登记与生命周期](spec-lifecycle.md)。
