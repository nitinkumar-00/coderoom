import React from 'react';
import { Shield, Edit3, Eye, UserX } from 'lucide-react';

export default function MemberItem({
  member,
  isOwner,
  currentUserId,
  onPermissionChange,
  onRemoveMember
}) {
  const isMe = member.userId === currentUserId;
  const isMemberOwner = member.permission === 'OWNER';

  const getPermissionBadge = (perm) => {
    switch (perm) {
      case 'OWNER':
        return (
          <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-amber-300 bg-amber-950/60 border border-amber-800/60 px-1.5 py-0.2 rounded">
            <Shield className="w-2.5 h-2.5" /> Owner
          </span>
        );
      case 'EDIT':
        return (
          <span className="inline-flex items-center gap-1 text-[10px] font-medium text-emerald-300 bg-emerald-950/60 border border-emerald-800/60 px-1.5 py-0.2 rounded">
            <Edit3 className="w-2.5 h-2.5" /> Can Edit
          </span>
        );
      case 'VIEW':
        return (
          <span className="inline-flex items-center gap-1 text-[10px] font-medium text-slate-400 bg-[#1e1e1e] border border-[#3c3c3c] px-1.5 py-0.2 rounded">
            <Eye className="w-2.5 h-2.5" /> View Only
          </span>
        );
      default:
        return null;
    }
  };

  return (
    <div className="flex items-center justify-between p-2 rounded bg-[#1e1e1e] border border-[#3c3c3c] hover:border-slate-600 transition-colors">
      <div className="flex items-center gap-2 min-w-0">
        {/* Status Dot */}
        <span
          className={`w-2 h-2 rounded-full flex-shrink-0 ${
            member.isOnline ? 'bg-emerald-500' : 'bg-slate-600'
          }`}
          title={member.isOnline ? 'Online' : 'Offline'}
        />

        <div className="min-w-0">
          <div className="flex items-center gap-1">
            <span className="text-xs font-medium text-slate-200 truncate">
              {member.name}
            </span>
            {isMe && (
              <span className="text-[9px] bg-[#3c3c3c] text-slate-300 font-semibold px-1 rounded">
                You
              </span>
            )}
          </div>
          <div className="mt-0.5">
            {getPermissionBadge(member.permission)}
          </div>
        </div>
      </div>

      {/* Owner controls */}
      {isOwner && !isMemberOwner && !isMe && (
        <div className="flex items-center gap-1 ml-1">
          <select
            value={member.permission}
            onChange={(e) => onPermissionChange(member.userId, e.target.value)}
            className="bg-[#2d2d2d] border border-[#3c3c3c] text-slate-200 text-[11px] rounded px-1.5 py-0.5 focus:outline-none cursor-pointer"
          >
            <option value="EDIT">Can Edit</option>
            <option value="VIEW">View Only</option>
          </select>

          <button
            onClick={() => onRemoveMember(member.userId)}
            title="Remove member"
            className="p-1 text-slate-400 hover:text-red-400 hover:bg-[#3c3c3c] rounded transition-colors"
          >
            <UserX className="w-3.5 h-3.5" />
          </button>
        </div>
      )}
    </div>
  );
}
