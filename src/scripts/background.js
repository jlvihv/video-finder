// 存储结构: { "tab_123": [media1, media2, ...] }

// 辅助函数：获取 Tab 对应的 Storage Key
const getTabKey = (tabId) => `tab_${tabId}`;

// 监听来自 Content Script 的消息
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === 'mediaFound' && sender.tab) {
    addMedia(sender.tab.id, request.data);
  }
});

// 监听网络请求 (Web Request API)
const videoExtensions = ['.mp4', '.webm', '.ogg', '.mov', '.avi', '.mkv', '.flv', '.m3u8', '.ts'];
const audioExtensions = ['.mp3', '.wav', '.aac', '.flac'];

chrome.webRequest.onHeadersReceived.addListener(
  (details) => {
    // 忽略非 Tab 的请求 (-1)
    if (details.tabId === -1) return;

    const url = details.url;
    // 简单的 Content-Type 检查
    const contentTypeHeader = details.responseHeaders.find(h => h.name.toLowerCase() === 'content-type');
    const type = contentTypeHeader ? contentTypeHeader.value : '';
    
    const isMedia = type.startsWith('video/') || type.startsWith('audio/') || 
                    videoExtensions.some(ext => url.toLowerCase().includes(ext)) ||
                    audioExtensions.some(ext => url.toLowerCase().includes(ext));

    if (isMedia) {
       addMedia(details.tabId, {
         url: url,
         type: type || 'unknown',
         source: 'network'
       });
    }
  },
  { urls: ["<all_urls>"] },
  ["responseHeaders"]
);

// 核心逻辑：添加媒体文件
function addMedia(tabId, media) {
  const key = getTabKey(tabId);
  
  chrome.storage.local.get([key], (result) => {
    let files = result[key] || [];
    
    // 去重
    const exists = files.some(f => f.url === media.url);
    if (!exists) {
      files.push(media);
      chrome.storage.local.set({ [key]: files });
      
      // 仅通知相关 Tab 可能会比较复杂（Popup 不一定在同一个 Context），
      // 这里广播消息，Popup 自己判断是否需要更新
      chrome.runtime.sendMessage({ 
        action: 'updateMediaList', 
        tabId: tabId 
      }).catch(() => {
        // 忽略错误（Popup 可能未打开）
      });
    }
  });
}

// Tab 更新时清理旧数据
chrome.tabs.onUpdated.addListener((tabId, changeInfo, tab) => {
  if (changeInfo.status === 'loading') {
    const key = getTabKey(tabId);
    chrome.storage.local.remove(key);
  }
});

// Tab 关闭时清理数据
chrome.tabs.onRemoved.addListener((tabId, removeInfo) => {
  const key = getTabKey(tabId);
  chrome.storage.local.remove(key);
});
