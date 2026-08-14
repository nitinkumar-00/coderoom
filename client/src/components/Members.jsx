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
    <div className="h-full flex flex-col bg-slate-900 border-r border-slate-700 select-none">
      {/* Sidebar Header */}
      <div className="p-3.5 border-b border-slate-700 flex items-center justify-between bg-slate-850">
        <div className="flex items-center gap-2 text-slate-200 font-semibold text-sm">
          <Users className="w-4 h-4 text-indigo-400" />
          <span>Members</span>
        </div>
        <span className="text-xs font-medium text-slate-400 bg-slate-800 px-2 py-0.5 rounded border border-slate-700">
          {onlineCount} / {members.length} Online
        </span>
      </div>

      {/* Members List */}
      <div className="flex-1 overflow-y-auto p-3 space-y-2">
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
