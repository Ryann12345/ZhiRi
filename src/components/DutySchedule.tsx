import React, { useState } from 'react';
import { Member, DaySchedule, DAYS_OF_WEEK, createDutyTask, DEFAULT_TASKS } from '../types';

interface DutyScheduleProps {
  schedule: DaySchedule[];
  members: Member[];
  onUpdateSchedule: (schedule: DaySchedule[]) => void;
  onGenerateSchedule: () => void;
  onToggleTaskComplete: (dayIndex: number, taskId: string) => void;
}

export const DutySchedule: React.FC<DutyScheduleProps> = ({
  schedule,
  members,
  onUpdateSchedule,
  onGenerateSchedule,
  onToggleTaskComplete
}) => {
  const [editingDay, setEditingDay] = useState<number | null>(null);
  const [editingTaskId, setEditingTaskId] = useState<string | null>(null);
  const [selectedMemberId, setSelectedMemberId] = useState<string>('');
  const [selectedTaskName, setSelectedTaskName] = useState<string>('');

  const hasMembers = members.length > 0;

  const handleStartEdit = (dayIndex: number, taskId: string, memberId: string, taskName: string) => {
    setEditingDay(dayIndex);
    setEditingTaskId(taskId);
    setSelectedMemberId(memberId);
    setSelectedTaskName(taskName);
  };

  const handleSaveEdit = (dayIndex: number, taskId: string) => {
    const newSchedule = schedule.map((day, idx) => {
      if (idx !== dayIndex) return day;
      
      const member = members.find(m => m.id === selectedMemberId);
      
      return {
        ...day,
        tasks: day.tasks.map(task => {
          if (task.id !== taskId) return task;
          return {
            ...task,
            memberId: selectedMemberId,
            memberName: member?.name || '',
            task: selectedTaskName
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
    const newTask = createDutyTask(member.id, member.name, DEFAULT_TASKS[0]);
    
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

  const hasSchedule = schedule.some(day => day.tasks.length > 0);

  return (
    <div className="card">
      <div className="card-header">
        <h2 className="card-title">一周值日安排</h2>
        <button 
          onClick={onGenerateSchedule}
          disabled={!hasMembers}
          className="btn btn-primary"
        >
          自动排班
        </button>
      </div>

      {!hasSchedule ? (
        <div className="empty-state">
          <p>暂无值日安排</p>
          <p className="empty-state-hint">
            {hasMembers 
              ? '点击"自动排班"按钮生成值日安排' 
              : '请先添加宿舍成员'
            }
          </p>
        </div>
      ) : (
        <div className="schedule-grid">
          {schedule.map((day, dayIndex) => (
            <div key={dayIndex} className="day-card">
              <div className="day-header">
                <h3 className="day-name">{DAYS_OF_WEEK[dayIndex]}</h3>
                <button 
                  onClick={() => handleAddTask(dayIndex)}
                  disabled={!hasMembers}
                  className="btn btn-secondary btn-sm"
                >
                  + 添加任务
                </button>
              </div>
              
              {day.tasks.length === 0 ? (
                <div className="empty-day">
                  <p>暂无任务</p>
                </div>
              ) : (
                <ul className="task-list">
                  {day.tasks.map((task) => (
                    <li 
                      key={task.id} 
                      className={`task-item ${task.completed ? 'task-completed' : ''}`}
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
                          <input
                            type="text"
                            value={selectedTaskName}
                            onChange={(e) => setSelectedTaskName(e.target.value)}
                            placeholder="任务名称"
                            className="input"
                          />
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
                            <span className="task-name">{task.task}</span>
                          </div>
                          <div className="task-actions">
                            <button
                              onClick={() => handleStartEdit(dayIndex, task.id, task.memberId, task.task)}
                              className="btn btn-secondary btn-sm"
                            >
                              编辑
                            </button>
                            <button
                              onClick={() => handleRemoveTask(dayIndex, task.id)}
                              className="btn btn-danger btn-sm"
                            >
                              删除
                            </button>
                          </div>
                        </>
                      )}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
