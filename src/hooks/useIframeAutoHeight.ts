import { useEffect } from 'react';

/**
 * 当页面作为 iframe 嵌入到主站 availlogic.com 时，
 * 动态测量当前 Body 高度并通过 postMessage 发送给父级窗口以实现无缝自适应撑开。
 */
export function useIframeAutoHeight() {
  useEffect(() => {
    const sendHeight = () => {
      const height = Math.max(
        document.body.scrollHeight,
        document.documentElement.scrollHeight,
        document.body.offsetHeight,
        document.documentElement.offsetHeight
      );

      // 仅当位于 iframe 中时才向父窗口发送高度消息
      if (window.parent && window.parent !== window) {
        window.parent.postMessage({ type: 'AVAILLOGIC_DEMO_RESIZE', height }, '*');
      }
    };

    // 1. 初次挂载与 window 事件监听
    sendHeight();
    window.addEventListener('load', sendHeight);
    window.addEventListener('resize', sendHeight);

    // 2. 监听 DOM 树变动（如交互展开、Tab 切换、数据加载）
    let observer: ResizeObserver | null = null;
    if (typeof ResizeObserver !== 'undefined') {
      observer = new ResizeObserver(sendHeight);
      observer.observe(document.body);
    }

    // 3. 清理监听
    return () => {
      window.removeEventListener('load', sendHeight);
      window.removeEventListener('resize', sendHeight);
      if (observer) {
        observer.disconnect();
      }
    };
  }, []);
}
