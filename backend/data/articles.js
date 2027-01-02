'use strict';
/**
 * A full guide for every disease, keyed by slug. Each one adds to the short
 * text in the database; a new disease without a guide still gets a page. Most
 * guides sit in articles-pets.js and articles-farm.js, in this same format.
 * Facts come from the sources listed with each guide. Never add drug
 * names with doses here: PawCare tells people to get those from a vet.
 *
 * answer   one short paragraph that answers "what is it and what do I do"
 * spread   how animals catch it          signs    what to look for, in order
 * dos      safe steps before the vet     donts    common harmful mistakes
 * vet      what treatment involves       faq      [question, answer]
 */
const S = {
  woahRabies: ['WOAH: Rabies', 'https://www.woah.org/en/disease/rabies/'],
  whoRabies: ['WHO: Rabies fact sheet', 'https://www.who.int/news-room/fact-sheets/detail/rabies'],
  cornellParvo: ['Cornell University: Parvovirus, transmission to treatment', 'https://www.vet.cornell.edu/departments-centers-and-institutes/riney-canine-health-center/canine-health-topics/parvovirus-transmission-treatment'],
  merckParvo: ['Merck Veterinary Manual: Canine parvovirus', 'https://www.merckvetmanual.com/dog-owners/digestive-disorders-of-dogs/disorders-of-the-stomach-and-intestines-in-dogs'],
  woahFmd: ['WOAH: Foot and mouth disease', 'https://www.woah.org/en/disease/foot-and-mouth-disease/'],
  merckFmd: ['Merck Veterinary Manual: Foot-and-mouth disease', 'https://www.merckvetmanual.com/infectious-diseases/foot-and-mouth-disease/foot-and-mouth-disease-in-animals'],
  woahLsd: ['WOAH: Questions and answers on lumpy skin disease (PDF)', 'https://www.woah.org/app/uploads/2022/09/faq-lsd-faired-v2-4forpublication.pdf'],
  woahLsdFood: ['WOAH: Statement on lumpy skin disease', 'https://www.woah.org/en/statement-on-recent-lumpy-skin-disease-outbreaks-in-europe/'],
  faoPpr: ['FAO: Questions and answers on PPR', 'https://www.fao.org/ppr/background/frequently-asked-questions-(faq)/'],
  merckPpr: ['Merck Veterinary Manual: Peste des petits ruminants', 'https://www.merckvetmanual.com/generalized-conditions/peste-des-petits-ruminants/peste-des-petits-ruminants'],
  woahPpr: ['WOAH: Peste des petits ruminants', 'https://www.woah.org/en/disease/peste-des-petits-ruminants/'],
  merckNd: ['Merck Veterinary Manual: Newcastle disease in poultry', 'https://www.merckvetmanual.com/poultry/newcastle-disease-and-other-paramyxovirus-infections/newcastle-disease-in-poultry'],
  merckMastitis: ['Merck Veterinary Manual: Mastitis in cattle', 'https://www.merckvetmanual.com/reproductive-system/mastitis-in-large-animals/mastitis-in-cattle'],
  faoMastitis: ['FAO: Milking, milk hygiene and udder health', 'https://www.fao.org/4/t0218e/t0218e04.htm'],
  merckBloat: ['Merck Veterinary Manual: Bloat in ruminants', 'https://www.merckvetmanual.com/digestive-system/diseases-of-the-ruminant-forestomach/bloat-in-ruminants'],
};

