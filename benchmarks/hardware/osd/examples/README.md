# OSD 论文图基准

四份输入依次覆盖系统总览、流水线、有序归约和周期矩阵。contracts 目录保留对应的独立设计断言。在仓库根目录执行以下命令。项目样例与回归脚本仅在源码仓库中提供。

```sh
node benchmarks/hardware/osd/tests/publication.test.mjs
node benchmarks/hardware/osd/tests/representations.mjs outputs/osd-comparison
python tools/check.py --benchmark
```

后两条命令需要 Playwright 和 Chromium。冻结清单和拓扑来自迁移前的基准输出，独立保存以发现后续漂移，不作为 RTL 等价证据。
