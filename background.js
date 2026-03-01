// 后台服务脚本
console.log('缓存传输工具 - Background Service Worker 已启动');

// 监听安装事件
chrome.runtime.onInstalled.addListener((details) => {
  if (details.reason === 'install') {
    console.log('扩展已安装');
    // 初始化存储
    chrome.storage.local.set({
      copiedCache: null,
      sourceDomain: null,
      copyTime: null,
      lastTargetDomain: ''
    });
  } else if (details.reason === 'update') {
    console.log('扩展已更新');
  }
});

// 监听来自content script的消息
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === 'getCookies') {
    // 获取当前标签页的所有cookies
    getCookies(sender.tab).then(cookies => {
      sendResponse({ cookies: cookies });
    }).catch(error => {
      console.error('获取Cookies失败:', error);
      sendResponse({ cookies: [], error: error.message });
    });
    return true; // 异步响应
  } else if (request.action === 'setCookies') {
    // 设置cookies
    setCookies(request.cookies, sender.tab).then(() => {
      sendResponse({ success: true });
    }).catch(error => {
      console.error('设置Cookies失败:', error);
      sendResponse({ success: false, error: error.message });
    });
    return true; // 异步响应
  } else if (request.action === 'clearCookies') {
    // 清除cookies
    clearCookies(sender.tab).then(() => {
      sendResponse({ success: true });
    }).catch(error => {
      console.error('清除Cookies失败:', error);
      sendResponse({ success: false, error: error.message });
    });
    return true; // 异步响应
  }
});

// 获取指定标签页的所有cookies
async function getCookies(tab) {
  try {
    if (!tab || !tab.url) {
      console.warn('无法获取标签页URL');
      return [];
    }
    
    // 检查是否是特殊页面
    if (tab.url.startsWith('chrome://') || tab.url.startsWith('edge://') || 
        tab.url.startsWith('about:') || tab.url.startsWith('file://')) {
      console.log('特殊页面不支持cookie操作');
      return [];
    }
    
    const url = new URL(tab.url);
    
    // 获取该URL下的所有cookies
    const cookies = await chrome.cookies.getAll({
      url: tab.url
    });
    
    console.log(`获取到 ${cookies.length} 个cookies`);
    return cookies;
  } catch (error) {
    console.error('获取Cookies失败:', error);
    return [];
  }
}

// 设置cookies到指定标签页
async function setCookies(cookies, tab) {
  if (!cookies || cookies.length === 0) {
    console.log('没有cookies需要设置');
    return;
  }
  
  try {
    if (!tab || !tab.url) {
      throw new Error('无法获取当前标签页URL');
    }
    
    // 检查是否是特殊页面
    if (tab.url.startsWith('chrome://') || tab.url.startsWith('edge://') || 
        tab.url.startsWith('about:') || tab.url.startsWith('file://')) {
      console.log('特殊页面不支持cookie操作');
      return;
    }
    
    const url = new URL(tab.url);
    let successCount = 0;
    let failCount = 0;
    
    // 为每个cookie设置到当前域名
    for (const cookie of cookies) {
      try {
        // 构建cookie数据
        const cookieData = {
          url: tab.url,
          name: cookie.name,
          value: cookie.value,
          path: cookie.path || '/',
          secure: cookie.secure || false,
          httpOnly: cookie.httpOnly || false,
          sameSite: cookie.sameSite || 'lax'
        };
        
        // 如果cookie有domain，使用当前页面的域名
        if (cookie.domain) {
          // 移除domain中的点前缀
          let domain = cookie.domain;
          if (domain.startsWith('.')) {
            domain = domain.substring(1);
          }
          // 如果domain与当前域名不匹配，使用当前域名
          if (!url.hostname.includes(domain) && !domain.includes(url.hostname)) {
            cookieData.domain = url.hostname;
          } else {
            cookieData.domain = domain;
          }
        }
        
        // 如果cookie有过期时间且不是会话cookie，则设置
        if (cookie.expirationDate && !cookie.session) {
          cookieData.expirationDate = cookie.expirationDate;
        }
        
        await chrome.cookies.set(cookieData);
        successCount++;
      } catch (error) {
        failCount++;
        console.warn(`设置Cookie ${cookie.name} 失败:`, error.message);
        // 继续设置其他cookies
      }
    }
    
    console.log(`Cookies设置完成: 成功 ${successCount} 个, 失败 ${failCount} 个`);
  } catch (error) {
    console.error('设置Cookies失败:', error);
    throw error;
  }
}

// 清除指定标签页的所有cookies
async function clearCookies(tab) {
  try {
    if (!tab || !tab.url) {
      throw new Error('无法获取当前标签页URL');
    }
    
    // 检查是否是特殊页面
    if (tab.url.startsWith('chrome://') || tab.url.startsWith('edge://') || 
        tab.url.startsWith('about:') || tab.url.startsWith('file://')) {
      console.log('特殊页面不支持cookie操作');
      return;
    }
    
    // 获取该URL下的所有cookies
    const cookies = await chrome.cookies.getAll({
      url: tab.url
    });
    
    let deletedCount = 0;
    
    // 删除每个cookie
    for (const cookie of cookies) {
      try {
        const removeDetails = {
          url: tab.url,
          name: cookie.name
        };
        
        // 如果cookie有特定的path，需要包含它
        if (cookie.path) {
          removeDetails.url = tab.url.replace(/\/$/, '') + cookie.path;
        }
        
        await chrome.cookies.remove(removeDetails);
        deletedCount++;
      } catch (error) {
        console.warn(`删除Cookie ${cookie.name} 失败:`, error.message);
      }
    }
    
    console.log(`已删除 ${deletedCount} 个cookies`);
  } catch (error) {
    console.error('清除Cookies失败:', error);
    throw error;
  }
}

// 监听标签页更新事件
chrome.tabs.onUpdated.addListener((tabId, changeInfo, tab) => {
  if (changeInfo.status === 'complete' && tab.url) {
    console.log(`标签页 ${tabId} 加载完成: ${tab.url}`);
  }
});

// 监听标签页激活事件
chrome.tabs.onActivated.addListener((activeInfo) => {
  console.log(`标签页 ${activeInfo.tabId} 被激活`);
});