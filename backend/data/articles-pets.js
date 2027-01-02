'use strict';
/** Guides for dogs, cats, pet birds and rabbits. The format is explained in articles.js. */
const S = {
  avmaDistemper: ['AVMA: Canine distemper', 'https://www.avma.org/resources-tools/pet-owners/petcare/canine-distemper'],
  merckDistemper: ['Merck Veterinary Manual: Canine distemper', 'https://www.merckvetmanual.com/infectious-diseases/canine-distemper/canine-distemper'],
  cornellDistemper: ['Cornell University: Canine distemper virus', 'https://www.vet.cornell.edu/departments-centers-and-institutes/riney-canine-health-center/canine-health-topics/canine-distemper-virus'],
  avmaCough: ['AVMA: Kennel cough', 'https://www.avma.org/resources-tools/pet-owners/petcare/canine-infectious-respiratory-disease-complex-kennel-cough'],
  merckCough: ['Merck Veterinary Manual: Kennel cough', 'https://www.merckvetmanual.com/respiratory-system/respiratory-diseases-of-small-animals/kennel-cough'],
  cornellUri: ['Cornell Feline Health Center: Respiratory infections', 'https://www.vet.cornell.edu/departments-centers-and-institutes/cornell-feline-health-center/health-information/feline-health-topics/respiratory-infections'],
  merckUri: ['Merck Veterinary Manual: Feline respiratory disease complex', 'https://www.merckvetmanual.com/cat-owners/lung-and-airway-disorders-of-cats/feline-respiratory-disease-complex-feline-viral-rhinotracheitis-feline-calicivirus'],
  avmaPanleuk: ['AVMA: Feline panleukopenia', 'https://www.avma.org/resources-tools/pet-owners/petcare/feline-panleukopenia'],
  cornellPanleuk: ['Cornell Feline Health Center: Feline panleukopenia virus', 'https://www.vet.cornell.edu/departments-centers-and-institutes/cornell-feline-health-center/health-information/feline-health-topics/feline-panleukopenia-virus'],
  merckPanleuk: ['Merck Veterinary Manual: Feline panleukopenia', 'https://www.merckvetmanual.com/digestive-system/infectious-diseases-of-the-gastrointestinal-tract-in-small-animals/feline-panleukopenia'],
  avmaFlutd: ['AVMA: Feline lower urinary tract disease', 'https://www.avma.org/resources-tools/pet-owners/petcare/feline-lower-urinary-tract-disease'],
  cornellFlutd: ['Cornell Feline Health Center: Feline lower urinary tract disease', 'https://www.vet.cornell.edu/departments-centers-and-institutes/cornell-feline-health-center/health-information/feline-health-topics/feline-lower-urinary-tract-disease'],
  merckStones: ['Merck Veterinary Manual: Urinary stones in cats', 'https://www.merckvetmanual.com/cat-owners/kidney-and-urinary-tract-disorders-of-cats/urinary-stones-uroliths-calculi-in-cats'],
  merckFlea: ['Merck Veterinary Manual: Flea allergy dermatitis', 'https://www.merckvetmanual.com/integumentary-system/fleas-and-flea-allergy-dermatitis/flea-allergy-dermatitis-in-dogs-and-cats'],
  cornellMange: ['Cornell University: Sarcoptic mange (scabies)', 'https://www.vet.cornell.edu/departments-centers-and-institutes/riney-canine-health-center/canine-health-topics/sarcoptic-mange-scabies'],
  merckEcto: ['Merck Veterinary Manual: Parasite medicines for small animals', 'https://www.merckvetmanual.com/pharmacology/ectoparasiticides/ectoparasiticides-used-in-small-animals'],
  merckBirdLung: ['Merck Veterinary Manual: Lung and airway disorders of pet birds', 'https://www.merckvetmanual.com/bird-owners/disorders-and-diseases-of-birds/lung-and-airway-disorders-of-pet-birds'],
  vcaBirdLung: ['VCA Animal Hospitals: Respiratory disease in birds', 'https://vcahospitals.com/know-your-pet/respiratory-disease-in-birds'],
  vcaBirdSigns: ['VCA Animal Hospitals: Signs of illness in pet birds', 'https://vcahospitals.com/know-your-pet/recognizing-the-signs-of-illness-in-pet-birds'],
  cdcPsitt: ['CDC: About psittacosis', 'https://www.cdc.gov/psittacosis/about/index.html'],
  merckPsitt: ['Merck Veterinary Manual: Disorders of several body systems in pet birds', 'https://www.merckvetmanual.com/bird-owners/disorders-and-diseases-of-birds/disorders-affecting-multiple-body-systems-of-pet-birds'],
  vcaStasis: ['VCA Animal Hospitals: Gastrointestinal stasis in rabbits', 'https://vcahospitals.com/know-your-pet/gastrointestinal-stasis-in-rabbits'],
  merckStasis: ['Merck Veterinary Manual: Digestive disorders of rabbits', 'https://www.merckvetmanual.com/all-other-pets/rabbits/digestive-disorders-of-rabbits'],
  merckSnuffles: ['Merck Veterinary Manual: Bacterial diseases of rabbits', 'https://www.merckvetmanual.com/exotic-and-laboratory-animals/rabbits/bacterial-and-mycotic-diseases-of-rabbits'],
  vcaSnuffles: ['VCA Animal Hospitals: Infectious diseases in rabbits', 'https://vcahospitals.com/know-your-pet/rabbits-diseases'],
};

