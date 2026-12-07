// relics.js — 삼국지 보물(유물). 공훈으로 구매하거나 보스에서 얻으며(원정마다 초기화), 슬롯 수만큼 장착한다.
// 효과 e: atk/hp 전체 증가율, fatk/fhp 병종별, hero 영웅 공격·체력, heal 웨이브 사이 추가 회복, gold 골드 증가율, rr 재굴림 +n
(()=>{
const R=[
 ['qinggang','청강검','C','검병 공격 +15%',{fatk:{3:.15}}],['chitu','적토마','C','기병 공격 +15%',{fatk:{1:.15}}],['qinglong','청룡언월도','C','극병 공격 +15%',{fatk:{2:.15}}],
 ['zhangba','장팔사모','C','창병 공격 +15%',{fatk:{5:.15}}],['zhuge','제갈연노','C','연노병 공격 +15%',{fatk:{4:.15}}],['tiegong','철태궁','C','궁병 공격 +15%',{fatk:{6:.15}}],
 ['tiejia','철갑','C','전체 체력 +6%',{hp:.06}],['junyang','군량 수레','C','골드 +10%',{gold:.1}],
 ['yitian','의천검','R','전체 공격 +8%',{atk:.08}],['qinggangjia','청강갑','R','전체 체력 +10%',{hp:.1}],['sunzi','손자병법','R','재굴림 +1회',{rr:1}],
 ['baiyu','백우선','R','웨이브 사이 회복 +20%',{heal:.2}],['dunjia','둔갑천서','R','영웅 공격·체력 +15%',{hero:.15}],
 ['yuxi','옥새','L','골드 +30%, 전체 공격 +5%',{gold:.3,atk:.05}],['heshi','화씨벽','L','영웅 공격·체력 +30%',{hero:.3}],
 ['wuhu','오호기','L','전체 공격 +12%, 체력 +8%',{atk:.12,hp:.08}],['taiping','태평요술','L','재굴림 +1회, 영웅 +15%',{rr:1,hero:.15}]];
window.RELICS=R.map(a=>({id:a[0],n:a[1],g:a[2],d:a[3],e:a[4]}));
window.RELIC_BY=Object.fromEntries(RELICS.map(r=>[r.id,r]));
window.GRADE={C:{n:'일반',col:'#8a7a62',hi:'#b4a484'},R:{n:'희귀',col:'#3a6aa8',hi:'#6a9ad8'},L:{n:'전설',col:'#b8782a',hi:'#f0b850'}};
// 장착 효과 합산
window.relicMods=function(){const m={atk:0,hp:0,fatk:{},fhp:{},hero:0,heal:0,gold:0,rr:0};
 for(const id of(save.equip||[])){const r=RELIC_BY[id];if(!r)continue;const e=r.e;for(const k of['atk','hp','hero','heal','gold','rr'])if(e[k])m[k]+=e[k];
  for(const k of['fatk','fhp'])if(e[k])for(const f in e[k])m[k][f]=(m[k][f]||0)+e[k][f]}return m};
// 등급 가중치로 하나 뽑기(boss=true면 희귀·전설 비중↑). exclude: 제외할 id 목록
window.rollRelic=function(boss,exclude){const W=boss?{C:40,R:42,L:18}:{C:62,R:30,L:8};const pool=RELICS.filter(r=>!(exclude||[]).includes(r.id));if(!pool.length)return null;
 let tot=0;for(const r of pool)tot+=W[r.g]/RELICS.filter(x=>x.g==r.g&&!(exclude||[]).includes(x.id)).length;let x=Math.random()*tot;
 for(const r of pool){x-=W[r.g]/RELICS.filter(y=>y.g==r.g&&!(exclude||[]).includes(y.id)).length;if(x<0)return r}return pool[0]};
})();
