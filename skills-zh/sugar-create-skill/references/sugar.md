# 接入 SUGAR 源码

1. 先读仓库 AGENTS.md、docs/engineering.md 和相邻技能。原生流程技能沿用以下头部格式，替换名称和描述。若目标受 vendor/manifest.json 管理，先按上游迁移规则核对，定制流程放在独立技能中。

   ```yaml
   ---
   name: sugar-example
   description: 用户要求核对发版清单与版本标签是否一致时使用。
   disable-model-invocation: true
   ---
   ```

2. scope.py 写入时自动登记或移除 skills.json 条目。核对 skills 中的名称，独立技能用空对象。需要读写项目记录、管理运行文件或交付成果时，在正文开头单独写一行 `Call the Skill tool for "sugar-assets".`。scope.py 据此登记必需依赖。纯对话或已有下游技能负责资产约定时无需重复调用。只把运行必需的技能列入 required，增强能力列入 optional。检查单独安装时的降级行为。组合包按用途调整。
3. 在 skills/sugar-go/SKILL.md 加入用户意图、推荐条件和相邻边界。同步 README.md、docs/package-readme.md、docs/guide/04.md 和相关章节。更新 tools/ui.js 的技能、入口和关联项，检查 tools/art/page.html 的数量。用 python tools/build.py 重建手册。
4. 在 tests/test_kit.py 和 tools/site-test.cjs 更新清单与交互测试，补充针对新行为的案例。用 python tools/install.py --skill sugar-example 预览依赖。运行 python tools/check.py --quick，涉及页面时再跑 python tools/check.py --full 和 node tools/site-test.cjs。发布验证按工程指南另行执行。
5. 在源码仓库 `skills-zh/` 同步维护中文阅读对照，包含宿主元数据、说明、模板和两种语言的导航入口。脚本与样例链接到 `skills/` 中唯一的实现。安装与分发只用英文技能。先运行 `python tools/translations.py`，按 `docs/engineering.md` 的双语维护流程复核后再记录变更。
