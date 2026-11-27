# @vitejs/plugin-rsc: with two dev servers in one process, `loadModule` runs in the last server's environment

Plain Vite + `@vitejs/plugin-rsc` (no framework). No browser needed.

```sh
npm install
npm run repro
```

`repro.mjs` starts two middleware-mode dev servers in one process (`app-a`, `app-b`, `rsc({ serverHandler: false })`),
each with its own `define` for `__SERVER_NAME__`. For each server it imports `entry.rsc.js` through that server's
`rsc` runner and calls a function that does:

```js
const ssr = await import.meta.viteRsc.loadModule('ssr', 'index')
return `app ${ssr.appName}, evaluated by ${ssr.evaluatedBy}`
```

`evaluatedBy` is `__SERVER_NAME__`, so it says which server's `ssr` environment evaluated the module.

Expected:

```text
server A, alone:           app a, evaluated by server A
server A, B started:       app a, evaluated by server A
server B:                  app b, evaluated by server B
server A, after B closed:  app a, evaluated by server A
```

Actual (@vitejs/plugin-rsc 0.5.39, vite 8.4.0, react 19.3.1, Node 26.12.1, Linux x64):

```text
server A, alone:           app a, evaluated by server A
server A, B started:       app a, evaluated by server B
server B:                  app b, evaluated by server B
server A, after B closed:  Error: Vite module runner has been closed.
```

Found while testing TanStack Start's RSC support (two dev servers in one test worker).

Reported upstream: https://github.com/vitejs/vite-plugin-react/issues/1589
