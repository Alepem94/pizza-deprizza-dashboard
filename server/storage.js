import { readFile, writeFile, mkdir, rename } from 'node:fs/promises'
import { createHash, randomUUID } from 'node:crypto'
import { emptyDocument } from './content.js'
const local = () => process.env.NODE_ENV !== 'production' && process.env.LOCAL_STORAGE === 'true' && !process.env.VERCEL
export async function redis(command) {
  const url = process.env.UPSTASH_REDIS_REST_URL
  const token = process.env.UPSTASH_REDIS_REST_TOKEN
  if (!url || !token) throw Object.assign(new Error('Falta conectar el almacenamiento compartido. Configura Upstash Redis.'),{status:503})
  const r = await fetch(url,{method:'POST',headers:{Authorization:`Bearer ${token}`,'Content-Type':'application/json'},body:JSON.stringify(command),signal:AbortSignal.timeout(10000)})
  if (!r.ok) throw new Error('No se pudo acceder al almacenamiento')
  const data=await r.json()
  if(data.error) throw new Error('Error de almacenamiento')
  return data.result
}
const prefix = () => process.env.CONTENT_NAMESPACE || 'pizza-deprizza:v1'
const path = month => new URL(`../.local-data/${month}.json`,import.meta.url)
export async function loadDocument(month) {
  if(local()) {
    try { return JSON.parse(await readFile(path(month),'utf8')) }
    catch(e) { if(e.code==='ENOENT') return emptyDocument(); throw e }
  }
  const value = await redis(['GET',`${prefix()}:notes:${month}`])
  return value ? JSON.parse(value) : emptyDocument()
}
let queue = Promise.resolve()
export async function saveDocument(month,doc) {
  const next={...doc,version:doc.version+1,updatedAt:new Date().toISOString()}
  if(local()) {
    const operation=queue.then(async()=>{
      const old=await loadDocument(month)
      if(old.version!==doc.version) return false
      await mkdir(new URL('../.local-data/',import.meta.url),{recursive:true})
      const tmp=new URL(`../.local-data/${month}-${randomUUID()}.tmp`,import.meta.url)
      await writeFile(tmp,JSON.stringify(next)); await rename(tmp,path(month)); return true
    })
    queue=operation.catch(()=>{})
    if(!await operation) return null
  } else {
    const script="local old=redis.call('GET',KEYS[1]); local v=0; if old then v=cjson.decode(old).version end; if v~=tonumber(ARGV[1]) then return 0 end; redis.call('SET',KEYS[1],ARGV[2]); return 1"
    if(!await redis(['EVAL',script,1,`${prefix()}:notes:${month}`,doc.version,JSON.stringify(next)])) return null
  }
  return next
}
const attempts=new Map()
export async function checkLoginLimit(ip) {
  const id=createHash('sha256').update(ip).digest('hex').slice(0,24)
  if(local()) {
    const now=Date.now(); let a=attempts.get(id)
    if(!a || a.until<now) {a={count:0,until:now+900000}; attempts.set(id,a)}
    return ++a.count<=10
  }
  const script="local n=redis.call('INCR',KEYS[1]); if n==1 then redis.call('EXPIRE',KEYS[1],900) end; return n"
  return await redis(['EVAL',script,1,`${prefix()}:login:${id}`])<=10
}
