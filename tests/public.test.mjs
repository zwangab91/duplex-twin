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
