#!/usr/bin/env python3
"""
Gemini Image API batch generator for Kids-Learning («Школа Колобка») 3D art pack.
Uses $GEMINI_API_KEY_RAW via x-goog-api-key header (NEVER prints or logs the key).
Attaches the 6-mascot SVG reference PNG on every call so all 189 illustrations share
one cohesive «Игровой 3D» visual style.
"""
from __future__ import annotations

import argparse
import base64
import json
import os
import sys
import time
import urllib.error
import urllib.request
from concurrent.futures import ThreadPoolExecutor, as_completed
from pathlib import Path

DEFAULT_MODEL = "gemini-3.1-flash-image-preview"
DEFAULT_REF = "build/style_reference_6mascots.png"
DEFAULT_RAW_DIR = "build/raw_art"

# Human-readable English descriptions for every single one of the 189 game asset IDs
DESCS: dict[str, str] = {
    # Wave 1 — animals 1
    "ani_cat": "cute chubby orange tabby kitten face smiling, playful sparkling dark eyes with double catchlights",
    "ani_fish": "cute rounded bright sky-blue and orange tropical-looking little fish facing right",
    "ani_elephant": "cute baby blue-gray elephant smiling, big rounded ears, friendly curled trunk",
    "ani_butterfly": "cute colorful butterfly with rounded purple, orange and yellow patterned wings",
    "ani_duck": "cute plump yellow-and-white duckling swimming gently, orange beak, smiling",
    "ani_chick_egg": "cute fluffy yellow baby chick peeking out of a cracked cream eggshell",
    "ani_chick": "cute round fluffy yellow baby chick standing, tiny orange beak and feet",
    "ani_bee": "cute round chubby bumblebee with golden-yellow and warm brown stripes, tiny translucent blue wings",
    "ani_cow": "cute chubby friendly cartoon cow standing full-body in three-quarter view, warm soft cream-beige body with chestnut-brown spots and soft warm-tan outer shading all around body and legs (never pure white edges), pink smiling muzzle, tiny curved horns, four solid little hooves",
    # Wave 1 — animals 2
    "ani_bird": "cute round bright blue songbird perched facing right, tiny yellow beak, happy eye",
    "ani_chicken": "cute round plump white hen standing, bright red comb, yellow beak (soft warm-cream edge shading on white feathers)",
    "ani_wolf": "cute friendly gray cartoon wolf pup head smiling, fluffy cheeks, bright eyes",
    "ani_dog": "cute chubby golden-brown puppy face smiling, floppy ears, pink tongue peeking out",
    "ani_frog": "cute round bright green smiling frog sitting, rosy cheeks, friendly big eyes",
    "ani_goat": "cute friendly cream-white baby goat standing, tiny curved horns, smiling (soft warm-cream shading)",
    "ani_mouse": "cute chubby gray cartoon mouse face smiling, big round pink-lined ears, rosy cheeks",
    "ani_turtle": "cute friendly little green turtle with glossy emerald-and-gold domed shell",
    "ani_beetle": "cute chubby shiny blue-violet friendly cartoon beetle with tiny golden spots",
    # Wave 1 — people & break
    "ani_flamingo": "cute friendly bright pink flamingo standing gracefully on one leg, cute smile",
    "ppl_mom": "cute friendly smiling young mother face icon with warm chestnut bob hair, rosy cheeks",
    "ppl_girl": "cute smiling little girl face icon with twin orange hair ribbons and rosy cheeks",
    "ppl_calm_pose": "cute joyful child sitting cross-legged peacefully meditating with eyes gently closed and soft smile, colorful shirt",
    "body_nose": "cute stylized soft peach-apricot friendly cartoon nose icon, glossy 3D rounded shape",
    "body_ear": "cute stylized soft peach-apricot friendly cartoon ear icon, glossy 3D rounded shape",
    "body_eye": "cute stylized single friendly cartoon eye with rich bright blue iris, double white catchlights, soft eyelashes",
    "obj_window": "cute cozy wooden-framed house window showing bright sunny sky blue glass and a fluffy white cloud outside",
    "nat_wind": "cute playful swirling sky-blue and teal breeze wind gusts with curled ends and two tiny green leaves",
    # Wave 1 — food 1
    "food_strawberry": "plump glossy bright red strawberry with tiny golden seeds and cute green leafy crown",
    "food_apple_red": "plump glossy bright red apple with brown stem and single green leaf",
    "food_apple_green": "plump glossy fresh lime-green apple with brown stem and small green leaf",
    "food_mushroom": "cute chubby red-capped fairytale fly agaric mushroom with cream stem and white spots",
    "food_carrot": "plump glossy bright orange carrot with fresh leafy green top",
    "food_pear": "plump glossy golden-yellow-green pear with tiny brown stem and green leaf",
    "food_banana": "cheerful bright golden-yellow ripe banana slightly curved, glossy highlight",
    "food_cheese": "cute glossy golden-yellow triangular wedge of Swiss cheese with neat round holes",
    "food_lemon": "plump glossy bright sunny yellow lemon with cute tiny green leaf",
    # Wave 1 — food 2
    "food_honey": "cute rounded terracotta-orange honey pot overflowing with glossy golden honey and a wooden dipper stick",
    "food_cookie": "plump golden-brown round chocolate chip cookie with glossy dark chocolate chunks",
    "food_nut": "cute glossy warm chestnut brown acorn / hazelnut with textured darker cap",
    "food_juice": "cute colorful orange juice carton box with a striped bent drinking straw and orange slice badge",
    "food_bread": "plump golden-brown rounded loaf of fresh bread with neat diagonal score lines",
    "food_milk": "cute clear sky-blue-tinted glass filled with fresh creamy milk (soft cool-blue glass edges and highlight so clearly visible on white)",
    "food_watermelon": "plump juicy curved slice of bright red watermelon with green rind and cute dark seeds",
    "food_soup": "cute rounded orange ceramic bowl of warm golden soup with floating carrot slices, pea dots, and gentle curl of steam",
    "food_icecream": "cute golden waffle cone with two glossy pastel swirls of pink strawberry and creamy vanilla ice cream",
    # Wave 1 — nature 1
    "nat_star": "plump puffy rounded 5-pointed glossy golden-yellow star with soft warm orange underside",
    "nat_moon": "cute plump glossy golden-yellow crescent moon tilted playfully, gentle glow highlight",
    "nat_moon_full": "cute glowing soft cream-gold full moon sphere with subtle rounded crater dimples",
    "nat_moon_new": "cute smooth dark indigo-navy new moon sphere with soft lavender-blue rim highlight",
    "nat_sun": "cute radiant smiling golden-yellow sun with plump rounded orange-yellow rays",
    "nat_pine": "cute fluffy layered emerald-green pine fir tree with rounded brown trunk",
    "nat_tree": "cute plump round leafy bright green deciduous tree with warm brown trunk",
    "nat_flower_pink": "cute plump 5-petal glossy pink cherry blossom flower with golden-yellow center",
    "nat_rose": "cute plump vibrant red rose bloom on a short green stem with two rounded leaves",
    # Wave 1 — nature 2
    "nat_sunflower": "cute bright cheerful sunflower with plump golden-yellow petals and smiling brown seed center",
    "nat_daisy": "cute plump white daisy flower with golden-yellow center and soft lavender-blue petal shading so clearly visible on white",
    "nat_tulip": "cute plump glossy coral-red tulip flower on a short green stem with two curved leaves",
    "nat_hibiscus": "cute plump glossy bright magenta-red tropical hibiscus flower with yellow stamen",
    "nat_clover": "cute plump bright emerald-green four-leaf clover with tiny curved stem",
    "nat_autumn_leaf": "cute plump warm golden-orange-red autumn tree leaf with soft highlight vein",
    "nat_wave": "cute curled glossy bright turquoise-blue ocean wave crest with soft foamy white tips",
    "nat_drop": "cute plump glossy sky-blue water droplet with crisp curved white highlight",
    "nat_rainbow": "cute bright chunky arched 6-color rainbow with two small soft cool-blue-shaded puffy clouds at both ends",
    # Wave 1 — nature + transport
    "nat_snowflake": "cute symmetrical chunky sky-blue and icy-cyan crystal snowflake (rich blue tint so clearly visible on white)",
    "nat_cloud": "cute plump fluffy cloud with soft cool sky-blue belly shading and crisp blue-tinted rim so clearly visible on white",
    "nat_rain": "cute plump blue-gray rain cloud with four glossy bright blue raindrops falling beneath",
    "nat_snowman": "cute chubby cheerful snowman with soft icy-blue shading, orange carrot nose, red knitted scarf, dark eyes, top hat",
    "obj_rocket": "cute plump glossy toy space rocket, white body with cool-blue shading, bright red nose cone and fins, round cyan porthole, tiny flame",
    "obj_car": "cute chubby glossy bright red toy car side-three-quarter view, rounded cyan windows, dark blue-gray wheels",
    "obj_bike": "cute cheerful bright teal-and-orange kids bicycle facing right, clean rounded wheels and handlebars",
    "obj_boat": "cute plump toy sailboat with warm wooden hull and bright red-and-white triangular sails",
    "obj_bus": "cute chubby glossy bright yellow rounded school bus facing slightly left, sky-blue windows",
    # Wave 1 — objects 1
    "obj_train": "cute chubby glossy red-and-blue toy steam locomotive engine facing left with puff of blue-tinted steam",
    "obj_house": "cute cozy fairytale cottage house with warm cream walls, bright orange-red roof, arched wooden door, sunny windows",
    "obj_house_garden": "cute cozy cottage house with bright red roof beside a tiny plump green tree and grass patch",
    "obj_ball": "cute plump glossy classic soccer ball with rounded dark navy pentagons and cool-blue shaded white panels",
    "obj_balloon": "cute plump glossy bright red-coral party balloon with tiny highlight and short curled string",
    "obj_books": "cute neat tilted stack of three colorful rounded hardcover books in red, green, and blue",
    "obj_book_open": "cute open rounded storybook with bright blue cover and soft cream-tinted pages",
    "obj_pencil": "cute chunky yellow-gold sharpened wooden pencil angled diagonally with pink eraser and dark graphite tip",
    "obj_tophat": "cute glossy deep navy-charcoal magician top hat with bright purple-gold silk ribbon band",
    # Wave 1 — objects + top P2
    "obj_sneaker": "cute chunky sporty bright blue-and-white running sneaker shoe with crisp red accent stripe",
    "obj_umbrella": "cute plump open red-and-orange glossy umbrella canopy with curved warm wooden J-handle",
    "obj_crown": "cute plump glossy golden royal crown studded with ruby red, sapphire blue, and emerald jewels",
    "nat_moon_half": "cute glowing half moon sphere: right half golden cream, left half deep indigo navy blue",
    "nat_moon_half2": "cute glowing half moon sphere: left half golden cream, right half deep indigo navy blue",
    "ani_dog_full": "cute chubby friendly golden-brown puppy dog sitting full body, wagging tail, rosy cheeks",
    "ani_cow_face": "cute chubby friendly white-and-brown spotted cow head face front view, pink snout, tiny horns",
    "nat_leaf": "cute fresh plump bright emerald-green leafy sprig twig with 5 rounded leaves",
    "ppl_sleep": "cute round friendly golden-yellow smiling sleeping face icon with eyes peacefully closed and floating blue Zz",

    # Wave 2 — animals 1
    "ani_giraffe": "cute chubby baby golden-yellow giraffe head and neck with warm brown spots, tiny ossicones, smiling",
    "ani_pig": "cute chubby happy pink piglet face smiling, round snout, floppy pink ears",
    "ani_tiger": "cute chubby friendly orange tiger cub face smiling, neat dark brown stripes, white cheeks",
    "ani_dolphin": "cute glossy sky-blue dolphin leaping playfully in an arc, happy smiling snout",
    "ani_octopus": "cute plump cheerful bright coral-pink baby octopus with curled rounded tentacles and big happy eyes",
    "ani_squirrel": "cute chubby friendly orange-brown squirrel sitting holding a tiny acorn, big fluffy curled tail",
    "ani_snail": "cute friendly little pastel green snail with glossy spiral orange-and-gold shell",
    "ani_caterpillar": "cute plump cheerful segmented bright green caterpillar crawling with tiny red bow-like smile",
    "ani_whale": "cute plump glossy bright blue whale full body side view with gentle smiling mouth",
    # Wave 2 — animals 2
    "ani_whale_cute": "cute round bright cyan-blue baby whale spouting a tiny playful water fountain on top",
    "ani_eagle": "cute stylized friendly cartoon golden-brown eagle bird with cream-white head and yellow beak",
    "ani_dino": "cute chubby friendly bright emerald-green brontosaurus baby dinosaur smiling with tiny purple back spots",
    "ani_tropfish": "cute plump striped orange-and-white tropical clownfish smiling, soft blue fin edge",
    "ani_crab": "cute plump cheerful bright red cartoon crab with rounded pincers and happy eyes",
    "ani_sheep": "cute fluffy round white lamb sheep full body with soft cool-blue cloud-wool shading and dark smiling face",
    "ani_horse": "cute chubby friendly chestnut-brown pony horse head smiling with fluffy mane",
    "ani_penguin": "cute plump glossy navy-and-white baby penguin standing, bright orange beak and tiny feet",
    "ani_polar_bear": "cute chubby white polar bear cub smiling full body, soft icy sky-blue fur shading so clearly visible on white",
    # Wave 2 — animals + food
    "ani_seal": "cute plump glossy silvery-blue smiling baby seal resting, cute dark nose and flippers",
    "ani_rooster": "cute plump proud colorful cartoon rooster with bright red comb, orange neck, teal tail feathers",
    "food_egg": "cute glossy sunny-side-up fried egg: golden yolk center and soft cool-blue-edge-shaded white",
    "food_tea": "cute rounded pastel green ceramic teacup with warm amber tea, handle, and tiny curl of steam",
    "food_porridge": "cute rounded sky-blue bowl filled with warm creamy oatmeal porridge topped with red berry and butter pat",
    "food_grapes": "plump glossy cluster of round rich purple grapes with cute curled green leaf",
    "food_blueberry": "cute small cluster of three plump glossy royal-blue blueberries with tiny green leaf",
    "food_pepper": "plump glossy bright red curved chili/sweet pepper with green stem",
    "food_onion": "plump glossy warm golden-violet onion bulb with tiny green sprout curl on top",
    # Wave 2 — food + nature
    "food_cucumber": "plump glossy fresh bright green cucumber slightly curved with light green bump highlights",
    "food_tomato": "plump glossy juicy bright red round tomato with fresh green star calyx on top",
    "food_cupcake": "cute plump golden muffin cupcake with swirled glossy pink frosting and bright red cherry on top",
    "nat_sprout": "cute fresh tiny bright emerald-green seedling sprout with two round leaves growing from brown soil mound",
    "nat_maple_leaf": "cute plump glossy crimson-red-orange maple leaf with rounded friendly points",
    "nat_snowcloud": "cute plump cool blue-gray winter cloud with four tiny bright blue crystal snowflakes falling below",
    "nat_mountain": "cute rounded glossy blue-slate mountain peak capped with cool-blue-shaded snow top",
    "nat_rock": "cute smooth chunky rounded slate-gray river boulder stone with warm top-left highlight",
    "nat_galaxy": "cute swirling purple, deep indigo, and cyan spiral galaxy nebula dotted with bright golden stars inside rounded swirl",
    # Wave 2 — nature + obj
    "nat_saturn": "cute plump glossy golden-apricot ringed planet Saturn with bright tilted turquoise-and-amber ring",
    "nat_comet": "cute glowing bright gold-and-cyan shooting comet rock flying diagonally with swooshing fiery orange tail",
    "nat_fire": "cute plump glossy layered bright orange-red campfire flame with golden-yellow inner core",
    "nat_ice": "cute translucent glossy faceted sky-blue ice cube with crisp bright specular shine",
    "nat_shell": "cute plump scalloped pastel coral-pink seashell with glossy pearlescent ridges",
    "nat_xmas_tree": "cute plump green Christmas fir tree decorated with bright red/gold round baubles and golden star on top",
    "nat_pumpkin": "cute plump glossy bright orange autumn pumpkin with cute green stem and rounded ribs",
    "nat_star_glow": "cute radiant glowing golden star with four tiny surrounding sparkle dots and soft orange edge",
    "obj_plane": "cute chubby glossy sky-blue and orange toy airplane flying slightly upward with rounded wings",
    # Wave 2 — obj 1
    "obj_satellite": "cute rounded metallic silver space satellite with bright royal-blue solar panel wings and orange antenna",
    "obj_bridge": "cute colorful arched toy bridge over a small curl of blue river water",
    "obj_road": "cute short curved slate-gray highway road strip with crisp golden dashed center line",
    "obj_beach": "cute golden sand island mound with a tiny tilted green palm tree and striped red-white beach umbrella",
    "obj_basketball": "plump glossy bright orange basketball with smooth rounded dark brown seam lines",
    "obj_ruler": "cute glossy bright golden-yellow triangular set square drafting ruler with neat dark tick marks",
    "obj_glasses": "cute rounded retro royal-blue eyeglasses frame with glossy light sky-blue lenses",
    "obj_bow": "cute plump glossy bright coral-pink ribbon bow with rounded loops and fluttering tails",
    "obj_cap": "cute plump glossy bright blue baseball cap facing slightly right with orange button and curved visor",
    # Wave 2 — obj 2
    "obj_coat": "cute plump cozy warm ochre-orange winter puffer coat jacket with golden buttons and hood",
    "obj_boot": "cute chunky warm chestnut-brown lace-up hiking boot with thick cream-gray sole",
    "obj_socks": "cute cheerful pair of cozy teal-and-yellow striped knitted socks slightly overlapping",
    "obj_gloves": "cute pair of cozy chunky bright red knitted winter mittens with fluffy cream cuffs",
    "obj_scarf": "cute cozy swirled bright red-and-gold striped winter knitted scarf with tiny fringes",
    "obj_umbrella_rain": "cute plump open purple-and-blue umbrella canopy with three glossy blue raindrops falling above it",
    "obj_plate": "cute glossy cool-blue-rimmed dinner plate with rounded silver fork on left and knife on right",
    "obj_teapot": "cute plump rounded ceramic coral-red teapot with domed lid, spout, handle, and cute highlight",
    "obj_soap": "cute glossy rounded pastel-pink bar of bath soap with three shimmering light blue soap bubbles",
    # Wave 2 — obj 3
    "obj_gift": "cute plump glossy bright purple-blue gift box wrapped with bright golden-yellow ribbon and big bow",
    "obj_key": "cute plump glossy golden fairytale skeleton key with round heart-style handle and chunky teeth",
    "obj_bell": "cute plump glossy golden school handbell tilted slightly with small dark handle rim",
    "obj_puzzle": "cute plump glossy emerald-green single jigsaw puzzle piece with smooth rounded knobs",
    "obj_drum": "cute plump glossy red-and-gold toy parade drum with cream drumhead and two crossed wooden drumsticks",
    "obj_ski": "cute pair of glossy bright blue and red snow skis angled together with ski poles",
    "obj_sled": "cute cozy warm wooden winter sled with curved blue metal runners",
    "obj_hammer": "cute chunky cartoon toy carpenter hammer with warm orange wooden handle and rounded slate-blue head",
    "obj_teddy": "cute plump soft caramel-brown plush teddy bear sitting full body smiling, tiny red bowtie",
    # Wave 2 — obj + people
    "obj_chair": "cute plump cozy warm honey-brown wooden kids chair angled three-quarter view",
    "obj_watering": "cute plump glossy bright sky-blue garden watering can tilted slightly with three crisp water droplets",
    "obj_flag": "cute plump glossy coral-red triangular pennant flag waving on a shiny silver pole",
    "obj_loupe": "cute chunky cartoon magnifying glass detective loupe with bright sky-blue lens and warm orange handle",
    "obj_paws": "cute pair of plump soft caramel-brown cartoon animal paw prints angled playfully",
    "obj_basket": "cute cozy woven honey-brown rounded picnic basket with arched handle",
    "ppl_astronaut": "cute chubby cartoon astronaut kid in cool-blue-shaded white spacesuit with shiny cyan visor helmet",
    "ppl_wizard": "cute friendly cartoon wizard character icon with starry royal-purple pointed hat and cheerful smile",
    # Wave 2 — emotions 1
    "ppl_run": "cute cheerful cartoon kid running joyfully in profile, bright coral shirt and blue sneakers",
    "ppl_swim": "cute cheerful cartoon kid swimming happily in bright turquoise splashy wave crest",
    "ppl_zzz": "cute plump stacked floating 3D royal-blue and purple letters Zzz sleep symbol",
    "body_eyes": "cute pair of bright expressive cartoon eyes looking playfully to the side with white catchlights",
    "body_leg": "cute stylized soft peach cartoon bent leg wearing a bright blue sneaker shoe",
    "emo_yes": "cute plump glossy green-cuffed thumbs-up hand gesture icon, friendly rounded thumb pointing up",
    "emo_joke": "cute round glossy golden-yellow laughing-with-joy face icon with two bright sky-blue happy tear drops",
    "emo_smile": "cute round glossy golden-yellow smiling face icon with rosy pink cheeks and happy curved eyes",
    "emo_calm": "cute round glossy golden-yellow gentle peaceful smiling face icon with soft rosy cheeks",
    # Wave 2 — emotions 2
    "emo_happy": "cute round glossy golden-yellow beaming wide-smile happy face icon with rosy cheeks",
    "emo_yummy": "cute round glossy golden-yellow yummy face icon licking lips with cute pink tongue",
    "emo_wow": "cute round glossy golden-yellow amazed wide-eyed surprised face icon with cute O mouth",
    "emo_oops": "cute round glossy golden-yellow sheepish smiling face icon with tiny cute blue sweat drop",
    "emo_oh": "cute round glossy golden-yellow curious oh-mouth face icon (rounded O mouth)",
    "emo_yawn": "cute round glossy golden-yellow sleepy yawning face icon with closed squint eyes and open yawn",
    "emo_relax": "cute round glossy golden-yellow calm relieved smiling face icon with peaceful closed curved eyes",
    "emo_stretch": "cute cheerful cartoon kid stretching both arms up in a happy arch above head, colorful shirt",
    "emo_friends": "cute friendly warm cartoon handshake icon: two hands with blue and orange cuffs shaking warmly",
    # Wave 3 — v1.15.5 Workshop / Wardrobe (12 single 1x1 images → `process_art_pack.py single`)
    "obj_gem": "sparkling faceted cyan-turquoise diamond gem with bright white glints",
    "nat_boom": "playful comic explosion burst, spiky star-shaped boom cloud, bright yellow center fading to orange and red edges, small sparkles",
    "obj_antenna": "small friendly satellite dish antenna on a short stand, light gray-white dish, red receiver tip, curved blue signal waves",
    "shp_diamond_blue": "glossy rounded royal-blue rhombus standing on its point (playing-card diamond) with light-blue highlight",
    "body_brain": "simplified chubby bubblegum-pink cartoon brain of a few big soft lobes with gentle grooves, not anatomical, no face",
    "obj_target": "round red-and-white dartboard target with red bullseye and one blue-and-yellow dart in the center",
    "ppl_superhero": "cute smiling gender-neutral chibi child superhero, short brown hair, blue eye mask, red cape, blue suit with yellow star, fists on hips",
    "obj_gradcap": "graduation mortarboard cap, dark navy-indigo with golden tassel, three-quarter view",
    "ppl_detective": "cute smiling gender-neutral chibi child detective in brown checkered deerstalker hat and tan trench coat holding a golden magnifying glass",
    "obj_sunglasses": "cool sunglasses with dark charcoal glossy frame and blue-black lenses with diagonal white shine, front view",
    "obj_headphones": "over-ear headphones, front view, glossy purple headband and cups with coral-pink ear cushions",
    "ppl_explorer": "cute smiling little chibi kid explorer character bust (matching detective and wizard kids), wearing a tan safari pith helmet, khaki vest with pockets, binoculars around neck, rosy cheeks, sparkling dark eyes with double catchlights",
}

