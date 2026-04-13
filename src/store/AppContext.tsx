import React, { createContext, useContext, useState, useEffect } from 'react';
import { Project, Task, User, FileAttachment, BenefitRecord, Gate, Notification, GateApproval } from '../types';
import { v4 as uuidv4 } from 'uuid';

interface AppState {
  currentUser: User | null;
  users: User[];
  projects: Project[];
  tasks: Task[];
  files: FileAttachment[];
  benefits: BenefitRecord[];
  notifications: Notification[];
  approvals: GateApproval[];
  activeProjectId: string | null;
  currentView: Gate | 'Repository' | 'Settings' | 'Dashboard';
}

interface AppContextType extends AppState {
  setCurrentUser: (user: User) => void;
  setActiveProject: (id: string) => void;
  setCurrentView: (view: Gate | 'Repository' | 'Settings' | 'Dashboard') => void;
  addProject: (project: Omit<Project, 'id' | 'createdAt'>) => void;
  updateProject: (id: string, data: Partial<Project>) => void;
  addTask: (task: Omit<Task, 'id'>) => void;
  updateTask: (id: string, data: Partial<Task>) => void;
  deleteTask: (id: string) => void;
  addFile: (file: Omit<FileAttachment, 'id' | 'uploadedAt'>) => void;
  addBenefit: (benefit: Omit<BenefitRecord, 'id'>) => void;
  updateBenefit: (id: string, data: Partial<BenefitRecord>) => void;
  addUser: (user: Omit<User, 'id'>) => void;
  updateUser: (id: string, data: Partial<User>) => void;
  addNotification: (notification: Omit<Notification, 'id' | 'createdAt' | 'read'>) => void;
  markNotificationRead: (id: string) => void;
  requestGateApproval: (projectId: string, fromGate: Gate, toGate: Gate, approvers: string[]) => void;
  simulateEmail: (toUserId: string, subject: string, body: string) => void;
}

const defaultUsers: User[] = [
  { id: 'u1', name: 'Admin Rotoplas', email: 'admin@rotoplas.com', role: 'Admin' },
  { id: 'u2', name: 'Project Manager', email: 'pm@rotoplas.com', role: 'Project Manager' },
  { id: 'u3', name: 'Ingeniero', email: 'ing@rotoplas.com', role: 'Team Member' },
  { id: 'u4', name: 'Director (Sponsor)', email: 'director@rotoplas.com', role: 'Sponsor' },
];

