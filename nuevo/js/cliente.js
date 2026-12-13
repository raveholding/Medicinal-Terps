/* Medicinal Terps: todo lo que se guarda en el navegador lleva su propio prefijo, para no mezclarse nunca con otra organización del mismo sitio. */
(function(g){"use strict";var P="mtong:";
function envolver(st){if(!st)return;var o=Object.getPrototypeOf(st),gi=o.getItem,si=o.setItem,ri=o.removeItem,ky=o.key;
 o.getItem=function(k){return gi.call(this,P+k)};o.setItem=function(k,v){return si.call(this,P+k,v)};o.removeItem=function(k){return ri.call(this,P+k)};
 o.clear=function(){var b=[];for(var i=0;i<this.length;i++){var k=ky.call(this,i);if(k&&k.indexOf(P)===0)b.push(k)}b.forEach(function(k){ri.call(this,k)},this)};
 o.key=function(i){var b=[];for(var j=0;j<this.length;j++){var k=ky.call(this,j);if(k&&k.indexOf(P)===0)b.push(k.slice(P.length))}return b[i]==null?null:b[i]}}
try{envolver(g.localStorage)}catch(e){}
try{var I=g.indexedDB;if(I){var op=I.open.bind(I),de=I.deleteDatabase.bind(I);I.open=function(n,v){return v===undefined?op(P+n):op(P+n,v)};I.deleteDatabase=function(n){return de(P+n)}}}catch(e){}
g.VB_CLIENTE={"id": "mtong", "nombre": "Medicinal Terps", "prefijo": "mtong:"};})(window);
