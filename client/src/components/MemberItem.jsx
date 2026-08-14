import React from 'react';
import { Shield, ShieldAlert, Eye, Edit3, UserX, ChevronDown } from 'lucide-react';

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
          <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-amber-400 bg-amber-950/50 border border-amber-800/60 px-2 py-0.5 rounded">
            <Shield className="w-3 h-3" /> Owner
          </span>
        );
      case 'EDIT':
        return (
          <span className="inline-flex items-center gap-1 text-[11px] font-medium text-emerald-400 bg-emerald-950/50 border border-emerald-800/60 px-2 py-0.5 rounded">
            <Edit3 className="w-3 h-3" /> Can Edit
          </span>
        );
      case 'VIEW':
        return (
          <span className="inline-flex items-center gap-1 text-[11px] font-medium text-slate-400 bg-slate-800 border border-slate-700 px-2 py-0.5 rounded">
            <Eye className="w-3 h-3" /> View Only
          </span>
        );
      default:
        return null;
    }
  };

  return (
    <div className="flex items-center justify-between p-2.5 rounded bg-slate-800/60 border border-slate-700/60 hover:border-slate-700 transition-colors">
      <div className="flex items-center gap-2.5 min-w-0">
        {/* Status Dot */}
        <span
          className={`w-2.5 h-2.5 rounded-full flex-shrink-0 ${
            member.isOnline ? 'bg-emerald-500 shadow-sm shadow-emerald-500/50' : 'bg-slate-600'
          }`}
          title={member.isOnline ? 'Online' : 'Offline'}
        />

        <div className="min-w-0">
          <div className="flex items-center gap-1.5">
            <span className="text-sm font-medium text-slate-200 truncate">
              {member.name}
            </span>
            {isMe && (
              <span className="text-[10px] bg-slate-700 text-slate-300 font-semibold px-1.5 py-0.2 rounded">
                You
              </span>
            )}
          </div>
          <div className="mt-0.5">
            {getPermissionBadge(member.permission)}
          </div>
        </div>
      </div>

      {/* Owner controls for managing other members */}
      {isOwner && !isMemberOwner && !isMe && (
        <div className="flex items-center gap-1.5 ml-2">
          {/* Permission Dropdown */}
          <select
            value={member.permission}
            onChange={(e) => onPermissionChange(member.userId, e.target.value)}
            className="bg-slate-900 border border-slate-700 text-slate-200 text-xs rounded px-2 py-1 focus:outline-none focus:border-slate-500 cursor-pointer"
          >
            <option value="EDIT">Can Edit</option>
            <option value="VIEW">View Only</option>
          </select>

          {/* Remove Member Button */}
          <button
            onClick={() => onRemoveMember(member.userId)}
            title="Remove member from room"
            className="p-1 text-slate-400 hover:text-red-400 hover:bg-slate-700/80 rounded transition-colors"
          >
            <UserX className="w-4 h-4" />
          </button>
        </div>
      )}
    </div>
  );
}