module.exports = {
  updated: '2027-01-02',
  guides: {
    ...require('./articles-pets'),
    ...require('./articles-farm'),

    rabies: {
      sources: [S.woahRabies, S.whoRabies],
      en: {
        answer: 'Rabies is a virus that attacks the brain and is almost always fatal once signs appear. It spreads in saliva, mostly through bites. If an animal bites or scratches you, wash the wound with soap and running water for at least 15 minutes and go to a hospital the same day, even if the animal looks healthy.',
        spread: 'The virus is carried in the saliva of an infected animal. A bite is the usual route, but a scratch or a lick on broken skin can also be dangerous. Dogs cause nearly all human cases. An animal can sometimes pass the virus on before it looks sick.',
        signs: ['A sudden change in behavior: a shy animal becomes bold, or a friendly one hides or bites', 'Restlessness, aggression or unusual sounds', 'Heavy drooling and trouble swallowing', 'Weak or unsteady legs, then paralysis', 'Seizures, and death soon after'],
        dos: ['Keep people, children and other animals away.', 'If you can do it without touching the animal, shut it in a closed space.', 'Call a vet or the local livestock office and describe what you saw.', 'Anyone who was bitten, scratched or licked on broken skin: wash for 15 minutes, then go to a hospital for the vaccine.'],
        donts: ['Do not try to catch, feed or treat the animal yourself.', 'Do not put chili, oil, herbs or soil on a bite.', 'Do not wait to see whether the animal dies before going to the hospital.'],
        vet: 'There is no cure for an animal that already shows signs. The vet will decide how to keep people safe, and a laboratory test can confirm the disease after death. A healthy animal that was bitten may need a booster vaccine and a period of observation, so report the bite quickly.',
        faq: [
          ['How long after a bite does rabies appear?', 'It varies from several days to several months. That gap is why the vaccine works after a bite, and why you should not wait for signs.'],
          ['Can a vaccinated dog get rabies?', 'It is very unlikely when vaccines are up to date, but still report any bite from a suspected animal to your vet.'],
          ['Does the vaccine protect the whole community?', 'Yes. WOAH advises vaccinating at least 70% of dogs in areas at risk, which can bring human cases down to zero.'],
        ],
      },
      ur: {
        answer: 'ریبیز ایک وائرس ہے جو دماغ پر حملہ کرتا ہے اور علامات ظاہر ہونے کے بعد تقریباً ہمیشہ جان لیوا ہوتا ہے۔ یہ لعاب کے ذریعے، زیادہ تر کاٹنے سے پھیلتا ہے۔ اگر کوئی جانور کاٹے یا خراش ڈالے تو زخم کو صابن اور بہتے پانی سے کم از کم 15 منٹ دھوئیں اور اسی دن ہسپتال جائیں، چاہے جانور صحت مند نظر آئے۔',
        spread: 'یہ وائرس متاثرہ جانور کے لعاب میں ہوتا ہے۔ عام طور پر یہ کاٹنے سے لگتا ہے، لیکن خراش یا زخمی جلد کو چاٹنا بھی خطرناک ہو سکتا ہے۔ انسانوں میں تقریباً تمام کیس کتوں سے ہوتے ہیں۔ کبھی کبھی جانور بیمار نظر آنے سے پہلے بھی وائرس پھیلا سکتا ہے۔',
        signs: ['رویے میں اچانک تبدیلی: ڈرنے والا جانور نڈر ہو جائے، یا دوستانہ جانور چھپنے یا کاٹنے لگے', 'بے چینی، غصہ یا عجیب آوازیں', 'بہت زیادہ رال اور نگلنے میں مشکل', 'ٹانگوں میں کمزوری یا لڑکھڑانا، پھر فالج', 'دورے، اور جلد موت'],
        dos: ['لوگوں، بچوں اور دوسرے جانوروں کو دور رکھیں۔', 'اگر ہاتھ لگائے بغیر ممکن ہو تو جانور کو بند جگہ میں رکھیں۔', 'ڈاکٹر یا مقامی لائیو اسٹاک دفتر کو فون کر کے صورتِ حال بتائیں۔', 'جسے کاٹا گیا ہو، خراش آئی ہو یا زخم پر چاٹا گیا ہو، وہ 15 منٹ زخم دھوئے اور ویکسین کے لیے ہسپتال جائے۔'],
        donts: ['جانور کو خود پکڑنے، کھلانے یا علاج کرنے کی کوشش نہ کریں۔', 'کاٹے کے زخم پر مرچ، تیل، جڑی بوٹیاں یا مٹی نہ لگائیں۔', 'ہسپتال جانے کے لیے جانور کے مرنے کا انتظار نہ کریں۔'],
        vet: 'جس جانور میں علامات ظاہر ہو چکی ہوں اس کا کوئی علاج نہیں۔ ڈاکٹر طے کرے گا کہ لوگوں کو کیسے محفوظ رکھا جائے، اور موت کے بعد لیبارٹری ٹیسٹ سے تصدیق ہو سکتی ہے۔ جس صحت مند جانور کو کاٹا گیا ہو اسے بوسٹر ٹیکے اور نگرانی کی ضرورت ہو سکتی ہے، اس لیے جلد اطلاع دیں۔',
        faq: [
          ['کاٹنے کے کتنے عرصے بعد ریبیز ظاہر ہوتا ہے؟', 'یہ چند دنوں سے لے کر کئی مہینوں تک ہو سکتا ہے۔ اسی وقفے کی وجہ سے کاٹنے کے بعد ویکسین کام کرتی ہے، اس لیے علامات کا انتظار نہ کریں۔'],
          ['کیا ٹیکہ لگے کتے کو ریبیز ہو سکتا ہے؟', 'اگر ٹیکے وقت پر لگے ہوں تو امکان بہت کم ہے، پھر بھی مشکوک جانور کے کاٹنے کی اطلاع ڈاکٹر کو ضرور دیں۔'],
          ['کیا کتوں کی ویکسین پوری آبادی کو بچاتی ہے؟', 'جی ہاں۔ عالمی ادارہ WOAH خطرے والے علاقوں میں کم از کم 70 فیصد کتوں کو ٹیکے لگانے کا مشورہ دیتا ہے، جس سے انسانی کیس صفر تک آ سکتے ہیں۔'],
        ],
      },
    },

    'canine-parvovirus': {
      sources: [S.cornellParvo, S.merckParvo],
      en: {
        answer: 'Canine parvovirus (parvo) is a severe gut infection that mainly strikes puppies and unvaccinated dogs. The warning signs are tiredness, refusing food, vomiting and foul-smelling diarrhea, often with blood. Take the dog to a vet the same day: most untreated dogs do not survive, while early treatment gives a much better chance.',
        spread: 'Dogs catch parvo by swallowing tiny amounts of infected feces, for example from the ground, bowls, shoes or hands. Infected dogs can pass the virus on before they look ill and for about two weeks after they recover. It can stay alive outdoors for months, sometimes longer than a year, and most household cleaners do not kill it.',
        signs: ['Tiredness and loss of appetite, often the first signs', 'Repeated vomiting', 'Diarrhea that smells very bad and may contain blood or mucus', 'Belly pain, weakness and fever', 'Dehydration: dry gums, sunken eyes'],
        dos: ['Call the clinic before you go, so they can keep your dog away from others.', 'Keep the dog warm, and separate from all other dogs.', 'Note when vomiting and diarrhea began and which vaccines were given.', 'Clean up the mess first, then soak hard surfaces with 1 part household bleach in 30 parts water for at least 10 minutes. Keep animals away until it is dry.'],
        donts: ['Do not wait a day to see whether it passes.', 'Do not give human medicines for vomiting, pain or diarrhea.', 'Do not bring a new puppy into a home where a dog recently had parvo without asking a vet.'],
        vet: 'The vet can test a sample of feces or a rectal swab within the visit. No medicine kills the virus itself, so care supports the body: fluids through a vein, control of vomiting and pain, and protection against bacterial infection. Many dogs need several days in hospital.',
        faq: [
          ['When should puppies be vaccinated against parvo?', 'Usually from about 8 weeks of age, with repeat doses every 2 to 4 weeks until 16 to 20 weeks, a booster a year later and then about every 3 years. Your vet will set the exact dates.'],
          ['Can people catch parvo from a dog?', 'The dog virus is not known to make people ill, but you can carry it on your shoes, clothes and hands to other dogs.'],
          ['How long should a recovered dog stay away from other dogs?', 'Keep it apart during treatment and for up to two weeks after it recovers.'],
        ],
      },
      ur: {
        answer: 'کینائن پاروو وائرس آنتوں کا شدید انفیکشن ہے جو زیادہ تر پِلّوں اور بغیر ٹیکے والے کتوں کو ہوتا ہے۔ خطرے کی علامات سستی، کھانا چھوڑنا، قے اور بدبودار دست ہیں جن میں اکثر خون ہوتا ہے۔ کتے کو اسی دن ڈاکٹر کے پاس لے جائیں: علاج کے بغیر زیادہ تر کتے نہیں بچتے، جبکہ جلد علاج سے بچنے کا امکان کہیں بہتر ہوتا ہے۔',
        spread: 'کتے متاثرہ فضلے کی بہت معمولی مقدار نگلنے سے بیمار ہوتے ہیں، مثلاً زمین، برتن، جوتوں یا ہاتھوں سے۔ متاثرہ کتا بیمار نظر آنے سے پہلے اور ٹھیک ہونے کے تقریباً دو ہفتے بعد تک وائرس پھیلا سکتا ہے۔ یہ وائرس باہر مہینوں، کبھی ایک سال سے بھی زیادہ زندہ رہ سکتا ہے، اور گھر کے عام کلینر اسے ختم نہیں کرتے۔',
        signs: ['سستی اور بھوک نہ لگنا، جو اکثر پہلی علامات ہیں', 'بار بار قے', 'بہت بدبودار دست جن میں خون یا بلغم ہو سکتا ہے', 'پیٹ میں درد، کمزوری اور بخار', 'پانی کی کمی: خشک مسوڑھے، دھنسی ہوئی آنکھیں'],
        dos: ['کلینک جانے سے پہلے فون کریں تاکہ وہ آپ کے کتے کو دوسروں سے الگ رکھ سکیں۔', 'کتے کو گرم اور تمام دوسرے کتوں سے الگ رکھیں۔', 'لکھ لیں کہ قے اور دست کب شروع ہوئے اور کون سے ٹیکے لگ چکے ہیں۔', 'پہلے گندگی صاف کریں، پھر سخت سطح پر 1 حصہ گھریلو بلیچ اور 30 حصے پانی کا محلول کم از کم 10 منٹ لگا رہنے دیں۔ خشک ہونے تک جانوروں کو دور رکھیں۔'],
        donts: ['یہ دیکھنے کے لیے ایک دن انتظار نہ کریں کہ خود ٹھیک ہو جائے۔', 'قے، درد یا دست کے لیے انسانوں کی دوائیں نہ دیں۔', 'جس گھر میں حال ہی میں پاروو ہوا ہو وہاں ڈاکٹر سے پوچھے بغیر نیا پِلّا نہ لائیں۔'],
        vet: 'ڈاکٹر فضلے کے نمونے سے اسی وقت ٹیسٹ کر سکتا ہے۔ کوئی دوا خود وائرس کو ختم نہیں کرتی، اس لیے علاج جسم کو سہارا دیتا ہے: ڈرپ، قے اور درد پر قابو، اور بیکٹیریا کے انفیکشن سے بچاؤ۔ کئی کتوں کو کچھ دن ہسپتال میں رہنا پڑتا ہے۔',
        faq: [
          ['پِلّوں کو پاروو کا ٹیکہ کب لگوائیں؟', 'عام طور پر تقریباً 8 ہفتے کی عمر سے، پھر 16 سے 20 ہفتے کی عمر تک ہر 2 سے 4 ہفتے بعد، ایک سال بعد بوسٹر اور پھر تقریباً ہر 3 سال بعد۔ درست تاریخیں آپ کا ڈاکٹر طے کرے گا۔'],
          ['کیا پاروو کتے سے انسان کو لگ سکتا ہے؟', 'کتوں کا یہ وائرس انسانوں کو بیمار کرنے کے لیے معروف نہیں، لیکن آپ اسے جوتوں، کپڑوں اور ہاتھوں کے ذریعے دوسرے کتوں تک پہنچا سکتے ہیں۔'],
          ['ٹھیک ہونے کے بعد کتے کو کتنے دن الگ رکھیں؟', 'علاج کے دوران اور ٹھیک ہونے کے بعد دو ہفتے تک دوسرے کتوں سے الگ رکھیں۔'],
        ],
      },
    },

    'foot-and-mouth-disease': {
      sources: [S.woahFmd, S.merckFmd],
      en: {
        answer: 'Foot-and-mouth disease (FMD) is a very contagious virus of cattle, buffalo, sheep, goats and pigs. It causes fever, then blisters in the mouth, on the feet and on the teats, with drooling and lameness. Separate sick animals at once, stop all movement of animals, and call a vet and the livestock authorities.',
        spread: 'Every fluid from a sick animal can carry the virus, and infected animals breathe out large amounts of it. It also travels on vehicles, feed, water, milk, tools, boots and clothes. Signs appear 2 to 14 days after infection, so a newly bought animal can look healthy and still bring the disease home. Some recovered animals keep carrying the virus.',
        signs: ['Fever, dullness and a sudden drop in milk', 'Long strings of saliva and smacking of the lips', 'Blisters on the tongue, lips, gums, teats and between the hooves, which burst and leave raw sores', 'Lameness and refusing to stand or walk', 'Sudden death of young calves, lambs or kids, sometimes before any blister is seen'],
        dos: ['Keep sick animals in a separate place with their own feed, water and buckets.', 'Stop buying, selling, grazing or moving animals.', 'Look after healthy animals first and sick ones last. Wash hands and boots in between.', 'Give soft feed, clean water and dry bedding.', 'Report it: FMD is a notifiable disease.'],
        donts: ['Do not take sick animals to a market or to shared grazing.', 'Do not let calves drink milk from infected cows.', 'Do not apply harsh chemicals to mouth or foot sores.'],
        vet: 'There is no cure for the virus. The vet treats pain, cleans the sores and prevents bacterial infection while the animal recovers. Most adults recover, with usual losses of 1 to 5 in 100, but 20 in 100 or more young animals can die. Milk yield and hooves may suffer for a long time.',
        faq: [
          ['Can people catch foot-and-mouth disease from animals?', 'It is not readily passed to people and WOAH does not consider it a public health risk. Hand, foot and mouth disease in children is caused by a different virus.'],
          ['How often is the FMD vaccine needed?', 'Protection does not last for life and the vaccine must match the local virus types, so follow the schedule from your vet or livestock department.'],
          ['Why did a vaccinated animal still get FMD?', 'There are seven types of the virus. A vaccine protects against the types it contains, and only if it was kept cold and given on time.'],
        ],
      },
      ur: {
        answer: 'منہ اور کھر کی بیماری گائے، بھینس، بھیڑ، بکری اور خنزیر میں بہت تیزی سے پھیلنے والا وائرس ہے۔ اس میں پہلے بخار ہوتا ہے، پھر منہ، کھروں اور تھنوں پر چھالے بنتے ہیں، رال بہتی ہے اور جانور لنگڑاتا ہے۔ بیمار جانور کو فوراً الگ کریں، جانوروں کی ہر نقل و حرکت روک دیں، اور ڈاکٹر اور محکمہ لائیو اسٹاک کو اطلاع دیں۔',
        spread: 'بیمار جانور کی ہر رطوبت میں وائرس ہو سکتا ہے، اور وہ سانس کے ذریعے بھی بہت زیادہ وائرس خارج کرتا ہے۔ یہ گاڑیوں، چارے، پانی، دودھ، اوزار، جوتوں اور کپڑوں سے بھی پھیلتا ہے۔ علامات 2 سے 14 دن بعد ظاہر ہوتی ہیں، اس لیے نیا خریدا ہوا جانور صحت مند نظر آتے ہوئے بھی بیماری لا سکتا ہے۔ کچھ جانور ٹھیک ہونے کے بعد بھی وائرس رکھتے ہیں۔',
        signs: ['بخار، سستی اور دودھ میں اچانک کمی', 'منہ سے لمبی رال اور ہونٹ چٹخانا', 'زبان، ہونٹ، مسوڑھوں، تھنوں اور کھروں کے درمیان چھالے جو پھٹ کر زخم بن جاتے ہیں', 'لنگڑاہٹ اور کھڑا ہونے یا چلنے سے انکار', 'چھوٹے بچھڑوں، میمنوں یا بکری کے بچوں کی اچانک موت، کبھی چھالے نظر آنے سے پہلے'],
        dos: ['بیمار جانور کو الگ جگہ رکھیں اور اس کا چارہ، پانی اور برتن بھی الگ کریں۔', 'جانوروں کی خرید و فروخت، چرائی اور منتقلی روک دیں۔', 'پہلے صحت مند جانوروں کا کام کریں، آخر میں بیمار کا۔ درمیان میں ہاتھ اور جوتے دھوئیں۔', 'نرم چارہ، صاف پانی اور خشک بچھونا دیں۔', 'اطلاع دیں: اس بیماری کی رپورٹ کرنا ضروری ہے۔'],
        donts: ['بیمار جانور کو منڈی یا مشترکہ چراگاہ میں نہ لے جائیں۔', 'بچھڑوں کو متاثرہ گائے کا دودھ نہ پینے دیں۔', 'منہ یا کھر کے زخموں پر تیز کیمیکل نہ لگائیں۔'],
        vet: 'وائرس کا کوئی علاج نہیں۔ ڈاکٹر درد کم کرتا ہے، زخم صاف کرتا ہے اور بیکٹیریا کے انفیکشن سے بچاتا ہے تاکہ جانور سنبھل سکے۔ زیادہ تر بڑے جانور ٹھیک ہو جاتے ہیں اور عموماً 100 میں سے 1 سے 5 مرتے ہیں، لیکن چھوٹے جانوروں میں 100 میں سے 20 یا زیادہ مر سکتے ہیں۔ دودھ اور کھر لمبے عرصے تک متاثر رہ سکتے ہیں۔',
        faq: [
          ['کیا یہ بیماری جانوروں سے انسانوں کو لگتی ہے؟', 'یہ آسانی سے انسانوں کو نہیں لگتی اور عالمی ادارہ WOAH اسے عوامی صحت کا خطرہ نہیں سمجھتا۔ بچوں میں ہاتھ، پاؤں اور منہ کی بیماری ایک الگ وائرس سے ہوتی ہے۔'],
          ['منہ کھر کا ٹیکہ کتنی بار لگوانا چاہیے؟', 'اس کا تحفظ عمر بھر کا نہیں ہوتا اور ٹیکہ مقامی وائرس کی قسم کے مطابق ہونا چاہیے، اس لیے ڈاکٹر یا محکمہ لائیو اسٹاک کے شیڈول پر عمل کریں۔'],
          ['ٹیکے کے باوجود جانور بیمار کیوں ہوا؟', 'اس وائرس کی سات قسمیں ہیں۔ ٹیکہ صرف انہی قسموں سے بچاتا ہے جو اس میں شامل ہوں، اور وہ بھی تب جب اسے ٹھنڈا رکھا گیا ہو اور وقت پر لگایا گیا ہو۔'],
        ],
      },
    },

    'lumpy-skin-disease': {
      sources: [S.woahLsd, S.woahLsdFood],
      en: {
        answer: 'Lumpy skin disease is a virus of cattle and buffalo that causes high fever and firm round lumps across the skin. Biting insects spread it. People cannot catch it. Separate the sick animal, call a vet the same day, and vaccinate healthy cattle before the disease reaches them.',
        spread: 'Mosquitoes, biting flies and ticks carry the virus from sick to healthy animals. Direct contact matters less. New outbreaks often follow when infected cattle are moved or sold. Dark, dirty sheds can hold the virus for months.',
        signs: ['High fever, sometimes above 41°C, with watery eyes and nose', 'Firm raised lumps of 2 to 5 cm on the head, neck, legs, udder and genitals, usually within two days of the fever', 'Swollen lymph nodes under the skin', 'A clear drop in milk, poor appetite and weight loss', 'Lumps that die in the middle and leave deep sores and scars', 'Pregnant cows may lose the calf, and bulls may become infertile'],
        dos: ['Move the sick animal away from the herd, into shade, with soft feed and water.', 'Protect it from flies, and keep open sores clean.', 'Stop moving cattle in or out of the farm.', 'Ask the vet about vaccinating the healthy animals.', 'Clean and disinfect the shed, and bury or dispose of dead animals as the authorities advise.'],
        donts: ['Do not buy or sell cattle during an outbreak.', 'Do not cut or squeeze the lumps.', 'Do not share needles between animals.'],
        vet: 'No medicine kills the virus. The vet lowers fever and pain and treats infected sores. Usually 1 to 5 in 100 affected animals die, but recovery can take months, and skin scars can be permanent.',
        faq: [
          ['Is milk or meat from cattle with lumpy skin disease dangerous for people?', 'WOAH states that the disease does not threaten human health, through contact or through milk or meat. As with any sick animal, follow your vet’s advice, respect the waiting time after medicines, and boil milk.'],
          ['How well does the vaccine work?', 'Live vaccines are the main way to stop the disease. One dose usually protects for at least a year and takes about three weeks to work, so vaccinate early.'],
          ['Is spraying against flies enough?', 'No. Fly control helps comfort, but WOAH notes there is no proof that it prevents the disease by itself. Vaccination is what counts.'],
        ],
      },
      ur: {
        answer: 'لمپی اسکن گائے اور بھینس کی وائرس سے ہونے والی بیماری ہے جس میں تیز بخار ہوتا ہے اور پوری جلد پر سخت گول گلٹیاں بن جاتی ہیں۔ اسے کاٹنے والے کیڑے پھیلاتے ہیں۔ یہ انسانوں کو نہیں لگتی۔ بیمار جانور کو الگ کریں، اسی دن ڈاکٹر کو بلائیں، اور صحت مند جانوروں کو بیماری پہنچنے سے پہلے ٹیکہ لگوائیں۔',
        spread: 'مچھر، کاٹنے والی مکھیاں اور چیچڑ وائرس کو بیمار جانور سے صحت مند جانور تک لے جاتے ہیں۔ براہِ راست چھونے کا کردار کم ہے۔ متاثرہ جانوروں کی منتقلی یا فروخت کے بعد اکثر نئے علاقوں میں بیماری پھیلتی ہے۔ اندھیرے اور گندے باڑوں میں وائرس مہینوں رہ سکتا ہے۔',
        signs: ['تیز بخار، کبھی 41 ڈگری سے زیادہ، اور آنکھ اور ناک سے پانی', 'سر، گردن، ٹانگوں، تھن اور اعضائے تناسل پر 2 سے 5 سینٹی میٹر کی سخت گلٹیاں، عموماً بخار کے دو دن کے اندر', 'جلد کے نیچے سوجے ہوئے غدود', 'دودھ میں واضح کمی، کم بھوک اور وزن میں کمی', 'گلٹیاں جو درمیان سے گل کر گہرے زخم اور نشان چھوڑ دیں', 'حاملہ گائے کا حمل گر سکتا ہے اور بیل بانجھ ہو سکتا ہے'],
        dos: ['بیمار جانور کو ریوڑ سے الگ، سائے میں رکھیں اور نرم چارہ اور پانی دیں۔', 'اسے مکھیوں سے بچائیں اور کھلے زخم صاف رکھیں۔', 'فارم سے جانوروں کا آنا جانا روک دیں۔', 'صحت مند جانوروں کے ٹیکے کے بارے میں ڈاکٹر سے پوچھیں۔', 'باڑہ صاف اور جراثیم سے پاک کریں، اور مردہ جانور کو محکمے کی ہدایت کے مطابق دفن یا تلف کریں۔'],
        donts: ['وبا کے دوران جانور نہ خریدیں نہ بیچیں۔', 'گلٹیوں کو نہ کاٹیں اور نہ دبائیں۔', 'ایک ہی سوئی کئی جانوروں پر استعمال نہ کریں۔'],
        vet: 'کوئی دوا اس وائرس کو ختم نہیں کرتی۔ ڈاکٹر بخار اور درد کم کرتا ہے اور خراب زخموں کا علاج کرتا ہے۔ عام طور پر 100 متاثرہ جانوروں میں سے 1 سے 5 مرتے ہیں، لیکن صحت یابی میں مہینے لگ سکتے ہیں اور جلد کے نشان مستقل رہ سکتے ہیں۔',
        faq: [
          ['کیا لمپی اسکن والے جانور کا دودھ یا گوشت انسانوں کے لیے خطرناک ہے؟', 'عالمی ادارہ WOAH کے مطابق یہ بیماری چھونے سے یا دودھ اور گوشت کے ذریعے انسانی صحت کے لیے خطرہ نہیں۔ پھر بھی ہر بیمار جانور کی طرح ڈاکٹر کے مشورے پر عمل کریں، دوا کے بعد انتظار کی مدت پوری کریں اور دودھ ابال کر پئیں۔'],
          ['ٹیکہ کتنا مؤثر ہے؟', 'زندہ ٹیکے اس بیماری کو روکنے کا بنیادی طریقہ ہیں۔ ایک خوراک عموماً کم از کم ایک سال تحفظ دیتی ہے اور اثر ہونے میں تقریباً تین ہفتے لگتے ہیں، اس لیے پہلے سے لگوائیں۔'],
          ['کیا مکھیوں کا اسپرے کافی ہے؟', 'نہیں۔ اس سے جانور کو آرام ملتا ہے، لیکن WOAH کے مطابق اس بات کا ثبوت نہیں کہ صرف اسپرے بیماری کو روکتا ہے۔ اصل بچاؤ ٹیکہ ہے۔'],
        ],
      },
    },

    'peste-des-petits-ruminants-ppr': {
      sources: [S.faoPpr, S.merckPpr, S.woahPpr],
      en: {
        answer: 'PPR, also called goat plague, is a fast-spreading virus of goats and sheep. It causes sudden high fever, runny eyes and nose, mouth sores, coughing and heavy diarrhea, and can kill a large part of a flock. Separate sick animals, call a vet immediately, and protect the rest by vaccination. People cannot catch it.',
        spread: 'Animals catch PPR through close contact with a sick one: breath, coughs, discharge from the eyes and nose, and droppings. Insects do not spread it. Outbreaks often start after new animals arrive from a market or when flocks mix. Signs usually appear 4 to 6 days after infection.',
        signs: ['Sudden fever of 40 to 41.3°C and dullness', 'Watery, then thick discharge from eyes and nose', 'Sores on the gums, lips and tongue, with bad breath', 'Coughing and difficult breathing', 'Heavy diarrhea, fast weight loss and dehydration'],
        dos: ['Separate sick animals, and keep new ones apart for at least three weeks.', 'Call the vet and report it to the livestock department.', 'Offer clean water often, soft feed and shade.', 'Stop trading or moving the flock.'],
        donts: ['Do not take the flock to market to save money. It spreads the disease to other villages.', 'Do not mix your animals with other flocks at shared water or grazing.', 'Do not use leftover antibiotics without a vet.'],
        vet: 'No medicine kills the virus. Supportive care means fluids, and treatment of the lung and gut infections that often follow. Deaths vary widely and can pass half of the flock in severe outbreaks, with young animals at greatest risk.',
        faq: [
          ['How long does the PPR vaccine protect goats and sheep?', 'The live vaccine is highly effective and WOAH notes it can protect for life. It must be kept cold until it is used, or it stops working.'],
          ['Can cattle or people get PPR?', 'PPR makes goats, sheep and some wild relatives ill. It does not infect people.'],
          ['Can a goat that survived PPR get it again?', 'That is unlikely. Recovered animals develop strong, long-lasting immunity, and FAO says they do not stay carriers.'],
        ],
      },
      ur: {
        answer: 'پی پی آر، جسے بکریوں کی طاعون بھی کہتے ہیں، بکریوں اور بھیڑوں میں تیزی سے پھیلنے والا وائرس ہے۔ اس میں اچانک تیز بخار، آنکھ اور ناک کا بہنا، منہ کے زخم، کھانسی اور شدید دست ہوتے ہیں، اور یہ ریوڑ کے بڑے حصے کو مار سکتا ہے۔ بیمار جانور الگ کریں، فوراً ڈاکٹر کو بلائیں، اور باقی جانوروں کو ٹیکہ لگوائیں۔ یہ انسانوں کو نہیں لگتا۔',
        spread: 'یہ بیماری بیمار جانور کے قریبی میل جول سے لگتی ہے: سانس، کھانسی، آنکھ اور ناک کی رطوبت اور فضلے سے۔ کیڑے اسے نہیں پھیلاتے۔ وبا اکثر منڈی سے نئے جانور آنے یا ریوڑ آپس میں ملنے کے بعد شروع ہوتی ہے۔ علامات عموماً 4 سے 6 دن بعد ظاہر ہوتی ہیں۔',
        signs: ['اچانک 40 سے 41.3 ڈگری بخار اور سستی', 'آنکھ اور ناک سے پہلے پتلی، پھر گاڑھی رطوبت', 'مسوڑھوں، ہونٹوں اور زبان پر زخم اور منہ سے بدبو', 'کھانسی اور سانس لینے میں مشکل', 'شدید دست، تیزی سے وزن کم ہونا اور پانی کی کمی'],
        dos: ['بیمار جانور الگ کریں، اور نئے جانوروں کو کم از کم تین ہفتے الگ رکھیں۔', 'ڈاکٹر کو بلائیں اور محکمہ لائیو اسٹاک کو اطلاع دیں۔', 'بار بار صاف پانی، نرم چارہ اور سایہ دیں۔', 'ریوڑ کی خرید و فروخت اور منتقلی روک دیں۔'],
        donts: ['نقصان سے بچنے کے لیے ریوڑ کو منڈی نہ لے جائیں۔ اس سے بیماری دوسرے دیہات تک پھیلتی ہے۔', 'مشترکہ پانی یا چراگاہ پر اپنے جانور دوسرے ریوڑوں سے نہ ملائیں۔', 'ڈاکٹر کے بغیر بچی ہوئی اینٹی بائیوٹک استعمال نہ کریں۔'],
        vet: 'کوئی دوا اس وائرس کو ختم نہیں کرتی۔ علاج میں پانی کی کمی پوری کرنا اور بعد میں ہونے والے پھیپھڑوں اور آنتوں کے انفیکشن کا علاج شامل ہے۔ اموات مختلف ہوتی ہیں اور شدید وبا میں آدھے سے زیادہ ریوڑ مر سکتا ہے۔ چھوٹے جانور سب سے زیادہ خطرے میں ہوتے ہیں۔',
        faq: [
          ['پی پی آر کا ٹیکہ بکریوں اور بھیڑوں کو کتنا عرصہ بچاتا ہے؟', 'زندہ ٹیکہ بہت مؤثر ہے اور WOAH کے مطابق عمر بھر تحفظ دے سکتا ہے۔ استعمال تک اسے ٹھنڈا رکھنا ضروری ہے، ورنہ یہ بے اثر ہو جاتا ہے۔'],
          ['کیا گائے یا انسان کو پی پی آر ہو سکتا ہے؟', 'یہ بکریوں، بھیڑوں اور ان کے کچھ جنگلی رشتہ دار جانوروں کو بیمار کرتا ہے۔ انسانوں کو نہیں لگتا۔'],
          ['کیا ٹھیک ہونے والی بکری کو دوبارہ ہو سکتا ہے؟', 'اس کا امکان کم ہے۔ ٹھیک ہونے والے جانور میں مضبوط اور دیرپا قوتِ مدافعت بن جاتی ہے، اور FAO کے مطابق وہ وائرس کے کیریئر نہیں رہتے۔'],
        ],
      },
    },

    'newcastle-disease': {
      sources: [S.merckNd],
      en: {
        answer: 'Newcastle disease (Rani Khet) is a deadly virus of chickens, turkeys, pigeons and other birds. It can kill suddenly or cause gasping, green diarrhea, a twisted neck and a drop in eggs. There is no treatment. Separate sick birds, stop moving birds and eggs, tell the livestock department, and rely on vaccination to prevent it.',
        spread: 'Infected birds shed the virus in their breath, mucus and droppings. It reaches new flocks with birds bought at a market, and on shoes, hands, cages, egg trays, feed and vehicles. Signs usually show after 4 to 6 days, but it can take from 2 to 15.',
        signs: ['Sudden deaths with no warning, sometimes the only sign', 'Tired birds with fluffed feathers that stop eating', 'Gasping, coughing or a whistling sound when breathing', 'Green or watery diarrhea', 'Tremors, a twisted neck, dragging wings or legs', 'Fewer eggs, or eggs with odd shapes and thin shells'],
        dos: ['Separate sick birds and keep visitors away.', 'Keep one pair of shoes only for the poultry area. Wash hands before and after.', 'Collect dead birds with gloves, then bury them deep or burn them.', 'Report many sudden deaths to the livestock department. A laboratory test is needed to tell it apart from bird flu.'],
        donts: ['Do not sell or give away birds or eggs from a sick flock.', 'Do not throw dead birds in canals, fields or rubbish.', 'Do not touch your eyes while handling sick birds or vaccine.'],
        vet: 'No medicine works against the virus, and antivirals are not recommended. In mild infections a vet may treat the bacterial disease that follows. In unvaccinated flocks nearly all birds can fall ill and die, so the vet’s main task is to protect the birds that are still healthy.',
        faq: [
          ['How is the Newcastle vaccine given to chickens?', 'Live vaccine is usually given in drinking water or as a spray, and injected vaccine is used for laying and breeding birds. It needs repeat doses, so ask a vet for the schedule.'],
          ['Can vaccinated birds still spread the virus?', 'Yes. The vaccine prevents illness, but it does not fully stop infection. Keep cleaning, and keep visitors out.'],
          ['Is Newcastle disease dangerous for people?', 'Human infection is rare and usually means red, sore eyes for a short time, mostly in people who handle a lot of virus or vaccine.'],
        ],
      },
      ur: {
        answer: 'رانی کھیت (نیوکاسل) مرغیوں، ٹرکی، کبوتر اور دوسرے پرندوں کا جان لیوا وائرس ہے۔ یہ اچانک موت کا سبب بن سکتا ہے، یا سانس اکھڑنا، سبز دست، گردن مڑنا اور انڈوں میں کمی لا سکتا ہے۔ اس کا کوئی علاج نہیں۔ بیمار پرندے الگ کریں، پرندوں اور انڈوں کی منتقلی روکیں، محکمہ لائیو اسٹاک کو بتائیں، اور بچاؤ کے لیے ٹیکے لگوائیں۔',
        spread: 'متاثرہ پرندے سانس، بلغم اور بیٹ کے ذریعے وائرس خارج کرتے ہیں۔ یہ منڈی سے خریدے گئے پرندوں، اور جوتوں، ہاتھوں، پنجروں، انڈوں کی ٹرے، خوراک اور گاڑیوں کے ساتھ نئے جھنڈ تک پہنچتا ہے۔ علامات عموماً 4 سے 6 دن میں ظاہر ہوتی ہیں، لیکن 2 سے 15 دن بھی لگ سکتے ہیں۔',
        signs: ['بغیر کسی علامت کے اچانک اموات، کبھی یہی واحد نشانی ہوتی ہے', 'سست پرندے، پھولے ہوئے پر، کھانا چھوڑ دینا', 'سانس اکھڑنا، کھانسی یا سانس میں سیٹی کی آواز', 'سبز یا پتلے دست', 'کپکپی، مڑی ہوئی گردن، پر یا ٹانگیں گھسیٹنا', 'کم انڈے، یا ٹیڑھے اور پتلے چھلکے والے انڈے'],
        dos: ['بیمار پرندوں کو الگ کریں اور باہر کے لوگوں کو دور رکھیں۔', 'مرغی خانے کے لیے جوتے الگ رکھیں۔ کام سے پہلے اور بعد ہاتھ دھوئیں۔', 'مردہ پرندے دستانے پہن کر اٹھائیں، پھر گہرا دفن کریں یا جلا دیں۔', 'بہت سی اچانک اموات کی اطلاع محکمہ لائیو اسٹاک کو دیں۔ برڈ فلو سے فرق کے لیے لیبارٹری ٹیسٹ ضروری ہے۔'],
        donts: ['بیمار جھنڈ کے پرندے یا انڈے نہ بیچیں اور نہ کسی کو دیں۔', 'مردہ پرندے نہر، کھیت یا کوڑے میں نہ پھینکیں۔', 'بیمار پرندوں یا ٹیکے کو چھوتے وقت آنکھوں کو ہاتھ نہ لگائیں۔'],
        vet: 'اس وائرس پر کوئی دوا کام نہیں کرتی اور اینٹی وائرل دواؤں کا مشورہ نہیں دیا جاتا۔ ہلکے انفیکشن میں ڈاکٹر بعد میں ہونے والی بیکٹیریا کی بیماری کا علاج کر سکتا ہے۔ بغیر ٹیکے والے جھنڈ میں تقریباً تمام پرندے بیمار ہو کر مر سکتے ہیں، اس لیے ڈاکٹر کا اصل کام باقی صحت مند پرندوں کو بچانا ہوتا ہے۔',
        faq: [
          ['مرغیوں کو رانی کھیت کا ٹیکہ کیسے دیا جاتا ہے؟', 'زندہ ٹیکہ عموماً پینے کے پانی یا اسپرے سے دیا جاتا ہے، اور انڈے دینے والی مرغیوں کو انجیکشن بھی لگتا ہے۔ اسے دہرانا پڑتا ہے، اس لیے ڈاکٹر سے شیڈول لیں۔'],
          ['کیا ٹیکہ لگے پرندے بھی وائرس پھیلا سکتے ہیں؟', 'جی ہاں۔ ٹیکہ بیماری سے بچاتا ہے لیکن انفیکشن کو مکمل نہیں روکتا۔ صفائی جاری رکھیں اور باہر کے لوگوں کو دور رکھیں۔'],
          ['کیا رانی کھیت انسانوں کے لیے خطرناک ہے؟', 'انسانوں میں یہ بہت کم ہوتا ہے اور عموماً کچھ دن آنکھیں سرخ اور تکلیف دہ رہتی ہیں، زیادہ تر ان لوگوں میں جو وائرس یا ٹیکے کے ساتھ بہت کام کرتے ہیں۔'],
        ],
      },
    },

    mastitis: {
      sources: [S.merckMastitis, S.faoMastitis],
      en: {
        answer: 'Mastitis is an infection of the udder, usually caused by bacteria that enter through the teat. Look for clots, flakes or a color change in the milk, and a swollen, hot or painful quarter. Call a vet the same day. If the animal also has fever, stops eating or cannot stand, it is an emergency.',
        spread: 'Some bacteria pass from animal to animal during milking, on hands, cloths and machine liners. Others come from wet bedding, mud, dirty water, flies and injured teats. Many cases are hidden: the milk looks normal, yields fall, and the animal infects others.',
        signs: ['Clots, flakes, blood or watery milk in the first strips', 'One or more quarters swollen, hot, red, hard or painful', 'Less milk from one quarter or overall', 'In severe cases, fever, no appetite, weakness or shock, which can develop within hours'],
        dos: ['Check the first few strips of every quarter on a dark cup before each milking.', 'Milk the sick animal last, and wash your hands afterwards.', 'Keep her milk separate, and do not sell it.', 'Give clean, dry bedding and plenty of water.', 'Ask the vet to test the milk, so the right medicine is chosen.'],
        donts: ['Do not use antibiotic tubes without advice. The wrong one wastes money and can make bacteria resistant.', 'Do not stop a course early because the milk looks better.', 'Do not feed milk from sick quarters to calves.'],
        vet: 'The vet may take a milk sample to find the cause, because some mild cases do not need antibiotics at all. Severe cases need fluids and medicine for pain and swelling quickly. Some infections, especially Staphylococcus aureus, are hard to cure, and the vet may advise drying off that quarter.',
        faq: [
          ['How can I find hidden mastitis?', 'The California Mastitis Test is a cheap shed-side test: mix a little milk from each quarter with the test liquid, and thickening suggests infection. A vet or dairy supplier can show you how.'],
          ['What prevents mastitis best?', 'Dipping every teat in disinfectant straight after each milking is the most useful single step against infections that spread between animals. Dry bedding matters most for the rest.'],
          ['When is milk safe to use again after treatment?', 'Only after the waiting time printed on the medicine has passed and the milk looks normal. Ask your vet for the exact number of days.'],
        ],
      },
      ur: {
        answer: 'ماسٹائٹس تھن کا انفیکشن ہے جو عموماً ان بیکٹیریا سے ہوتا ہے جو تھن کے سوراخ سے اندر جاتے ہیں۔ دودھ میں پھٹکیاں یا رنگ کی تبدیلی، اور تھن میں سوجن، گرمی یا درد دیکھیں۔ اسی دن ڈاکٹر کو بلائیں۔ اگر جانور کو بخار بھی ہو، وہ کھانا چھوڑ دے یا کھڑا نہ ہو سکے تو یہ ہنگامی حالت ہے۔',
        spread: 'کچھ بیکٹیریا دودھ دوہتے وقت ہاتھوں، کپڑے اور مشین کے ذریعے ایک جانور سے دوسرے میں جاتے ہیں۔ کچھ گیلے بچھونے، کیچڑ، گندے پانی، مکھیوں اور زخمی تھن سے آتے ہیں۔ کئی کیس چھپے ہوتے ہیں: دودھ ٹھیک نظر آتا ہے، مقدار کم ہوتی جاتی ہے، اور جانور دوسروں کو بھی متاثر کرتا ہے۔',
        signs: ['پہلی دھاروں میں پھٹکیاں، خون یا پانی جیسا دودھ', 'تھن کا ایک یا زیادہ حصہ سوجا، گرم، سرخ، سخت یا تکلیف دہ', 'ایک حصے سے یا مجموعی طور پر کم دودھ', 'شدید صورت میں بخار، بھوک ختم، کمزوری یا شاک، جو چند گھنٹوں میں ہو سکتا ہے'],
        dos: ['ہر بار دوہنے سے پہلے ہر تھن کی پہلی چند دھاریں گہرے رنگ کے برتن میں دیکھیں۔', 'بیمار جانور کو سب سے آخر میں دوہیں اور بعد میں ہاتھ دھوئیں۔', 'اس کا دودھ الگ رکھیں اور نہ بیچیں۔', 'صاف خشک بچھونا اور وافر پانی دیں۔', 'ڈاکٹر سے دودھ کا ٹیسٹ کروائیں تاکہ درست دوا چنی جائے۔'],
        donts: ['مشورے کے بغیر تھن میں اینٹی بائیوٹک ٹیوب نہ لگائیں۔ غلط دوا سے پیسہ ضائع ہوتا ہے اور بیکٹیریا ڈھیٹ ہو سکتے ہیں۔', 'دودھ بہتر نظر آنے پر علاج درمیان میں نہ چھوڑیں۔', 'بیمار تھن کا دودھ بچھڑوں کو نہ پلائیں۔'],
        vet: 'ڈاکٹر وجہ جاننے کے لیے دودھ کا نمونہ لے سکتا ہے، کیونکہ کچھ ہلکے کیسوں میں اینٹی بائیوٹک کی ضرورت ہی نہیں ہوتی۔ شدید کیس میں جلد ڈرپ اور درد اور سوجن کی دوا چاہیے۔ کچھ انفیکشن، خاص طور پر اسٹیفائلوکوکس، مشکل سے ٹھیک ہوتے ہیں اور ڈاکٹر اس حصے کو خشک کرنے کا مشورہ دے سکتا ہے۔',
        faq: [
          ['چھپی ہوئی ماسٹائٹس کا پتہ کیسے چلے؟', 'کیلیفورنیا ماسٹائٹس ٹیسٹ (CMT) سستا ٹیسٹ ہے جو باڑے میں ہو جاتا ہے: ہر تھن کا تھوڑا دودھ ٹیسٹ کے محلول میں ملائیں، اگر گاڑھا ہو جائے تو انفیکشن کا امکان ہے۔ ڈاکٹر آپ کو طریقہ دکھا سکتا ہے۔'],
          ['ماسٹائٹس سے بچاؤ کا سب سے اچھا طریقہ کیا ہے؟', 'ہر بار دوہنے کے فوراً بعد ہر تھن کو جراثیم کش محلول میں ڈبونا، جانوروں کے درمیان پھیلنے والے انفیکشن کے خلاف سب سے مفید قدم ہے۔ باقی اقسام کے لیے خشک بچھونا سب سے اہم ہے۔'],
          ['علاج کے بعد دودھ کب استعمال کر سکتے ہیں؟', 'صرف تب جب دوا پر لکھی انتظار کی مدت پوری ہو جائے اور دودھ ٹھیک نظر آئے۔ دنوں کی درست تعداد ڈاکٹر سے پوچھیں۔'],
        ],
      },
    },

    bloat: {
      sources: [S.merckBloat],
      en: {
        answer: 'Bloat is gas trapped in the rumen, the first stomach. The left side of the belly swells like a drum and the animal struggles to breathe. It can die within 3 to 4 hours of the first signs, and sometimes sooner, so call a vet immediately. Take the animal off feed and keep it standing while you wait.',
        spread: 'Bloat is not contagious. Frothy bloat happens when gas is trapped in foam, usually after eating young, wet legumes such as berseem, clover or alfalfa (lucerne), or a lot of fine grain. Free-gas bloat happens when something blocks the food pipe, such as a piece of potato or fruit, so the animal cannot belch.',
        signs: ['Sudden swelling high on the left side. In bad cases the skin is too tight to pinch', 'Restlessness, kicking at the belly, lying down and getting up', 'Fast, hard breathing with the mouth open and tongue out', 'Grunting and passing urine often', 'Collapse and death if the gas is not released'],
        dos: ['Call the vet first and say that it is bloat.', 'Remove the animal and the whole herd from that field or feed.', 'Keep it standing, with the front feet higher than the back feet if you can.', 'Tell the vet what it ate and when the swelling started.'],
        donts: ['Do not stab the belly yourself. Only a vet or a trained person should open the rumen.', 'Do not pour liquid down the throat of an animal that is struggling to breathe. It can enter the lungs.', 'Do not let it lie flat on its side.'],
        vet: 'The vet passes a stomach tube. Free gas comes out quickly, while frothy bloat needs an anti-foaming medicine through the tube. If the animal is about to die, the vet can release the gas through the left side with a trocar or an emergency operation.',
        faq: [
          ['How do I prevent bloat on berseem or alfalfa?', 'Give dry fodder before green feed, so hungry animals do not gorge. Merck advises that hay make up at least a third of the diet on risky pasture. Increase new green feed over several days.'],
          ['When is the risk of bloat highest?', 'It can start within an hour of turning animals out, but in dairy cows it often appears on the second or third day on a risky pasture. Watch closely all week.'],
          ['Does bloat affect goats and sheep too?', 'Yes, although it is most common in cattle. The signs and the urgency are the same.'],
        ],
      },
      ur: {
        answer: 'اپھارہ پہلے معدے (رومن) میں گیس کا پھنس جانا ہے۔ پیٹ کا بایاں حصہ ڈھول کی طرح پھول جاتا ہے اور جانور مشکل سے سانس لیتا ہے۔ پہلی علامات کے 3 سے 4 گھنٹے میں، کبھی اس سے بھی پہلے موت ہو سکتی ہے، اس لیے فوراً ڈاکٹر کو بلائیں۔ انتظار کے دوران چارہ ہٹا دیں اور جانور کو کھڑا رکھیں۔',
        spread: 'اپھارہ ایک جانور سے دوسرے کو نہیں لگتا۔ جھاگ والا اپھارہ تب ہوتا ہے جب گیس جھاگ میں پھنس جائے، عموماً نرم گیلے برسیم، شٹالا یا لوسرن یا بہت زیادہ باریک اناج کھانے کے بعد۔ گیس والا اپھارہ تب ہوتا ہے جب خوراک کی نالی میں آلو یا پھل کا ٹکڑا پھنس جائے اور جانور ڈکار نہ لے سکے۔',
        signs: ['بائیں طرف اوپر اچانک سوجن۔ شدید صورت میں جلد اتنی تنی ہوتی ہے کہ چٹکی نہیں بھری جاتی', 'بے چینی، پیٹ پر لات مارنا، بار بار بیٹھنا اور اٹھنا', 'منہ کھول کر اور زبان نکال کر تیز اور مشکل سانس', 'کراہنا اور بار بار پیشاب', 'گیس نہ نکلے تو گر جانا اور موت'],
        dos: ['سب سے پہلے ڈاکٹر کو فون کریں اور بتائیں کہ اپھارہ ہے۔', 'اس جانور اور پورے ریوڑ کو اس کھیت یا چارے سے ہٹا دیں۔', 'جانور کو کھڑا رکھیں، ممکن ہو تو اگلے پاؤں پچھلے پاؤں سے اونچے ہوں۔', 'ڈاکٹر کو بتائیں کہ کیا کھایا تھا اور سوجن کب شروع ہوئی۔'],
        donts: ['پیٹ میں خود سوراخ نہ کریں۔ یہ کام صرف ڈاکٹر یا تربیت یافتہ شخص کرے۔', 'مشکل سے سانس لینے والے جانور کے منہ میں زبردستی کوئی چیز نہ ڈالیں۔ وہ پھیپھڑوں میں جا سکتی ہے۔', 'اسے پہلو کے بل لیٹنے نہ دیں۔'],
        vet: 'ڈاکٹر معدے میں نالی ڈالتا ہے۔ عام گیس جلد نکل جاتی ہے، جبکہ جھاگ والے اپھارے میں نالی سے جھاگ توڑنے والی دوا دی جاتی ہے۔ اگر جان خطرے میں ہو تو ڈاکٹر بائیں طرف سے خاص آلے (ٹروکار) یا ہنگامی آپریشن سے گیس نکال سکتا ہے۔',
        faq: [
          ['برسیم یا لوسرن پر اپھارے سے کیسے بچائیں؟', 'سبز چارے سے پہلے خشک چارہ دیں تاکہ بھوکا جانور ایک دم زیادہ نہ کھائے۔ مرک ویٹرنری مینوئل کے مطابق خطرے والی چراگاہ پر خوراک کا کم از کم ایک تہائی خشک چارہ ہونا چاہیے۔ نیا سبز چارہ کئی دنوں میں آہستہ بڑھائیں۔'],
          ['اپھارے کا خطرہ کب سب سے زیادہ ہوتا ہے؟', 'یہ چرائی شروع ہونے کے ایک گھنٹے میں بھی ہو سکتا ہے، لیکن دودھ والی گائے میں اکثر دوسرے یا تیسرے دن ہوتا ہے۔ پورا ہفتہ دھیان رکھیں۔'],
          ['کیا بکریوں اور بھیڑوں کو بھی اپھارہ ہوتا ہے؟', 'جی ہاں، اگرچہ گائے بھینس میں زیادہ عام ہے۔ علامات اور جلدی کی ضرورت ایک جیسی ہے۔'],
        ],
      },
    },
  },
};
