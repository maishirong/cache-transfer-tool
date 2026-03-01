// 监听来自popup的消息
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === 'getCache') {
    // 获取当前域名的所有缓存
    try {
      const cache = getAllCache();
      sendResponse({ success: true, cache: cache });
    } catch (error) {
      console.error('获取缓存失败:', error);
      sendResponse({ success: false, error: error.message });
    }
  } else if (request.action === 'setCache') {
    // 设置缓存到当前域名
    try {
      setAllCache(request.cache);
      sendResponse({ success: true });
    } catch (error) {
      console.error('设置缓存失败:', error);
      sendResponse({ success: false, error: error.message });
    }
  } else if (request.action === 'clearCache') {
    // 清除当前域名的缓存
    try {
      clearAllCache();
      sendResponse({ success: true });
    } catch (error) {
      console.error('清除缓存失败:', error);
      sendResponse({ success: false, error: error.message });
    }
  }
  
  // 返回true表示异步响应
  return true;
});

// 获取所有缓存（LocalStorage, SessionStorage）
function getAllCache() {
  const cache = {
    localStorage: {},
    sessionStorage: {},
    cookies: []
  };
  
  // 获取LocalStorage
  try {
    if (typeof localStorage !== 'undefined') {
      for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);
        if (key) {
          try {
            cache.localStorage[key] = localStorage.getItem(key);
          } catch (e) {
            console.warn(`读取LocalStorage键 ${key} 失败:`, e);
          }
        }
      }
    }
  } catch (error) {
    console.error('获取LocalStorage失败:', error);
  }
  
  // 获取SessionStorage
  try {
    if (typeof sessionStorage !== 'undefined') {
      for (let i = 0; i < sessionStorage.length; i++) {
        const key = sessionStorage.key(i);
        if (key) {
          try {
            cache.sessionStorage[key] = sessionStorage.getItem(key);
          } catch (e) {
            console.warn(`读取SessionStorage键 ${key} 失败:`, e);
          }
        }
      }
    }
  } catch (error) {
    console.error('获取SessionStorage失败:', error);
  }
  
  return cache;
}

// 设置所有缓存
function setAllCache(cache) {
  if (!cache) {
    console.warn('缓存数据为空');
    return;
  }
  
  // 设置LocalStorage
  if (cache.localStorage && typeof cache.localStorage === 'object') {
    try {
      // 先清除现有的localStorage
      if (typeof localStorage !== 'undefined') {
        localStorage.clear();
        
        // 设置新的localStorage
        for (const key in cache.localStorage) {
          if (cache.localStorage.hasOwnProperty(key)) {
            try {
              const value = cache.localStorage[key];
              if (value !== null && value !== undefined) {
                localStorage.setItem(key, value);
              }
            } catch (e) {
              console.warn(`设置LocalStorage键 ${key} 失败:`, e);
            }
          }
        }
        console.log(`设置了 ${Object.keys(cache.localStorage).length} 个LocalStorage项`);
      }
    } catch (error) {
      console.error('设置LocalStorage失败:', error);
    }
  }
  
  // 设置SessionStorage
  if (cache.sessionStorage && typeof cache.sessionStorage === 'object') {
    try {
      // 先清除现有的sessionStorage
      if (typeof sessionStorage !== 'undefined') {
        sessionStorage.clear();
        
        // 设置新的sessionStorage
        for (const key in cache.sessionStorage) {
          if (cache.sessionStorage.hasOwnProperty(key)) {
            try {
              const value = cache.sessionStorage[key];
              if (value !== null && value !== undefined) {
                sessionStorage.setItem(key, value);
              }
            } catch (e) {
              console.warn(`设置SessionStorage键 ${key} 失败:`, e);
            }
          }
        }
        console.log(`设置了 ${Object.keys(cache.sessionStorage).length} 个SessionStorage项`);
      }
    } catch (error) {
      console.error('设置SessionStorage失败:', error);
    }
  }
}

// 清除所有缓存
function clearAllCache() {
  let clearedCount = 0;
  
  // 清除LocalStorage
  try {
    if (typeof localStorage !== 'undefined') {
      clearedCount += localStorage.length;
      localStorage.clear();
      console.log('LocalStorage已清除');
    }
  } catch (error) {
    console.error('清除LocalStorage失败:', error);
  }
  
  // 清除SessionStorage
  try {
    if (typeof sessionStorage !== 'undefined') {
      clearedCount += sessionStorage.length;
      sessionStorage.clear();
      console.log('SessionStorage已清除');
    }
  } catch (error) {
    console.error('清除SessionStorage失败:', error);
  }
  
  console.log(`共清除 ${clearedCount} 个缓存项`);
}

// 页面加载完成后输出日志
console.log('缓存传输工具 - Content Script 已加载');