import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { renderHook } from '@testing-library/react';
import { useIframeAutoHeight } from '../../src/hooks/useIframeAutoHeight';

describe('useIframeAutoHeight Hook', () => {
  const originalParent = window.parent;
  let mockPostMessage: ReturnType<typeof vi.fn>;

  beforeEach(() => {
    mockPostMessage = vi.fn();
  });

  afterEach(() => {
    vi.restoreAllMocks();
    Object.defineProperty(window, 'parent', {
      value: originalParent,
      writable: true,
      configurable: true,
    });
  });

  it('should send postMessage with AVAILLOGIC_DEMO_RESIZE type and document height when embedded in an iframe', () => {
    const fakeParent = {
      postMessage: mockPostMessage,
    };

    Object.defineProperty(window, 'parent', {
      value: fakeParent,
      writable: true,
      configurable: true,
    });

    renderHook(() => useIframeAutoHeight());

    expect(mockPostMessage).toHaveBeenCalledWith(
      expect.objectContaining({
        type: 'AVAILLOGIC_DEMO_RESIZE',
        height: expect.any(Number),
      }),
      '*'
    );
  });

  it('should NOT send postMessage when not embedded in an iframe (window.parent === window)', () => {
    // window.parent === window by default in jsdom/browser
    const postMessageSpy = vi.spyOn(window, 'postMessage');

    renderHook(() => useIframeAutoHeight());

    expect(postMessageSpy).not.toHaveBeenCalled();
  });

  it('should listen to load and resize events and trigger postMessage when window events fire', () => {
    const fakeParent = {
      postMessage: mockPostMessage,
    };

    Object.defineProperty(window, 'parent', {
      value: fakeParent,
      writable: true,
      configurable: true,
    });

    renderHook(() => useIframeAutoHeight());

    mockPostMessage.mockClear();

    window.dispatchEvent(new Event('resize'));
    expect(mockPostMessage).toHaveBeenCalledTimes(1);

    mockPostMessage.mockClear();

    window.dispatchEvent(new Event('load'));
    expect(mockPostMessage).toHaveBeenCalledTimes(1);
  });

  it('should observe document.body with ResizeObserver if available and disconnect on unmount', () => {
    const fakeParent = {
      postMessage: mockPostMessage,
    };

    Object.defineProperty(window, 'parent', {
      value: fakeParent,
      writable: true,
      configurable: true,
    });

    const mockObserve = vi.fn();
    const mockDisconnect = vi.fn();

    class MockResizeObserver {
      observe = mockObserve;
      unobserve = vi.fn();
      disconnect = mockDisconnect;
      constructor() {
        // Mock constructor
      }
    }

    vi.stubGlobal('ResizeObserver', MockResizeObserver);

    const { unmount } = renderHook(() => useIframeAutoHeight());

    expect(mockObserve).toHaveBeenCalledWith(document.body);

    unmount();

    expect(mockDisconnect).toHaveBeenCalled();
  });
});
