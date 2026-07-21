const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000';

interface User {
  id: string;
  email: string;
  role: string;
}

interface AuthResponse {
  token: string;
  user: User;
}

interface ProfileResponse {
  user: User;
}

function getMockResponseForPath(path: string, options: RequestInit = {}): any {
  const cleanPath = path.split('?')[0];

  // Auth & Profile
  if (cleanPath === '/auth/login' || cleanPath === '/auth/register' || cleanPath === '/auth/google') {
    return {
      token: "mock-dev-token",
      user: {
        id: "dev-bypass-id",
        email: "dev-bypass-user@fitcore.ai",
        role: "ADMIN"
      }
    };
  }

  if (cleanPath === '/auth/profile') {
    return {
      user: {
        id: "dev-bypass-id",
        email: "dev-bypass-user@fitcore.ai",
        role: "ADMIN"
      }
    };
  }

  if (cleanPath === '/agents/onboarding') {
    return {
      onboarding: {
        id: "onboard-dev",
        bmi: 23.4,
        bmr: 1750,
        tdee: 2400,
        maintenanceCalories: 2400,
        targetCalories: 2100,
        targetProtein: 140,
        targetCarbs: 230,
        targetFats: 70,
        waterTarget: 3000,
        weight: 75,
        targetWeight: 72,
        fitnessGoal: "MUSCLE_GAIN",
        onboardingCompleted: true
      }
    };
  }

  // Workouts
  if (cleanPath === '/agents/workout/active') {
    return {
      planName: "PPL (Push-Pull-Legs) Alpha",
      difficulty: "Intermediate",
      daysPerWeek: 3,
      routine: [
        {
          day: "Day 1 - Push Focus",
          exercises: [
            "Incline Dumbbell Press: 4 sets x 8 reps",
            "Overhead Barbell Press: 3 sets x 10 reps",
            "Cable Lateral Raises: 4 sets x 15 reps",
            "Dips (Weighted): 3 sets x 8 reps"
          ]
        },
        {
          day: "Day 2 - Pull Focus",
          exercises: [
            "Weighted Pull-ups: 4 sets x 6 reps",
            "Barbell Row (Overhand): 3 sets x 8 reps",
            "Reverse Pec Deck: 3 sets x 12 reps",
            "Incline Hammer Curls: 4 sets x 10 reps"
          ]
        },
        {
          day: "Day 3 - Legs Focus",
          exercises: [
            "Barbell Back Squats: 4 sets x 6 reps",
            "Romanian Deadlifts: 3 sets x 10 reps",
            "Leg Extensions: 3 sets x 15 reps",
            "Seated Calf Raises: 4 sets x 12 reps"
          ]
        }
      ]
    };
  }

  if (cleanPath === '/agents/workout/generate') {
    return {
      planName: "Custom HIIT Conditioning split",
      difficulty: "Advanced",
      daysPerWeek: 4,
      routine: [
        { day: "Day 1 - Full Body Power", exercises: ["Clean and Press (5x5)", "Box Jumps (4x10)", "Kettlebell Swings (4x20)"] }
      ]
    };
  }

  if (cleanPath === '/agents/workout/complete') {
    return { success: true };
  }

  // Diets & Nutrition
  if (cleanPath === '/agents/diet/active') {
    return {
      planName: "Premium Clean Shred & Muscle Maintenance",
      calories: 2200,
      protein: 155,
      carbs: 235,
      fats: 65,
      recommendations: "Limit sodium intake. Consume 45g protein within 45 mins of workouts. Drink 3.5L water."
    };
  }

  if (cleanPath === '/agents/diet/generate') {
    return {
      planName: "Low Carb High Fat (LCHF) Keto Plan",
      calories: 1900,
      protein: 140,
      carbs: 45,
      fats: 130,
      recommendations: "Drink electrolyte broth. Maintain healthy fat intake from avocados and nuts."
    };
  }

  if (cleanPath === '/agents/diet/logs') {
    return {
      calories: 1250,
      protein: 88,
      carbs: 110,
      fats: 42,
      history: []
    };
  }

  if (cleanPath === '/agents/diet/log-meal') {
    return { success: true };
  }

  if (cleanPath === '/agents/diet/meal') {
    return { success: true };
  }

  if (cleanPath === '/agents/diet/water') {
    if (options.method === 'POST') {
      const body = JSON.parse(options.body as string || '{}');
      return { amountMl: body.amountMl || 250 };
    }
    return { amountMl: 1750 };
  }

  // Habits Tracker
  if (cleanPath === '/agents/habits') {
    return [
      { id: "h1", name: "Drink 3L Water", completed: true },
      { id: "h2", name: "Log Daily Nutrition", completed: false },
      { id: "h3", name: "Complete 45m Workout", completed: true },
      { id: "h4", name: "7-8 Hours Sleep", completed: false }
    ];
  }

  if (cleanPath === '/agents/habits/toggle') {
    return { success: true };
  }

  // Progress Tracker
  if (cleanPath === '/agents/progress') {
    return [
      { date: "2026-06-12", weight: 76.5 },
      { date: "2026-06-13", weight: 76.2 },
      { date: "2026-06-14", weight: 75.8 },
      { date: "2026-06-15", weight: 75.5 },
      { date: "2026-06-16", weight: 75.3 },
      { date: "2026-06-17", weight: 75.0 },
      { date: "2026-06-18", weight: 74.8 }
    ];
  }

  if (cleanPath === '/agents/progress/check-in') {
    return { success: true };
  }

  if (cleanPath === '/agents/progress/photo') {
    return {
      muscleGainAdvice: "Chest development is progressing well. Trapezius and rear deltoid definitions show visible improvements.",
      fatLossAdvice: "Abdominal definition is increasing. Body fat index estimated around 14.5% based on visual baseline comparison."
    };
  }

  // Chats
  if (cleanPath === '/agents/chat/sessions') {
    if (options.method === 'POST') {
      return { id: "s1", title: "New Coaching Session", createdAt: new Date().toISOString() };
    }
    return [
      { id: "s1", title: "Caloric Intake adjustments", createdAt: "2026-06-18T10:00:00Z" }
    ];
  }

  if (cleanPath.startsWith('/agents/chat/sessions/') && cleanPath.endsWith('/messages')) {
    if (options.method === 'POST') {
      const body = JSON.parse(options.body as string || '{}');
      return {
        userMessage: { id: `m_user_${Date.now()}`, role: "user", content: body.content, createdAt: new Date().toISOString() },
        coachMessage: {
          id: `m_coach_${Date.now()}`,
          role: "assistant",
          content: `I received your message: "${body.content}". For optimal results, ensure you align your hydration goals and sleep schedule! Let me suggest a quick macro target:\n\n\`\`\`macro\nProtein: 140g\nCarbs: 220g\nFats: 70g\n\`\`\`\nKeep up the great effort!`,
          createdAt: new Date().toISOString()
        }
      };
    }
    return [
      { id: "m1", role: "assistant", content: "Hello! I am your FITCORE AI coach. How can I help you today?" },
      { id: "m2", role: "user", content: "I am feeling a bit tired during my leg workouts. Should I increase carbs?" },
      { id: "m3", role: "assistant", content: "Yes, fatigue during heavy training like legs often indicates depleted glycogen levels. Try consuming an extra 40-50g of complex carbs 90 minutes before your session. Here is a quick workout suggestion: \n\n```workout\nLeg Power Focus\n- Squats: 4 sets x 6 reps\n- Leg Press: 3 sets x 10 reps\n- Leg Curls: 3 sets x 12 reps\n```\nLet me know if that helps!" }
    ];
  }

  // Owner Dashboard stats
  if (cleanPath === '/owner/dashboard-stats') {
    return {
      totalUsers: 1240,
      activeUsers: 870,
      mrr: "$42,500",
      coaches: 12,
      admins: 3,
      standardUsers: 1225,
      subscriptionBreakdown: {
        FREE: 450,
        PREMIUM: 680,
        ENTERPRISE: 110
      },
      goalsBreakdown: {
        FAT_LOSS: 620,
        MUSCLE_GAIN: 430,
        ATHLETICISM: 190
      },
      recentSignups: [
        { id: "u1", name: "Marcus Johnson", email: "marcus.j@example.com", role: "USER", plan: "PREMIUM", onboardingCompleted: true, createdAt: "2026-06-18T12:00:00Z" },
        { id: "u2", name: "Sarah Jenkins", email: "sarah.j@example.com", role: "USER", plan: "PREMIUM", onboardingCompleted: true, createdAt: "2026-06-18T11:00:00Z" },
        { id: "u3", name: "Elena Rostova", email: "elena.r@example.com", role: "COACH", plan: "ENTERPRISE", onboardingCompleted: true, createdAt: "2026-06-18T10:00:00Z" }
      ]
    };
  }

  if (cleanPath === '/owner/users') {
    return [
      { id: "u1", firstName: "Marcus", lastName: "Johnson", email: "marcus.j@example.com", gender: "male", role: "USER", plan: "PREMIUM", onboardingCompleted: true, createdAt: "2026-06-18T12:00:00Z" },
      { id: "u2", firstName: "Sarah", lastName: "Jenkins", email: "sarah.j@example.com", gender: "female", role: "USER", plan: "PREMIUM", onboardingCompleted: true, createdAt: "2026-06-18T11:00:00Z" },
      { id: "u3", firstName: "Elena", lastName: "Rostova", email: "elena.r@example.com", gender: "female", role: "COACH", plan: "ENTERPRISE", onboardingCompleted: true, createdAt: "2026-06-18T10:00:00Z" }
    ];
  }

  if (cleanPath.startsWith('/owner/users/') && cleanPath.endsWith('/role')) {
    return { success: true };
  }

  if (cleanPath.startsWith('/owner/users/') && cleanPath.endsWith('/subscription')) {
    return { success: true };
  }

  if (cleanPath.startsWith('/owner/users/') && !cleanPath.endsWith('/role') && !cleanPath.endsWith('/subscription')) {
    return { success: true };
  }

  if (cleanPath === '/owner/gym') {
    return {
      id: "gym-1",
      name: "Metro Gym Center",
      domain: "metro.fitcore.ai"
    };
  }

  if (cleanPath.startsWith('/owner/gym/')) {
    const body = JSON.parse(options.body as string || '{}');
    return {
      id: "gym-1",
      name: body.name || "Metro Gym Center",
      domain: body.domain || "metro.fitcore.ai"
    };
  }

  if (cleanPath === '/agents/diet/photo') {
    return {
      foodName: "Grilled Chicken Breast Salad with Quinoa",
      calories: 420,
      protein: 38,
      carbs: 28,
      fats: 12
    };
  }

  if (cleanPath === '/agents/workout/form-check') {
    return {
      postureStatus: "WARN",
      feedback: "Your hip crease is slightly above your knee joint, meaning you're not hitting full depth. Also, drive your knees outward to keep them inline with your toes and keep your chest proud."
    };
  }

  if (cleanPath === '/agents/diet/recipe') {
    return {
      recipeName: "High-Protein Chicken Salad Wrap",
      ingredientsUsed: ["Chicken breast", "Tortilla wrap", "Avocado", "Spinach"],
      prepTime: "10 mins",
      calories: 480,
      protein: 42,
      carbs: 35,
      fats: 18,
      instructions: [
        "Warm the tortilla wrap slightly in a pan.",
        "Dice the cooked chicken breast and slice the avocado.",
        "Spread the mashed avocado as a base on the tortilla.",
        "Layer with fresh spinach and chicken breast.",
        "Roll it up tightly, slice in half, and serve."
      ]
    };
  }

  return {};
}

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const token = typeof window !== 'undefined' ? localStorage.getItem('token') : null;
  
  if (token === 'mock-dev-token') {
    const mockResponse = getMockResponseForPath(path, options);
    if (mockResponse !== undefined) {
      await new Promise(resolve => setTimeout(resolve, 350));
      return mockResponse as T;
    }
  }

  const headers = new Headers(options.headers);
  if (token) {
    headers.set('Authorization', `Bearer ${token}`);
  }
  if (!(options.body instanceof FormData) && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }

  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    headers,
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    const errorMessage = errorData.message || `Request failed with status ${response.status}`;
    throw new Error(errorMessage);
  }

  return response.json() as Promise<T>;
}

