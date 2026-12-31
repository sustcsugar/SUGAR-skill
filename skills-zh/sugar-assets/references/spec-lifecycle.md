# Spec 登记与生命周期

## 登记与写入授权

在项目根查阅 [项目设置](project-settings.md)。仅当项目明确启用登记且当前有项目记录写入授权时，用户明确提出改进即登记。纯问题、仅讨论、只读请求和不确定建议留在对话。登记授权独立于开发、提交和推送授权。普通聊天需项目主动将下方示例加入其已有入口指令，工具按需调用。

> 处理本项目的用户反馈时，先看 .sugar/project.md。已启用且本次有项目记录写入授权时，按 sugar-assets 的 Spec 登记规则逐项处理明确改进。仅讨论、只读、提问或仍不确定时，在对话中记录去向。登记后按用户授权的范围继续。

## 逐项分流

先查权威索引，含活跃、归档和已有 Task。用能力、场景和预期结果检索，仅打开候选记录及相关条款；旧索引缺失时才读各候选标题与元数据。先按可独立验收的功能拆分，再逐项决定：

| 事项 | 去向 |
|---|---|
| 新能力或需独立验收的升级 | 创建或复用 Spec，初稿只需元数据和原始诉求摘要 |
| 简单明确的 Bug 或小改 | 复用项目 Task，独立记录可标 Bug 或优化 |
| 已有规格的行为偏差 | 找到原 Spec 和受影响条款，链接已有 Task 或写入该项目的 Task |
| 同一诉求 | 复用已有 Spec 或 Task，包括已归档候选 |
| 对原能力的补充 | 更新原 Spec，保留原始诉求与关键变更，补条件与验收 |
| 与现有约定冲突 | 标出冲突条款和决定点，待确认；保留现行约定 |
| 暂缓或未授权写入 | 在清单列去向和原因；经授权登记的暂缓 Spec 可用 deferred |

已有 Issue 可作证据链接。同一诉求、偏差或行动在 Spec 或 Task 记录后，避免再开 Issue。合并保留各原号并记录去向；拆分的新 Spec 引用来源编号和所继承的条款，原记录保留拆分去向；独立升级另建 Spec。使用本地 REQ-01、AC-01 编号，跨文件带上 SPEC 编号。关键变更记日期、原约定、新约定、原因和受影响条款。

梳理、移交和交付都逐项列原诉求、去向、编号或未写原因、下一步。暂缓、冲突与未写同样列出。登记完成后只执行当前明确授权的工作。

## 状态与归档

从 draft、discussing、ready 到 implementing、verifying、done，按证据更新状态；deferred 和 cancelled 分别记录暂缓和取消的原因。ready 表示行为和验收条件已确认，implementing 表示有实施证据，verifying 表示进入验收。索引展示 Task 的原始状态；仅在项目定义足以可靠确定 Spec 状态时才推导，Task 全部完成只提供实施进度。done 需要显式验收结论和证据位置，例如 AC-01 对应的验收记录或测试报告。保留未验证的条款和理由。

归档时在原文件标记 archived，保留编号、正文、状态和链接。已取消或已交付的记录原地保留。重新激活时清除标记并按事实更新状态。项目内编号由主协调者统一分配，保留原文件来保留号段；禁止删除旧记录或复用号码。分支各自创建前先从协调者领取编号，通过协调者串行登记，或让协调者先登记草稿再从包含草稿的提交开分支。

## 随套件分发的工具

Python 3.10+。在项目根调用下列脚本，命令中的路径指向实际套件或已安装的 sugar-assets。可通过命令前的全局参数 --project 指定项目根。

~~~text
python <sugar-assets>/scripts/spec_lifecycle.py query 登录
python <sugar-assets>/scripts/spec_lifecycle.py create --write --key login-timeout --title 登录超时提示 --summary "超时后提示重试，保留输入"
python <sugar-assets>/scripts/spec_lifecycle.py sync --write
python <sugar-assets>/scripts/spec_lifecycle.py validate
python <sugar-assets>/scripts/spec_lifecycle.py validate --baseline 左分支 --baseline 右分支
~~~

- query 优先使用精简 JSON 索引，同时查询活跃、归档和任务。索引未生成时读取本地记录。索引可能滞后，写入前核对候选原文或经授权同步。key 由主协调者按同一功能选稳定值；create 对完全相同 key 返回原记录，语义重复与冲突由调用者先查证。
- create 只负责新 Spec 草稿。Task 写回项目已有入口。create 和 sync 要求启用及 --write，确认当前请求允许写这些记录后传入。新 Spec 文件通过同目录暂存和独占硬链接发布，所用本地文件系统需支持硬链接。重跑同一 key 可恢复中断的登记。留存的 .tmp 是可清理暂存文件，确认没有正在执行的写入后处理。
- sync 从原地 Spec 元数据和既有 Task 原记录重建 SPEC-index.md、SPEC-archive.md 和 SPEC-index.json。每文件原子发布；中断或合并后重新运行 sync 使三份视图一致。发现用户自有同名索引时停下，确认并配置独立的生成索引路径，保留原索引。多人合并时以两侧真源为准，解决冲突后执行 validate 并重建视图。
- validate 检查编号、身份、关键元数据、继承引用、验收证据字段、Task 引用和未解合并冲突。两个 --baseline 参数分别指向合并前的分支，检查同一编号在任一侧被删除或换身份。需要消除分支撞号时，由协调者确认保留哪个编号，对尚未合入主线的另一记录分配新号并修正引用。create 可带 --baseline 检查已提交的已知号段。生成索引能重建，保留原文件和 Git 历史。
- 旧 SPEC-编号文件或同号一级标题参与查询和编号保留，未知状态保持未知。工具读取现有单文件一票的 TODO-编号或 TASK-编号，识别 `Status`、`Type`、`Related ISSUE or spec clause` 及中文的“状态”“类型”“对应 ISSUE 或 spec 条款”。也支持 `Related spec clause` 和“对应 spec 条款”。关联引用应在同一行，保留原始标题与状态值；自定义单文件清单、外部跟踪器、仅索引留存的编号及其他格式，按实际入口人工核对与汇报。配置目录须覆盖整个活跃和归档范围。启用前先核对路径、编号及索引，另获授权才迁移或补结构化元数据。

## 元数据

create 生成标题、单行 JSON 注释和原始诉求摘要。按项目已有格式扩展正文。保留 id、uid、key，title 用于索引。修改 state 或 archived 后同步；done 必填 acceptance，人工确认其覆盖实际验收条款。合并、拆分后的继承方可补 inherits 数组，如 ["SPEC-001#REQ-01"]，来源正文也记录去向。完整格式参见[规格模板](../assets/spec.md)。
