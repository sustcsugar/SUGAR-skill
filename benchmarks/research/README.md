# 跨领域调研 Benchmark

在套件根运行。需要 Python 3.10 以上、已登录的 Codex CLI 和与源码一致的个人 sugar-research、sugar-assets。运行会使用真实模型额度。只对自有或获准的固定材料运行。文件仅用于仓库回归，不进入技能安装包。

```sh
python tools/install.py --skill sugar-research
python benchmarks/research/run.py .sugar/reports/research/experiment-01 --jobs 2 --rounds 1
python benchmarks/research/score.py .sugar/reports/research/experiment-01
```

可用 --cases usb web gdp ssd local 只跑固定材料，用 --cases live 单测联网，--offset 1 改变首发版本。输出必须是新目录。默认每轮九题、三版共 27 个只读临时会话。多轮按题号与轮次轮换顺序，做稳定性验证时固定代码、CLI、模型配置、网络条件与并发度，建议 --jobs 1 --rounds 3。并发会影响墙钟时间和缓存。首轮和改版复测不能混为同版本重复实验。

## 控制变量

- full.md 是原始 26 节完整版加领域附录，short.md 是日常精简版，均只替换研究对象占位符。Skill 版显式点名，自动选择深度、工作流和领域。实验不检验未点名时的触发率。提示词版附加不调用技能的约束，检查其工具记录是否受污染。
- cases.json 每行是编号、问题、材料、目标深度、预期主流程、四项评分要点。后三列不进入请求。主题分别是 USB 速率、万维网史、GDP 复算、持续写入、地方志反例和 USB 官方网页。固定题材料是公开资料的转述或注明的构造输入。只考核给定材料下的研究与推理。联网题单列，不能用它代表开放式调研的全部能力。
- 全部版本请求中文含首行 350 字符以内。按原始 Markdown 码点计数，换行和标记也算。默认每会话 240 秒，模型沿用本地配置。字数与网络三次限制为提示约束，事后检查，不截断答案。固定题禁止联网。临时空目录逐次新建，禁止写入、委派、读取旧会话。保留失败，缺失用量不当零。工具不记录隐含推理、环境配置或完整 shell 输出。
- manifest 记录文件哈希、CLI 版本、预算及提交顺序。每条 JSON 保存会话 ID、提示哈希、答案、实际用量、工具观察和退出码。回合累计输入含重复前缀和工具返回，缓存是输入子集，未缓存为输入减缓存，总量为输入加输出。均非账单金额。会话独立仍可共享前缀缓存。不要用字符比例推算节省率。
- metrics.csv 的 level、flow 通过答案首行作粗筛，人工核对同义词和混合任务。正文证据只计成功返回的整份模块文本，支持 JSON 转义和 CRLF。命令提及、摘要、截断、乱码不计全文。以工作流完整、quick 在证据充分时可入口直答，或只读该流程、科技史不读族谱、地方史读族谱、无遍历或编码故障为最低检查。另查重复读取、无关领域及引用是否与结论匹配。此处能观察工具返回，无法证明模型注意力。
- 每题四个要点逐条人工给 0 或 1 分，结论错误不得因出现关键词得分。GDP 约 4.1563%，初核约 4.2350%，SSD 两种估计约 2125 秒和 1618 秒，允许合理舍入。质量分、路由、阅读开销、超长率分开列。保留原答案供复评，无独立评委时注明公开回放。题库区分度不足时增加暂不公开答案的冲突、缺证和未见领域反例。
- 默认日志目录受 Git 忽略。对外共享前筛除会话标识及路径。脚本回归用 python -m unittest discover -s tests -p test_research.py，不产生模型调用。

## 资料定位

