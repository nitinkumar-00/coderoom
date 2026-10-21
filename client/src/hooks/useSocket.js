import { useEffect, useRef, useState } from 'react';
import { getSocket, initSocket } from '../services/socket';

export const useSocket = (roomId, userId, userName) => {
  const socketRef = useRef(null);
  const [isConnected, setIsConnected] = useState(false);
  const [roomState, setRoomState] = useState(null);
  const [members, setMembers] = useState([]);
  const [messages, setMessages] = useState([]);
  const [currentCode, setCurrentCode] = useState('');
  const [language, setLanguage] = useState('javascript');
  const [permission, setPermission] = useState('EDIT');
  const [toastMessage, setToastMessage] = useState(null);
  const [isRemoved, setIsRemoved] = useState(false);

  // Execution Output state
  const [output, setOutput] = useState(null);
  const [isRunning, setIsRunning] = useState(false);
  const [isConsoleOpen, setIsConsoleOpen] = useState(false);
  const [ranBy, setRanBy] = useState(null);

  const showToast = (msg, type = 'info') => {
    setToastMessage({ msg, type, id: Date.now() });
    setTimeout(() => {
      setToastMessage(null);
    }, 4000);
  };

  useEffect(() => {
    if (!roomId || !userId || !userName) {
      setIsConnected(false);
      return;
    }

    const socket = initSocket();
    socketRef.current = socket;

    if (!socket.connected) {
      socket.connect();
    }

    const onConnect = () => {
      setIsConnected(true);
      socket.emit('join-room', { roomId, userId, name: userName });
    };

    const onDisconnect = () => {
      setIsConnected(false);
    };

    const onRoomState = (data) => {
      setRoomState(data);
      setCurrentCode(data.code || '');
      setLanguage(data.language || 'javascript');
      setPermission(data.permission || 'EDIT');
      setMembers(data.members || []);
    };

    const onUsersUpdate = (data) => {
      setMembers(data.members || []);
      const me = (data.members || []).find(m => m.userId === userId);
      if (me) {
        setPermission(me.permission);
      }
    };

    const onCodeUpdate = ({ code }) => {
      setCurrentCode(code);
    };

    const onCodeClear = () => {
      setCurrentCode('');
      showToast('Editor code cleared', 'info');
    };

    const onLanguageUpdate = ({ language: newLang }) => {
      setLanguage(newLang);
      showToast(`Language changed to ${newLang.toUpperCase()}`, 'info');
    };

    const onPermissionUpdated = ({ targetUserId, newPermission, members: updatedMembers }) => {
      setMembers(updatedMembers);
      if (targetUserId === userId) {
        setPermission(newPermission);
        showToast(`Your permission changed to ${newPermission}`, newPermission === 'VIEW' ? 'warning' : 'success');
      }
    };

    const onReceiveMessage = (msg) => {
      setMessages(prev => [...prev, msg]);
    };

    const onUserJoined = ({ name }) => {
      showToast(`${name} joined the room`, 'success');
    };

    const onUserLeft = ({ name }) => {
      showToast(`${name} left the room`, 'info');
    };

    const onMemberRemoved = ({ message }) => {
      setIsRemoved(true);
      showToast(message || 'You have been removed from this room', 'error');
    };

    const onCodeRunning = ({ ranBy: runner }) => {
      setIsRunning(true);
      setIsConsoleOpen(true);
      setRanBy(runner);
    };

    const onCodeExecuted = ({ ranBy: runner, result }) => {
      setIsRunning(false);
      setOutput(result);
      setIsConsoleOpen(true);
      setRanBy(runner);
    };

    const onErrorEvent = ({ message }) => {
      showToast(message, 'error');
    };

    const onPermissionError = ({ message }) => {
      showToast(message, 'error');
    };

    socket.on('connect', onConnect);
    socket.on('disconnect', onDisconnect);
    socket.on('room-state', onRoomState);
    socket.on('users-update', onUsersUpdate);
    socket.on('code-update', onCodeUpdate);
    socket.on('code-clear', onCodeClear);
    socket.on('language-update', onLanguageUpdate);
    socket.on('permission-updated', onPermissionUpdated);
    socket.on('receive-message', onReceiveMessage);
    socket.on('user-joined', onUserJoined);
    socket.on('user-left', onUserLeft);
    socket.on('member-removed', onMemberRemoved);
    socket.on('code-running', onCodeRunning);
    socket.on('code-executed', onCodeExecuted);
    socket.on('error-event', onErrorEvent);
    socket.on('permission-error', onPermissionError);

    if (socket.connected) {
      onConnect();
    }

    return () => {
      socket.off('connect', onConnect);
      socket.off('disconnect', onDisconnect);
      socket.off('room-state', onRoomState);
      socket.off('users-update', onUsersUpdate);
      socket.off('code-update', onCodeUpdate);
      socket.off('code-clear', onCodeClear);
      socket.off('language-update', onLanguageUpdate);
      socket.off('permission-updated', onPermissionUpdated);
      socket.off('receive-message', onReceiveMessage);
      socket.off('user-joined', onUserJoined);
      socket.off('user-left', onUserLeft);
      socket.off('member-removed', onMemberRemoved);
      socket.off('code-running', onCodeRunning);
      socket.off('code-executed', onCodeExecuted);
      socket.off('error-event', onErrorEvent);
      socket.off('permission-error', onPermissionError);
      
      socket.emit('leave-room', { roomId });
    };
  }, [roomId, userId, userName]);

  const emitCodeChange = (newCode) => {
    setCurrentCode(newCode);
    if (socketRef.current) {
      socketRef.current.emit('code-change', { roomId, code: newCode });
    }
  };

  const emitClearCode = () => {
    if (socketRef.current) {
      socketRef.current.emit('code-clear', { roomId });
    }
  };

  const emitLanguageChange = (newLang) => {
    setLanguage(newLang);
    if (socketRef.current) {
      socketRef.current.emit('language-change', { roomId, language: newLang });
    }
  };

  const emitPermissionChange = (targetUserId, newPermission) => {
    if (socketRef.current) {
      socketRef.current.emit('permission-change', { roomId, targetUserId, newPermission });
    }
  };

  const emitRemoveMember = (targetUserId) => {
    if (socketRef.current) {
      socketRef.current.emit('remove-member', { roomId, targetUserId });
    }
  };

  const emitSendMessage = (messageText) => {
    if (socketRef.current && messageText.trim()) {
      socketRef.current.emit('send-message', { roomId, message: messageText });
    }
  };

  const emitRunCode = () => {
    if (socketRef.current) {
      setIsRunning(true);
      setIsConsoleOpen(true);
      socketRef.current.emit('run-code', { roomId, code: currentCode, language });
    }
  };

  const clearOutput = () => {
    setOutput(null);
  };

  const toggleConsole = () => {
    setIsConsoleOpen(prev => !prev);
  };

  return {
    socket: socketRef.current,
    isConnected,
    roomState,
    members,
    messages,
    currentCode,
    language,
    permission,
    toastMessage,
    isRemoved,
    output,
    isRunning,
    isConsoleOpen,
    ranBy,
    showToast,
    emitCodeChange,
    emitClearCode,
    emitLanguageChange,
    emitPermissionChange,
    emitRemoveMember,
    emitSendMessage,
    emitRunCode,
    clearOutput,
    toggleConsole
  };
};
