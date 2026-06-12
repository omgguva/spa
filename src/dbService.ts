import {
  collection,
  doc,
  addDoc,
  updateDoc,
  deleteDoc,
  setDoc,
  getDoc,
  query,
  orderBy,
  limit,
  onSnapshot,
  serverTimestamp,
} from "firebase/firestore";
import { db, handleFirestoreError, OperationType } from "./firebase";
import { Project, Task, FreelancerProfile, ActivityLog } from "./types";

// --- Activity Logger Helper ---
export async function logActivity(
  type: ActivityLog["type"],
  text: string
): Promise<void> {
  const collectionName = "activities";
  try {
    await addDoc(collection(db, collectionName), {
      type,
      text,
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, collectionName);
  }
}

// --- Project / Bath Session Operations ---
export function subscribeProjects(
  onData: (projects: Project[]) => void,
  onError: (err: Error) => void
) {
  const path = "projects";
  const q = query(collection(db, path), orderBy("date", "desc"), orderBy("createdAt", "desc"));
  return onSnapshot(
    q,
    (snapshot) => {
      const list: Project[] = [];
      snapshot.forEach((d) => {
        const data = d.data();
        list.push({
          id: d.id,
          clientName: data.clientName || "",
          gender: data.gender || "male",
          hasToiletries: !!data.hasToiletries,
          date: data.date || "",
          createdAt: data.createdAt,
        });
      });
      onData(list);
    },
    (error) => {
      onError(error);
      handleFirestoreError(error, OperationType.GET, path);
    }
  );
}

export async function addProject(project: Omit<Project, "id">): Promise<string> {
  const path = "projects";
  try {
    const docRef = await addDoc(collection(db, path), {
      ...project,
      createdAt: serverTimestamp(),
    });
    await logActivity(
      "project_create",
      `新增了${project.gender === "male" ? "男" : "女"}賓客「${project.clientName}」 (${project.hasToiletries ? "有" : "無"}購買盥洗用品)`
    );
    return docRef.id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function updateProject(id: string, project: Partial<Project>): Promise<void> {
  const path = "projects";
  try {
    const docRef = doc(db, path, id);
    await updateDoc(docRef, {
      ...project,
    });
    await logActivity(
      "project_update",
      `編輯了賓客「${project.clientName || "未命名"}」的資料`
    );
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `${path}/${id}`);
  }
}

export async function deleteProject(id: string, clientName: string): Promise<void> {
  const path = "projects";
  try {
    await deleteDoc(doc(db, path, id));
    await logActivity("project_delete", `刪除了賓客「${clientName}」的記錄`);
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `${path}/${id}`);
  }
}

// --- Task / Billing Operations ---
export function subscribeTasks(
  onData: (tasks: Task[]) => void,
  onError: (err: Error) => void
) {
  const path = "tasks";
  const q = query(collection(db, path), orderBy("dueDate", "asc"), orderBy("createdAt", "desc"));
  return onSnapshot(
    q,
    (snapshot) => {
      const list: Task[] = [];
      snapshot.forEach((d) => {
        const data = d.data();
        list.push({
          id: d.id,
          clientName: data.clientName || "",
          status: data.status || "unpaid",
          dueDate: data.dueDate || "",
          createdAt: data.createdAt,
        });
      });
      onData(list);
    },
    (error) => {
      onError(error);
      handleFirestoreError(error, OperationType.GET, path);
    }
  );
}

export async function addTask(task: Omit<Task, "id">): Promise<string> {
  const path = "tasks";
  try {
    const docRef = await addDoc(collection(db, path), {
      ...task,
      createdAt: serverTimestamp(),
    });
    await logActivity(
      "task_create",
      `新增了「${task.clientName}」的結帳任務，狀態：${task.status === "completed" ? "已完成" : "未結帳"}`
    );
    return docRef.id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function updateTask(id: string, task: Partial<Task>): Promise<void> {
  const path = "tasks";
  try {
    const docRef = doc(db, path, id);
    await updateDoc(docRef, {
      ...task,
    });
    await logActivity(
      "task_update",
      `更新了「${task.clientName || "未命名"}」的結帳任務為：${task.status === "completed" ? "已完成" : "未結帳"}`
    );
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `${path}/${id}`);
  }
}

export async function deleteTask(id: string, clientName: string): Promise<void> {
  const path = "tasks";
  try {
    await deleteDoc(doc(db, path, id));
    await logActivity("task_delete", `刪除了屬「${clientName}」的任務項目`);
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `${path}/${id}`);
  }
}

// --- Profile Settings Operations ---
export const DEFAULT_PROFILE: FreelancerProfile = {
  freelancerName: "昭和小太郎",
  bathhouseName: "松之湯溫泉",
  role: "頂級澡堂鍋爐長 / 理事",
  shiftTime: "每日 14:00 - 22:00 (週三公休)",
  bio: "澡堂職人，負責柴火燒湯、男女更衣室整理、以及周邊盥洗用品盤點。致力於保存昭和時代的溫泉澡堂文化，守護鄰里街坊的暖心湯水。",
};

export function subscribeProfile(
  onData: (profile: FreelancerProfile) => void,
  onError: (err: Error) => void
) {
  const path = "profile";
  const docRef = doc(db, path, "freelancer");
  return onSnapshot(
    docRef,
    (snapshot) => {
      if (snapshot.exists()) {
        const data = snapshot.data() as FreelancerProfile;
        onData(data);
      } else {
        // Set default profile if not exists
        setDoc(docRef, DEFAULT_PROFILE).catch((err) => {
          console.error("Error setting default profile:", err);
        });
        onData(DEFAULT_PROFILE);
      }
    },
    (error) => {
      onError(error);
      handleFirestoreError(error, OperationType.GET, `${path}/freelancer`);
    }
  );
}

export async function updateProfile(profile: FreelancerProfile): Promise<void> {
  const path = "profile";
  try {
    const docRef = doc(db, path, "freelancer");
    await setDoc(docRef, profile);
    await logActivity("profile_update", `更新了個人檔案與澡堂設定`);
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `${path}/freelancer`);
  }
}

// --- Activity Logs Operations ---
export function subscribeActivities(
  onData: (logs: ActivityLog[]) => void,
  onError: (err: Error) => void
) {
  const path = "activities";
  const q = query(collection(db, path), orderBy("createdAt", "desc"), limit(12));
  return onSnapshot(
    q,
    (snapshot) => {
      const list: ActivityLog[] = [];
      snapshot.forEach((d) => {
        const data = d.data();
        list.push({
          id: d.id,
          type: data.type || "project_create",
          text: data.text || "",
          createdAt: data.createdAt,
        });
      });
      onData(list);
    },
    (error) => {
      onError(error);
      handleFirestoreError(error, OperationType.GET, path);
    }
  );
}
