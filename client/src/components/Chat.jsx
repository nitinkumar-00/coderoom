import React, { useState, useRef, useEffect } from 'react';
import { MessageSquare, Send } from 'lucide-react';

export default function Chat({ messages, onSendMessage, currentUserId }) {
  const [text, setText] = useState('');
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (text.trim()) {
      onSendMessage(text);
      setText('');
    }
  };

  return (
    <div className="h-full flex flex-col bg-[#252526] border-l border-[#3c3c3c]">
      {/* Chat Header */}
      <div className="p-3 border-b border-[#3c3c3c] flex items-center justify-between bg-[#2d2d2d] select-none">
        <div className="flex items-center gap-2 text-slate-200 font-semibold text-xs uppercase tracking-wider">
          <MessageSquare className="w-3.5 h-3.5 text-slate-400" />
          <span>Room Chat</span>
        </div>
        <span className="text-[10px] text-emerald-400 font-mono">Live</span>
      </div>

      {/* Messages List */}
      <div className="flex-1 overflow-y-auto p-2.5 space-y-2">
        {messages.length === 0 ? (
          <div className="text-center py-8 text-slate-500 text-xs">
            No chat messages yet.
          </div>
        ) : (
          messages.map((msg, index) => {
            if (msg.isSystem) {
              return (
                <div key={msg.id || index} className="text-center my-1.5">
                  <span className="inline-block text-[10px] text-slate-400 bg-[#1e1e1e] px-2 py-0.5 rounded border border-[#3c3c3c] font-mono">
                    {msg.message}
                  </span>
                </div>
              );
            }

            const isMe = msg.senderId === currentUserId;

            return (
              <div
                key={msg.id || index}
                className={`flex flex-col ${isMe ? 'items-end' : 'items-start'}`}
              >
                <div className="flex items-center gap-1 mb-0.5 px-0.5">
                  <span className="text-[10px] font-semibold text-slate-400">
                    {isMe ? 'You' : msg.senderName}
                  </span>
                </div>
                <div
                  className={`max-w-[88%] px-2.5 py-1.5 rounded text-xs leading-relaxed break-words ${
                    isMe
                      ? 'bg-emerald-700 text-white rounded-br-none'
                      : 'bg-[#1e1e1e] text-slate-200 border border-[#3c3c3c] rounded-bl-none'
                  }`}
                >
                  {msg.message}
                </div>
              </div>
            );
          })
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input Form */}
      <form onSubmit={handleSubmit} className="p-2 border-t border-[#3c3c3c] bg-[#2d2d2d] flex items-center gap-1.5">
        <input
          type="text"
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Send a message..."
          className="flex-1 bg-[#1e1e1e] border border-[#3c3c3c] text-slate-200 text-xs px-2.5 py-1.5 rounded focus:outline-none focus:border-emerald-500 transition-colors"
        />
        <button
          type="submit"
          disabled={!text.trim()}
          className={`p-1.5 rounded transition-colors ${
            text.trim()
              ? 'bg-emerald-600 hover:bg-emerald-500 text-white'
              : 'bg-[#1e1e1e] text-slate-600 cursor-not-allowed border border-[#3c3c3c]'
          }`}
        >
          <Send className="w-3.5 h-3.5" />
        </button>
      </form>
    </div>
  );
}
