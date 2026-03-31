import { useState, useEffect, useRef } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { getConversations, getMessages, sendMessage, deleteConversation, getUserById } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { FiSend, FiUser, FiInfo, FiTrash2, FiSearch, FiMessageSquare, FiArrowLeft } from 'react-icons/fi';
import { format } from 'date-fns';

const Messages = () => {
    const { user: currentUser } = useAuth();
    const location = useLocation();
    const navigate = useNavigate();
    const [conversations, setConversations] = useState([]);
    const [activeChat, setActiveChat] = useState(null);
    const [messages, setMessages] = useState([]);
    const [newMessage, setNewMessage] = useState('');
    const [loading, setLoading] = useState(true);
    const [messagesLoading, setMessagesLoading] = useState(false);
    const messagesEndRef = useRef(null);

    // Get user identity from URL if coming from Applicants page or elsewhere
    const queryParams = new URLSearchParams(location.search);
    const initialUserId = queryParams.get('user');

    useEffect(() => {
        fetchConversations();
    }, []);

    useEffect(() => {
        if (activeChat) {
            fetchMessages(activeChat.user._id);
            // Poll for new messages every 5 seconds
            const interval = setInterval(() => {
                fetchMessages(activeChat.user._id, true);
            }, 5000);
            return () => clearInterval(interval);
        }
    }, [activeChat]);

    useEffect(() => {
        scrollToBottom();
    }, [messages]);

    useEffect(() => {
        const handleInitialUser = async () => {
            if (initialUserId && conversations.length >= 0) {
                const existingConv = conversations.find(c => (c.user._id === initialUserId || c.user === initialUserId));
                if (existingConv) {
                    setActiveChat(existingConv);
                } else if (initialUserId) {
                    // Fetch user details for the new conversation
                    try {
                        const { data } = await getUserById(initialUserId);
                        setActiveChat({
                            user: data,
                            lastMessage: '',
                            timestamp: new Date().toISOString(),
                            isNew: true
                        });
                    } catch (err) {
                        console.error('Failed to fetch user details for new chat', err);
                    }
                }
            }
        };
        handleInitialUser();
    }, [initialUserId, conversations]);

    const fetchConversations = async () => {
        try {
            const { data } = await getConversations();
            setConversations(data);

            // If we have an initialUserId and it's not in the list yet, we'd ideally fetch that user's info
            // But for now, if it's in the list, select it
            if (initialUserId && !activeChat) {
                const conv = data.find(c => c.user._id === initialUserId);
                if (conv) setActiveChat(conv);
            }
        } catch (err) {
            console.error('Failed to fetch conversations', err);
        } finally {
            setLoading(false);
        }
    };

    const fetchMessages = async (otherUserId, isPolling = false) => {
        if (!isPolling) setMessagesLoading(true);
        try {
            const { data } = await getMessages(otherUserId);
            // Only update if message count changed to avoid jumpy UI during polling
            if (data.length !== messages.length) {
                setMessages(data);
            }
        } catch (err) {
            console.error('Failed to fetch messages', err);
        } finally {
            if (!isPolling) setMessagesLoading(false);
        }
    };

    const handleSendMessage = async (e) => {
        e.preventDefault();
        if (!newMessage.trim() || !activeChat) return;

        try {
            const { data } = await sendMessage({
                receiverId: activeChat.user._id,
                content: newMessage
            });
            setMessages([...messages, data]);
            setNewMessage('');

            // If it was a new chat, refresh conversations and sync activeChat
            if (activeChat.isNew) {
                const { data: convs } = await getConversations();
                setConversations(convs);
                const updatedChat = convs.find(c => c.user._id === activeChat.user._id);
                if (updatedChat) setActiveChat(updatedChat);
            } else {
                fetchConversations();
            }
        } catch (err) {
            console.error('Failed to send message', err);
        }
    };

    const handleDeleteConversation = async (userId) => {
        if (!window.confirm('Are you sure you want to delete this conversation?')) return;

        try {
            await deleteConversation(userId);
            setConversations(conversations.filter(c => c.user._id !== userId));
            if (activeChat?.user?._id === userId) {
                setActiveChat(null);
                setMessages([]);
            }
        } catch (err) {
            console.error('Failed to delete conversation', err);
        }
    };

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    };

    if (loading) {
        return <div className="loading-screen"><div className="spinner"></div></div>;
    }

    return (
        <div className="messages-layout">
            <div className={`conversations-sidebar ${activeChat ? 'hidden-mobile' : ''}`}>
                <div className="sidebar-header">
                    <h2>Messages</h2>
                </div>
                {conversations.length === 0 ? (
                    <div className="empty-conversations">
                        <FiMessageSquare className="empty-icon" />
                        <p>No conversations yet</p>
                    </div>
                ) : (
                    <div className="conversations-list">
                        {conversations.map((conv) => (
                            <div
                                key={conv.user._id}
                                className={`conversation-item ${activeChat?.user?._id === conv.user._id ? 'active' : ''}`}
                                onClick={() => setActiveChat(conv)}
                            >
                                <div className="conv-avatar">
                                    {conv.user.name.charAt(0).toUpperCase()}
                                </div>
                                <div className="conv-content">
                                    <div className="conv-info">
                                        <span className="conv-name">{conv.user.name}</span>
                                        <span className="conv-time">
                                            {format(new Date(conv.timestamp), 'HH:mm')}
                                        </span>
                                    </div>
                                    <p className="conv-last-msg">{conv.lastMessage}</p>
                                </div>
                                <button
                                    className="btn-delete-conv"
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        handleDeleteConversation(conv.user._id);
                                    }}
                                    title="Delete Conversation"
                                >
                                    <FiTrash2 />
                                </button>
                            </div>
                        ))}
                    </div>
                )}
            </div>

            <div className={`chat-area ${!activeChat ? 'hidden-mobile' : ''}`}>
                {activeChat ? (
                    <>
                        <div className="chat-header">
                            <button className="btn-back-mobile" onClick={() => setActiveChat(null)}>
                                <FiArrowLeft />
                            </button>
                            <div className="chat-user-info">
                                <div className="chat-avatar">
                                    {activeChat.user.name.charAt(0).toUpperCase()}
                                </div>
                                <div>
                                    <h3>{activeChat.user.name}</h3>
                                    <p>{activeChat.user.role === 'company' ? activeChat.user.companyName : 'Candidate'}</p>
                                </div>
                            </div>
                            <button className="chat-info-btn">
                                <FiInfo />
                            </button>
                        </div>

                        <div className="chat-messages">
                            {messagesLoading && messages.length === 0 ? (
                                <div className="messages-spinner"><div className="spinner"></div></div>
                            ) : (
                                <>
                                    {messages.map((msg) => (
                                        <div
                                            key={msg._id}
                                            className={`message-bubble ${msg.sender === currentUser._id || msg.sender._id === currentUser._id ? 'sent' : 'received'}`}
                                        >
                                            <div className="message-content">{msg.content}</div>
                                            <div className="message-time">
                                                {format(new Date(msg.createdAt), 'HH:mm')}
                                            </div>
                                        </div>
                                    ))}
                                    <div ref={messagesEndRef} />
                                </>
                            )}
                        </div>

                        <form className="chat-input-area" onSubmit={handleSendMessage}>
                            <input
                                type="text"
                                placeholder="Type a message..."
                                value={newMessage}
                                onChange={(e) => setNewMessage(e.target.value)}
                                required
                            />
                            <button type="submit" className="btn-send">
                                <FiSend />
                            </button>
                        </form>
                    </>
                ) : (
                    <div className="no-chat-selected">
                        <FiMessageSquare className="large-icon" />
                        <h3>Select a conversation to start chatting</h3>
                    </div>
                )}
            </div>
        </div>
    );
};

export default Messages;
