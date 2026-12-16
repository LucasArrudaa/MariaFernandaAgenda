import { useCallback, useEffect, useState } from 'react';
import type { Session } from '@supabase/supabase-js';
import { isSupabaseConfigured, OWNER_EMAIL, supabase } from '../lib/supabase';
import { getNextDueDate } from '../lib/dates';
import type { Activity, ActivityStatus, Project } from '../types';

const STORAGE_ACTIVITIES_KEY = 'mf_app_activities_v1';
const STORAGE_PROJECTS_KEY = 'mf_app_projects_v1';
const STORAGE_LOCAL_MODE_KEY = 'mf_app_local_mode_v1';

function loadLocal<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function saveLocal<T>(key: string, value: T) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // ignore quota errors
  }
}

export type NewActivityInput = Omit<Activity, 'id' | 'created_at' | 'completed_at' | 'status'> & {
  status?: ActivityStatus;
};

export type NewProjectInput = Omit<Project, 'id' | 'created_at' | 'archived'>;

export function useAppData() {
  const [session, setSession] = useState<Session | null>(null);
  const [authLoading, setAuthLoading] = useState<boolean>(isSupabaseConfigured);
  const [localMode, setLocalMode] = useState<boolean>(() => {
    if (!isSupabaseConfigured) return loadLocal(STORAGE_LOCAL_MODE_KEY, false);
    return false;
  });

  const [activities, setActivities] = useState<Activity[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [dataLoading, setDataLoading] = useState<boolean>(false);
  const [syncError, setSyncError] = useState<string | null>(null);

  // Supabase auth session listener + strict single-owner guard (UID + email)
  useEffect(() => {
    if (!supabase) {
      setAuthLoading(false);
      return;
    }
    const client = supabase;

    const validateSession = async (nextSession: Session | null) => {
      if (nextSession?.user && OWNER_EMAIL) {
        const emailMatches =
          (nextSession.user.email || '').toLowerCase() === OWNER_EMAIL;
        if (!emailMatches) {
          await client.auth.signOut();
          setSession(null);
          return;
        }
      }
      setSession(nextSession);
      if (nextSession) {
        setLocalMode(false);
      }
    };

    client.auth.getSession().then(({ data }) => {
      validateSession(data.session).finally(() => setAuthLoading(false));
    });

    const { data: sub } = client.auth.onAuthStateChange((_event, nextSession) => {
      validateSession(nextSession);
    });

    return () => {
      sub.subscription.unsubscribe();
    };
  }, []);

  // Load data whenever auth state changes
  const fetchCloudData = useCallback(async (userId: string) => {
    if (!supabase) return;
    setDataLoading(true);
    setSyncError(null);
    try {
      const [actRes, projRes] = await Promise.all([
        supabase
          .from('activities')
          .select('*')
          .eq('user_id', userId)
          .order('created_at', { ascending: false }),
        supabase
          .from('projects')
          .select('*')
          .eq('user_id', userId)
          .order('created_at', { ascending: false }),
      ]);

      if (actRes.error) throw actRes.error;
      if (projRes.error) throw projRes.error;

      setActivities((actRes.data ?? []) as Activity[]);
      setProjects((projRes.data ?? []) as Project[]);
    } catch (err) {
      console.error(err);
      setSyncError('Não foi possível sincronizar com a nuvem. Verifique sua conexão.');
    } finally {
      setDataLoading(false);
    }
  }, []);

  useEffect(() => {
    if (session?.user?.id && supabase) {
      const client = supabase;
      const userId = session.user.id;
      fetchCloudData(userId);

      // Instant realtime sync across phone, tablet, and PC
      const channel = client
        .channel(`mf-sync-${userId}`)
        .on(
          'postgres_changes',
          { event: '*', schema: 'public', table: 'activities', filter: `user_id=eq.${userId}` },
          () => {
            fetchCloudData(userId);
          }
        )
        .on(
          'postgres_changes',
          { event: '*', schema: 'public', table: 'projects', filter: `user_id=eq.${userId}` },
          () => {
            fetchCloudData(userId);
          }
        )
        .subscribe();

      // Also refresh when returning to the app/tab on mobile or desktop
      const handleFocus = () => fetchCloudData(userId);
      const handleVisibility = () => {
        if (document.visibilityState === 'visible') {
          fetchCloudData(userId);
        }
      };
      window.addEventListener('focus', handleFocus);
      document.addEventListener('visibilitychange', handleVisibility);

      return () => {
        window.removeEventListener('focus', handleFocus);
        document.removeEventListener('visibilitychange', handleVisibility);
        client.removeChannel(channel);
      };
    } else if (localMode) {
      setActivities(loadLocal<Activity[]>(STORAGE_ACTIVITIES_KEY, []));
      setProjects(loadLocal<Project[]>(STORAGE_PROJECTS_KEY, []));
    }
  }, [session?.user?.id, localMode, fetchCloudData]);

  const enterLocalMode = useCallback(() => {
    saveLocal(STORAGE_LOCAL_MODE_KEY, true);
    setLocalMode(true);
  }, []);

  const signOut = useCallback(async () => {
    if (supabase && session) {
      await supabase.auth.signOut();
    }
    saveLocal(STORAGE_LOCAL_MODE_KEY, false);
    setLocalMode(false);
    setActivities([]);
    setProjects([]);
  }, [session]);

  // CRUD: Activities
  const createActivity = useCallback(
    async (input: NewActivityInput) => {
      const nowIso = new Date().toISOString();
      const newActivity: Activity = {
        id: crypto.randomUUID(),
        type: input.type,
        title: input.title.trim(),
        description: input.description.trim(),
        due_date: input.due_date || null,
        due_time: input.due_time || null,
        context: input.context,
        project_id: input.project_id || null,
        priority: input.priority,
        repeat_rule: input.repeat_rule,
        reminders: input.reminders,
        status: input.status ?? 'aberta',
        completed_at: null,
        created_at: nowIso,
      };

      setActivities((prev) => {
        const next = [newActivity, ...prev];
        if (!session) saveLocal(STORAGE_ACTIVITIES_KEY, next);
        return next;
      });

      if (supabase && session?.user?.id) {
        const { error } = await supabase.from('activities').insert({
          ...newActivity,
          user_id: session.user.id,
        });
        if (error) {
          console.error(error);
          setSyncError('Erro ao salvar atividade na nuvem.');
        }
      }
      return newActivity;
    },
    [session]
  );

  const updateActivity = useCallback(
    async (id: string, patch: Partial<Activity>) => {
      setActivities((prev) => {
        const next = prev.map((a) => (a.id === id ? { ...a, ...patch } : a));
        if (!session) saveLocal(STORAGE_ACTIVITIES_KEY, next);
        return next;
      });

      if (supabase && session?.user?.id) {
        const { error } = await supabase
          .from('activities')
          .update(patch)
          .eq('id', id)
          .eq('user_id', session.user.id);
        if (error) {
          console.error(error);
          setSyncError('Erro ao atualizar atividade na nuvem.');
        }
      }
    },
    [session]
  );

  const toggleActivityComplete = useCallback(
    async (activity: Activity) => {
      const isCompleting = activity.status !== 'concluida';
      const patch: Partial<Activity> = {
        status: isCompleting ? 'concluida' : 'aberta',
        completed_at: isCompleting ? new Date().toISOString() : null,
      };
      await updateActivity(activity.id, patch);

      // If completing a repeating activity with a due date, schedule the next occurrence
      if (isCompleting && activity.repeat_rule !== 'none' && activity.due_date) {
        const nextDate = getNextDueDate(activity.due_date, activity.repeat_rule);
        if (nextDate) {
          await createActivity({
            type: activity.type,
            title: activity.title,
            description: activity.description,
            due_date: nextDate,
            due_time: activity.due_time,
            context: activity.context,
            project_id: activity.project_id,
            priority: activity.priority,
            repeat_rule: activity.repeat_rule,
            reminders: activity.reminders,
          });
        }
      }
    },
    [updateActivity, createActivity]
  );

  const deleteActivity = useCallback(
    async (id: string) => {
      setActivities((prev) => {
        const next = prev.filter((a) => a.id !== id);
        if (!session) saveLocal(STORAGE_ACTIVITIES_KEY, next);
        return next;
      });

      if (supabase && session?.user?.id) {
        const { error } = await supabase
          .from('activities')
          .delete()
          .eq('id', id)
          .eq('user_id', session.user.id);
        if (error) {
          console.error(error);
          setSyncError('Erro ao excluir atividade na nuvem.');
        }
      }
    },
    [session]
  );

  // CRUD: Projects
  const createProject = useCallback(
    async (input: NewProjectInput) => {
      const newProject: Project = {
        id: crypto.randomUUID(),
        name: input.name.trim(),
        context: input.context,
        description: input.description.trim(),
        archived: false,
        created_at: new Date().toISOString(),
      };

      setProjects((prev) => {
        const next = [newProject, ...prev];
        if (!session) saveLocal(STORAGE_PROJECTS_KEY, next);
        return next;
      });

      if (supabase && session?.user?.id) {
        const { error } = await supabase.from('projects').insert({
          ...newProject,
          user_id: session.user.id,
        });
        if (error) {
          console.error(error);
          setSyncError('Erro ao criar projeto na nuvem.');
        }
      }
      return newProject;
    },
    [session]
  );

  const updateProject = useCallback(
    async (id: string, patch: Partial<Project>) => {
      setProjects((prev) => {
        const next = prev.map((p) => (p.id === id ? { ...p, ...patch } : p));
        if (!session) saveLocal(STORAGE_PROJECTS_KEY, next);
        return next;
      });

      if (supabase && session?.user?.id) {
        const { error } = await supabase
          .from('projects')
          .update(patch)
          .eq('id', id)
          .eq('user_id', session.user.id);
        if (error) {
          console.error(error);
          setSyncError('Erro ao atualizar projeto na nuvem.');
        }
      }
    },
    [session]
  );

  const deleteProject = useCallback(
    async (id: string) => {
      setProjects((prev) => {
        const next = prev.filter((p) => p.id !== id);
        if (!session) saveLocal(STORAGE_PROJECTS_KEY, next);
        return next;
      });
      setActivities((prev) => {
        const next = prev.map((a) => (a.project_id === id ? { ...a, project_id: null } : a));
        if (!session) saveLocal(STORAGE_ACTIVITIES_KEY, next);
        return next;
      });

      if (supabase && session?.user?.id) {
        const { error } = await supabase
          .from('projects')
          .delete()
          .eq('id', id)
          .eq('user_id', session.user.id);
        if (error) {
          console.error(error);
          setSyncError('Erro ao excluir projeto na nuvem.');
        }
      }
    },
    [session]
  );

  return {
    session,
    authLoading,
    localMode,
    isAuthenticated: Boolean(session || localMode),
    isCloudSynced: Boolean(session && supabase),
    activities,
    projects,
    dataLoading,
    syncError,
    clearSyncError: () => setSyncError(null),
    enterLocalMode,
    signOut,
    createActivity,
    updateActivity,
    toggleActivityComplete,
    deleteActivity,
    createProject,
    updateProject,
    deleteProject,
  };
}
