import test from 'node:test';
import assert from 'node:assert/strict';
import {seasonalSnowTarget,seasonalSnowMask,installSeasonalGround} from '../src/v4SeasonalGround.js';
test('regional snow stays season/elevation-specific and never recolors tropical wetlands as snow',()=>{
 for(const id of ['florida','brazil','louisiana','texas','australian-outback'])assert.equal(seasonalSnowTarget({id,site:0},{season:'Winter',precipitation:'Snow'}),0);
 assert.ok(seasonalSnowTarget({id:'alaska',site:2},{season:'Winter'})>seasonalSnowTarget({id:'new-zealand',site:0},{season:'Winter'}));
 assert.equal(seasonalSnowTarget({id:'alaska',site:2},{season:'Summer'}),0);
 assert.ok(seasonalSnowTarget({id:'himalayas',site:5},{season:'Summer'})>0);
 assert.ok(seasonalSnowTarget({id:'canada',site:2},{season:'Spring'})<seasonalSnowTarget({id:'canada',site:2},{season:'Winter'}));
});
test('actual terrain slope, irregular position, cover amount affect deterministic snow mask',()=>{
 const site={x:0,z:0,y:0,up:1,phase:1,relief:4};
 assert.equal(seasonalSnowMask(site,0),0);
 assert.equal(seasonalSnowMask({...site,up:.35},1),0);
 assert.ok(seasonalSnowMask(site,.9)>.8);
 const masks=Array.from({length:125},(_,i)=>seasonalSnowMask({...site,x:i%10,z:Math.floor(i/10)*3},.33));
 assert.ok(new Set(masks).size>8);
 assert.deepEqual(masks,Array.from({length:125},(_,i)=>seasonalSnowMask({...site,x:i%10,z:Math.floor(i/10)*3},.33)));
 const fake={onBeforeCompile(){}};const snow=installSeasonalGround(fake,{id:'canada',site:0,relief:3});snow.apply({season:'Winter'},1);
 const first=snow.amount.value;snow.apply({season:'Summer'},.25);assert.equal(snow.amount.value,first*.75);
});
