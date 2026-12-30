// Read only the Git index. Report paths and rule names, never matched values.
import {execFileSync} from 'node:child_process'
import {createHash} from 'node:crypto'
import {fileURLToPath} from 'node:url'
import {resolve} from 'node:path'
const publicReports = new Map([
  ['research/Nuplex-Feasibility.pdf','1f356f82950bee1f57ae0dfedea5a9f66634c79613006b6c8d4174b72a831075'],
  ['research/When-a-Face-Matters.pdf','8a102dfdcbd4fe76242d9d953a1a2af92e9737adda0ca5768bd9701c52a83dff']
])
const privateName = /(^|\/)(?:\.env(?:\..*)?|\.openai|\.vercel|secrets?|credentials?|recordings?|portraits?|profiles?|consent|agreements?|private|datasets?|models?|embeddings?|weights|checkpoints?|runs|exports?|traces?|raw|evaluation-results|artifacts?|dist|node_modules)(?:\/|$)|(?:service[-_]account|credentials?|secrets?)\.(?:json|yaml|txt)$|\.(?:wav|ogg|m4a|mp3|flac|aac|opus|mov|mkv|webm|mp4|png|jpe?g|gif|webp|heic|pem|key|p12|pfx|jwt|token|pt|pth|onnx|ckpt|safetensors|npy|npz|pkl|bin|parquet|jsonl|ndjson|sqlite\w*|csv|tsv|db|har|log|zip|gz|tar|tfstate.*|tfvars.*|pdf)$/i
const credential = /\b(?:sk-(?:proj-|svcacct-)?[\w-]{24,}|sk_(?:test|live)_\w{16,}|gh[pousr]_\w{25,}|github_pat_\w{30,}|AIza[\w-]{35}|AKIA[A-Z0-9]{16})|-----BEGIN [A-Z ]*PRIVATE KEY-----|[?&](?:X-Goog-Signature|X-Amz-Signature|access_token)=[\w%-]{10,}|"type"\s*:\s*"service_account"|data:(?:audio|video|image)\/[-+.\w]+;base64,[a-z\d+/]{128}/i
export function check(path,bytes) {
  if(publicReports.has(path))
    return createHash('sha256').update(bytes).digest('hex')===publicReports.get(path)?null:'changed report'
  if(path!=='.env.example' && privateName.test(path))return 'private path or file type'
  if(bytes.includes(0))return 'unexpected binary'
  const text=bytes.toString('utf8')
  if(path==='.env.example' && text.split(/\r?\n/).some(l=>l.trim()&&!/^\s*(?:#.*|DUPLEX_PORT=4173|[A-Z0-9_]+=\s*)$/.test(l)))return 'populated environment template'
  if(credential.test(text))return 'possible credential or inline media'
  return null
}
if(process.argv[1] && resolve(process.argv[1])===fileURLToPath(import.meta.url)){
  process.chdir(fileURLToPath(new URL('..',import.meta.url)))
  const git=(...a)=>execFileSync('git',a,{maxBuffer:16*1024*1024})
  const files=git('ls-files','--stage','-z').toString().split('\0').filter(Boolean)
  if(!files.length)throw Error('No tracked files')
  const ids=files.map(f=>f.split(' ')[1])
  const blobs=execFileSync('git',['cat-file','--batch'],{input:ids.join('\n')+'\n',maxBuffer:64*1024*1024})
  let pos=0,errors=0
  for(const f of files){
    const path=f.slice(f.indexOf('\t')+1)
    const end=blobs.indexOf(10,pos)
    const [,type,size]=blobs.subarray(pos,end).toString().split(' ')
    if(type!=='blob'||!Number.isSafeInteger(+size))throw Error('Unexpected object in index')
    const bytes=blobs.subarray(end+1,end+1+Number(size))
    pos=end+2+Number(size)
    const reason=/^100(644|755) /.test(f)?check(path,bytes):'symlink or unsupported file mode'
    if(reason){console.error(JSON.stringify(path),reason);errors++}
  }
  if(errors)process.exitCode=1
  else console.log('Checked '+files.length+' staged and tracked files.')
}
