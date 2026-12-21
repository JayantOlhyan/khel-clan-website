import test from 'node:test'
import assert from 'node:assert/strict'
const map=new Map()
Object.defineProperty(globalThis,'localStorage',{value:{getItem:k=>map.get(k)??null,setItem:(k,v)=>map.set(k,v),removeItem:k=>map.delete(k)},configurable:true})
const {calendar,epoch,day,useClub,participation,spots,change,reset,toggle,storageKey}=await import('../src/club/model.ts')
const s=useClub.getState(),[g]=s.games
test('game IDs resolve to distinct sports and fixtures',()=>{
assert.equal(new Set(s.games.map(x=>x.id)).size,s.games.length)
assert.equal(s.games.find(x=>x.id==='2').sport,'Cricket')
assert.ok(s.games.every(x=>epoch(x)>Date.now()&&spots(x,s)>=0))
})
test('join then leave restores capacity',()=>{
const joined={...s,...participation(s,g)}
assert.equal(spots(g,joined),spots(g,s)-1)
assert.deepEqual(participation(joined,g).joined,[])
})
test('a full match only allows a waitlist entry',()=>{
const full=s.games.find(m=>spots(m,s)===0)
const waiting={...s,...participation(s,full)}
assert.equal(spots(full,waiting),0)
assert.deepEqual(waiting.waiting,[full.id])
assert.deepEqual(participation(waiting,full).waiting,[])
})
test('no joining cancelled, started or own matches',()=>{
assert.equal(participation(s,g,epoch(g)),null)
assert.equal(participation(s,{...g,cancelled:true}),null)
assert.equal(participation(s,{...g,host:'You'}),null)
})
test('IST day boundary and export in UTC with escaped text',()=>{
assert.equal(day(0,Date.parse('2026-12-20T18:30:00Z')),'2026-12-21')
const out=calendar({...g,title:'Test\nLOCATION:Bad',start:'2027-01-01T00:00',duration:90})
assert.ok(out.includes('DTSTART:20261231T183000Z'))
assert.ok(out.includes('DTEND:20261231T200000Z'))
assert.ok(!out.includes('\nLOCATION:Bad'))
})
test('save, edit, rehydrate, and reset browser data',async()=>{
useClub.setState({saved:toggle([],g.id)})
change({...g,fee:41},'Edited')
assert.equal(JSON.parse(map.get(storageKey)).state.games[0].fee,41)
await useClub.persist.rehydrate()
assert.deepEqual(useClub.getState().saved,[g.id])
assert.equal(useClub.getState().games.length,s.games.length)
reset()
assert.equal(map.has(storageKey),false)
assert.deepEqual(useClub.getState().saved,[])
})
