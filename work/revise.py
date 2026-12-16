from pathlib import Path
import shutil,re
w=Path('work')
old=Path('outputs/SUGAR-1.0.0')
b=Path('outputs/SUGAR-1.1.0')
if not b.exists():shutil.copytree(old,b,ignore=shutil.ignore_patterns('agents','.DS_Store','__pycache__'))
rows=[
('日常交付','sugar','按交付目标选择 SUGAR 路线，推进任务并核对验收证据。','目标、限制、验收条件','可验证的结果或阻塞交接','S → R'),
('专项判断','sugar-decide','澄清关键取舍，比较方案并记录决策与重开条件。','备选、硬约束、未知项','决定 D、适用范围和翻转条件','U → G'),
('方法维护','sugar-evolve','复盘技能失效，评估候选规则并决定试用、升级或回退。','失败记录、旧版和候选差异','评测判决、迁移与撤回条件','R 之后')]
for group,n,desc,inp,out,phase in rows:
 p=Path('skills')/n/'SKILL.md'
 body=(old/p).read_text().split('---\n',2)[2].strip()
 if n=='sugar':
  body=body.replace('用户给出目标就能开始。','''告诉我你想得到什么。只知道症状也可以开始。

这里是路线图。推荐某项技能或跳过步骤之前，先读对应的 `SKILL.md` 或路线文件。以下六条路线由本入口执行。只在需要独立决策或改进工作法时，才建议用户显式调用另两个技能。

## 主线 · 从想法到交付

1. **定终点。** 新功能从 [build](references/build.md) 开始。给出谁使用、做什么、如何判断有效。
2. **有关键取舍吗？** 能查的事实先查。若目标是做选择，转 `/sugar-decide`。拿回 D 与限制后再排期。仅需一次验证的分歧，做可丢弃的小实验。
3. **需要跨会话吗？** 单步工作直接做并核对。多票先列前置关系和写入范围，按[编排规则](references/coordination.md)分配就绪任务。每次交接都留下一条接手者能复跑的检查。
4. **收口。** 在最终版本上按 AC 验收。若工作方法造成了可复现的损失，保留案例供 `/sugar-evolve` 评估。

## 从其他问题切入

故障先定位，只有获准修复时才接入构建。调研只交建议时止于证据表，审查只交风险时止于审查意见。学习和事务各有独立终点。''').replace('学习和事务各有独立终点。中文','学习和事务各有独立终点。\n\n中文')
  body=body.replace('`$sugar-', '`/sugar-').replace('知识库与飞书约定见','\n\n## 阶段边界与前置条件\n\n上下文足够时继续。资料量大且问题独立时可委派。换目录、工具或接手人时先写[交接](assets/handoff.md)，核对原件再恢复。压缩前保留未决取舍和外部回执。专项技能缺席时按本地引用完成必要判断，不假定其他命令已注册。\n\n知识库与飞书约定见')
 else:
  if n=='sugar-decide':
   body=body.replace('1. **S','## 主线 · 从分歧到决定\n\n1. **S').replace('4. **G','\n## 分支 · 能选定方案了吗？\n\n4. **G').replace('6. **R','\n## 返回主线\n\n6. **R').replace('示例：','\n## 独立使用\n\n没有工程目录时在回复中交付决定。若有项目且获准写入，沿用已有决策目录。需要实施时把决定和验收条件交回 `/sugar` 的 G 阶段。\n\n例如，')
  else:
   body=body.replace('1. **S','## 主线 · 从一次失误到可检验的改动\n\n1. **S').replace('4. **A','\n## 分支 · 只做复盘还是验证候选？\n\n只做复盘时，交付根因、反例和一项待验证的改动即可。要求比较版本时，再执行以下步骤。\n\n4. **A').replace('输出一条判决','## 交接与回退\n\n评估完成后，将适用版本与验证依据交回 `/sugar`。试用期触发预定的撤回条件时，停止推广，先恢复旧版再重放失败样本。\n\n输出一条判决')
 (b/p).write_text(f'---\nname: {n}\ndescription: {desc}\ndisable-model-invocation: true\n---\n\n'+body+'\n')
