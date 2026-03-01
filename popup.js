// 获取DOM元素
const copyCacheBtn = document.getElementById('copyCache');
const pasteCacheBtn = document.getElementById('pasteCache');
const clearCacheBtn = document.getElementById('clearCache');
const statusDiv = document.getElementById('status');
const currentDomainSpan = document.getElementById('currentDomain');

// 设置按钮加载状态
function setButtonLoading(button, loading) {
  if (loading) {
    button.disabled = true;
    button.innerHTML = '<div class="spinner"></div> 处理中...';
  } else {
    button.disabled = false;
    // 恢复原始内容
    if (button.id === 'copyCache') {
      button.innerHTML = `
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <rect x="9" y="9" width="13" height="13" rx="2" ry="2"/>
          <path d="M5 15H4a2 2 0 01-2-2V4a2 2 0 012-2h9a2 2 0 012 2v1"/>
        </svg>
        复制缓存
      `;
    } else if (button.id === 'pasteCache') {
      button.innerHTML = `
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <path d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10"/>
        </svg>
        粘贴缓存
      `;
    } else if (button.id === 'clearCache') {
      button.innerHTML = `
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <polyline points="3 6 5 6 21 6"/>
          <path d="M19 6v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6m3 0V4a2 2 0 012-2h4a2 2 0 012 2v2"/>
        </svg>
        清除缓存
      `;
    }
  }
}

// 显示状态信息
function showStatus(message, type) {
  statusDiv.textContent = message;
  statusDiv.className = 'status ' + type;
  statusDiv.style.display = 'block';
  
  // 5秒后自动隐藏
  setTimeout(() => {
    statusDiv.style.display = 'none';
  }, 5000);
}

// 获取当前域名
async function getCurrentDomain() {
  try {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    if (tab && tab.url) {
      const url = new URL(tab.url);
      currentDomainSpan.textContent = url.hostname;
      return url.hostname;
    }
  } catch (error) {
    console.error('获取当前域名失败:', error);
    currentDomainSpan.textContent = '无法获取';
  }
  return null;
}

// 复制缓存按钮点击事件
copyCacheBtn.addEventListener('click', async () => {
  setButtonLoading(copyCacheBtn, true);
  
  try {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    
    if (!tab) {
      showStatus('无法获取当前标签页', 'error');
      setButtonLoading(copyCacheBtn, false);
      return;
    }
    
    // 检查是否是特殊页面
    if (tab.url.startsWith('chrome://') || tab.url.startsWith('edge://') || tab.url.startsWith('about:')) {
      showStatus('无法在此页面使用扩展功能', 'error');
      setButtonLoading(copyCacheBtn, false);
      return;
    }
    
    // 向content script发送消息以获取缓存
    chrome.tabs.sendMessage(tab.id, { action: 'getCache' }, async (response) => {
      if (chrome.runtime.lastError) {
        // 如果content script未加载，尝试注入
        try {
          await chrome.scripting.executeScript({
            target: { tabId: tab.id },
            files: ['content.js']
          });
          
          // 再次尝试发送消息
          setTimeout(() => {
            chrome.tabs.sendMessage(tab.id, { action: 'getCache' }, (retryResponse) => {
              if (chrome.runtime.lastError) {
                showStatus('请刷新页面后重试', 'error');
                setButtonLoading(copyCacheBtn, false);
                return;
              }
              handleCopyResponse(retryResponse, tab);
            });
          }, 100);
        } catch (error) {
          showStatus('请刷新页面后重试', 'error');
          setButtonLoading(copyCacheBtn, false);
        }
        return;
      }
      
      handleCopyResponse(response, tab);
    });
  } catch (error) {
    showStatus('发生错误: ' + error.message, 'error');
    setButtonLoading(copyCacheBtn, false);
  }
});

