# PQC 芯片学院

面向电子工程本科毕业水平的后量子密码（PQC）芯片课程网站。课程分三级：入门、进阶、高级，共 19 个模块，另有毕业项目，内含 14 个在浏览器里直接运行的实验工具和 17 张原创图解。全程以 PQC-IP（ML-KEM / ML-DSA 加速器）为贯穿案例。

**在线试用：** https://jayjieliang.github.io/pqc-chip-academy/

作者：Jay Liang · 联系邮箱：jayliang.san@gmail.com

## 本地打开

这是纯静态网页，不需要构建。直接用浏览器打开 `index.html` 即可，也可以在本目录运行 `python3 -m http.server` 后访问 http://localhost:8000 。

## 文件

| 文件 | 内容 |
|---|---|
| `index.html` | 页面框架与样式 |
| `data-l1.js` `data-l2.js` `data-l3.js` | 三级课程的模块内容与毕业项目 |
| `data-meta.js` | 级别、标准、资料、学科、岗位路径、术语表 |
| `figs.js` | 原创 SVG 图解 |
| `tools.js` | 实验工具（NTT、Keccak、LWE、CPA、TVLA 等） |
| `board.js` | 留言板（公开版通过邮件把留言发给作者） |
| `app.js` | 路由、搜索、术语弹窗、学习进度 |

学习进度只保存在访问者自己的浏览器里。