SHEETS: dict[str, list[str]] = {
    # Wave 1 (10 sheets = 90 icons: all 83 P1 + 7 top P2)
    "w1_animals_1": ["ani_cat", "ani_fish", "ani_elephant", "ani_butterfly", "ani_duck", "ani_chick_egg", "ani_chick", "ani_bee", "ani_cow"],
    "w1_animals_2": ["ani_bird", "ani_chicken", "ani_wolf", "ani_dog", "ani_frog", "ani_goat", "ani_mouse", "ani_turtle", "ani_beetle"],
    "w1_people_break": ["ani_flamingo", "ppl_mom", "ppl_girl", "ppl_calm_pose", "body_nose", "body_ear", "body_eye", "obj_window", "nat_wind"],
    "w1_food_1": ["food_strawberry", "food_apple_red", "food_apple_green", "food_mushroom", "food_carrot", "food_pear", "food_banana", "food_cheese", "food_lemon"],
    "w1_food_2": ["food_honey", "food_cookie", "food_nut", "food_juice", "food_bread", "food_milk", "food_watermelon", "food_soup", "food_icecream"],
    "w1_nature_1": ["nat_star", "nat_moon", "nat_moon_full", "nat_moon_new", "nat_sun", "nat_pine", "nat_tree", "nat_flower_pink", "nat_rose"],
    "w1_nature_2": ["nat_sunflower", "nat_daisy", "nat_tulip", "nat_hibiscus", "nat_clover", "nat_autumn_leaf", "nat_wave", "nat_drop", "nat_rainbow"],
    "w1_nature_obj": ["nat_snowflake", "nat_cloud", "nat_rain", "nat_snowman", "obj_rocket", "obj_car", "obj_bike", "obj_boat", "obj_bus"],
    "w1_obj_1": ["obj_train", "obj_house", "obj_house_garden", "obj_ball", "obj_balloon", "obj_books", "obj_book_open", "obj_pencil", "obj_tophat"],
    "w1_obj_top_p2": ["obj_sneaker", "obj_umbrella", "obj_crown", "nat_moon_half", "nat_moon_half2", "ani_dog_full", "ani_cow_face", "nat_leaf", "ppl_sleep"],
    # Wave 2 (11 sheets = 99 remaining P2/P3 icons)
    "w2_animals_1": ["ani_giraffe", "ani_pig", "ani_tiger", "ani_dolphin", "ani_octopus", "ani_squirrel", "ani_snail", "ani_caterpillar", "ani_whale"],
    "w2_animals_2": ["ani_whale_cute", "ani_eagle", "ani_dino", "ani_tropfish", "ani_crab", "ani_sheep", "ani_horse", "ani_penguin", "ani_polar_bear"],
    "w2_animals_food": ["ani_seal", "ani_rooster", "food_egg", "food_tea", "food_porridge", "food_grapes", "food_blueberry", "food_pepper", "food_onion"],
    "w2_food_nature": ["food_cucumber", "food_tomato", "food_cupcake", "nat_sprout", "nat_maple_leaf", "nat_snowcloud", "nat_mountain", "nat_rock", "nat_galaxy"],
    "w2_nature_obj": ["nat_saturn", "nat_comet", "nat_fire", "nat_ice", "nat_shell", "nat_xmas_tree", "nat_pumpkin", "nat_star_glow", "obj_plane"],
    "w2_obj_1": ["obj_satellite", "obj_bridge", "obj_road", "obj_beach", "obj_basketball", "obj_ruler", "obj_glasses", "obj_bow", "obj_cap"],
    "w2_obj_2": ["obj_coat", "obj_boot", "obj_socks", "obj_gloves", "obj_scarf", "obj_umbrella_rain", "obj_plate", "obj_teapot", "obj_soap"],
    "w2_obj_3": ["obj_gift", "obj_key", "obj_bell", "obj_puzzle", "obj_drum", "obj_ski", "obj_sled", "obj_hammer", "obj_teddy"],
    "w2_obj_ppl": ["obj_chair", "obj_watering", "obj_flag", "obj_loupe", "obj_paws", "obj_basket", "obj_notebook", "ppl_astronaut", "ppl_wizard"],
    "w2_emo_1": ["ppl_run", "ppl_swim", "ppl_zzz", "body_eyes", "body_leg", "emo_yes", "emo_joke", "emo_smile", "emo_calm"],
    "w2_emo_2": ["emo_happy", "emo_yummy", "emo_wow", "emo_oops", "emo_oh", "emo_yawn", "emo_relax", "emo_stretch", "emo_friends"],
}