// 处理复制响应
async function handleCopyResponse(response, tab) {
  if (response && response.success) {
    // 获取cookies
    try {
      const cookies = await chrome.cookies.getAll({ url: tab.url });
      response.cache.cookies = cookies;
    } catch (error) {
      console.error('获取cookies失败:', error);
      response.cache.cookies = [];
    }
    
    // 保存缓存到chrome.storage
    chrome.storage.local.set({
      copiedCache: response.cache,
      sourceDomain: tab.url,
      copyTime: new Date().toISOString()
    }, () => {
      const localCount = Object.keys(response.cache.localStorage || {}).length;
      const sessionCount = Object.keys(response.cache.sessionStorage || {}).length;
      const cookieCount = response.cache.cookies ? response.cache.cookies.length : 0;
      const totalCount = localCount + sessionCount + cookieCount;
      
      showStatus(`✓ 成功复制 ${totalCount} 个缓存项\n现在可以切换到目标页面点击「粘贴缓存」\nLocalStorage: ${localCount} | SessionStorage: ${sessionCount} | Cookies: ${cookieCount}`, 'success');
      setButtonLoading(copyCacheBtn, false);
    });
  } else {
    showStatus('复制缓存失败: ' + (response?.error || '未知错误'), 'error');
    setButtonLoading(copyCacheBtn, false);
  }
}

// 粘贴缓存按钮点击事件（修改为直接粘贴到当前页面）
pasteCacheBtn.addEventListener('click', async () => {
  setButtonLoading(pasteCacheBtn, true);
  
  try {
    // 从chrome.storage获取复制的缓存
    chrome.storage.local.get(['copiedCache', 'sourceDomain'], async (result) => {
      if (!result.copiedCache) {
        showStatus('请先在源页面复制缓存', 'error');
        setButtonLoading(pasteCacheBtn, false);
        return;
      }
      
      const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
      
      if (!tab) {
        showStatus('无法获取当前标签页', 'error');
        setButtonLoading(pasteCacheBtn, false);
        return;
      }
      
      // 检查是否是特殊页面
      if (tab.url.startsWith('chrome://') || tab.url.startsWith('edge://') || tab.url.startsWith('about:')) {
        showStatus('无法在此页面使用扩展功能', 'error');
        setButtonLoading(pasteCacheBtn, false);
        return;
      }
      
      // 获取当前域名
      const currentUrl = new URL(tab.url);
      const currentDomain = currentUrl.hostname;
      
      // 获取源域名
      let sourceDomain = '未知';
      if (result.sourceDomain) {
        try {
          sourceDomain = new URL(result.sourceDomain).hostname;
        } catch (e) {
          sourceDomain = '未知';
        }
      }
      
      // 发送消息设置缓存
      sendPasteMessage(tab.id, result.copiedCache, currentDomain, sourceDomain);
    });
  } catch (error) {
    showStatus('发生错误: ' + error.message, 'error');
    setButtonLoading(pasteCacheBtn, false);
  }
});

// 发送粘贴消息
function sendPasteMessage(tabId, cache, currentDomain, sourceDomain) {
  chrome.tabs.sendMessage(tabId, { 
    action: 'setCache', 
    cache: cache 
  }, async (response) => {
    if (chrome.runtime.lastError) {
      // 尝试注入content script
      try {
        await chrome.scripting.executeScript({
          target: { tabId: tabId },
          files: ['content.js']
        });
        
        setTimeout(() => {
          chrome.tabs.sendMessage(tabId, { 
            action: 'setCache', 
            cache: cache 
          }, (retryResponse) => {
            if (chrome.runtime.lastError) {
              showStatus('请等待页面完全加载后重试', 'error');
              setButtonLoading(pasteCacheBtn, false);
              return;
            }
            handlePasteResponse(retryResponse, cache, currentDomain, sourceDomain);
          });
        }, 500);
      } catch (error) {
        showStatus('页面不支持此操作', 'error');
        setButtonLoading(pasteCacheBtn, false);
      }
      return;
    }
    
    handlePasteResponse(response, cache, currentDomain, sourceDomain);
  });
}

