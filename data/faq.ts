export interface FAQItem {
  question: string;
  answer: string;
}

export const FAQ_DATA: FAQItem[] = [
  {
    question: "Apa itu PHMB dan apa fungsinya?",
    answer: "PHMB (Polyhexamethylene Biguanide) adalah antimikroba yang membantu membersihkan area luka dan menjaga kebersihannya selama proses pemulihan.",
  },
  {
    question: "Apakah N3 BAC terasa perih saat digunakan?",
    answer: "N3 BAC dirancang untuk membersihkan luka. Sensasi setiap individu dapat berbeda, disarankan untuk membaca petunjuk penggunaan pada kemasan.",
  },
  {
    question: "Apakah aman digunakan untuk anak-anak?",
    answer: "Untuk penggunaan pada anak-anak, disarankan berkonsultasi dengan tenaga medis dan mengikuti petunjuk penggunaan pada kemasan.",
  },
  {
    question: "Di mana saya bisa membeli N3 BAC?",
    answer: "Pesan lewat WhatsApp, atau belanja di Shopee dan TikTok Shop.",
  },
];

// Filter untuk production: hanya tampilkan item yang punya jawaban
export function getVisibleFAQs(): FAQItem[] {
  if (process.env.NODE_ENV === "production") {
    return FAQ_DATA.filter((item) => item.answer !== "");
  }
  // Di development, tampilkan semua dengan placeholder untuk jawaban kosong
  return FAQ_DATA.map((item) => ({
    ...item,
    answer: item.answer || "[Jawaban menyusul]",
  }));
}
