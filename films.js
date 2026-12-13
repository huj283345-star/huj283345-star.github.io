export const films = [
  ["comet-collision", "月亮骑士：彗星相撞", "月亮骑士", "Knights of the Moon · The Comet Collision"],
  ["cirque-v03", "月亮马戏团：前五镜 v03", "制作中", "Cirque de la Lune · EP001，前五镜审片版"],
  ["cirque-lamp-v02", "排水沟里的一线光 v02", "制作中", "Cirque de la Lune · EP001，第 02 镜动作试片"],
  ["cirque", "月亮马戏团：前五镜初版", "剪辑与片段", "Cirque de la Lune · EP001，前五镜早期版本"],
  ["cirque-lamp-v01", "排水沟里的一线光 v01", "剪辑与片段", "Cirque de la Lune · EP001，第 02 镜早期试片"],
  ["cirque-mane", "月亮马戏团：鬃毛光效", "剪辑与片段", "Cirque de la Lune · EP001，第 02 镜光效试验"],
  ["moon-knights", "月亮骑士", "月亮骑士", "《月亮骑士》中文版"],
  ["storybook", "月亮骑士：绘本月亮", "月亮骑士", "Knights of the Moon · Storybook Moon"],
  ["night-flight", "月亮骑士：夜航", "月亮骑士", "Knights of the Moon · The Night Flight"],
  ["clockwork-chase", "月亮骑士：发条追逐", "月亮骑士", "Knights of the Moon · The Clockwork Chase"],
  ["wandering-comet", "月亮骑士：流浪彗星", "月亮骑士", "Knights of the Moon · The Wandering Comet"],
  ["trick-of-light", "月亮骑士：光的戏法", "月亮骑士", "Knights of the Moon · A Trick of the Light"],
  ["first-person", "月亮骑士：第一人称剪辑", "制作中", "Knights of the Moon · First Person Cut"],
  ["moon-garden", "月亮骑士：月光花园", "月亮骑士", "Knights of the Moon · Moonlit Garden"],
  ["one-am", "月亮骑士：凌晨一点", "月亮骑士", "Knights of the Moon · One AM"],
  ["five-glance", "月亮骑士：五秒一瞥", "月亮骑士", "Knights of the Moon · The Five-Second Glance"],
  ["clockwork-moments", "发条追逐：三个瞬间", "剪辑与片段", "Clockwork Chase · Three Moments"],
  ["mrmoon-five", "月亮先生：五秒", "剪辑与片段", "Mr Moon · Five Seconds"],
  ["mrmoon-sighting", "月亮先生：凌晨目击", "剪辑与片段", "Mr Moon · One AM Sighting"],
  ["mrmoon-glance", "月亮先生：一瞥", "剪辑与片段", "Mr Moon · The Glance"],
  ["knights-revised", "月亮骑士：修订剪辑", "剪辑与片段", "Knights of the Moon · Revised"],
  ["knights-original", "月亮骑士：早期剪辑", "剪辑与片段", "Knights of the Moon · Early Cut"]
];
const durationById = new Map((window.TARUHO_DURATIONS ?? []).map(({ id, seconds }) => [id, seconds]));
for (const [id, seconds] of [["cirque-v03", 31], ["cirque-lamp-v02", 6], ["cirque-lamp-v01", 6], ["cirque-mane", 3]]) {
  durationById.set(id, seconds);
}
export function duration(id) {
  const seconds = durationById.get(id);
  return seconds ? `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}` : "";
}

