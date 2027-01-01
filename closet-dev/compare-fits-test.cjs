'use strict';
const assert=require('node:assert/strict'), C=require('../cmfrt/compare-fits.js');
const mk=(i,t,cat,colors,section='comfrt',brand='',collection='Comfrt')=>({i,t,cat,section,brand,collection,d:Object.fromEntries(colors.map(c=>[c,['https://example.com/p.webp',['S','M','L','XL']]]))});
const catalog=[
 mk(1,'Cloud Zip Hoodie','Hoodies',['Blackberry','Rosewood']),
 mk(2,'Cloud Sweatpants','Sweatpants',['Blackberry','Rosewood']),
 mk(3,'Cloud Straight Leg Sweatpants','Sweatpants',['Blackberry']),
 mk(4,'Cloud Lounge Tee','Shirts & tees',['Blackberry']),
 mk(5,'Cloud Lounge Shorts','Lounge shorts',['Blackberry']),
 mk(6,'Camo Hoodie','Hoodies',['Forest Floor']),
 mk(7,'Camo Sweatpants','Sweatpants',['Forest Floor']),
 mk(8,'Signature Kids Hoodie','Kids',['Black']),
 mk(9,'Signature Sweatpants','Sweatpants',['Black']),
 mk(10,'Signature Hoodie','Hoodies',['Black']),
 mk(11,'Signature Kids Sweatpants','Kids',['Black']),
 mk(12,'Orbit Hoodie','Hoodies',['Black'],'streetwear','b1','Evil Vice'),
 mk(13,'Orbit Sweatpants','Sweatpants',['Black'],'streetwear','b1','Evil Vice'),
 mk(14,'Orbit Sweatpants','Sweatpants',['Black'],'streetwear','b0','Lost Hills'),
 mk(15,'Black Hoodie','Hoodies',['Black'],'streetwear','b1','Evil Vice'),
 mk(16,'Black Joggers','Sweatpants',['Black'],'streetwear','b1','Evil Vice'),
 mk(17,'Luna Lounge Long Sleeve Pant PJ Set','Sleepwear',['Pink']),
 mk(18,'Cloud Zip Kids Hoodie','Kids',['Blackberry']),
 mk(19,'Cloud Kids Sweatpants','Kids',['Blackberry']),
 mk(20,'Cloud Zip Hoodie','Hoodies',['Unspecified']),
 mk(21,'Cloud Sweatpants','Sweatpants',['Unspecified']),
];
const x=(style,color,person,size='XL',qty=1,mode=1)=>({id:'r'+Math.random(),style,color,person,size,qty,mode});
const records=[
 x(1,'Blackberry',1,'XL'),x(1,'Blackberry',1,'L',2),x(2,'Blackberry',1,'L'),
 x(1,'Blackberry',2,'M'),x(2,'Blackberry',2,'S'),
 x(1,'Blackberry',3,'S'),x(3,'Blackberry',3,'S'),
 x(1,'Rosewood',1),x(2,'Rosewood',2),x(2,'Rosewood',1,'L',1,2), // wishlist never completes a set
 x(6,'Forest Floor',1),x(7,'Forest Floor',1),x(6,'Forest Floor',2),
 x(8,'Black',3),x(11,'Black',3),x(10,'Black',1),x(9,'Black',1),
 x(12,'Black',1),x(13,'Black',1),x(14,'Black',2),
 x(15,'Black',1),x(16,'Black',1),
 x(17,'Pink',1),x(17,'Pink',2),
 x(20,'Unspecified',1),x(21,'Unspecified',1)
];
let m=C.build(catalog,records,[1,2]);const find=(f,c)=>m.sets.find(s=>s.family===f&&s.color===c);
assert.equal(find('Cloud','Blackberry').status,'exact');
assert.equal(find('Cloud','Blackberry').members[0].top[0].records.length,2);
assert.equal(find('Cloud','Rosewood').status,'split');
assert.equal(find('Camo','Forest Floor').status,'missing');
assert.equal(find('Camo','Forest Floor').members[1].bottom.length,0);
assert.equal(find('Luna Lounge','Pink').status,'exact');
assert.equal(find('Orbit','Black').brand,'Evil Vice');assert.equal(find('Orbit','Black').members[1].complete,false);
assert(!m.sets.some(s=>s.brand==='Lost Hills'));
assert(!m.sets.some(s=>s.family==='Black'));
assert(!m.sets.some(s=>s.color==='Unspecified'));
assert(!m.sets.some(s=>s.family==='Cloud Lounge'));
assert.equal(m.pieces.find(p=>p.s.i===1&&p.color==='Blackberry').count,2);
assert.equal(m.pieces.find(p=>p.s.i===2&&p.color==='Rosewood').count,1);
m=C.build(catalog,records,[1,2,3]);
assert.equal(find('Cloud','Blackberry').status,'coordinated');
assert.equal(find('Cloud','Blackberry').members.length,3);
m=C.build(catalog,records,[1,3]);assert.equal(find('Signature','Black').status,'coordinated');assert.equal(find('Signature','Black').members[1].complete,true);
assert.equal(C.slot(catalog[17]),'top');assert.equal(C.family(catalog[17],'Blackberry'),'Cloud');
assert.equal(C.family(catalog[3],'Blackberry'),'Cloud Lounge');
assert.equal(C.family(catalog[14],'Black'),'');
assert.equal(C.build(catalog,[x(1,'Blackberry',2,'M',1,2)],[1,2]).sets.length,0);
console.log('PASS: exact and coordinated sets, multi-wearer comparisons, split/missing sets, size quantities, wishlist exclusion, kids/adult matching, distinct collections/brands, bundled PJs, and unidentified color handling.');
