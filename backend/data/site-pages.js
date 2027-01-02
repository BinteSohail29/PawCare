'use strict';
/**
 * The About and Privacy pages. Keep Privacy in step with what the code really
 * does: src/services/analytics.js, contact.js and feedback.js, and the vet
 * finder in index.html. Adding ads or any new outside service means editing it.
 *
 * blocks: [heading or null, paragraph or [list items], ...]
 */
module.exports = {
  updated: '2027-01-02',
  about: {
    en: {
      title: 'About PawCare: who it is for and where the information comes from',
      desc: 'PawCare is a free animal health website in English and Urdu. Read how the disease pages are written, which sources they use and what PawCare cannot do.',
      h1: 'About PawCare',
      button: 'Contact us',
      blocks: [
        [null, 'PawCare is a free, independent website that helps pet owners and farmers notice illness early, give safe first care and reach a vet in time. Everything is in English and Urdu.'],
        ['Where does the information come from?', 'Our detailed guides are written from published sources such as the World Organisation for Animal Health (WOAH), the World Health Organization, the FAO, Cornell University and the Merck Veterinary Manual. Each guide lists its sources at the bottom of the page.', 'The shorter pages are being expanded in the same way. The pages have not yet been individually reviewed by a veterinarian. If you are a vet and see something to correct, please tell us.'],
        ['What can PawCare not do?', 'PawCare does not diagnose animals, sell medicines or give doses. The symptom guide shows conditions that share the signs you picked. Only a vet who examines the animal can say what is wrong.', 'In an emergency, such as trouble breathing, seizures, heavy bleeding or a swollen belly, do not read on. Call a vet.'],
        ['How does the vet finder work?', 'Clinics come from OpenStreetMap, a map that volunteers keep up to date. Some clinics may be missing or closed, so phone before you travel.'],
        ['How can I help?', 'PawCare is still growing. Use the feedback box on any disease page, or send us a message, and tell us what is missing or unclear.'],
      ],
    },
    ur: {
      title: 'PawCare کے بارے میں: یہ کس کے لیے ہے اور معلومات کہاں سے آتی ہیں',
      desc: 'PawCare جانوروں کی صحت کی مفت ویب سائٹ ہے، اردو اور انگریزی میں۔ جانیں کہ صفحات کیسے لکھے جاتے ہیں اور کن ذرائع سے۔',
      h1: 'PawCare کے بارے میں',
      button: 'ہم سے رابطہ کریں',
      blocks: [
        [null, 'PawCare ایک مفت اور آزاد ویب سائٹ ہے جو پالتو جانور رکھنے والوں اور کسانوں کو بیماری جلد پہچاننے، محفوظ ابتدائی دیکھ بھال کرنے اور وقت پر ڈاکٹر تک پہنچنے میں مدد دیتی ہے۔ سب کچھ اردو اور انگریزی میں ہے۔'],
        ['معلومات کہاں سے آتی ہیں؟', 'ہماری تفصیلی رہنمائی شائع شدہ ذرائع سے لکھی جاتی ہے، مثلاً جانوروں کی صحت کا عالمی ادارہ (WOAH)، عالمی ادارہ صحت، FAO، کارنیل یونیورسٹی اور مرک ویٹرنری مینوئل۔ ہر تفصیلی صفحے کے آخر میں اس کے ذرائع لکھے ہیں۔', 'چھوٹے صفحات کو بھی اسی طرح بڑھایا جا رہا ہے۔ ان صفحات کا ابھی کسی ویٹرنری ڈاکٹر نے الگ سے جائزہ نہیں لیا۔ اگر آپ ڈاکٹر ہیں اور کوئی غلطی دیکھیں تو ہمیں ضرور بتائیں۔'],
        ['PawCare کیا نہیں کر سکتی؟', 'PawCare بیماری کی تشخیص نہیں کرتی، دوا نہیں بیچتی اور خوراک کی مقدار نہیں بتاتی۔ علامات گائیڈ صرف وہ بیماریاں دکھاتی ہے جن کی علامات آپ کی منتخب کردہ علامات سے ملتی ہیں۔ اصل مسئلہ صرف وہ ڈاکٹر بتا سکتا ہے جو جانور کا معائنہ کرے۔', 'ہنگامی حالت میں، جیسے سانس میں مشکل، دورے، زیادہ خون بہنا یا پیٹ پھولنا، پڑھنے میں وقت ضائع نہ کریں۔ ڈاکٹر کو فون کریں۔'],
        ['ڈاکٹر تلاش کرنے کا نظام کیسے کام کرتا ہے؟', 'کلینک کی معلومات OpenStreetMap سے آتی ہیں، جسے رضاکار اپ ڈیٹ کرتے ہیں۔ کچھ کلینک شامل نہیں ہوں گے یا بند ہو چکے ہوں گے، اس لیے جانے سے پہلے فون کر لیں۔'],
        ['میں کیسے مدد کر سکتا ہوں؟', 'PawCare ابھی بن رہی ہے۔ کسی بھی بیماری کے صفحے پر رائے کا خانہ استعمال کریں یا ہمیں پیغام بھیجیں، اور بتائیں کہ کیا کمی ہے یا کیا سمجھ نہیں آیا۔'],
      ],
    },
  },
  privacy: {
    en: {
      title: 'Privacy policy | PawCare',
      desc: 'What PawCare stores when you visit, send a message or leave feedback, which outside services the site uses, and how to have your data deleted.',
      h1: 'Privacy policy',
      button: 'Ask a privacy question',
      blocks: [
        [null, 'You can read all of PawCare without an account. This page says what we store, why, and how to have it removed.'],
        ['What do we store when you visit?', ['The pages and diseases you open, your language, which animal you check in the symptom guide and how many signs you pick, and the site that sent you here', 'A random visitor number, saved in your browser, so we can count repeat visits. It does not contain your name or email', 'A scrambled, one-way code made from your IP address, used to stop abuse. We do not store the IP address itself']],
        ['What do we store when you write to us?', 'For a contact message: your name, email address, message, language, and your browser type. For feedback: your answer, anything you type, the page you were on and your language. We use these to reply and to improve the site. Please do not put private details in the feedback box.'],
        ['What happens to my location?', 'If you allow it, your browser uses your location to show vets near you. PawCare does not save it. Map images come from OpenStreetMap. When you search outside the area covered by our saved list, your position is sent to OpenStreetMap search servers to find clinics.'],
        ['Which outside services does the site use?', ['Vercel, which hosts the site, and Supabase, which holds the database', 'Google Fonts, for the lettering', 'OpenStreetMap and unpkg, for the vet map'], 'Like any website you load, these services receive your IP address. We do not sell your data. PawCare has no advertising today. If that changes, this page will be updated first.'],
        ['How can I have my data deleted?', 'Send us a message from the contact form with the email address you used, and we will delete your messages. To remove the visitor number, clear the site data for PawCare in your browser settings.'],
        ['What about children?', 'PawCare is meant for a general audience and does not knowingly collect personal details from children. If a child has sent us a message, contact us and we will delete it.'],
      ],
    },
    ur: {
      title: 'پرائیویسی پالیسی | PawCare',
      desc: 'PawCare آپ کے آنے، پیغام بھیجنے یا رائے دینے پر کیا محفوظ کرتی ہے، کون سی بیرونی سروسز استعمال ہوتی ہیں، اور اپنا ڈیٹا کیسے حذف کروائیں۔',
      h1: 'پرائیویسی پالیسی',
      button: 'پرائیویسی کے بارے میں پوچھیں',
      blocks: [
        [null, 'آپ PawCare کی تمام معلومات بغیر اکاؤنٹ کے پڑھ سکتے ہیں۔ یہ صفحہ بتاتا ہے کہ ہم کیا محفوظ کرتے ہیں، کیوں، اور اسے کیسے حذف کروایا جا سکتا ہے۔'],
        ['آپ کے آنے پر ہم کیا محفوظ کرتے ہیں؟', ['آپ نے کون سے صفحات اور بیماریاں کھولیں، آپ کی زبان، علامات گائیڈ میں کون سا جانور اور کتنی علامات منتخب کیں، اور آپ کس سائٹ سے آئے', 'ایک بے ترتیب نمبر جو آپ کے براؤزر میں محفوظ ہوتا ہے تاکہ دوبارہ آنے والوں کو گنا جا سکے۔ اس میں آپ کا نام یا ای میل نہیں ہوتا', 'آپ کے IP ایڈریس سے بنا ایک خفیہ کوڈ جسے واپس نہیں پڑھا جا سکتا، غلط استعمال روکنے کے لیے۔ اصل IP ایڈریس محفوظ نہیں ہوتا']],
        ['جب آپ ہمیں لکھتے ہیں تو کیا محفوظ ہوتا ہے؟', 'رابطے کے پیغام میں: آپ کا نام، ای میل، پیغام، زبان اور براؤزر کی قسم۔ رائے میں: آپ کا جواب، جو آپ لکھیں، صفحہ اور زبان۔ ہم اسے جواب دینے اور سائٹ بہتر بنانے کے لیے استعمال کرتے ہیں۔ رائے کے خانے میں ذاتی معلومات نہ لکھیں۔'],
        ['میری لوکیشن کا کیا ہوتا ہے؟', 'اگر آپ اجازت دیں تو آپ کا براؤزر قریبی ڈاکٹر دکھانے کے لیے لوکیشن استعمال کرتا ہے۔ PawCare اسے محفوظ نہیں کرتی۔ نقشے کی تصاویر OpenStreetMap سے آتی ہیں۔ جب آپ ہماری محفوظ فہرست والے علاقے سے باہر تلاش کریں تو کلینک ڈھونڈنے کے لیے آپ کی جگہ OpenStreetMap کے سرچ سرور کو بھیجی جاتی ہے۔'],
        ['سائٹ کون سی بیرونی سروسز استعمال کرتی ہے؟', ['Vercel جہاں سائٹ چلتی ہے، اور Supabase جہاں ڈیٹابیس ہے', 'Google Fonts، لکھائی کے لیے', 'OpenStreetMap اور unpkg، نقشے کے لیے'], 'ہر ویب سائٹ کی طرح ان سروسز کو بھی آپ کا IP ایڈریس ملتا ہے۔ ہم آپ کا ڈیٹا نہیں بیچتے۔ PawCare پر آج کوئی اشتہار نہیں۔ اگر یہ بدلا تو پہلے یہ صفحہ اپ ڈیٹ ہوگا۔'],
        ['میں اپنا ڈیٹا کیسے حذف کرواؤں؟', 'رابطہ فارم سے ہمیں اسی ای میل کے ساتھ پیغام بھیجیں جو آپ نے استعمال کی تھی، ہم آپ کے پیغامات حذف کر دیں گے۔ وزیٹر نمبر ہٹانے کے لیے اپنے براؤزر کی سیٹنگز میں PawCare کا سائٹ ڈیٹا صاف کریں۔'],
        ['بچوں کے بارے میں؟', 'PawCare عام لوگوں کے لیے ہے اور جان بوجھ کر بچوں کی ذاتی معلومات جمع نہیں کرتی۔ اگر کسی بچے نے ہمیں پیغام بھیجا ہو تو بتائیں، ہم اسے حذف کر دیں گے۔'],
      ],
    },
  },
};
