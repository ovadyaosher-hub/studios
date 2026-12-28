window.SITE_CONFIG = {
  whatsapp: "",            // מספר הוואטסאפ של המאפייה בפורמט בינלאומי בלי + (לדוגמה 972501234567). ריק = העתקת ההזמנה
  name: "חכמת הלחם",
  heroVideo: "",           // נתיב לסרטון רקע (למשל img/hero.mp4). ריק = רקע תמונות מתחלפות
  walkthrough: "",         // נתיב לסרטון הסיור שנשלט בגלילה (למשל video/walkthrough.mp4). ריק = כבוי, הפתיחה הרגילה
  walkthroughPoster: "",   // תמונת הפתיחה של הסיור, עד שהסרטון נטען
  heroAssets: { croissant: "img/hero/borek.png", donut: "img/hero/donuts.png", loaf: "img/hero/sandwich.png", latte: "img/hero/latte.png" },          // תמונות גזורות לפתיחה: { bag, croissant, donut, loaf, latte } -> נתיב PNG שקוף
  typeImages: [],          // סוגי מוצר שיש להם תמונה ב-img/types/<סוג>.jpg: bread roll croissant pie cake donut cookie cup bottle cupcake jar
  productImages: {}        // מזהה מוצר -> true כשיש img/products/<id>.jpg
};
