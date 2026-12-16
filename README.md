# SUGAR 方法论套件

项目只维护 [skills](skills/) 这一套实现。当前版本以 [VERSION](VERSION) 为准。查看[交互手册](SUGAR-site/index.html)或[技能导航对照](docs/skill-navigation.html)。

## 在原目录迭代

- 在 [skills](skills/) 修改三个技能。示例、测试和安装工具分别在 [examples](examples/)、[tests](tests/) 和 [tools](tools/)。项目构建不会覆盖用户已安装的技能。
- 在 [docs/guide](docs/guide/) 修改手册章节。路线、恢复、个人适配和评测题从技能引用生成。排期和实验章节分别取自 [排期指南](docs/schedule/plan-guide.md) 和 [实验指南](docs/lab/lab-guide.md)。
- 在 [tools/art](tools/art/) 和 [tools/ui.js](tools/ui.js) 修改页面。构建会同步生成 outputs 下的 SUGAR.md、SUGAR.html 和校验清单，并同步网站首页。
- 发布时只改 VERSION 中的主版本.次版本.修订号，再运行打包脚本。目录名保持不变。套件 README 标题、手册和网站显示同一版本。实验原始记录中的版本号保留当时的取证信息。

## 验证与打包

在项目根目录运行。Windows 可将 python3 换为 py -3。仅构建手册需要 Markdown 和 Beautiful Soup，使用套件只需要 Python 标准库。

```sh
python3 -m pip install -r tools/requirements.txt
python3 -B tools/build.py
python3 -B -m unittest discover -s tests
python3 -B tools/pack.py
```

打包会自动重建，在临时目录解压并校验文件、运行测试和安装预览。通过后替换本地的 `outputs/SUGAR.zip`，outputs 内只放可再生文件，不提交到 Git。
