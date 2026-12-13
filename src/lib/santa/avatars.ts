// Keys are persisted in existing rooms. Keep them stable across deployments.
export const portraits = {
  santa: ["サンタ", "Santa", "#245857"],
  deer: ["トナカイ", "Reindeer", "#753444"],
  snow: ["雪だるま", "Snowman", "#356483"],
  penguin: ["ペンギン", "Penguin", "#ae5844"],
  fox: ["キツネ", "Fox", "#314d70"],
  bear: ["シロクマ", "Polar bear", "#487164"],
  cat: ["黒ネコ", "Black cat", "#bb7946"],
  rabbit: ["ウサギ", "Rabbit", "#895071"],
  pigeon: ["忘年会帰りのハト", "Office party pigeon", "#814764"],
  toast: ["寝坊トースト", "Burnt snoozer", "#387785"],
  capy: ["温泉カピバラ", "Spa capybara", "#356178"],
  sushi: ["悟りを開いたマグロ", "Zen tuna sushi", "#415c53"],
  alien: ["地球見学中", "Earth tourist", "#554584"],
  radish: ["美脚大根", "Leggy daikon", "#995445"],
  pudding: ["震えるプリン", "Nervous pudding", "#695381"],
  shrimp: ["エビフライ社長", "CEO of fried shrimp", "#265868"],
} as const;
export type Character = keyof typeof portraits;
export type AvatarId = Character | `real-${Character}`;
export const avatars = Object.keys(portraits) as Character[];
export function character(id: AvatarId): Character {
  return (id.startsWith("real-") ? id.slice(5) : id) as Character;
}
export function isAvatar(value: unknown): value is AvatarId {
  return (
    typeof value === "string" &&
    Object.hasOwn(portraits, value.startsWith("real-") ? value.slice(5) : value)
  );
}
export function fallback(index: number): Character {
  return avatars[index % avatars.length];
}
