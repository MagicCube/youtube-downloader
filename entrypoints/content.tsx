import { Extension } from '@/components/extension';
import { createRoot, Root } from 'react-dom/client';

const CONTAINER_ID = 'yt-download-root';
const MOUNT_POINT_SELECTOR = 'ytd-masthead #end #buttons';
let __root: Root | null = null;

function mount() {
  if (document.querySelector(`#${CONTAINER_ID}`)) return;

  const buttonsContainer = document.querySelector(
    MOUNT_POINT_SELECTOR
  ) as HTMLElement;

  if (!buttonsContainer) return;

  const container = document.createElement('div');
  container.id = CONTAINER_ID;
  container.className = 'style-scope ytd-masthead';

  buttonsContainer.prepend(container);

  if (__root) __root.unmount();
  __root = createRoot(container);
  __root.render(<Extension />);
}

export async function waitForElement(selector: string) {
  return new Promise((resolve) => {
    if (document.querySelector(selector)) {
      resolve(true);
    } else {
      const observer = new MutationObserver(() => {
        if (document.querySelector(selector)) {
          resolve(true);
          observer.disconnect();
        }
      });
      observer.observe(document, {
        childList: true,
        subtree: true,
      });
    }
  });
}

export default defineContentScript({
  matches: ['*://*.youtube.com/*', 'http://localhost:4000/*'],

  async main() {
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', mount);
    } else {
      setTimeout(mount, 1000);
    }
    document.addEventListener('yt-navigate-finish', () => {
      setTimeout(mount, 100);
    });
  },
});
