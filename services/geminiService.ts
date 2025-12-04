
import { GoogleGenAI, Type } from "@google/genai";
import { WorkoutFormData, WorkoutPlan, PrimaryGoal, SplitType, Equipment, ExperienceLevel } from '../types';

const API_KEY = process.env.API_KEY;

if (!API_KEY) {
    throw new Error("API_KEY environment variable not set");
}

const ai = new GoogleGenAI({ apiKey: API_KEY });

const goalMap: Record<PrimaryGoal, string> = {
    [PrimaryGoal.Hypertrophy]: "Hipertrofia (Ganho de Massa Muscular)",
    [PrimaryGoal.MaxStrength]: "Força Máxima (Aumento de Cargas)",
    [PrimaryGoal.WeightLoss]: "Emagrecimento/Condicionamento Físico",
    [PrimaryGoal.Endurance]: "Resistência (Melhora do Endurance Muscular)",
};

const splitMap: Record<SplitType, string> = {
    [SplitType.PPL]: "PPL (Push, Pull, Legs)",
    [SplitType.ABCDE]: "ABCDE (Um grupo por dia)",
    [SplitType.UpperLower]: "Upper/Lower (Superior/Inferior)",
    [SplitType.FullBody]: "Full Body (Corpo Inteiro)",
    [SplitType.Mixed]: "Mista (Personalizada/Sugestão da IA)",
};

const equipmentMap: Record<Equipment, string> = {
    [Equipment.FullGym]: "Academia Completa (Pesos livres, Máquinas, Cabos)",
    [Equipment.LimitedGym]: "Academia com Poucos Equipamentos (Foco em pesos livres e poucas máquinas)",
    [Equipment.HomeBodyweight]: "Casa/Bodyweight (Peso corporal, elásticos, halteres leves)",
};

const experienceMap: Record<ExperienceLevel, string> = {
    [ExperienceLevel.Beginner]: "Iniciante (Nunca treinou / menos de 3 meses)",
    [ExperienceLevel.Intermediate]: "Intermediário (3 meses a 1 ano)",
    [ExperienceLevel.Advanced]: "Avançado (1-3 anos, conhece a técnica)",
    [ExperienceLevel.VeryAdvanced]: "Muito Avançado (3+ anos, periodiza o treino)",
    [ExperienceLevel.Athlete]: "Atleta/Competidor",
};


function createPrompt(data: WorkoutFormData): string {
  return `
    Você é um personal trainer de elite, especialista em fisiologia do exercício e periodização de treino. Sua tarefa é criar um plano de treino semanal detalhado, seguro e eficaz, baseado nos dados do usuário.

    **Dados do Usuário:**
    - **Nome:** ${data.name}
    - **Idade:** ${data.age}
    - **Gênero:** ${data.gender}
    - **Nível de Experiência:** ${data.experienceLevel} - ${experienceMap[data.experienceLevel]}
    - **Frequência de Treino Desejada:** ${data.trainingFrequency} dias/semana
    - **Tempo por Sessão:** ${data.sessionDuration} minutos
    - **Objetivo Principal:** ${goalMap[data.primaryGoal]}
    - **Adicionar Cardio/HIIT?** ${data.addCardio ? 'Sim' : 'Não'}
    - **Dias Disponíveis:** ${data.availableDays.join(', ')}
    - **Grupos Musculares Prioritários:** ${data.priorityMuscles || 'Nenhum'}
    - **Lesões/Grupos a Evitar:** ${data.musclesToAvoid || 'Nenhum'}
    - **Divisão de Treino Preferida:** ${splitMap[data.preferredSplit]}
    - **Equipamento Disponível:** ${equipmentMap[data.equipment]}

    **Suas Instruções:**
    1.  **Analise e Otimize a Divisão:** Baseado na frequência e nos dias disponíveis, valide a divisão preferida do usuário. Se não for ideal, sugira e implemente uma divisão mais adequada. Por exemplo, 4 dias por semana funciona bem com Upper/Lower ou PPL com um dia de repetição. A divisão deve corresponder ao número de dias disponíveis.
    2.  **Periodização (Volume x Intensidade):**
        - **Hipertrofia:** Foco em volume. Repetições na faixa de 8-12. Use de 3 a 5 exercícios por grupo muscular.
        - **Força Máxima:** Foco em intensidade. Repetições na faixa de 1-5. Priorize exercícios compostos pesados. Menos exercícios, mais séries de aquecimento.
        - **Emagrecimento/Condicionamento:** Crie um treino metabólico. Use supersets, dropsets, circuitos, ou descansos curtos (30-60s). Repetições na faixa de 12-20.
        - **Resistência:** Foco em volume alto e descansos curtos. Repetições 15+.
    3.  **Seleção de Exercícios:** Escolha os melhores exercícios com base no equipamento disponível. Priorize exercícios compostos (agachamento, supino, levantamento terra, remadas) e complemente com exercícios de isolamento. Respeite as restrições de lesão.
    4.  **Estrutura do Treino Diário:** Para cada dia de treino, forneça uma lista clara de exercícios, número de séries, faixa de repetições e tempo de descanso. Adicione notas de técnica ou execução quando relevante.
    5.  **Cardio:** Se solicitado, adicione 1-2 sessões de cardio/HIIT, preferencialmente nos dias de descanso ou após o treino de força.
    6.  **Resumo:** Comece a resposta com um breve resumo (2-3 frases) explicando a lógica por trás do plano criado, como a escolha da divisão e o foco da periodização.

    Gere a resposta estritamente no formato JSON, seguindo o schema fornecido.
  `;
}

const responseSchema = {
    type: Type.OBJECT,
    properties: {
        summary: {
            type: Type.STRING,
            description: "Um resumo breve explicando a lógica por trás do plano de treino gerado.",
        },
        weeklyPlan: {
            type: Type.ARRAY,
            description: "O plano de treino detalhado para cada dia de treino disponível.",
            items: {
                type: Type.OBJECT,
                properties: {
                    day: { type: Type.STRING, description: "Dia da semana (ex: 'Segunda-feira')." },
                    focus: { type: Type.STRING, description: "Foco principal do dia (ex: 'Push - Peito, Ombros, Tríceps')." },
                    exercises: {
                        type: Type.ARRAY,
                        items: {
                            type: Type.OBJECT,
                            properties: {
                                name: { type: Type.STRING, description: "Nome do exercício." },
                                sets: { type: Type.STRING, description: "Número de séries (ex: '4')." },
                                reps: { type: Type.STRING, description: "Faixa de repetições (ex: '8-12')." },
                                rest: { type: Type.STRING, description: "Tempo de descanso em segundos (ex: '60-90s')." },
                                notes: { type: Type.STRING, description: "Dicas opcionais de técnica ou observações." },
                            },
                            required: ["name", "sets", "reps", "rest"],
                        },
                    },
                },
                required: ["day", "focus", "exercises"],
            },
        },
    },
    required: ["summary", "weeklyPlan"],
};


export const generateWorkoutPlan = async (data: WorkoutFormData): Promise<WorkoutPlan> => {
    const prompt = createPrompt(data);

    try {
        const response = await ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: prompt,
            config: {
                responseMimeType: "application/json",
                responseSchema: responseSchema,
                temperature: 0.7,
            },
        });
        
        const jsonText = response.text.trim();
        const plan: WorkoutPlan = JSON.parse(jsonText);
        return plan;

    } catch (error) {
        console.error("Error calling Gemini API:", error);
        throw new Error("Failed to generate workout plan from Gemini API.");
    }
};
