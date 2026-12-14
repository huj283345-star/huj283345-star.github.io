// Motifs are small reliefs drawn on a shared 48-unit printing block.
// Coordinates are local so a new plate can reuse objects without reusing a scene.
const ink='#0a1931',gold='#edc57e',pale='#fff0be',silver='#b9dce3',blue='#396893',wine='#c9654e',dark='#172e50'
const p=(d,f='none',s=gold,w=1.45)=>'<path d="'+d+'" fill="'+f+'" stroke="'+s+'" stroke-width="'+w+'"/>'
const c=(x,y,r,f=gold,s='none',w=1)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+f+'" stroke="'+s+'" stroke-width="'+w+'"/>'
const g=(content,x=0,y=0,k=1,a=0)=>'<g transform="translate('+x+' '+y+') scale('+k+') rotate('+a+' 24 24)">'+content+'</g>'
const line=(d,col=ink,w=1.4)=>p(d,'none',col,w)
const black=d=>p(d,ink)
const dot=(x,y,r=1.2)=>c(x,y,r,ink)
const face=dot(19,22,1.35)+dot(28,22,1.35)+line('M21 26q3 4 6 0')
const shine=p('M24 2Q25 22 42 24Q25 26 24 46Q22 26 6 24Q22 22 24 2',pale,'none')
const strips=(n,x,y,w,h,step,color=ink)=>Array.from({length:n},(_,i)=>line('M'+(x+step*i)+' '+y+'l'+w+' '+h,color,1.1)).join('')
const pane=p('M11 6h26v35H11z',gold)+line('M24 6v35M11 22h26',ink,2)+p('M7 42h34M9 4h30')
const wheel=c(23,24,18,dark,gold,2)+c(23,24,14,ink,silver)+[0,45,90,135].map(a=>g(p('M23 9v30'),0,0,1,a)).join('')+c(23,24,4,gold,ink)
const lantern=p('M10 15 24 4 38 15 34 33H14Z',blue)+p('M13 17h22l-3 14H16z',pale)+line('M24 17v15M17 17l3 15M31 17l-3 15')+p('M7 15h34M14 34h20M19 37h10M24 38v7M24 5V2')
const bottle=p('M19 4h10v12c0 5 7 6 7 12v13q0 3-12 3t-12-3V28c0-6 7-7 7-12Z',blue)+p('M17 4h14v4H17ZM13 26h22v12H13Z',gold)+p('M17 23l5-6',silver,silver)+g(shine,17,25,.29).replaceAll(pale,ink)
const star=p('M24 3 30 16 45 19 34 29 37 44 24 36 10 44 13 29 3 18 18 16Z',gold,pale)+face
const moon=p('M29 4A20 20 0 1 0 44 32Q18 34 29 4Z',gold,pale)+line('M10 22q2 3 5 0m4-1q3 2 5-1M15 27q3 4 6 0')+g(shine,27,5,.38)
const speech=p('M4 21Q4 6 24 6T44 21Q44 36 21 35L10 43l2-11Q4 29 4 21Z',dark,silver)
const book=p('M3 10q10-3 21 4 11-7 21-4v29q-10-2-21 3-11-5-21-3z',gold)+line('M24 14v28M7 16l12 2m-12 4 12 2m-12 4 9 2M29 18l11-2m-11 8 11-2m-11 8 9-2')+p('M33 12V3l3 3 3-4v9',wine)
const hat=p('M12 12q12-6 24 0l-2 19H14Z',dark)+p('M13 25q11 5 22 0v6q-12 5-22 0z',wine)+p('M4 29q19 9 40 0Q42 45 5 35Z',blue)+p('M16 14q8-3 15-1')
const box=p('M4 17l21-8 19 8v19l-19 6-21-6z',ink)+p('M4 17l21 7 19-7M25 24v18M4 23l21 7 19-7M10 20v17M38 20v17')+c(18,29,4,gold)+dot(18,29)
const cup=p('M33 19Q49 15 41 28L31 32M4 38Q22 44 42 38',ink)+p('M6 17h30Q36 37 22 37T6 17Z',silver)+p('M6 17Q21 12 36 17Q21 22 6 17Z',ink)+line('M9 22q3 9 9 11',blue,2)+p('M15 13c-4-4 5-5 1-10m8 10c5-4-3-5 0-9')
const cat=black('M10 17 8 4 19 11Q24 9 29 11L40 4 38 17Q47 35 24 40Q1 35 10 17Z')+p('M12 20q7-3 9 4-7 3-9-4m24 0q-7-3-9 4 7 3 9-4',pale)+p('M21 28h6l-3 2zM15 31 3 28m13 6L5 36m28-5 12-3m-13 6 11 2')
const note=p('M14 35V12L38 6v24M14 18l24-6',gold)+c(9,35,6,gold)+c(33,30,6,gold)
const chimney=p('M3 36 24 18l21 18M30 21V7h10v22M28 7h14M9 32v11h30V32',dark)+g(pane,12,23,.5)+p('M3 42h42')
const comet=p('M15 23Q33 19 43 3 42 25 22 39',blue,silver)+p('M19 29q15-7 19-16M22 33l15-10')+c(14,33,10,gold,pale,2)+g(face,-1,18,.62)
const glass=p('M7 6h34L26 25v14l10 4H12l10-4V25Z',dark,silver)+p('M14 12h20L24 23z',wine)+c(31,9,3,gold)
const saturn=c(24,24,13,gold,pale)+line('M12 19q8 5 23-4M14 30q10 5 22-4',wine,2)+p('M11 23Q-4 35 11 33q17-2 32-15 4-6-7-2M4 33q8 7 40-11','none',silver,2)
const signs={
 moon,star,shine,saturn,lamp:lantern,hat,book,cat,box,cup,comet,wheel,bottle,glass,note,house:chimney,window:pane,
 full:c(24,24,19,gold,pale)+face+line('M9 21Q10 10 24 8',pale),
 red:c(24,24,18,wine,gold)+line('M9 21Q10 10 24 8',gold)+face,
 guitar:g(p('M21 23V5h6v18Q37 24 32 29C47 45 2 45 16 29Q11 24 21 23Z',gold)+c(24,29,4,ink)+line('M24 4v21M19 35h10M17 10h14M17 6h14'),0,0,1,35),
 clock:c(24,25,18,pale,gold,2)+[0,30,60,90,120,150].map(a=>g(line('M24 9v3M24 38v3'),0,0,1,a)).join('')+line('M24 13v12l9 5',ink,2)+dot(24,25,2)+c(24,4,3),
 stone:p('M5 30 11 16 24 9 40 14 45 29 32 38 12 38z',blue,silver)+p('M6 30 22 23 24 10M22 23l11 14m-11-14 18-9'),
 mint:p('M24 40Q-2 33 7 7Q31 10 24 40M24 40Q18 21 41 12Q45 36 24 40','#589786')+line('M10 12l14 28 14-23M9 21l7 2 1-7m18 10-4 2'),
 car:p('M3 32v-9l10-2 4-10h15l5 12 8 2v9H3z',wine)+p('M17 21h16l-4-8H20Z',silver)+c(12,34,6,ink,gold,2)+c(37,34,6,ink,gold,2)+c(12,34,2)+c(37,34,2),
 harp:g(p('M4 14h40v18H4z',gold)+p('M6 19h36v8H6z',dark,ink)+strips(8,9,19,0,8,4.2,gold)+line('M8 30h32'),0,0,1,-20),
 tin:p('M11 11v26q11 8 26 0V11Z',blue)+p('M11 11q11-9 26 0-12 9-26 0Z',silver)+p('M11 19q13 6 26 0M11 31q14 6 26 0')+line('M16 16v20',silver),
 smoke:p('M8 42q23-8 12-16S16 11 23 9Q32 3 35 12T26 18M15 44q19-3 13-13t6-12q10-3 6-13','none',silver,2),
 cig:g(p('M3 20h42v9H3z',pale)+p('M35 20h10v9H35z',wine)+line('M15 20v9M12 20v9'),0,0,1,-23),
 flute:g(p('M3 21h42v6H3Z',gold)+strips(7,9,22,0,4,4.5),0,0,1,-34),
 riddle:speech+p('M18 17q1-6 7-5t4 7l-5 4v2','none',pale,2.5)+c(24,30,1.6),
 hush:speech+c(15,21,2)+c(24,21,2)+c(33,21,2),
 split:p('M26 5A18 18 0 1 0 19 41l5-13-6-4zM33 6 25 23l6 3-6 15Q55 30 33 6',gold,pale),
 leaves:p('M16 34Q0 18 24 5q22 21 1 30z','#6f999a')+p('M21 43 25 12m-1 15 8-6m-8 1-6-6'),
 flash:p('M24 2 27 18 40 6 33 19 47 18 33 25 45 37 28 30 25 46 20 30 6 40 14 26 2 20 18 18Z',wine,pale),
 letter:p('M3 11h42v27H3Z',pale)+line('M4 12l20 16 20-16M4 37l14-14m26 14L30 23')+c(24,27,4,wine,ink),
 scissors:c(9,33,6,ink,gold,2)+c(24,38,6,ink,gold,2)+p('M13 28 39 6 22 24 24 32M23 32 21 7 18 25Z',silver)+dot(21,23,2),
 powder:c(24,24,15,ink,gold,3)+[0,60,120,180,240,300].map((a,i)=>g(c(26,4,i%2+1)+c(29,12,1.4),0,0,1,a)).join(''),
 door:p('M7 43V5h33v38Z',blue)+p('M8 5l21 7v32L8 42Z',ink)+c(24,29,2)+p('M4 44h40'),
 puff:c(24,22,17,wine,pale)+p('M21 39l3-6 4 6zM24 39q-4 4 0 7M12 20q1-9 10-10'),
 kiss:p('M2 23 16 15q5-1 8 4 4-5 9-4l13 8Q22 50 2 23',wine,pale)+line('M5 24q8-4 19 0 6-3 19 0'),
 mist:p('M1 19h18q8 0 8-7t-8-4M7 25h29q8 0 8-8t-8-5M3 31h24q8 0 8 6t-8 4M14 37h6','none',silver,2),
 pocket:p('M8 8h32v26L24 43 8 34Z',blue)+p('M8 15h32M13 20v10l11 7 11-7V20')+c(24,21,2),
 pillow:p('M8 15 4 6 15 10q9-4 18 0L44 6l-4 9v18l4 9-11-4q-9 4-18 0L4 42l4-9Z',silver)+line('M8 12l6 6m26-6-6 6m0 12 6 6M14 30l-6 6M18 24q7-5 12 0',blue),
 rain:p('M15 4Q-6 32 16 32Q35 31 15 4M34 19Q17 43 34 43Q50 43 34 19',blue,silver),
 flag:p('M9 45V5q17-4 29 5l4 20q-16-10-33-4',wine)+p('M9 5h14v10H9Z',blue)+p('M25 10l13 4M25 15l14 4M9 20q12-3 30 4'),
 key:g(c(24,13,9,ink,gold,4)+p('M22 22v21h12v-5h-6v-4h5v-4h-5v-8Z',gold),0,0,1,44),
 bell:p('M7 35Q13 31 13 20q0-13 11-13t11 13q0 11 6 15z',gold)+c(24,38,4)+c(24,5,3)+line('M17 24q0-9 5-12M11 31h26'),
 banner:p('M2 12h44v25H2Z',dark)+p('M10 18v13m0-7h8m0-6v13m7 0V18l8 13V18m5 0v13'),
 mouth:p('M7 22q18-23 34 0-17 35-34 0',ink)+p('M11 19q13 4 26 0-13 14-26 0',pale),
 baton:g(p('M21 7h6l-2 29h-2z',pale)+c(24,39,5,wine,gold),0,0,1,38),
 tower:p('M9 43l9-25L14 8h6v5h8V8h6l-4 10 9 25z',dark)+p('M18 19h12M13 33h22M24 25v4M6 44h36'),
 bang:g(p('M13 15h21v26H13z',wine)+p('M13 30l21-10M13 36l21-10M24 15q-4-7 3-9M23 6h9M27 2v7'),0,0,1,20),
 tram:p('M7 33V16q0-7 17-7t17 7v17l-6 5H13Z',wine)+p('M10 17h28v10H10zM20 9l-5-6h18l-5 6M17 37 9 45m22-8 8 8',silver)+line('M23 17v10')+c(24,32,3,pale),
 bread:p('M8 35Q-5 15 20 12q20-5 24 12 3 9-5 12Z',gold,pale)+line('M13 16q7 2 7 9M23 13q7 1 8 9M33 13q6 3 7 8M9 31h25',wine,2),
 grate:wheel+strips(5,14,14,0,20,4.5,silver),
 pulley:c(24,21,13,ink,gold,2)+c(24,21,6,blue,gold,2)+p('M7 45V22Q7 4 24 4t17 18v14M35 35h11v8H35Z',gold).replace('fill="'+gold+'"','fill="none"')+p('M22 20h4v17h-4Z',gold),
 path:p('M9 44Q41 30 18 22T27 3Q3 12 28 20T31 44Z',silver),
 tent:p('M4 26Q20 15 24 9q6 8 20 17L41 42H7Z',wine)+p('M24 9V2l12 3-12 3M24 9 12 26v15m12-32 12 17v15M4 26h40')+black('M16 42 24 27 32 42Z'),
 horse:p('M8 43Q29 21 17 20L7 30l-5-6L17 11V4l7 5Q44 10 39 43Z',silver)+line('M29 12q12 12 6 26M14 16l7 5M9 20l5 7',blue,2)+dot(19,15,2)+p('M7 44h35'),
 eye:p('M2 24Q24-3 46 24 24 52 2 24',pale)+c(24,24,10,blue,ink)+p('M24 14Q17 24 24 34q7-10 0-20',ink,ink)+c(27,18,2,pale),
 moth:p('M23 21Q-3-9 6 24l8 3Q6 54 24 32 43 54 34 27l8-3q9-33-17-3',blue,silver)+p('M24 38V15l-6-9m6 9 6-9M8 14l14 12m18-12L26 26')+c(12,19,3)+c(36,19,3),
 bat:black('M3 12q8-1 17 9l-1-7 5 3 5-3-1 7q8-10 17-9l-4 21q-12-8-17 6-5-14-17-6Z')+p('M5 14q12 4 12 15M43 14Q32 18 31 29')+c(22,23,1.2)+c(26,23,1.2),
 ladder:g(p('M14 3v42m20-42v42M14 8h20M14 16h20M14 24h20M14 32h20M14 40h20','none',gold,2.4),0,0,1,20),
 wall:p('M4 10h40v29H4Z',wine)+line('M4 20h40M4 30h40M14 10v10m20-10v10m-10 0v10M14 30v9m20-9v9'),
 triangle:p('M24 4 45 41H3Z',gold,pale)+g(face,0,4,1),
 mirror:p('M22 38 19 46h10l-3-8',gold)+c(24,21,18,blue,gold,3)+line('M12 20l9-10M14 28l16-16M22 30l11-11',silver,2),
 couple:c(14,14,8,gold)+c(34,14,8,silver)+p('M2 39q12-30 24 0z',gold)+p('M22 39q12-30 24 0z',silver),
 peak:p('M2 40 19 14 26 23 34 10 46 40Z',blue)+p('M13 23 19 14 25 22 19 19ZM26 24 34 10 40 23 34 20Z',pale),
 ring:c(24,27,14,ink,gold,3)+p('M16 8 20 3h8l4 5-8 8Z',silver)+line('M17 8h14',blue),
 camera:p('M4 15h11l3-6h11l3 6h12v23H4Z',blue)+c(24,26,10,dark,gold,2)+c(24,26,6,ink,silver)+c(22,23,2,pale)+c(39,20,2,wine),
 well:p('M6 22h36v17Q24 46 6 39Z',dark)+p('M6 22q17-9 36 0-18 10-36 0',ink)+p('M8 22V7h32v15M24 8v17M6 31q17 6 36 0'),
 egg:p('M5 30Q5 21 16 9q8-9 16 0 11 12 11 21C43 50 5 50 5 30Z','#86bd9c')+line('M7 21l9 7 6-9 6 8 10-9',ink,2),
 bird:p('M23 22Q7 4 3 9l5 11 12 9-7 11 12-6 9 5-4-12 13-9-2-9-14 11-3-6-4 2Z',silver),
 pencil:g(p('M20 9h9v28l-4 9-5-9z',wine)+p('M20 37h9M20 12h9M20 16h9M24 37V17'),0,-2,.99,34),
 rings:c(17,15,10,ink,silver,2)+c(30,28,12,'none',silver,2)+c(33,7,5,'none',silver),
 net:c(28,17,13,dark,silver,2)+p('M19 27 5 44M17 15l17 12m-13-18 17 13M28 5l12 11m-7-10L16 20m22-8L21 27m19-9L27 29'),
 film:p('M4 9h40v30H4Z','#83659e')+strips(6,8,11,0,4,6,pale)+strips(6,8,33,0,4,6,pale)+line('M17 15v17m14-17v17'),
 chocolate:g(p('M10 3h28v42H10z','#85493e')+p('M10 17h28M10 31h28M24 3v42M10 21l28 15v10H10Z',pale),0,0,1,19),
 plane:g(p('M5 14h38l-2 4H5zM5 27h38v4H5zM9 18v9m5-9v9m25-9v9m-5-9v9M24 7V2',silver)+c(24,23,7,wine,gold)+p('M16 29l-3 8m19-8 3 8M10 38h6m16 0h6M11 20l26 6'),0,0,1,-12)
}
const plates=`
黄窗与吉他 window guitar moon
帽店里的星星 hat star mirror
石头与薄荷药水 bottle stone mint
汽车撞上流星 car comet flash
口琴与流星 harp comet hat
白铁皮的月亮 tin moon hush
缺了一角的月亮 split cig smoke
镜中飞来的酒瓶 mirror bottle full
笛声落在山上 flute peak note
接错线的耳语 riddle hush shine
月光的儿歌 note full note
暖房上碎开的月亮 split house flash
椴树下的一声响 leaves flash star
什么也没说的奇闻 hush riddle hush
从匣中飞出的黑影 box bat mist
剪掉尾巴的猫 cat scissors comet
书下的黄粉 book powder flash
挤破屋子的气球 puff door house
把人推出门的书 door book star
煤气灯下的吻 kiss lamp moon
雾中的帽店 mist hat window
口袋里的另一个自己 pocket full moon
枕边的叹息 pillow moon hush
雨后的旗 rain flag shine
一瓶私酿月光 bottle moon smoke
彗星旅馆的留言 key comet letter
吃掉的星星 mouth star window
黄烟中的音乐会 note smoke baton
黑猫与旋转高塔 tower cat wheel
帽子碰落的爆竹 bang hat star
煤气灯与雪茄 lamp cig flash
在电车上丢失的自己 tram hat mist
三颗星烤成面包 bread star star
星星涌出烟囱 house star comet
登月问答 riddle full hush
掀起的井盖 grate path house
用滑轮升起红月 pulley red wheel
散步归来的月中人 moon door hat
会笑的可可 cup window hush
灯下的半透明影子 lamp mist eye
月亮马戏团帐篷 tent horse moon
白骑士与无字纸 horse letter wheel
屋脊的独眼 eye house moon
发条飞蛾点亮了灯 moth wheel lamp
纸板黑猫与电灯 cat lamp house
铁蝙蝠与梯子 bat ladder window
墙的另一面 wall path moon
黑彗星俱乐部 comet hat glass
柏油路上的三角印 triangle couple path
井底失踪的月亮 well eye moon
街角的黑影 hat lamp hush
百货塔顶的金币 tower full pocket
银河来信 letter peak hat
婚礼的橡皮气球 ring puff bell
向镜中的自己问好 couple mirror book
三角形访客 triangle smoke book
拍不到的火星 camera red tower
废旅馆的舞会 car note window
酒瓶里的井 well bottle note
绿蛋里孵出大鸟 egg bird flash
侦探打不开的黑匣 box key riddle
十三夜的干杯 glass glass moon
彗星化作红铅笔 pencil comet moon
酒馆的三颗土星 saturn saturn saturn
蛋与气球之间 egg puff full
三角陀螺与月亮 triangle wheel full
酒馆里乔装的星 star glass hat
酒瓶里的彗星 bottle comet cup
烟圈里的三角月亮 rings triangle cig
竹竿捞起杯中新月 net moon cup
卖星星的橱窗 window star hat
造星星的工坊 wheel star shine
拆开的巧克力 chocolate moon pencil
月光骑手 horse moon path
彗星相会 comet couple glass
望向土星的眼睛 eye saturn book
一格紫色胶片 film moon star
打开的宇宙 book saturn flash
飞行家与螺旋桨 plane wheel bird
天空的色彩 bird peak moon
群书的轨道 book plane saturn
口袋里的书 pocket book star`.trim().split('\n').map(line=>line.split(' '))
export const sealCount=plates.length
export function seal(id,small=false){
 const [caption,main,second,third]=plates[id-1]
 const left=g(signs[main],8,7,1.12,id%2? -5:4)
 const spark=g(shine,id%2?58:5,5,.2)+g(shine,id%3?5:59,46,.15)
 if(small)return '<svg viewBox="0 0 70 68" aria-hidden="true" stroke-linejoin="round" stroke-linecap="round">'+left+spark+g(signs[second],42,36,.54)+'</svg>'
 const y=5+(id*11)%16
 const a=['#94d5e6','#eac17c','#f5987d','#e5c6a4','#aeafe2'][id%5]
 const orbit=p('M0 35Q49 '+(100-y*3)+' 100 '+(y+8)+'T202 32','none',a,.9)
 const tail=Array.from({length:13},(_,i)=>{const x=(23*i+id*7)%172+6,v=(29*i+id*11)%52+7;return i%4?c(x,v,(i%3+1)*.52,a):g(shine,x-5,v-5,.21)}).join('')
 return '<svg class="little-visitor" role="img" aria-label="'+caption+'" viewBox="0 0 70 68" stroke-linejoin="round" stroke-linecap="round"><title>'+caption+'</title>'+c(34,33,28,ink,a,.55)+left+spark+g(signs[second],40,35,.58,9)+'</svg><span>中文导读</span><span class="guideline" aria-hidden="true"></span><svg class="little-sky" aria-hidden="true" viewBox="0 0 236 66" stroke-linejoin="round" stroke-linecap="round"><g opacity=".7" stroke-dasharray="3 4">'+orbit+'</g><g class="glint">'+tail+'</g>'+g(signs[third],113,30-y,.66,6)+g(signs[second],173,5,1.21,id%2?12:-10)+'</svg>'
}
