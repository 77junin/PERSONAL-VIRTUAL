
export enum ExperienceLevel {
  Beginner = 1,
  Intermediate = 2,
  Advanced = 3,
  VeryAdvanced = 4,
  Athlete = 5,
}

export enum PrimaryGoal {
  Hypertrophy = 'A',
  MaxStrength = 'B',
  WeightLoss = 'C',
  Endurance = 'D',
}

export enum SplitType {
  PPL = 'A',
  ABCDE = 'B',
  UpperLower = 'C',
  FullBody = 'D',
  Mixed = 'E',
}

export enum Equipment {
  FullGym = 'A',
  LimitedGym = 'B',
  HomeBodyweight = 'C',
}

export interface WorkoutFormData {
  name: string;
  age: number;
  gender: string;
  experienceLevel: ExperienceLevel;
  trainingFrequency: number;
  sessionDuration: number;
  primaryGoal: PrimaryGoal;
  addCardio: boolean;
  availableDays: string[];
  priorityMuscles: string;
  musclesToAvoid: string;
  preferredSplit: SplitType;
  equipment: Equipment;
}

export interface Exercise {
  name: string;
  sets: string;
  reps: string;
  rest: string;
  notes?: string;
}

export interface DailyPlan {
  day: string;
  focus: string;
  exercises: Exercise[];
}

export interface WorkoutPlan {
  summary: string;
  weeklyPlan: DailyPlan[];
}
