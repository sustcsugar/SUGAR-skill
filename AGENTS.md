# SUGAR 开发入口

技能注册只改 `skills.json`。`skills/` 是英文运行源，`skills-zh/` 为中文阅读对照。修改任一侧或共享代码后，按[双语维护流程](docs/engineering.md#双语维护流程)核对差异，再运行 `python tools/translations.py`。

- 工程边界、依赖、上游迁移和发布命令见 [工程指南](docs/engineering.md)，架构取舍见 [决策索引](docs/adr/ADR-index.md)。
- 硬件绘图从 [编译器说明](skills/sugar-architecture-ic/README.md) 进入。需要真实案例时按领域查找 benchmarks，避免将项目事实带入通用技能。
- 修改后运行 `python tools/check.py --quick`。涉及浏览器或出版图时加跑完整检查，发布使用 `python tools/check.py --release`。
