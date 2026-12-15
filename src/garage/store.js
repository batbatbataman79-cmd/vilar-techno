// One transaction per change, including the comparison with the rendered snapshot.
let connection
export class Conflict extends Error {}
function open() {
  return (connection ??= new Promise((resolve, reject) => {
    const req = indexedDB.open("vilar-garage-v2", 1)
    req.onupgradeneeded = () => req.result.createObjectStore("accounts")
    req.onerror = () => reject(req.error)
    req.onsuccess = () => resolve(req.result)
  }))
}
async function transact(key, update, createOnly = false) {
  const db = await open()
  return new Promise((resolve, reject) => {
    const tx = db.transaction("accounts", update ? "readwrite" : "readonly")
    const store = tx.objectStore("accounts"),
      req = store.get(key)
    let result
    req.onsuccess = () => {
      try {
        result = req.result
        if (update) {
          if (createOnly && result) return
          result = update(result)

          if (result) {
            result.revision = crypto.randomUUID()
            store.put(result, key)
          } else store.delete(key)
        }
      } catch (error) {
        tx.abort()
        reject(error)
      }
    }
    tx.onabort = () => reject(tx.error)
    tx.oncomplete = () => resolve(result)
  })
}
export const load = (key) => transact(key)
export const initialize = (key, seed) => transact(key, () => seed, true)
export const save = (key, revision, change) =>
  transact(key, (data) => {
    if (!data || data.revision !== revision) throw new Conflict()
    const next = change(data)
    return next === null ? null : next?.user ? next : data
  })
