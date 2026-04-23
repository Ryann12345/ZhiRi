import React, { useState } from 'react';
import { Member, createMember, LeaveRecord, DAYS_OF_WEEK, createLeaveRecord } from '../types';

interface MemberManagementProps {
  members: Member[];
  leaveRecords: LeaveRecord[];
  currentWeekStartDate: string;
  onAddMember: (member: Member) => void;
  onEditMember: (id: string, name: string) => void;
  onDeleteMember: (id: string) => void;
  onAddLeave: (record: LeaveRecord) => void;
  onRemoveLeave: (leaveId: string) => void;
}

export const MemberManagement: React.FC<MemberManagementProps> = ({
  members,
  leaveRecords,
  currentWeekStartDate,
  onAddMember,
  onEditMember,
  onDeleteMember,
  onAddLeave,
  onRemoveLeave
}) => {
  const [newMemberName, setNewMemberName] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingName, setEditingName] = useState('');
  const [showLeaveModal, setShowLeaveModal] = useState(false);
  const [selectedMemberId, setSelectedMemberId] = useState<string>('');
  const [leaveStartDay, setLeaveStartDay] = useState<number>(0);
  const [leaveEndDay, setLeaveEndDay] = useState<number>(0);
  const [leaveReason, setLeaveReason] = useState('');

  const handleAddMember = (e: React.FormEvent) => {
    e.preventDefault();
    if (newMemberName.trim()) {
      onAddMember(createMember(newMemberName.trim()));
      setNewMemberName('');
    }
  };

  const handleStartEdit = (member: Member) => {
    setEditingId(member.id);
    setEditingName(member.name);
  };

  const handleSaveEdit = () => {
    if (editingId && editingName.trim()) {
      onEditMember(editingId, editingName.trim());
      setEditingId(null);
      setEditingName('');
    }
  };

  const handleCancelEdit = () => {
    setEditingId(null);
    setEditingName('');
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleSaveEdit();
    } else if (e.key === 'Escape') {
      handleCancelEdit();
    }
  };

  const openLeaveModal = (memberId: string) => {
    setSelectedMemberId(memberId);
    setLeaveStartDay(0);
    setLeaveEndDay(0);
    setLeaveReason('');
    setShowLeaveModal(true);
  };

  const handleAddLeave = () => {
    if (selectedMemberId) {
      const record = createLeaveRecord(
        selectedMemberId,
        leaveStartDay,
        leaveEndDay,
        leaveReason || '请假',
        currentWeekStartDate
      );
      onAddLeave(record);
      setShowLeaveModal(false);
    }
  };

  const getMemberLeaveInfo = (memberId: string) => {
    return leaveRecords.filter(
      r => r.memberId === memberId && r.weekStartDate === currentWeekStartDate
    );
  };

  const isMemberOnLeaveToday = (memberId: string) => {
    const today = new Date();
    const dayOfWeek = today.getDay();
    const todayIndex = dayOfWeek === 0 ? 6 : dayOfWeek - 1;
    
    const leaves = getMemberLeaveInfo(memberId);
    return leaves.some(
      r => todayIndex >= r.startDayOfWeek && todayIndex <= r.endDayOfWeek
    );
  };

  const getMemberAvatar = (name: string) => {
    return name.charAt(0).toUpperCase();
  };

  const currentWeekLeaves = leaveRecords.filter(
    r => r.weekStartDate === currentWeekStartDate
  );

  return (
    <div className="card fade-in">
      <div className="card-header">
        <h2 className="card-title">
          <span>👥</span>
          宿舍成员管理
        </h2>
        <span className="badge badge-info">
          {members.length} 位成员
        </span>
      </div>
      
      <form onSubmit={handleAddMember} className="add-member-form">
        <input
          type="text"
          value={newMemberName}
          onChange={(e) => setNewMemberName(e.target.value)}
          placeholder="输入成员姓名"
          className="input"
        />
        <button type="submit" className="btn btn-primary">
          <span>+</span> 添加
        </button>
      </form>

      {members.length === 0 ? (
        <div className="empty-state">
          <p>👤 暂无宿舍成员</p>
          <p className="empty-state-hint">在上方输入姓名添加成员</p>
        </div>
      ) : (
        <ul className="member-list">
          {members.map((member) => {
            const memberLeaves = getMemberLeaveInfo(member.id);
            const isOnLeaveToday = isMemberOnLeaveToday(member.id);
            
            return (
              <li key={member.id} className="member-item">
                <div className="member-avatar">
                  {getMemberAvatar(member.name)}
                </div>
                
                {editingId === member.id ? (
                  <div className="edit-form">
                    <input
                      type="text"
                      value={editingName}
                      onChange={(e) => setEditingName(e.target.value)}
                      onKeyDown={handleKeyPress}
                      className="input"
                      autoFocus
                    />
                    <button onClick={handleSaveEdit} className="btn btn-primary btn-sm">
                      保存
                    </button>
                    <button onClick={handleCancelEdit} className="btn btn-secondary btn-sm">
                      取消
                    </button>
                  </div>
                ) : (
                  <>
                    <div className="member-info">
                      <div style={{ display: 'flex', alignItems: 'center' }}>
                        <span className="member-name">{member.name}</span>
                        {isOnLeaveToday && (
                          <span className="leave-badge">⚡ 今日请假</span>
                        )}
                      </div>
                      {memberLeaves.length > 0 && (
                        <div className="member-status leave">
                          本周请假: {memberLeaves.map(l => 
                            `${DAYS_OF_WEEK[l.startDayOfWeek]}${l.startDayOfWeek !== l.endDayOfWeek ? `-${DAYS_OF_WEEK[l.endDayOfWeek]}` : ''}`
                          ).join(', ')}
                        </div>
                      )}
                    </div>
                    <div className="member-actions">
                      <button 
                        onClick={() => openLeaveModal(member.id)}
                        className="btn btn-warning btn-sm"
                        title="请假登记"
                      >
                        请假
                      </button>
                      <button 
                        onClick={() => handleStartEdit(member)} 
                        className="btn btn-secondary btn-sm"
                      >
                        编辑
                      </button>
                      <button 
                        onClick={() => onDeleteMember(member.id)} 
                        className="btn btn-danger btn-sm"
                      >
                        删除
                      </button>
                    </div>
                  </>
                )}
              </li>
            );
          })}
        </ul>
      )}

      {currentWeekLeaves.length > 0 && (
        <>
          <div className="divider"></div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span className="text-muted" style={{ fontSize: '0.75rem' }}>
              本周已有请假记录
            </span>
            <div style={{ display: 'flex', gap: '4px', flexWrap: 'wrap' }}>
              {currentWeekLeaves.map(leave => {
                const member = members.find(m => m.id === leave.memberId);
                return (
                  <span 
                    key={leave.id} 
                    className="badge badge-warning"
                    style={{ fontSize: '0.6875rem' }}
                  >
                    {member?.name}: {DAYS_OF_WEEK[leave.startDayOfWeek]}
                    {leave.startDayOfWeek !== leave.endDayOfWeek ? `-${DAYS_OF_WEEK[leave.endDayOfWeek]}` : ''}
                    <button
                      onClick={() => onRemoveLeave(leave.id)}
                      style={{
                        background: 'none',
                        border: 'none',
                        cursor: 'pointer',
                        padding: '0 0 0 4px',
                        color: 'inherit',
                        fontSize: '0.75rem'
                      }}
                    >
                      ✕
                    </button>
                  </span>
                );
              })}
            </div>
          </div>
        </>
      )}

      {showLeaveModal && (
        <div className="modal-overlay" onClick={() => setShowLeaveModal(false)}>
          <div className="modal fade-in" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h3 className="modal-title">请假登记</h3>
              <button className="modal-close" onClick={() => setShowLeaveModal(false)}>
                ✕
              </button>
            </div>
            <div className="modal-body">
              <div className="form-group">
                <label className="form-label">选择成员</label>
                <select
                  value={selectedMemberId}
                  onChange={(e) => setSelectedMemberId(e.target.value)}
                  className="select"
                  style={{ width: '100%' }}
                >
                  {members.map(member => (
                    <option key={member.id} value={member.id}>
                      {member.name}
                    </option>
                  ))}
                </select>
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label className="form-label">开始日期</label>
                  <select
                    value={leaveStartDay}
                    onChange={(e) => {
                      const val = Number(e.target.value);
                      setLeaveStartDay(val);
                      if (val > leaveEndDay) {
                        setLeaveEndDay(val);
                      }
                    }}
                    className="select"
                    style={{ width: '100%' }}
                  >
                    {DAYS_OF_WEEK.map((day, idx) => (
                      <option key={idx} value={idx}>
                        {day}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">结束日期</label>
                  <select
                    value={leaveEndDay}
                    onChange={(e) => setLeaveEndDay(Number(e.target.value))}
                    className="select"
                    style={{ width: '100%' }}
                  >
                    {DAYS_OF_WEEK.map((day, idx) => (
                      <option key={idx} value={idx}>
                        {day}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              <div className="form-group">
                <label className="form-label">请假原因（可选）</label>
                <input
                  type="text"
                  value={leaveReason}
                  onChange={(e) => setLeaveReason(e.target.value)}
                  placeholder="例如：回家、有事..."
                  className="input"
                />
              </div>
            </div>
            <div className="modal-footer">
              <button 
                onClick={() => setShowLeaveModal(false)} 
                className="btn btn-secondary"
              >
                取消
              </button>
              <button 
                onClick={handleAddLeave} 
                className="btn btn-primary"
              >
                确认请假
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
