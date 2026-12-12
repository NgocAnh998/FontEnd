import { createAsyncThunk, createSlice, type PayloadAction } from "@reduxjs/toolkit";
import { api } from "../api.ts";

export interface Chat {
    id: number;
    name: string;
    avatar: string;
    lastMessage: string;
    time: string;
    unread: number;
    online: boolean;
}

export interface ChatMessage {
    id: number | string;
    sender: string;
    text: string;
    time: string;
    sourceId?: number;
    chatId: number;
}

interface MessagesState {
    chats: Chat[];
    messages: ChatMessage[];
}

interface MessagesData {
    chats: Chat[];
    messages: ChatMessage[];
}

export const fetchMessagesData = createAsyncThunk<MessagesData>(
    "messages/fetchMessagesData",
    async () => {
        const [chatsResponse, messagesResponse] = await Promise.all([
            api.get<Chat[]>("/chats"),
            api.get<ChatMessage[]>("/messages")
        ]);

        return {
            chats: chatsResponse.data,
            messages: messagesResponse.data
        };
    }
);

const messagesSlice = createSlice({
    name: "messages",

    initialState: {
        chats: [],
        messages: []
    } as MessagesState,

    reducers: {
        markChatRead: (state, action: PayloadAction<number>) => {
            const chat = state.chats.find(
                (item) => item.id === action.payload
            );

            if (chat) {
                chat.unread = 0;
            }
        },

        addMessageToStore: (
            state,
            action: PayloadAction<ChatMessage>
        ) => {
            state.messages.push(action.payload);
        },

        updateChatPreview: (
            state,
            action: PayloadAction<{
                chatId: number;
                lastMessage: string;
                time: string;
            }>
        ) => {
            const chat = state.chats.find(
                (item) => item.id === action.payload.chatId
            );

            if (chat) {
                chat.lastMessage = action.payload.lastMessage;
                chat.time = action.payload.time;
            }
        }
    },

    extraReducers: (builder) => {
        builder.addCase(
            fetchMessagesData.fulfilled,
            (state, action) => {
                state.chats = action.payload.chats;
                state.messages = action.payload.messages;
            }
        );
    }
});

export const {
    markChatRead,
    addMessageToStore,
    updateChatPreview
} = messagesSlice.actions;

export default messagesSlice.reducer;