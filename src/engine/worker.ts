/** The engine's worker: ranking runs here so input never janks (CLAUDE.md §4). */
import { createService, type Message, type Reply } from './service';

const scope = self as unknown as {
  onmessage: ((event: MessageEvent<Message>) => void) | null;
  postMessage(reply: Reply): void;
};
const service = createService();
scope.onmessage = (event) => {
  scope.postMessage(service.handle(event.data));
};
