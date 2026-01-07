// 扫描页面上的 Video 和 Audio 标签
function scanPageMedia() {
  const mediaFiles = [];
  
  // 1. 查找 video 标签
  document.querySelectorAll('video').forEach(video => {
    if (video.src) {
      mediaFiles.push({
        url: video.src,
        type: 'video/mp4', // 猜测
        source: 'dom'
      });
    }
    // 查找 source 子标签
    video.querySelectorAll('source').forEach(source => {
      if (source.src) {
        mediaFiles.push({
          url: source.src,
          type: source.type || 'video/mp4',
          source: 'dom'
        });
      }
    });
  });

  // 2. 查找 audio 标签
  document.querySelectorAll('audio').forEach(audio => {
    if (audio.src) {
      mediaFiles.push({
        url: audio.src,
        type: 'audio/mp3', // 猜测
        source: 'dom'
      });
    }
    audio.querySelectorAll('source').forEach(source => {
      if (source.src) {
        mediaFiles.push({
          url: source.src,
          type: source.type || 'audio/mp3',
          source: 'dom'
        });
      }
    });
  });

  // 发送发现的媒体给 background
  mediaFiles.forEach(media => {
    chrome.runtime.sendMessage({
      action: 'mediaFound',
      data: media
    });
  });
}

// 页面加载完成后自动扫描
window.addEventListener('load', scanPageMedia);

// 监听来自 Popup 的手动扫描请求
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === 'scanPage') {
    scanPageMedia();
  }
});

// 也可以利用 MutationObserver 监听 DOM 变化（针对动态加载的视频）
const observer = new MutationObserver((mutations) => {
  let foundNew = false;
  mutations.forEach(mutation => {
    mutation.addedNodes.forEach(node => {
      if (node.nodeName === 'VIDEO' || node.nodeName === 'AUDIO') {
        foundNew = true;
      }
    });
  });
  if (foundNew) {
    scanPageMedia();
  }
});

observer.observe(document.body, { childList: true, subtree: true });