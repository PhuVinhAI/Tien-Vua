import { createBotHandler, type ThinkRequest } from './bot'

const respond = createBotHandler()
self.onmessage = (event: MessageEvent<ThinkRequest>) => self.postMessage(respond(event.data))
