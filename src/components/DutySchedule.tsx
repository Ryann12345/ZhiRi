import React, { useState } from 'react';
import { 
  Member, 
  DaySchedule, 
  DAYS_OF_WEEK, 
  createDutyTask, 
  TaskTemplate,
  HistoryWeek
} from '../types';

interface DutyScheduleProps {
  schedule: DaySchedule[];
  members: Member[];
  taskTemplates: TaskTemplate[];
  history: HistoryWeek[];
  onUpdateSchedule: (schedule: DaySchedule[]) => void;
  onGenerateSchedule: () => void;
  onToggleTaskComplete: (dayIndex: number, taskId: string) => void;
  onGenerateNextWeek: () => void;
  onRestoreHistoryWeek: (historyWeek: HistoryWeek) => void;
}

type FilterStatus = 'all' | 'completed' | 'pending';
type ActiveTab = 'current' | 'history';

export const DutySchedule: React.FC<DutyScheduleProps> = ({
  schedule,
  members,
  taskTemplates,
  history,
  onUpdateSchedule,
  onGenerateSchedule,
  onToggleTaskComplete,
  onGenerateNextWeek,
  onRestoreHistoryWeek
}) => {
  const [editingDay, setEditingDay] = useState<number | null>(null);
  const [editingTaskId, setEditingTaskId] = useState<string | null>(null);
  const [selectedMemberId, setSelectedMemberId] = useState<string>('');
  const [selectedTaskTemplateId, setSelectedTaskTemplateId] = useState<string>('');
  const [customTaskName, setCustomTaskName] = useState('');
  
  const [filterMemberId, setFilterMemberId] = useState<string>('all');
  const [filterStatus, setFilterStatus] = useState<FilterStatus>('all');
  const [activeTab, setActiveTab] = useState<ActiveTab>('current');
  
  const [showSwapModal, setShowSwapModal] = useState(false);
  const [swapSource, setSwapSource] = useState<{ dayIndex: number; taskId: string } | null>(null);
  const [swapTargetMemberId, setSwapTargetMemberId] = useState<string>('');

  const hasMembers = members.length > 0;

  const getTaskTemplate = (taskName: string) => {
    return taskTemplates.find(t => t.name === taskName) || null;
  };

  const getTaskIcon = (taskName: string) => {
    const template = getTaskTemplate(taskName);
    return template?.icon || '📋';
  };

  const getTaskColor = (taskName: string) => {
    const template = getTaskTemplate(taskName);
    return template?.color || '#6b7280';
  };

  const getTodayIndex = () => {
    const today = new Date();
    const dayOfWeek = today.getDay();
    return dayOfWeek === 0 ? 6 : dayOfWeek - 1;
  };

  const isPastDay = (dayIndex: number) => {
    const todayIndex = getTodayIndex();
    return dayIndex < todayIndex;
  };

  const isToday = (dayIndex: number) => {
    return dayIndex === getTodayIndex();
  };

  const handleStartEdit = (dayIndex: number, taskId: string, memberId: string, taskName: string) => {
    setEditingDay(dayIndex);
    setEditingTaskId(taskId);
    setSelectedMemberId(memberId);
    setCustomTaskName(taskName);
    
    const template = taskTemplates.find(t => t.name === taskName);
    setSelectedTaskTemplateId(template?.id || 'custom');
  };

  const handleSaveEdit = (dayIndex: number, taskId: string) => {
    const newSchedule = schedule.map((day, idx) => {
      if (idx !== dayIndex) return day;
      
      const member = members.find(m => m.id === selectedMemberId);
      const template = taskTemplates.find(t => t.id === selectedTaskTemplateId);
      const taskName = selectedTaskTemplateId === 'custom' ? customTaskName : (template?.name || customTaskName);
      
      return {
        ...day,
        tasks: day.tasks.map(task => {
          if (task.id !== taskId) return task;
          return {
            ...task,
            memberId: selectedMemberId,
            memberName: member?.name || '',
            task: taskName,
            taskTemplateId: template?.id
          };
        })
      };
    });
    
    onUpdateSchedule(newSchedule);
    setEditingDay(null);
    setEditingTaskId(null);
  };

  const handleCancelEdit = () => {
    setEditingDay(null);
    setEditingTaskId(null);
  };

  const handleAddTask = (dayIndex: number) => {
    if (members.length === 0) return;
    
    const member = members[0];
    const defaultTemplate = taskTemplates[0];
    const newTask = createDutyTask(
      member.id, 
      member.name, 
      defaultTemplate?.name || '新任务',
      defaultTemplate?.id
    );
    
    const newSchedule = schedule.map((day, idx) => {
      if (idx !== dayIndex) return day;
      return {
        ...day,
        tasks: [...day.tasks, newTask]
      };
    });
    
    onUpdateSchedule(newSchedule);
  };

  const handleRemoveTask = (dayIndex: number, taskId: string) => {
    const newSchedule = schedule.map((day, idx) => {
      if (idx !== dayIndex) return day;
      return {
        ...day,
        tasks: day.tasks.filter(task => task.id !== taskId)
      };
    });
    
    onUpdateSchedule(newSchedule);
  };

  const openSwapModal = (dayIndex: number, taskId: string) => {
    setSwapSource({ dayIndex, taskId });
    setSwapTargetMemberId('');
    setShowSwapModal(true);
  };

  const handleSwapTask = () => {
    if (!swapSource || !swapTargetMemberId) return;
    
    const targetMember = members.find(m => m.id === swapTargetMemberId);
    if (!targetMember) return;
    
    const newSchedule = schedule.map((day, idx) => {
      if (idx !== swapSource.dayIndex) return day;
      
      return {
        ...day,
        tasks: day.tasks.map(task => {
          if (task.id !== swapSource.taskId) return task;
          return {
            ...task,
            memberId: swapTargetMemberId,
            memberName: targetMember.name
          };
        })
      };
    });
    
    onUpdateSchedule(newSchedule);
    setShowSwapModal(false);
    setSwapSource(null);
  };

  const shouldShowTask = (task: any, _dayIndex: number) => {
    if (filterMemberId !== 'all' && task.memberId !== filterMemberId) {
      return false;
    }
    
    if (filterStatus === 'completed' && !task.completed) {
      return false;
    }
    if (filterStatus === 'pending' && task.completed) {
      return false;
    }
    
    return true;
  };

  const getFilteredSchedule = () => {
    return schedule.map(day => ({
      ...day,
      tasks: day.tasks.filter(task => shouldShowTask(task, day.dayOfWeek))
    }));
  };

  const hasSchedule = schedule.some(day => day.tasks.length > 0);
  const filteredSchedule = getFilteredSchedule();
  const hasFilteredSchedule = filteredSchedule.some(day => day.tasks.length > 0);

  const formatDate = (isoString: string) => {
    const date = new Date(isoString);
    return date.toLocaleDateString('zh-CN', {
      month: 'short',
      day: 'numeric'
    });
  };

  const getHistoryWeekStats = (historyWeek: HistoryWeek) => {
    let totalTasks = 0;
    let completedTasks = 0;
    
    historyWeek.schedule.forEach(day => {
      day.tasks.forEach(task => {
        totalTasks++;
        if (task.completed) completedTasks++;
      });
    });
    
    return { totalTasks, completedTasks };
  };

  return (
    <div className="card fade-in">
      <div className="card-header">
        <h2 className="card-title">
          <span>📅</span>
          值日安排
        </h2>
        <div style={{ display: 'flex', gap: '8px' }}>
          <button 
            onClick={onGenerateNextWeek}
            disabled={!hasMembers}
            className="btn btn-success btn-sm"
          >
            ⏭️ 生成下周
          </button>
          <button 
            onClick={onGenerateSchedule}
            disabled={!hasMembers}
            className="btn btn-primary btn-sm"
          >
            🔄 自动排班
          </button>
        </div>
      </div>

      <div className="tab-container">
        <button 
          className={`tab-btn ${activeTab === 'current' ? 'active' : ''}`}
          onClick={() => setActiveTab('current')}
        >
          📅 本周排班
        </button>
        <button 
          className={`tab-btn ${activeTab === 'history' ? 'active' : ''}`}
          onClick={() => setActiveTab('history')}
        >
          📜 历史记录 {history.length > 0 && `(${history.length})`}
        </button>
      </div>

      {activeTab === 'current' ? (
        <>
          <div className="filter-bar">
            <select
              value={filterMemberId}
              onChange={(e) => setFilterMemberId(e.target.value)}
              className="select"
            >
              <option value="all">全部成员</option>
              {members.map(member => (
                <option key={member.id} value={member.id}>
                  {member.name}
                </option>
              ))}
            </select>
            
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value as FilterStatus)}
              className="select"
            >
              <option value="all">全部状态</option>
              <option value="completed">已完成</option>
              <option value="pending">待完成</option>
            </select>
            
            {(filterMemberId !== 'all' || filterStatus !== 'all') && (
              <button 
                onClick={() => {
                  setFilterMemberId('all');
                  setFilterStatus('all');
                }}
                className="btn btn-secondary btn-sm"
              >
                清除筛选
              </button>
            )}
          </div>

          {!hasSchedule ? (
            <div className="empty-state">
              <p>📅 暂无值日安排</p>
              <p className="empty-state-hint">
                {hasMembers 
                  ? '点击"自动排班"按钮生成值日安排' 
                  : '请先添加宿舍成员'
                }
              </p>
            </div>
          ) : !hasFilteredSchedule ? (
            <div className="empty-state">
              <p>🔍 没有符合筛选条件的任务</p>
              <p className="empty-state-hint">请调整筛选条件</p>
            </div>
          ) : (
            <div className="schedule-grid">
              {filteredSchedule.map((day, dayIndex) => {
                const dayCompletedCount = day.tasks.filter(t => t.completed).length;
                const dayTotalCount = day.tasks.length;
                const dayProgress = dayTotalCount > 0 ? (dayCompletedCount / dayTotalCount) * 100 : 0;
                const isAllCompleted = dayTotalCount > 0 && dayCompletedCount === dayTotalCount;
                
                return (
                  <div 
                    key={dayIndex} 
                    className={`day-card ${isToday(dayIndex) ? 'is-today' : ''} ${isPastDay(dayIndex) ? 'is-past' : ''}`}
                  >
                    <div className="day-header">
                      <h3 className="day-name">
                        <span className="day-badge">{dayIndex + 1}</span>
                        {DAYS_OF_WEEK[dayIndex]}
                        {isToday(dayIndex) && (
                          <span className="badge badge-info" style={{ fontSize: '0.6875rem' }}>
                            今天
                          </span>
                        )}
                        {isAllCompleted && (
                          <span className="badge badge-success" style={{ fontSize: '0.6875rem' }}>
                            ✓ 完成
                          </span>
                        )}
                      </h3>
                      <button 
                        onClick={() => handleAddTask(dayIndex)}
                        disabled={!hasMembers}
                        className="btn btn-secondary btn-sm"
                      >
                        + 添加
                      </button>
                    </div>
                    
                    {dayTotalCount > 0 && (
                      <div className="day-progress">
                        <div className="day-progress-bar">
                          <div 
                            className="day-progress-fill" 
                            style={{ width: `${dayProgress}%` }}
                          ></div>
                        </div>
                        <span>{dayCompletedCount}/{dayTotalCount}</span>
                      </div>
                    )}
                    
                    {day.tasks.length === 0 ? (
                      <div className="empty-day">
                        <p>暂无任务</p>
                      </div>
                    ) : (
                      <ul className="task-list">
                        {day.tasks.map((task) => {
                          const taskIcon = getTaskIcon(task.task);
                          const taskColor = getTaskColor(task.task);
                          
                          return (
                            <li 
                              key={task.id} 
                              className={`task-item ${task.completed ? 'task-completed' : ''} fade-in`}
                              style={{
                                borderLeftWidth: '3px',
                                borderLeftStyle: 'solid',
                                borderLeftColor: task.completed ? 'var(--success-color)' : taskColor
                              }}
                            >
                              {editingDay === dayIndex && editingTaskId === task.id ? (
                                <div className="task-edit-form">
                                  <select
                                    value={selectedMemberId}
                                    onChange={(e) => setSelectedMemberId(e.target.value)}
                                    className="select"
                                  >
                                    {members.map(member => (
                                      <option key={member.id} value={member.id}>
                                        {member.name}
                                      </option>
                                    ))}
                                  </select>
                                  <select
                                    value={selectedTaskTemplateId}
                                    onChange={(e) => {
                                      setSelectedTaskTemplateId(e.target.value);
                                      const template = taskTemplates.find(t => t.id === e.target.value);
                                      if (template) {
                                        setCustomTaskName(template.name);
                                      }
                                    }}
                                    className="select"
                                  >
                                    {taskTemplates.map(template => (
                                      <option key={template.id} value={template.id}>
                                        {template.icon} {template.name}
                                      </option>
                                    ))}
                                    <option value="custom">✨ 自定义</option>
                                  </select>
                                  {selectedTaskTemplateId === 'custom' && (
                                    <input
                                      type="text"
                                      value={customTaskName}
                                      onChange={(e) => setCustomTaskName(e.target.value)}
                                      placeholder="任务名称"
                                      className="input"
                                    />
                                  )}
                                  <button 
                                    onClick={() => handleSaveEdit(dayIndex, task.id)}
                                    className="btn btn-primary btn-sm"
                                  >
                                    保存
                                  </button>
                                  <button 
                                    onClick={handleCancelEdit}
                                    className="btn btn-secondary btn-sm"
                                  >
                                    取消
                                  </button>
                                </div>
                              ) : (
                                <>
                                  <label className="task-checkbox">
                                    <input
                                      type="checkbox"
                                      checked={task.completed}
                                      onChange={() => onToggleTaskComplete(dayIndex, task.id)}
                                    />
                                    <span className="checkmark"></span>
                                  </label>
                                  <div className="task-info">
                                    <span className="task-person">{task.memberName}</span>
                                    <span className="task-name">
                                      <span className="task-icon">{taskIcon}</span>
                                      <span 
                                        className="task-color-badge" 
                                        style={{ backgroundColor: taskColor }}
                                      ></span>
                                      {task.task}
                                    </span>
                                  </div>
                                  <div className="task-actions">
                                    <button
                                      onClick={() => openSwapModal(dayIndex, task.id)}
                                      className="btn btn-warning btn-sm"
                                      title="调班"
                                    >
                                      🔄
                                    </button>
                                    <button
                                      onClick={() => handleStartEdit(dayIndex, task.id, task.memberId, task.task)}
                                      className="btn btn-secondary btn-sm"
                                    >
                                      ✏️
                                    </button>
                                    <button
                                      onClick={() => handleRemoveTask(dayIndex, task.id)}
                                      className="btn btn-danger btn-sm"
                                    >
                                      🗑️
                                    </button>
                                  </div>
                                </>
                              )}
                            </li>
                          );
                        })}
                      </ul>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </>
      ) : (
        <>
          {history.length === 0 ? (
            <div className="empty-state">
              <p>📜 暂无历史记录</p>
              <p className="empty-state-hint">生成下周排班时会自动保存当前周记录</p>
            </div>
          ) : (
            <div className="history-list">
              {[...history].reverse().map((historyWeek) => {
                const stats = getHistoryWeekStats(historyWeek);
                const completionRate = stats.totalTasks > 0 
                  ? Math.round((stats.completedTasks / stats.totalTasks) * 100) 
                  : 0;
                
                return (
                  <div key={historyWeek.id} className="history-item">
                    <div className="history-info">
                      <div className="history-date">
                        {formatDate(historyWeek.weekStartDate)} - {formatDate(historyWeek.weekEndDate)}
                      </div>
                      <div style={{ 
                        display: 'flex', 
                        gap: '12px', 
                        marginTop: '4px', 
                        fontSize: '0.75rem', 
                        color: 'var(--text-secondary)' 
                      }}>
                        <span>📋 {stats.totalTasks} 任务</span>
                        <span>✅ {stats.completedTasks} 完成</span>
                        <span style={{ 
                          color: completionRate === 100 ? 'var(--success-color)' : completionRate >= 50 ? 'var(--warning-color)' : 'var(--danger-color)' 
                        }}>
                          📊 {completionRate}%
                        </span>
                      </div>
                    </div>
                    <button
                      onClick={() => onRestoreHistoryWeek(historyWeek)}
                      className="btn btn-secondary btn-sm"
                    >
                      恢复
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </>
      )}

      {showSwapModal && swapSource && (
        <div className="modal-overlay" onClick={() => setShowSwapModal(false)}>
          <div className="modal fade-in" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h3 className="modal-title">🔄 调班</h3>
              <button className="modal-close" onClick={() => setShowSwapModal(false)}>
                ✕
              </button>
            </div>
            <div className="modal-body">
              <div className="form-group">
                <label className="form-label">选择替换成员</label>
                <select
                  value={swapTargetMemberId}
                  onChange={(e) => setSwapTargetMemberId(e.target.value)}
                  className="select"
                  style={{ width: '100%' }}
                >
                  <option value="">请选择成员...</option>
                  {members
                    .filter(m => m.id !== schedule[swapSource.dayIndex]?.tasks.find(t => t.id === swapSource.taskId)?.memberId)
                    .map(member => (
                      <option key={member.id} value={member.id}>
                        {member.name}
                      </option>
                    ))}
                </select>
              </div>
              <p style={{ fontSize: '0.8125rem', color: 'var(--text-secondary)', marginTop: '8px' }}>
                将任务调换给选中的成员
              </p>
            </div>
            <div className="modal-footer">
              <button 
                onClick={() => setShowSwapModal(false)} 
                className="btn btn-secondary"
              >
                取消
              </button>
              <button 
                onClick={handleSwapTask} 
                className="btn btn-primary"
                disabled={!swapTargetMemberId}
              >
                确认调换
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
