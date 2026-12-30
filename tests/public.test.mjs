import {test} from 'node:test'
import assert from 'node:assert/strict'
import {check} from '../scripts/check-public.mjs'
test('forced private files, secret values, changed PDFs and embedded media fail the publication check',()=>{
  for(const name of ['profiles/alex.json','media/x.mp4','derived/x.npy','other/weights.bin','training/net.pt','data/voice.flac','sub/.env.local','key.pem','research/Nuplex-Feasibility.pdf','runs/today.json'])
    assert.ok(check(name,Buffer.from('example')),name)
  for(const value of ['sk-proj-'+'X'.repeat(40),'https://example.invalid/?X-Goog-Signature='+'0'.repeat(50),'data:audio/wav;base64,'+'a'.repeat(155)])
    assert.ok(check('notes.md',Buffer.from(value)))
  assert.ok(check('.env.example',Buffer.from('KEY=example')))
  assert.equal(check('.env.example',Buffer.from('KEY=\n')),null)
  assert.equal(check('tests/probe.mjs',Buffer.from('export const t=1')),null)
})

import {verify,marker} from '../scripts/check-cloud.mjs'
test('the cloud check needs the exact marker and an explicit list permission denial',()=>{
  const vars={TWIN_DEV_BUCKET:'demo-dev',TWIN_RESTRICTED_BUCKET:'demo-restricted'}
  const ok={status:0,stdout:marker}
  const deny={status:1,stderr:'HTTP 403 Forbidden. storage.objects.list denied'}
  const mock=(a,b)=>args=>args[1]==='cat'?a:b
  assert.match(verify(vars,mock(ok,deny)),/denied/)
  for(const response of [ok,{status:1,stderr:'403 billing disabled'},{status:1,stderr:'404'},{status:null,error:Error('timeout')}]){
    assert.throws(()=>verify(vars,mock(ok,response)))
  }
  assert.throws(()=>verify(vars,mock({status:0,stdout:'unexpected'},deny)))
  assert.throws(()=>verify({...vars,TWIN_DEV_BUCKET:'../broken'},mock(ok,deny)))
  assert.throws(()=>verify({...vars,TWIN_DEV_BUCKET:'demo-restricted'},mock(ok,deny)))
})
