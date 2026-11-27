// Loads this app's ssr entry through plugin-rsc and reports who evaluated it.
export async function describeSsrEntry() {
  const ssr = await import.meta.viteRsc.loadModule('ssr', 'index')
  return `app ${ssr.appName}, evaluated by ${ssr.evaluatedBy}`
}
