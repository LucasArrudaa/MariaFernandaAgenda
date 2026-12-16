import { useMemo, useState } from 'react';
import { useAppData, type NewActivityInput } from './hooks/useAppData';
import type { Activity, TabId } from './types';
import { activityOccursOnDate, toISODate } from './lib/dates';
import { AuthScreen } from './components/AuthScreen';
import { BottomNav } from './components/BottomNav';
import { Sidebar } from './components/Sidebar';
import { TodayView } from './components/TodayView';
import { TasksView } from './components/TasksView';
import { AgendaView } from './components/AgendaView';
import { ProjectsView } from './components/ProjectsView';
import { ActivityModal } from './components/ActivityModal';
import { ProfileModal } from './components/ProfileModal';
import { NotificationsModal } from './components/NotificationsModal';

export function App() {
  const {
    session,
    authLoading,
    isAuthenticated,
    isCloudSynced,
    activities,
    projects,
    syncError,
    clearSyncError,
    enterLocalMode,
    signOut,
    createActivity,
    updateActivity,
    toggleActivityComplete,
    deleteActivity,
    createProject,
    updateProject,
    deleteProject,
  } = useAppData();

  const [activeTab, setActiveTab] = useState<TabId>('hoje');
  const [activityModalOpen, setActivityModalOpen] = useState(false);
  const [editingActivity, setEditingActivity] = useState<Activity | null>(null);
  const [modalDefaults, setModalDefaults] = useState<Partial<Activity> | undefined>(undefined);
  const [profileOpen, setProfileOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);

  const todayIso = toISODate(new Date());

  const notificationItems = useMemo(() => {
    return activities.filter((a) => {
      if (a.status !== 'aberta') return false;
      const isOverdue = Boolean(a.due_date && a.due_date < todayIso);
      const isTodayWithReminder = activityOccursOnDate(a, todayIso) && a.reminders.length > 0;
      return isOverdue || isTodayWithReminder;
    });
  }, [activities, todayIso]);

  const openNewActivity = (defaults?: Partial<Activity>) => {
    setEditingActivity(null);
    setModalDefaults(defaults);
    setActivityModalOpen(true);
  };

  const openEditActivity = (activity: Activity) => {
    setEditingActivity(activity);
    setModalDefaults(undefined);
    setActivityModalOpen(true);
  };

  const handleSaveActivity = async (input: NewActivityInput, editingId?: string) => {
    if (editingId) {
      await updateActivity(editingId, input);
    } else {
      await createActivity(input);
    }
  };

  if (authLoading) {
    return (
      <div className="min-h-dvh bg-[#F7F9FC] flex flex-col items-center justify-center gap-3">
        <div className="w-14 h-14 rounded-2xl bg-white border border-[#DCE9F5] flex items-center justify-center font-editorial text-[22px] text-[#243447] shadow-xs">
          MF
        </div>
        <p className="text-[13px] text-[#7A8797]">Carregando seu espaço...</p>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <AuthScreen onEnterLocalMode={enterLocalMode} />;
  }

  return (
    <div className="min-h-dvh bg-[#F7F9FC] flex">
      {/* Desktop / wide tablet left sidebar */}
      <Sidebar
        activeTab={activeTab}
        activities={activities}
        notificationCount={notificationItems.length}
        isCloudSynced={isCloudSynced}
        email={session?.user?.email}
        onChangeTab={setActiveTab}
        onOpenNewActivity={() => openNewActivity()}
        onOpenNotifications={() => setNotificationsOpen(true)}
        onOpenProfile={() => setProfileOpen(true)}
      />

      {/* Fluid adaptive main area for phone, tablet, and desktop */}
      <div className="flex-1 min-w-0 flex flex-col min-h-dvh">
        {syncError && (
          <div className="mx-5 sm:mx-8 mt-4 px-4 py-2.5 rounded-2xl bg-[#FDECEC] text-[#B44444] text-[12.5px] flex items-center justify-between gap-2 max-w-5xl">
            <span>{syncError}</span>
            <button type="button" onClick={clearSyncError} className="font-semibold underline">
              OK
            </button>
          </div>
        )}

        <main className="flex-1 flex flex-col w-full max-w-5xl mx-auto">
          {activeTab === 'hoje' && (
            <TodayView
              activities={activities}
              projects={projects}
              notificationCount={notificationItems.length}
              onOpenNotifications={() => setNotificationsOpen(true)}
              onOpenProfile={() => setProfileOpen(true)}
              onOpenNewActivity={openNewActivity}
              onSelectActivity={openEditActivity}
              onToggleComplete={toggleActivityComplete}
            />
          )}

          {activeTab === 'tarefas' && (
            <TasksView
              activities={activities}
              projects={projects}
              notificationCount={notificationItems.length}
              onOpenNotifications={() => setNotificationsOpen(true)}
              onOpenProfile={() => setProfileOpen(true)}
              onSelectActivity={openEditActivity}
              onToggleComplete={toggleActivityComplete}
            />
          )}

          {activeTab === 'agenda' && (
            <AgendaView
              activities={activities}
              projects={projects}
              notificationCount={notificationItems.length}
              onOpenNotifications={() => setNotificationsOpen(true)}
              onOpenProfile={() => setProfileOpen(true)}
              onOpenNewActivity={openNewActivity}
              onSelectActivity={openEditActivity}
              onToggleComplete={toggleActivityComplete}
            />
          )}

          {activeTab === 'projetos' && (
            <ProjectsView
              projects={projects}
              activities={activities}
              notificationCount={notificationItems.length}
              onOpenNotifications={() => setNotificationsOpen(true)}
              onOpenProfile={() => setProfileOpen(true)}
              onCreateProject={createProject}
              onUpdateProject={updateProject}
              onDeleteProject={deleteProject}
              onOpenNewActivity={openNewActivity}
              onSelectActivity={openEditActivity}
              onToggleComplete={toggleActivityComplete}
            />
          )}
        </main>

        {/* Mobile & portrait tablet bottom bar */}
        <BottomNav
          activeTab={activeTab}
          onChangeTab={setActiveTab}
          onOpenNewActivity={() => openNewActivity()}
        />
      </div>

      <ActivityModal
        open={activityModalOpen}
        editingActivity={editingActivity}
        defaults={modalDefaults}
        projects={projects}
        onClose={() => setActivityModalOpen(false)}
        onSave={handleSaveActivity}
        onCancelActivity={(id) => updateActivity(id, { status: 'cancelada' })}
        onDeleteActivity={deleteActivity}
      />

      <ProfileModal
        open={profileOpen}
        email={session?.user?.email}
        isCloudSynced={isCloudSynced}
        onClose={() => setProfileOpen(false)}
        onSignOut={signOut}
      />

      <NotificationsModal
        open={notificationsOpen}
        items={notificationItems}
        onClose={() => setNotificationsOpen(false)}
        onSelectActivity={openEditActivity}
      />
    </div>
  );
}

export default App;
