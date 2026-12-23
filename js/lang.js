/* ============================================================
   نرد تي — زر اللغة (عربي / English) وزر الألوان (نهار / ليل).

   المنيو ينكتب بالعربي بس (index.html وmenu-data.js وapp.js)، وهالملف يترجمه من برّا:
   كل نص عربي يطلع على الصفحة، الحين أو بعدين، يلقى سطره في الجدول ويصير إنجليزي،
   والرجوع للعربي يرجّع النص الأصلي بالحرف.

   نص جديد؟ أضف له سطر واحد في الجدول تحت:   'النص العربي': 'English',
     #  = أي رقم:                      'المجموع # ريال': 'Total # SAR'
     *  = أي اسم مترجم في الجدول:      'أضف * للطلب': 'Add * to the order'
     h2 = عنوان القسم لو تبيه أطول من اسمه في الشريط:   'h2 المدورة': 'Madoora stuffed bread'
   الأسماء المركّبة تتركب لحالها: «مدورة دجاج + جبن»، «كنافة جبن وسط»، «جاكارو (إيجار)»، «حليب كرك، مكسرات».
   عبارات طلبات النرد (taste في menu-data.js) لها قسمها في الجدول: عبارة جديدة هناك = سطر جديد هنا.
   التشكيل والمسافات ما تفرق. نص ناقص من الجدول يبقى عربي، وتلقاه في NARD_LANG.missing.
   يبقى عربي دايماً: الشعار، والكتابة المرسومة داخل مشهد الكاونتر والسيارة (svg).
   ============================================================ */
