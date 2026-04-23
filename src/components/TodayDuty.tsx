import React from 'react';
import { DaySchedule, DAYS_OF_WEEK, TaskTemplate } from '../types';

interface TodayDutyProps {
  schedule: DaySchedule[];
  taskTemplates: TaskTemplate[];
  onToggleTaskComplete: (dayIndex: number, taskId: string) => void;
}

export const TodayDuty: React.FC<TodayDutyProps> = ({
  schedule,
  taskTemplates,
  onToggleTaskComplete
}) => {
  const today = new Date();
  const dayOfWeek = today.getDay();
  const todayIndex = dayOfWeek === 0 ? 6 : dayOfWeek - 1;
  const todaySchedule = schedule[todayIndex];
  
  const todayName = DAYS_OF_WEEK[todayIndex];
  const dateString = today.toLocaleDateString('zh-CN', {
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });

  const hasTasks = todaySchedule?.tasks.length > 0;
  const completedCount = todaySchedule?.tasks.filter(t => t.completed).length || 0;
  const totalCount = todaySchedule?.tasks.length || 0;
  const progressPercent = totalCount > 0 ? (completedCount / totalCount) * 100 : 0;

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

  const isAllCompleted = totalCount > 0 && completedCount === totalCount;

  return (
    <div className="card card-highlight fade-in">
      <div className="card-header">
        <h2 className="card-title">
          <span>📅</span>
          今日值日
        </h2>
        <div className="today-info">
          <span className="today-date">{dateString}</span>
          <span className="today-name">{todayName}</span>
        </div>
      </div>

      {!hasTasks ? (
        <div className="empty-state">
          <p>🎯 今日暂无值日安排</p>
          <p className="empty-state-hint">点击"自动排班"生成值日计划</p>
        </div>
      ) : (
        <>
          <div className="progress-card">
            <div className="progress-summary">
              <span className="progress-label">今日进度</span>
              <span className="progress-value">
                {isAllCompleted ? (
                  <span style={{ color: 'var(--success-color)' }}>✓ 全部完成!</span>
                ) : (
                  <span>{completedCount} / {totalCount} 任务</span>
                )}
              </span>
            </div>
            <div className="progress-bar-container">
              <div 
                className="progress-bar-fill" 
                style={{ width: `${progressPercent}%` }}
              ></div>
            </div>
          </div>
          
          <ul className="today-task-list">
            {todaySchedule.tasks.map((task) => {
              const taskIcon = getTaskIcon(task.task);
              const taskColor = getTaskColor(task.task);
              
              return (
                <li 
                  key={task.id} 
                  className={`today-task-item ${task.completed ? 'task-completed' : ''} fade-in`}
                  style={{
                    borderLeftWidth: '3px',
                    borderLeftStyle: 'solid',
                    borderLeftColor: task.completed ? 'var(--success-color)' : taskColor
                  }}
                >
                  <label className="task-checkbox">
                    <input
                      type="checkbox"
                      checked={task.completed}
                      onChange={() => onToggleTaskComplete(todayIndex, task.id)}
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
                  {task.completed && (
                    <span className="badge badge-success">已完成</span>
                  )}
                </li>
              );
            })}
          </ul>
        </>
      )}
    </div>
  );
};
