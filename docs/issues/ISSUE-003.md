# ISSUE-003 · 资产依赖阻断套件技能复制

状态：已解决。

## 现象与证据

以空的个人目录运行 `python3 skills/sugar-create-skill/scripts/scope.py migrate sugar-review --from suite --to personal`。基线 3b59a5e 预览成功，修复前因必需依赖退出 2。对照 sugar-go 在两版都成功。

## 影响与解决条件

新增 sugar-assets 依赖后，普通复制也会触发迁出限制。预览应列出所需依赖或给出可执行的安装替代命令。验收覆盖空目标、依赖已安装、依赖冲突以及移动时保护源目录。

## 关联与结果

关联 [范围管理说明](../../skills/sugar-create-skill/references/scopes.md)。安装与迁移共用依赖解析。20 个技能分别复制到空目录，结果与按需安装一致。回归测试覆盖依赖复用、冲突、重命名冲突和保护被引用的源技能。
