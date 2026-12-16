# SUGAR 方法论套件

后续开发在本项目进行。当前基线为 [SUGAR 1.1.0](outputs/SUGAR-1.1.0/README.md)，来自[原始对话](codex://threads/01a278dd-bac2-7393-b120-40580fd4c070)。

## 开发入口

- 在 [skills](outputs/SUGAR-1.1.0/skills/) 下维护 sugar、sugar-decide 和 sugar-evolve。用户目录中的已安装技能是独立副本，修改项目不会自动更新安装版。
- [套件目录](outputs/SUGAR-1.1.0/) 同时包含手册、示例、测试和安装工具。[1.0.0](outputs/SUGAR-1.0.0/) 用作历史参考。两个版本的 ZIP 和预览图保存在 [outputs](outputs/)。
- [work](work/) 保留构建脚本、设计稿、演练数据和验证材料。当前网站使用 [work/art](work/art/) 和 [work/ui.js](work/ui.js)，手册正文和目录由构建脚本从 previous.html 提取。

## 本地验证

在项目根目录运行套件测试。

```sh
(cd outputs/SUGAR-1.1.0 && python3 -B -m unittest discover -s tests)
```

以下命令会重建套件中的 SUGAR.html，并与网站入口比较。

```sh
(cd work/art && sh make.sh)
cmp outputs/SUGAR-1.1.0/SUGAR.html SUGAR-site/index.html
```

确认变更后再同步到 [网站入口](SUGAR-site/index.html)。[打包脚本](work/pack.py) 固定使用 1.1.0，执行时会重写校验清单、比对本机安装版并重新生成 ZIP。发布新版本前需调整版本路径。
