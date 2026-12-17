# SUGAR 开发入口

- 工程边界、依赖、上游迁移和发布命令见 [工程指南](docs/engineering.md)，架构取舍见 [决策索引](docs/adr/ADR-index.md)。
- 硬件绘图从 [编译器说明](skills/sugar-architecture-ic/README.md) 进入。需要真实案例时按领域查找 benchmarks，避免将项目事实带入通用技能。
- 修改后运行 `python tools/check.py --quick`。涉及浏览器或出版图时加跑完整检查，发布使用 `python tools/check.py --release`。
