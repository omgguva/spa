export interface Project {
  id: string;
  clientName: string;
  gender: "male" | "female";
  hasToiletries: boolean;
  date: string; // YYYY-MM-DD
  createdAt?: any; // Firestore serverTimestamp or Date
}

export interface Task {
  id: string;
  clientName: string;
  status: "unpaid" | "completed";
  dueDate: string; // YYYY-MM-DD
  createdAt?: any;
}

export interface FreelancerProfile {
  freelancerName: string;
  bathhouseName: string;
  role: string;
  shiftTime: string;
  bio: string;
}

export interface ActivityLog {
  id: string;
  type: "project_create" | "project_update" | "project_delete" | "task_create" | "task_update" | "task_delete" | "profile_update";
  text: string;
  createdAt: any;
}
