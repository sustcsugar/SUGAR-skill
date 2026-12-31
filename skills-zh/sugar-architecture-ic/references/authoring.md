# 自动布局与端口

顶层必填 version 取 3、title、modules、connections。六维配置见 [统一 IR](unified.md)。layout.columns 为每行最多模块数，默认 1。按结构层次排布，行内按输入顺序等宽，末行占满。横向流水线选单行，阵列设列数，分层存储用单列。full 为 true 独占一行。bus 自动占满一行，竖向互联可用普通多端口模块配 alignPorts 和左右端口。

## 模块

必填 id（全图唯一，字母开头，可使用数字、下划线和短横线）、type、label。类型选 compute、memory、control、interface、external、bus、group。可选 detail 放短参数，width、height 为最小尺寸。group 必须嵌套 modules，可独立指定 columns。叶模块 repeat 大于 1 时按序展开，组的重复需要分别写出不同 ID。子模块 ID 全局可见。组边界端口独立于内部连线，不隐含内部实现。

## 连接

ports 数组中每项定义局部唯一 id、side（top/bottom/left/right）及 direction（in/out/io），可选 count、width（位）、protocol、role（initiator/target）。声明顺序决定同边端口顺序。bus 或 alignPorts 为 true 的模块在对端投影落入边界时沿长边对齐抽头。

connections 的 from、to 使用 module.port。repeat 和 count 大于 1 时必须使用从零开始的索引，例如 core[2].mem、fabric.up[2]。core[*].mem 到 fabric.up[*] 按展开顺序逐项配对，长度必须相等。每个端口限一条连接。直接广播、多驱动与内部回环不支持，不能凭空加入互联模块。kind 为 data（实线单箭头）、control（虚线单箭头）或 interface（双箭头，两端均需 io）。label 可标注已确认协议或位宽。无连接可用空数组。

## 编辑

edits 以展开后模块 ID 为键。dx、dy 为相对自动位置的整数偏移，label 覆盖显示名称，tint 按模块类型名选择颜色，不改变实际类型。组的移动作用于子树。上下左右键微调 1 单位，Shift 加方向键移动 8 单位。一次拖动松开后重新编译。主题和调整保存在下载副本中，刷新原文件不会自动恢复。

## 离线编辑

打开新编译的 HTML，点“Edit”。空图默认进入编辑。可按 symbol ID、英文名或原有中文名搜索组件，拖到画布空白区域或单击追加在图下方。扩展画布增加右侧和下方空间。拖入的模块位于顶层，AMBA 主干默认横跨画面，选中后可改宽度。

手动连线先选数据、控制或双向接口，再依次选择两个圆形端口。绿点为输入，蓝点为输出或双向。只显示未连接端口。宏模块在没有空闲端口的边上提供新增双向端口。Esc 退出。点击已有连接后，拖动蓝点调整一个正交途经点，点“Auto Route”（自动布线）清除。路径冲突或穿框时会拒绝修改，先扩大间距。

选中组件或线后点击删除或按 Delete。删除组件会连带删除子树和关联边，撤销可恢复。新建空图也可以撤销。“Export”（导出）菜单中的“Save IR”（保存 IR）用于重新编译，“Save HTML As”（另存 HTML）下载完整离线副本，原文件不会被覆盖。

首次增删、接线、改线或改总线宽度后，IR 展开 repeat 与通配符。canvas 保存 width 和 height，每个模块 box 保存相对于父框的 x、y、w、h，连接可带绝对坐标 via 对象（x 和 y）。此时布局固定，移动节点不会自动移动途经点。若要回到全自动排版，同时移除 canvas、所有 box、via 和不需要的 edits。

## 旋转与镜像

模块和 edits 中可设置 `"rotation": 90, "mirror": "horizontal"`。rotation 为顺时针绝对角度，可取 0、90、180、270、360，360 保留数值但与 0 同向。mirror 为 none、horizontal（左右翻转）或 vertical（上下翻转）。先旋转再按父容器的坐标轴镜像。容器的方向作用于整个子树。端口在原始方向声明，布线使用变换后的实际边和锚点，文字避免倒置和反写。

编辑时点击组件，选择角度与镜像，立即生效。自动布局可能重排。固定画布以原中心为准，靠近左上边界时向内调整。box 的 w、h 是未旋转的本地尺寸，x、y 指旋转后包围框在父坐标系内的左上角。若调整造成重叠、越界或无合法路径，可先移开邻居、扩大空间或恢复自动布线。图鉴顶部的方向选项应用于预览、复制 IR 和下载 SVG。
