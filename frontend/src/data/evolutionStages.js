
export const evolutionStages = [
    {
        id: 1,
        name: 'Genesis',
        minProgress: 0,
        color: '#1264db',
        design: 'Mechanical'
    },
    {
        id: 2,
        name: 'Discovery',
        minProgress: 10,
        color: '#0891b2',
        design: 'Reinforced'
    },
    {
        id: 3,
        name: 'Awakening',
        minProgress: 20,
        color: '#0d9488',
        design: 'Advanced'
    },
    {
        id: 4,
        name: 'Growth',
        minProgress: 30,
        color: '#059669',
        design: 'Athletic'
    },
    {
        id: 5,
        name: 'Intelligence',
        minProgress: 40,
        color: '#4f46e5',
        design: 'Intelligent'
    },
    {
        id: 6,
        name: 'Adaptation',
        minProgress: 50,
        color: '#7c3aed',
        design: 'Adaptive'
    },
    {
        id: 7,
        name: 'Mastery',
        minProgress: 60,
        color: '#9333ea',
        design: 'Humanoid'
    },
    {
        id: 8,
        name: 'Innovation',
        minProgress: 70,
        color: '#2563eb',
        design: 'NeoHuman'
    },
    {
        id: 9,
        name: 'Ascension',
        minProgress: 80,
        color: '#0891b2',
        design: 'AdvancedAndroid'
    },
    {
        id: 10,
        name: 'Excellence',
        minProgress: 90,
        color: '#b08d37',
        design: 'UltimateAndroid'
    }
];

export function getEvolutionStage(progress) {
    const numericProgress = Number(progress);

    const safeProgress = Number.isFinite(numericProgress)
        ? Math.max(0, Math.min(100, numericProgress))
        : 0;

    return evolutionStages[
        Math.min(9, Math.max(0, Math.ceil(safeProgress / 10) - 1))
    ];
}

export const themes = evolutionStages.map(stage => stage.color);

export const levels = evolutionStages.map(stage => stage.name);
