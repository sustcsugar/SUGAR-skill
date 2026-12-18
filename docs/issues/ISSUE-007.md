# ISSUE-007 · 个人安装路径导致重复技能入口

状态：已完成

## 现象与证据

个人 .agents/skills 和 .codex/skills 同时存在 21 个 SUGAR 名称。research 是独立副本，其余 20 个入口经真实权限检查为 Windows 目录联接，原 is_symlink 检查无法识别。原安装器默认 CODEX_HOME/skills，scope 个人路径也相同，重装可再次产生入口。

## 改进及验证

tools/install.py 和 scope 统一到 ~/.agents/skills，旧 personal_path=skills 规范化；CODEX_HOME 不再改变默认目标。明确给旧目标时重定向到统一目录。检测旧同名入口后先停止并报告，不删除用户材料。联接与符号链接在解析路径前检查，包括失效链接。

新增 --update，预览、暂存校验、备份旧版、整目录替换、失败恢复。备份在目标父目录的 sugar-backups，避免被发现为技能。安装、更新、重装与迁移共享路径约定。保持自定义 --dest 用于独立检查目录。

隔离测试覆盖默认路径、显式旧路径、CODEX_HOME、旧配置、新旧副本冲突、真实 Windows 联接、更新失败回滚、去除过期文件及重复重装。符号链接创建在本机缺少权限，该单项跳过，目录联接实测通过。快速检查和离线包验证日志在 outputs/install-paths-quick.log、outputs/install-paths-package.log。个人 sugar-create-skill 已备份更新，配置保存 .agents/skills，当前 .agents 有 21 个 SUGAR，.codex 无同名入口。

追加验证发现 Windows 临时目录重命名会保留受限 ACL。安装器改为在目标位置创建目录并复制已校验内容，保留旧版回滚路径。个人副本重新安装后，普通沙箱读取六个技能文件均通过源码指纹检查。最终快速检查运行 53 项 Python 测试，1 项因本机符号链接权限不可用而跳过，真实目录联接检查通过。

本轮审查补充并发目标保护：若旧版移入备份后另一写入者先创建目标，安装器保留对方目录和原版备份。新增 test_concurrent_target_is_preserved，结合原有写入失败回滚测试验证。日志 outputs/install-review-targeted.log。
