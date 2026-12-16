# SUGAR　{{VERSION}}

版本标识见 [VERSION](VERSION)。

**先打开 [SUGAR.html](SUGAR.html)**。点选任务和阶段，试一次失败回退，再看许可迟到对排期的影响。内含完整手册与检索，离线可用。[SUGAR.md](SUGAR.md) 是相同手册的可编辑文本。

## 现在就能试

在此目录打开会话，发出“请读 `skills/sugar/SKILL.md`，按 debug 只读重放 `examples/sync-lab`，查清为什么本地只有一条、接收端却有两条。不要访问外部系统。”不必先安装。

## 三个技能

本套件有 3 个独立技能。表中使用 ask-matt 风格的 `/名称`，在 Codex 中用 `$名称`。三个入口均按参考格式声明 `disable-model-invocation: true`，表示希望显式调用。该字段是宿主扩展，实际行为由宿主决定。 升级时先将旧版备份到技能搜索路径之外，安装器不会覆盖已有不同版本。

- `$sugar` 日常入口，自动选择 debug、build、research、review、learn、operate。
- `$sugar-decide` 澄清关键取舍、定义术语、记录决定和翻转条件。
- `$sugar-evolve` 用反例和配对回放检查一条规则是否值得升级。

可在根目录运行以下命令。Python 3.9 以上，仅用标准库。Windows 可将 `python3` 换为 `py -3`。

```bash
python3 tools/install.py
python3 tools/install.py --apply
python3 -B tests/test_plan.py
python3 -B tests/test_kit.py
```

安装器默认预览，`--apply` 才复制，内容相同会跳过，不覆盖不同版本。用 `--dest 路径` 指定技能父目录。重开会话检查发现结果。也可只读各技能目录中的 `SKILL.md` 及其引用。

## 建议的第一次练习

```bash
python3 skills/sugar/scripts/plan.py examples/schedule/plan.json
python3 skills/sugar/scripts/case.py check examples/sync-lab
python3 skills/sugar/scripts/case.py check examples/post-sim
```

前两项预期返回 0。最后一项预期返回 1，提醒你八项后仿技术条件尚未得到证实。脚本无联网和代写日程功能。真实任务请复制模板，保留原样本。

包内含个人飞书清单标识和笔记库约定，转交他人前应替换 `skills/sugar/references/personal.md` 及手册相应内容。
