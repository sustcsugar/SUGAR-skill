# 保存与迁移技能

脚本只依赖 Python 3.10+ 标准库。下列命令从 SUGAR 源码根执行。独立安装后从工作项目根执行，将脚本名换成相对当前工作目录的实际路径。默认只预览，确认参数后给同一命令追加 `--apply`。配置不存在时使用内置默认值，只有配置命令会保存个人设置。

## 个人配置

Windows、macOS 和 Linux 统一使用 `~/.sugar/` 作为个人数据根目录，配置文件为 `~/.sugar/config.json`。`~` 由 Python 的 Path.home() 解析。设置 `SUGAR_CONFIG_HOME` 可覆盖个人数据根目录。项目内的 `./.sugar/project.md` 和个人技能目录保持原位。

旧版用户可先运行 `python skills/sugar-create-skill/scripts/scope.py migrate-config` 预览，再追加 `--apply`。脚本从当前系统的旧配置目录读取文件，逐字节校验新副本后才删除旧文件。两份配置同时存在时不会覆盖。使用自定义根目录时不迁移。新用户直接运行下方配置命令。

```sh
python skills/sugar-create-skill/scripts/scope.py config
python skills/sugar-create-skill/scripts/scope.py config --default ask --apply
python skills/sugar-create-skill/scripts/scope.py config --default project --project-path .agents/skills --personal-path skills
```

- default_scope 可选 ask、project、personal、suite。ask 时先向用户确认，脚本不交互，缺少范围会退出。显式 --scope 优先。
- project_path 相对工作项目根，默认为 .agents/skills。工作项目根默认为当前目录，可通过 --project 传相对目录。personal_path 相对 CODEX_HOME，未设置 CODEX_HOME 时相对主目录下的 .codex。非标准位置需要宿主支持才能自动发现。
- suite_root 默认 auto，依次从工作目录及其祖先、脚本所在目录及其祖先查找源码。可在源码根用 `config --suite-root . --apply` 绑定，输入相对当前目录，保存为相对用户主目录的位置。跨盘符时保持 auto，在启动环境设置 SUGAR_ROOT 指向源码根。SUGAR_ROOT 优先于绑定。可用 `config --suite-root auto --apply` 取消绑定。
- 设置路径使用正斜杠。保留未修改字段。配置不控制 tools/install.py 的安装参数。

## 创建、复制与移动

```sh
python skills/sugar-create-skill/scripts/scope.py create check-version --scope project --description "发版前核对清单和标签时使用" --body "读取清单和标签，逐项报告版本差异。不要发布。"
python skills/sugar-create-skill/scripts/scope.py migrate check-version --from project --to personal
python skills/sugar-create-skill/scripts/scope.py migrate check-version --from personal --to suite
python skills/sugar-create-skill/scripts/scope.py migrate sugar-check-version --from suite --to project --rename local-version --move
```

逐条核对预览并按需追加 --apply。create 生成显式调用的 SKILL.md。需要多行正文时可先保存最小可用版本，再编辑正文并添加资源。migrate 默认复制整个目录，--rename 指定新名，进入套件自动补 sugar- 前缀。重命名会更新 SKILL.md 的 name 和正文中的同名调用。检查脚本、界面元数据、其他文件的引用和外部依赖。禁止覆盖、合并或经链接迁移。

**移动会移除源目录。** 优先复制，再验证实际调用。明确要求移动时使用 --move，核实源端没有未保存的工作。移动跨文件系统时先复制和校验，最后删除源目录；如删除中断，以完整目标为准，检查源端剩余文件。撤回时先核对两端差异，必要时反向复制并恢复原名。

进入套件前先审查整个目录，排除私有材料、缓存和凭据。脚本同步 skills.json。从套件复制或移动时自动补齐必需依赖，复用内容相同的目录，遇到不同内容时停止。移动只移除选定技能，依赖保留在源套件。上游技能和仍被注册表引用的技能不能直接移走。按[套件接入清单](sugar.md)同步导航、手册和测试，迁出时清理对应条目。脚本不改用户项目以外的导航，也不发布。
