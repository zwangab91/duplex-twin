import test from 'node:test'
import assert from 'node:assert/strict'
import {Session} from '../src/transport.js'
import {SpeechTurns} from '../src/avatars.js'
import {LeadWindow} from '../experiments/twin/lead-window.mjs'

// Drive the real v6 role filter, expression controller and PCM gate. The two
// endpoints are spies. A send time is neither speaker output nor a visible frame.
function replay(offset, {input=false, interrupt=false, faceMode='match', voiceOnly=false}={}) {
  let now=0
  const events=[]
  const s=new Session({mode:'openai',renderer:'anam',faceMode,voiceOnly},{caption(){}})
  s.director.now=()=>now
  s.director.setPort({cue:(tag,at,source)=>events.push({kind:tag,ms:now,at,source})})
  const turns=new SpeechTurns({
    audio:()=>events.push({kind:'audio',ms:now}),
    interrupt:()=>events.push({kind:'interrupt',ms:now}),
    end:()=>{}
  },false,s.director)
  const caption=()=>{
    now=offset
    s.captions.ingest({
      type:input?'session.input_transcript.delta':'session.output_transcript.delta',
      delta:'Good news!',start_ms:1000,end_ms:1340
    })
  }
  if(offset<0)caption()
  if(interrupt){now=-200;turns.interrupt()}
  const pcm=new Int16Array(640).fill(1800).buffer // 40 ms at 16 kHz
  for(let i=0;i<8;i++){
    now=i*40
    turns.push(pcm)
    if(now===offset)caption()
  }
  return events
}

test('v6 queues early speech cues strictly under 800 ms and submits audio first',()=>{
  for(const offset of [-900,-800,-799,-400,-1,0,240]){
    const events=replay(offset)
    const cues=events.filter(e=>e.kind!=='audio')
    assert.deepEqual(events[0],{kind:'audio',ms:0})
    assert.deepEqual(cues,offset<=-800?[]:[{
      kind:'happy',ms:Math.max(offset,0),at:offset<0?0:(offset+40)/1000,source:'caption'
    }],String(offset))
  }
})

test('v6 ignores input, cancelled, voice-only and default-mode cues without shifting audio',()=>{
  const expected=replay(-400).filter(e=>e.kind==='audio')
  assert.equal(expected.length,8)
  for(const flags of [{input:true},{interrupt:true},{voiceOnly:true},{faceMode:'default'}]){
    const events=replay(-400,flags)
    assert.deepEqual(events,flags.interrupt?[{kind:'interrupt',ms:-200},...expected]:expected)
  }
})

// Hypothetical values for one capable adapter. No current provider is assumed
// to offer these controls or to meet these deadlines.
const example={supported:true,audibleMs:800,renderMs:80,leadMs:120,toleranceMs:25}

test('one preparation is suggested ahead of predicted playback when there is time',()=>{
  const window=new LeadWindow(), turn=window.open(400)
  assert.equal(window.estimate(turn,500,example),'scheduled')
  assert.equal(window.poll(599),undefined)
  assert.equal(window.poll(600),'prepare')
  assert.equal(window.poll(601),undefined)
  assert.equal(window.estimate(turn,602,{...example,audibleMs:900}),'stale')
  assert.equal(window.poll(700),undefined)
})

test('cancel and early playout invalidate pending decisions and delayed predictions',()=>{
  const window=new LeadWindow(), turn=window.open(400)
  window.estimate(turn,500,example)
  window.close(turn,580)
  assert.equal(window.estimate(turn,590,example),'stale')
  assert.equal(window.poll(600),undefined)
  const next=window.open(610)
  window.estimate(next,620,{...example,audibleMs:900})
  window.close(turn,630)
  assert.equal(window.poll(700),'prepare')
})

test('missing capability, uncertain timing, late forecasts and missed deadlines yield no action',()=>{
  for(const [changes,reason] of [
    [{supported:false},'unsupported'],[{renderMs:null},'unreliable'],
    [{toleranceMs:120},'unreliable'],[{audibleMs:650},'late']
  ]){
    const window=new LeadWindow(), turn=window.open(400)
    window.estimate(turn,450,example)
    assert.equal(window.estimate(turn,500,{...example,...changes}),reason)
    assert.equal(window.poll(600),undefined)
  }
  const window=new LeadWindow(), turn=window.open(400)
  window.estimate(turn,500,example)
  assert.equal(window.poll(626),'expired')
  assert.equal(window.poll(627),undefined)
  assert.throws(()=>window.poll(500),RangeError)
})
