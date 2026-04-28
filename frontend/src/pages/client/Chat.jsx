import React, { useEffect, useRef, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { useDispatch, useSelector } from 'react-redux';
import { motion, AnimatePresence } from 'framer-motion';
import { setRooms, setMessages, addMessage, setActiveRoom, markRoomRead } from '../../redux/slices/chatSlice';
import { useSocket } from '../../hooks/useSocket';
import { formatDistanceToNow } from 'date-fns';
import api from '../../services/api';
import toast from 'react-hot-toast';
import { FiSend, FiPaperclip, FiSearch, FiMessageSquare, FiMoreVertical, FiCheck } from 'react-icons/fi';
import './Chat.css';

const Chat = () => {
  const dispatch = useDispatch();
  const { user } = useSelector(s => s.auth);
  const { rooms, messages, activeRoom } = useSelector(s => s.chat);
  const { socket, joinRoom, sendTyping, stopTyping } = useSocket();
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(true);
  const [typing, setTyping] = useState(false);
  const [partnerTyping, setPartnerTyping] = useState(false);
  const [search, setSearch] = useState('');
  const [selectedFile, setSelectedFile] = useState(null);
  const messagesEndRef = useRef(null);
  const typingTimerRef = useRef(null);
  const fileInputRef = useRef(null);

  useEffect(() => {
    const loadRooms = async () => {
      try {
        const res = await api.get('/chat/rooms');
        dispatch(setRooms(res.data.data.rooms));
      } catch { } finally { setLoading(false); }
    };
    loadRooms();
  }, [dispatch]);

  useEffect(() => {
    if (socket) {
      socket.on('user_typing', ({ userId }) => {
        if (userId !== user._id) setPartnerTyping(true);
      });
      socket.on('user_stop_typing', ({ userId }) => {
        if (userId !== user._id) setPartnerTyping(false);
      });
      socket.on('message_sent', (msg) => {
        dispatch(addMessage({ roomId: msg.chatRoomId, message: msg }));
      });
      socket.on('new_message', (msg) => {
        dispatch(addMessage({ roomId: msg.chatRoomId, message: msg }));
      });
    }
    return () => {
      socket?.off('user_typing');
      socket?.off('user_stop_typing');
    };
  }, [socket, dispatch, user._id]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, activeRoom]);

  const handleSelectRoom = async (room) => {
    dispatch(setActiveRoom(room));
    if (!messages[room.chatRoomId]) {
      try {
        const res = await api.get(`/chat/messages/${room.chatRoomId}`);
        dispatch(setMessages({ roomId: room.chatRoomId, messages: res.data.data.messages }));
        dispatch(markRoomRead(room.chatRoomId));
        await api.put(`/chat/messages/${room.chatRoomId}/read`);
      } catch { }
    }
    const otherId = room.participants?.find(p => p._id !== user._id)?._id;
    if (otherId) joinRoom(otherId);
  };

  const handleTyping = (e) => {
    setMessage(e.target.value);
    if (!typing) {
      setTyping(true);
      const otherId = activeRoom?.participants?.find(p => p._id !== user._id)?._id;
      if (otherId) sendTyping(otherId);
    }
    clearTimeout(typingTimerRef.current);
    typingTimerRef.current = setTimeout(() => {
      setTyping(false);
      const otherId = activeRoom?.participants?.find(p => p._id !== user._id)?._id;
      if (otherId) stopTyping(otherId);
    }, 1000);
  };

  const handleSend = async (e) => {
    e.preventDefault();
    if (!message.trim() && !selectedFile) return;
    const otherId = activeRoom?.participants?.find(p => p._id !== user._id)?._id;
    if (!otherId) return;

    try {
      const formData = new FormData();
      formData.append('receiverId', otherId);
      if (message.trim()) formData.append('content', message.trim());
      if (selectedFile) formData.append('file', selectedFile);

      const res = await api.post('/chat/message', formData, { headers: { 'Content-Type': 'multipart/form-data' } });
      dispatch(addMessage({ roomId: res.data.data.message.chatRoomId, message: res.data.data.message }));
      setMessage('');
      setSelectedFile(null);
    } catch { toast.error('Failed to send message'); }
  };

  const activeMessages = messages[activeRoom?.chatRoomId] || [];
  const otherUser = activeRoom?.participants?.find(p => p._id !== user._id);
  const filteredRooms = search ? rooms.filter(r => {
    const other = r.participants?.find(p => p._id !== user._id);
    return other?.name?.toLowerCase().includes(search.toLowerCase());
  }) : rooms;

  return (
    <div className="chat-page">
      <Helmet><title>Messages | WedPerfect</title></Helmet>

      {/* Sidebar */}
      <div className="chat-sidebar">
        <div className="chat-sidebar__header">
          <h2>Messages</h2>
        </div>
        <div className="chat-search">
          <FiSearch className="chat-search__icon" />
          <input type="text" value={search} onChange={e => setSearch(e.target.value)} placeholder="Search conversations..." className="chat-search__input" />
        </div>

        <div className="chat-rooms">
          {loading ? (
            Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="chat-room-item">
                <div className="skeleton" style={{ width: 44, height: 44, borderRadius: '50%', flexShrink: 0 }} />
                <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 6 }}>
                  <div className="skeleton" style={{ height: 14, width: '70%' }} />
                  <div className="skeleton" style={{ height: 12, width: '50%' }} />
                </div>
              </div>
            ))
          ) : filteredRooms.length === 0 ? (
            <div className="chat-empty-rooms">
              <FiMessageSquare style={{ fontSize: '2rem', color: 'var(--text-muted)' }} />
              <p>No conversations yet</p>
            </div>
          ) : (
            filteredRooms.map(room => {
              const other = room.participants?.find(p => p._id !== user._id);
              const isActive = activeRoom?.chatRoomId === room.chatRoomId;
              return (
                <div key={room.chatRoomId} className={`chat-room-item ${isActive ? 'active' : ''}`} onClick={() => handleSelectRoom(room)}>
                  <div className="chat-room-avatar">
                    {other?.profileImage
                      ? <img src={other.profileImage} alt={other.name} />
                      : <span>{other?.name?.charAt(0)}</span>
                    }
                    <div className="chat-online-dot" />
                  </div>
                  <div className="chat-room-info">
                    <div className="flex justify-between">
                      <strong className="chat-room-name">{other?.name || 'Unknown'}</strong>
                      {room.lastMessage?.createdAt && (
                        <span className="chat-room-time">{formatDistanceToNow(new Date(room.lastMessage.createdAt), { addSuffix: false })}</span>
                      )}
                    </div>
                    <div className="flex justify-between items-center">
                      <p className="chat-room-last">{room.lastMessage?.content?.slice(0, 35) || 'No messages yet'}</p>
                      {room.unreadCount > 0 && <span className="chat-unread-badge">{room.unreadCount}</span>}
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* Message Area */}
      <div className="chat-main">
        {!activeRoom ? (
          <div className="chat-placeholder">
            <FiMessageSquare style={{ fontSize: '4rem', color: 'var(--border)', marginBottom: 16 }} />
            <h3>Select a conversation</h3>
            <p>Choose a conversation from the left to start messaging</p>
          </div>
        ) : (
          <>
            {/* Chat Header */}
            <div className="chat-main__header">
              <div className="flex items-center gap-3">
                <div className="chat-room-avatar" style={{ width: 40, height: 40 }}>
                  {otherUser?.profileImage
                    ? <img src={otherUser.profileImage} alt={otherUser.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                    : <span>{otherUser?.name?.charAt(0)}</span>
                  }
                  <div className="chat-online-dot" />
                </div>
                <div>
                  <strong>{otherUser?.name}</strong>
                  <p style={{ fontSize: '0.78rem', color: 'var(--success)' }}>Online</p>
                </div>
              </div>
              <button className="btn btn-ghost btn-icon"><FiMoreVertical /></button>
            </div>

            {/* Messages */}
            <div className="chat-messages">
              <AnimatePresence>
                {activeMessages.map((msg, i) => {
                  const isMe = msg.senderId?._id === user._id || msg.senderId === user._id;
                  return (
                    <motion.div key={msg._id || i} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
                      className={`chat-message ${isMe ? 'mine' : 'theirs'}`}>
                      {msg.contentType === 'image' && msg.fileUrl ? (
                        <img src={msg.fileUrl} alt="attachment" className="chat-message-image" />
                      ) : (
                        <div className="chat-bubble">
                          <p>{msg.content}</p>
                        </div>
                      )}
                      <div className={`chat-message-meta ${isMe ? 'mine' : ''}`}>
                        {msg.createdAt && formatDistanceToNow(new Date(msg.createdAt), { addSuffix: true })}
                        {isMe && <FiCheck style={{ color: msg.isRead ? '#10b981' : 'inherit', fontSize: '0.7rem' }} />}
                      </div>
                    </motion.div>
                  );
                })}
                {partnerTyping && (
                  <div className="chat-message theirs">
                    <div className="chat-bubble typing-bubble">
                      <span /><span /><span />
                    </div>
                  </div>
                )}
              </AnimatePresence>
              <div ref={messagesEndRef} />
            </div>

            {/* Input */}
            {selectedFile && (
              <div className="chat-file-preview">
                📎 {selectedFile.name}
                <button onClick={() => setSelectedFile(null)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--error)' }}>×</button>
              </div>
            )}
            <form className="chat-input-area" onSubmit={handleSend}>
              <input ref={fileInputRef} type="file" accept="image/*,application/pdf" style={{ display: 'none' }}
                onChange={e => setSelectedFile(e.target.files[0])} />
              <button type="button" className="btn btn-ghost btn-icon" onClick={() => fileInputRef.current.click()}>
                <FiPaperclip />
              </button>
              <input
                type="text"
                value={message}
                onChange={handleTyping}
                placeholder="Type a message..."
                className="chat-input"
                onKeyPress={e => e.key === 'Enter' && !e.shiftKey && handleSend(e)}
              />
              <button type="submit" className="btn btn-primary btn-icon" disabled={!message.trim() && !selectedFile}>
                <FiSend />
              </button>
            </form>
          </>
        )}
      </div>
    </div>
  );
};

export default Chat;
