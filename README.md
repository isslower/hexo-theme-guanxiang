# 观象 · hexo-theme-guanxiang

[主题预览](https://gx.dosbat.com/) · [GitHub](https://github.com/isslower/hexo-theme-guanxiang)

适用于 Hexo 8 的中文阅读主题。带有山水与冬雪背景、宣纸和玄夜配色、日期与农历显示、文章列表、本页标题筛选、归档、分类与标签模板。阅读页可切换字号、竖排和沉浸模式。

## 使用

在已有的 Hexo 站点根目录执行

```sh
npm install hexo-renderer-ejs hexo-generator-index
git clone https://github.com/isslower/hexo-theme-guanxiang.git themes/hexo-theme-guanxiang
```

在站点的 _config.yml 中设置

```yaml
theme: hexo-theme-guanxiang
language: zh-CN
```

运行 `npx hexo clean` 和 `npx hexo server`。在站点根目录创建 _config.hexo-theme-guanxiang.yml 可覆盖主题选项。

```yaml
logo: false
landscape: lake
show_calendar: true
repository: false
menu:
  归档: /archives/
```

logo 关闭时显示站点标题。landscape 可选 lake 或 snow。仅添加已有页面的菜单链接，归档页需要站点安装相应生成器。农历使用浏览器 Intl，默认按北京时间选择今天。

## 独立演示

仓库只提供主题框架及界面素材。预览脚本在空白的临时 Hexo 目录内构建，仅复制清单中的模板、样式、交互和品牌素材。使用 Node.js 24，在主题目录执行 `npm install` 和 `npm run preview`，终端会打印预览目录。演示分支 gh-pages 只包含该目录的文件。请在自己的站点管理文章，勿把内容或个人站点构建结果放进主题仓库。
