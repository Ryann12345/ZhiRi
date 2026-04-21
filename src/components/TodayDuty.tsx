import React from 'react';
import { DaySchedule, DAYS_OF_WEEK } from '../types';

interface TodayDutyProps {
  schedule: DaySchedule[];
  onToggleTaskComplete: (dayIndex: number, taskId: string) => void;
}

export const TodayDuty: React.FC<TodayDutyProps> = ({
  schedule,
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

  return (
    <div className="card card-highlight">
      <div className="card-header">
        <h2 className="card-title">今日值日</h2>
        <div className="today-info">
          <span className="today-date">{dateString}</span>
          <span className="today-name">{todayName}</span>
        </div>
      </div>

      {!hasTasks ? (
        <div className="empty-state">
          <p>今日暂无值日安排</p>
        </div>
      ) : (
        <>
          <div className="progress-info">
            <span>已完成: {completedCount}/{totalCount}</span>
            <div className="progress-bar">
              <div 
                className="progress-fill" 
                style={{ width: `${totalCount > 0 ? (completedCount / totalCount) * 100 : 0}%` }}
              ></div>
            </div>
          </div>
          
          <ul className="today-task-list">
            {todaySchedule.tasks.map((task) => (
              <li 
                key={task.id} 
                className={`today-task-item ${task.completed ? 'task-completed' : ''}`}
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
                  <span className="task-name">{task.task}</span>
                </div>
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  );
};
