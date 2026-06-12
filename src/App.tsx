import React, { useState, useEffect } from "react";
import { 
  subscribeProjects, 
  subscribeTasks, 
  subscribeProfile, 
  subscribeActivities,
  addProject,
  updateProject,
  deleteProject,
  addTask,
  updateTask,
  deleteTask,
  updateProfile,
  DEFAULT_PROFILE
} from "./dbService";
import { Project, Task, FreelancerProfile, ActivityLog } from "./types";
import { Coffee, Flame, AlertCircle, RefreshCw } from "lucide-react";
import Header from "./components/Header";
import Dashboard from "./components/Dashboard";
import ProjectManager from "./components/ProjectManager";
import TaskManager from "./components/TaskManager";
import ProfileSettings from "./components/ProfileSettings";
import { motion, AnimatePresence } from "motion/react";

export default function App() {
  // Navigation active tab State
  const [activeTab, setActiveTab] = useState<string>("dashboard");

  // Core synchronized Firestore state
  const [projects, setProjects] = useState<Project[]>([]);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [activities, setActivities] = useState<ActivityLog[]>([]);
  const [profile, setProfile] = useState<FreelancerProfile>(DEFAULT_PROFILE);

  // Status management states
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [dbError, setDbError] = useState<string | null>(null);

  // Synchronize with database on start up
  useEffect(() => {
    setIsLoading(true);
    setDbError(null);

    // Subscribe to bath logs collection
    const unsubProjects = subscribeProjects(
      (data) => {
        setProjects(data);
        setIsLoading(false);
      },
      (err) => {
        console.error("Projects sync error:", err);
        setDbError("無法同步松之湯客戶元帳，請確認 Firebase 設定權限政策是否布署。");
        setIsLoading(false);
      }
    );

    // Subscribe to billing chores collection
    const unsubTasks = subscribeTasks(
      (data) => {
        setTasks(data);
      },
      (err) => {
        console.error("Tasks sync error:", err);
        setDbError("無法同步結帳稽查稽明細，請檢查您的 Firestore rules 設置。");
      }
    );

    // Subscribe to freelancer settings collection
    const unsubProfile = subscribeProfile(
      (data) => {
        setProfile(data);
      },
      (err) => {
        console.error("Profile sync error:", err);
      }
    );

    // Subscribe to logs stream
    const unsubActivities = subscribeActivities(
      (data) => {
        setActivities(data);
      },
      (err) => {
        console.error("Activities sync error:", err);
      }
    );

    // Unsubscribe cleanups
    return () => {
      unsubProjects();
      unsubTasks();
      unsubProfile();
      unsubActivities();
    };
  }, []);

  // --- Dispatch controllers ---
  const handleAddProject = async (p: Omit<Project, "id">) => {
    await addProject(p);
  };

  const handleUpdateProject = async (id: string, p: Partial<Project>) => {
    await updateProject(id, p);
  };

  const handleDeleteProject = async (id: string, name: string) => {
    await deleteProject(id, name);
  };

  const handleAddTask = async (t: Omit<Task, "id">) => {
    await addTask(t);
  };

  const handleUpdateTask = async (id: string, t: Partial<Task>) => {
    await updateTask(id, t);
  };

  const handleDeleteTask = async (id: string, name: string) => {
    await deleteTask(id, name);
  };

  const handleUpdateProfile = async (p: FreelancerProfile) => {
    await updateProfile(p);
  };

  // Render proper tab based on tab id
  const renderTabContent = () => {
    switch (activeTab) {
      case "dashboard":
        return (
          <Dashboard 
            projects={projects}
            activities={activities}
            onAddProject={handleAddProject}
          />
        );
      case "projects":
        return (
          <ProjectManager 
            projects={projects}
            onAddProject={handleAddProject}
            onUpdateProject={handleUpdateProject}
            onDeleteProject={handleDeleteProject}
          />
        );
      case "tasks":
        return (
          <TaskManager 
            tasks={tasks}
            onAddTask={handleAddTask}
            onUpdateTask={handleUpdateTask}
            onDeleteTask={handleDeleteTask}
          />
        );
      case "profile":
        return (
          <ProfileSettings 
            profile={profile}
            onUpdateProfile={handleUpdateProfile}
          />
        );
      default:
        return (
          <div className="text-center py-24 font-serif">
            頁面未找到。
          </div>
        );
    }
  };

  return (
    <div className="min-h-screen bg-showa-cream text-slate-800 flex flex-col font-sans selection:bg-showa-wood selection:text-showa-navy">
      {/* Header element */}
      <Header 
        activeTab={activeTab} 
        setActiveTab={setActiveTab} 
        profile={profile} 
      />

      {/* Main content body */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 py-8">
        
        {/* Error notification banner */}
        {dbError && (
          <div className="mb-6 bg-rose-50 border-s-4 border-showa-crimson p-4 rounded shadow-sm text-sm text-rose-950 flex items-start gap-3">
            <AlertCircle className="w-5 h-5 text-showa-crimson shrink-0 mt-0.5" />
            <div className="space-y-1">
              <span className="font-serif font-black">【松之湯系統警告】</span>
              <p className="font-medium">{dbError}</p>
              <p className="text-xs text-rose-800/80 mt-1">
                * 請檢查您是否已在 AI Studio 設置相符之 Firebase，並確實部署了 firestore.rules 政策文件。您亦可點擊右側重新連線。
              </p>
            </div>
            <button 
              onClick={() => window.location.reload()} 
              className="ml-auto text-xs bg-white hover:bg-rose-100 border border-rose-300 text-rose-800 font-bold px-2.5 py-1 rounded transition-colors cursor-pointer shrink-0"
            >
              重連
            </button>
          </div>
        )}

        {/* View modules */}
        <div className="relative">
          {isLoading ? (
            /* Traditional Shower/Bath Loader Splash Screen */
            <div className="flex flex-col items-center justify-center py-40 text-center space-y-4">
              <div className="relative flex items-center justify-center w-20 h-20 bg-showa-tile border-4 border-showa-wood-dark rounded-full shadow-inner">
                <Flame className="w-10 h-10 text-showa-crimson animate-bounce" />
                {/* Visual steam effect circle */}
                <div className="absolute inset-0 rounded-full border border-teal-300/40 animate-ping" />
              </div>
              <div className="space-y-1.5 font-serif">
                <h3 className="text-lg font-black text-showa-navy tracking-widest">水溫調配加熱中...</h3>
                <p className="text-xs text-showa-wood-dark">
                  正在同步松之湯澡堂職人資料庫 (Firestore Sync)
                </p>
              </div>
            </div>
          ) : (
            /* Rendered active pane with fade-in animation content */
            <AnimatePresence mode="wait">
              <motion.div
                key={activeTab}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.25 }}
              >
                {renderTabContent()}
              </motion.div>
            </AnimatePresence>
          )}
        </div>

      </main>

      {/* Retro Footnotes footer */}
      <footer className="bg-[#122135] text-showa-wood border-t-4 border-showa-wood-dark py-6 mt-16 text-center select-none font-serif text-xs">
        <div className="max-w-7xl mx-auto px-4 space-y-2">
          <p className="tracking-widest font-black text-showa-cream">松之湯溫泉 • 昭和澡堂職人自由工作者運營大帳</p>
          <p className="opacity-70 font-mono tracking-tighter text-[10px]">
            © 2026 Matsu-no-Yu Freelancer Sento Management System. Designed for Showa Culture Conservation.
          </p>
          <div className="flex justify-center gap-4 text-[10px] opacity-50 pt-2 border-t border-showa-wood-dark/20 max-w-sm mx-auto">
            <span>燃料種類：木柴/瓦斯</span>
            <span>浴缸容積：32立方米</span>
            <span>系統狀態：運作中</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
