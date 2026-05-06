import React, { createContext, useContext, useState, useEffect, useRef, ReactNode } from 'react';
import { collection, doc, onSnapshot, setDoc, query, where, addDoc, updateDoc, deleteDoc } from 'firebase/firestore';
import { auth, db } from '../lib/firebase';
import { onAuthStateChanged, User } from 'firebase/auth';

enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  }
}

function handleFirestoreError(error: unknown, operationType: OperationType, path: string | null) {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo: auth.currentUser?.providerData?.map(provider => ({
        providerId: provider.providerId,
        email: provider.email,
      })) || []
    },
    operationType,
    path
  }
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

export interface BrandScript {
  characterWant: string;
  problem: { villain: string; external: string; internal: string; philosophical: string; };
  guide: { empathy: string; competency: string; };
  plan: { process: string; agreement: string; };
  cta: { direct: string; transitional: string; };
  failure: string;
  success: string;
  transformation: { from: string; to: string; };
  controllingIdea: string;
}

export interface ContentPlanItem {
  day: string;
  options: { type: string; title: string; description: string; }[];
  selectedOptionIndex?: number;
}

export interface Strategy {
  shortTerm: string;
  mediumTerm: string;
  longTerm: string;
  kpis: string;
  userDefinition: string;
}

export interface ProjectData {
  id?: string;
  userId?: string;
  projectName: string;
  website: string;
  status: string;
  diagnostico: {
    blindSpot: string;
    currentArchetype: string;
    recommendedArchetype: string;
    extractedInfo?: { resumo: string; publicoAlvo: string; diferencial: string; };
    error?: string;
  } | null;
  brandScript: BrandScript | null;
  contentPlan: ContentPlanItem[] | null;
  strategy: Strategy | null;
  createdAt?: string;
  updatedAt?: string;
}

const DEFAULT_PROJECT: ProjectData = {
  projectName: '',
  website: '',
  status: 'Aguardando Diagnóstico',
  diagnostico: null,
  brandScript: null,
  contentPlan: null,
  strategy: null,
};

interface ProjectContextProps {
  user: User | null;
  data: ProjectData;
  projects: ProjectData[];
  setData: React.Dispatch<React.SetStateAction<ProjectData>>;
  updateField: (field: keyof ProjectData, value: any) => void;
  createNewProject: () => void;
  switchProject: (projectId: string) => void;
  deleteProject: (projectId: string) => void;
  isAdmin: boolean;
}

const ProjectContext = createContext<ProjectContextProps | undefined>(undefined);

export function ProjectProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [data, setData] = useState<ProjectData>(DEFAULT_PROJECT);
  const [projects, setProjects] = useState<ProjectData[]>([]);
  const initialLoadRef = useRef(true);

  // Auth Listener
  useEffect(() => {
    import('firebase/firestore').then(({ getDoc, serverTimestamp }) => {
      const unsub = onAuthStateChanged(auth, async (u) => {
        setUser(u);
        if (u) {
            try {
                const adminDoc = await getDoc(doc(db, 'admins', u.uid));
                if (adminDoc.exists()) {
                    setIsAdmin(true);
                } else if (u.email === 'masterscript18@gmail.com') {
                    await setDoc(doc(db, 'admins', u.uid), {
                        email: u.email,
                        createdAt: serverTimestamp()
                    });
                    setIsAdmin(true);
                } else {
                    setIsAdmin(false);
                }
            } catch (e) {
                console.error(e);
            }
        } else {
            setIsAdmin(false);
        }
      });
      return () => unsub();
    });
  }, []);

  // Sync projects list
  useEffect(() => {
    if (!user) {
      setProjects([]);
      setData(DEFAULT_PROJECT);
      return;
    }
    
    initialLoadRef.current = true;
    const q = query(collection(db, 'projects'), where('userId', '==', user.uid));
    
    const unsub = onSnapshot(q, (snapshot) => {
      const projList: ProjectData[] = [];
      snapshot.forEach(doc => {
        projList.push({ id: doc.id, ...doc.data() } as ProjectData);
      });
      
      // Sort projects by updatedAt descending so latest is first
      projList.sort((a, b) => {
          const dateA = a.updatedAt ? new Date(a.updatedAt).getTime() : 0;
          const dateB = b.updatedAt ? new Date(b.updatedAt).getTime() : 0;
          return dateB - dateA;
      });

      setProjects(projList);
      
      setData((prev) => {
        if (initialLoadRef.current) {
            initialLoadRef.current = false;
            // Auto-load if empty
            if (!prev.id && projList.length > 0) {
                return projList[0];
            }
        } else if (prev.id) {
            // Check if active project was deleted from outside/list
            const exists = projList.find(p => p.id === prev.id);
            if (!exists) {
                return projList.length > 0 ? projList[0] : { ...DEFAULT_PROJECT, id: undefined };
            }
        }
        return prev;
      });
    }, (error) => {
        handleFirestoreError(error, OperationType.LIST, 'projects');
    });
    return () => unsub();
  }, [user]);

  // Sync active project upward
  useEffect(() => {
    if (!user || !data.id) return;
    
    const timeoutId = setTimeout(async () => {
      try {
        const docRef = doc(db, 'projects', data.id!);
        // remove ID from being saved in document body
        const { id, ...dataToSave } = data;
        await setDoc(docRef, {
          ...dataToSave,
          userId: user.uid,
          updatedAt: new Date().toISOString(),
          ...(dataToSave.createdAt ? {} : { createdAt: new Date().toISOString() })
        }, { merge: true });
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, 'projects');
      }
    }, 1500); // 1.5s debounce

    return () => clearTimeout(timeoutId);
  }, [data, user]);

  const updateField = (field: keyof ProjectData, value: any) => {
    setData((prev) => {
      let currentId = prev.id;
      // If we are modifying an unsaved project and user gives a projectName, 
      // immediately generate a client-side ID so subsequent fast edits don't spawn multiple documents.
      if (!currentId && user && field === 'projectName' && value) {
          currentId = doc(collection(db, 'projects')).id;
      }
      return { ...prev, id: currentId, [field]: value };
    });
  };

  const createNewProject = () => {
    setData((prev) => {
       if (prev.id === undefined && prev.projectName === '') return prev; // already mostly blank
       return { ...DEFAULT_PROJECT, id: undefined }; // setting undefined clears the active id until title is typed
    });
  };

  const switchProject = (projectId: string) => {
    const proj = projects.find(p => p.id === projectId);
    if (proj) {
      setData(proj);
    }
  };

  const deleteProject = async (projectId: string) => {
    try {
      await deleteDoc(doc(db, 'projects', projectId));
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, 'projects');
    }
  };

  return (
    <ProjectContext.Provider value={{ user, data, projects, setData, updateField, createNewProject, switchProject, deleteProject, isAdmin }}>
      {children}
    </ProjectContext.Provider>
  );
}

export function useProject() {
  const context = useContext(ProjectContext);
  if (!context) {
    throw new Error('useProject must be used within a ProjectProvider');
  }
  return context;
}
