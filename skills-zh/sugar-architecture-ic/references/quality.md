# 检查与交付

validate input.json 只检查，finalize input.json out.html 通过后默认只写一份可编辑 HTML，显式指定 export 或 --export 时才批量输出。可编辑 HTML 包含规范化 IR，分享前检查是否含项目敏感字段。SVG 不含编辑界面。浏览器的 PNG 是完整画布的双倍分辨率。

## 运行环境预检

运行 `analyze`、`confirm`、`validate`、`finalize` 或 `catalog` 前检查 `node --version`。Node.js 18+ 是编译器的硬性要求，HTML 可离线打开并不消除这一依赖。Node 不存在或低于 18 时，应报告检查失败并停止，不能生成未经校验的替代品或手写 SVG。Mermaid/ASCII 草图只能作为明确标注的讨论辅助，不能称为已编译或已校验的交付物。未经用户授权不得安装 Node。

Node 可用但 Playwright 或 Chromium 缺失时，只要未要求浏览器或栅格化门槛，`finalize` 仍可输出可编辑 HTML、SVG 和 IR。此时保留 `report.browser` 未检查，并说明 PDF、PNG、灰度图和浏览器测量被阻塞。估算字宽的 CLI 检查通过不等于浏览器检查或出版检查通过。

从项目根运行 `finalize 输入路径 --task demo`，成果位于 .sugar/outputs/architecture-ic/demo/，报告和灰度图在 reports，场景、布局和视觉数据在 cache，按返回的 artifacts 列表交付。可按已确认设置追加 `--outputs build/figures --reports qa --cache build/cache`，三者是项目内的分类根，自动追加 architecture-ic/demo/。工作路径直接由输入文件决定。CLI 不解析自然语言设置。若已有脚本约定同目录输出，保留显式 HTML 路径，注意会覆盖同名前缀文件。

- S_ 开头的错误指向字段，核对 Schema。M_ 检查 ID、分组与编辑目标。
- P_ 检查实例索引、端口复用、方向、角色、已声明协议和位宽。接口不匹配应回查设计说明。未声明的属性没有被验证。
- G_BOUNDARY / G_SPACING 检查偏移和父框留白。优先撤销最近的偏移。
- R_NO_PATH / R_CONTACT 检查端口顺序和出线边，将关联模块放到相邻行，按关键连线顺序安排 connections。正交路由按输入顺序选路，间距从 64 到 208 分四次重试，不保证任意图可布通。交叉计数为内部十字交叉，无逻辑连接。
- T_LABEL_SPACE / T_OVERLAP 检查标签和间距，扩展模块宽度或改用含义相同的短名。
- 失败时保持原始设计事实，最多手动调整三轮，仍失败则给出具体未通过项。不要把旧文件当成新产物。

CLI 使用估算字宽，报告 browser 为 unchecked。浏览器用实际 SVG 文本边界复查宽度。缩放较小时放大复核。程序无法证明 RTL 等价性、所有视觉冲突均已消除或显示器上的可读性。

## 浏览器集成测试

从技能目录用 finalize 加 --export html,scene,svg 分别将 examples 下 gpu、soc、dma 的 architecture.json 编译到独立临时目录中的 gpu.html、soc.html、dma.html。提供可解析的 playwright 模块和可选 CHROME_PATH，运行 `node tests/browser.cjs 临时目录`。测试在该目录写入预览和 edited.* 下载副本，检查主题、拖动、改名、另存、重开及导出。