// 处理粘贴响应
async function handlePasteResponse(response, cache, currentDomain, sourceDomain) {
  if (response && response.success) {
    // 设置cookies
    if (cache.cookies && cache.cookies.length > 0) {
      try {
        const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
        if (tab) {
          for (const cookie of cache.cookies) {
            try {
              const cookieData = {
                url: tab.url,
                name: cookie.name,
                value: cookie.value,
                path: cookie.path || '/',
                secure: cookie.secure || false,
                httpOnly: cookie.httpOnly || false,
                sameSite: cookie.sameSite || 'lax'
              };
              
              if (cookie.expirationDate && !cookie.session) {
                cookieData.expirationDate = cookie.expirationDate;
              }
              
              await chrome.cookies.set(cookieData);
            } catch (cookieError) {
              console.error(`设置cookie ${cookie.name} 失败:`, cookieError);
            }
          }
        }
      } catch (error) {
        console.error('设置cookies失败:', error);
      }
    }
    
    const localCount = Object.keys(cache.localStorage || {}).length;
    const sessionCount = Object.keys(cache.sessionStorage || {}).length;
    const cookieCount = cache.cookies ? cache.cookies.length : 0;
    const totalCount = localCount + sessionCount + cookieCount;
    
    showStatus(`✓ 成功写入 ${totalCount} 个缓存项\n从 ${sourceDomain} → ${currentDomain}\nLocalStorage: ${localCount} | SessionStorage: ${sessionCount} | Cookies: ${cookieCount}`, 'success');
    setButtonLoading(pasteCacheBtn, false);
  } else {
    showStatus('写入缓存失败: ' + (response?.error || '未知错误'), 'error');
    setButtonLoading(pasteCacheBtn, false);
  }
}

// 清除缓存按钮点击事件
clearCacheBtn.addEventListener('click', async () => {
  setButtonLoading(clearCacheBtn, true);
  
  try {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    
    if (!tab) {
      showStatus('无法获取当前标签页', 'error');
      setButtonLoading(clearCacheBtn, false);
      return;
    }
    
    // 检查是否是特殊页面
    if (tab.url.startsWith('chrome://') || tab.url.startsWith('edge://') || tab.url.startsWith('about:')) {
      showStatus('无法在此页面使用扩展功能', 'error');
      setButtonLoading(clearCacheBtn, false);
      return;
    }
    
    // 清除cookies
    try {
      const cookies = await chrome.cookies.getAll({ url: tab.url });
      for (const cookie of cookies) {
        await chrome.cookies.remove({
          url: tab.url,
          name: cookie.name
        });
      }
    } catch (error) {
      console.error('清除cookies失败:', error);
    }
    
    // 向content script发送消息以清除缓存
    chrome.tabs.sendMessage(tab.id, { action: 'clearCache' }, (response) => {
      if (chrome.runtime.lastError) {
        showStatus('请刷新页面后重试', 'error');
        setButtonLoading(clearCacheBtn, false);
        return;
      }
      
      if (response && response.success) {
        showStatus('✓ 成功清除所有缓存', 'success');
      } else {
        showStatus('清除缓存失败: ' + (response?.error || '未知错误'), 'error');
      }
      setButtonLoading(clearCacheBtn, false);
    });
  } catch (error) {
    showStatus('发生错误: ' + error.message, 'error');
    setButtonLoading(clearCacheBtn, false);
  }
});

// 初始化
document.addEventListener('DOMContentLoaded', async () => {
  await getCurrentDomain();
  
  // 检查是否有已复制的缓存
  chrome.storage.local.get(['copiedCache', 'sourceDomain', 'copyTime'], (result) => {
    if (result.copiedCache && result.sourceDomain) {
      try {
        const sourceDomain = new URL(result.sourceDomain).hostname;
        const copyTime = result.copyTime ? new Date(result.copyTime).toLocaleString('zh-CN') : '未知';
        const localCount = Object.keys(result.copiedCache.localStorage || {}).length;
        const sessionCount = Object.keys(result.copiedCache.sessionStorage || {}).length;
        const cookieCount = result.copiedCache.cookies ? result.copiedCache.cookies.length : 0;
        const totalCount = localCount + sessionCount + cookieCount;
        
        showStatus(`📋 已复制 ${totalCount} 个缓存项\n来源: ${sourceDomain}\n时间: ${copyTime}\n可以直接粘贴到当前页面`, 'info');
      } catch (e) {
        console.error('显示缓存信息失败:', e);
      }
    }
  });
});