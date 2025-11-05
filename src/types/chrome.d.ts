// Chrome Extension Types
declare namespace chrome {
  namespace runtime {
    function getURL(path: string): string;
  }
  namespace sidePanel {
    interface OpenOptions {
      windowId?: number;
    }
    function open(options?: OpenOptions): void;
  }
}