const defaultProjects: Project[] = [
  {
    id: 'p1',
    name: 'Nueva Planta Purificadora',
    description: 'Proyecto de expansión para nueva planta de purificación de agua.',
    currentGate: 'L0',
    ownerId: 'u2',
    createdAt: new Date().toISOString(),
    budget: 1500000,
    status: 'On Track'
  }
];

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<AppState>(() => {
    const saved = localStorage.getItem('rotoplas_lgate_state');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        return {
          ...parsed,
          notifications: parsed.notifications || [],
          approvals: parsed.approvals || [],
          users: parsed.users || defaultUsers,
          projects: parsed.projects || defaultProjects,
          tasks: parsed.tasks || [],
          files: parsed.files || [],
          benefits: parsed.benefits || [],
        };
      } catch (e) {
        console.error('Failed to parse state', e);
      }
    }
    return {
      currentUser: defaultUsers[0],
      users: defaultUsers,
      projects: defaultProjects,
      tasks: [],
      files: [],
      benefits: [],
      notifications: [],
      approvals: [],
      activeProjectId: 'p1',
      currentView: 'Dashboard',
    };
  });

  useEffect(() => {
    localStorage.setItem('rotoplas_lgate_state', JSON.stringify(state));
  }, [state]);

  const setCurrentUser = (user: User) => setState(s => ({ ...s, currentUser: user }));
  const setActiveProject = (id: string) => setState(s => ({ ...s, activeProjectId: id }));
  const setCurrentView = (view: Gate | 'Repository' | 'Settings' | 'Dashboard') => setState(s => ({ ...s, currentView: view }));

  const addNotification = (notification: Omit<Notification, 'id' | 'createdAt' | 'read'>) => {
    const newNotif: Notification = {
      ...notification,
      id: uuidv4(),
      createdAt: new Date().toISOString(),
      read: false
    };
    setState(s => ({ ...s, notifications: [newNotif, ...s.notifications] }));
  };

  const markNotificationRead = (id: string) => {
    setState(s => ({
      ...s,
      notifications: s.notifications.map(n => n.id === id ? { ...n, read: true } : n)
    }));
  };

  const simulateEmail = (toUserId: string, subject: string, body: string) => {
    const user = state.users.find(u => u.id === toUserId);
    if (!user) return;
    
    // In a real app, this would call an API (e.g., SendGrid, Nodemailer)
    console.log(`[SIMULATED EMAIL to ${user.email}] Subject: ${subject} | Body: ${body}`);
    
    // Add an in-app notification to show the email was "sent"
    addNotification({
      userId: toUserId,
      title: `📧 Correo: ${subject}`,
      message: body,
      type: 'email_simulated'
    });
  };

  const requestGateApproval = (projectId: string, fromGate: Gate, toGate: Gate, approvers: string[]) => {
    const approval: GateApproval = {
      id: uuidv4(),
      projectId,
      fromGate,
      toGate,
      requestedBy: state.currentUser?.id || '',
      approvers,
      status: 'Pending',
      createdAt: new Date().toISOString()
    };
    
    setState(s => ({ ...s, approvals: [...s.approvals, approval] }));

    // Simulate emails to approvers
    approvers.forEach(approverId => {
      const project = state.projects.find(p => p.id === projectId);
      simulateEmail(
        approverId, 
        `Solicitud de Aprobación: Paso a ${toGate} - ${project?.name}`,
        `Se ha solicitado tu autorización para avanzar el proyecto "${project?.name}" de la fase ${fromGate} a la fase ${toGate}. Por favor, revisa los entregables en la plataforma.`
      );
    });
  };

  const addProject = (project: Omit<Project, 'id' | 'createdAt'>) => {
    const newProject: Project = { ...project, id: uuidv4(), createdAt: new Date().toISOString() };
    setState(s => ({ ...s, projects: [...s.projects, newProject], activeProjectId: newProject.id }));
  };

  const updateProject = (id: string, data: Partial<Project>) => {
    setState(s => ({
      ...s,
      projects: s.projects.map(p => p.id === id ? { ...p, ...data } : p)
    }));
  };

  const addTask = (task: Omit<Task, 'id'>) => {
    const newTask: Task = { ...task, id: uuidv4() };
    setState(s => ({ ...s, tasks: [...s.tasks, newTask] }));

    if (task.assigneeId) {
      const project = state.projects.find(p => p.id === task.projectId);
      simulateEmail(
        task.assigneeId,
        `Nueva Tarea Asignada: ${task.title}`,
        `Se te ha asignado el hito/tarea "${task.title}" en el proyecto "${project?.name}".`
      );
    }
  };

  const updateTask = (id: string, data: Partial<Task>) => {
    const oldTask = state.tasks.find(t => t.id === id);
    
    setState(s => ({
      ...s,
      tasks: s.tasks.map(t => t.id === id ? { ...t, ...data } : t)
    }));

    // Trigger email if assignee changed
    if (data.assigneeId && oldTask && data.assigneeId !== oldTask.assigneeId) {
      const project = state.projects.find(p => p.id === oldTask.projectId);
      simulateEmail(
        data.assigneeId,
        `Nueva Tarea Asignada: ${data.title || oldTask.title}`,
        `Se te ha reasignado el hito/tarea "${data.title || oldTask.title}" en el proyecto "${project?.name}".`
      );
    }
  };

  const deleteTask = (id: string) => {
    setState(s => ({ ...s, tasks: s.tasks.filter(t => t.id !== id) }));
  };

  const addFile = (file: Omit<FileAttachment, 'id' | 'uploadedAt'>) => {
    const newFile: FileAttachment = { ...file, id: uuidv4(), uploadedAt: new Date().toISOString() };
    setState(s => ({ ...s, files: [...s.files, newFile] }));
  };

  const addBenefit = (benefit: Omit<BenefitRecord, 'id'>) => {
    const newBenefit: BenefitRecord = { ...benefit, id: uuidv4() };
    setState(s => ({ ...s, benefits: [...s.benefits, newBenefit] }));
  };

  const updateBenefit = (id: string, data: Partial<BenefitRecord>) => {
    setState(s => ({
      ...s,
      benefits: s.benefits.map(b => b.id === id ? { ...b, ...data } : b)
    }));
  };

  const addUser = (user: Omit<User, 'id'>) => {
    setState(s => ({ ...s, users: [...s.users, { ...user, id: uuidv4() }] }));
  };

  const updateUser = (id: string, data: Partial<User>) => {
    setState(s => ({
      ...s,
      users: s.users.map(u => u.id === id ? { ...u, ...data } : u)
    }));
  };

  return (
    <AppContext.Provider value={{
      ...state,
      setCurrentUser,
      setActiveProject,
      setCurrentView,
      addProject,
      updateProject,
      addTask,
      updateTask,
      deleteTask,
      addFile,
      addBenefit,
      updateBenefit,
      addUser,
      updateUser,
      addNotification,
      markNotificationRead,
      requestGateApproval,
      simulateEmail
    }}>
      {children}
    </AppContext.Provider>
  );
};

export const useAppContext = () => {
  const context = useContext(AppContext);
  if (!context) throw new Error('useAppContext must be used within AppProvider');
  return context;
};