WAVE_1 = [k for k in SHEETS if k.startswith("w1_")]
WAVE_2 = [k for k in SHEETS if k.startswith("w2_")]

STYLE_BLOCK = (
    "Match the exact visual art style of the attached reference sheet showing 6 friendly Russian fairytale mascots "
    "(glossy toy-like 3D vector illustration style like Duolingo ABC / Sago Mini): "
    "plump rounded friendly proportions, smooth saturated warm gradients, soft top-left white specular highlight, "
    "cute dark eyes with double white catchlights on animals and characters, rosy cheeks where fitting. "
    "NO harsh black outlines, NO hand-drawn sketch lines, NO text, NO letters, NO numbers, NO labels, "
    "NO borders, NO card boxes, NO grid lines, NO cast floor shadows or ground ellipses beneath objects. "
    "Background MUST be 100% pure flat uniform solid white (#FFFFFF). "
    "For any white or very light object (milk, cloud, snowman, daisy, polar bear, sheep, egg, snowflake), "
    "give it gentle cool sky-blue (#DCE8FF) or soft warm-cream edge shading just like the white bunny in the reference "
    "so its silhouette cleanly separates from the pure white background."
)


def build_grid_prompt(ids: list[str]) -> str:
    pos = [
        "Top-Left", "Top-Center", "Top-Right",
        "Middle-Left", "Middle-Center", "Middle-Right",
        "Bottom-Left", "Bottom-Center", "Bottom-Right",
    ]
    lines = [
        "Create a clean 3x3 icon sprite sheet (square 1:1 canvas) with EXACTLY 9 completely separate, "
        "centered, evenly spaced children's game icons arranged in 3 rows and 3 columns with VERY WIDE pure white (#FFFFFF) margins between every icon so nothing ever touches or overlaps:",
    ]
    for p_lbl, aid in zip(pos, ids):
        lines.append(f"- {p_lbl}: {DESCS[aid]}")
    lines.append("")
    lines.append(STYLE_BLOCK)
    return "\n".join(lines)


