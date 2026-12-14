// Editable gazetteer. Coordinates are percentages of the full, uncropped map.
// The keys in landmarks match the walk's districts. Each plate is a transparent WebP in art/.
// Text pairs are [Chinese, English]. The first resident listed at a location greets the reader.
export const harbourArt='port-map'
export const landmarks=[
 {id:'slope',x:15,y:79,label:['灯坂','Lamp Hill'],detail:['阵雨才过，坡道上亮起一条长长的月光。','The shower has left a slip of moonlight down the hill.']},
 {id:'square',x:36.5,y:54,label:['钟楼街','Clock Arcade'],detail:['钟敲十二下。电灯公司里，有谁扑了一下翅膀。','The clock strikes twelve. Wings stir at the electric works.']},
 {id:'quay',x:50.5,y:42,label:['星港码头','Star Wharf'],detail:['码头上停着两艘小轮船，雾里还泊着一颗彗星。','Two steamers at the pier. A comet lies at anchor in the fog.']},
 {id:'meridian',x:85,y:48,label:['子午线天文台','Meridian'],detail:['黄铜镜筒仰着脸，等银河那一头的回信。','A brass telescope waits for word from the other side of the Milky Way.']},
 {id:'rail',x:21,y:14,label:['银河铁桥','Viaduct'],detail:['火车走远了，桥洞里却还留着轻轻的马蹄声。','The train is gone. The arches still echo with hoofbeats.']},
 {id:'outer',x:82,y:10,label:['远岸群岛','Outer Isles'],detail:['岛上那架浑天仪，每到整点便多转一个圈。','On the hour, the island armillary sphere makes one extra turn.']}
]
export const residents=[
 {id:'moon',name:['月亮先生','Mr. Moon'],place:'slope',chapters:[22,1,8,37],
  text:['一弯金色侧脸，合着眼睛。把他装进口袋，记得先系好鞋带。万一滚下坡去，连月亮先生自己也追不上。','An eyelid closed in profile, hammered out of gold. Tie your shoes before you pocket him. Once he rolls downhill, even Mr. Moon cannot catch himself.']},
 {id:'shooting',name:['流星','Shooting Star'],place:'rail',chapters:[4,5],
  text:['过街从不看路。撞飞你帽子的是它，抽屉里少了一把口琴，大约也同它有关。金色的五个角上，一角还沾着灰。','It never looks before crossing. First your hat flies off, then your harmonica disappears. There is still dust on one of its five gold points.']},
 {id:'comet',name:['彗星','Comet'],place:'quay',chapters:[26,48,63,68],
  text:['银白的尾巴能扫过半个港口，却过不了一根晾衣竿。清早去找它，屋下只拾到一枝印着新月的红铅笔。','Its tail sweeps the length of the harbour, yet a clothes pole can trip it up. In the morning all you find is a red pencil stamped with a crescent.']},
 {id:'saturn',name:['土星','Saturn'],place:'outer',chapters:[64],
  text:['它偶尔也到街角喝一杯。消息从酒吧传到这座岛，沿途每个人添一个圈。到你耳朵里，已经有几颗了？','Saturn sometimes drops in at the corner bar. Each teller adds another ring to the rumour. By the time it reaches this island, how many Saturns are there?']},
 {id:'paper-cat',name:['纸板黑猫','Cardboard Cat'],place:'square',chapters:[45,16,29],
  text:['身子沿折痕立起来，两只圆眼借了街灯的光。画它时，我把另一篇里那截失踪的尾巴缀了回去，尾尖藏了一颗星。','The body stands on its folds, its eyes borrow light from the lamps. This portrait gives the cat back the tail lost in another story, with a star tucked into its tip.']},
 {id:'moth',name:['发条飞蛾','Clockwork Moth'],place:'square',chapters:[44],
  text:['发电房里，细粉落了一地。那一瞬间，我看清了两片夜色的翅膀。它背上的钥匙刚好够替全城上一次发条。','Fine powder dusts the generator room. Two wings the colour of dusk flutter into view. The key on its back looks just big enough to wind up the town.']},
 {id:'knight',name:['月之骑士','Moon Rider'],place:'rail',chapters:[42,41],
  text:['白面具，深蓝披风，一阵无声的疾驰。为他配的坐骑从隔壁那篇马戏团里借来，关节上还有一枚枚黄铜铆钉。','A white mask and a midnight cloak race past in silence. The horse is on loan from the circus one story over. Look closely for its brass joints.']},
 {id:'courier',name:['银河信使','Milky Way Courier'],place:'meridian',chapters:[53],
  text:['信里只说了头顶那抹猩红，赴约的人等到天明，也没见到他。这身星屑制服和邮袋，是替那个未曾露面的人画的。','His letter mentions a scarlet cap. The reader waits until dawn without seeing him. A star-spattered coat and satchel complete this imagined portrait of an absent man.']},
 {id:'airship',name:['夜航飞艇','Night Airship'],place:'quay',chapters:[],original:true,
  text:['配给这座星港的一艘夜班艇。它沿屋脊缓缓转弯，客舱的窗子亮起时，地面的街巷就成了另一张星图。','An invention for this harbour. It follows the ridge of the roofs. As the cabin lights come on, the streets below turn into a second atlas of stars.']}
]
export const residentForStory=n=>residents.find(r=>r.chapters.includes(n))
