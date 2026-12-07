# CHM 手机阅读器

在手机上导入并阅读 `.chm` 帮助文档：真实解压 LZX 数据、按屏幕分页、手写标注、段落改写、书签与全文搜索，全部在本机完成，不上传任何文件。

## 需求对照

| 需求 | 实现 |
| --- | --- |
| 导入 .chm 在手机阅读 | 书架页「＋ 导入 CHM」选择文件；原文件存入本机 IndexedDB，下次直接点开；支持拖拽（桌面） |
| 画笔标注段落 | 阅读设置里开「画笔」，手指/触控笔在页面上写画；笔迹按所属段落保存，换字号重新分页也不会跑位；4 色、笔宽 2–16、撤销、清本页 |
| 支持修改文档 | 「改文档」开启后点任意段落弹出编辑器；修改以补丁形式存本机，段落末尾标「已修改」，可一键导出修订稿 HTML |
| 调节字体大小 | A－ / A＋ 13–32px，另有行距三档、纸白/护眼/夜间三种主题，调整后自动重排并保留当前阅读位置 |
| 显示页数 + 章节目录跳转 | 底部「当前页 / 本章总页数」+ 进度条；左上 ☰ 打开多层目录树，点条目直接跳转 |
| 章末翻页 | 本章最后一页再点「下一页」（或向右滑）自动进入目录里的下一章；在第一页往回翻则回到上一章的最后一页；全书首尾会提示 |
| 书签 | 🔖 面板「＋ 当前位置」记录章节、页码、摘要，点书签回到原处 |
| 运行在 Android | 两种交付：可直接安装的 `CHM-Reader-1.0.0.apk`（WebView 壳，assets 内置，虚拟 https 源保证 IndexedDB 可用）；也可作为 PWA 部署，浏览器打开后「添加到主屏幕」 |

额外：全文搜索（只搜 HTML 页，结果带命中片段并高亮）、阅读进度记忆、夜间模式、章节内跳转链接、CHM 内图片显示、GBK/GB2312 老文档中文不乱码。

## 触屏手势

| 手势 | 效果 |
| --- | --- |
| 左右滑动 | 上一页 / 下一页；到章末继续滑动就进入下一章（第一页往回滑回到上一章末页） |
| 点屏幕左 1/3 / 右 1/3 | 上一页 / 下一页 |
| 点中间的正文 | 不动；点带链接的文字则跳到对应章节 |
| 长按段落 | 弹出「修改段落」编辑框 |
| 画笔模式 | 单指为书写或擦除（笔迹优先），翻页用底部箭头；点设置里再关掉画笔即可恢复滑动 |

手势层用 `touch-action: none` 接管 `#viewport`，触摸走 `touchstart/move/end`、鼠标与触控笔走 `pointer` 事件——WebView 不会再把横向拖动当页面手势吞掉（原来在手机上滑动无反应正是这个原因）。滑动判定：横向位移 ≥ 40px 且大于纵向位移 1.1 倍才翻页，竖向滑动不误触。

## 安装 APK（推荐）

`android/CHM-Reader-1.0.0.apk` 约 97 KB，minSdk 21（Android 5.0+）。

1. 把 APK 传到手机（微信/QQ/数据线/网盘均可），点击安装；首次需允许「安装未知来源应用」。
2. 打开「CHM 阅读器」→「＋ 导入 CHM」→ 在系统文件选择器里选一个 `.chm`。
3. 也可以用「示例」先体验一遍：目录、翻页、画笔、改写、书签、搜索。

数据存在应用自己的浏览器存储里，卸载 App 会一起清空；重要改动请用「导出本书」另存。

## 在安卓手机上以网页方式使用

1. 用手机浏览器打开部署链接（或本机 `dist` 起一个 http 服务后访问局域网地址）。
2. 点「＋ 导入 CHM」→ 在文件管理器中选中任意 `.chm`。
3. 浏览器菜单里选「添加到主屏幕 / 安装应用」，即可像 App 一样全屏打开、离线阅读。

## 目录结构

```
src/            源码
  index.html    界面骨架
  style.css     样式（主题变量 / 分栏排版）
  main.js       交互逻辑（分页、画笔、改写、书签、搜索）
  chm.js        CHM 访问：编码识别、.hhc 目录解析、内嵌资源取用
  extract.js    HTML → 干净段落块（清洗脚本、模板噪声、相对路径）
  db.js         IndexedDB 封装
  sw.js         Service Worker（离线缓存）
  manifest.webmanifest / icon.svg
dist/           构建产物（index.html 单文件，样式脚本已内联）
demo/make-demo.mjs  生成示例 demo.chm
build.mjs       打包脚本  dev-server.mjs  本地静态服务
test.mjs        Playwright 端到端自测（手机视口 390×844）
android/        APK 工程（不走 Gradle，直接用 aapt2 + javac + d8 + apksigner）
  AndroidManifest.xml
  src/com/chmreader/MainActivity.java   WebView 壳：虚拟 https 源 + 文件选择器 + 返回键
  res/          图标与主题  make-icons.mjs 纯 Node 生成 PNG 图标
  build.sh      一条命令产出签名 APK
  jdk-17.0.2/   本地 JDK（仅打包用，可删）
```

## 开发

```bash
npm install
npm run demo     # 生成 demo/demo.chm
npm run build    # 产出 dist/
npm run serve    # http://127.0.0.1:4173
node test.mjs    # 端到端回归（需 npx playwright install chromium）

# 重新打 APK（需要 android/build.sh 里的 SDK 路径 + jdk-17）
bash android/build.sh
```

APK 打包不依赖 Gradle：`aapt2 compile/link` 出资源和壳，`javac -bootclasspath android.jar` 编译，`d8` 生成
`classes.dex`，`zipalign` 对齐，`apksigner` 用项目内固定 `debug.keystore` 签名（密钥固定，升级安装不会签名冲突）。

## 已知限制

- 改写只存本机补丁，不回写到 `.chm` 内部（CHM 是编译产物，重打包收益低且风险高）。
- 分页是「屏幕页」，不是 CHM 原始分页（HTML Help 本身没有页的概念）。
- 单文件上限 80MB；超大 CHM 在低端手机上可能内存紧张。
- 该 CHM 若为 ITSF v1 或非标准压缩，可能无法打开。
- APK 依赖系统 WebView（Android 5+ 自带）；个别机型若停用了 WebView 需要先在设置里恢复。
- 系统文件选择器的「Downloads」分类只列媒体文件，选 `.chm` 时请从侧栏的设备存储进 Download 文件夹。