def build_single_prompt(aid: str) -> str:
    return (
        f"Create ONE single centered children's game icon on a square 1:1 pure solid white (#FFFFFF) canvas "
        f"with generous clean white margins (~15% padding on all four sides, nothing clipped or touching edges):\n"
        f"Subject: {DESCS[aid]}\n\n"
        f"{STYLE_BLOCK}"
    )


def call_gemini_image(prompt: str, ref_b64: str, model: str, use_size_2k: bool = True) -> bytes:
    api_key = os.environ.get("GEMINI_API_KEY_RAW")
    if not api_key:
        raise RuntimeError("Missing GEMINI_API_KEY_RAW environment variable")

    url = f"https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent"
    gen_cfg: dict = {"responseModalities": ["IMAGE"]}
    img_cfg: dict = {"aspectRatio": "1:1"}
    if use_size_2k:
        img_cfg["imageSize"] = "2K"
    gen_cfg["imageConfig"] = img_cfg

    payload = {
        "contents": [{
            "parts": [
                {"inlineData": {"mimeType": "image/png", "data": ref_b64}},
                {"text": prompt},
            ]
        }],
        "generationConfig": gen_cfg,
    }
    body = json.dumps(payload).encode("utf-8")

    last_err = None
    for attempt in range(4):
        req = urllib.request.Request(
            url,
            data=body,
            headers={
                "Content-Type": "application/json",
                "x-goog-api-key": api_key,
            },
            method="POST",
        )
        try:
            with urllib.request.urlopen(req, timeout=150) as resp:
                data = json.loads(resp.read().decode("utf-8"))
            cands = data.get("candidates") or []
            for cand in cands:
                parts = (cand.get("content") or {}).get("parts") or []
                for part in parts:
                    inline = part.get("inlineData") or part.get("inline_data")
                    if inline and inline.get("data"):
                        return base64.b64decode(inline["data"])
            raise RuntimeError(f"No image returned by {model}: {str(data)[:260]}")
        except urllib.error.HTTPError as e:
            err_txt = e.read().decode("utf-8", errors="ignore")[:300]
            last_err = f"HTTP {e.code}: {err_txt}"
            if e.code == 400 and use_size_2k and "imageSize" in err_txt:
                return call_gemini_image(prompt, ref_b64, model, use_size_2k=False)
            if e.code in (429, 500, 502, 503, 504) and attempt < 3:
                wait = 4 * (2 ** attempt)
                time.sleep(wait)
                continue
            raise RuntimeError(last_err)
        except Exception as e:
            last_err = f"{type(e).__name__}: {e}"
            if attempt < 3:
                time.sleep(3 * (2 ** attempt))
                continue
            raise RuntimeError(last_err)
    raise RuntimeError(str(last_err))


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("--model", default=DEFAULT_MODEL)
    ap.add_argument("--ref", default=DEFAULT_REF)
    ap.add_argument("--raw-dir", default=DEFAULT_RAW_DIR)
    ap.add_argument("--sheet", help="Comma-separated sheet name(s)")
    ap.add_argument("--wave", choices=["1", "2", "all"])
    ap.add_argument("--single", help="Comma-separated single asset ID(s) to regenerate")
    ap.add_argument("--workers", type=int, default=3)
    ap.add_argument("--overwrite", action="store_true")
    args = ap.parse_args()

    if not args.single:
        all_sheet_ids = [i for ids in SHEETS.values() for i in ids]
        assert len(all_sheet_ids) == len(set(all_sheet_ids)) and set(all_sheet_ids).issubset(DESCS), (
            f"Sheet/DESCS mismatch: sheets={len(all_sheet_ids)} unique={len(set(all_sheet_ids))} descs={len(DESCS)}"
        )

    ref_b64 = base64.b64encode(Path(args.ref).read_bytes()).decode("ascii")
    raw_dir = Path(args.raw_dir)
    raw_dir.mkdir(parents=True, exist_ok=True)

    jobs: list[tuple[str, str, Path]] = []
    if args.single:
        for aid in [s.strip() for s in args.single.split(",") if s.strip()]:
            if aid not in DESCS:
                sys.exit(f"Unknown asset ID: {aid}")
            jobs.append((f"single:{aid}", build_single_prompt(aid), raw_dir / f"single_{aid}.png"))
    else:
        targets: list[str] = []
        if args.sheet:
            targets = [s.strip() for s in args.sheet.split(",") if s.strip()]
        elif args.wave == "1":
            targets = WAVE_1
        elif args.wave == "2":
            targets = WAVE_2
        elif args.wave == "all":
            targets = WAVE_1 + WAVE_2
        else:
            sys.exit("Specify --sheet, --wave, or --single")
        for sn in targets:
            if sn not in SHEETS:
                sys.exit(f"Unknown sheet: {sn}")
            out = raw_dir / f"{sn}.png"
            if out.exists() and not args.overwrite:
                print(f"SKIP existing {out.name}")
                continue
            jobs.append((sn, build_grid_prompt(SHEETS[sn]), out))

    if not jobs:
        print("Nothing to generate.")
        return

    print(f"Generating {len(jobs)} image(s) with model={args.model} (workers={args.workers})...")
    failed = []
    with ThreadPoolExecutor(max_workers=max(1, args.workers)) as ex:
        futs = {ex.submit(call_gemini_image, prompt, ref_b64, args.model): (name, out) for name, prompt, out in jobs}
        for fut in as_completed(futs):
            name, out = futs[fut]
            try:
                img_bytes = fut.result()
                out.write_bytes(img_bytes)
                print(f"  OK  {name} -> {out.name} ({len(img_bytes) / 1024:.1f} KB)")
            except Exception as e:
                print(f"  ERR {name}: {e}", file=sys.stderr)
                failed.append((name, str(e)))
    if failed:
        print(f"FAILED {len(failed)}/{len(jobs)} jobs", file=sys.stderr)
        sys.exit(1)
    print(f"ALL {len(jobs)} JOBS SUCCEEDED")


if __name__ == "__main__":
    main()
