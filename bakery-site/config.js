window.SITE_CONFIG = {
  whatsapp: "",            // מספר הוואטסאפ של המאפייה בפורמט בינלאומי בלי + (לדוגמה 972501234567). ריק = העתקת ההזמנה
  name: "חכמת הלחם",
  heroVideo: "",           // נתיב לסרטון רקע (למשל img/hero.mp4). ריק = רקע תמונות מתחלפות
  tour: true,              // סיור במאפייה כרקע שזז עם הגלילה (tour.js). false = האתר כמו שהיה
  JOURNEY_VIDEO: "video/walk-3.mp4",
  JOURNEY_VIDEO_PHONE: "video/walk-3m.mp4",  // אותו סרטון, חתוך וקל למסך עומד
  // JOURNEY_VIDEO: סרטון הליכה אמיתי שמחליף את תמונות הסיור (למשל "video/walk.mp4"). הגלילה קובעת את הזמן בו. ריק או לא נטען = התמונות
  heroAssets: { croissant: "img/hero/borek.png", donut: "img/hero/donuts.png", loaf: "img/hero/sandwich.png", latte: "img/hero/latte.png" },          // תמונות גזורות לפתיחה: { bag, croissant, donut, loaf, latte } -> נתיב PNG שקוף
  typeImages: [],          // סוגי מוצר שיש להם תמונה ב-img/types/<סוג>.jpg: bread roll croissant pie cake donut cookie cup bottle cupcake jar
  productImages: {}        // מזהה מוצר -> true כשיש img/products/<id>.jpg
};
