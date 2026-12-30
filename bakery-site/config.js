window.SITE_CONFIG = {
  whatsapp: "",            // מספר הוואטסאפ של המאפייה בפורמט בינלאומי בלי + (לדוגמה 972501234567). ריק = העתקת ההזמנה
  name: "חכמת הלחם",
  heroVideo: "",           // נתיב לסרטון רקע (למשל img/hero.mp4). ריק = רקע תמונות מתחלפות
  tour: true,              // סיור במאפייה כרקע שזז עם הגלילה (tour.js). false = האתר כמו שהיה
  // סרטון הסיור ארוז כפריימים: first = הפריים הראשון, packs = גרסה זעירה שיורדת מיד, קלה לתנועה, וחדה לעצירה, flow = התנועה בין פריים לפריים. JOURNEY_VIDEO למטה הוא גיבוי לדפדפנים ישנים
  JOURNEY_FRAMES: { first: "video/walk-6-first.jpg", flow: "video/walk-6-flow.gz", packs: ["video/walk-6-mini.bin", "video/walk-6-lite.bin", "video/walk-6.bin"] },
  JOURNEY_FRAMES_PHONE: { first: "video/walk-6m-first.jpg", flow: "video/walk-6m-flow.gz", packs: ["video/walk-6m-mini.bin", "video/walk-6m-lite.bin", "video/walk-6m.bin"] },
  JOURNEY_VIDEO: "video/walk-6.mp4",
  JOURNEY_VIDEO_LITE: "video/walk-6.mp4",        // גרסה קלה שמופיעה מיד, עד שהחדה ירדה
  JOURNEY_VIDEO_PHONE_LITE: "video/walk-6m.mp4",
  JOURNEY_VIDEO_PHONE: "video/walk-6m.mp4",  // אותו סרטון, חתוך וקל למסך עומד
  // JOURNEY_VIDEO: סרטון הליכה אמיתי שמחליף את תמונות הסיור (למשל "video/walk.mp4"). הגלילה קובעת את הזמן בו. ריק או לא נטען = התמונות
  heroAssets: { croissant: "img/hero/borek.png", donut: "img/hero/donuts.png", loaf: "img/hero/sandwich.png", latte: "img/hero/latte.png" },          // תמונות גזורות לפתיחה: { bag, croissant, donut, loaf, latte } -> נתיב PNG שקוף
  typeImages: [],          // סוגי מוצר שיש להם תמונה ב-img/types/<סוג>.jpg: bread roll croissant pie cake donut cookie cup bottle cupcake jar
  productImages: {}        // מזהה מוצר -> true כשיש img/products/<id>.jpg
};
