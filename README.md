# SUGAR 1.6.0

各技能内置[资产管理约定](docs/asset-policy.md)，独立复制同样生效。已有目录优先，项目设置、忽略规则和自定义目录见[位置示例](skills/sugar-check/references/project-settings.md)。只读盘点可从使用项目根运行 `python <sugar-check安装目录>/scripts/assets.py`。

本版恢复交互式纸雕首页，提供 17 个独立技能。新增硬件架构绘图、分轮访谈和领域建模工作流。可按技能或组合包安装，发布流程统一检查依赖、上游文件、浏览器渲染和 PDF。

在新项目或已有项目中使用 `$sugar-check` 可盘点 TODO、ISSUE、ADR。确认的位置和选择保存在工作项目的 `.sugar/project.md`，供其他技能读写记录时使用。

拿不准下一步时，把目标和已有材料告诉 `$sugar-go`。它会推荐适合的技能，并说明先做什么、为什么。

从一个真实例子开始，用 `$sugar-decide` 追问关键取舍，按需用 `$sugar-sharpen` 改写请求、用 `$sugar-reframe` 学习专业词汇。讨论成熟后形成 spec，接着用 TDD 实现、审查改动、复盘过程。

```text
$sugar-decide 和我讨论这个需求。我会给一个真实例子，先问会改变方案的问题。
```

[使用手册](SUGAR-site/index.html) · [技能目录与用法](docs/guide/04.md) · [版本](VERSION)

尚未安装时，直接在仓库里请代理读取 `skills/sugar-decide/SKILL.md`，再告诉它你的想法。需要在其他项目中调用时，参见[安装说明](docs/package-readme.md#安装)。

要把重复流程做成技能，可直接调用 `$sugar-create-skill`，也可带上 `$sugar-evolve` 的复盘结果。例如：

```text
$sugar-create-skill 把刚才核对发版清单和版本标签的步骤做成项目技能，先查有没有同类技能，再用一致和不一致的样例验证。
```

[范围管理说明](skills/sugar-create-skill/references/scopes.md)包含创建与迁移命令。各平台统一使用 `~/.sugar/config.json`。旧版用户运行 `python skills/sugar-create-skill/scripts/scope.py migrate-config` 预览，追加 `--apply` 迁移。首次使用可在仓库根运行 `python skills/sugar-create-skill/scripts/scope.py config --apply`，默认每次未指定范围时询问。

## 项目记录

[术语表](GLOSSARY.md) 约定项目里一个词指什么。[专业词汇表](VOCABULARY.md) 记录从资料里学到的词、来源和适用范围。本项目的词表、规格和三类记录作为公开示例随发布包分发。讨论产生的取舍、待解决的问题和具体行动分别记入[决策索引](docs/adr/index.md)、[问题索引](docs/issues/index.md)和[待办索引](docs/todos/index.md)。沿索引可以读到每条详情以及它影响的 [spec](docs/specs/workflow.md)。

## 硬件架构绘图

[`$sugar-architecture-ic`](skills/sugar-architecture-ic/README.md) 提供 76 个硬件组件。V1 输出可编辑的离线工程图，V2 输出矢量 PDF、SVG 和只读 HTML。两种模式共用组件图形、引脚定位和方向变换。对照 [V1 工程图](skills/sugar-architecture-ic/examples/cells/storage.json)与 [V2 论文图](skills/sugar-architecture-ic/examples/cells/storage-paper.json)可查看同一组存储与移位单元的写法。

V1 和 V2 共享实例映射与可见场景。两者均可选择堆叠实例、首尾实例与省略号、阵列、单块聚合及阵列加局部放大。需要动态展开和逐路编辑时选 V1，需要版宽检查和 PDF 时选 V2。[组件库](skills/sugar-architecture-ic/references/components.md)中的 `symbol=stack` 表示 LIFO 存储器。

## 开发与验证

技能源码在 [skills/](skills/)，可复用的留档说明在 [records.md](skills/sugar-decide/references/records.md)。手册由[上手示例](docs/guide/01.md)与留档说明生成。页面模板在 [tools/art/page.html](tools/art/page.html)，版本号取自根目录 VERSION。

在项目根目录运行下列命令。Windows 可将 `python3` 换为 `py -3`。

```sh
python3 -m pip install -r tools/requirements.txt
npm install --no-save --no-package-lock playwright@1.56.1
npx playwright install chromium
python3 tools/doctor.py
python3 tools/check.py --benchmark
python3 tools/check.py --release
```

构建会同步更新网站首页与离线手册。打包会校验每个文件，运行解压后套件的测试和安装预览，在 `dist/` 生成版本化整包、网站部署包、独立包、组合包和校验清单。网站改版须遵循[视觉与交互规范](docs/site-design.md)。

## 带文档的设计访谈

使用 `$sugar-grill-with-docs` 按依赖顺序确认设计选择，澄清术语并按需记录 ADR。分轮访谈和领域建模规则已随套件提供。

`$sugar-grilling` 可单独用于分轮提问，`$sugar-domain-modeling` 可单独维护术语表和 ADR。使用 `$sugar-grill-with-docs` 时请同时安装这两项依赖。

开发、验证、依赖闭包和发布入口见 [工程指南](docs/engineering.md)。
