# 窈淑 YAOSHU 官网

广州市窈淑电子商务有限公司的静态官网，无构建依赖。

## 本地预览

```powershell
python -m http.server 4173
```

打开 `http://localhost:4173/`。

## 内容边界

- 公司主体：广州市窈淑电子商务有限公司
- 公司信息：成立于 2017 年，位于广州天河，经营范围包括互联网商品零售与货物进出口
- 在售产品：Amazon.de 当前由卖家 Yaoshu 销售的两款 SUPRENT 理容修剪套装
- 评分快照：Amazon.de 卖家资料页，查看于 2026 年 12 月，实时数据以平台为准

## 结构

- `index.html`：语义化内容、SEO、Open Graph 与结构化数据
- `styles.css`：浅杏橙视觉系统、深浅主题、响应式布局与统一动效
- `script.js`：主题、菜单、产品切换、流程进度、评分动画与购买问答
- `assets/`：站点图标与产品图

## 发布

推送到 `JiaDuYin/JiaDuYin.github.io` 的 `main` 分支后，GitHub Pages 自动发布到 <https://jiaduyin.github.io/>。