module.exports = {
  'canine-distemper': {
    sources: [S.avmaDistemper, S.merckDistemper, S.cornellDistemper],
    en: {
      answer: 'Canine distemper is a serious virus that attacks a dog’s lungs, gut and brain. It often starts with fever and a runny nose and eyes, then coughing, vomiting and diarrhea, and later twitching or seizures. There is no cure for the virus, so separate the dog and go to a vet the same day. Vaccination prevents it.',
      spread: 'Dogs breathe in the virus when an infected dog coughs, sneezes or barks nearby. Saliva, urine and droppings carry it too, and some dogs pass it on for weeks or months after they seem better. Puppies under four months and unvaccinated dogs are at greatest risk.',
      signs: ['Fever, tiredness and loss of appetite. The fever may go away and come back', 'Watery, then thick discharge from the eyes and nose', 'Coughing and hard breathing', 'Vomiting and diarrhea', 'Hard, thick skin on the nose and foot pads', 'Later: twitching muscles, jaw snapping as if chewing gum, circling, head tilt, seizures or paralysis'],
      dos: ['Keep the dog in a separate, warm and quiet room.', 'Call the clinic before you arrive, so other dogs are kept away.', 'Gently wipe the eyes and nose with a damp cloth.', 'During a seizure, move furniture away, darken the room and note how long it lasts.', 'Ask the vet whether your other dogs need a booster.'],
      donts: ['Do not put your hand near the mouth during a seizure.', 'Do not wait for brain signs before going to a vet.', 'Do not take an unvaccinated puppy to parks or kennels.'],
      vet: 'Care supports the dog while its body fights the virus: fluids, medicine against vomiting and seizures, and antibiotics for bacterial infections that follow. The outlook depends mostly on how badly the brain is affected. Some dogs recover but keep a twitch for life.',
      faq: [
        ['Could it be rabies instead of distemper?', 'The brain signs can look alike. If a dog acts strangely, drools, or bites and its vaccines are unknown, do not touch it. Call a vet and treat any bite as a rabies risk.'],
        ['When are puppies vaccinated against distemper?', 'Usually from 6 to 8 weeks of age, then every 3 to 4 weeks until about 16 weeks, with boosters afterwards. Your vet sets the dates.'],
        ['Can people catch distemper from a dog?', 'It is not known to make people ill. It can infect other carnivores, such as foxes and ferrets.'],
      ],
    },
    ur: {
      answer: 'کینائن ڈسٹیمپر ایک خطرناک وائرس ہے جو کتے کے پھیپھڑوں، آنتوں اور دماغ پر حملہ کرتا ہے۔ یہ اکثر بخار اور آنکھ ناک بہنے سے شروع ہوتا ہے، پھر کھانسی، قے اور دست، اور بعد میں پٹھے پھڑکنا یا دورے ہوتے ہیں۔ وائرس کا کوئی علاج نہیں، اس لیے کتے کو الگ کریں اور اسی دن ڈاکٹر کے پاس جائیں۔ ٹیکہ اس سے بچاتا ہے۔',
      spread: 'جب متاثرہ کتا قریب کھانستا، چھینکتا یا بھونکتا ہے تو دوسرے کتے سانس کے ذریعے وائرس لے لیتے ہیں۔ لعاب، پیشاب اور فضلے میں بھی یہ ہوتا ہے، اور کچھ کتے ٹھیک نظر آنے کے بعد بھی ہفتوں یا مہینوں تک اسے پھیلاتے ہیں۔ چار ماہ سے چھوٹے پِلّے اور بغیر ٹیکے والے کتے سب سے زیادہ خطرے میں ہیں۔',
      signs: ['بخار، سستی اور بھوک نہ لگنا۔ بخار اتر کر دوبارہ آ سکتا ہے', 'آنکھ اور ناک سے پہلے پتلی، پھر گاڑھی رطوبت', 'کھانسی اور سانس میں مشکل', 'قے اور دست', 'ناک اور پنجوں کی جلد کا سخت اور موٹا ہونا', 'بعد میں: پٹھے پھڑکنا، جبڑا ایسے چلنا جیسے کچھ چبا رہا ہو، گول گھومنا، سر ٹیڑھا رکھنا، دورے یا فالج'],
      dos: ['کتے کو الگ، گرم اور پرسکون کمرے میں رکھیں۔', 'کلینک جانے سے پہلے فون کریں تاکہ دوسرے کتوں کو دور رکھا جائے۔', 'آنکھ اور ناک کو گیلے کپڑے سے نرمی سے صاف کریں۔', 'دورے کے دوران فرنیچر ہٹا دیں، روشنی کم کریں اور وقت نوٹ کریں۔', 'ڈاکٹر سے پوچھیں کہ کیا آپ کے دوسرے کتوں کو بوسٹر چاہیے۔'],
      donts: ['دورے کے وقت ہاتھ منہ کے قریب نہ لے جائیں۔', 'ڈاکٹر کے پاس جانے کے لیے دماغی علامات کا انتظار نہ کریں۔', 'بغیر ٹیکے والے پِلّے کو پارک یا کینل میں نہ لے جائیں۔'],
      vet: 'علاج کتے کو سہارا دیتا ہے تاکہ جسم خود وائرس سے لڑے: ڈرپ، قے اور دوروں کی دوا، اور بعد میں ہونے والے بیکٹیریا کے انفیکشن کے لیے اینٹی بائیوٹک۔ نتیجہ زیادہ تر اس پر ہے کہ دماغ کتنا متاثر ہوا۔ کچھ کتے ٹھیک ہو جاتے ہیں لیکن پٹھے کا پھڑکنا عمر بھر رہ سکتا ہے۔',
      faq: [
        ['کیا یہ ڈسٹیمپر کے بجائے ریبیز ہو سکتا ہے؟', 'دماغی علامات ایک جیسی لگ سکتی ہیں۔ اگر کتا عجیب حرکتیں کرے، رال بہائے یا کاٹے اور اس کے ٹیکوں کا پتہ نہ ہو تو اسے ہاتھ نہ لگائیں۔ ڈاکٹر کو فون کریں اور ہر کاٹے کو ریبیز کا خطرہ سمجھیں۔'],
        ['پِلّوں کو ڈسٹیمپر کا ٹیکہ کب لگتا ہے؟', 'عموماً 6 سے 8 ہفتے کی عمر سے، پھر تقریباً 16 ہفتے تک ہر 3 سے 4 ہفتے بعد، اور اس کے بعد بوسٹر۔ تاریخیں ڈاکٹر طے کرتا ہے۔'],
        ['کیا ڈسٹیمپر کتے سے انسان کو لگتا ہے؟', 'یہ انسانوں کو بیمار کرنے کے لیے معروف نہیں۔ یہ لومڑی جیسے دوسرے گوشت خور جانوروں کو لگ سکتا ہے۔'],
      ],
    },
  },

  'kennel-cough': {
    sources: [S.avmaCough, S.merckCough],
    en: {
      answer: 'Kennel cough is a contagious infection of a dog’s windpipe. The main sign is a sudden, dry, honking cough that may end in gagging. Most healthy dogs recover in one to three weeks with rest. See a vet if the dog has trouble breathing, stops eating, has a fever or is a young puppy.',
      spread: 'Several germs can cause it, including Bordetella bacteria and some viruses, often together. They travel through the air and on shared bowls, toys and hands, so the cough moves fast where many dogs are close together: kennels, shelters, shows and grooming shops.',
      signs: ['A loud, dry cough like a goose honking', 'Gagging or bringing up white foam after coughing', 'Coughing that gets worse with exercise or when the collar is pulled', 'Sneezing, runny nose or eyes', 'Danger signs: fast or hard breathing, fever, tiredness, refusing food'],
      dos: ['Let the dog rest for at least a week, with short, calm walks only.', 'Use a harness instead of a collar.', 'Keep it away from other dogs until the vet says it is safe, usually about two weeks.', 'Offer fresh water and soft food.', 'Keep it away from smoke, dust and strong sprays.'],
      donts: ['Do not give human cough or cold medicine. Some are poisonous to dogs.', 'Do not share bowls or toys with other dogs.', 'Do not ignore a cough in a puppy, an old dog or a flat-faced breed.'],
      vet: 'Many mild cases need only rest. The vet may prescribe medicine to calm the cough, or antibiotics if bacteria are suspected. If the infection reaches the lungs, the dog may need an X-ray and hospital care.',
      faq: [
        ['How long does kennel cough last?', 'Most dogs are well in 7 to 10 days, although the cough can linger for up to three weeks. See a vet if it lasts longer or gets worse.'],
        ['Can a vaccinated dog still get kennel cough?', 'Yes, because many germs cause it and the vaccine covers only some. Vaccinated dogs usually have a milder illness.'],
        ['How do I tell it apart from something stuck in the throat?', 'Both can cause gagging. If the cough began suddenly while eating or playing, or the dog paws at its mouth or cannot breathe, treat it as an emergency.'],
      ],
    },
    ur: {
      answer: 'کینل کھانسی کتے کی سانس کی نالی کا ایک سے دوسرے کو لگنے والا انفیکشن ہے۔ بڑی علامت اچانک شروع ہونے والی خشک اور زوردار کھانسی ہے جس کے بعد ابکائی آ سکتی ہے۔ زیادہ تر صحت مند کتے آرام سے ایک سے تین ہفتے میں ٹھیک ہو جاتے ہیں۔ اگر سانس میں مشکل ہو، کھانا چھوڑ دے، بخار ہو یا چھوٹا پِلّا ہو تو ڈاکٹر کو دکھائیں۔',
      spread: 'یہ کئی جراثیم سے ہوتی ہے، جن میں بورڈیٹیلا بیکٹیریا اور کچھ وائرس شامل ہیں، اور اکثر ایک ساتھ۔ یہ ہوا، مشترکہ برتن، کھلونوں اور ہاتھوں سے پھیلتے ہیں، اس لیے جہاں بہت سے کتے قریب ہوں وہاں کھانسی تیزی سے پھیلتی ہے: کینل، شیلٹر، شو اور گرومنگ کی دکانیں۔',
      signs: ['ہنس کی آواز جیسی زوردار خشک کھانسی', 'کھانسی کے بعد ابکائی یا سفید جھاگ نکلنا', 'دوڑنے یا پٹہ کھنچنے پر کھانسی بڑھنا', 'چھینکیں، ناک یا آنکھ بہنا', 'خطرے کی علامات: تیز یا مشکل سانس، بخار، سستی، کھانا چھوڑنا'],
      dos: ['کتے کو کم از کم ایک ہفتہ آرام دیں، صرف چھوٹی اور پرسکون سیر کروائیں۔', 'گلے کے پٹے کی جگہ ہارنس استعمال کریں۔', 'جب تک ڈاکٹر اجازت نہ دے، عموماً دو ہفتے، دوسرے کتوں سے دور رکھیں۔', 'تازہ پانی اور نرم خوراک دیں۔', 'دھوئیں، گرد اور تیز اسپرے سے دور رکھیں۔'],
      donts: ['انسانوں کی کھانسی یا زکام کی دوا نہ دیں۔ کچھ دوائیں کتوں کے لیے زہر ہیں۔', 'برتن اور کھلونے دوسرے کتوں کے ساتھ مشترک نہ کریں۔', 'پِلّے، بوڑھے کتے یا چپٹے منہ والی نسل میں کھانسی کو نظر انداز نہ کریں۔'],
      vet: 'ہلکے کیس میں اکثر صرف آرام کافی ہوتا ہے۔ ڈاکٹر کھانسی کم کرنے کی دوا دے سکتا ہے، یا بیکٹیریا کا شک ہو تو اینٹی بائیوٹک۔ اگر انفیکشن پھیپھڑوں تک پہنچ جائے تو ایکسرے اور ہسپتال میں علاج کی ضرورت ہو سکتی ہے۔',
      faq: [
        ['کینل کھانسی کتنے دن رہتی ہے؟', 'زیادہ تر کتے 7 سے 10 دن میں ٹھیک ہو جاتے ہیں، اگرچہ کھانسی تین ہفتے تک رہ سکتی ہے۔ اس سے زیادہ رہے یا بڑھے تو ڈاکٹر کو دکھائیں۔'],
        ['کیا ٹیکہ لگے کتے کو بھی ہو سکتی ہے؟', 'جی ہاں، کیونکہ یہ کئی جراثیم سے ہوتی ہے اور ٹیکہ صرف کچھ سے بچاتا ہے۔ ٹیکہ لگے کتوں میں بیماری عموماً ہلکی ہوتی ہے۔'],
        ['کیسے پتہ چلے کہ گلے میں کچھ پھنسا تو نہیں؟', 'دونوں میں ابکائی آ سکتی ہے۔ اگر کھانسی کھاتے یا کھیلتے ہوئے اچانک شروع ہوئی، یا کتا منہ پر پنجہ مارے یا سانس نہ لے سکے تو اسے ہنگامی حالت سمجھیں۔'],
      ],
    },
  },

  'feline-upper-respiratory-infection': {
    sources: [S.cornellUri, S.merckUri],
    en: {
      answer: 'This is “cat flu”: a contagious nose, eye and throat infection, usually caused by feline herpesvirus or calicivirus. Cats sneeze, have runny eyes and a blocked nose, and may stop eating. Most recover in one to three weeks with good care. A cat that has not eaten for a day, or that breathes with its mouth open, needs a vet.',
      spread: 'Cats catch it from sneezes, saliva, shared bowls and hands. It is most common in kittens and where many cats live together. Most cats infected with herpesvirus carry it for life, and it can come back when they are stressed.',
      signs: ['Sneezing and a blocked or runny nose', 'Red, watery or sticky eyes, squinting', 'Fever, tiredness and hiding', 'Drooling or sores on the tongue and gums, more often with calicivirus', 'Less appetite, because a cat that cannot smell its food often will not eat', 'Danger signs: open-mouth breathing, a cloudy eye, no food for a day'],
      dos: ['Wipe the eyes and nose several times a day with cotton and warm water, using a clean piece for each eye.', 'Warm soft, strong-smelling food slightly to bring out the smell.', 'Keep the cat in a warm, quiet room, away from other cats.', 'Let it sit in a steamy bathroom for 10 minutes to loosen a blocked nose.', 'Wash your hands and bowls between cats.'],
      donts: ['Do not give human cold medicine or paracetamol. Paracetamol can kill a cat.', 'Do not use old eye drops. Some make an eye ulcer worse.', 'Do not force food into a cat that is struggling to breathe.'],
      vet: 'The vet checks the eyes, mouth and lungs. Antibiotics do not kill the virus, but they help when bacteria join in. Eye medicine, pain relief, fluids or help with feeding may be needed. Kittens can get worse quickly.',
      faq: [
        ['Can I catch cat flu from my cat?', 'Feline herpesvirus and calicivirus do not infect people. They spread between cats.'],
        ['Why does my cat’s sneezing keep coming back?', 'Herpesvirus stays hidden in most infected cats and can wake up with stress, such as moving house or a new pet. A calm routine and up-to-date vaccines reduce this.'],
        ['Does the vaccine stop cat flu?', 'It may not prevent every infection, but it makes the illness milder and shorter. It is part of the core vaccines for every cat.'],
      ],
    },
    ur: {
      answer: 'یہ بلیوں کا "فلو" ہے: ناک، آنکھ اور گلے کا ایک سے دوسری بلی کو لگنے والا انفیکشن، جو عموماً ہرپیز وائرس یا کیلیسی وائرس سے ہوتا ہے۔ بلی چھینکتی ہے، آنکھیں بہتی ہیں، ناک بند ہوتی ہے اور وہ کھانا چھوڑ سکتی ہے۔ زیادہ تر بلیاں اچھی دیکھ بھال سے ایک سے تین ہفتے میں ٹھیک ہو جاتی ہیں۔ جو بلی ایک دن سے نہ کھائے یا منہ کھول کر سانس لے، اسے ڈاکٹر کی ضرورت ہے۔',
      spread: 'یہ چھینکوں، لعاب، مشترکہ برتنوں اور ہاتھوں سے پھیلتا ہے۔ بلی کے بچوں میں اور جہاں بہت سی بلیاں ساتھ رہتی ہوں وہاں زیادہ عام ہے۔ ہرپیز وائرس والی زیادہ تر بلیاں اسے عمر بھر رکھتی ہیں اور دباؤ میں یہ دوبارہ ظاہر ہو سکتا ہے۔',
      signs: ['چھینکیں اور بند یا بہتی ناک', 'سرخ، پانی والی یا چپچپی آنکھیں، آنکھیں میچنا', 'بخار، سستی اور چھپنا', 'رال یا زبان اور مسوڑھوں پر زخم، زیادہ تر کیلیسی وائرس میں', 'کم بھوک، کیونکہ جو بلی خوراک سونگھ نہ سکے وہ اکثر نہیں کھاتی', 'خطرے کی علامات: منہ کھول کر سانس، دھندلی آنکھ، ایک دن سے کچھ نہ کھانا'],
      dos: ['دن میں کئی بار آنکھ اور ناک روئی اور نیم گرم پانی سے صاف کریں، ہر آنکھ کے لیے الگ روئی لیں۔', 'خوشبو والی نرم خوراک ہلکی گرم کر کے دیں تاکہ خوشبو آئے۔', 'بلی کو گرم، پرسکون کمرے میں دوسری بلیوں سے الگ رکھیں۔', 'بند ناک کھولنے کے لیے 10 منٹ بھاپ والے باتھ روم میں بٹھائیں۔', 'دوسری بلی کو چھونے سے پہلے ہاتھ اور برتن دھوئیں۔'],
      donts: ['انسانوں کی زکام کی دوا یا پیراسیٹامول نہ دیں۔ پیراسیٹامول بلی کی جان لے سکتی ہے۔', 'پرانے آئی ڈراپس استعمال نہ کریں۔ کچھ آنکھ کے زخم کو بڑھا دیتے ہیں۔', 'جو بلی مشکل سے سانس لے رہی ہو اسے زبردستی نہ کھلائیں۔'],
      vet: 'ڈاکٹر آنکھیں، منہ اور پھیپھڑے دیکھتا ہے۔ اینٹی بائیوٹک وائرس کو نہیں مارتی، لیکن بیکٹیریا شامل ہو جائیں تو مدد کرتی ہے۔ آنکھ کی دوا، درد کی دوا، ڈرپ یا کھلانے میں مدد کی ضرورت ہو سکتی ہے۔ بلی کے بچوں کی حالت جلد بگڑ سکتی ہے۔',
      faq: [
        ['کیا بلی کا فلو مجھے لگ سکتا ہے؟', 'بلیوں کا ہرپیز وائرس اور کیلیسی وائرس انسانوں کو نہیں لگتے۔ یہ بلیوں کے درمیان پھیلتے ہیں۔'],
        ['میری بلی کی چھینکیں بار بار کیوں آتی ہیں؟', 'ہرپیز وائرس زیادہ تر متاثرہ بلیوں میں چھپا رہتا ہے اور دباؤ، جیسے گھر بدلنے یا نئے جانور کے آنے سے، دوبارہ جاگ سکتا ہے۔ پرسکون معمول اور وقت پر ٹیکے اسے کم کرتے ہیں۔'],
        ['کیا ٹیکہ فلو کو روکتا ہے؟', 'یہ ہر انفیکشن کو نہیں روکتا، لیکن بیماری ہلکی اور مختصر کر دیتا ہے۔ یہ ہر بلی کے بنیادی ٹیکوں میں شامل ہے۔'],
      ],
    },
  },

  'feline-panleukopenia': {
    sources: [S.avmaPanleuk, S.cornellPanleuk, S.merckPanleuk],
    en: {
      answer: 'Feline panleukopenia is a severe virus of cats, closely related to dog parvo. It causes high fever, deep tiredness, vomiting, diarrhea and fast dehydration, and it can kill a kitten within a day or so. Take the cat to a vet immediately and keep it away from other cats. Vaccination protects very well.',
      spread: 'The virus is in the droppings, urine and vomit of infected cats, and it lives on floors, bowls, bedding, shoes and hands. It can survive for up to a year and resists many cleaners, so even an indoor cat can be exposed. Kittens under five months and unvaccinated cats are at greatest risk.',
      signs: ['Sudden deep tiredness and hiding', 'High fever, which can drop below normal in very sick cats', 'Vomiting and refusing food, sometimes sitting over the water bowl without drinking', 'Diarrhea, sometimes with blood', 'Sunken eyes, dry gums and a painful belly', 'Sudden death in kittens', 'Kittens infected before birth may wobble and shake when they walk'],
      dos: ['Leave for the vet now, and phone on the way so the clinic can prepare.', 'Keep the cat warm in a carrier lined with a towel.', 'Separate all other cats, and ask about their vaccines.', 'Clean up first, then use 1 part household bleach in 30 parts water on hard surfaces for 10 minutes. Rinse, and let it dry before cats return.'],
      donts: ['Do not give human medicines, above all not paracetamol.', 'Do not force food or water into a vomiting cat.', 'Do not bring a new kitten into the home until the vet says it is safe. It must be vaccinated first.'],
      vet: 'No medicine kills the virus. The vet gives fluids, medicine against vomiting, and antibiotics, because the virus destroys the white blood cells that fight infection. Many cats die even with good care, and the first days are the most dangerous.',
      faq: [
        ['When should kittens be vaccinated?', 'AVMA advises a first dose at 6 to 8 weeks of age, then every 3 to 4 weeks until 16 to 20 weeks, and boosters later.'],
        ['Can people or dogs catch it from a cat?', 'People cannot. The cat virus mainly infects cats and some wild relatives. Dogs have their own parvovirus.'],
        ['Is it the same as distemper?', 'No. It is sometimes called “feline distemper”, but it is a parvovirus and is not related to canine distemper.'],
      ],
    },
    ur: {
      answer: 'پین لیوکوپینیا بلیوں کا شدید وائرس ہے جو کتوں کے پاروو سے ملتا جلتا ہے۔ اس میں تیز بخار، بہت زیادہ سستی، قے، دست اور تیزی سے پانی کی کمی ہوتی ہے، اور یہ بلی کے بچے کو تقریباً ایک دن میں مار سکتا ہے۔ فوراً ڈاکٹر کے پاس جائیں اور دوسری بلیوں سے دور رکھیں۔ ٹیکہ بہت اچھا تحفظ دیتا ہے۔',
      spread: 'یہ وائرس متاثرہ بلی کے فضلے، پیشاب اور قے میں ہوتا ہے، اور فرش، برتن، بچھونے، جوتوں اور ہاتھوں پر زندہ رہتا ہے۔ یہ ایک سال تک رہ سکتا ہے اور کئی کلینر اس پر اثر نہیں کرتے، اس لیے گھر میں رہنے والی بلی کو بھی لگ سکتا ہے۔ پانچ ماہ سے چھوٹے بچے اور بغیر ٹیکے والی بلیاں سب سے زیادہ خطرے میں ہیں۔',
      signs: ['اچانک بہت زیادہ سستی اور چھپنا', 'تیز بخار، جو بہت بیمار بلی میں معمول سے کم بھی ہو سکتا ہے', 'قے اور کھانا چھوڑنا، کبھی پانی کے برتن کے پاس بیٹھی رہے لیکن نہ پیے', 'دست، کبھی خون کے ساتھ', 'دھنسی آنکھیں، خشک مسوڑھے اور پیٹ میں درد', 'بلی کے بچوں کی اچانک موت', 'پیدائش سے پہلے متاثر بچے چلتے ہوئے لڑکھڑاتے اور کانپتے ہیں'],
      dos: ['ابھی ڈاکٹر کے لیے نکلیں اور راستے میں فون کریں تاکہ کلینک تیاری کر لے۔', 'بلی کو تولیے والے کیریئر میں گرم رکھیں۔', 'باقی تمام بلیوں کو الگ کریں اور ان کے ٹیکوں کے بارے میں پوچھیں۔', 'پہلے گندگی صاف کریں، پھر سخت سطح پر 1 حصہ گھریلو بلیچ اور 30 حصے پانی 10 منٹ لگائیں۔ دھو کر خشک ہونے کے بعد ہی بلیوں کو آنے دیں۔'],
      donts: ['انسانوں کی دوا نہ دیں، خاص طور پر پیراسیٹامول بالکل نہیں۔', 'قے کرتی بلی کو زبردستی کھانا یا پانی نہ دیں۔', 'جب تک ڈاکٹر اجازت نہ دے، گھر میں نیا بچہ نہ لائیں۔ پہلے اسے ٹیکہ لگا ہونا چاہیے۔'],
      vet: 'کوئی دوا وائرس کو ختم نہیں کرتی۔ ڈاکٹر ڈرپ، قے کی دوا اور اینٹی بائیوٹک دیتا ہے، کیونکہ وائرس ان سفید خلیوں کو تباہ کرتا ہے جو انفیکشن سے لڑتے ہیں۔ اچھے علاج کے باوجود کئی بلیاں نہیں بچتیں، اور پہلے چند دن سب سے خطرناک ہوتے ہیں۔',
      faq: [
        ['بلی کے بچوں کو ٹیکہ کب لگوائیں؟', 'AVMA کے مطابق پہلی خوراک 6 سے 8 ہفتے کی عمر میں، پھر 16 سے 20 ہفتے تک ہر 3 سے 4 ہفتے بعد، اور بعد میں بوسٹر۔'],
        ['کیا یہ بلی سے انسان یا کتے کو لگتا ہے؟', 'انسانوں کو نہیں۔ یہ وائرس زیادہ تر بلیوں اور ان کے کچھ جنگلی رشتہ داروں کو لگتا ہے۔ کتوں کا اپنا پاروو وائرس ہے۔'],
        ['کیا یہ ڈسٹیمپر ہی ہے؟', 'نہیں۔ اسے کبھی "بلیوں کا ڈسٹیمپر" کہتے ہیں، لیکن یہ پاروو وائرس ہے اور کتوں کے ڈسٹیمپر سے الگ ہے۔'],
      ],
    },
  },

  'feline-urinary-blockage': {
    sources: [S.avmaFlutd, S.cornellFlutd, S.merckStones],
    en: {
      answer: 'A urinary blockage means a cat cannot pass urine. It happens mostly in male cats. The cat strains in the litter box, cries, licks itself and passes drops or nothing. Poisons build up within one to two days, and the cat can die in about three. Do not wait until morning: go to a vet now.',
      spread: 'It is not contagious. The narrow tube that carries urine out is blocked by a plug, crystals or a small stone, or it closes up with swelling and spasm. Stress, little water, dry food only, being overweight and living only indoors all raise the risk.',
      signs: ['Going to the litter box again and again with little or no urine', 'Crying or growling while trying', 'Licking around the genitals', 'Blood in the urine, or urinating outside the box', 'Later: hiding, vomiting, refusing food, weakness and collapse'],
      dos: ['Check the litter: dry litter and a straining cat mean an emergency.', 'Phone the nearest open clinic and say “male cat, cannot urinate”.', 'Carry the cat gently in a carrier, and handle the belly as little as possible.', 'Tell the vet when you last saw a normal amount of urine.'],
      donts: ['Do not press on the belly. A full bladder can burst.', 'Do not give human painkillers. Many, including paracetamol, can kill a cat.', 'Do not assume it is constipation. The two look alike.'],
      vet: 'The vet relieves the blockage with a thin tube passed up the urethra, usually while the cat is sedated, and gives fluids to correct the blood. Most cats stay in hospital for a day or more. Cats that block again and again may need surgery.',
      faq: [
        ['Can a blocked cat get better on its own?', 'You should never count on it. Even if a few drops pass, the bladder may still be blocked, and waiting can cost the cat its life.'],
        ['Can it happen again?', 'Yes, most often in the following weeks. Watch the litter box every day after treatment and go back at the first sign.'],
        ['How do I lower the risk?', 'Give wet food and several water bowls or a fountain, keep the litter box clean and quiet, have one more box than you have cats, encourage play and avoid sudden changes. Your vet may advise a special diet.'],
      ],
    },
    ur: {
      answer: 'پیشاب کی رکاوٹ کا مطلب ہے کہ بلی پیشاب نہیں کر پا رہی۔ یہ زیادہ تر نر بلیوں میں ہوتا ہے۔ بلی لیٹر باکس میں زور لگاتی، روتی اور خود کو چاٹتی ہے لیکن چند قطرے یا کچھ نہیں آتا۔ ایک سے دو دن میں جسم میں زہر جمع ہو جاتا ہے اور تقریباً تین دن میں موت ہو سکتی ہے۔ صبح کا انتظار نہ کریں: ابھی ڈاکٹر کے پاس جائیں۔',
      spread: 'یہ ایک بلی سے دوسری کو نہیں لگتا۔ پیشاب کی تنگ نالی کسی ڈاٹ، کرسٹل یا چھوٹی پتھری سے بند ہو جاتی ہے، یا سوجن اور کھچاؤ سے۔ دباؤ، کم پانی، صرف خشک خوراک، موٹاپا اور صرف گھر کے اندر رہنا خطرہ بڑھاتے ہیں۔',
      signs: ['بار بار لیٹر باکس جانا لیکن بہت کم یا بالکل پیشاب نہ آنا', 'کوشش کے دوران رونا یا غرّانا', 'پیشاب کی جگہ کو بار بار چاٹنا', 'پیشاب میں خون، یا باکس سے باہر پیشاب کرنا', 'بعد میں: چھپنا، قے، کھانا چھوڑنا، کمزوری اور گر جانا'],
      dos: ['لیٹر دیکھیں: خشک لیٹر اور زور لگاتی بلی کا مطلب ہنگامی حالت ہے۔', 'قریبی کھلے کلینک کو فون کریں اور بتائیں کہ "نر بلی ہے، پیشاب نہیں آ رہا"۔', 'بلی کو کیریئر میں آرام سے لے جائیں اور پیٹ کو کم سے کم ہاتھ لگائیں۔', 'ڈاکٹر کو بتائیں کہ آخری بار ٹھیک پیشاب کب آیا تھا۔'],
      donts: ['پیٹ نہ دبائیں۔ بھرا ہوا مثانہ پھٹ سکتا ہے۔', 'انسانوں کی درد کی دوا نہ دیں۔ پیراسیٹامول سمیت کئی دوائیں بلی کو مار سکتی ہیں۔', 'اسے قبض نہ سمجھیں۔ دونوں ایک جیسے لگتے ہیں۔'],
      vet: 'ڈاکٹر عموماً بلی کو بے ہوش کر کے باریک نالی سے رکاوٹ کھولتا ہے اور خون ٹھیک کرنے کے لیے ڈرپ دیتا ہے۔ زیادہ تر بلیاں ایک یا زیادہ دن ہسپتال میں رہتی ہیں۔ جن میں بار بار رکاوٹ ہو انہیں آپریشن کی ضرورت پڑ سکتی ہے۔',
      faq: [
        ['کیا یہ خود ٹھیک ہو سکتی ہے؟', 'اس پر کبھی بھروسا نہ کریں۔ چند قطرے آ بھی جائیں تو مثانہ بند ہو سکتا ہے، اور انتظار بلی کی جان لے سکتا ہے۔'],
        ['کیا یہ دوبارہ ہو سکتا ہے؟', 'جی ہاں، زیادہ تر اگلے چند ہفتوں میں۔ علاج کے بعد روزانہ لیٹر باکس دیکھیں اور پہلی علامت پر واپس جائیں۔'],
        ['خطرہ کیسے کم کروں؟', 'گیلی خوراک اور پانی کے کئی برتن یا فوارہ دیں، لیٹر باکس صاف اور پرسکون جگہ رکھیں، بلیوں کی تعداد سے ایک باکس زیادہ رکھیں، کھیلنے کا موقع دیں اور اچانک تبدیلیوں سے بچیں۔ ڈاکٹر خاص خوراک کا مشورہ دے سکتا ہے۔'],
      ],
    },
  },

  'fleas-skin-mites': {
    sources: [S.merckFlea, S.cornellMange, S.merckEcto],
    en: {
      answer: 'Fleas and mites are tiny parasites that make dogs, cats and rabbits itch, lose hair and get sore skin. Look for black specks that turn red-brown on wet paper (flea dirt), crusty ears, or dark wax in the ears. They need the right product for that species, for all pets at once, and a clean home. Never use a dog product on a cat.',
      spread: 'Fleas jump between animals, but their eggs and young live in carpets, bedding and cracks. Mites usually pass by close contact, or on shared bedding and brushes. The mite of sarcoptic mange (scabies) spreads very easily between dogs and can cause an itchy rash in people.',
      signs: ['Scratching, biting or rubbing, often at night', 'Fleas: sores on the lower back and base of the tail in dogs; small scabs on the head, neck and back in cats', 'Mange: crusts and hair loss on the ears, elbows and belly, with very strong itching', 'Ear mites: head shaking and dark, crumbly wax like coffee grounds', 'Rabbits: thick crusts in the ears, or heavy white dandruff on the back', 'Pale gums and weakness in young animals with many fleas'],
      dos: ['Comb the animal over white paper and wet any black specks. A red-brown stain means fleas.', 'Ask the vet for a product that matches the species and weight.', 'Treat every pet in the home on the same day.', 'Wash bedding in hot water, and vacuum floors and furniture often for several weeks.', 'If people in the home itch too, see a doctor and mention the pet.'],
      donts: ['Do not put dog flea products on cats. Permethrin can cause shaking, seizures and death in cats.', 'Do not use a dog or cat product on a rabbit without asking a vet. Some, such as fipronil, are dangerous for rabbits.', 'Do not use kerosene, engine oil, farm insecticides or strong acids on the skin.'],
      vet: 'The vet may look at a skin scraping or ear wax under a microscope. Treatment is a spot-on, tablet or injection, often repeated to catch newly hatched parasites. Infected skin may need antibiotics, and a strong allergy may need medicine for itching.',
      faq: [
        ['Why do the fleas come back after treatment?', 'Most of the problem is in the house, not on the pet. Young fleas keep hatching for weeks, so treat on schedule and keep cleaning.'],
        ['Can I catch fleas or mange from my pet?', 'Fleas do bite people, and dog scabies can cause an itchy rash. The rash usually clears up once all the dogs are treated, but see a doctor if it does not.'],
        ['My cat was given a dog product. What now?', 'Wash it off with mild dish soap and lukewarm water, dry the cat, keep it warm and go to a vet immediately, even if it looks fine. Take the packet with you.'],
      ],
    },
    ur: {
      answer: 'پسو اور جوئیں (مائٹس) بہت چھوٹے کیڑے ہیں جو کتوں، بلیوں اور خرگوشوں میں خارش، بال گرنے اور جلد کے زخم کا سبب بنتے ہیں۔ کالے ذرّے دیکھیں جو گیلے کاغذ پر سرخی مائل بھورے ہو جائیں (پسو کی گندگی)، کانوں پر پپڑی، یا کان میں کالا میل۔ اس کے لیے اسی جانور کی درست دوا، سب پالتو جانوروں کا ایک ساتھ علاج، اور صاف گھر ضروری ہے۔ کتے کی دوا بلی پر کبھی نہ لگائیں۔',
      spread: 'پسو جانوروں کے درمیان چھلانگ لگاتے ہیں، لیکن ان کے انڈے اور بچے قالین، بچھونے اور دراڑوں میں رہتے ہیں۔ مائٹس عموماً قریبی میل جول یا مشترکہ بچھونے اور برش سے لگتی ہیں۔ خارش والی مائٹ (اسکیبیز) کتوں میں بہت آسانی سے پھیلتی ہے اور انسانوں میں بھی خارش والے دانے کر سکتی ہے۔',
      signs: ['کھجلانا، کاٹنا یا رگڑنا، اکثر رات کو', 'پسو: کتوں میں کمر کے نچلے حصے اور دم کی جڑ پر زخم؛ بلیوں میں سر، گردن اور کمر پر چھوٹے کھرنڈ', 'خارش (مینج): کانوں، کہنیوں اور پیٹ پر پپڑی اور بال گرنا، بہت شدید خارش', 'کان کی مائٹس: سر جھٹکنا اور کافی کے دانوں جیسا کالا میل', 'خرگوش: کانوں میں موٹی پپڑی، یا کمر پر بہت زیادہ سفید خشکی', 'بہت زیادہ پسو والے چھوٹے جانوروں میں زرد مسوڑھے اور کمزوری'],
      dos: ['سفید کاغذ پر کنگھی کریں اور کالے ذرّوں کو گیلا کریں۔ سرخی مائل داغ کا مطلب پسو ہے۔', 'ڈاکٹر سے ایسی دوا لیں جو جانور کی قسم اور وزن کے مطابق ہو۔', 'گھر کے تمام پالتو جانوروں کا علاج ایک ہی دن کریں۔', 'بچھونا گرم پانی سے دھوئیں اور کئی ہفتے فرش اور فرنیچر کو بار بار ویکیوم کریں۔', 'گھر کے لوگوں کو بھی خارش ہو تو انسانوں کے ڈاکٹر کو دکھائیں اور پالتو جانور کا بتائیں۔'],
      donts: ['کتوں کی پسو والی دوا بلی پر نہ لگائیں۔ پرمیتھرین سے بلی کو کپکپی، دورے اور موت ہو سکتی ہے۔', 'کتے یا بلی کی دوا ڈاکٹر سے پوچھے بغیر خرگوش پر نہ لگائیں۔ کچھ دوائیں، جیسے فپرونل، خرگوش کے لیے خطرناک ہیں۔', 'جلد پر مٹی کا تیل، انجن آئل، کھیت کی کیڑے مار دوا یا تیزاب نہ لگائیں۔'],
      vet: 'ڈاکٹر جلد کا نمونہ یا کان کا میل خوردبین سے دیکھ سکتا ہے۔ علاج قطروں، گولی یا انجیکشن سے ہوتا ہے اور اکثر دہرایا جاتا ہے تاکہ نئے نکلنے والے کیڑے بھی ختم ہوں۔ خراب جلد کے لیے اینٹی بائیوٹک اور شدید الرجی کے لیے خارش کی دوا کی ضرورت ہو سکتی ہے۔',
      faq: [
        ['علاج کے بعد پسو دوبارہ کیوں آ جاتے ہیں؟', 'اصل مسئلہ زیادہ تر گھر میں ہوتا ہے، جانور پر نہیں۔ نئے پسو ہفتوں تک نکلتے رہتے ہیں، اس لیے دوا وقت پر دہرائیں اور صفائی جاری رکھیں۔'],
        ['کیا پسو یا خارش مجھے لگ سکتی ہے؟', 'پسو انسانوں کو کاٹتے ہیں، اور کتوں کی خارش سے دانے ہو سکتے ہیں۔ تمام کتوں کے علاج کے بعد یہ عموماً ختم ہو جاتے ہیں، نہ ہوں تو ڈاکٹر کو دکھائیں۔'],
        ['بلی پر غلطی سے کتے کی دوا لگ گئی، اب کیا کروں؟', 'ہلکے برتن دھونے والے صابن اور نیم گرم پانی سے دھو دیں، خشک کر کے گرم رکھیں اور فوراً ڈاکٹر کے پاس جائیں، چاہے بلی ٹھیک لگے۔ دوا کا پیکٹ ساتھ لے جائیں۔'],
      ],
    },
  },

  'avian-respiratory-infection': {
    sources: [S.vcaBirdLung, S.vcaBirdSigns, S.merckBirdLung],
    en: {
      answer: 'Breathing trouble in a bird is always urgent. Watch for a tail that bobs with every breath, an open beak, wheezing, a changed voice or fluffed feathers. Birds hide illness, so by the time you notice it they may have been sick for days or weeks. Keep the bird warm and quiet, move it to clean air, and see a vet the same day.',
      spread: 'Bacteria, viruses and a mold called Aspergillus can all cause it. Mold grows in damp seed, dirty bedding and poorly ventilated rooms. Some infections pass between birds through the air, droppings and shared water. Smoke, strong sprays and fumes from overheated non-stick pans harm birds’ lungs too.',
      signs: ['Tail moving up and down with each breath', 'Breathing with the beak open, wheezing or clicking', 'Sneezing, blocked nostrils, watery or swollen eyes', 'A weaker or different voice', 'Fluffed feathers, sleeping more, sitting low or on the cage floor', 'Weight loss, even when the bird seems to eat'],
      dos: ['Move the cage to a warm, quiet room with fresh air but no draft.', 'Put food and water within easy reach.', 'Separate it from other birds, and wash your hands between them.', 'Take a photo of the droppings and a short video of the breathing for the vet.', 'With poultry, if several birds are sick or dying, call the livestock department. It may be Newcastle disease or bird flu.'],
      donts: ['Do not hold the bird tightly around the chest. It needs to move its chest to breathe.', 'Do not pour water or medicine into the beak of a gasping bird.', 'Do not smoke, burn incense, spray perfume or use non-stick pans near birds.', 'Do not buy antibiotics without advice. They do not work on mold or viruses.'],
      vet: 'The vet may give oxygen and warmth first, then test swabs, blood or X-rays to find the cause. Bacteria need antibiotics, while mold needs antifungal medicine, often for weeks or months. Starting early makes the biggest difference.',
      faq: [
        ['How can I spot illness early if birds hide it?', 'Weigh your bird once a week on a kitchen scale and learn its normal droppings, voice and activity. Weight loss is often the first clue.'],
        ['Is a sneeze always a problem?', 'An occasional dry sneeze is normal. Repeated sneezing, wet nostrils or any change in breathing needs a vet.'],
        ['Can I catch it from my bird?', 'Most causes stay in birds, but psittacosis can infect people. If you have a fever or a cough, tell your doctor that you keep birds.'],
      ],
    },
    ur: {
      answer: 'پرندے میں سانس کی تکلیف ہمیشہ فوری توجہ چاہتی ہے۔ ہر سانس کے ساتھ دم کا ہلنا، کھلی چونچ، سیٹی جیسی آواز، بدلی ہوئی آواز یا پھولے ہوئے پر دیکھیں۔ پرندے بیماری چھپاتے ہیں، اس لیے جب آپ کو پتہ چلے تب تک وہ دنوں یا ہفتوں سے بیمار ہو سکتے ہیں۔ پرندے کو گرم اور پرسکون رکھیں، صاف ہوا میں لے جائیں اور اسی دن ڈاکٹر کو دکھائیں۔',
      spread: 'یہ بیکٹیریا، وائرس اور ایسپرجلس نامی پھپھوندی سے ہو سکتا ہے۔ پھپھوندی گیلے دانے، گندے بچھونے اور بند کمروں میں اگتی ہے۔ کچھ انفیکشن ہوا، بیٹ اور مشترکہ پانی سے پرندوں میں پھیلتے ہیں۔ دھواں، تیز اسپرے اور زیادہ گرم نان اسٹک برتن کا دھواں بھی پرندوں کے پھیپھڑوں کو نقصان پہنچاتا ہے۔',
      signs: ['ہر سانس کے ساتھ دم کا اوپر نیچے ہونا', 'چونچ کھول کر سانس لینا، سیٹی یا ٹک ٹک کی آواز', 'چھینکیں، بند نتھنے، پانی والی یا سوجی آنکھیں', 'کمزور یا بدلی ہوئی آواز', 'پھولے ہوئے پر، زیادہ سونا، نیچے یا پنجرے کے فرش پر بیٹھنا', 'وزن کم ہونا، چاہے پرندہ کھاتا ہوا لگے'],
      dos: ['پنجرہ گرم، پرسکون کمرے میں رکھیں جہاں تازہ ہوا ہو لیکن سیدھا جھونکا نہ لگے۔', 'خوراک اور پانی قریب رکھیں۔', 'دوسرے پرندوں سے الگ کریں اور درمیان میں ہاتھ دھوئیں۔', 'ڈاکٹر کے لیے بیٹ کی تصویر اور سانس کی چھوٹی ویڈیو بنا لیں۔', 'مرغیوں میں اگر کئی پرندے بیمار ہوں یا مر رہے ہوں تو محکمہ لائیو اسٹاک کو فون کریں۔ یہ رانی کھیت یا برڈ فلو ہو سکتا ہے۔'],
      donts: ['پرندے کو سینے سے زور سے نہ پکڑیں۔ سانس کے لیے سینے کا ہلنا ضروری ہے۔', 'ہانپتے پرندے کی چونچ میں پانی یا دوا نہ ڈالیں۔', 'پرندوں کے قریب سگریٹ، اگربتی، پرفیوم یا نان اسٹک برتن استعمال نہ کریں۔', 'مشورے کے بغیر اینٹی بائیوٹک نہ خریدیں۔ یہ پھپھوندی یا وائرس پر کام نہیں کرتی۔'],
      vet: 'ڈاکٹر پہلے آکسیجن اور گرمائش دے سکتا ہے، پھر وجہ جاننے کے لیے نمونے، خون یا ایکسرے کا ٹیسٹ کرتا ہے۔ بیکٹیریا کے لیے اینٹی بائیوٹک، جبکہ پھپھوندی کے لیے اینٹی فنگل دوا چاہیے، اکثر ہفتوں یا مہینوں تک۔ جلد علاج شروع کرنا سب سے زیادہ فرق ڈالتا ہے۔',
      faq: [
        ['پرندے بیماری چھپاتے ہیں تو جلد کیسے پہچانوں؟', 'ہفتے میں ایک بار کچن کے ترازو پر وزن کریں اور اس کی معمول کی بیٹ، آواز اور حرکت کو پہچانیں۔ وزن کم ہونا اکثر پہلا اشارہ ہوتا ہے۔'],
        ['کیا ہر چھینک مسئلہ ہے؟', 'کبھی کبھار کی خشک چھینک عام بات ہے۔ بار بار چھینکیں، گیلے نتھنے یا سانس میں کوئی بھی تبدیلی ہو تو ڈاکٹر کو دکھائیں۔'],
        ['کیا یہ مجھے لگ سکتا ہے؟', 'زیادہ تر وجوہات پرندوں تک رہتی ہیں، لیکن سِٹاکوسس انسانوں کو لگ سکتا ہے۔ آپ کو بخار یا کھانسی ہو تو ڈاکٹر کو بتائیں کہ آپ پرندے رکھتے ہیں۔'],
      ],
    },
  },

  psittacosis: {
    sources: [S.cdcPsitt, S.merckPsitt],
    en: {
      answer: 'Psittacosis, or parrot fever, is a bacterial infection of parrots, budgies, cockatiels, pigeons and poultry that people can catch. Sick birds are fluffed up and tired, with green or yellow droppings, runny eyes and hard breathing. Separate the bird, avoid its dust, and see a vet the same day. See a doctor if anyone at home has a fever and a dry cough.',
      spread: 'Infected birds shed the bacteria in droppings and in fluid from the nose and eyes. When this dries it becomes dust that birds and people breathe in. Bites and beak-to-mouth contact can spread it too. Some birds carry it and look perfectly healthy. Signs can take from three days to several weeks to appear.',
      signs: ['Fluffed feathers, sleepiness and poor appetite', 'Lime-green, yellow-green or watery droppings', 'Runny or sticky eyes and nose, sneezing', 'Hard breathing', 'Weight loss', 'In people: fever, chills, headache, muscle pain and a dry cough, usually 5 to 14 days after contact'],
      dos: ['Put the bird in a separate, well-aired room, and let only one healthy adult care for it.', 'Wet the droppings and cage paper before cleaning, so no dust rises.', 'Wear gloves and a well-fitting mask, and wash your hands afterwards.', 'Tell your doctor about the bird if you feel ill. Most doctors will not think of it.'],
      donts: ['Do not sweep or vacuum dry droppings.', 'Do not kiss the bird or feed it from your mouth.', 'Do not sell, give away or release a sick bird.', 'Do not stop the medicine early because the bird looks better.'],
      vet: 'The vet tests swabs from the eye, mouth and vent, sometimes with blood. Treatment is a long course of antibiotics, often for several weeks, for every bird that shared the air. Cages must be cleaned throughout, or birds can catch it again.',
      faq: [
        ['How serious is psittacosis for people?', 'It usually feels like flu, and the right antibiotic cures most people. Without treatment it can become serious pneumonia, so see a doctor early. Older people, pregnant women and people with weak immunity need extra care.'],
        ['How long should I keep a new bird separate?', 'At least 30 days in another room is a good rule. Buy from a clean seller, and ask a vet about testing.'],
        ['Does green always mean psittacosis?', 'No. Leafy food, stress and other diseases can turn droppings green. A bird that is also fluffed up, sleepy or not eating needs a vet.'],
      ],
    },
    ur: {
      answer: 'سِٹاکوسس یا طوطا بخار طوطوں، آسٹریلین طوطوں، کاکاٹیل، کبوتروں اور مرغیوں کا بیکٹیریا والا انفیکشن ہے جو انسانوں کو بھی لگ سکتا ہے۔ بیمار پرندہ پر پھلائے سست رہتا ہے، بیٹ سبز یا پیلی ہوتی ہے، آنکھیں بہتی ہیں اور سانس مشکل سے آتا ہے۔ پرندے کو الگ کریں، اس کی گرد سے بچیں اور اسی دن ڈاکٹر کو دکھائیں۔ گھر میں کسی کو بخار اور خشک کھانسی ہو تو انسانوں کے ڈاکٹر سے ملیں۔',
      spread: 'متاثرہ پرندے بیٹ اور ناک اور آنکھ کی رطوبت میں بیکٹیریا خارج کرتے ہیں۔ یہ خشک ہو کر گرد بن جاتی ہے جو پرندے اور انسان سانس میں لے لیتے ہیں۔ کاٹنے یا چونچ سے منہ لگانے سے بھی پھیل سکتا ہے۔ کچھ پرندے بالکل صحت مند نظر آتے ہوئے بھی اسے رکھتے ہیں۔ علامات تین دن سے کئی ہفتوں میں ظاہر ہو سکتی ہیں۔',
      signs: ['پھولے ہوئے پر، نیند اور کم بھوک', 'تیز سبز، پیلی سبز یا پتلی بیٹ', 'بہتی یا چپچپی آنکھیں اور ناک، چھینکیں', 'سانس میں مشکل', 'وزن کم ہونا', 'انسانوں میں: بخار، کپکپی، سر درد، پٹھوں میں درد اور خشک کھانسی، عموماً 5 سے 14 دن بعد'],
      dos: ['پرندے کو الگ ہوا دار کمرے میں رکھیں اور صرف ایک صحت مند بالغ اس کی دیکھ بھال کرے۔', 'صفائی سے پہلے بیٹ اور پنجرے کا کاغذ گیلا کریں تاکہ گرد نہ اڑے۔', 'دستانے اور اچھی طرح فٹ ماسک پہنیں اور بعد میں ہاتھ دھوئیں۔', 'طبیعت خراب ہو تو اپنے ڈاکٹر کو پرندے کے بارے میں بتائیں۔ زیادہ تر ڈاکٹروں کو اس کا خیال نہیں آتا۔'],
      donts: ['خشک بیٹ کو جھاڑو یا ویکیوم نہ کریں۔', 'پرندے کو نہ چومیں اور نہ اپنے منہ سے کھلائیں۔', 'بیمار پرندہ نہ بیچیں، نہ کسی کو دیں، نہ آزاد کریں۔', 'پرندہ بہتر لگنے پر دوا درمیان میں نہ روکیں۔'],
      vet: 'ڈاکٹر آنکھ، منہ اور مقعد سے نمونے لیتا ہے، کبھی خون بھی۔ علاج اینٹی بائیوٹک کا لمبا کورس ہے، اکثر کئی ہفتے، اور ان تمام پرندوں کے لیے جو ایک ہی ہوا میں رہے۔ اس دوران پنجروں کی صفائی ضروری ہے ورنہ بیماری دوبارہ لگ سکتی ہے۔',
      faq: [
        ['انسانوں کے لیے یہ کتنا خطرناک ہے؟', 'یہ عموماً فلو جیسا لگتا ہے اور درست اینٹی بائیوٹک سے زیادہ تر لوگ ٹھیک ہو جاتے ہیں۔ علاج نہ ہو تو شدید نمونیا بن سکتا ہے، اس لیے جلد ڈاکٹر سے ملیں۔ بزرگوں، حاملہ خواتین اور کمزور مدافعت والوں کو زیادہ احتیاط چاہیے۔'],
        ['نئے پرندے کو کتنے دن الگ رکھوں؟', 'کم از کم 30 دن الگ کمرے میں رکھنا اچھا اصول ہے۔ صاف ستھرے بیچنے والے سے خریدیں اور ٹیسٹ کے بارے میں ڈاکٹر سے پوچھیں۔'],
        ['کیا سبز بیٹ کا مطلب ہمیشہ سِٹاکوسس ہے؟', 'نہیں۔ پتوں والی خوراک، دباؤ اور دوسری بیماریاں بھی بیٹ سبز کر سکتی ہیں۔ اگر پرندہ پر بھی پھلائے، سست ہو یا نہ کھائے تو ڈاکٹر کو دکھائیں۔'],
      ],
    },
  },

  'gastrointestinal-stasis': {
    sources: [S.vcaStasis, S.merckStasis],
    en: {
      answer: 'GI stasis means a rabbit’s gut has slowed down or stopped. The rabbit refuses food, sits hunched and passes few, tiny or no droppings. Painful gas builds up, and the rabbit can die without treatment. If your rabbit has eaten nothing or passed no droppings for 6 to 12 hours, it is an emergency: call a vet.',
      spread: 'It is not contagious. Usually something else makes the rabbit stop eating: too little hay, tooth pain, stress, heat, another illness or not enough movement. Once food stops, the good bacteria in the gut change, gas forms, and pain makes the rabbit eat even less.',
      signs: ['Refusing food, even favorite treats', 'Few, small, dry or misshapen droppings, or none', 'Sitting hunched with half-closed eyes, or grinding the teeth', 'Pressing the belly to the floor', 'A swollen or tight belly', 'Cold ears, weakness or lying on the side: go now'],
      dos: ['Phone a vet who treats rabbits, and go the same day.', 'Keep the rabbit warm and quiet, with fresh hay, leafy greens and water in reach.', 'If the belly is soft and it wants to move, let it walk around.', 'Note when it last ate and last passed droppings, and bring some droppings with you.'],
      donts: ['Do not wait overnight to see whether it improves.', 'Do not force-feed if the belly is hard or swollen. There may be a blockage.', 'Do not give human medicines or gut medicines left over from another pet.'],
      vet: 'The vet feels the belly and may take an X-ray to rule out a blockage, which can need surgery. Treatment is fluids, pain relief, warmth and careful syringe feeding, with medicine to move the gut when it is safe. Teeth are checked too, since tooth pain is a common cause.',
      faq: [
        ['What should a rabbit eat to prevent stasis?', 'Mostly grass hay, always available and without limit, plus leafy greens, a small portion of pellets and very little fruit. Long hay fiber keeps the gut moving.'],
        ['Is it caused by hairballs?', 'Rarely by hair alone. Rabbits always swallow some hair, and it passes when the gut moves well. Too little hay is a more common reason. Daily brushing still helps when a rabbit sheds.'],
        ['Can stasis come back?', 'Yes, if the cause remains. Ask the vet to look for tooth problems, stress or illness if it happens more than once.'],
      ],
    },
    ur: {
      answer: 'اس بیماری میں خرگوش کی آنتیں سست ہو جاتی ہیں یا رک جاتی ہیں۔ خرگوش کھانا چھوڑ دیتا ہے، کمر جھکا کر بیٹھتا ہے اور مینگنیاں کم، بہت چھوٹی یا بالکل نہیں آتیں۔ تکلیف دہ گیس بنتی ہے اور علاج کے بغیر موت ہو سکتی ہے۔ اگر خرگوش نے 6 سے 12 گھنٹے سے کچھ نہیں کھایا یا مینگنی نہیں کی تو یہ ہنگامی حالت ہے: ڈاکٹر کو فون کریں۔',
      spread: 'یہ ایک سے دوسرے کو نہیں لگتی۔ عموماً کسی اور وجہ سے خرگوش کھانا چھوڑتا ہے: کم گھاس، دانت کا درد، دباؤ، گرمی، کوئی اور بیماری یا کم حرکت۔ خوراک رکتے ہی آنت کے مفید بیکٹیریا بدلتے ہیں، گیس بنتی ہے، اور درد سے وہ اور بھی کم کھاتا ہے۔',
      signs: ['کھانا چھوڑنا، پسندیدہ چیز بھی نہ لینا', 'کم، چھوٹی، خشک یا بے ڈھنگی مینگنیاں، یا بالکل نہیں', 'کمر جھکا کر آدھی بند آنکھوں سے بیٹھنا، یا دانت پیسنا', 'پیٹ کو فرش سے دبانا', 'پھولا یا سخت پیٹ', 'ٹھنڈے کان، کمزوری یا پہلو کے بل لیٹنا: ابھی جائیں'],
      dos: ['ایسے ڈاکٹر کو فون کریں جو خرگوش کا علاج کرتا ہو، اور اسی دن جائیں۔', 'خرگوش کو گرم اور پرسکون رکھیں، تازہ گھاس، ہرے پتے اور پانی قریب رکھیں۔', 'اگر پیٹ نرم ہو اور وہ چلنا چاہے تو چلنے دیں۔', 'لکھ لیں کہ آخری بار کب کھایا اور کب مینگنی کی، اور کچھ مینگنیاں ساتھ لے جائیں۔'],
      donts: ['بہتری کے انتظار میں رات نہ گزاریں۔', 'پیٹ سخت یا پھولا ہو تو زبردستی نہ کھلائیں۔ رکاوٹ ہو سکتی ہے۔', 'انسانوں کی دوا یا کسی اور جانور کی بچی ہوئی دوا نہ دیں۔'],
      vet: 'ڈاکٹر پیٹ دیکھتا ہے اور رکاوٹ کا پتہ لگانے کے لیے ایکسرے کر سکتا ہے، کیونکہ رکاوٹ میں آپریشن کی ضرورت ہو سکتی ہے۔ علاج میں ڈرپ، درد کی دوا، گرمائش اور احتیاط سے سرنج کے ذریعے خوراک شامل ہے، اور محفوظ ہو تو آنت چلانے کی دوا۔ دانت بھی دیکھے جاتے ہیں کیونکہ دانت کا درد عام وجہ ہے۔',
      faq: [
        ['بچاؤ کے لیے خرگوش کو کیا کھلائیں؟', 'زیادہ تر خشک گھاس، ہر وقت اور جتنی وہ چاہے، ساتھ ہرے پتے، تھوڑے پیلٹس اور بہت کم پھل۔ گھاس کا لمبا ریشہ آنتوں کو چلاتا ہے۔'],
        ['کیا یہ بالوں کے گولے سے ہوتی ہے؟', 'صرف بالوں سے شاذ و نادر۔ خرگوش ہمیشہ کچھ بال نگلتے ہیں جو آنت ٹھیک چلے تو نکل جاتے ہیں۔ کم گھاس زیادہ عام وجہ ہے۔ بال جھڑنے کے موسم میں روزانہ برش کرنا پھر بھی مفید ہے۔'],
        ['کیا یہ دوبارہ ہو سکتی ہے؟', 'جی ہاں، اگر وجہ باقی رہے۔ ایک سے زیادہ بار ہو تو ڈاکٹر سے دانت، دباؤ یا کسی بیماری کی جانچ کروائیں۔'],
      ],
    },
  },

  'snuffles-pasteurellosis': {
    sources: [S.merckSnuffles, S.vcaSnuffles],
    en: {
      answer: 'Snuffles is a nose and sinus infection of rabbits, most often caused by Pasteurella bacteria. Look for sneezing, a wet or snotty nose, sticky eyes and damp, matted fur on the inside of the front paws. See a vet within a day, because it can spread to the lungs, ears or blood. Good air and low stress help prevent it.',
      spread: 'It passes between rabbits by close contact, sneezes, shared bowls and bedding. Many healthy-looking rabbits carry the bacteria all the time. They get sick when something weakens them: stress, crowding, sudden weather changes or ammonia from urine-soaked bedding.',
      signs: ['Repeated sneezing and noisy, snoring breathing', 'Clear, then thick white or yellow discharge from the nose', 'Runny or sticky eyes', 'Wet, matted fur on the front paws, from wiping the nose', 'A tilted head or loss of balance, if it reaches the ear', 'Lumps filled with pus under the skin', 'Danger signs: hard breathing, blue lips, not eating'],
      dos: ['Separate the rabbit from others, and care for it last.', 'Wipe the nose and eyes gently with cotton and warm water.', 'Change wet bedding every day, and open a window without making a draft.', 'Make sure it keeps eating hay. A rabbit that stops eating can get a second emergency, GI stasis.'],
      donts: ['Do not give antibiotics meant for other animals or people. Some that are safe for dogs can kill a rabbit by upsetting its gut.', 'Do not use dusty bedding, or cedar or pine shavings.', 'Do not squeeze or cut lumps.'],
      vet: 'The vet may swab the nose to choose the right antibiotic. Treatment often lasts at least two to four weeks, sometimes with eye or nose drops. Long-standing cases can be controlled but may never clear fully, so catch it early.',
      faq: [
        ['Will snuffles go away by itself?', 'Mild signs may come and go, but the bacteria usually stay. Without treatment it can become severe and even fatal.'],
        ['Is a tilted head always from snuffles?', 'No. A parasite called E. cuniculi and other ear infections cause it too. All of them need a vet quickly.'],
        ['Can people or other pets catch it?', 'People rarely get it, usually through a bite or scratch. Wash any wound with soap and see a doctor if it swells. Keep guinea pigs and other small pets apart.'],
      ],
    },
    ur: {
      answer: 'خرگوش کا نزلہ (اسنفلز) ناک کا انفیکشن ہے جو زیادہ تر پاسچریلا بیکٹیریا سے ہوتا ہے۔ چھینکیں، گیلی یا بہتی ناک، چپچپی آنکھیں اور اگلے پنجوں کے اندر کی طرف گیلے، چپکے ہوئے بال دیکھیں۔ ایک دن کے اندر ڈاکٹر کو دکھائیں، کیونکہ یہ پھیپھڑوں، کان یا خون تک پھیل سکتا ہے۔ صاف ہوا اور کم دباؤ سے بچاؤ ہوتا ہے۔',
      spread: 'یہ قریبی میل جول، چھینکوں، مشترکہ برتنوں اور بچھونے سے پھیلتا ہے۔ کئی صحت مند نظر آنے والے خرگوش ہر وقت یہ بیکٹیریا رکھتے ہیں۔ وہ تب بیمار ہوتے ہیں جب کوئی چیز انہیں کمزور کرے: دباؤ، بھیڑ، موسم کی اچانک تبدیلی یا پیشاب والے بچھونے کی تیز بو۔',
      signs: ['بار بار چھینکیں اور خراٹوں جیسی سانس', 'ناک سے پہلے صاف، پھر گاڑھی سفید یا پیلی رطوبت', 'بہتی یا چپچپی آنکھیں', 'ناک پونچھنے سے اگلے پنجوں کے گیلے، چپکے بال', 'کان تک پہنچے تو سر ٹیڑھا ہونا یا توازن بگڑنا', 'جلد کے نیچے پیپ والی گلٹیاں', 'خطرے کی علامات: مشکل سانس، نیلے ہونٹ، کھانا چھوڑنا'],
      dos: ['خرگوش کو دوسروں سے الگ کریں اور اس کا کام سب سے آخر میں کریں۔', 'ناک اور آنکھ روئی اور نیم گرم پانی سے نرمی سے صاف کریں۔', 'گیلا بچھونا روز بدلیں، کھڑکی کھولیں لیکن سیدھا جھونکا نہ لگنے دیں۔', 'دیکھیں کہ وہ گھاس کھاتا رہے۔ کھانا چھوڑنے والے خرگوش کو آنتوں کے رکنے کی دوسری ہنگامی حالت ہو سکتی ہے۔'],
      donts: ['دوسرے جانوروں یا انسانوں کی اینٹی بائیوٹک نہ دیں۔ کتوں کے لیے محفوظ کچھ دوائیں آنتیں خراب کر کے خرگوش کو مار سکتی ہیں۔', 'گرد والا بچھونا یا دیودار اور چیڑ کا برادہ استعمال نہ کریں۔', 'گلٹیوں کو نہ دبائیں اور نہ کاٹیں۔'],
      vet: 'ڈاکٹر درست اینٹی بائیوٹک چننے کے لیے ناک کا نمونہ لے سکتا ہے۔ علاج اکثر کم از کم دو سے چار ہفتے چلتا ہے، کبھی آنکھ یا ناک کے قطروں کے ساتھ۔ پرانے کیس قابو میں آ جاتے ہیں لیکن شاید مکمل ختم نہ ہوں، اس لیے جلد علاج شروع کریں۔',
      faq: [
        ['کیا یہ خود ٹھیک ہو جاتا ہے؟', 'ہلکی علامات آتی جاتی رہ سکتی ہیں، لیکن بیکٹیریا عموماً رہتے ہیں۔ علاج کے بغیر یہ شدید اور جان لیوا بھی ہو سکتا ہے۔'],
        ['کیا سر کا ٹیڑھا ہونا ہمیشہ اسی سے ہوتا ہے؟', 'نہیں۔ ای کونیکولائی نامی طفیلیہ اور کان کے دوسرے انفیکشن بھی اس کا سبب ہیں۔ سب میں جلد ڈاکٹر چاہیے۔'],
        ['کیا یہ انسانوں یا دوسرے پالتو جانوروں کو لگتا ہے؟', 'انسانوں کو شاذ و نادر، عموماً کاٹنے یا خراش سے۔ زخم صابن سے دھوئیں اور سوج جائے تو ڈاکٹر کو دکھائیں۔ گنی پگ اور چھوٹے جانور الگ رکھیں۔'],
      ],
    },
  },
};
