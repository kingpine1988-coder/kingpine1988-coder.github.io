# 宝宝识图 · 图片生成提示词（AI Image Prompts）

给 2 岁半孩子用的识图卡片，图片统一风格最重要——**同一种画风、同一个白底、居中、无文字、无 Logo**，孩子才不会因为风格跳变而困惑。

---

## 一、统一风格前缀（每个提示词都加上它）

> 直接复制下面这段，拼到每个词条后面即可。改风格只需改这一处。

```
children's educational flashcard illustration, cute kawaii flat vector style, simple clean shapes, bold bright pastel colors, soft rounded edges, friendly and cheerful, isolated subject centered on plain white background, no text, no letters, no watermark, high quality, 1:1 square
```

如果你更想要 **3D 黏土/皮克斯风**（更立体可爱），把上面整段替换成：

```
children's educational flashcard, cute 3D claymation render, soft Pixar-like, rounded shapes, bright cheerful pastel colors, smooth matte material, isolated subject centered on plain light background, no text, no watermark, 1:1 square
```

---

## 二、按类别的提示词（英文，直接喂给即梦 / 通义万相 / Midjourney / DALL·E）

> 用法：`<风格前缀> + <下面每行内容>`。例如交通工具-汽车：
> `children's educational flashcard illustration, cute kawaii flat vector style ... a red car, side view`

### 🚗 交通工具 Transportation
- a red car, side view
- a yellow school bus, side view
- a blue train, side view
- a red bicycle
- a white airplane, front view
- a small sailboat on water
- a red motorcycle
- a white ambulance with red cross
- a red fire truck
- a rescue helicopter

### 🐘 陆地动物 Land Animals
- a happy brown dog, sitting
- a cute orange cat, sitting
- a gray elephant
- a lion with mane
- a tiger with stripes
- a tall giraffe
- a small brown monkey
- a white bunny rabbit
- a brown horse
- a brown bear
- a giant panda eating bamboo
- a black and white cow
- a fluffy sheep
- a pink pig

### 🐳 海洋生物 Sea Life
- a colorful tropical fish
- a big blue whale
- a gray dolphin
- a red crab
- a green sea turtle
- a purple octopus
- a pink shrimp
- a translucent jellyfish
- a tiny seahorse
- a yellow starfish

### 🐦 鸟类 Birds
- a white chicken
- a yellow duck
- a small brown songbird
- a black and white penguin
- a brown owl
- a green parrot
- a white swan
- a brown eagle

### 🐝 昆虫 Insects
- a colorful butterfly
- a yellow and black bee
- a small red ant
- a black spider
- a red ladybug
- a green snail with shell

### 🍎 食物 Food
- a slice of birthday cake
- a loaf of bread
- a white egg
- a bowl of white rice
- a pizza slice
- a hamburger
- a cone of ice cream
- a piece of candy
- a chocolate chip cookie
- a bowl of noodles

### 🥕 蔬菜 Vegetables
- an orange carrot
- a red tomato
- a yellow corn cob
- green broccoli
- a brown potato
- a green cucumber
- a red chili pepper
- a purple eggplant
- a brown mushroom
- a white onion

### 🍉 水果 Fruits
- a red apple
- a yellow banana
- an orange
- a bunch of purple grapes
- a sliced watermelon
- a red strawberry
- a green pear
- a pink peach
- a pair of red cherries
- a yellow lemon

### 🎨 颜色 Colors（色块即可，不必用 AI，直接截图纯色块）
- Red 红色 → 纯红色块 `#ff5a5a`
- Orange 橙色 → `#ff9f43`
- Yellow 黄色 → `#ffd93b`
- Green 绿色 → `#4cd964`
- Blue 蓝色 → `#4d9bff`
- Purple 紫色 → `#b06bff`
- Black 黑色 → `#2b2b3a`
- White 白色 → `#f4f4f8`

### 🔢 数字 Numbers（直接用数字字体截图，不必用 AI）
1 One · 2 Two · 3 Three · 4 Four · 5 Five · 6 Six · 7 Seven · 8 Eight · 9 Nine · 10 Ten

### 🏠 日常物品 Daily Things
- a soccer ball
- an open book
- a round wall clock
- a bed
- a wooden chair
- a glass cup of water
- a single key
- a closed umbrella
- a shining sun
- a crescent moon
- a five-point star
- a pink flower
- a green tree
- a small house

---

## 三、出图设置建议

| 项目 | 建议 |
|---|---|
| 比例 | 1:1 正方形（卡片是方的） |
| 数量 | 每个词条出 1 张，挑最清楚的 |
| 去文字 | 若出图带字母/单词，重生成或手动裁掉 |
| 命名 | `类别_英文.jpg`，如 `transport_car.jpg`、`land_elephant.jpg` |

---

## 四、把图片放进 App（替换 emoji）

1. 在 `index.html` 同级目录新建 `images/` 文件夹。
2. 把生成的图按上面命名放进去。
3. 在 `index.html` 的 `DATA` 里，给对应词条加一行 `img:"transport_car.jpg"`。例如：

```js
{zh:"汽车",en:"Car",emoji:"🚗", img:"transport_car.jpg"},
```

4. 保存，刷新浏览器——卡片就会自动显示真实图片，点击照样发音。
   （没填 `img` 的词条继续用 emoji 兜底，互不影响。）

> 小提示：先挑孩子最爱的 1~2 个类别生成十几张试试效果，满意了再批量补齐。
