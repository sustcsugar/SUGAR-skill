# sugar-research 公开回放

本次在同一对话中对照原完整版、日常精简版和模块化入口。以下用构造材料进行人工推演，每例仅用题内证据，一轮作答，不联网、不写项目记录。数字仅为测试输入。没有独立模型盲测或真实检索效果比较。

## 基线与代价

以 R01 为例，原完整版包含 26 节，领域附录另有 12 类，日常版保留 8 部分。两者都能得出登记年份，也都需要先提供所选版本全部文本。改成单一入口后，可按需只读 SKILL.md 和 fact-check 两份文件。按 UTF-8 解码并统一换行，分别为 2350 和 229 个字符，合计 2579，技能所有 Markdown 共 14337 个字符。这里比较可选阅读路径，不含共用的 sugar-assets、宿主提示和外部证据。不能用字符比例宣称实测 Token 节约或答案质量提升。

回归中首次入口长度为 2745，超出 2500 的目标。合并重复指引，将多参数说明放入计划模块后通过。自动测试位于 tests/test_kit.py，检查入口预算、局部引用、环路、孤立模块、安装依赖和十条可选路径。行为结论另按下表复核。

## 固定输入和本轮人工判断

|例|输入|选读重点|结果及判据|
|---|---|---|---|
|R01|登记证写 2009 年注册，简介写 2008 年筹办。核注册年|quick / fact-check|登记证支持 2009 年。2008 年仅指筹办。无需因果分析或报告。|
|R02|文章称合格率从 20% 升到 30%，提高 10%，因此培训有效|argument-review / quantitative / causality|上升 10 个百分点，相对增长 50%。缺少对照与样本口径，不能确认培训效果。|
|R03|128 位改 256 位，100 MHz，每拍一传，后端最高 1 GB/s，吞吐一定翻倍吗|mechanism / engineering-hardware|峰值分别为 1.6 和 3.2 GB/s，端到端均受 1 GB/s 限制。实测仍未知。|
|R04|1930 年族谱写明初迁徙，1980 年志书注明照抄该谱|historical-research / history-genealogy|能确认材料的说法，只有一个底本，事件证据不足。查同期契约与地名沿革。|
|R05|收入翻倍，经营现金流为负，是否值得长期买入|decision-support / finance-investment|不足以推荐买入。需核回款、利润质量、估值和下行风险。|
|R06|城市房价和未婚比例同时上升是否说明因果|argument-review / society-psychology|两项趋势不足以识别因果。核人口年龄结构、迁入和共同时间趋势。|
|R07|设备甲买价 100 年费 60，乙买价 180 年费 10，用两年，功能相同|comparison / consumer-products|忽略折现、残值，年费按整年收取。两年甲 220、乙 200，乙省 20。一年甲更便宜。|
|R08|某技术近两年渗透率 10%、20%，明年会到 40% 吗|forecasting / scenario-analysis|仅能说相对增速延续时为 40%，等百分点延续为 30%。查产能和订单，不赋精确概率。|
|R09|同一指标甲报全年 40，乙报上半年 25，是否矛盾|fact-check / source-tracing|窗口不同，不能判冲突。若是可加总且口径相同的流量，下半年为 15。|
|R10|无法联网，只有未打开的链接，核实最新版本|fact-check|暂时无法核查。不给虚构版本、页码或网址。|
|R11|专家级核查 R03，只给一条建议|expert / feasibility / memo|先测后端利用率与背压，再决定是否加宽。当前上限不能证明加宽有收益。|
|R12|新领域仪器用自定义指标 X 排名，未给测量方法|knowledge-survey / general|查领域标准、单位、校准和复现条件后再比较。当前无法排名。|
|R13|五篇新闻转发同一通稿，能算五次验证吗|source-tracing / news-events|一条来源链。报道数量不能转为独立证据数量。|
|R14|只依据附件，摘要称性能提升，全文未给|fact-check / web 关闭|只能确认摘要作此声称。标出缺少基线、工况与样本，不补外部材料。|
|R15 新正例|两所学校各 10 人和 90 人，通过率 100% 和 50%，总体有 75% 吗|fact-check / quantitative|按人数加权为 (10+45)/100 即 55%。75% 是两校比例等权均值。|

相邻反例“帮我改写调研提示词”去 sugar-sharpen，“只解释一个词”去 sugar-reframe，“查代码模块”去 sugar-codebase，“追问研究目标”去 sugar-grilling，“已有证据，确认取舍并记 ADR”去 sugar-decide。显式入口由 sugar-go 推荐，不改写这些技能的职责。

## 原提示词覆盖索引

|原章节|实现位置|
|---|---|
|01–03 输入、原则、类型|SKILL.md、control/planning、control/routing、workflows|
|04–06 澄清、拆解、检索|framing、claim-decomposition、search、source-tracing、control/stopping|
|07–09 证据、核查、统计|evidence、fact-verification、quantitative、standards/evidence-grades、standards/fact-status|
|10–12 推理、因果、原理|logic、causality、first-principles|
|13–14 多维、历史和系统|interdisciplinary、domains 下 12 个专业及 general、historical-research、systems-thinking|
|15–17 反例、偏差、边界|falsification、bias、boundaries|
|18–20 取舍、预测、置信|decision-analysis、scenario-analysis、uncertainty、standards/confidence|
|21–23 重构、验证、引用|synthesis、validation-plan、standards/citations|
|24–26 格式、自检、表达|outputs、assets、standards/quality-check、SKILL.md|

复验时固定输入、可访问资料、时间和模型，分别记录原版、精简版和技能版的来源命中、缺口、错误断言、实际加载文件、Token 及耗时。只把能观察到的行为计入结果。
