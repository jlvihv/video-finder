# Video Finder Chrome Extension

这是一个 Chrome 浏览器插件，用于嗅探当前页面上的视频和音频文件，并提供下载功能。

## 功能

- **自动嗅探**：
  - 扫描页面 DOM 中的 `<video>` 和 `<audio>` 标签。
  - 监听网络请求，捕获 `.mp4`, `.m3u8`, `.flv` 等流媒体文件。
- **独立会话**：不同标签页的数据相互隔离，互不干扰。
- **一键下载**：提供直接下载链接（对于 m3u8 等流媒体文件，下载的是播放列表文件）。

## 安装方法

1. 打开 Chrome 浏览器，进入扩展程序管理页面：`chrome://extensions/`。
2. 打开右上角的 **"开发者模式" (Developer mode)** 开关。
3. 点击左上角的 **"加载已解压的扩展程序" (Load unpacked)**。
4. 选择本项目所在的文件夹：
   `/Users/vihv/Code/project/video-finder`
5. 安装完成后，浏览器工具栏会出现插件图标。

## 使用说明

1. 打开包含视频的网页（如视频网站）。
2. 如果视频列表为空，请尝试**播放视频**或**刷新页面**，以便插件捕获网络请求。
3. 点击插件图标，即可查看嗅探到的媒体文件列表。
4. 点击 "下载" 按钮即可下载文件。

## 项目结构

- `manifest.json`: 插件配置文件 (Manifest V3)。
- `src/popup`: 弹出窗口的 UI 代码。
- `src/scripts`: 后台逻辑 (background) 和页面注入脚本 (content script)。
- `src/icons`: 插件图标。