export const api = {
  async register(email: string, pass: string): Promise<AuthResponse> {
    return request<AuthResponse>('/auth/register', {
      method: 'POST',
      body: JSON.stringify({ email, password: pass }),
    });
  },

  async login(email: string, pass: string): Promise<AuthResponse> {
    return request<AuthResponse>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password: pass }),
    });
  },

  async loginWithGoogle(token: string): Promise<AuthResponse> {
    return request<AuthResponse>('/auth/google', {
      method: 'POST',
      body: JSON.stringify({ token }),
    });
  },

  async getProfile(): Promise<ProfileResponse> {
    return request<ProfileResponse>('/auth/profile', {
      method: 'GET',
    });
  },

  // --- Onboarding / Calibration ---
  async getOnboarding(): Promise<any> {
    return request<any>('/agents/onboarding', {
      method: 'GET',
    });
  },

  async calibrateProfile(data: {
    firstName: string;
    gender: string;
    age: number;
    height: number;
    weight: number;
    targetWeight?: number;
    activityLevel: string;
    fitnessGoal: string;
    city: string;
    state: string;
    sleepHours?: number;
    waterIntake?: string;
    workoutExperience?: string;
    daysPerWeek?: number;
    workoutLocation?: string;
    equipment?: string[];
    timeAvailability?: number;
    occupation?: string;
    dietType?: string;
    monthlyBudget?: number;
    injuries?: string[];
    medicalConditions?: string[];
    mobilityRestrictions?: string[];
    healthDetails?: string;
    supplements?: string[];
    recommendSupplements?: boolean;
  }): Promise<any> {
    return request<any>('/agents/calibrate', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },

  // --- Workouts ---
  async getActiveWorkoutPlan(): Promise<any> {
    return request<any>('/agents/workout/active', {
      method: 'GET',
    });
  },

  async generateWorkoutPlan(): Promise<any> {
    return request<any>('/agents/workout/generate', {
      method: 'POST',
    });
  },

  async completeWorkout(): Promise<any> {
    return request<any>('/agents/workout/complete', {
      method: 'POST',
    });
  },

  // --- Diets & Nutrition ---
  async getActiveDietPlan(): Promise<any> {
    return request<any>('/agents/diet/active', {
      method: 'GET',
    });
  },

  async generateDietPlan(): Promise<any> {
    return request<any>('/agents/diet/generate', {
      method: 'POST',
    });
  },

  async addMealItem(data: {
    mealName: string;
    foodName: string;
    quantity?: number;
    unit?: string;
    calories?: number;
    protein?: number;
    carbs?: number;
    fats?: number;
  }): Promise<any> {
    return request<any>('/agents/diet/meal', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },

  async getDailyNutritionLog(): Promise<any> {
    return request<any>('/agents/diet/logs');
  },

  async logDailyMeal(data: { calories: number; protein: number; carbs: number; fats: number; }): Promise<any> {
    return request<any>('/agents/diet/log-meal', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },

  async getWaterIntake(): Promise<{ amountMl: number }> {
    return request<{ amountMl: number }>('/agents/diet/water', {
      method: 'GET',
    });
  },

  async logWater(amountMl: number): Promise<any> {
    return request<any>('/agents/diet/water', {
      method: 'POST',
      body: JSON.stringify({ amountMl }),
    });
  },

  // --- Habits Tracker ---
  async getHabits(): Promise<any[]> {
    return request<any[]>('/agents/habits', {
      method: 'GET',
    });
  },

  async toggleHabit(habitName: string, completed: boolean, date?: string): Promise<any> {
    return request<any>('/agents/habits/toggle', {
      method: 'POST',
      body: JSON.stringify({ habitName, completed, date }),
    });
  },

  // --- Progress Tracker ---
  async getProgressLogs(): Promise<any[]> {
    return request<any[]>('/agents/progress', {
      method: 'GET',
    });
  },

  async logProgress(data: {
    weight?: number;
    bodyFatPct?: number;
    muscleMassKg?: number;
  }): Promise<any> {
    return request<any>('/agents/progress', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },

  async submitWeeklyCheckin(data: { weight?: number; energy: number; sleep: number; soreness: string }): Promise<any> {
    return request<any>('/agents/progress/check-in', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },

  async analyzeProgressPhoto(data: { imageBase64: string; imageMimeType: string; }): Promise<any> {
    return request<any>('/agents/progress/photo', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },

  // --- Chat ---
  async getChatSessions(): Promise<any[]> {
    return request<any[]>('/agents/chat/sessions', {
      method: 'GET',
    });
  },

  async createChatSession(title?: string): Promise<any> {
    return request<any>('/agents/chat/sessions', {
      method: 'POST',
      body: JSON.stringify({ title }),
    });
  },

  async getChatMessages(sessionId: string): Promise<any[]> {
    return request<any[]>(`/agents/chat/sessions/${sessionId}/messages`, {
      method: 'GET',
    });
  },

  async sendChatMessage(sessionId: string, content: string, provider?: string): Promise<{ userMessage: any; coachMessage: any }> {
    return request<{ userMessage: any; coachMessage: any }>(`/agents/chat/sessions/${sessionId}/messages`, {
      method: 'POST',
      body: JSON.stringify({ content, provider }),
    });
  },

  async analyzeFoodPhoto(imageBase64: string, imageMimeType: string): Promise<any> {
    return request<any>('/agents/diet/photo', {
      method: 'POST',
      body: JSON.stringify({ imageBase64, imageMimeType }),
    });
  },

  async checkExerciseForm(imageBase64: string, imageMimeType: string, exerciseName: string): Promise<any> {
    return request<any>('/agents/workout/form-check', {
      method: 'POST',
      body: JSON.stringify({ imageBase64, imageMimeType, exerciseName }),
    });
  },

  async generateRecipe(ingredients: string[], mealType: string): Promise<any> {
    return request<any>('/agents/diet/recipe', {
      method: 'POST',
      body: JSON.stringify({ ingredients, mealType }),
    });
  },

  // --- Gym Owner / Admin Dashboard ---
  async getOwnerDashboardStats(): Promise<any> {
    return request<any>('/owner/dashboard-stats', {
      method: 'GET',
    });
  },

  async getOwnerUsers(search?: string, role?: string, plan?: string): Promise<any[]> {
    const params = new URLSearchParams();
    if (search) params.append('search', search);
    if (role) params.append('role', role);
    if (plan) params.append('plan', plan);
    const queryStr = params.toString() ? `?${params.toString()}` : '';
    return request<any[]>(`/owner/users${queryStr}`, {
      method: 'GET',
    });
  },

  async updateUserRole(userId: string, role: string): Promise<any> {
    return request<any>(`/owner/users/${userId}/role`, {
      method: 'PUT',
      body: JSON.stringify({ role }),
    });
  },

  async updateUserSubscription(userId: string, plan: string): Promise<any> {
    return request<any>(`/owner/users/${userId}/subscription`, {
      method: 'PUT',
      body: JSON.stringify({ plan }),
    });
  },

  async deleteUser(userId: string): Promise<any> {
    return request<any>(`/owner/users/${userId}`, {
      method: 'DELETE',
    });
  },

  async getGymSettings(): Promise<any> {
    return request<any>('/owner/gym', {
      method: 'GET',
    });
  },

  async updateGymSettings(gymId: string, name: string, domain: string): Promise<any> {
    return request<any>(`/owner/gym/${gymId}`, {
      method: 'PUT',
      body: JSON.stringify({ name, domain }),
    });
  },
};
