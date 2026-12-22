// Данные меню Food Construct. У каждого блюда есть keyword, name, price, category, kind, count и image.
window.FoodConstruct = window.FoodConstruct || {};
window.FoodConstruct.dishes = [
  {
    "keyword": "pumpkin_cream_soup",
    "name": "Крем-суп из тыквы",
    "price": 220,
    "category": "soup",
    "kind": "veg",
    "count": "280 г",
    "image": "assets/dishes/soup-pumpkin.jpg"
  },
  {
    "keyword": "borscht",
    "name": "Борщ со сметаной",
    "price": 240,
    "category": "soup",
    "kind": "meat",
    "count": "300 г",
    "image": "assets/dishes/soup-borscht.jpg"
  },
  {
    "keyword": "chicken_noodle_soup",
    "name": "Куриный суп с лапшой",
    "price": 230,
    "category": "soup",
    "kind": "meat",
    "count": "300 г",
    "image": "assets/dishes/soup-chicken-noodle.jpg"
  },
  {
    "keyword": "fish_ukha",
    "name": "Уха с лососем и зеленью",
    "price": 290,
    "category": "soup",
    "kind": "fish",
    "count": "300 г",
    "image": "assets/dishes/soup-ukha.jpg"
  },
  {
    "keyword": "seafood_tomato_soup",
    "name": "Томатный суп с морепродуктами",
    "price": 320,
    "category": "soup",
    "kind": "fish",
    "count": "300 г",
    "image": "assets/dishes/soup-seafood-tomato.jpg"
  },
  {
    "keyword": "carrot_cream_soup",
    "name": "Морковный крем-суп",
    "price": 210,
    "category": "soup",
    "kind": "veg",
    "count": "280 г",
    "image": "assets/dishes/soup-carrot-cream.jpg"
  },
  {
    "keyword": "teriyaki_chicken",
    "name": "Курица терияки с рисом",
    "price": 390,
    "category": "main",
    "kind": "meat",
    "count": "320 г",
    "image": "assets/dishes/main-teriyaki.jpg"
  },
  {
    "keyword": "salmon_vegetables",
    "name": "Лосось с овощами",
    "price": 490,
    "category": "main",
    "kind": "fish",
    "count": "310 г",
    "image": "assets/dishes/main-salmon.jpg"
  },
  {
    "keyword": "homemade_cutlet",
    "name": "Домашняя котлета с пюре",
    "price": 360,
    "category": "main",
    "kind": "meat",
    "count": "330 г",
    "image": "assets/dishes/main-cutlet.jpg"
  },
  {
    "keyword": "cod_lemon",
    "name": "Запечённая треска с лимоном",
    "price": 450,
    "category": "main",
    "kind": "fish",
    "count": "310 г",
    "image": "assets/dishes/main-cod.jpg"
  },
  {
    "keyword": "mushroom_stroganoff",
    "name": "Грибной строганов с пюре",
    "price": 340,
    "category": "main",
    "kind": "veg",
    "count": "300 г",
    "image": "assets/dishes/main-mushroom-stroganoff.jpg"
  },
  {
    "keyword": "vegetable_ratatouille",
    "name": "Овощной рататуй",
    "price": 320,
    "category": "main",
    "kind": "veg",
    "count": "280 г",
    "image": "assets/dishes/main-ratatouille.jpg"
  },
  {
    "keyword": "tuna_salad",
    "name": "Салат с тунцом и яйцом",
    "price": 330,
    "category": "salad",
    "kind": "fish",
    "count": "230 г",
    "image": "assets/dishes/salad-tuna.jpg"
  },
  {
    "keyword": "chicken_salad",
    "name": "Салат с курицей и сухариками",
    "price": 290,
    "category": "salad",
    "kind": "meat",
    "count": "230 г",
    "image": "assets/dishes/salad-chicken.jpg"
  },
  {
    "keyword": "greek_salad",
    "name": "Греческий салат",
    "price": 260,
    "category": "salad",
    "kind": "veg",
    "count": "220 г",
    "image": "assets/dishes/salad-greek.jpg"
  },
  {
    "keyword": "caprese",
    "name": "Капрезе с томатами и моцареллой",
    "price": 290,
    "category": "salad",
    "kind": "veg",
    "count": "200 г",
    "image": "assets/dishes/salad-caprese.jpg"
  },
  {
    "keyword": "avocado_cucumber_salad",
    "name": "Салат с авокадо и огурцом",
    "price": 280,
    "category": "salad",
    "kind": "veg",
    "count": "210 г",
    "image": "assets/dishes/salad-avocado.jpg"
  },
  {
    "keyword": "beet_walnut_salad",
    "name": "Салат из свёклы с орехами",
    "price": 240,
    "category": "salad",
    "kind": "veg",
    "count": "210 г",
    "image": "assets/dishes/salad-beet.jpg"
  },
  {
    "keyword": "berry_mors",
    "name": "Ягодный морс",
    "price": 120,
    "category": "drink",
    "kind": "cold",
    "count": "250 мл",
    "image": "assets/dishes/drink-berry-mors.jpg"
  },
  {
    "keyword": "orange_juice",
    "name": "Апельсиновый сок",
    "price": 150,
    "category": "drink",
    "kind": "cold",
    "count": "250 мл",
    "image": "assets/dishes/drink-orange-juice.jpg"
  },
  {
    "keyword": "mint_lemonade",
    "name": "Лимонад с мятой",
    "price": 140,
    "category": "drink",
    "kind": "cold",
    "count": "300 мл",
    "image": "assets/dishes/drink-lemonade.jpg"
  },
  {
    "keyword": "black_tea",
    "name": "Чёрный чай с лимоном",
    "price": 90,
    "category": "drink",
    "kind": "hot",
    "count": "250 мл",
    "image": "assets/dishes/drink-black-tea.jpg"
  },
  {
    "keyword": "cappuccino",
    "name": "Капучино",
    "price": 170,
    "category": "drink",
    "kind": "hot",
    "count": "200 мл",
    "image": "assets/dishes/drink-cappuccino.jpg"
  },
  {
    "keyword": "hot_berry_tea",
    "name": "Горячий ягодный чай",
    "price": 160,
    "category": "drink",
    "kind": "hot",
    "count": "300 мл",
    "image": "assets/dishes/drink-hot-berry-tea.jpg"
  },
  {
    "keyword": "chocolate_truffles",
    "name": "Шоколадные трюфели",
    "price": 180,
    "category": "dessert",
    "kind": "small",
    "count": "80 г",
    "image": "assets/dishes/dessert-truffles.jpg"
  },
  {
    "keyword": "macarons",
    "name": "Пирожные макарон",
    "price": 210,
    "category": "dessert",
    "kind": "small",
    "count": "90 г",
    "image": "assets/dishes/dessert-macarons.jpg"
  },
  {
    "keyword": "panna_cotta",
    "name": "Панна-котта с ягодами",
    "price": 190,
    "category": "dessert",
    "kind": "small",
    "count": "120 г",
    "image": "assets/dishes/dessert-panna-cotta.jpg"
  },
  {
    "keyword": "cheesecake",
    "name": "Чизкейк с ягодным соусом",
    "price": 280,
    "category": "dessert",
    "kind": "medium",
    "count": "160 г",
    "image": "assets/dishes/dessert-cheesecake.jpg"
  },
  {
    "keyword": "apple_strudel",
    "name": "Яблочный штрудель",
    "price": 260,
    "category": "dessert",
    "kind": "medium",
    "count": "170 г",
    "image": "assets/dishes/dessert-strudel.jpg"
  },
  {
    "keyword": "napoleon_cake",
    "name": "Торт «Наполеон»",
    "price": 350,
    "category": "dessert",
    "kind": "large",
    "count": "240 г",
    "image": "assets/dishes/dessert-napoleon.jpg"
  }
];
