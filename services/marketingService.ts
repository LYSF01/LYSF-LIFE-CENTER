export interface MarketingSuggestion {
  title: string;
  description: string;
  targetAudience: string;
  suggestedVisual: string;
}

export const generateMarketingSuggestions = async (
  salonData: any,
  currentMedia: any
): Promise<MarketingSuggestion[]> => {
  try {
    const response = await fetch("/api/gemini/marketing-suggestions", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ salonData, currentMedia }),
    });

    if (!response.ok) {
      throw new Error("Marketing suggestions request failed");
    }

    return await response.json();
  } catch (error) {
    console.error("Marketing generation failed, using client fallback:", error);
    return [
      {
        title: "Altın Yaşlanma Karşıtı VIP Tanıtım",
        description: "Aura kart üyelerine özel 24K altın maskesi ile yaşlanma karşıtı ritüel tanıtımı.",
        targetAudience: "VIP Kadın Misafirler (40+ Yaş)",
        suggestedVisual: "Gold masks, upscale quiet beauty rooms, glowy skins"
      },
      {
        title: "Detoks ve Yenilenme Hafta Sonu",
        description: "Zihinsel ve bedensel arınma arayan çiftler için özel masaj kombinasyonu.",
        targetAudience: "Yoğun Çalışan Çiftler",
        suggestedVisual: "Couple massages, herbal teas, soft green aesthetics"
      }
    ];
  }
};
