const { TestEnvironment } = require('jest-environment-jsdom')

const webGlobals = [
  'fetch', 'Request', 'Response', 'Headers', 'FormData', 'TextEncoder', 'TextDecoder',
  'ReadableStream', 'WritableStream', 'TransformStream', 'BroadcastChannel',
  'AbortController', 'AbortSignal', 'URL', 'MessagePort', 'structuredClone',
]

module.exports = class BrowserEnvironment extends TestEnvironment {
  constructor(config, context) {
    super(config, context)
    for (const name of webGlobals) {
      this.global[name] = globalThis[name]
    }
  }
}
