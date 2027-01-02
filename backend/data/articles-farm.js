'use strict';
/** Guides for livestock and horses. The format is explained in articles.js. */
const S = {
  merckAnaplasma: ['Merck Veterinary Manual: Anaplasmosis in ruminants', 'https://www.merckvetmanual.com/circulatory-system/blood-parasites/anaplasmosis-in-ruminants'],
  woahBabesia: ['WOAH: Bovine babesiosis (PDF)', 'https://www.woah.org/app/uploads/2021/03/bovine-babesiosis-1.pdf'],
  woahTheileria: ['WOAH: Theileriosis (PDF)', 'https://www.woah.org/fileadmin/Home/eng/Animal_Health_in_the_World/docs/pdf/Disease_cards/THEILERIOSIS.pdf'],
  whoCchf: ['WHO: Crimean-Congo haemorrhagic fever', 'https://www.who.int/news-room/fact-sheets/detail/crimean-congo-haemorrhagic-fever'],
  merckEntero: ['Merck Veterinary Manual: Enterotoxemias in animals', 'https://www.merckvetmanual.com/infectious-diseases/clostridial-diseases/enterotoxemias-in-animals'],
  merckGoatFeed: ['Merck Veterinary Manual: Nutritional diseases of goats', 'https://www.merckvetmanual.com/management-and-nutrition/nutrition-goats/nutritional-diseases-of-goats'],
  merckSheepFeed: ['Merck Veterinary Manual: Nutritional diseases of sheep', 'https://www.merckvetmanual.com/management-and-nutrition/nutrition-sheep/nutritional-diseases-of-sheep'],
  umnColic: ['University of Minnesota Extension: Colic in your horse', 'https://extension.umn.edu/horse-health/colic-your-horse'],
  psuColic: ['Penn State Extension: When to call the equine vet', 'https://extension.psu.edu/when-to-call-the-equine-vet'],
  merckColic: ['Merck Veterinary Manual: Colic in horses', 'https://www.merckvetmanual.com/horse-owners/digestive-disorders-of-horses/colic-in-horses'],
  merckStrangles: ['Merck Veterinary Manual: Strangles in horses', 'https://www.merckvetmanual.com/respiratory-system/respiratory-diseases-of-horses/strangles-in-horses'],
  umnStrangles: ['University of Minnesota Extension: Strangles in horses', 'https://extension.umn.edu/horse-health/strangles-horses'],
  aaepStrangles: ['AAEP: Strangles guidelines (PDF)', 'https://aaep.org/wp-content/uploads/2020/01/Strangles-Infectious-Disease-Guidelines_final.pdf'],
  merckLaminitis: ['Merck Veterinary Manual: Laminitis in horses', 'https://www.merckvetmanual.com/musculoskeletal-system/disorders-of-the-foot-in-horses/laminitis-in-horses'],
  aaepLaminitis: ['AAEP: Learn to recognize the signs of laminitis (PDF)', 'https://aaep.org/wp-content/uploads/2024/02/Learn_to_Recognize_the_Signs_of_Laminitis.pdf'],
  merckCocci: ['Merck Veterinary Manual: Overview of coccidiosis in animals', 'https://www.merckvetmanual.com/digestive-system/coccidiosis/overview-of-coccidiosis-in-animals'],
  merckCocciGoat: ['Merck Veterinary Manual: Coccidiosis of goats', 'https://www.merckvetmanual.com/digestive-system/coccidiosis/coccidiosis-of-goats'],
  merckCocciBird: ['Merck Veterinary Manual: Diseases of backyard poultry', 'https://www.merckvetmanual.com/exotic-and-laboratory-animals/backyard-poultry/common-infectious-diseases-in-backyard-poultry'],
  merckErysipelas: ['Merck Veterinary Manual: Swine erysipelas', 'https://www.merckvetmanual.com/infectious-diseases/erysipelothrix-rhusiopathiae-infection/swine-erysipelas'],
  faoPig: ['FAO: Skin infections of pigs', 'https://www.fao.org/4/t0690e/t0690e06.htm'],
  woahSurra: ['WOAH: Trypanosoma evansi infections, including surra (PDF)', 'https://www.woah.org/fileadmin/Home/eng/Animal_Health_in_the_World/docs/pdf/Disease_cards/TRYPANO_EVANSI.pdf'],
  merckTryp: ['Merck Veterinary Manual: Trypanosomiasis in animals', 'https://www.merckvetmanual.com/circulatory-system/blood-parasites/trypanosomiasis-in-animals'],
};

