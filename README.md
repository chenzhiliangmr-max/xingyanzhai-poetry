# 醒砚斋吟草在线诗集

这是一个可直接发布到 GitHub Pages 的静态诗集网站。

## 在线发布方式

1. 在 GitHub 新建仓库，例如：`xingyanzhai-poetry`。
2. 把本文件夹推送到仓库的 `main` 分支。
3. 打开仓库 `Settings` → `Pages`。
4. `Source` 选择 `GitHub Actions`。
5. 等待 Actions 部署完成，即可访问：

```text
https://你的GitHub用户名.github.io/仓库名/
```

如果仓库名为 `用户名.github.io`，访问地址就是：

```text
https://你的GitHub用户名.github.io/
```

## 本地预览

```bash
npm run serve
```

## 校验

```bash
npm test
```