(() => {
  'use strict';

  const EN = {
    /* ---------- المحل والواجهة ---------- */
    'نرد تي': 'Nard Tea',
    'نرد تي — المنيو': 'Nard Tea — Menu',
    'منيو نرد تي، مختص شاي ومخبوزات: شاي وقهوة عربية، لقيمات، كنافة، بلح الشام، خلية النحل، مدورة ومخبوزات.':
      'The Nard Tea menu, tea and bakery specialists: tea and Arabic coffee, luqaimat, kunafa, balah al-sham, honeycomb bread, madoora and more.',
    'مختص شاي ومخبوزات: شاي وقهوة عربية، لقيمات، كنافة، بلح الشام، خلية النحل، مدورة ومخبوزات.':
      'Tea and bakery specialists: tea and Arabic coffee, luqaimat, kunafa, balah al-sham, honeycomb bread, madoora and more.',
    'نرد تي — NARD TEA، مختص شاي ومخبوزات': 'Nard Tea, tea and bakery specialists',
    'مختص شاي ومخبوزات': 'Tea and bakery specialists',
    'انتقل للمنيو': 'Skip to the menu',
    'الوضع الداكن': 'Dark mode',
    'إيقاف الحركة': 'Pause motion',
    'تشغيل الحركة': 'Play motion',
    'اسحب، واضغط على اللي تبيه': 'Swipe, then tap what you like',
    'اضغط على أي شي بالكاونتر ويوديك لقسمه': 'Tap anything on the counter to open its section',
    'من # ريال': 'From # SAR',
    'واتساب #': 'WhatsApp #',
    'اتصال #': 'Call #',
    'سناب شات نرد تي': 'Nard Tea on Snapchat',
    'تيك توك نرد تي': 'Nard Tea on TikTok',
    'موقع نرد تي على الخريطة': 'Nard Tea on the map',
    'أقسام المنيو': 'Menu sections',
    'نرد تي — رجوع لأعلى الصفحة': 'Nard Tea, back to top',

    /* ---------- النرد ---------- */
    'محتار وش تطلب؟': 'Not sure what to order?',
    'كم عددكم؟': 'How many people?',
    'كم معكم؟': 'Your budget?',
    'شخص واحد': 'One person',
    'شخصين': 'Two people',
    '# أشخاص': '# people',
    '# ما تكفيكم، خليناها #': '# is too low, now #',
    '# ما تكفيكم، أقل شي #': '# is too low, try #',
    '# ما تكفيكم': '# is too low',
    '# ما تكفيك، خليناها #': '# is too low, now #',
    '# ما تكفيك، أقل شي #': '# is too low, try #',
    '# ما تكفيك': '# is too low',
    'ارمِ النرد': 'Roll the dice',
    'ارمِ مرة ثانية': 'Roll again',
    'النرد اختار لك': 'The dice picked',
    'النرد اختار لك: *، # ريال': 'The dice picked: *, # SAR',
    'النرد رتّبها لك': 'The dice picked this for you',
    'النرد رتّبها لاثنين': 'The dice picked this for two',
    'النرد رتّبها لثلاثة': 'The dice picked this for three',
    'النرد رتّبها لأربعة': 'The dice picked this for four',
    'النرد رتّبها لخمسة': 'The dice picked this for five',
    'النرد رتّبها لستة': 'The dice picked this for six',
    'النرد رتّبها لسبعة': 'The dice picked this for seven',
    'النرد رتّبها لثمانية': 'The dice picked this for eight',
    'النرد رتّبها لتسعة': 'The dice picked this for nine',
    'النرد رتّبها لعشرة': 'The dice picked this for ten',
    'النرد رتّبها لعايلة صغيرة': 'The dice picked this for a small family',
    'النرد رتّبها لجمعتكم': 'The dice picked this for your group',
    'المجموع': 'Total',
    'من': 'of',
    'المجموع # ريال': 'Total # SAR',
    'كل واحد يدفع # ريال': 'Each pays # SAR',
    'كل واحد يدفع # ريال تقريباً': 'Each pays about # SAR',
    'يبقى معك # ريال': '# SAR left',
    'يبقى معكم # ريال': '# SAR left',
    'زاد عن مبلغك # ريال': '# SAR over your budget',
    'زاد عن مبلغكم # ريال': '# SAR over your budget',
    'هذا يكفيك، ويبقى معك # ريال': 'This is enough, # SAR left',
    'هذا يكفيكم، ويبقى معكم # ريال': 'This is enough, # SAR left',
    'العدد #': 'Quantity #',
    '، العدد #': ', quantity #',
    'أضف الطلب كله': 'Add the whole order',
    'انضاف لطلبك': 'Added to order',
    'تراجع': 'Undo',
    'انضاف الطلب كله: # ريال': 'Whole order added: # SAR',
    'انشال الطلب كله': 'Whole order removed',
    'انشال المبلغ، والنرد يختار لك صنف واحد': 'Budget cleared. The dice will pick one item',
    'انشال العدد، والنرد يختار لك صنف واحد': 'Number cleared. The dice will pick one item',

    /* ---------- عبارات طلبات النرد (taste.sets وtaste.tables في menu-data.js) ---------- */
    /* على العدد */
    'كنافة لك لحالك، والشاي جنبها.': 'Kunafa all to yourself, with tea beside it.',
    'المدورة للجوع، والكنافة للمزاج.': 'Madoora for the hunger, kunafa for the mood.',
    'مالح يسد جوعك، وحبة حالية مع الكوب.': 'Something savoury to fill you up, and a sweet one with your cup.',
    'فتة تشبعك، وحبة حالية بعدها.': 'A filling fatteh, then a sweet one after.',
    'وجبة كاملة لك: ورق عنب، وبعده كنافة وشاي.': 'A full meal for you: vine leaves, then kunafa and tea.',
    'عشاك جاهز: ورق عنب، وبعده كنافة وشاي.': 'Dinner is sorted: vine leaves, then kunafa and tea.',
    'فطوركم: كل واحد مدورته، والخلية في النص.': 'Breakfast: a madoora each, honeycomb bread in the middle.',
    'مدورتين لكل واحد: وحدة مالحة، ووحدة حالية.': 'Two madooras each: one savoury, one sweet.',
    'مدورتين لكل واحد، والبراد يدور عليكم.': 'Two madooras each, and the teapot goes round.',
    'للجوعانين: مدورة لكل واحد، وسمبوسة، وكنافة بعدها.': 'For the hungry: a madoora each, samosas, then kunafa.',
    'مدورة لكل واحد، وكنافة وخلية في النص.': 'A madoora each, with kunafa and honeycomb bread in the middle.',
    'سهرتكم: دلة، ولقيمات، ومكسرات.': 'Your evening: Arabic coffee, luqaimat and nuts.',
    'القهوة مع بلح الشام، والشاي مع الكنافة.': 'Coffee with the balah al-sham, tea with the kunafa.',
    'جلسة اثنين: كنافة بينكم، وشاي بكوب زجاج.': 'Just the two of you: kunafa to share, and tea in a glass.',
    'ثلاثة على براد واحد: السمبوسة أول، والكنافة بعدها.': 'Three around one teapot: samosas first, then kunafa.',
    'أربعة يعني بلوت: سمبوسة، ومكسرات، وخلية، والبراد يدور.': 'Four means a game of baloot: samosas, nuts, honeycomb bread, and the teapot goes round.',
    'ستة وبرادين: صنفين مالح، والكنافة بعدها.': 'Six of you, two teapots: two savoury plates, then kunafa.',
    'طاولتين بلوت: لكل طاولة براد وسمبوسة، والخلية للكل.': 'Two baloot tables: a teapot and samosas each, honeycomb bread for all.',
    'عزومة عشرة: مدورات للكل، وكنافة، وبرادين شاي.': 'A gathering of ten: madooras for all, kunafa and two teapots.',
    'مدورة وكوب لكل واحد.': 'A madoora and a cup each.',
    'خفيفة وتسد الجوع: مدورة وكوب لكل واحد.': 'Light but filling: a madoora and a cup each.',
    'مدورات مالحة وحالية، وكل واحد وكوبه.': 'Savoury and sweet madooras, and a cup each.',
    'مدورة لكل واحد، والبراد يدور عليكم.': 'A madoora each, and the teapot goes round.',
    'مدورة وكوب لكل واحد، والحلا تتقاسمونه.': 'A madoora and a cup each, and dessert to split.',
    'مدورة لكل واحد، والحالي بينكم.': 'A madoora each, and sweets to share.',
    'مدورة لكل واحد، وأصابع جبن تتقاسمونها.': 'A madoora each, and cheese fingers to split.',
    'مدورة لكل واحد، ومكسرات للسوالف.': 'A madoora each, and nuts for the chatting.',
    /* 10 ريال */
    'المالح أول، وبعده حبة حالية مع الكوب.': 'Savoury first, then a sweet one with your cup.',
    'مالح وحالي وشي حار، ما ينقصها شي.': 'Savoury, sweet and something hot. Nothing missing.',
    'فطور يفتح النفس: مالح، وبعده حالي.': 'A breakfast to wake you up: savoury, then sweet.',
    'ابدأ يومك بالمالح، واختمها بالحالي.': 'Start savoury, finish sweet. Good morning.',
    'مدورتين وكوب حار، للجوعان.': 'Two madooras and a hot cup, for the hungry.',
    'فطور الجوعان: مدورتين وكوب حار.': 'The hungry breakfast: two madooras and a hot cup.',
    'المالح للجوع، والحالي للروقان.': 'Savoury for the hunger, sweet for the mood.',
    'سد جوعك، واختمها بحبة حالية مع الشاي.': 'Fill up, then finish with a sweet one and tea.',
    'سبيشل وشي حار، لقمة على الماشي.': 'A Special and a hot drink, a bite on the go.',
    'دجاج وموزريلا، ومعها كوب حار.': 'Chicken and mozzarella, with a hot cup.',
    'مدورة وكركديه بارد، على خفيف.': 'A madoora and iced hibiscus. Nice and light.',
    'المدورة للجوع، والكركديه يبرّد عليك.': 'Madoora for the hunger, hibiscus to cool you down.',
    'نقنقة لك لحالك، ومعها شي بارد.': 'A snack all to yourself, with something cold.',
    'أصابع جبن وكركديه، قدام المباراة.': 'Cheese fingers and hibiscus, in front of the match.',
    'هذي للسوالف، مو للجوع.': 'This one is for chatting, not for hunger.',
    'مكسرات وكوب حار، وخذ راحتك.': 'Nuts and a hot cup. Take your time.',
    'شاي وحبة حالية، روقان لحالك.': 'Tea and a sweet bite, a quiet moment for you.',
    'حالي وشاي بكوب زجاج، على مهلك.': 'Something sweet and tea in a glass. No rush.',
    /* 20 ريال */
    'مدورة لكل واحد، والحالية بينكم.': 'A madoora each, and the sweet one to share.',
    'فطوركم: مدورة لكل واحد، والحالية بينكم.': 'Breakfast: a madoora each, and the sweet one to share.',
    'مدورتين لكل واحد، وكوب حار معها.': 'Two madooras each, with a hot cup.',
    'فطور الجوعانين: مدورتين لكل واحد وكوبه.': 'Breakfast for the hungry: two madooras and a cup each.',
    'مدورة لكل واحد، والحالية تتقاسمونها.': 'A madoora each, then split the sweet one.',
    'سدوا الجوع أول، والحالي بعده.': 'Fill up first, sweet after.',
    'كنافة بينكم، وكل واحد وكوبه.': 'Kunafa to share, and a cup each.',
    'الكنافة ما تحلى إلا مع الشاي.': 'Kunafa only tastes right with tea.',
    'السمبوسة أول، والحالي آخر شي.': 'Samosas first, the sweet one last.',
    'مالح وحالي، وكل واحد وكوبه.': 'Savoury and sweet, and a cup each.',
    'سمبوسة بينكم، وكركديه بارد لكل واحد.': 'Samosas to share, and an iced hibiscus each.',
    'قرمشوا السمبوسة، وبرّدوا بالكركديه.': 'Crunch the samosas, cool down with hibiscus.',
    'ورق عنب بينكم، وكركديه بارد لكل واحد.': 'Vine leaves to share, and an iced hibiscus each.',
    'ورق عنب وكركديه، على خفيف.': 'Vine leaves and hibiscus. Nice and light.',
    'صحنين لك لحالك، ومعهم شي بارد.': 'Two plates all to yourself, with something cold.',
    'للجوعان: ورق عنب، وأصابع جبن، وشي بارد.': 'For the hungry: vine leaves, cheese fingers and something cold.',
    'هذي للجوعان من جد.': 'This one is for the seriously hungry.',
    'مدورتين وأصابع جبن، وما تقوم جوعان.': 'Two madooras and cheese fingers. You will leave full.',
    'فتة لك لحالك، ولا تشارك أحد.': 'A fatteh all to yourself. No sharing.',
    'صحن فتة، وكركديه بارد معه.': 'A plate of fatteh, with iced hibiscus.',
    'للي يحب الحالي: خلية نحل ومعها شي حار.': 'For the sweet tooth: honeycomb bread and something hot.',
    'خلية نحل لحالك، ومعها كوب حار.': 'Honeycomb bread all to yourself, with a hot cup.',
    'حلا بينكم، وكوبين شاي سفري للطريق.': 'Dessert to share, and two teas for the road.',
    'خذوها معكم: حلا وكوبين شاي.': 'Take it with you: dessert and two teas.',
    /* 30 ريال */
    'مدورة لكل واحد، والخلية بينكم.': 'A madoora each, and honeycomb bread to share.',
    'فطور رايق: مدورة لكل واحد، والخلية بينكم.': 'A slow breakfast: a madoora each, honeycomb bread to share.',
    'مدورتين لكل واحد، وأصابع جبن بينكم.': 'Two madooras each, and cheese fingers to share.',
    'فطور مشبع: مدورتين لكل واحد، وأصابع جبن بينكم.': 'A filling breakfast: two madooras each, cheese fingers to share.',
    'السمبوسة أول، والكنافة آخر شي.': 'Samosas first, kunafa last.',
    'مالح يسد الجوع، وكنافة مع الشاي.': 'Something savoury to fill you up, then kunafa with tea.',
    'عشاكم: السمبوسة أول، والكنافة مع الشاي.': 'Dinner: samosas first, then kunafa with tea.',
    'ورق عنب أول، وبعده كنافة مع الشاي.': 'Vine leaves first, then kunafa with tea.',
    'عشا على خفيف: ورق عنب، وبعده كنافة.': 'A light dinner: vine leaves, then kunafa.',
    'مدورة لكل واحد، والكنافة بينكم.': 'A madoora each, and kunafa to share.',
    'سدوا الجوع أول، والكنافة مع الشاي بعده.': 'Fill up first, then kunafa with tea.',
    'للطلعة: مالح، وحلا، وكوبين شاي سفري.': 'For a trip out: savoury, dessert and two takeaway teas.',
    'ورق عنب أول، والحلا مع الشاي.': 'Vine leaves first, dessert with the tea.',
    'للطلعة: سمبوسة، وحلا، وكوبين شاي سفري.': 'For a trip out: samosas, dessert and two takeaway teas.',
    'السمبوسة للجوع، والحلا مع الشاي.': 'Samosas for the hunger, dessert with the tea.',
    'المالح أول، والحالي بعده، وكركديه لكل واحد.': 'Savoury first, sweet after, and a hibiscus each.',
    'الصحن بينكم، وكركديه بارد لكل واحد.': 'One plate to share, and an iced hibiscus each.',
    'شوي من كل شي، وما تحتارون.': 'A little of everything, no need to choose.',
    'مالح وحالي، وكركديه بارد لكل واحد.': 'Savoury and sweet, and an iced hibiscus each.',
    'حلا ومكسرات وشاي، والسوالف عليكم.': 'Dessert, nuts and tea. You bring the stories.',
    'سهرتكم: حلا، ومكسرات، وشاي.': 'Your evening: dessert, nuts and tea.',
    /* 50 ريال */
    'كل واحد مدورته، والخلية في النص.': 'A madoora each, honeycomb bread in the middle.',
    'فطور العايلة: كل واحد مدورته، والخلية في النص.': 'Family breakfast: a madoora each, honeycomb bread in the middle.',
    'مدورة لكل واحد، والحالي بينكم، والبراد يدور.': 'A madoora each, sweets to share, and the teapot goes round.',
    'فطور البيت: مدورة لكل واحد، والحالي بينكم.': 'Breakfast at home: a madoora each, sweets to share.',
    'كل واحد مدورته، والكنافة في النص.': 'A madoora each, kunafa in the middle.',
    'المدورات للجوع، والكنافة الكبيرة بعدها.': 'Madooras for the hunger, then the large kunafa.',
    'الخلية الكبيرة في النص، والبراد يدور عليكم.': 'A large honeycomb bread in the middle, and the teapot goes round.',
    'سمبوسة للمالح، وخلية نحل كبيرة للحالي.': 'Samosas for savoury, a large honeycomb bread for sweet.',
    'صنفين مالح، وبعدها كنافة مع الشاي.': 'Two savoury plates, then kunafa with tea.',
    'عشا العايلة: صنفين مالح، وبعدها كنافة.': 'Family dinner: two savoury plates, then kunafa.',
    'الكبار على الشاي، والصغار على الكركديه.': 'Tea for the grown-ups, hibiscus for the kids.',
    'سمبوسة وكنافة كبيرة، وكل واحد ومشروبه.': 'Samosas and a large kunafa, with a drink each.',
    'لقيمات مع القهوة، وورق عنب للي يبي مالح.': 'Luqaimat with the coffee, vine leaves if you want savoury.',
    'القهوة واللقيمات، ما تنفصل عن بعض.': 'Coffee and luqaimat, better together.',
    'بلح الشام مع القهوة، والمالح يعدّل الحلا.': 'Balah al-sham with coffee, and a savoury plate to balance it.',
    'دلة وبلح الشام، ومعهم صحن مالح.': 'Arabic coffee and balah al-sham, with a savoury plate.',
    'دلة، ولقيمات، ومكسرات، والسوالف عليكم.': 'Arabic coffee, luqaimat and nuts. You bring the stories.',
    'سهرة البيت: دلة، ولقيمات، ومكسرات.': 'An evening at home: Arabic coffee, luqaimat and nuts.',
    /* 100 ريال */
    'مدورات لكل ذوق، وخلية نحل كبيرة في النص.': 'Madooras for every taste, a large honeycomb bread in the middle.',
    'فطور الجماعة: مدورات لكل ذوق، والخلية في النص.': 'Group breakfast: madooras for every taste, honeycomb bread in the middle.',
    'للشلة الجوعانة: مدورات للكل، والكنافة آخر شي.': 'For a hungry crew: madooras for all, kunafa last.',
    'مدورة لكل واحد، والكنافة في النص.': 'A madoora each, kunafa in the middle.',
    'القهوة مع اللقيمات، والشاي مع المالح.': 'Coffee with the luqaimat, tea with the savoury.',
    'عزومة مرتّبة: قهوة وشاي، ومالح وحالي.': 'A proper gathering: coffee and tea, savoury and sweet.',
    'صنفين مالح، وصنفين حلا، وقهوة وشاي.': 'Two savoury plates, two desserts, coffee and tea.',
    'سفرة كاملة، وكل واحد يلقى اللي يحبه.': 'A full spread, with something for everyone.',
    'للضيوف: قهوة وشاي، وحلا ومالح للكل.': 'For guests: coffee and tea, sweet and savoury for all.',
    'اللقيمات مع القهوة، والخلية مع الشاي.': 'Luqaimat with the coffee, honeycomb bread with the tea.',
    'الخلية الكبيرة في النص، والمالح حولها.': 'A large honeycomb bread in the middle, savoury all around it.',
    'سمبوسة دجاج وجبن، وورق عنب، وخلية كبيرة.': 'Chicken and cheese samosas, vine leaves and a large honeycomb bread.',
    'عشا اللمّة: الكبار على الشاي، والصغار على الكركديه.': 'Dinner for everyone: tea for the grown-ups, hibiscus for the kids.',

    /* ---------- الأقسام ---------- */
    'المشروبات الساخنة': 'Hot drinks',
    'الساخنة': 'Hot drinks',
    'المشروبات الباردة': 'Cold drinks',
    'الباردة': 'Cold drinks',
    'المكسرات': 'Nuts',
    'المدورة': 'Madoora',
    'h2 المدورة': 'Madoora stuffed bread',
    'المخبوزات': 'Bakery',
    'ورق العنب': 'Vine leaves',
    'الكنافة': 'Kunafa',
    'اللقيمات': 'Luqaimat',
    'h2 اللقيمات': 'Luqaimat dumplings',
    'خلية النحل': 'Honeycomb bread',
    'بلح الشام': 'Balah al-sham',
    'h2 بلح الشام': 'Balah al-sham pastry',
    'الألعاب': 'Games',

    /* ---------- الأصناف ---------- */
    'كوب شاي نرد تي': 'Cup of Nard tea',
    'كوب شاي سفري': 'Takeaway tea',
    'كوب شاي زجاج': 'Tea in a glass',
    'حليب كرك': 'Karak milk tea',
    'زنجبيل': 'Hot ginger',
    'براد شاي نرد تي': 'Pot of Nard tea',
    'براد شاي سادة': 'Pot of plain tea',
    'دلة قهوة عربية': 'Pot of Arabic coffee',
    'كركديه': 'Iced hibiscus',
    'ماء نوفا': 'Nova water',
    'مكسرات': 'Mixed nuts',

    'مدورة سبيشل': 'Special madoora',
    'مدورة دجاج': 'Chicken madoora',
    'مدورة تونة': 'Tuna madoora',
    'مدورة شكشوكة': 'Shakshuka madoora',
    'مدورة بيض': 'Egg madoora',
    'مدورة جبن سائل': 'Melted cheese madoora',
    'مدورة لبنة زعتر': 'Labneh zaatar madoora',
    'مدورة جبن مربى': 'Cheese and jam madoora',
    'مدورة نوتيلا': 'Nutella madoora',
    'صدور دجاج مع الجبن الموزريلا والصوص الخاص': 'Chicken breast with mozzarella and our special sauce',
    'صدور دجاج لذيذ وطري مع الصوص الخاص': 'Tender chicken breast with our special sauce',
    'رقائق التونة مع البصل والثوم الرائع': 'Flaked tuna with onion and garlic',
    'بيض مع الطماطم والبهارات الرائعة': 'Eggs with tomato and spices',
    'بيض طازج مع الكريمة الخاصة': 'Fresh eggs with our special cream',
    'جبن سائل لذيذ': 'Smooth melted cheese',
    'لبنة اليوم مع الزعتر البلدي': 'Fresh daily labneh with local zaatar',
    'جبنة سائلة مع المربى الطازجة': 'Melted cheese with fresh jam',
    'نوتيلا غنية بطعم الشوكولاتة': 'Rich, chocolatey Nutella',

    'سمبوسة دجاج': 'Chicken samosas',
    'سمبوسة جبن': 'Cheese samosas',
    'أصابع جبن': 'Cheese fingers',
    'ورق عنب': 'Stuffed vine leaves',
    'فتة ورق عنب': 'Vine leaves fatteh',

    'كنافة جبن': 'Cheese kunafa',
    'كنافة مشكّلة': 'Mixed kunafa',
    'كنافة سادة': 'Plain kunafa',
    'لقيمات نرد': 'Nard luqaimat',
    'لقيمات جبن': 'Cheese luqaimat',
    'لقيمات سادة': 'Plain luqaimat',
    'خلية النحل سادة': 'Plain honeycomb bread',
    'خلية النحل بيكان': 'Pecan honeycomb bread',
    'بلح الشام مشوي': 'Baked balah al-sham',
    'بلح الشام مقلي': 'Fried balah al-sham',

    'بلوت + طاولة': 'Baloot + table',
    'طاولة لعب لك ولربعك، ومعها ورق البلوت': 'A game table for you and your friends, baloot cards included',
    'للساعة': 'per hour',
    'جاكارو': 'Jakaro board game',
    'إيجار لعبة جاكارو': 'Rent the Jakaro board',
    'إيجار': 'Rental',

    /* ---------- الأحجام والخبز والإضافات ---------- */
    'صغير': 'Small',
    'وسط': 'Medium',
    'كبير': 'Large',
    '# حبات': '# pieces',
    '# حبة': '# pieces',
    'نوع الخبز': 'Bread',
    'خبز أبيض': 'White bread',
    'خبز بر': 'Whole wheat',
    'إضافة': 'Add-on',
    'إضافات': 'Add-ons',
    'الإضافات': 'Add-ons',
    'إضافة للمدورة': 'Madoora add-on',
    'إضافات الكنافة': 'Kunafa toppings',
    'إضافة مع المشروب': 'Add-on with your drink',
    'جبن': 'Cheese',
    'نوتيلا': 'Nutella',
    'بستاشيو': 'Pistachio',
    'شوكولاتة بيضاء': 'White chocolate',
    'نستلة': 'Condensed milk',
    'قرفة': 'Cinnamon',
    'شيرة': 'Sugar syrup',

    /* ---------- الأسعار ---------- */
    'ريال': 'SAR',
    '# ريال': '# SAR',
    'الأسعار من': 'From',
    'كلها بـ': 'All at',
    'السعر': 'Price',

    /* ---------- الأزرار (لقارئ الشاشة) ---------- */
    'تفاصيل *': 'View *',
    'حجم *': '* size',
    'أضف * للطلب': 'Add * to the order',
    'نقّص *': 'Remove one *',
    'زد *': 'Add one more *',
    '* على * (+# ريال)': '* on * (+# SAR)',
    '* على *': '* on *',
    '* مع * (+# ريال)': '* with * (+# SAR)',
    '* مع *': '* with *',
    '+ *': '+ *',
    // شارات خلية النحل على الصورة: كلمة وحدة، عشان الثلاث تجي في سطر وما تغطي الخبزة (الزر تحتها فيه الاسم كامل)
    '+ نستلة': '+ Milk',
    '+ شيرة': '+ Syrup',
    'انضاف للطلب: *': 'Added to the order: *',
    'انشال من الطلب: *': 'Removed from the order: *',
    '* على *، السعر # ريال': '* on *, price # SAR',
    '* مع *، السعر # ريال': '* with *, price # SAR',
    '* بدون *، السعر # ريال': '* without *, price # SAR',
    'الأسعار الآن لخبز البر': 'Prices now for whole wheat bread',
    'الأسعار الآن للخبز الأبيض': 'Prices now for white bread',
    'انمسح الطلب': 'Order cleared',
    'طلبي: # صنف، الإجمالي # ريال. اعرض الطلب': 'My order: # items, total # SAR. View',

    /* ---------- الطلب والتفاصيل ---------- */
    'طلبي': 'My order',
    'اعرض الطلب': 'View',
    'طلبك من نرد تي': 'Your Nard Tea order',
    'إغلاق الطلب': 'Close the order',
    'إغلاق التفاصيل': 'Close',
    'طلبك فاضي. اختر من المنيو وارجع هنا.': 'Your order is empty. Pick from the menu, then come back here.',
    'الإجمالي': 'Total',
    'أرسل الطلب واتساب': 'Send on WhatsApp',
    'امسح الطلب': 'Clear the order',
    'يفتح واتساب برسالة جاهزة فيها طلبك، وأنت ترسلها.': 'Opens WhatsApp with your order written out. You press send.',
    'رجوع للمنيو': 'Back to the menu',
    'لفّ الكوب # درجة': 'Turn the glass # degrees',
    /* رسالة الواتساب: السطر العربي يبقى مثل ما هو، وبعده الإنجليزي */
    'السلام عليكم، أبي أطلب من *:': 'Hello, I would like to order from *:',
    'الإجمالي: # ريال': 'Total: # SAR',

    /* ---------- تابعنا والفوتر ---------- */
    'سيارة نرد تي توصل وفوقها إبريق شاي ونردين، وسائقها يقول: ارحبوا، صكّها بلوت. النرد ينرمي ويطيح شيش بيش':
      'The Nard Tea van pulls up with a teapot and two dice on its roof. The driver says: welcome, deal the baloot cards. The dice roll and land on six and five.',
    'جديدنا يستاهل المتابعة': 'Our latest is worth a follow',
    'تابع نرد تي وخلك أول من يعرف جديدنا.': 'Follow Nard Tea and be the first to know.',
    'تابعنا على تيك توك': 'Follow us on TikTok',
    'ما تحمّل المنيو. حدّث الصفحة، أو راسلنا واتساب على': 'The menu did not load. Refresh the page, or message us on WhatsApp at',
    'الشاي منّا والسوالف منكم': 'We pour the tea, you bring the stories',
    'اطلب واتساب': 'Order on WhatsApp',
    'اطلب * واتساب': 'Order * on WhatsApp',
    'واتساب': 'WhatsApp',
    'اتصال': 'Call',
    'تيك توك': 'TikTok',
    'سناب شات': 'Snapchat',
    'الموقع': 'Location',
    'نجران، حبونا، المنتشر': 'Al Muntashir, Hubuna, Najran',
    'أوقات العمل': 'Opening hours',
    'رجوع لأعلى الصفحة': 'Back to top',
    'الأسعار بالريال السعودي.': 'Prices are in Saudi riyals (SAR).',
    '© # نرد تي': '© # Nard Tea',
    'تصميم وبرمجة': 'Design & code',
    'جابر تولز': 'Jaber Tools'
  };

  /* ============================================================
     الترجمة: نص عربي ← نص إنجليزي (أو null لو ما له سطر)
     ============================================================ */
  const root = document.documentElement;
  const AR = /[\u0600-\u06FF]/;
  const norm = s => s.replace(/[\u064B-\u0652\u0670\u0640\u200E\u200F]/g, '').replace(/\s+/g, ' ').trim();
  const exact = new Map();
  const rules = [];
  const memo = new Map();
  const missing = new Set();

  for (const [ar, en] of Object.entries(EN)) {
    const key = norm(ar);
    if (!/[#*]/.test(key)) { exact.set(key, en); continue; }
    const re = key.replace(/[.?+^$()[\]{}|\\]/g, '\\$&').replace(/[#*]/g, k => (k === '#' ? '(\\d[\\d.,]*)' : '(.+?)'));
    rules.push({ re: new RegExp(`^${re}$`), marks: key.match(/[#*]/g), en, weight: key.replace(/[#*]/g, '').length });
  }
  rules.sort((a, b) => b.weight - a.weight);      // الأدق أول

  function fill(rule, m) {
    const nums = [], names = [];
    rule.marks.forEach((k, i) => (k === '#' ? nums.push(m[i + 1]) : names.push(tr(m[i + 1]))));
    if (names.includes(null)) return null;
    return rule.en.replace(/[#*]/g, k => (k === '#' ? nums.shift() : names.shift())).replace(/\b1 items\b/, '1 item');
  }

  function find(s) {
    if (exact.has(s)) return exact.get(s);
    for (const rule of rules) {
      const m = s.match(rule.re);
      const en = m && fill(rule, m);
      if (en) return en;
    }
    // مدورة دجاج + جبن
    if (s.includes(' + ')) {
      const parts = s.split(' + ').map(tr);
      return parts.includes(null) ? null : parts.join(' + ');
    }
    // جاكارو (إيجار)
    const note = s.match(/^(.+) \((.+)\)$/);
    if (note) {
      const a = tr(note[1]), b = tr(note[2]);
      return a && b ? `${a} (${b})` : null;
    }
    // جمل ورا بعض: «شوي من كل شي. حليب كرك، مكسرات. المجموع 8 ريال. يبقى معك 2 ريال»
    if (s.includes('. ')) {
      const parts = s.split('. ').map((p, i, a) => tr(i < a.length - 1 ? `${p}.` : p));
      return parts.includes(null) ? null : parts.join(' ');
    }
    if (s.endsWith('.')) {
      const a = tr(s.slice(0, -1));
      return a && `${a}.`;
    }
    // أصناف ورا بعض: «مدورة بيض خبز أبيض، حليب كرك عدد 2»
    if (s.includes('، ')) {
      const parts = s.split('، ').map(tr);
      return parts.includes(null) ? null : parts.join(parts.some(p => p.includes(',')) ? '; ' : ', ');
    }
    const many = s.match(/^(.+) عدد (\d+)$/);
    if (many) {
      const a = tr(many[1]);
      return a && `${a} × ${many[2]}`;
    }
    // كنافة جبن وسط: أطول اسم معروف، وبعده الباقي
    for (let i = s.lastIndexOf(' '); i > 0; i = s.lastIndexOf(' ', i - 1)) {
      const a = exact.get(s.slice(0, i));
      const b = a && tr(s.slice(i + 1));
      if (b) return `${a}, ${b}`;
    }
    return null;
  }

  function tr(raw) {
    const s = norm(raw);
    if (!AR.test(s)) return s;
    if (!memo.has(s)) memo.set(s, find(s));
    return memo.get(s);
  }

  /* رسالة الواتساب للمحل: كل سطر عربي مثل ما هو، وبعده اسمه بالإنجليزي */
  function bilingual(href) {
    const cut = href.indexOf('?text=') + 6;
    const lines = decodeURIComponent(href.slice(cut)).split('\n').map((line, i) => {
      const item = line.match(/^• \d+ × (.+?)(?: — .+)?$/);
      const en = tr(item ? item[1] : line);
      return en && en !== line ? line + (i ? ' | ' : '\n') + en : line;
    });
    return href.slice(0, cut) + encodeURIComponent(lines.join('\n'));
  }

  /* ============================================================
     الصفحة: نترجم الموجود، ونراقب اللي يطلع بعدين (بطاقة، ورقة، رسالة)
     ============================================================ */
  const KEEP = 'svg,script,style,noscript,[data-keep-ar]';
  const ATTRS = ['aria-label', 'alt', 'title', 'placeholder', 'content', 'href'];
  const texts = new WeakMap();      // عقدة النص ← { ar, en }
  const attrs = new WeakMap();      // العنصر ← { اسم الخاصية: { ar, en } }

  function doText(n) {
    const v = n.nodeValue;
    const p = n.parentElement;
    if (!AR.test(v) || !p || p.closest(KEEP)) return;
    const long = p.matches('h2,#pdlg-cat') && exact.get(`h2 ${norm(v)}`);
    const en = long || tr(v);
    if (en === null) { missing.add(norm(v)); return; }
    // al-sham كلمة وحدة: ما تنقسم عند الشرطة على سطرين
    const whole = en.replace(/([A-Za-z])-([A-Za-z])/g, '$1\u2060-\u2060$2');
    const out = v.match(/^\s*/)[0] + whole + v.match(/\s*$/)[0];
    texts.set(n, { ar: v, en: out });
    n.nodeValue = out;
  }

  function doAttr(el, name) {
    const v = el.getAttribute(name);
    if (!v) return;
    const seen = attrs.get(el) || {};
    if (seen[name] && seen[name].en === v) return;
    let en;
    if (name === 'href') {
      if (!/^https:\/\/wa\.me\/\d+\?text=/.test(v)) return;
      en = bilingual(v);
    } else {
      if (!AR.test(v) || el.closest('[data-keep-ar]')) return;
      en = tr(v);
      if (en === null) { missing.add(norm(v)); return; }
    }
    seen[name] = { ar: v, en };
    attrs.set(el, seen);
    el.setAttribute(name, en);
  }

  function walk(n, onText, onEl) {
    if (n.nodeType === 3) { onText(n); return; }
    if (n.nodeType !== 1) return;
    onEl(n);
    if (/^(svg|script|style|noscript)$/i.test(n.nodeName)) return;
    for (let c = n.firstChild; c; c = c.nextSibling) walk(c, onText, onEl);
  }
  const toEnglish = n => walk(n, doText, el => { for (const a of ATTRS) if (el.hasAttribute(a)) doAttr(el, a); });
  const toArabic = n => walk(n, t => {
    const s = texts.get(t);
    if (s && t.nodeValue === s.en) t.nodeValue = s.ar;
  }, el => {
    const s = attrs.get(el);
    if (s) for (const a in s) if (el.getAttribute(a) === s[a].en) el.setAttribute(a, s[a].ar);
  });

  const watcher = new MutationObserver(list => {
    for (const m of list) {
      if (m.type === 'childList') m.addedNodes.forEach(toEnglish);
      else if (m.type === 'attributes') doAttr(m.target, m.attributeName);
      else doText(m.target);
    }
    watcher.takeRecords();          // كتابتنا إحنا ما نراقبها
  });

  /* ============================================================
     الاختيار: محفوظ في جهاز الزبون، وينطبق قبل أول رسمة للصفحة
     ============================================================ */
  const read = k => { try { return localStorage.getItem(k); } catch (_) { return null; } };
  const save = (k, v) => { try { localStorage.setItem(k, v); } catch (_) { /* التخزين مقفل */ } };
  const meta = name => document.querySelector(`meta[name="${name}"]`);
  const dayColor = meta('theme-color') ? meta('theme-color').content : '#1D110A';
  let lang = 'ar';
  let theme = 'light';

  function setLang(next) {
    lang = next === 'en' ? 'en' : 'ar';
    root.lang = lang;
    root.dir = lang === 'en' ? 'ltr' : 'rtl';
    if (lang === 'en') {
      toEnglish(root);
      watcher.observe(root, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ATTRS });
    } else {
      watcher.disconnect();
      toArabic(root);
    }
  }

  function setTheme(next) {
    theme = next === 'dark' ? 'dark' : 'light';
    root.dataset.theme = theme;
    if (meta('theme-color')) meta('theme-color').content = theme === 'dark' ? '#150C07' : dayColor;
    if (meta('color-scheme')) meta('color-scheme').content = theme;
    const b = document.getElementById('themeToggle');
    if (b) b.setAttribute('aria-pressed', String(theme === 'dark'));
  }

  setTheme(read('nard-theme'));
  setLang(read('nard-lang'));

  /* التبديل قدام الزبون: الليل ينتشر من الزر نفسه، واللغة تتبدل بنعومة */
  let flipping = null;
  function flip(kind, btn, change) {
    if (!document.startViewTransition || root.classList.contains('no-motion') || document.hidden) { change(); return; }
    const r = btn.getBoundingClientRect();
    const x = r.left + r.width / 2, y = r.top + r.height / 2;
    root.style.setProperty('--flip-x', `${x}px`);
    root.style.setProperty('--flip-y', `${y}px`);
    root.style.setProperty('--flip-r', `${Math.ceil(Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y)))}px`);
    root.dataset.flip = kind;
    const t = flipping = document.startViewTransition(change);
    const end = () => { if (flipping === t) { flipping = null; delete root.dataset.flip; } };
    t.ready.catch(() => {});
    t.updateCallbackDone.catch(() => {});
    t.finished.then(end, end);
  }

  document.addEventListener('DOMContentLoaded', () => setTheme(theme));
  // وقت التبديل المتصفح يعرض صورة فوق الصفحة وتاكل الضغطة، فنوصلها للي تحت الإصبع
  function press(x, y) {
    const el = document.elementFromPoint(x, y);
    if (el && el !== root) el.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, view: window, clientX: x, clientY: y }));
  }
  // ضغطة ماوس بدت والتبديل شغال وانرفعت بعده: المتصفح ما يحسبها على الزر، فنحسبها هنا مرة وحدة
  let held = null;
  document.addEventListener('mousedown', e => {
    held = flipping && e.isTrusted && e.button === 0 && e.target === root ? { x: e.clientX, y: e.clientY, passed: false } : null;
  }, true);
  document.addEventListener('mouseup', e => {
    if (!held || !e.isTrusted || e.target === root || Math.hypot(e.clientX - held.x, e.clientY - held.y) > 8) return;
    held.passed = true;
    press(e.clientX, e.clientY);
  }, true);
  document.addEventListener('click', e => {
    if (held && held.passed && e.isTrusted && e.target === root) return;
    if (flipping && e.isTrusted && e.target === root) {
      const pass = () => press(e.clientX, e.clientY);
      flipping.finished.then(pass, pass);
      flipping.skipTransition();
      return;
    }
    const btn = e.target.closest && e.target.closest('#langToggle,#themeToggle');
    if (!btn) return;
    // الاختيار يتغير فوراً، والرسم بعده: ضغطتين ورا بعض ترجع لنفس الحال
    if (btn.id === 'langToggle') {
      lang = lang === 'en' ? 'ar' : 'en';
      save('nard-lang', lang);
      flip('lang', btn, () => setLang(lang));
    } else {
      theme = theme === 'dark' ? 'light' : 'dark';
      save('nard-theme', theme);
      flip('theme', btn, () => setTheme(theme));
    }
  });

  window.NARD_LANG = { get lang() { return lang; }, get theme() { return theme; }, missing, tr };
})();