table='| 分组 | Skill | 何时调用 | 输入 | 交付 | 阶段 |\n|---|---|---|---|---|---|\n'+''.join(f'| {g} | `/{n}` | {d} | {a} | {o} | {ph} |\n' for g,n,d,a,o,ph in rows)
helptext='本套件有 3 个独立技能。表中使用 ask-matt 风格的 `/名称`，在 Codex 中用 `$名称`。三个入口均按参考格式声明 `disable-model-invocation: true`，表示希望显式调用。该字段是宿主扩展，实际行为由宿主决定。'
routes='| 内部路线分组 | 路线 | 调用示例 |\n|---|---|---|\n| 工程交付 | 构建、调试、审查 | `$sugar build`、`$sugar debug`、`$sugar review` |\n| 知识工作 | 调研、学习 | `$sugar research`、`$sugar learn` |\n| 事务管理 | 安排与同步 | `$sugar operate` |'
import markdown
summary=helptext+'\n\n'+table+'\n'+routes
for k in ['01','14','16','04']:
 p=w/f'guide/{k}.md'
 s=p.read_text().replace('1.0.0','1.1.0')
 s=re.sub(r'^\|`skills/\*/agents/.*$', '|`SKILL.md` 前置元数据|name、description、disable-model-invocation 三项，独立于界面配置|按宿主支持程度解析|',s,flags=re.M)
 if k=='04' and '已实现技能一览' not in s:s=s.replace('### 六层分别维护什么','### 已实现技能一览\n\n'+summary+'\n\n### 六层分别维护什么')
 p.write_text(s)
p=b/'README.md'
p.write_text((old/'README.md').read_text().replace('1.0.0','1.1.0').replace('## 三个技能','## 三个技能\n\n'+helptext+' 升级时先将旧版备份到技能搜索路径之外，安装器不会覆盖已有不同版本。'))
p=b/'tests/test_kit.py'
s=(old/'tests/test_kit.py').read_text().replace("            self.assertIn('$'+name, (folder/'agents/openai.yaml').read_text(encoding='utf8'))","""            header = (folder/'SKILL.md').read_text(encoding='utf8').split('---',2)[1]
            self.assertEqual([x.split(':',1)[0] for x in header.strip().splitlines()], ['name','description','disable-model-invocation'])
            self.assertIn('disable-model-invocation: true',header)
            self.assertFalse((folder/'agents').exists())""")
p.write_text(s)
for k in ['checkui.py','build.py','pack.py']:
 p=w/k;p.write_text(p.read_text().replace('1.0.0','1.1.0'))
s=(w/'layout.html').read_text().replace('1.0.0','1.1.0').replace('<!--SCRIPT-->',(w/'ui.js').read_text())
s=s.replace('<div class="archGrid"', '<section class="catalog"><h2>已实现技能一览</h2>'+markdown.markdown(summary,extensions=['tables']).replace('<table>', '<div class="tableWrap" tabindex="0"><table>').replace('</table>','</table></div>')+'</section><div class="archGrid"')
s=s.replace('</style>\n<body>', '''.catalog{margin:0 0 26px}.catalog h2{font-size:21px}.catalog p{font-size:14px;color:var(--sub);margin:8px 0}.catalog table{width:100%;border-collapse:collapse;background:white;font-size:14px}.catalog th,.catalog td{padding:10px 13px;text-align:left;border:1px solid var(--line)}.catalog th{background:#e1eee6;color:var(--green)}.catalog td:first-child,.catalog code,.catalog td:last-child{white-space:nowrap}.catalog code{color:var(--green);font-weight:600}.catalog td:first-child{font-weight:600}.catalog .tableWrap{border-radius:7px}
@media(max-width:850px){.catalog thead{display:none}.catalog table,.catalog tbody,.catalog tr,.catalog td{display:block}.catalog tr{padding:8px;border-bottom:1px solid var(--line)}.catalog td{border:0;padding:3px 7px}.catalog td:first-child{color:var(--green)}.catalog td:last-child{white-space:normal}.catalog .tableWrap:first-of-type td:nth-child(4):before{content:'输入　';color:var(--sub)}.catalog .tableWrap:first-of-type td:nth-child(5):before{content:'交付　';color:var(--sub)}}
</style>
<body>''')
(w/'ui.html').write_text(s)
