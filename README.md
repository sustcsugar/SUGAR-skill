# SUGAR

在新项目或已有项目中使用 `$sugar-check` 可盘点 TODO、ISSUE、ADR。确认的位置和选择保存在工作项目的 `.sugar/project.md`，供其他技能读写记录时使用。

拿不准下一步时，把目标和已有材料告诉 `$sugar-go`。它会推荐适合的技能，并说明先做什么、为什么。

从一个真实例子开始，用 `$sugar-decide` 追问关键取舍，按需用 `$sugar-sharpen` 改写请求、用 `$sugar-reframe` 学习专业词汇。讨论成熟后形成 spec，接着用 TDD 实现、审查改动、复盘过程。

```text
$sugar-decide 和我讨论这个需求。我会给一个真实例子，先问会改变方案的问题。
```

[使用手册](SUGAR-site/index.html) · [技能目录与用法](docs/guide/04.md) · [版本](VERSION)

尚未安装时，直接在仓库里请代理读取 `skills/sugar-decide/SKILL.md`，再告诉它你的想法。需要在其他项目中调用时，参见[安装说明](docs/package-readme.md#安装)。

## 项目记录

[术语表](GLOSSARY.md) 约定项目里一个词指什么。[专业词汇表](VOCABULARY.md) 记录从资料里学到的词、来源和适用范围。本项目的词表、规格和三类记录作为公开示例随发布包分发。讨论产生的取舍、待解决的问题和具体行动分别记入[决策索引](docs/adr/index.md)、[问题索引](docs/issues/index.md)和[待办索引](docs/todos/index.md)。沿索引可以读到每条详情以及它影响的 [spec](docs/specs/workflow.md)。

## 开发与验证

技能源码在 [skills/](skills/)，可复用的留档说明在 [records.md](skills/sugar-decide/references/records.md)。手册由[上手示例](docs/guide/01.md)与留档说明生成。页面模板在 [tools/art/page.html](tools/art/page.html)，版本号取自根目录 VERSION。

在项目根目录运行下列命令。Windows 可将 `python3` 换为 `py -3`。

```sh
python3 -m pip install -r tools/requirements.txt
python3 -B tools/build.py
python3 -B -m unittest discover -s tests
python3 -B tools/pack.py
```

构建会同步更新网站首页与离线手册。打包会校验每个文件，运行解压后套件的测试和安装预览，再生成 `outputs/SUGAR.zip`。
