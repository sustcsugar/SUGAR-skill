# SUGAR　{{VERSION}}

本版包含 17 个技能。用 `python tools/install.py --bundle hardware-design` 预览硬件绘图及访谈技能，用 `--bundle design-interview` 预览访谈组合。确认后添加 `--apply` 安装。

从一次讨论开始，保留能写入 spec 的决定和证据。在已安装 SUGAR 的会话中输入：

```text
$sugar-decide 和我讨论这个需求。我会给一个真实例子，先问会改变方案的问题。
```

打开 [离线手册](SUGAR.html) 查看从讨论到交付的示例和留档约定。若想直接引用正文，可读 [Markdown 手册](SUGAR.md)。每个技能都有自己的入口，可以直接选择所需的交付物。

| 想交付什么 | 调用 |
|---|---|
| 根据当前意图获取下一步与技能建议 | `$sugar-go` |
| 盘点记录位置、确认沿用或迁移，并保存项目设置 | `$sugar-check` |
| 澄清一个取舍，留下决定及依据 | `$sugar-decide` |
| 得到一条更准确、可直接发送的提示词 | `$sugar-sharpen` |
| 学习专业词汇，用核实的概念重述问题 | `$sugar-reframe` |
| 把已确认的讨论整理成规格 | `$sugar-spec` |
| 实施一张票或一项明确改动 | `$sugar-implement` |
| 将一组有依赖的工作票集成为完整规格交付 | `$sugar-implement-spec` |
| 围绕一个公开行为做测试先行开发 | `$sugar-tdd` |
| 对照规格与项目标准审查变更 | `$sugar-review` |
| 找出值得改进的模块结构与测试接口 | `$sugar-architecture` |
| 绘制 SoC、GPU 或 IP 的硬件模块与端口互联图 | `$sugar-architecture-ic`（Node.js 18+） |
| 把重复流程做成技能，或修订并验证已有技能 | `$sugar-create-skill` |
| 从真实损失复盘，提出可检验的流程改进 | `$sugar-evolve` |

[工作流 spec](docs/specs/workflow.md) 记录这套流程自身的要求。[术语表](GLOSSARY.md) 和[专业词汇表](VOCABULARY.md) 各自维护一张表。用[决策索引](docs/adr/index.md)、[问题索引](docs/issues/index.md)和[待办索引](docs/todos/index.md)进入每条记录的详情。

## 安装

在解压后的套件目录运行。第一条命令预览安装位置，第二条复制套件的技能目录，包含项目约定检查技能。Windows 可用 `py -3` 代替 `python3`。

```sh
python3 tools/install.py
python3 tools/install.py --apply
```

可用 `--dest` 指定技能父目录。对于已有的不同内容，安装器会提示路径，请核对后处理。已安装旧版的用户可用新的目标目录试用本版，旧版 `sugar` 由安装者自行管理。版本号见 [VERSION](VERSION)。

转交套件前请查看 [个人适配](skills/sugar-implement/references/personal.md) 和示范记录，按接收者的环境替换清单标识及笔记库约定。

## 硬件架构绘图

[`$sugar-architecture-ic`](skills/sugar-architecture-ic/README.md) 提供 76 个硬件组件。V1 输出可编辑的离线工程图，V2 输出矢量 PDF、SVG 和只读 HTML。两种模式共用组件图形、引脚定位和方向变换。对照 [V1 工程图](skills/sugar-architecture-ic/examples/cells/storage.json)与 [V2 论文图](skills/sugar-architecture-ic/examples/cells/storage-paper.json)可查看同一组存储与移位单元的写法。

V1 和 V2 共享实例映射与可见场景。两者均可选择堆叠实例、首尾实例与省略号、阵列、单块聚合及阵列加局部放大。需要动态展开和逐路编辑时选 V1，需要版宽检查和 PDF 时选 V2。[组件库](skills/sugar-architecture-ic/references/components.md)中的 `symbol=stack` 表示 LIFO 存储器。

## 带文档的设计访谈

使用 `$sugar-grill-with-docs` 按依赖顺序确认设计选择，澄清术语并按需记录 ADR。分轮访谈和领域建模规则已随套件提供。

`$sugar-grilling` 可单独用于分轮提问，`$sugar-domain-modeling` 可单独维护术语表和 ADR。使用 `$sugar-grill-with-docs` 时请同时安装这两项依赖。
