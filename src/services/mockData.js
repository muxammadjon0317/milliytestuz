// Mock Data Services for Supabase Alternative

export const mockUsers = [
  { id: 1, name: "O'quvchiyev O'quvchi", phone: "+998901234567", role: "student" },
  { id: 2, name: "Admin", phone: "+998940470317", role: "admin" }
];

export const mockSubjects = [
  { id: 0, name: "Matematika", icon: "Calculator", type: "Milliy Sertifikat" },
  { id: 1, name: "Fizika", icon: "Zap", type: "Attestatsiya" },
  { id: 2, name: "Kimyo", icon: "FlaskConical", type: "DTM" },
  { id: 3, name: "Biologiya", icon: "Dna", type: "Milliy Sertifikat" },
  { id: 4, name: "Tarix", icon: "Landmark", type: "Milliy Sertifikat" }
];

export const mockQuestions = [
  {
    id: 1,
    subjectId: 0,
    text: "Agar a=5 va b=3 bo'lsa, (a+b)² ifodaning qiymatini toping.",
    options: ["64", "34", "16", "25"],
    correctOptionIdx: 0,
    explanation: "(a+b)² = (5+3)² = 8² = 64. Formula: (a+b)² = a² + 2ab + b²"
  },
  {
    id: 2,
    subjectId: 0,
    text: "∫(2x)dx ni hisoblang.",
    options: ["x² + C", "2x² + C", "x + C", "x²"],
    correctOptionIdx: 0,
    explanation: "2x ning boshlang'ich funksiyasi x² + C dir."
  }
];

export const mockResults = [
  {
    id: 1,
    userId: 1,
    subjectId: 0,
    score: 8,
    total: 10,
    date: "2026-03-09"
  }
];

export const supabaseMock = {
  from: (table) => {
    return {
      select: () => {
        return new Promise((resolve) => {
          setTimeout(() => {
            if (table === 'users') resolve({ data: mockUsers, error: null });
            else if (table === 'subjects') resolve({ data: mockSubjects, error: null });
            else if (table === 'questions') resolve({ data: mockQuestions, error: null });
            else if (table === 'results') resolve({ data: mockResults, error: null });
            else resolve({ data: [], error: null });
          }, 300);
        });
      }
    };
  }
};
