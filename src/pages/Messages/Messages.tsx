import {
    useEffect,
    useState,
    type FormEvent
} from "react";

import "./Messages.css";
import ProfileMenu from "../../components/Profile/ProfileMenu.tsx";

import { useAppDispatch, useAppSelector } from "../../store/hooks";
import {
    markChatRead,
    addMessageToStore,
    updateChatPreview,
    type Chat,
    type ChatMessage
} from "../../store/slice/MessagesSlice";

function Messages() {
    const dispatch = useAppDispatch();

    const chats = useAppSelector(
        (state) => state.messages.chats
    );

    const messages = useAppSelector(
        (state) => state.messages.messages
    );

    const [selectedChat, setSelectedChat] = useState<number | null>(
        null
    );

    const [search, setSearch] = useState("");
    const [messageInput, setMessageInput] = useState("");

    useEffect(() => {
        if (chats.length === 0) {
            setSelectedChat(null);
            return;
        }

        if (
            selectedChat === null ||
            !chats.some((chat) => chat.id === selectedChat)
        ) {
            setSelectedChat(chats[0].id);
        }
    }, [chats, selectedChat]);

    const currentChat = chats.find(
        (chat) => chat.id === selectedChat
    );

    const currentMessages = messages.filter(
        (message) => message.chatId === selectedChat
    );

    const filteredChats = chats.filter((chat) =>
        chat.name.toLowerCase().includes(search.toLowerCase())
    );

    const handleSelectChat = (chat: Chat) => {
        setSelectedChat(chat.id);
        dispatch(markChatRead(chat.id));
    };

    const handleSendMessage = (
        e: FormEvent<HTMLFormElement>
    ) => {
        e.preventDefault();

        if (!messageInput.trim() || selectedChat === null) {
            return;
        }

        const now = Date.now();

        const time = new Date().toLocaleTimeString("vi-VN", {
            hour: "2-digit",
            minute: "2-digit"
        });

        const newMessage: ChatMessage = {
            id: `M-${now}`,
            sender: "user",
            text: messageInput.trim(),
            time,
            sourceId: now,
            chatId: selectedChat
        };

        dispatch(addMessageToStore(newMessage));

        dispatch(
            updateChatPreview({
                chatId: selectedChat,
                lastMessage: newMessage.text,
                time: newMessage.time
            })
        );

        setMessageInput("");
    };

    return (
        <div className="row g-4">
            <div className="col-12 col-md-4 col-lg-3">
                <ProfileMenu />
            </div>

            <div className="col-12 col-md-8 col-lg-9">
                <div className="messages-page container py-4">
                    <h2 className="messages-title">Tin nhắn</h2>

                    <div className="messages-container">
                        <div className="messages-sidebar">
                            <div className="messages-search">
                                <input
                                    type="text"
                                    className="form-control"
                                    placeholder="Tìm kiếm cửa hàng..."
                                    value={search}
                                    onChange={(e) =>
                                        setSearch(e.target.value)
                                    }
                                />
                            </div>

                            <div className="messages-chat-list">
                                {filteredChats.map((chat) => (
                                    <div
                                        className={`messages-chat-item ${
                                            selectedChat === chat.id
                                                ? "active"
                                                : ""
                                        }`}
                                        key={chat.id}
                                        onClick={() =>
                                            handleSelectChat(chat)
                                        }
                                    >
                                        <div className="messages-avatar-wrapper">
                                            <img
                                                src={chat.avatar}
                                                alt={chat.name}
                                                className="messages-avatar"
                                            />

                                            {chat.online && (
                                                <span className="messages-online-dot"></span>
                                            )}
                                        </div>

                                        <div className="messages-chat-info">
                                            <div className="messages-chat-name">
                                                {chat.name}
                                            </div>

                                            <div className="messages-last-message">
                                                {chat.lastMessage}
                                            </div>
                                        </div>

                                        <div className="messages-chat-meta">
                                            <span className="messages-chat-time">
                                                {chat.time}
                                            </span>

                                            {chat.unread > 0 && (
                                                <span className="messages-unread">
                                                    {chat.unread}
                                                </span>
                                            )}
                                        </div>
                                    </div>
                                ))}

                                {filteredChats.length === 0 && (
                                    <div className="messages-no-chat">
                                        Không tìm thấy cuộc trò chuyện.
                                    </div>
                                )}
                            </div>
                        </div>

                        <div className="messages-main">
                            {currentChat ? (
                                <>
                                    <div className="messages-main-header">
                                        <img
                                            src={currentChat.avatar}
                                            alt={currentChat.name}
                                            className="messages-avatar"
                                        />

                                        <div>
                                            <div className="messages-chat-name">
                                                {currentChat.name}
                                            </div>

                                            <span className="messages-status">
                                                {currentChat.online
                                                    ? "Đang hoạt động"
                                                    : "Ngoại tuyến"}
                                            </span>
                                        </div>
                                    </div>

                                    <div className="messages-chat-content">
                                        {currentMessages.map((message) => (
                                            <div
                                                className={`messages-row ${
                                                    message.sender ===
                                                    "user"
                                                        ? "messages-row-user"
                                                        : "messages-row-shop"
                                                }`}
                                                key={message.id}
                                            >
                                                {message.sender ===
                                                    "shop" && (
                                                        <img
                                                            src={currentChat.avatar}
                                                            alt=""
                                                            className="messages-small-avatar"
                                                        />
                                                    )}

                                                <div className="messages-bubble">
                                                    <div>
                                                        {message.text}
                                                    </div>

                                                    <span className="messages-time">
                                                        {message.time}
                                                    </span>
                                                </div>
                                            </div>
                                        ))}
                                    </div>

                                    <form
                                        className="messages-input-area"
                                        onSubmit={handleSendMessage}
                                    >
                                        <input
                                            type="text"
                                            className="form-control"
                                            placeholder="Nhập tin nhắn..."
                                            value={messageInput}
                                            onChange={(e) =>
                                                setMessageInput(
                                                    e.target.value
                                                )
                                            }
                                        />

                                        <button
                                            type="submit"
                                            className="btn btn-dark"
                                            disabled={!messageInput.trim()}
                                        >
                                            Gửi
                                        </button>
                                    </form>
                                </>
                            ) : (
                                <div className="messages-empty-main">
                                    <div className="messages-empty-icon">
                                        💬
                                    </div>

                                    <h5>Chọn một cuộc trò chuyện</h5>

                                    <p>
                                        Chọn cửa hàng để bắt đầu nhắn tin.
                                    </p>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default Messages;