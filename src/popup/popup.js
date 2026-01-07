document.addEventListener('DOMContentLoaded', () => {
  const mediaList = document.getElementById('media-list');
  const scanBtn = document.getElementById('scan-btn');
  let currentTabId = null;

  // 获取当前 Tab ID 并初始化
  chrome.tabs.query({active: true, currentWindow: true}, (tabs) => {
    if (tabs[0]) {
      currentTabId = tabs[0].id;
      loadMediaForTab(currentTabId);
    }
  });

  // 监听来自 background 的消息
  chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
    if (request.action === 'updateMediaList') {
      // 只有当更新的消息属于当前 Tab 时才刷新
      if (currentTabId && request.tabId === currentTabId) {
        loadMediaForTab(currentTabId);
      }
    }
  });

  scanBtn.addEventListener('click', () => {
    if (currentTabId) {
      chrome.tabs.sendMessage(currentTabId, {action: 'scanPage'});
    }
  });

  function loadMediaForTab(tabId) {
    const key = `tab_${tabId}`;
    chrome.storage.local.get([key], (result) => {
      const files = result[key] || [];
      renderList(files);
    });
  }

  function renderList(files) {
    mediaList.innerHTML = '';
    if (files.length === 0) {
      mediaList.innerHTML = '<li class="empty-state">未发现媒体文件<br><small>尝试播放视频或刷新页面</small></li>';
      return;
    }

    files.forEach((file, index) => {
      const li = document.createElement('li');
      li.className = 'media-item';
      
      // 尝试从 URL 获取文件名
      let name = 'Unknown Video';
      try {
        const urlObj = new URL(file.url);
        const pathname = urlObj.pathname;
        const filename = pathname.split('/').pop();
        if (filename) {
            name = decodeURIComponent(filename);
        }
      } catch (e) {}

      // 检测是否为 m3u8
      const isM3U8 = file.url.includes('.m3u8') || 
                     (file.type && (file.type.includes('mpegurl') || file.type.includes('hls')));

      let actionButtons = '';
      if (isM3U8) {
        const safeName = name.replace(/[^a-zA-Z0-9]/g, '_') || 'video';
        // 生成 FFmpeg 命令
        const ffmpegCmd = `ffmpeg -i "${file.url}" -c copy -bsf:a aac_adtstoasc "${safeName}.mp4"`;
        
        actionButtons = `
          <div class="btn-group">
            <button class="action-btn copy-link-btn" data-url="${file.url}">复制链接</button>
            <button class="action-btn copy-ffmpeg-btn" data-cmd='${ffmpegCmd.replace(/'/g, "&apos;")}'>复制 FFmpeg 命令</button>
          </div>
          <div class="tip">流媒体格式，建议使用 VLC 播放或终端下载</div>
        `;
      } else {
        actionButtons = `
          <button class="download-btn" data-url="${file.url}">下载</button>
        `;
      }

      li.innerHTML = `
        <div class="media-info">
          <span class="media-name" title="${file.url}">${name}</span>
          <span class="media-details">${isM3U8 ? 'HLS (m3u8)' : file.type}</span>
        </div>
        ${actionButtons}
      `;
      
      mediaList.appendChild(li);
    });

    // 绑定事件
    bindEvents();
  }

  function bindEvents() {
    // 普通下载
    document.querySelectorAll('.download-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const url = e.target.getAttribute('data-url');
        chrome.downloads.download({ url: url });
      });
    });

    // 复制链接
    document.querySelectorAll('.copy-link-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const url = e.target.getAttribute('data-url');
        copyToClipboard(url, e.target);
      });
    });

    // 复制 FFmpeg 命令
    document.querySelectorAll('.copy-ffmpeg-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const cmd = e.target.getAttribute('data-cmd');
        copyToClipboard(cmd, e.target);
      });
    });
  }

  function copyToClipboard(text, btnElement) {
    navigator.clipboard.writeText(text).then(() => {
      const originalText = btnElement.innerText;
      btnElement.innerText = '已复制!';
      btnElement.classList.add('copied');
      setTimeout(() => {
        btnElement.innerText = originalText;
        btnElement.classList.remove('copied');
      }, 2000);
    }).catch(err => {
      console.error('无法复制: ', err);
    });
  }
});