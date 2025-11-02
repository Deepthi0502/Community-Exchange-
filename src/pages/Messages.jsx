import { useState, useEffect, useRef } from 'react';
import { Search, Send, Image as ImageIcon, Smile, Eye, EyeOff } from 'lucide-react';
import { getChats, addChatMessage, getUsers, getCurrentUser } from '../lib/storage';
import { VerifiedBadge } from '../components/VerifiedBadge';
import { useToast } from '../contexts/ToastContext';

export const Messages = () => {
  const [chats, setChats] = useState([]);
  const [selectedChat, setSelectedChat] = useState(null);
  const [message, setMessage] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [anonymousMode, setAnonymousMode] = useState(false);
  const messagesEndRef = useRef(null);
  const { showToast } = useToast();
  const users = getUsers();
  const currentUser = getCurrentUser();
  const user = users.find(u => u.id === currentUser?.id || u.email === currentUser);

  useEffect(() => {
    loadChats();
  }, []);

  useEffect(() => {
    scrollToBottom();
  }, [selectedChat]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const loadChats = () => {
    const allChats = getChats();
    const userChats = allChats.filter(chat => 
      chat.participants.includes(user?.id) && chat.messages.length > 0
    );
    setChats(userChats);
    if (userChats.length > 0 && !selectedChat) {
      setSelectedChat(userChats[0]);
    }
  };

  const handleSendMessage = () => {
    if (!message.trim() || !selectedChat) return;

    addChatMessage(selectedChat.threadId, {
      senderId: user?.id,
      text: message,
      anonymous: anonymousMode,
    });

    setMessage('');
    loadChats();
    scrollToBottom();
  };

  const getOtherParticipant = (chat) => {
    const otherId = chat.participants.find(p => p !== user?.id);
    return users.find(u => u.id === otherId);
  };

  const filteredChats = chats.filter(chat => {
    const other = getOtherParticipant(chat);
    return !searchQuery || other?.name?.toLowerCase().includes(searchQuery.toLowerCase());
  });

  return (
    <div className="grid lg:grid-cols-3 gap-6 h-[calc(100vh-12rem)]">
      {/* Chat List */}
      <div className="lg:col-span-1 bg-white rounded-lg shadow-sm border border-midgray/20 flex flex-col">
        <div className="p-4 border-b border-midgray/20">
          <div className="relative mb-4">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-taupe" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search chats..."
              className="input-field pl-10 text-sm"
            />
          </div>
        </div>
        <div className="flex-1 overflow-y-auto">
          {filteredChats.length === 0 ? (
            <div className="p-4 text-center text-taupe text-sm">No chats found</div>
          ) : (
            filteredChats.map((chat) => {
              const other = getOtherParticipant(chat);
              const lastMessage = chat.messages[chat.messages.length - 1];
              const isSelected = selectedChat?.threadId === chat.threadId;
              return (
                <button
                  key={chat.threadId}
                  onClick={() => setSelectedChat(chat)}
                  className={`w-full p-4 text-left hover:bg-offwhite transition-colors border-b border-midgray/10 ${
                    isSelected ? 'bg-sage/10' : ''
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 bg-sage rounded-full flex items-center justify-center text-white font-medium">
                      {other?.name?.charAt(0) || 'U'}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-1 mb-1">
                        <p className="font-medium truncate">{other?.name || 'User'}</p>
                        {other?.verified && <VerifiedBadge />}
                      </div>
                      <p className="text-xs text-taupe truncate">
                        {lastMessage?.anonymous ? 'Anonymous' : lastMessage?.text || 'No messages'}
                      </p>
                    </div>
                  </div>
                </button>
              );
            })
          )}
        </div>
      </div>

      {/* Chat Window */}
      <div className="lg:col-span-2 bg-white rounded-lg shadow-sm border border-midgray/20 flex flex-col">
        {selectedChat ? (
          <>
            {/* Chat Header */}
            <div className="p-4 border-b border-midgray/20 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-sage rounded-full flex items-center justify-center text-white font-medium">
                  {getOtherParticipant(selectedChat)?.name?.charAt(0) || 'U'}
                </div>
                <div>
                  <div className="flex items-center gap-1">
                    <p className="font-medium">
                      {getOtherParticipant(selectedChat)?.name || 'User'}
                    </p>
                    {getOtherParticipant(selectedChat)?.verified && <VerifiedBadge />}
                  </div>
                  <p className="text-xs text-taupe">Active now</p>
                </div>
              </div>
              <label className="flex items-center gap-2 cursor-pointer text-sm">
                <input
                  type="checkbox"
                  checked={anonymousMode}
                  onChange={(e) => setAnonymousMode(e.target.checked)}
                  className="rounded"
                />
                <span className="flex items-center gap-1">
                  {anonymousMode ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  Anonymous
                </span>
              </label>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4">
              {selectedChat.messages.map((msg, idx) => {
                const sender = users.find(u => u.id === msg.senderId);
                const isMe = msg.senderId === user?.id;
                return (
                  <div
                    key={idx}
                    className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}
                  >
                    <div
                      className={`max-w-[70%] rounded-lg px-4 py-2 ${
                        isMe
                          ? 'bg-sage text-white'
                          : 'bg-offwhite text-charcoal'
                      }`}
                    >
                      {!isMe && (
                        <p className="text-xs font-medium mb-1 opacity-70">
                          {msg.anonymous ? 'Anonymous' : sender?.name || 'User'}
                        </p>
                      )}
                      <p className="text-sm">{msg.text}</p>
                      <p className="text-xs opacity-70 mt-1">
                        {new Date(msg.date).toLocaleTimeString([], {
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </p>
                    </div>
                  </div>
                );
              })}
              <div ref={messagesEndRef} />
            </div>

            {/* Input */}
            <div className="p-4 border-t border-midgray/20">
              <div className="flex items-center gap-2">
                <button
                  className="p-2 hover:bg-midgray/10 rounded-lg transition-colors"
                  aria-label="Attach photo"
                >
                  <ImageIcon className="w-5 h-5 text-taupe" />
                </button>
                <input
                  type="text"
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()}
                  placeholder="Type a message..."
                  className="input-field flex-1"
                />
                <button
                  className="p-2 hover:bg-midgray/10 rounded-lg transition-colors"
                  aria-label="Emoji"
                >
                  <Smile className="w-5 h-5 text-taupe" />
                </button>
                <button
                  onClick={handleSendMessage}
                  className="btn-primary inline-flex items-center gap-2 px-4 py-2"
                >
                  <Send className="w-4 h-4" />
                  Send
                </button>
              </div>
            </div>
          </>
        ) : (
          <div className="flex items-center justify-center h-full text-taupe">
            Select a chat to start messaging
          </div>
        )}
      </div>
    </div>
  );
};