module.exports = {
  'ticks-tick-fever': {
    sources: [S.merckAnaplasma, S.woahBabesia, S.woahTheileria, S.whoCchf],
    en: {
      answer: 'Ticks suck blood and can pass on parasites that destroy red blood cells. This is tick fever. Animals get a high fever, stop eating, turn weak and have pale or yellow gums. In cattle the urine may turn red or brown. Call a vet the same day, because the right medicine works best early. Wear gloves when you remove ticks: they can make people ill too.',
      spread: 'A tick bites a sick or carrier animal, then a healthy one. Different parasites cause different fevers: babesiosis, anaplasmosis and theileriosis in livestock, and similar diseases in dogs and horses. The risk rises in warm months. Cattle brought in from a tick-free area, and imported or crossbred dairy cows, are often hit hardest. Needles used on several animals can spread some of them as well.',
      signs: ['High fever, dullness, no appetite and a sudden drop in milk', 'Pale gums and inner eyelids, which may later turn yellow', 'Red, brown or coffee-colored urine, most typical of babesiosis', 'Swollen lumps (lymph nodes) in front of the shoulder or below the ear, with coughing or hard breathing, typical of theileriosis', 'Staggering, collapse or convulsions in severe cases', 'In dogs: fever, tiredness, swollen joints, pale gums or nosebleeds'],
      dos: ['Call the vet and describe the urine color and the gums.', 'Keep the animal in shade with water close by, and move it as little as possible.', 'Put on gloves. Hold the tick close to the skin with fine tweezers and pull straight out without twisting.', 'Drop ticks into a closed jar of spirit, then wash your hands and the bite.', 'Check the rest of the herd: ears, udder, under the tail, and between the legs.'],
      donts: ['Do not crush ticks with your fingers.', 'Do not burn ticks or cover them with oil, kerosene or petrol while they are on the animal.', 'Do not use cattle tick medicine on dogs, or dog products on cats. Permethrin can kill cats.', 'Do not drive a weak, pale animal a long way. It can collapse.'],
      vet: 'A drop of blood under a microscope often shows which parasite it is. That matters, because each needs a different medicine. Very pale animals may need a blood transfusion or fluids. The vet can also plan tick control for the whole farm, and tell you how long to keep milk and meat out of use.',
      faq: [
        ['Are ticks dangerous for people?', 'Yes. In Pakistan some ticks on livestock carry Crimean-Congo fever (Congo virus), which can kill up to 40% of people who get it. Wear gloves and long sleeves when you handle ticks or slaughter animals. Go to a hospital quickly if you get a sudden fever within two weeks.'],
        ['How often should I check for ticks?', 'Every day in the warm season if animals graze or dogs go outdoors. A tick removed early has less time to pass on disease.'],
        ['Why did only the adult cow get sick, and not the calf?', 'With some tick fevers, such as anaplasmosis, calves under a year usually have mild signs, while older cattle can become severely ill.'],
      ],
    },
    ur: {
      answer: 'چیچڑ خون چوستے ہیں اور ایسے طفیلیے منتقل کر سکتے ہیں جو خون کے سرخ خلیے تباہ کرتے ہیں۔ اسے چیچڑ بخار کہتے ہیں۔ جانور کو تیز بخار ہوتا ہے، وہ کھانا چھوڑ دیتا ہے، کمزور ہو جاتا ہے اور مسوڑھے زرد یا پیلے ہو جاتے ہیں۔ گائے بھینس میں پیشاب سرخ یا بھورا ہو سکتا ہے۔ اسی دن ڈاکٹر کو بلائیں، کیونکہ درست دوا شروع میں سب سے زیادہ کام کرتی ہے۔ چیچڑ نکالتے وقت دستانے پہنیں: یہ انسانوں کو بھی بیمار کر سکتے ہیں۔',
      spread: 'چیچڑ پہلے بیمار یا کیریئر جانور کو کاٹتا ہے، پھر صحت مند کو۔ مختلف طفیلیوں سے مختلف بخار ہوتے ہیں: مویشیوں میں بیبیزیا، اینا پلازما اور تھیلیریا، اور کتوں اور گھوڑوں میں اسی طرح کی بیماریاں۔ گرم مہینوں میں خطرہ بڑھ جاتا ہے۔ چیچڑ سے پاک علاقے سے آنے والے جانور اور ولایتی یا کراس نسل کی دودھ والی گائے اکثر زیادہ متاثر ہوتی ہیں۔ ایک ہی سوئی کئی جانوروں پر لگانے سے بھی کچھ بیماریاں پھیل سکتی ہیں۔',
      signs: ['تیز بخار، سستی، بھوک ختم اور دودھ میں اچانک کمی', 'مسوڑھے اور آنکھ کے اندر کا حصہ زرد، جو بعد میں پیلا ہو سکتا ہے', 'سرخ، بھورا یا کافی کے رنگ کا پیشاب، خاص طور پر بیبیزیا میں', 'کندھے کے آگے یا کان کے نیچے سوجے غدود، ساتھ کھانسی یا مشکل سانس، خاص طور پر تھیلیریا میں', 'شدید صورت میں لڑکھڑانا، گر جانا یا جھٹکے', 'کتوں میں: بخار، سستی، سوجے جوڑ، زرد مسوڑھے یا ناک سے خون'],
      dos: ['ڈاکٹر کو بلائیں اور پیشاب اور مسوڑھوں کا رنگ بتائیں۔', 'جانور کو سائے میں رکھیں، پانی قریب ہو، اور اسے کم سے کم چلائیں۔', 'دستانے پہنیں۔ باریک چمٹی سے چیچڑ کو جلد کے قریب سے پکڑیں اور بغیر گھمائے سیدھا کھینچیں۔', 'چیچڑ کو اسپرٹ والی بند بوتل میں ڈالیں، پھر ہاتھ اور کاٹے کی جگہ دھوئیں۔', 'باقی جانور بھی دیکھیں: کان، تھن، دم کے نیچے اور ٹانگوں کے درمیان۔'],
      donts: ['چیچڑ کو انگلیوں سے نہ کچلیں۔', 'جانور پر لگے چیچڑ کو نہ جلائیں اور نہ اس پر تیل، مٹی کا تیل یا پٹرول لگائیں۔', 'مویشیوں کی چیچڑ والی دوا کتوں پر، یا کتوں کی دوا بلیوں پر نہ لگائیں۔ پرمیتھرین بلی کو مار سکتی ہے۔', 'کمزور اور زرد جانور کو دور تک نہ چلائیں۔ وہ گر سکتا ہے۔'],
      vet: 'خون کا ایک قطرہ خوردبین سے دیکھنے پر اکثر پتہ چل جاتا ہے کہ کون سا طفیلیہ ہے۔ یہ ضروری ہے کیونکہ ہر ایک کی دوا الگ ہے۔ بہت زرد جانور کو خون یا ڈرپ کی ضرورت ہو سکتی ہے۔ ڈاکٹر پورے فارم کے لیے چیچڑ کنٹرول کا منصوبہ بھی بنا سکتا ہے، اور بتائے گا کہ دودھ اور گوشت کتنے دن استعمال نہ کریں۔',
      faq: [
        ['کیا چیچڑ انسانوں کے لیے خطرناک ہیں؟', 'جی ہاں۔ پاکستان میں مویشیوں کے کچھ چیچڑ کانگو وائرس رکھتے ہیں، جس سے بیمار ہونے والے 40 فیصد تک لوگ مر سکتے ہیں۔ چیچڑ نکالتے یا جانور ذبح کرتے وقت دستانے اور پوری آستین پہنیں۔ دو ہفتے کے اندر اچانک بخار ہو تو فوراً ہسپتال جائیں۔'],
        ['چیچڑ کتنی بار دیکھنے چاہییں؟', 'گرم موسم میں اگر جانور چرتے ہوں یا کتے باہر جاتے ہوں تو روزانہ۔ جلد نکالا گیا چیچڑ بیماری منتقل کرنے کا کم وقت پاتا ہے۔'],
        ['صرف بڑی گائے بیمار ہوئی، بچھڑا کیوں نہیں؟', 'کچھ چیچڑ بخاروں، جیسے اینا پلازما، میں ایک سال سے چھوٹے بچھڑوں کو ہلکی علامات ہوتی ہیں جبکہ بڑے جانور شدید بیمار ہو سکتے ہیں۔'],
      ],
    },
  },

  enterotoxemia: {
    sources: [S.merckEntero, S.merckGoatFeed, S.merckSheepFeed],
    en: {
      answer: 'Enterotoxemia, also called pulpy kidney or overeating disease, kills sheep, goats and calves very fast. Bacteria that normally live in the gut multiply after a sudden rich meal and release a poison. Often the best-growing animal is simply found dead. Call a vet immediately, take the whole group off rich feed, and prevent it with vaccination and slow feed changes.',
      spread: 'It does not pass from animal to animal like a cold. The bacteria, Clostridium perfringens, are already in the gut and the soil. Trouble starts when animals suddenly eat a lot of grain, concentrate, bread, milk or lush young grass. Several animals on the same feed can fall ill together.',
      signs: ['Sudden death with no warning, often in strong, fast-growing lambs or kids', 'Dullness, belly pain, crying out or kicking at the belly', 'Staggering, head pulled back, paddling legs and convulsions', 'Watery diarrhea, sometimes with blood, which is more common in goats', 'A swollen belly'],
      dos: ['Call the vet and tell them exactly what changed in the feed.', 'Take all animals off grain and rich pasture, and give dry hay and clean water.', 'Keep the sick animal on its chest, in shade, on soft ground.', 'Keep a dead animal for the vet to examine. It can show the cause and save the others.'],
      donts: ['Do not give oil, soda or home mixtures to an animal that is having convulsions or cannot swallow.', 'Do not put the group back on the same feed the next day.', 'Do not eat or sell meat from animals that died suddenly.'],
      vet: 'The vet may give antitoxin, fluids, pain relief and antibiotics, but the poison works so fast that many animals die despite treatment. The most useful step is often to protect the rest of the flock with antitoxin or vaccine.',
      faq: [
        ['How does vaccination work for enterotoxemia?', 'Animals need two doses a few weeks apart, then regular boosters. Vaccinate mothers before they give birth, so they pass protection to the newborn in the first milk (colostrum). Make sure every lamb or kid drinks it early.'],
        ['How slowly should I change the feed?', 'Increase grain or green feed a little each day over one to two weeks, give hay first, and split concentrate into small meals.'],
        ['Why do the healthiest animals die?', 'The strongest animals eat the most, so they take in the most rich feed and make the most poison.'],
      ],
    },
    ur: {
      answer: 'اینٹروٹاکسیمیا، جسے پلپی کڈنی یا زیادہ کھانے کی بیماری بھی کہتے ہیں، بھیڑ، بکری اور بچھڑوں کو بہت تیزی سے مارتی ہے۔ آنت میں پہلے سے موجود بیکٹیریا اچانک زیادہ طاقتور خوراک ملنے پر بڑھتے ہیں اور زہر خارج کرتے ہیں۔ اکثر سب سے اچھا پلا ہوا جانور اچانک مردہ ملتا ہے۔ فوراً ڈاکٹر کو بلائیں، پورے گروپ سے طاقتور خوراک ہٹا دیں، اور بچاؤ کے لیے ٹیکے لگوائیں اور خوراک آہستہ بدلیں۔',
      spread: 'یہ نزلے کی طرح ایک جانور سے دوسرے کو نہیں لگتی۔ کلوسٹریڈیم نامی بیکٹیریا پہلے سے آنت اور مٹی میں ہوتے ہیں۔ مسئلہ تب ہوتا ہے جب جانور اچانک بہت زیادہ دانہ، ونڈا، روٹی، دودھ یا نرم سبز چارہ کھا لے۔ ایک ہی خوراک کھانے والے کئی جانور ایک ساتھ بیمار ہو سکتے ہیں۔',
      signs: ['بغیر کسی علامت کے اچانک موت، اکثر تیزی سے بڑھنے والے تندرست بچوں میں', 'سستی، پیٹ میں درد، چیخنا یا پیٹ پر لات مارنا', 'لڑکھڑانا، سر پیچھے کھنچنا، ٹانگیں چلانا اور جھٹکے', 'پتلے دست، کبھی خون کے ساتھ، جو بکریوں میں زیادہ عام ہے', 'پھولا ہوا پیٹ'],
      dos: ['ڈاکٹر کو بلائیں اور بتائیں کہ خوراک میں کیا بدلا تھا۔', 'سب جانوروں کو دانے اور بھرپور چراگاہ سے ہٹا کر خشک چارہ اور صاف پانی دیں۔', 'بیمار جانور کو سینے کے بل، سائے میں نرم زمین پر رکھیں۔', 'مردہ جانور ڈاکٹر کے معائنے کے لیے رکھیں۔ اس سے وجہ معلوم ہو کر باقی بچ سکتے ہیں۔'],
      donts: ['جس جانور کو جھٹکے ہوں یا جو نگل نہ سکے اسے تیل، سوڈا یا گھریلو ٹوٹکا نہ پلائیں۔', 'اگلے دن گروپ کو وہی خوراک دوبارہ نہ دیں۔', 'اچانک مرنے والے جانور کا گوشت نہ کھائیں اور نہ بیچیں۔'],
      vet: 'ڈاکٹر اینٹی ٹاکسن، ڈرپ، درد کی دوا اور اینٹی بائیوٹک دے سکتا ہے، لیکن زہر اتنی تیزی سے اثر کرتا ہے کہ علاج کے باوجود کئی جانور مر جاتے ہیں۔ اکثر سب سے مفید قدم باقی ریوڑ کو اینٹی ٹاکسن یا ٹیکے سے بچانا ہوتا ہے۔',
      faq: [
        ['اس بیماری کا ٹیکہ کیسے لگتا ہے؟', 'جانور کو چند ہفتوں کے وقفے سے دو خوراکیں، پھر باقاعدہ بوسٹر چاہیے۔ ماؤں کو بچہ دینے سے پہلے ٹیکہ لگوائیں تاکہ پہلا دودھ (بوہلی) بچے کو تحفظ دے۔ ہر بچہ اسے جلد پیے۔'],
        ['خوراک کتنی آہستہ بدلیں؟', 'دانہ یا سبز چارہ ایک سے دو ہفتے میں روز تھوڑا تھوڑا بڑھائیں، پہلے خشک چارہ دیں، اور ونڈا کئی چھوٹے حصوں میں دیں۔'],
        ['سب سے صحت مند جانور ہی کیوں مرتے ہیں؟', 'طاقتور جانور سب سے زیادہ کھاتے ہیں، اس لیے ان کے اندر سب سے زیادہ زہر بنتا ہے۔'],
      ],
    },
  },

  'equine-colic': {
    sources: [S.umnColic, S.psuColic, S.merckColic],
    en: {
      answer: 'Colic means belly pain in a horse. Signs are pawing, looking at the side, lying down and getting up, rolling, sweating and passing little or no manure. Take the feed away and call a vet at the first signs. More than 80% of cases respond well to treatment on the farm, but some are twisted guts that need surgery within hours.',
      spread: 'Colic is not contagious. Gas, a blockage of dry feed, sand, worms, a sudden change of feed, too little water and a twisted gut can all cause it. Often no clear reason is found. Horses that stand in a stable all day and eat a lot of grain are at more risk.',
      signs: ['Pawing the ground, turning to look at the side, curling the upper lip', 'Lying down and getting up again and again, or rolling', 'Kicking at the belly, or stretching as if to urinate', 'No appetite, and few, small, dry or no droppings', 'Sweating and fast breathing without exercise', 'Danger signs: violent rolling, a swollen belly, dark red or purple gums, pain that lasts more than 15 to 30 minutes'],
      dos: ['Remove all feed. Leave water unless the vet says otherwise.', 'Call the vet, and report the heart rate, the gum color, the last droppings and any feed change.', 'Walk the horse gently for short periods if that keeps it from rolling.', 'If it is lying quietly, let it rest.', 'Clear the stable of anything that could injure it, and arrange transport in case surgery is needed.'],
      donts: ['Do not give painkillers before speaking to the vet. They can hide a twisted gut.', 'Do not walk the horse for hours until it is exhausted.', 'Do not pour oil or any liquid down its throat. It can enter the lungs.', 'Do not stand close to a horse that is rolling.'],
      vet: 'The vet checks the heart, gums and gut sounds, feels the bowel from inside, and may pass a tube through the nose into the stomach. Pain relief, fluids and laxatives through the tube solve most cases. A twist, or pain that returns, needs a hospital quickly.',
      faq: [
        ['Should I keep a horse with colic walking?', 'Gentle walking can ease mild pain and stop rolling. It does not cure colic, and too much exhausts the horse. Never let walking delay the call to the vet.'],
        ['How can I lower the risk of colic?', 'Give constant clean water, mostly hay or grass, small grain meals, slow feed changes, daily movement, dental checks and worm control that your vet advises. Do not feed on bare sand.'],
        ['When is it safe to feed again?', 'Only when the vet agrees, usually after the pain has gone and the horse has passed droppings. Start with small amounts of soft hay or grass.'],
      ],
    },
    ur: {
      answer: 'کولک کا مطلب گھوڑے کے پیٹ کا درد ہے۔ علامات زمین کھرچنا، پہلو کی طرف دیکھنا، بار بار بیٹھنا اور اٹھنا، لوٹنا، پسینہ اور لید کم یا بند ہونا ہیں۔ خوراک ہٹا دیں اور پہلی علامت پر ڈاکٹر کو بلائیں۔ 80 فیصد سے زیادہ کیس فارم پر ہی علاج سے ٹھیک ہو جاتے ہیں، لیکن کچھ میں آنت مڑ جاتی ہے جس کے لیے چند گھنٹوں میں آپریشن چاہیے۔',
      spread: 'کولک ایک سے دوسرے کو نہیں لگتا۔ گیس، خشک خوراک کی رکاوٹ، ریت، پیٹ کے کیڑے، خوراک کی اچانک تبدیلی، کم پانی اور آنت کا مڑنا اس کی وجہ ہو سکتے ہیں۔ اکثر کوئی واضح وجہ نہیں ملتی۔ جو گھوڑے سارا دن اصطبل میں کھڑے رہیں اور زیادہ دانہ کھائیں وہ زیادہ خطرے میں ہیں۔',
      signs: ['زمین کھرچنا، مڑ کر پہلو دیکھنا، اوپر کا ہونٹ موڑنا', 'بار بار بیٹھنا اور اٹھنا، یا لوٹنا', 'پیٹ پر لات مارنا، یا پیشاب کی طرح جسم کھینچنا', 'بھوک ختم، اور لید کم، چھوٹی، خشک یا بالکل نہیں', 'محنت کے بغیر پسینہ اور تیز سانس', 'خطرے کی علامات: زور سے لوٹنا، پھولا پیٹ، گہرے سرخ یا جامنی مسوڑھے، 15 سے 30 منٹ سے زیادہ درد'],
      dos: ['تمام خوراک ہٹا دیں۔ پانی رہنے دیں جب تک ڈاکٹر منع نہ کرے۔', 'ڈاکٹر کو بلائیں اور دل کی رفتار، مسوڑھوں کا رنگ، آخری لید اور خوراک کی تبدیلی بتائیں۔', 'اگر اس سے لوٹنا رکے تو تھوڑی دیر آہستہ چلائیں۔', 'خاموشی سے لیٹا ہو تو آرام کرنے دیں۔', 'اصطبل سے چوٹ لگانے والی چیزیں ہٹا دیں، اور آپریشن کی ضرورت کے لیے گاڑی کا انتظام رکھیں۔'],
      donts: ['ڈاکٹر سے بات کیے بغیر درد کی دوا نہ دیں۔ یہ آنت کے مڑنے کو چھپا سکتی ہے۔', 'گھوڑے کو گھنٹوں چلا کر نہ تھکائیں۔', 'تیل یا کوئی چیز زبردستی گلے میں نہ ڈالیں۔ یہ پھیپھڑوں میں جا سکتی ہے۔', 'لوٹتے ہوئے گھوڑے کے قریب نہ کھڑے ہوں۔'],
      vet: 'ڈاکٹر دل، مسوڑھے اور آنتوں کی آواز دیکھتا ہے، اندر سے آنت کا معائنہ کرتا ہے اور ناک کے راستے معدے میں نالی ڈال سکتا ہے۔ درد کی دوا، ڈرپ اور نالی سے قبض کشا دوا زیادہ تر کیس حل کر دیتی ہے۔ آنت مڑی ہو یا درد واپس آئے تو جلد ہسپتال جانا ضروری ہے۔',
      faq: [
        ['کیا کولک والے گھوڑے کو چلاتے رہنا چاہیے؟', 'ہلکا چلانا معمولی درد کم کر سکتا ہے اور لوٹنے سے روکتا ہے۔ یہ علاج نہیں، اور زیادہ چلانا گھوڑے کو تھکا دیتا ہے۔ چلانے کی وجہ سے ڈاکٹر کو بلانے میں دیر نہ کریں۔'],
        ['کولک کا خطرہ کیسے کم کروں؟', 'ہر وقت صاف پانی، زیادہ تر گھاس یا خشک چارہ، دانے کے چھوٹے حصے، خوراک کی آہستہ تبدیلی، روزانہ حرکت، دانتوں کا معائنہ اور ڈاکٹر کے مشورے سے کیڑوں کی دوا۔ ریت پر خوراک نہ ڈالیں۔'],
        ['دوبارہ خوراک کب دیں؟', 'صرف ڈاکٹر کی اجازت سے، عموماً جب درد ختم ہو اور لید آ جائے۔ نرم گھاس کی تھوڑی مقدار سے شروع کریں۔'],
      ],
    },
  },

  strangles: {
    sources: [S.merckStrangles, S.umnStrangles, S.aaepStrangles],
    en: {
      answer: 'Strangles is a very contagious bacterial infection of horses, donkeys and mules. It starts with fever, then thick yellow nasal discharge and hot, swollen lumps under the jaw that may burst with pus. Most animals recover in a few weeks with good nursing. Separate the horse at the first fever, stop all horse movement, and call a vet the same day.',
      spread: 'The bacteria, Streptococcus equi, pass by nose-to-nose contact and on buckets, water troughs, halters, hands and clothes. Signs appear 3 to 14 days after contact. About 1 in 10 recovered horses becomes a carrier that looks healthy but keeps spreading it. Young horses are hit most.',
      signs: ['Fever, usually the first sign, one or two days before anything else', 'Dullness and poor appetite', 'Runny nose, clear at first, then thick and yellow', 'Hot, painful swelling under the jaw or behind the cheek, which may burst', 'Trouble swallowing, or holding the head stretched out', 'Danger sign: noisy, hard breathing. The swelling can press on the throat'],
      dos: ['Isolate the horse, and give it its own bucket, feed tub, halter and grooming tools.', 'Take the temperature of every other horse twice a day, and isolate any with a fever straight away.', 'Care for healthy horses first and sick ones last. Change clothes and wash your hands.', 'Offer soft, wet feed at a comfortable height, and clean water.', 'Ask the vet whether warm packs on the lump would help.'],
      donts: ['Do not let horses share a water trough.', 'Do not cut open a lump yourself.', 'Do not take any horse from the farm to a race, fair or market.', 'Do not start antibiotics without the vet. They are not right for every case.'],
      vet: 'The vet confirms it with a swab or pus sample. Many horses need only rest, pain relief and care of the open abscess. Antibiotics are used when breathing is difficult or the horse is very ill. Before the horse rejoins others, the vet may test that it is no longer a carrier.',
      faq: [
        ['How long should a new horse be kept apart?', 'Two to three weeks (14 to 21 days), with a daily temperature check. This is the best protection for the rest of the stable.'],
        ['Is there a vaccine for strangles?', 'There is in some countries. It can make the illness milder but does not fully prevent it. Ask your vet whether it is available and useful for your stable.'],
        ['Can a horse get strangles twice?', 'Yes, although many horses stay protected for some years after recovery.'],
      ],
    },
    ur: {
      answer: 'اسٹرینگلز گھوڑوں، گدھوں اور خچروں کا بہت تیزی سے پھیلنے والا بیکٹیریا کا انفیکشن ہے۔ یہ بخار سے شروع ہوتا ہے، پھر ناک سے گاڑھی پیلی رطوبت اور جبڑے کے نیچے گرم، سوجی گلٹیاں بنتی ہیں جو پھٹ کر پیپ نکال سکتی ہیں۔ اچھی دیکھ بھال سے زیادہ تر جانور چند ہفتوں میں ٹھیک ہو جاتے ہیں۔ بخار ہوتے ہی گھوڑے کو الگ کریں، گھوڑوں کی نقل و حرکت روک دیں اور اسی دن ڈاکٹر کو بلائیں۔',
      spread: 'یہ بیکٹیریا ناک سے ناک ملانے اور بالٹی، پانی کے حوض، لگام، ہاتھوں اور کپڑوں سے پھیلتا ہے۔ علامات 3 سے 14 دن بعد ظاہر ہوتی ہیں۔ ٹھیک ہونے والے تقریباً 10 میں سے 1 گھوڑا کیریئر بن جاتا ہے جو صحت مند نظر آتا ہے لیکن بیماری پھیلاتا رہتا ہے۔ جوان گھوڑے سب سے زیادہ متاثر ہوتے ہیں۔',
      signs: ['بخار، جو عموماً باقی علامات سے ایک دو دن پہلے ہوتا ہے', 'سستی اور کم بھوک', 'بہتی ناک، پہلے صاف، پھر گاڑھی پیلی', 'جبڑے کے نیچے یا گال کے پیچھے گرم، تکلیف دہ سوجن جو پھٹ سکتی ہے', 'نگلنے میں مشکل، یا گردن لمبی کر کے رکھنا', 'خطرے کی علامت: آواز والی مشکل سانس۔ سوجن گلے کو دبا سکتی ہے'],
      dos: ['گھوڑے کو الگ کریں اور اس کی بالٹی، خوراک کا برتن، لگام اور برش الگ رکھیں۔', 'باقی ہر گھوڑے کا دن میں دو بار بخار چیک کریں اور بخار والے کو فوراً الگ کریں۔', 'پہلے صحت مند گھوڑوں کا کام کریں، آخر میں بیمار کا۔ کپڑے بدلیں اور ہاتھ دھوئیں۔', 'آرام دہ اونچائی پر نرم، گیلی خوراک اور صاف پانی دیں۔', 'ڈاکٹر سے پوچھیں کہ کیا گلٹی پر گرم پٹی مفید ہوگی۔'],
      donts: ['گھوڑوں کو ایک حوض سے پانی نہ پینے دیں۔', 'گلٹی کو خود نہ کاٹیں۔', 'فارم کا کوئی گھوڑا دوڑ، میلے یا منڈی میں نہ لے جائیں۔', 'ڈاکٹر کے بغیر اینٹی بائیوٹک شروع نہ کریں۔ یہ ہر کیس میں درست نہیں۔'],
      vet: 'ڈاکٹر ناک یا پیپ کے نمونے سے تصدیق کرتا ہے۔ کئی گھوڑوں کو صرف آرام، درد کی دوا اور کھلے پھوڑے کی صفائی چاہیے۔ سانس مشکل ہو یا گھوڑا بہت بیمار ہو تو اینٹی بائیوٹک دی جاتی ہے۔ دوسروں میں واپس ملانے سے پہلے ڈاکٹر ٹیسٹ کر سکتا ہے کہ وہ کیریئر تو نہیں۔',
      faq: [
        ['نئے گھوڑے کو کتنے دن الگ رکھیں؟', 'دو سے تین ہفتے (14 سے 21 دن)، اور روز بخار چیک کریں۔ یہ باقی اصطبل کا بہترین تحفظ ہے۔'],
        ['کیا اسٹرینگلز کا ٹیکہ ہوتا ہے؟', 'کچھ ملکوں میں ہوتا ہے۔ یہ بیماری ہلکی کر سکتا ہے لیکن مکمل نہیں روکتا۔ ڈاکٹر سے پوچھیں کہ کیا یہ دستیاب اور آپ کے لیے مفید ہے۔'],
        ['کیا گھوڑے کو یہ دوبارہ ہو سکتا ہے؟', 'جی ہاں، اگرچہ کئی گھوڑے ٹھیک ہونے کے بعد کچھ سال محفوظ رہتے ہیں۔'],
      ],
    },
  },

  laminitis: {
    sources: [S.merckLaminitis, S.aaepLaminitis],
    en: {
      answer: 'Laminitis, or founder, is painful damage to the tissue that holds the hoof to the bone. The horse is very lame, leans back on its heels, shifts from foot to foot, and has hot hooves with a strong pulse above them. It is an emergency: call a vet immediately, stop grain and grass, and keep the horse standing or lying on soft, deep bedding.',
      spread: 'Laminitis is not contagious. The common triggers are eating too much grain or rich grass, being overweight, hormone problems with high insulin, a severe infection, a retained afterbirth, or standing too long on one leg because the other is injured. Ponies, donkeys and overweight horses are at high risk.',
      signs: ['Refusing to walk, or walking as if on eggshells, worst when turning', 'Leaning back with the front feet placed forward', 'Shifting weight from one foot to the other', 'Heat in the hooves', 'A strong, bounding pulse at the back of the fetlock', 'Long-term cases: rings on the hoof wall and a flat or dropped sole'],
      dos: ['Call the vet now. The first hours matter most.', 'Remove grain and take the horse off grass. Offer plain hay and water close by.', 'Give deep, soft bedding such as sand or thick shavings.', 'Ask the vet on the phone whether to stand the feet in ice water until they arrive.', 'Think back: did it break into the feed store, get sick or give birth recently?'],
      donts: ['Do not force the horse to walk. Every step can tear the tissue further.', 'Do not trim or shoe the feet before the vet has seen them.', 'Do not starve an overweight pony or donkey. Sudden starvation can cause a deadly fat disorder.'],
      vet: 'The vet treats the cause and the pain, supports the sole, and may X-ray the feet to see whether the bone has moved. A farrier then works with the vet on special trimming or shoes. Mild cases can recover well. When the bone has rotated or sunk badly, the outlook is poor.',
      faq: [
        ['Can a horse be ridden after laminitis?', 'Some can, after months of rest and careful hoof care. Only your vet and farrier can say when it is safe.'],
        ['How do I prevent laminitis?', 'Keep the horse lean, lock away grain, limit rich spring or freshly irrigated grass, change feed slowly and trim the hooves regularly. Ask about a hormone test if your horse is fat or has had laminitis before.'],
        ['Can cows or goats get it?', 'Yes, often after too much grain. They become stiff, lie down a lot and may kneel to eat. They need a vet as well.'],
      ],
    },
    ur: {
      answer: 'لیمینائٹس کھر کے اندر اس حصے کی تکلیف دہ خرابی ہے جو کھر کو ہڈی سے جوڑتا ہے۔ گھوڑا بہت لنگڑاتا ہے، ایڑیوں پر پیچھے جھکتا ہے، بار بار پاؤں بدلتا ہے، کھر گرم ہوتے ہیں اور ان کے اوپر نبض تیز ہوتی ہے۔ یہ ہنگامی حالت ہے: فوراً ڈاکٹر کو بلائیں، دانہ اور گھاس روک دیں، اور نرم گہرے بچھونے پر رکھیں۔',
      spread: 'یہ ایک سے دوسرے کو نہیں لگتی۔ عام وجوہات زیادہ دانہ یا بھرپور گھاس، موٹاپا، انسولین بڑھنے والی ہارمون کی خرابی، شدید انفیکشن، جیر کا اندر رہ جانا، یا ایک ٹانگ زخمی ہونے سے دوسری پر زیادہ دیر وزن ڈالنا ہیں۔ ٹٹو، گدھے اور موٹے گھوڑے زیادہ خطرے میں ہیں۔',
      signs: ['چلنے سے انکار، یا ایسے چلنا جیسے انڈوں پر ہو، مڑتے وقت سب سے زیادہ تکلیف', 'اگلے پاؤں آگے رکھ کر پیچھے جھکنا', 'ایک پاؤں سے دوسرے پر بار بار وزن ڈالنا', 'گرم کھر', 'ٹخنے کے پیچھے زور سے دھڑکتی نبض', 'پرانے کیس: کھر پر حلقے اور چپٹا تلوا'],
      dos: ['ابھی ڈاکٹر کو بلائیں۔ پہلے چند گھنٹے سب سے اہم ہیں۔', 'دانہ ہٹا دیں اور گھاس سے الگ کریں۔ سادہ خشک چارہ اور پانی قریب رکھیں۔', 'ریت یا موٹے برادے کا گہرا نرم بچھونا دیں۔', 'فون پر ڈاکٹر سے پوچھیں کہ کیا ان کے آنے تک پاؤں برف والے پانی میں رکھیں۔', 'یاد کریں: کیا اس نے زیادہ دانہ کھا لیا، بیمار ہوا یا حال ہی میں بچہ دیا؟'],
      donts: ['گھوڑے کو زبردستی نہ چلائیں۔ ہر قدم نقصان بڑھا سکتا ہے۔', 'ڈاکٹر کے دیکھنے سے پہلے کھر نہ تراشیں اور نعل نہ لگائیں۔', 'موٹے ٹٹو یا گدھے کو بھوکا نہ رکھیں۔ اچانک فاقے سے چربی کی جان لیوا بیماری ہو سکتی ہے۔'],
      vet: 'ڈاکٹر اصل وجہ اور درد کا علاج کرتا ہے، تلوے کو سہارا دیتا ہے، اور ایکسرے سے دیکھ سکتا ہے کہ ہڈی اپنی جگہ سے تو نہیں ہلی۔ پھر نعل بند ڈاکٹر کے ساتھ خاص تراش یا نعل پر کام کرتا ہے۔ ہلکے کیس اچھی طرح ٹھیک ہو سکتے ہیں۔ ہڈی زیادہ ہل جائے تو امکانات کم ہوتے ہیں۔',
      faq: [
        ['کیا لیمینائٹس کے بعد گھوڑے پر سواری ہو سکتی ہے؟', 'کچھ پر ہو سکتی ہے، مہینوں کے آرام اور کھروں کی احتیاط کے بعد۔ محفوظ وقت صرف آپ کا ڈاکٹر اور نعل بند بتا سکتے ہیں۔'],
        ['بچاؤ کیسے کروں؟', 'گھوڑے کو موٹا نہ ہونے دیں، دانہ بند جگہ رکھیں، بہار کی یا تازہ پانی لگی بھرپور گھاس کم دیں، خوراک آہستہ بدلیں اور کھر باقاعدگی سے ترشوائیں۔ گھوڑا موٹا ہو یا پہلے یہ بیماری ہو چکی ہو تو ہارمون ٹیسٹ کا پوچھیں۔'],
        ['کیا گائے یا بکری کو بھی ہوتی ہے؟', 'جی ہاں، اکثر زیادہ دانہ کھانے کے بعد۔ وہ اکڑ کر چلتی ہیں، زیادہ لیٹتی ہیں اور گھٹنوں پر کھاتی ہیں۔ انہیں بھی ڈاکٹر چاہیے۔'],
      ],
    },
  },

  coccidiosis: {
    sources: [S.merckCocci, S.merckCocciGoat, S.merckCocciBird],
    en: {
      answer: 'Coccidiosis is a gut infection caused by tiny parasites that thrive in wet, crowded pens. It mostly hits young kids, lambs, calves, chicks and rabbits. They get diarrhea, sometimes with blood, grow poorly and dry out. Separate sick animals, move the rest to clean dry ground, and call a vet the same day, because chicks and kids can die within days.',
      spread: 'Sick and healthy-looking animals pass parasite eggs in their droppings. Others swallow them with feed, water, dirty bedding or from a soiled udder. The eggs need warmth and moisture, so wet litter and crowding cause outbreaks. Each kind of animal has its own coccidia: chickens do not give it to goats.',
      signs: ['Watery or dark diarrhea, sometimes with blood or mucus', 'A dirty tail and back legs', 'Poor growth, rough coat or ruffled feathers', 'Weakness, dehydration and straining', 'Chicks huddling with drooping wings, and blood in the litter', 'Some animals die suddenly before diarrhea is seen'],
      dos: ['Move sick animals to a clean, dry pen with plenty of bedding.', 'Give clean water all the time. Ask the vet about rehydration salts.', 'Raise feeders and drinkers so droppings cannot fall in.', 'Remove wet litter every day, and give the animals more space.', 'Take fresh droppings to the vet for a quick test.'],
      donts: ['Do not keep different ages together. Adults carry the parasite and infect the young.', 'Do not rely on ordinary disinfectant. The eggs resist most of it, while drying and heat kill them.', 'Do not give medicated cattle or poultry feed to horses. Some of the drugs in it can kill them.', 'Do not guess the medicine dose, and ask how long to keep milk, eggs and meat out of use.'],
      vet: 'A droppings test shows the eggs. The vet prescribes an anticoccidial medicine, often for the whole group, and fluids for weak animals. Medicine works best early, because the gut is already damaged by the time blood appears.',
      faq: [
        ['At what age are animals most at risk?', 'Chickens at about 1 to 4 months, and kids and lambs from about 3 weeks, especially around weaning. Adults are usually immune but still shed eggs.'],
        ['How can I prevent coccidiosis in chicks?', 'Keep the litter dry, fix leaking drinkers, avoid crowding and clean between batches. A vet may advise a vaccine or a starter feed with an anticoccidial.'],
        ['Can people catch it from animals?', 'The types that affect chickens, goats, sheep and rabbits do not infect people. Still wash your hands, because bloody diarrhea can have other causes, such as Salmonella, that do.'],
      ],
    },
    ur: {
      answer: 'کوکسیڈیوسس آنتوں کا انفیکشن ہے جو بہت چھوٹے طفیلیوں سے ہوتا ہے اور گیلے، بھرے ہوئے باڑوں میں پھیلتا ہے۔ یہ زیادہ تر بکری اور بھیڑ کے بچوں، بچھڑوں، چوزوں اور خرگوشوں کو ہوتا ہے۔ انہیں دست آتے ہیں، کبھی خون کے ساتھ، وزن نہیں بڑھتا اور پانی کی کمی ہو جاتی ہے۔ بیمار جانور الگ کریں، باقیوں کو صاف خشک جگہ لے جائیں اور اسی دن ڈاکٹر کو بلائیں، کیونکہ چوزے اور بچے چند دنوں میں مر سکتے ہیں۔',
      spread: 'بیمار اور صحت مند نظر آنے والے جانور بھی فضلے میں طفیلیے کے انڈے خارج کرتے ہیں۔ دوسرے جانور خوراک، پانی، گندے بچھونے یا گندے تھن سے انہیں نگل لیتے ہیں۔ انڈوں کو گرمی اور نمی چاہیے، اس لیے گیلا بچھونا اور بھیڑ وبا کا سبب بنتے ہیں۔ ہر جانور کے اپنے کوکسیڈیا ہیں: مرغی سے بکری کو نہیں لگتا۔',
      signs: ['پتلے یا گہرے رنگ کے دست، کبھی خون یا بلغم کے ساتھ', 'گندی دم اور پچھلی ٹانگیں', 'کم بڑھوتری، کھردرے بال یا بکھرے پر', 'کمزوری، پانی کی کمی اور زور لگانا', 'چوزوں کا اکٹھے ہو کر پر گرائے بیٹھنا، اور بچھونے میں خون', 'کچھ جانور دست نظر آنے سے پہلے ہی اچانک مر جاتے ہیں'],
      dos: ['بیمار جانور کو صاف، خشک باڑے میں کافی بچھونے کے ساتھ رکھیں۔', 'ہر وقت صاف پانی دیں۔ نمکول کے بارے میں ڈاکٹر سے پوچھیں۔', 'خوراک اور پانی کے برتن اونچے رکھیں تاکہ فضلہ اندر نہ گرے۔', 'گیلا بچھونا روز ہٹائیں اور جانوروں کو زیادہ جگہ دیں۔', 'ٹیسٹ کے لیے تازہ فضلہ ڈاکٹر کے پاس لے جائیں۔'],
      donts: ['مختلف عمر کے جانور اکٹھے نہ رکھیں۔ بڑے جانور طفیلیہ رکھتے ہیں اور چھوٹوں کو لگاتے ہیں۔', 'عام جراثیم کش پر بھروسا نہ کریں۔ انڈے اکثر بچ جاتے ہیں، جبکہ خشکی اور گرمی انہیں مارتی ہے۔', 'گائے یا مرغی کی دوا والی خوراک گھوڑوں کو نہ دیں۔ اس کی کچھ دوائیں انہیں مار سکتی ہیں۔', 'دوا کی مقدار کا اندازہ نہ لگائیں، اور پوچھیں کہ دودھ، انڈے اور گوشت کتنے دن استعمال نہ کریں۔'],
      vet: 'فضلے کے ٹیسٹ سے انڈے نظر آ جاتے ہیں۔ ڈاکٹر کوکسیڈیا کی دوا دیتا ہے، اکثر پورے گروپ کو، اور کمزور جانوروں کو ڈرپ۔ دوا شروع میں سب سے اچھا کام کرتی ہے، کیونکہ خون آنے تک آنت کو نقصان ہو چکا ہوتا ہے۔',
      faq: [
        ['کس عمر میں خطرہ سب سے زیادہ ہے؟', 'مرغیوں میں تقریباً 1 سے 4 ماہ، اور بکری اور بھیڑ کے بچوں میں تقریباً 3 ہفتے کی عمر سے، خاص طور پر دودھ چھڑاتے وقت۔ بڑے جانور عموماً محفوظ ہوتے ہیں لیکن انڈے پھیلاتے رہتے ہیں۔'],
        ['چوزوں کو کیسے بچاؤں؟', 'بچھونا خشک رکھیں، ٹپکتے برتن ٹھیک کریں، بھیڑ نہ کریں اور ہر نئے فلاک سے پہلے صفائی کریں۔ ڈاکٹر ٹیکے یا دوا والی اسٹارٹر خوراک کا مشورہ دے سکتا ہے۔'],
        ['کیا یہ جانوروں سے انسانوں کو لگتا ہے؟', 'مرغی، بکری، بھیڑ اور خرگوش والی اقسام انسانوں کو نہیں لگتیں۔ پھر بھی ہاتھ دھوئیں، کیونکہ خونی دست کی دوسری وجوہات، جیسے سالمونیلا، انسانوں کو لگ سکتی ہیں۔'],
      ],
    },
  },

  'swine-erysipelas': {
    sources: [S.merckErysipelas, S.faoPig],
    en: {
      answer: 'Swine erysipelas is a bacterial infection of pigs, known for raised, red or purple, diamond-shaped patches on the skin. Pigs also get a high fever, stop eating, walk stiffly and may die suddenly. It usually responds well to early antibiotics from a vet, so call the same day. Wear gloves, because people can catch it through cuts.',
      spread: 'The bacteria live in the throat of many healthy pigs and leave the body in droppings, urine and saliva. They survive in soil and dirty pens. Pigs catch them by mouth or through scratches. Hot weather, moving, mixing groups and sudden feed changes can set off an outbreak.',
      signs: ['Sudden high fever, 40 to 42°C', 'Lying apart, and squealing when made to move', 'Stiff walking on the toes', 'Raised diamond-shaped patches on the back and sides, two or three days after the fever. They are easier to feel than to see on dark skin', 'Abortion in pregnant sows', 'Later: swollen joints, long-lasting lameness, or heart disease with weakness'],
      dos: ['Separate sick pigs, and give them shade and water.', 'Call a vet, and mention any sudden deaths.', 'Check the temperature and skin of the other pigs daily.', 'Wear gloves, cover cuts, and wash with soap after work.', 'Clean and dry the pens, and remove droppings often.'],
      donts: ['Do not slaughter or sell pigs that have a fever or skin patches.', 'Do not assume every purple pig has erysipelas. African and classical swine fever look similar, spread fast and must be reported.', 'Do not stop the antibiotic as soon as the pig eats again.'],
      vet: 'The vet usually treats with an antibiotic such as penicillin, and pigs often improve within a day or two. A laboratory test can confirm the cause. Joint and heart damage may be permanent, so early treatment matters. In an outbreak the vet may vaccinate the others.',
      faq: [
        ['Can people catch erysipelas from pigs?', 'Yes, through cuts on the hands. It causes a painful, purple-red swelling, usually on a finger. See a doctor and say that you work with pigs. It is treated with antibiotics.'],
        ['Does the vaccine work?', 'Vaccines generally prevent the sudden, severe form. They need boosters, and they protect less against long-lasting joint disease.'],
        ['Do other animals get it?', 'Yes. Turkeys and other poultry, and sometimes lambs, can become ill.'],
      ],
    },
    ur: {
      answer: 'یہ خنزیر کا بیکٹیریا والا انفیکشن ہے جس کی پہچان جلد پر ابھرے ہوئے سرخ یا جامنی، ہیرے کی شکل کے نشان ہیں۔ جانور کو تیز بخار ہوتا ہے، وہ کھانا چھوڑ دیتا ہے، اکڑ کر چلتا ہے اور اچانک مر بھی سکتا ہے۔ ڈاکٹر کی دی ہوئی اینٹی بائیوٹک شروع میں عموماً اچھا کام کرتی ہے، اس لیے اسی دن بلائیں۔ دستانے پہنیں، کیونکہ یہ زخم کے راستے انسانوں کو لگ سکتا ہے۔',
      spread: 'یہ بیکٹیریا کئی صحت مند جانوروں کے گلے میں رہتے ہیں اور فضلے، پیشاب اور لعاب میں نکلتے ہیں۔ یہ مٹی اور گندے باڑوں میں زندہ رہتے ہیں۔ جانور انہیں منہ یا خراشوں سے لیتے ہیں۔ گرمی، منتقلی، گروپ ملانا اور خوراک کی اچانک تبدیلی وبا شروع کر سکتی ہے۔',
      signs: ['اچانک 40 سے 42 ڈگری بخار', 'الگ لیٹنا، اور اٹھانے پر چیخنا', 'پنجوں پر اکڑ کر چلنا', 'بخار کے دو تین دن بعد کمر اور پہلو پر ابھرے ہیرے جیسے نشان۔ گہری جلد پر یہ دیکھنے سے زیادہ ہاتھ سے محسوس ہوتے ہیں', 'حاملہ مادہ کا حمل گرنا', 'بعد میں: سوجے جوڑ، لمبے عرصے کی لنگڑاہٹ، یا دل کی بیماری اور کمزوری'],
      dos: ['بیمار جانور الگ کریں اور سایہ اور پانی دیں۔', 'ڈاکٹر کو بلائیں اور اچانک اموات کا ذکر کریں۔', 'باقی جانوروں کا بخار اور جلد روز دیکھیں۔', 'دستانے پہنیں، زخم ڈھانپیں اور کام کے بعد صابن سے دھوئیں۔', 'باڑہ صاف اور خشک رکھیں اور فضلہ بار بار ہٹائیں۔'],
      donts: ['بخار یا جلد کے نشان والے جانور کو نہ ذبح کریں اور نہ بیچیں۔', 'ہر جامنی جانور کو یہی بیماری نہ سمجھیں۔ افریقی اور کلاسیکل سوائن فیور ملتے جلتے ہیں، تیزی سے پھیلتے ہیں اور ان کی اطلاع دینا ضروری ہے۔', 'جانور کے کھانا شروع کرتے ہی اینٹی بائیوٹک بند نہ کریں۔'],
      vet: 'ڈاکٹر عموماً پینسلین جیسی اینٹی بائیوٹک سے علاج کرتا ہے اور جانور اکثر ایک دو دن میں بہتر ہو جاتا ہے۔ لیبارٹری ٹیسٹ سے تصدیق ہو سکتی ہے۔ جوڑوں اور دل کا نقصان مستقل ہو سکتا ہے، اس لیے جلد علاج ضروری ہے۔ وبا میں ڈاکٹر باقی جانوروں کو ٹیکہ لگا سکتا ہے۔',
      faq: [
        ['کیا یہ انسانوں کو لگ سکتا ہے؟', 'جی ہاں، ہاتھ کے زخم سے۔ اس سے عموماً انگلی پر تکلیف دہ جامنی سرخ سوجن ہوتی ہے۔ ڈاکٹر کو دکھائیں اور بتائیں کہ آپ ان جانوروں کے ساتھ کام کرتے ہیں۔ اس کا علاج اینٹی بائیوٹک سے ہوتا ہے۔'],
        ['کیا ٹیکہ کام کرتا ہے؟', 'ٹیکہ عموماً اچانک اور شدید قسم سے بچاتا ہے۔ اس کے بوسٹر لگتے ہیں، اور جوڑوں کی پرانی بیماری سے کم تحفظ دیتا ہے۔'],
        ['کیا دوسرے جانوروں کو بھی ہوتا ہے؟', 'جی ہاں۔ ٹرکی اور دوسری پولٹری، اور کبھی میمنے بھی بیمار ہو سکتے ہیں۔'],
      ],
    },
  },

  'surra-trypanosomiasis': {
    sources: [S.woahSurra, S.merckTryp],
    en: {
      answer: 'Surra is a blood parasite disease spread by biting flies. It hits camels and horses hardest, and also affects buffalo, cattle and dogs. Watch for fever that comes and goes, steady weight loss, pale gums, weakness and swollen legs or belly. It can be fatal without treatment, so ask a vet for a blood test the same day.',
      spread: 'Large biting flies, such as horseflies and stable flies, carry fresh blood from a sick animal to a healthy one within minutes or hours. Cases rise in the rainy season, when flies are common. Needles used on more than one animal can spread it, and dogs can catch it from eating infected meat. Buffalo and cattle may carry it quietly.',
      signs: ['Fever that goes away and returns', 'Weight loss even though the animal eats', 'Pale gums and tiredness, poor work or less milk', 'Swelling of the legs, the lower belly or the sheath', 'Staggering, weak hindquarters or strange behavior, mostly in horses and dogs', 'Abortion in camels and buffalo'],
      dos: ['Rest the animal in shade with good feed and water. Stop all work.', 'Ask the vet for a blood test, and repeat it if the first is negative. The parasite is not always in the blood.', 'Keep it away from others, under a net or behind smoke, when flies are active.', 'Have the animals that share its stable or herd tested.', 'Clear manure and wet straw, where flies breed.'],
      donts: ['Do not use one needle for several animals.', 'Do not buy leftover injections. Too small a dose can make the parasite resistant.', 'Do not move or sell a sick animal to another area.', 'Do not feed raw meat or offal from a sick animal to dogs.'],
      vet: 'The vet chooses a medicine for the species, because the drug that suits camels may not suit horses or buffalo. Treatment works best before the nerves are affected. Signs can return, so the animal should be tested again in the following weeks and months.',
      faq: [
        ['Is there a vaccine for surra?', 'No. Protection comes from fly control, clean needles, testing new animals and early treatment.'],
        ['Can people catch surra?', 'It is extremely rare. Only a few cases have ever been reported. Avoid getting animal blood on cuts, and wear gloves.'],
        ['How do I protect camels and horses in the rainy season?', 'Graze them when and where flies are fewest, use fly repellent the vet recommends, keep stables dry and netted, and ask the vet whether a preventive treatment makes sense in your area.'],
      ],
    },
    ur: {
      answer: 'سرّہ خون کے طفیلیے کی بیماری ہے جسے کاٹنے والی مکھیاں پھیلاتی ہیں۔ یہ اونٹوں اور گھوڑوں کو سب سے زیادہ متاثر کرتی ہے، اور بھینس، گائے اور کتوں کو بھی ہوتی ہے۔ آتا جاتا بخار، مسلسل وزن کم ہونا، زرد مسوڑھے، کمزوری اور ٹانگوں یا پیٹ کی سوجن دیکھیں۔ علاج کے بغیر جان لیوا ہو سکتی ہے، اس لیے اسی دن ڈاکٹر سے خون کا ٹیسٹ کروائیں۔',
      spread: 'بڑی کاٹنے والی مکھیاں بیمار جانور کا تازہ خون چند منٹوں یا گھنٹوں میں صحت مند جانور تک لے جاتی ہیں۔ برسات میں مکھیاں زیادہ ہونے سے کیس بڑھتے ہیں۔ ایک سے زیادہ جانوروں پر ایک ہی سوئی سے بھی پھیل سکتی ہے، اور کتوں کو متاثرہ گوشت کھانے سے لگ سکتی ہے۔ بھینس اور گائے میں یہ بغیر واضح علامات کے رہ سکتی ہے۔',
      signs: ['بخار جو اتر کر دوبارہ آئے', 'کھانے کے باوجود وزن کم ہونا', 'زرد مسوڑھے اور تھکن، کام یا دودھ میں کمی', 'ٹانگوں، پیٹ کے نچلے حصے یا عضو کے غلاف کی سوجن', 'لڑکھڑانا، پچھلے حصے کی کمزوری یا عجیب رویہ، زیادہ تر گھوڑوں اور کتوں میں', 'اونٹنی اور بھینس کا حمل گرنا'],
      dos: ['جانور کو سائے میں آرام دیں، اچھی خوراک اور پانی دیں۔ ہر کام بند کر دیں۔', 'ڈاکٹر سے خون کا ٹیسٹ کروائیں، اور پہلا منفی آئے تو دہرائیں۔ طفیلیہ ہر وقت خون میں نہیں ہوتا۔', 'مکھیوں کے وقت اسے دوسروں سے الگ، جالی یا دھوئیں کے پیچھے رکھیں۔', 'اسی اصطبل یا ریوڑ کے باقی جانوروں کا بھی ٹیسٹ کروائیں۔', 'گوبر اور گیلا بھوسا صاف کریں، وہاں مکھیاں پیدا ہوتی ہیں۔'],
      donts: ['ایک سوئی کئی جانوروں پر استعمال نہ کریں۔', 'بچا ہوا انجیکشن نہ خریدیں۔ کم مقدار سے طفیلیہ دوا کے خلاف مضبوط ہو سکتا ہے۔', 'بیمار جانور کو دوسرے علاقے نہ لے جائیں اور نہ بیچیں۔', 'بیمار جانور کا کچا گوشت یا اوجھڑی کتوں کو نہ کھلائیں۔'],
      vet: 'ڈاکٹر جانور کی قسم کے مطابق دوا چنتا ہے، کیونکہ اونٹ کی دوا گھوڑے یا بھینس کے لیے مناسب نہیں بھی ہو سکتی۔ اعصاب متاثر ہونے سے پہلے علاج سب سے اچھا کام کرتا ہے۔ علامات واپس آ سکتی ہیں، اس لیے اگلے ہفتوں اور مہینوں میں دوبارہ ٹیسٹ ہونا چاہیے۔',
      faq: [
        ['کیا سرّہ کا ٹیکہ ہے؟', 'نہیں۔ بچاؤ مکھیوں پر قابو، صاف سوئی، نئے جانوروں کے ٹیسٹ اور جلد علاج سے ہوتا ہے۔'],
        ['کیا سرّہ انسانوں کو لگتا ہے؟', 'یہ انتہائی کم ہے۔ اب تک صرف چند کیس سامنے آئے ہیں۔ جانور کا خون زخم پر نہ لگنے دیں اور دستانے پہنیں۔'],
        ['برسات میں اونٹوں اور گھوڑوں کو کیسے بچاؤں؟', 'ایسے وقت اور جگہ چرائیں جہاں مکھیاں کم ہوں، ڈاکٹر کی بتائی ہوئی مکھی بھگانے والی دوا لگائیں، اصطبل خشک اور جالی والا رکھیں، اور پوچھیں کہ کیا آپ کے علاقے میں حفاظتی دوا مناسب ہے۔'],
      ],
    },
  },
};
