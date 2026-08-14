import React from 'react';
import { Users } from 'lucide-react';
import MemberItem from './MemberItem';

export default function Members({
  members,
  currentUserId,
  isOwner,
  onPermissionChange,
  onRemoveMember
}) {
  const onlineCount = members.filter(m => m.isOnline).length;

  return (
    <div className="h-full flex flex-col bg-[#252526] border-r border-[#3c3c3c] select-none">
      {/* Sidebar Header */}
      <div className="p-3 border-b border-[#3c3c3c] flex items-center justify-between bg-[#2d2d2d]">
        <div className="flex items-center gap-2 text-slate-200 font-semibold text-xs uppercase tracking-wider">
          <Users className="w-3.5 h-3.5 text-slate-400" />
          <span>Members ({members.length})</span>
        </div>
        <span className="text-[11px] font-mono text-slate-400 bg-[#1e1e1e] px-2 py-0.5 rounded border border-[#3c3c3c]">
          {onlineCount} online
        </span>
      </div>

      {/* Members List */}
      <div className="flex-1 overflow-y-auto p-2 space-y-1.5">
        {members.length === 0 ? (
          <div className="text-center py-6 text-slate-500 text-xs">
            No members in room
          </div>
        ) : (
          members.map((member) => (
            <MemberItem
              key={member.userId}
              member={member}
              isOwner={isOwner}
              currentUserId={currentUserId}
              onPermissionChange={onPermissionChange}
              onRemoveMember={onRemoveMember}
            />
          ))
        )}
      </div>
    </div>
  );
}
