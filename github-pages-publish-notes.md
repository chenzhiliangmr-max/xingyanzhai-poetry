# 醒砚斋吟草 GitHub Pages 发布记录

## 成品链接

- GitHub 仓库：https://github.com/chenzhiliangmr-max/xingyanzhai-poetry
- 在线网站：https://chenzhiliangmr-max.github.io/xingyanzhai-poetry/
- 本地目录：`C:\Users\Administrator\Documents\醒砚斋吟草`

## 发布方式

本网站采用完整静态仓库发布，不是单个 HTML 手动上传。

原因：

- 网站包含 `index.html`、`styles.css`、`app.js`
- 诗集数据在 `data/poems.json`
- 背景图在 `assets/hero-ink.png`
- 古典音乐在 `assets/music/`
- 短视频在 `dist/`

因此使用 GitHub Pages + GitHub Actions 自动部署更稳妥。

## 已完成步骤

1. 本地创建静态网站文件。
2. 添加 GitHub Pages 自动部署配置：
   - `.github/workflows/pages.yml`
   - `.nojekyll`
3. 将本地 Git 分支设为 `main`。
4. 创建初始提交：
   - `Initial poetry website`
5. 添加远程仓库：
   - `https://github.com/chenzhiliangmr-max/xingyanzhai-poetry.git`
6. 推送到 GitHub：
   - `git push -u origin main`
7. 在 GitHub 仓库中设置：
   - `Settings` -> `Pages`
   - `Source`: `GitHub Actions`
8. 推送空提交触发首次部署：
   - `Trigger GitHub Pages deploy`
9. 检查在线链接，返回 `200 OK`，确认发布成功。

## 后续更新网站

以后修改网站后，在本地执行：

```bash
npm test
git add .
git commit -m "Update poetry website"
git push
```

推送后 GitHub Actions 会自动重新部署，通常等待 1 到 3 分钟即可刷新在线网站。

## 注意事项

- 不需要点击 GitHub Pages 页面里的 `Configure`，因为仓库已经有 `.github/workflows/pages.yml`。
- 如果 Pages 一开始显示 404，可以推送一个新提交触发部署。
- 在线链接固定为：

```text
https://chenzhiliangmr-max.github.io/xingyanzhai-poetry/
```

- 如修改音乐或视频，注意文件较大，推送会比普通网页慢。
