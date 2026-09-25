/**
 * POETRY & QUOTE STUDIO — CLASSICAL MASTERPIECE INSPIRATION REPOSITORY
 * Curated classical Urdu & English poetry couplets, ghazals, and philosophical quotes.
 * 1-click loading formats typography, scenery, and 3D finish automatically.
 */

const POETRY_INSPIRATIONS = [
  // --- URDU CLASSICAL GHAZALS & ASH'AAR ---
  {
    id: 'ghalib_khwahishen',
    lang: 'ur',
    title: 'مرزا غالب — ہزاروں خواہشیں ایسی',
    author: 'مرزا اسد اللہ خان غالب',
    text: 'ہزاروں خواہشیں ایسی کہ ہر خواہش پہ دم نکلے\nبہت نکلے مرے ارمان لیکن پھر بھی کم نکلے',
    templateId: 'natural_wasli_parchment',
    font: 'Gulzar',
    material: 'flat-ink',
    backingStyle: 'parchment'
  },
  {
    id: 'iqbal_khudi',
    lang: 'ur',
    title: 'علامہ اقبال — خودی کو کر بلند اتنا',
    author: 'علامہ محمد اقبال',
    text: 'خودی کو کر بلند اتنا کہ ہر تقدیر سے پہلے\nخدا بندے سے خود پوچھے بتا تیری رضا کیا ہے',
    templateId: 'nature_mountain_k2',
    font: 'Noto Nastaliq Urdu',
    material: 'celestial-glow',
    backingStyle: 'glass'
  },
  {
    id: 'faiz_gulon',
    lang: 'ur',
    title: 'فیض احمد فیض — گلوں میں رنگ بھرے',
    author: 'فیض احمد فیض',
    text: 'گلوں میں رنگ بھرے بادِ نوبہار چلے\nچلے بھی آؤ کہ گلشن کا کاروبار چلے',
    templateId: 'natural_autumn_chinar',
    font: 'Gulzar',
    material: 'gold-24k',
    backingStyle: 'niche'
  },
  {
    id: 'faraz_bichray',
    lang: 'ur',
    title: 'احمد فراز — اب کے ہم بچھڑے تو شاید',
    author: 'احمد فراز',
    text: 'اب کے ہم بچھڑے تو شاید کبھی خوابوں میں ملیں\nجس طرح سوکھے ہوئے پھول کتابوں میں ملیں',
    templateId: 'natural_rain_window',
    font: 'Noto Nastaliq Urdu',
    material: 'gold-24k',
    backingStyle: 'minimal-card'
  },
  {
    id: 'jaun_intehan',
    lang: 'ur',
    title: 'جون ایلیا — عمر گزرے گی امتحان میں کیا',
    author: 'جون ایلیا',
    text: 'عمر گزرے گی امتحان میں کیا\nداغ ہی دیں گے مجھ کو دان میں کیا',
    templateId: 'natural_deodar_pine',
    font: 'Lateef',
    material: 'platinum-silver',
    backingStyle: 'tablets'
  },
  {
    id: 'parveen_khushbu',
    lang: 'ur',
    title: 'پروین شاکر — کو بہ کو پھیل گئی بات',
    author: 'پروین شاکر',
    text: 'کو بہ کو پھیل گئی بات شناسائی کی\nاس نے خوشبو کی طرح میری پذیرائی کی',
    templateId: 'nature_sunset_lavender_field',
    font: 'Gulzar',
    material: 'sunset-amber',
    backingStyle: 'vellum'
  },
  {
    id: 'iqbal_sitare',
    lang: 'ur',
    title: 'علامہ اقبال — ستاروں سے آگے جہاں اور بھی ہیں',
    author: 'علامہ محمد اقبال',
    text: 'ستاروں سے آگے جہاں اور بھی ہیں\nابھی عشق کے امتحاں اور بھی ہیں',
    templateId: 'nature_night_deep_cosmos',
    font: 'Noto Nastaliq Urdu',
    material: 'celestial-glow',
    backingStyle: 'glass'
  },
  {
    id: 'mir_patta',
    lang: 'ur',
    title: 'میر تقی میر — پتا پتا بوٹا بوٹا',
    author: 'میر تقی میر',
    text: 'پتا پتا بوٹا بوٹا حال ہمارا جانے ہے\nجانے نہ جانے گل ہی نہ جانے باغ تو سارا جانے ہے',
    templateId: 'nature_gardens_nishat_bagh',
    font: 'Gulzar',
    material: 'emerald-gold',
    backingStyle: 'vellum'
  },
  {
    id: 'dastoor_jalib',
    lang: 'ur',
    title: 'حبیب جالب — ایسے دستور کو صبحِ بے نور کو',
    author: 'حبیب جالب',
    text: 'دیپ جس کا محلات ہی میں جلے\nچند لوگوں کی خوشیوں کو لے کر چلے\nایسے دستور کو صبحِ بے نور کو\nمیں نہیں مانتا، میں نہیں جانتا',
    templateId: 'slate_minimal',
    font: 'Noto Kufi Arabic',
    material: 'flat-white',
    backingStyle: 'minimal-card'
  },

  // --- ENGLISH LITERARY & PHILOSOPHICAL MASTERPIECES ---
  {
    id: 'rumi_wound',
    lang: 'en',
    title: 'Rumi — The Wound & The Light',
    author: 'Jalaluddin Rumi',
    text: 'The wound is the place\nwhere the Light enters you.',
    templateId: 'natural_autumn_chinar',
    font: 'Cormorant Garamond',
    material: 'gold-24k',
    backingStyle: 'glass'
  },
  {
    id: 'frost_woods',
    lang: 'en',
    title: 'Robert Frost — Stopping by Woods',
    author: 'Robert Frost',
    text: 'The woods are lovely, dark and deep,\nBut I have promises to keep,\nAnd miles to go before I sleep.',
    templateId: 'natural_deodar_pine',
    font: 'Playfair Display',
    material: 'platinum-silver',
    backingStyle: 'minimal-card'
  },
  {
    id: 'keats_beauty',
    lang: 'en',
    title: 'John Keats — A Thing of Beauty',
    author: 'John Keats',
    text: 'A thing of beauty is a joy for ever:\nIts loveliness increases; it will never\nPass into nothingness.',
    templateId: 'nature_gardens_jasmine_courtyard',
    font: 'Cinzel',
    material: 'gold-24k',
    backingStyle: 'parchment'
  },
  {
    id: 'gibran_strength',
    lang: 'en',
    title: 'Kahlil Gibran — Out of Suffering',
    author: 'Kahlil Gibran',
    text: 'Out of suffering have emerged\nthe strongest souls;\nthe most massive characters\nare seared with scars.',
    templateId: 'nature_sunset_golden',
    font: 'Playfair Display',
    material: 'sunset-amber',
    backingStyle: 'tablets'
  },
  {
    id: 'shakespeare_summer',
    lang: 'en',
    title: 'Shakespeare — Sonnet 18',
    author: 'William Shakespeare',
    text: 'Shall I compare thee to a summer’s day?\nThou art more lovely and more temperate.',
    templateId: 'natural_wasli_parchment',
    font: 'Great Vibes',
    material: 'flat-ink',
    backingStyle: 'parchment'
  }
];

if (typeof module !== 'undefined' && module.exports) {
  module.exports = { POETRY_INSPIRATIONS };
}
