import { useMemo, useState } from 'react';
import { Archive, ArchiveRestore, FolderPlus, Plus, Search, Trash2, X } from 'lucide-react';
import { CONTEXTS, CONTEXT_MAP, type Activity, type ContextType, type Project } from '../types';
import type { NewProjectInput } from '../hooks/useAppData';
import { TopBar } from './TopBar';
import { ActivityCard } from './ActivityCard';

interface ProjectsViewProps {
  projects: Project[];
  activities: Activity[];
  notificationCount: number;
  onOpenNotifications: () => void;
  onOpenProfile: () => void;
  onCreateProject: (input: NewProjectInput) => Promise<Project>;
  onUpdateProject: (id: string, patch: Partial<Project>) => Promise<void>;
  onDeleteProject: (id: string) => Promise<void>;
  onOpenNewActivity: (defaults?: Partial<Activity>) => void;
  onSelectActivity: (activity: Activity) => void;
  onToggleComplete: (activity: Activity) => void;
}

export function ProjectsView({
  projects,
  activities,
  notificationCount,
  onOpenNotifications,
  onOpenProfile,
  onCreateProject,
  onUpdateProject,
  onDeleteProject,
  onOpenNewActivity,
  onSelectActivity,
  onToggleComplete,
}: ProjectsViewProps) {
  const [query, setQuery] = useState('');
  const [tab, setTab] = useState<'ativos' | 'arquivados'>('ativos');
  const [showNewModal, setShowNewModal] = useState(false);
  const [selectedProjectId, setSelectedProjectId] = useState<string | null>(null);

  // New project form
  const [name, setName] = useState('');
  const [context, setContext] = useState<ContextType>('Faculdade');
  const [description, setDescription] = useState('');

  const activeCount = useMemo(() => projects.filter((p) => !p.archived).length, [projects]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return projects.filter((p) => {
      if (tab === 'ativos' && p.archived) return false;
      if (tab === 'arquivados' && !p.archived) return false;
      if (q && !p.name.toLowerCase().includes(q) && !p.description.toLowerCase().includes(q)) {
        return false;
      }
      return true;
    });
  }, [projects, tab, query]);

  const selectedProject = useMemo(
    () => projects.find((p) => p.id === selectedProjectId) || null,
    [projects, selectedProjectId]
  );

  const selectedProjectActivities = useMemo(
    () =>
      selectedProject
        ? activities.filter((a) => a.project_id === selectedProject.id && a.status !== 'cancelada')
        : [],
    [activities, selectedProject]
  );

  const handleSaveProject = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    await onCreateProject({ name, context, description });
    setName('');
    setDescription('');
    setContext('Faculdade');
    setShowNewModal(false);
  };

  return (
    <div className="flex flex-col min-h-full pb-28 lg:pb-10">
      <TopBar
        title="Projetos"
        notificationCount={notificationCount}
        onOpenNotifications={onOpenNotifications}
        onOpenProfile={onOpenProfile}
        rightExtra={
          <button
            type="button"
            onClick={() => setShowNewModal(true)}
            aria-label="Novo projeto"
            className="w-9 h-9 rounded-full bg-white border border-[#E6EDF5] flex items-center justify-center text-[#1D2430] hover:bg-[#EAF1F8] active:scale-95 transition"
          >
            <Plus className="w-[18px] h-[18px]" strokeWidth={2} />
          </button>
        }
      />

      <div className="px-5 sm:px-8 space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center gap-3">
          <div className="relative flex-1">
          <Search className="w-4 h-4 text-[#8C98A8] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Buscar projeto, matéria ou área..."
            className="w-full h-11 pl-10 pr-9 rounded-2xl bg-white border border-[#E6EDF5] text-[14px] text-[#1D2430] placeholder:text-[#9AA6B5] focus:outline-none focus:border-[#9FC1E0] focus:ring-2 focus:ring-[#E5EFF8] transition"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-[#8C98A8]"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        <div className="grid grid-cols-2 p-1 rounded-2xl bg-[#EEF3F9] border border-[#E2ECF6] sm:w-[260px] shrink-0">
          <button
            type="button"
            onClick={() => setTab('ativos')}
            className={`py-1.5 rounded-xl text-[13px] font-medium transition ${
              tab === 'ativos'
                ? 'bg-white text-[#1D2430] shadow-[0_1px_4px_rgba(29,36,48,0.08)]'
                : 'text-[#6E7B8B]'
            }`}
          >
            Ativos ({activeCount})
          </button>
          <button
            type="button"
            onClick={() => setTab('arquivados')}
            className={`py-1.5 rounded-xl text-[13px] font-medium transition ${
              tab === 'arquivados'
                ? 'bg-white text-[#1D2430] shadow-[0_1px_4px_rgba(29,36,48,0.08)]'
                : 'text-[#6E7B8B]'
            }`}
          >
            Arquivados
          </button>
        </div>
        </div>
      </div>

      {/* Project detail drawer/section */}
      {selectedProject ? (
        <div className="px-5 sm:px-8 mt-4 space-y-4 animate-fade-in">
          <div className="bg-white rounded-2xl border border-[#E6EDF5] p-4 shadow-[0_1px_3px_rgba(29,36,48,0.03)]">
            <div className="flex items-start justify-between gap-2">
              <div>
                <button
                  type="button"
                  onClick={() => setSelectedProjectId(null)}
                  className="text-[12px] font-medium text-[#5B8AB5] hover:underline mb-1"
                >
                  ← Voltar para projetos
                </button>
                <h2 className="font-editorial text-[22px] text-[#1D2430]">
                  {selectedProject.name}
                </h2>
                {selectedProject.description && (
                  <p className="mt-1 text-[13px] text-[#6E7B8B]">{selectedProject.description}</p>
                )}
              </div>
              <span
                className="shrink-0 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11.5px] font-medium"
                style={{
                  backgroundColor: CONTEXT_MAP[selectedProject.context].bg,
                  color: CONTEXT_MAP[selectedProject.context].text,
                }}
              >
                <span
                  className="w-1.5 h-1.5 rounded-full"
                  style={{ backgroundColor: CONTEXT_MAP[selectedProject.context].dot }}
                />
                {selectedProject.context}
              </span>
            </div>

            <div className="mt-4 flex items-center gap-2">
              <button
                type="button"
                onClick={() =>
                  onOpenNewActivity({
                    project_id: selectedProject.id,
                    context: selectedProject.context,
                  })
                }
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-[#1D2430] text-white text-[12.5px] font-medium"
              >
                <Plus className="w-3.5 h-3.5" />
                Nova atividade aqui
              </button>
              <button
                type="button"
                onClick={() => {
                  onUpdateProject(selectedProject.id, { archived: !selectedProject.archived });
                  setSelectedProjectId(null);
                }}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-full bg-[#F2F7FC] text-[#467199] text-[12.5px] font-medium"
              >
                {selectedProject.archived ? (
                  <>
                    <ArchiveRestore className="w-3.5 h-3.5" /> Reativar
                  </>
                ) : (
                  <>
                    <Archive className="w-3.5 h-3.5" /> Arquivar
                  </>
                )}
              </button>
              <button
                type="button"
                onClick={() => {
                  onDeleteProject(selectedProject.id);
                  setSelectedProjectId(null);
                }}
                aria-label="Excluir projeto"
                className="ml-auto p-2 rounded-full text-[#9AA6B5] hover:text-[#B44444] hover:bg-[#FDECEC] transition"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="space-y-2.5">
            {selectedProjectActivities.length === 0 ? (
              <p className="text-center text-[13px] text-[#7A8797] py-8">
                Nenhuma atividade vinculada a este projeto ainda.
              </p>
            ) : (
              selectedProjectActivities.map((act) => (
                <ActivityCard
                  key={act.id}
                  activity={act}
                  onToggleComplete={onToggleComplete}
                  onSelect={onSelectActivity}
                />
              ))
            )}
          </div>
        </div>
      ) : filtered.length === 0 ? (
        <div className="flex-1 flex flex-col items-center justify-center px-8 text-center py-20 animate-fade-in">
          <h2 className="text-[15.5px] font-semibold text-[#1D2430]">
            {tab === 'ativos' ? 'Nenhum projeto cadastrado' : 'Nenhum projeto arquivado'}
          </h2>
          <p className="mt-1.5 text-[13.5px] text-[#6E7B8B] max-w-[260px]">
            Organize matérias da faculdade, ministérios da igreja, projetos do trabalho ou metas
            pessoais.
          </p>
          {tab === 'ativos' && (
            <button
              type="button"
              onClick={() => setShowNewModal(true)}
              className="mt-5 inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#1D2430] text-white text-[13.5px] font-medium shadow-[0_6px_16px_rgba(29,36,48,0.16)] hover:bg-[#2B3547] active:scale-[0.98] transition"
            >
              <Plus className="w-4 h-4" />
              Novo projeto
            </button>
          )}
        </div>
      ) : (
        <div className="px-5 sm:px-8 mt-4 grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3 animate-fade-in">
          {filtered.map((project) => {
            const ctx = CONTEXT_MAP[project.context];
            const openCount = activities.filter(
              (a) => a.project_id === project.id && a.status === 'aberta'
            ).length;

            return (
              <button
                key={project.id}
                type="button"
                onClick={() => setSelectedProjectId(project.id)}
                className="w-full text-left bg-white rounded-2xl border border-[#E6EDF5] p-4 shadow-[0_1px_3px_rgba(29,36,48,0.03)] hover:border-[#CFE0F0] transition flex items-center justify-between gap-3"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span
                      className="w-2.5 h-2.5 rounded-full shrink-0"
                      style={{ backgroundColor: ctx.dot }}
                    />
                    <h3 className="text-[15px] font-semibold text-[#1D2430] truncate">
                      {project.name}
                    </h3>
                  </div>
                  {project.description && (
                    <p className="mt-1 text-[12.5px] text-[#7A8797] truncate">
                      {project.description}
                    </p>
                  )}
                  <div className="mt-2 flex items-center gap-2">
                    <span
                      className="inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-medium"
                      style={{ backgroundColor: ctx.bg, color: ctx.text }}
                    >
                      {ctx.label}
                    </span>
                    <span className="text-[11.5px] text-[#7A8797]">
                      {openCount === 0
                        ? 'Sem pendências'
                        : openCount === 1
                          ? '1 aberta'
                          : `${openCount} abertas`}
                    </span>
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      )}

      {/* New Project Modal */}
      {showNewModal && (
        <div className="fixed inset-0 z-50 bg-[#1D2430]/35 backdrop-blur-[2px] flex items-end sm:items-center justify-center p-3 animate-fade-in">
          <div className="w-full max-w-[440px] bg-white rounded-3xl p-5 shadow-2xl animate-sheet-up">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <FolderPlus className="w-5 h-5 text-[#5B8AB5]" />
                <h2 className="text-[17px] font-semibold text-[#1D2430]">Novo projeto</h2>
              </div>
              <button
                type="button"
                onClick={() => setShowNewModal(false)}
                className="w-8 h-8 rounded-full flex items-center justify-center text-[#7A8797] hover:bg-[#F2F7FC]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveProject} className="space-y-4">
              <div>
                <label className="block text-[12.5px] font-medium text-[#5E6D7E] mb-1.5">
                  Nome
                </label>
                <input
                  type="text"
                  required
                  autoFocus
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Ex: TCC, Louvor, Demandas da semana..."
                  className="w-full h-11 px-3.5 rounded-xl bg-[#F8FAFD] border border-[#E2ECF6] text-[14px] focus:outline-none focus:border-[#5B8AB5] focus:bg-white transition"
                />
              </div>

              <div>
                <label className="block text-[12.5px] font-medium text-[#5E6D7E] mb-1.5">
                  Contexto
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {CONTEXTS.map((ctx) => {
                    const selected = context === ctx.id;
                    return (
                      <button
                        key={ctx.id}
                        type="button"
                        onClick={() => setContext(ctx.id)}
                        className="flex items-center gap-2 px-3 py-2 rounded-xl border text-[13px] font-medium transition"
                        style={
                          selected
                            ? {
                                backgroundColor: ctx.bg,
                                borderColor: ctx.border,
                                color: ctx.text,
                              }
                            : {
                                backgroundColor: '#FFFFFF',
                                borderColor: '#E6EDF5',
                                color: '#5E6D7E',
                              }
                        }
                      >
                        <span
                          className="w-2 h-2 rounded-full"
                          style={{ backgroundColor: ctx.dot }}
                        />
                        {ctx.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <label className="block text-[12.5px] font-medium text-[#5E6D7E] mb-1.5">
                  Descrição (opcional)
                </label>
                <textarea
                  rows={2}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Anotações rápidas sobre este projeto..."
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#F8FAFD] border border-[#E2ECF6] text-[14px] focus:outline-none focus:border-[#5B8AB5] focus:bg-white transition resize-none"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowNewModal(false)}
                  className="px-4 py-2.5 rounded-full text-[13.5px] font-medium text-[#5E6D7E] hover:bg-[#F2F7FC]"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-full bg-[#1D2430] text-white text-[13.5px] font-medium hover:bg-[#2B3547] active:scale-[0.98] transition"
                >
                  Salvar
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
