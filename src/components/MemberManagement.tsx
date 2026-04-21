import React, { useState } from 'react';
import { Member, createMember } from '../types';

interface MemberManagementProps {
  members: Member[];
  onAddMember: (member: Member) => void;
  onEditMember: (id: string, name: string) => void;
  onDeleteMember: (id: string) => void;
}

export const MemberManagement: React.FC<MemberManagementProps> = ({
  members,
  onAddMember,
  onEditMember,
  onDeleteMember
}) => {
  const [newMemberName, setNewMemberName] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingName, setEditingName] = useState('');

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

  return (
    <div className="card">
      <h2 className="card-title">宿舍成员管理</h2>
      
      <form onSubmit={handleAddMember} className="add-member-form">
        <input
          type="text"
          value={newMemberName}
          onChange={(e) => setNewMemberName(e.target.value)}
          placeholder="输入成员姓名"
          className="input"
        />
        <button type="submit" className="btn btn-primary">
          添加成员
        </button>
      </form>

      {members.length === 0 ? (
        <div className="empty-state">
          <p>暂无宿舍成员，请添加成员</p>
        </div>
      ) : (
        <ul className="member-list">
          {members.map((member) => (
            <li key={member.id} className="member-item">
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
                  <span className="member-name">{member.name}</span>
                  <div className="member-actions">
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
          ))}
        </ul>
      )}
    </div>
  );
};
