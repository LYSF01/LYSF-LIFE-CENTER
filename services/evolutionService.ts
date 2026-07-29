import { GoogleGenAI } from "@google/genai";
import { Transaction, Expense, Staff, Service } from "../types";

let aiInstance: GoogleGenAI | null = null;

const getAi = () => {
    if (!aiInstance) {
        const apiKey = process.env.GEMINI_API_KEY || (process as any).env?.API_KEY;
        if (!apiKey) {
            throw new Error("GEMINI_API_KEY is not defined in environment variables.");
        }
        aiInstance = new GoogleGenAI({ apiKey });
    }
    return aiInstance;
};

export interface EvolutionProposal {
    id: string;
    domain: 'Financial' | 'Wellness' | 'Staff' | 'Inventory' | 'CustomerExperience';
    title: string;
    description: string;
    impact: 'HIGH' | 'MEDIUM' | 'LOW';
    category: 'REVENUE' | 'EFFICIENCY' | 'CUSTOMER_EXPERIENCE' | 'MARKETING';
    estimatedImprovement: string;
    actionLabel: string;
    status: 'PENDING' | 'APPLIED' | 'REJECTED';
    timestamp: string;
}

export const generateEvolutionProposals = async (
    transactions: Transaction[],
    expenses: Expense[],
    staff: Staff[],
    services: Service[]
): Promise<EvolutionProposal[]> => {
    const ai = getAi();
    const prompt = `
        Sen bir Salon Yönetimi Yapay Zeka Uzmanısın. Aşağıdaki verilere dayanarak salonun performansını artıracak 3 adet "Sistem Güncellemesi" veya "Özellik Önerisi" sun.
        
        Veriler:
        - Toplam İşlem: ${transactions.length}
        - Toplam Personel: ${staff.length}
        - Hizmet Sayısı: ${services.length}
        - Toplam Gider: ${expenses.reduce((sum, e) => sum + e.amount, 0)} TL
        
        Öneriler şunları içermelidir:
        1. Gelir artırıcı bir strateji.
        2. Operasyonel verimlilik (personel veya stok).
        3. Müşteri sadakati veya yeni bir dijital özellik.

        Yanıtı şu JSON formatında ver:
        [
            {
                "id": "string",
                "domain": "Financial | Wellness | Staff | Inventory | CustomerExperience",
                "title": "Kısa Başlık",
                "description": "Detaylı açıklama",
                "impact": "HIGH | MEDIUM | LOW",
                "category": "REVENUE | EFFICIENCY | CUSTOMER_EXPERIENCE | MARKETING",
                "estimatedImprovement": "Örn: %20 Artış",
                "actionLabel": "Buton Metni (Örn: Güncellemeyi Uygula)"
            }
        ]
    `;

    try {
        const response = await ai.models.generateContent({
            model: "gemini-3-flash-preview",
            contents: prompt,
            config: {
                responseMimeType: "application/json"
            }
        });

        const proposals = JSON.parse(response.text || "[]");
        return proposals.map((p: any, idx: number) => ({
            ...p,
            id: `evo_${Date.now()}_${idx}`,
            status: 'PENDING',
            timestamp: new Date().toISOString()
        }));
    } catch (error) {
        console.error("Evolution Error:", error);
        return [
            {
                id: 'fallback-1',
                domain: 'Financial',
                title: 'Akıllı Dinamik Fiyatlandırma',
                description: 'Yoğun olmayan saatlerde otomatik %15 indirim uygulayarak doluluk oranını artırın.',
                impact: 'HIGH',
                category: 'REVENUE',
                estimatedImprovement: '%15 Doluluk Artışı',
                actionLabel: 'Modülü Aktif Et',
                status: 'PENDING',
                timestamp: new Date().toISOString()
            }
        ];
    }
};
