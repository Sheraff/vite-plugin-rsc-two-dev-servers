import path from 'node:path'
import { createServer } from 'vite'
import rsc from '@vitejs/plugin-rsc'

// A Vite dev server with plugin-rsc for the app in `dir`.
function startServer(dir, serverName) {
  const root = path.resolve(import.meta.dirname, dir)
  return createServer({
    root,
    configFile: false,
    logLevel: 'error',
    define: { __SERVER_NAME__: JSON.stringify(serverName) },
    server: { middlewareMode: true, ws: false },
    plugins: [
      rsc({
        serverHandler: false,
        entries: {
          rsc: path.join(root, 'entry.rsc.js'),
          ssr: path.join(root, 'entry.ssr.js'),
          client: path.join(root, 'entry.browser.js'),
        },
      }),
    ],
  })
}

// Runs `import.meta.viteRsc.loadModule('ssr', 'index')` in the server's rsc environment.
async function loadSsrFromRsc(server) {
  const rscEntry = await server.environments.rsc.runner.import('/entry.rsc.js')
  try {
    return await rscEntry.describeSsrEntry()
  } catch (error) {
    return `${error.name}: ${error.message}`
  }
}

const serverA = await startServer('app-a', 'server A')
console.log('server A, alone:          ', await loadSsrFromRsc(serverA))

const serverB = await startServer('app-b', 'server B')
console.log('server A, B started:      ', await loadSsrFromRsc(serverA))
console.log('server B:                 ', await loadSsrFromRsc(serverB))

await serverB.close()
console.log('server A, after B closed: ', await loadSsrFromRsc(serverA))

await serverA.close()
