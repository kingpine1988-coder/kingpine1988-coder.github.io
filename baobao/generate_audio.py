import asyncio, os, re, edge_tts

# (分类id, 中文, 英文, 拼音) —— 必须与 宝宝识图.html 的 DATA 完全一致
WORDS = [
    # 交通工具 Transportation
    ("transport","汽车","Car","qì chē"),("transport","公交车","Bus","gōng jiāo chē"),
    ("transport","火车","Train","huǒ chē"),("transport","自行车","Bicycle","zì xíng chē"),
    ("transport","飞机","Airplane","fēi jī"),("transport","船","Boat","chuán"),
    ("transport","摩托车","Motorcycle","mó tuō chē"),("transport","救护车","Ambulance","jiù hù chē"),
    ("transport","消防车","Fire Truck","xiāo fáng chē"),("transport","直升机","Helicopter","zhí shēng jī"),
    ("transport","卡车","Truck","kǎ chē"),("transport","拖拉机","Tractor","tuō lā jī"),
    ("transport","警车","Police Car","jǐng chē"),("transport","出租车","Taxi","chū zū chē"),
    ("transport","货车","Delivery Truck","huò chē"),("transport","工程车","Excavator","gōng chéng chē"),
    ("transport","吊车","Crane","diào chē"),("transport","挖掘机","Digger","wā jué jī"),
    ("transport","高铁","High Speed Train","gāo tiě"),("transport","地铁","Subway","dì tiě"),
    ("transport","热气球","Hot Air Balloon","rè qì qiú"),("transport","独木舟","Canoe","dú mù zhōu"),
    ("transport","帆船","Sailboat","fān chuán"),("transport","游轮","Cruise Ship","yóu lún"),
    ("transport","皮划艇","Kayak","pí huá tǐng"),("transport","滑板","Skateboard","huá bǎn"),
    ("transport","赛车","Race Car","sài chē"),("transport","房车","RV","fáng chē"),
    ("transport","玩具车","Toy Car","wán jù chē"),

    # 陆地动物 Land Animals
    ("land","狗","Dog","gǒu"),("land","猫","Cat","māo"),
    ("land","大象","Elephant","dà xiàng"),("land","狮子","Lion","shī zi"),
    ("land","老虎","Tiger","lǎo hǔ"),("land","长颈鹿","Giraffe","cháng jǐng lù"),
    ("land","猴子","Monkey","hóu zi"),("land","兔子","Rabbit","tù zi"),
    ("land","马","Horse","mǎ"),("land","熊","Bear","xióng"),
    ("land","熊猫","Panda","xióng māo"),("land","牛","Cow","niú"),
    ("land","羊","Sheep","yáng"),("land","猪","Pig","zhū"),
    ("land","狐狸","Fox","hú li"),("land","松鼠","Squirrel","sōng shǔ"),
    ("land","鹿","Deer","lù"),("land","斑马","Zebra","bān mǎ"),
    ("land","骆驼","Camel","luò tuo"),("land","犀牛","Rhinoceros","xī niú"),
    ("land","河马","Hippopotamus","hé mǎ"),("land","鳄鱼","Crocodile","è yú"),
    ("land","蛇","Snake","shé"),("land","乌龟","Turtle","wū guī"),
    ("land","熊猫","Koala","kǎo lā"),("land","袋鼠","Kangaroo","dài shǔ"),
    ("land","羊驼","Llama","yáng tuó"),("land","水豚","Capybara","shuǐ tún"),
    ("land","毛驴","Donkey","máo lǘ"),("land","哈士奇","Husky","hā shì qí"),
    ("land","金毛","Golden Retriever","jīn máo"),

    # 海洋生物 Sea Life
    ("sea","鱼","Fish","yú"),("sea","鲸鱼","Whale","jīng yú"),
    ("sea","海豚","Dolphin","hǎi tún"),("sea","螃蟹","Crab","páng xiè"),
    ("sea","海龟","Turtle","hǎi guī"),("sea","章鱼","Octopus","zhāng yú"),
    ("sea","虾","Shrimp","xiā"),("sea","水母","Jellyfish","shuǐ mǔ"),
    ("sea","海马","Seahorse","hǎi mǎ"),("sea","海星","Starfish","hǎi xīng"),
    ("sea","金鱼","Goldfish","jīn yú"),("sea","鲨鱼","Shark","shā yú"),
    ("sea","海象","Walrus","hǎi xiàng"),("sea","海狮","Sea Lion","hǎi shī"),
    ("sea","海豹","Seal","hǎi bào"),("sea","蓝鲸","Blue Whale","lán jīng"),
    ("sea","虎鲸","Orca","hǔ jīng"),("sea","白鲸","Beluga","bái jīng"),
    ("sea","企鹅","Penguin","qǐ é"),("sea","海鸥","Seagull","hǎi ōu"),
    ("sea","贝壳","Shell","bèi ké"),("sea","蛤蜊","Clam","gé lí"),
    ("sea","海胆","Sea Urchin","hǎi dǎn"),("sea","珊瑚","Coral","shān hú"),
    ("sea","海带","Kelp","hǎi dài"),

    # 鸟类 Birds
    ("bird","鸡","Chicken","jī"),("bird","鸭","Duck","yā"),
    ("bird","小鸟","Bird","xiǎo niǎo"),("bird","企鹅","Penguin","qǐ é"),
    ("bird","猫头鹰","Owl","māo tóu yīng"),("bird","鹦鹉","Parrot","yīng wǔ"),
    ("bird","天鹅","Swan","tiān é"),("bird","老鹰","Eagle","lǎo yīng"),
    ("bird","喜鹊","Magpie","xǐ què"),("bird","乌鸦","Crow","wū yā"),
    ("bird","麻雀","Sparrow","má què"),("bird","燕子","Swallow","yàn zi"),
    ("bird","鸽子","Pigeon","gē zi"),("bird","啄木鸟","Woodpecker","zhuó mù niǎo"),
    ("bird","杜鹃","Cuckoo","dù juān"),("bird","鹤","Crane","hè"),
    ("bird","鹈鹕","Pelican","tí hú"),("bird","海鸥","Seagull","hǎi ōu"),
    ("bird","鸵鸟","Ostrich","tuó niǎo"),("bird","翠鸟","Kingfisher","cuì niǎo"),
    ("bird","孔雀","Peacock","kǒng què"),

    # 昆虫 Insects
    ("bug","蝴蝶","Butterfly","hú dié"),("bug","蜜蜂","Bee","mì fēng"),
    ("bug","蚂蚁","Ant","mǎ yǐ"),("bug","蜘蛛","Spider","zhī zhū"),
    ("bug","瓢虫","Ladybug","piáo chóng"),("bug","蜗牛","Snail","wō niú"),
    ("bug","蚊子","Mosquito","wén zi"),("bug","苍蝇","Fly","cāng ying"),
    ("bug","蜻蜓","Dragonfly","qīng tíng"),("bug","萤火虫","Firefly","yíng huǒ chóng"),
    ("bug","蝗虫","Grasshopper","huáng chóng"),("bug","蟋蟀","Cricket","xī shuài"),
    ("bug","螳螂","Mantis","táng láng"),("bug","蝎子","Scorpion","xiē zi"),
    ("bug","蜈蚣","Centipede","wú gōng"),("bug","蚯蚓","Worm","qiū yǐn"),
    ("bug","蜱虫","Tick","pí chóng"),("bug","跳蚤","Flea","tiào zao"),

    # 食物 Food
    ("food","蛋糕","Cake","dàn gāo"),("food","面包","Bread","miàn bāo"),
    ("food","鸡蛋","Egg","jī dàn"),("food","米饭","Rice","mǐ fàn"),
    ("food","披萨","Pizza","pī sà"),("food","汉堡","Hamburger","hàn bǎo"),
    ("food","冰淇淋","Ice Cream","bīng qī lín"),("food","糖果","Candy","táng guǒ"),
    ("food","饼干","Cookie","bǐng gān"),("food","面条","Noodles","miàn tiáo"),
    ("food","寿司","Sushi","shòu si"),("food","炒饭","Fried Rice","chǎo fàn"),
    ("food","粥","Porridge","zhōu"),("food","汤","Soup","tāng"),
    ("food","烤肉","Grilled Meat","kǎo ròu"),("food","饺子","Dumpling","jiǎo zi"),
    ("food","包子","Steamed Bun","bāo zi"),("food","馄饨","Wonton","hún tun"),
    ("food","春卷","Spring Roll","chūn juǎn"),("food","汤圆","Tangyuan","tāng yuán"),
    ("food","粽子","Zongzi","zòng zi"),("food","月饼","Mooncake","yuè bǐng"),
    ("food","巧克力","Chocolate","qiǎo kè lì"),("food","爆米花","Popcorn","bào mǐ huā"),
    ("food","薯条","Fries","shǔ tiáo"),("food","奶茶","Milk Tea","nǎi chá"),
    ("food","咖啡","Coffee","kā fēi"),("food","茶","Tea","chá"),
    ("food","牛奶","Milk","niú nǎi"),("food","果汁","Juice","guǒ zhī"),
    ("food","汽水","Soda","qì shuǐ"),("food","啤酒","Beer","pí jiǔ"),
    ("food","红酒","Wine","hóng jiǔ"),

    # 蔬菜 Vegetables
    ("veg","胡萝卜","Carrot","hú luó bo"),("veg","西红柿","Tomato","xī hóng shì"),
    ("veg","玉米","Corn","yù mǐ"),("veg","西兰花","Broccoli","xī lán huā"),
    ("veg","土豆","Potato","tǔ dòu"),("veg","黄瓜","Cucumber","huáng guā"),
    ("veg","辣椒","Pepper","là jiāo"),("veg","茄子","Eggplant","qié zi"),
    ("veg","蘑菇","Mushroom","mó gu"),("veg","洋葱","Onion","yáng cōng"),
    ("veg","大蒜","Garlic","dà suàn"),("veg","卷心菜","Cabbage","juǎn xīn cài"),
    ("veg","生菜","Lettuce","shēng cài"),("veg","菠菜","Spinach","bō cài"),
    ("veg","芹菜","Celery","qín cài"),("veg","豌豆","Peas","wān dòu"),
    ("veg","毛豆","Edamame","máo dòu"),("veg","红豆","Red Bean","hóng dòu"),
    ("veg","绿豆","Mung Bean","lǜ dòu"),("veg","黄豆","Soybean","huáng dòu"),
    ("veg","南瓜","Pumpkin","nán guā"),("veg","冬瓜","Winter Melon","dōng guā"),
    ("veg","苦瓜","Bitter Melon","kǔ guā"),("veg","丝瓜","Luffa","sī guā"),
    ("veg","红薯","Sweet Potato","hóng shǔ"),("veg","芋头","Taro","yù tou"),
    ("veg","莲藕","Lotus Root","lián ǒu"),("veg","竹笋","Bamboo Shoot","zhú sǔn"),
    ("veg","韭菜","Chives","jiǔ cài"),("veg","香菜","Cilantro","xiāng cài"),
    ("veg","葱","Scallion","cōng"),("veg","白菜","Bok Choy","bái cài"),

    # 水果 Fruits
    ("fruit","苹果","Apple","píng guǒ"),("fruit","香蕉","Banana","xiāng jiāo"),
    ("fruit","橙子","Orange","chéng zi"),("fruit","葡萄","Grapes","pú tao"),
    ("fruit","西瓜","Watermelon","xī guā"),("fruit","草莓","Strawberry","cǎo méi"),
    ("fruit","梨","Pear","lí"),("fruit","桃子","Peach","táo zi"),
    ("fruit","樱桃","Cherry","yīng táo"),("fruit","柠檬","Lemon","níng méng"),
    ("fruit","芒果","Mango","máng guǒ"),("fruit","菠萝","Pineapple","bō luó"),
    ("fruit","荔枝","Lychee","lì zhī"),("fruit","龙眼","Longan","lóng yǎn"),
    ("fruit","山竹","Mangosteen","shān zhú"),("fruit","榴莲","Durian","liú lián"),
    ("fruit","木瓜","Papaya","mù guā"),("fruit","火龙果","Dragon Fruit","huǒ lóng guǒ"),
    ("fruit","猕猴桃","Kiwi","mí hóu táo"),("fruit","柚子","Pomelo","yòu zi"),
    ("fruit","橘子","Tangerine","jú zi"),("fruit","李子","Plum","lǐ zi"),
    ("fruit","杏子","Apricot","xìng zi"),("fruit","石榴","Pomegranate","shí liu"),
    ("fruit","枣","Jujube","zǎo"),("fruit","哈密瓜","Hami Melon","hā mì guā"),
    ("fruit","甜瓜","Cantaloupe","tián guā"),("fruit","香瓜","Honeydew","xiāng guā"),

    # 颜色 Colors
    ("color","红色","Red","hóng sè"),("color","橙色","Orange","chéng sè"),
    ("color","黄色","Yellow","huáng sè"),("color","绿色","Green","lǜ sè"),
    ("color","蓝色","Blue","lán sè"),("color","紫色","Purple","zǐ sè"),
    ("color","黑色","Black","hēi sè"),("color","白色","White","bái sè"),
    ("color","粉红色","Pink","fěn hóng sè"),("color","棕色","Brown","zōng sè"),
    ("color","灰色","Gray","huī sè"),("color","青色","Cyan","qīng sè"),

    # 数字 Numbers
    ("number","一","One","yī"),("number","二","Two","èr"),
    ("number","三","Three","sān"),("number","四","Four","sì"),
    ("number","五","Five","wǔ"),("number","六","Six","liù"),
    ("number","七","Seven","qī"),("number","八","Eight","bā"),
    ("number","九","Nine","jiǔ"),("number","十","Ten","shí"),
    ("number","十一","Eleven","shí yī"),("number","十二","Twelve","shí èr"),
    ("number","二十","Twenty","èr shí"),("number","三十","Thirty","sān shí"),
    ("number","五十","Fifty","wǔ shí"),("number","一百","Hundred","yì bǎi"),

    # 日常物品 Daily Things
    ("daily","球","Ball","qiú"),("daily","书","Book","shū"),
    ("daily","钟表","Clock","zhōng biǎo"),("daily","床","Bed","chuáng"),
    ("daily","椅子","Chair","yǐ zi"),("daily","杯子","Cup","bēi zi"),
    ("daily","钥匙","Key","yào shi"),("daily","雨伞","Umbrella","yǔ sǎn"),
    ("daily","太阳","Sun","tài yáng"),("daily","月亮","Moon","yuè liang"),
    ("daily","星星","Star","xīng xing"),("daily","花","Flower","huā"),
    ("daily","树","Tree","shù"),("daily","房子","House","fáng zi"),
    ("daily","门","Door","mén"),("daily","窗户","Window","chuāng hu"),
    ("daily","楼梯","Stairs","lóu tī"),("daily","灯","Light","dēng"),
    ("daily","蜡烛","Candle","là zhú"),("daily","火","Fire","huǒ"),
    ("daily","水","Water","shuǐ"),("daily","冰","Ice","bīng"),
    ("daily","云","Cloud","yún"),("daily","雨","Rain","yǔ"),
    ("daily","雪","Snow","xuě"),("daily","彩虹","Rainbow","cǎi hóng"),
    ("daily","闪电","Lightning","shǎn diàn"),("daily","风","Wind","fēng"),
    ("daily","手表","Watch","shǒu biǎo"),("daily","日历","Calendar","rì lì"),
    ("daily","笔","Pen","bǐ"),("daily","铅笔","Pencil","qiān bǐ"),
    ("daily","橡皮","Eraser","xiàng pí"),("daily","尺子","Ruler","chǐ zi"),
    ("daily","剪刀","Scissors","jiǎn dāo"),("daily","胶水","Glue","jiāo shuǐ"),
    ("daily","胶带","Tape","jiāo dài"),("daily","回形针","Paper Clip","huí xíng zhēn"),
    ("daily","图钉","Thumbtack","tú dīng"),("daily","手电筒","Flashlight","shǒu diàn tǒng"),
    ("daily","电池","Battery","diàn chí"),("daily","电话","Telephone","diàn huà"),
    ("daily","手机","Mobile Phone","shǒu jī"),("daily","电视","Television","diàn shì"),
    ("daily","相机","Camera","xiàng jī"),("daily","镜子","Mirror","jìng zi"),
    ("daily","眼镜","Glasses","yǎn jìng"),("daily","帽子","Hat","mào zi"),
    ("daily","鞋子","Shoes","xié zi"),("daily","靴子","Boots","xuē zi"),
    ("daily","扫帚","Broom","sào zhǒu"),("daily","拖把","Mop","tuō bǎ"),
    ("daily","垃圾桶","Trash Bin","lā jī tǒng"),("daily","厕所","Toilet","cè suǒ"),
    ("daily","浴缸","Bathtub","yù gāng"),("daily","淋浴","Shower","lín yù"),
    ("daily","水龙头","Faucet","shuǐ lóng tóu"),("daily","暖气","Heater","nuǎn qì"),
    ("daily","空调","Air Conditioner","kōng tiáo"),("daily","冰箱","Refrigerator","bīng xiāng"),
    ("daily","微波炉","Microwave","wēi bō lú"),("daily","洗衣机","Washing Machine","xǐ yī jī"),
    ("daily","枕头","Pillow","zhěn tou"),("daily","被子","Blanket","bèi zi"),
    ("daily","锤子","Hammer","chuí zi"),("daily","扳手","Wrench","bān shou"),
    ("daily","螺丝刀","Screwdriver","luó sī dāo"),
]

ZH_VOICE = "zh-CN-XiaoxiaoNeural"   # 中文女声，童声友好
EN_VOICE = "en-US-AriaNeural"        # 英文女声

def safe(s): return re.sub(r"[^A-Za-z0-9]+","_",s).strip("_")

async def gen(text, voice, path):
    try:
        comm = edge_tts.Communicate(text, voice)
        await comm.save(path)
        return True
    except Exception as e:
        print("FAIL", path, e)
        return False

async def main():
    os.makedirs("audio", exist_ok=True)
    tasks = []
    for cid, zh, en, py in WORDS:
        en_s = safe(en)
        tasks.append(gen(zh, ZH_VOICE, f"audio/zh_{cid}_{en_s}.mp3"))
        tasks.append(gen(en, EN_VOICE, f"audio/en_{cid}_{en_s}.mp3"))
    res = await asyncio.gather(*tasks)
    ok = sum(res)
    print(f"DONE {ok}/{len(tasks)} files")

if __name__ == "__main__":
    asyncio.run(main())