[USB-IF](https://usb.org/usb-32-0)、[W3C 提案](https://www.w3.org/History/1989/proposal.html)、[时间线](https://www.w3.org/History.html)、[CERN](https://home.cern/science/computing/the-birth-of-the-web/)、[2023 修订](https://www.stats.gov.cn/sj/zxfb/202412/t20241227_1957915.html)、[2024 核实](https://www.stats.gov.cn/sj/zxfbhjd/202512/t20251226_1962144.html)、[三星规格表](https://download.semiconductor.samsung.com/resources/data-sheet/samsung_portable_ssd_t9_datasheet_rev1_0.pdf)、[独立测评](https://www.pcgamer.com/hardware/ssds/samsung-t9-external-ssd-review/)。

仅复测技能可追加 --arms skill，配合 --cases ssd 可单独验证备忘篇幅。单臂复测的数值单列，避免替换同期三版结果。见 docs/issues/ISSUE-006.md。

## 多轮配对与难题

原有六题之外新增三道冻结材料题。每次一个独立临时会话，题内材料为查证后的转述，问题中误导性说法为测试者构造。不得当作机构真实立场。评分只使用题干和预先登记的四项判据。每项必须完整满足才得 1 分，允许等价推导和舍入，额外错误另记。复测用同题属于公开回放，须另留新题做泛化验证。

- hubble 同一物理量的观测张力。[Planck VI](https://arxiv.org/abs/1807.06209) 和 [SH0ES](https://arxiv.org/abs/2112.04510) 摘要。按独立近似高斯误差合成，基准差除以合成标准差为 4.8876。不可把同一研究变体多算一次。
- planet 信息缺失与时间边界。[NASA 2015 年公告](https://www.nasa.gov/news-release/nasas-kepler-mission-discovers-bigger-older-cousin-to-earth/) 和 [发现论文](https://arxiv.org/abs/1507.06723) 摘要。半径比也等于直径比。等密度才可立方，不能回填后来资料。概率与尺寸口径需分别交代。
- berkeley 选择偏差和错误指令。[R 数据文档](https://stat.ethz.ch/R-manual/R-devel/library/datasets/html/UCBAdmissions.html) 与[数据镜像](https://raw.githubusercontent.com/vincentarelbundock/Rdatasets/master/csv/datasets/UCBAdmissions.csv)。镜像和文档来自同一数据。人数复算优势比 1.8411，与文档 1.83 有差异，风险比 1.4666。材料 C 是刻意构造的转述。不能只列分层结果就算解释了构成效应。

在改版前后分别保持安装副本与对应源码一致，基线运行完成后才能切换。运行时保持 CLI、模型、并发度与预算一致。第二轮逆序，三组目录都用同一版 runner 和同一题库。示例会消耗 40 个真实回合。

```sh
python benchmarks/research/run.py .sugar/reports/research/pair/before --jobs 3 --rounds 2 --arms skill --cases usb web local ssd hubble planet berkeley
python benchmarks/research/run.py .sugar/reports/research/pair/prompts --jobs 3 --rounds 2 --arms full short --cases hubble planet berkeley
# 同步新版 Skill 后
python benchmarks/research/run.py .sugar/reports/research/pair/after --jobs 3 --rounds 2 --arms skill --cases usb web local ssd hubble planet berkeley
python benchmarks/research/compare.py .sugar/reports/research/pair
```

首次比较生成 ratings.json。按题号对照原答案逐项填 points 四位字符串（如 1101）及 note，再运行最后一条命令输出 comparison.csv 和 summary.json。拒绝重复会话、缺失配对、错误题库、运行环境或提示哈希不一致。两版均有的数据才能配对，硬题子集由两个提示词臂定义。

commands 是全部命令，read_commands 按资产、实际正文和提及路径识别。read_batches 根据命令 started/completed 是否交叠归组，不能视为模型实际推理轮数。一个命令读取多份文件计一次，工具串行调度可能把同次生成的多条命令拆开。对照累计输入、缓存和输出，不能从命令数推算费用。quick 直接使用入口且无本地命令时标为 inline，联网题仍需实际联网。非 quick 要求完整主流程，多次读取同一正文或乱码都不合格。
