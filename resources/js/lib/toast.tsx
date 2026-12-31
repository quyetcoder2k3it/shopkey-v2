import React, { createContext, useContext, useEffect } from 'react';
import { message } from 'antd';
import type { MessageInstance } from 'antd/es/message/interface';

let globalMessageApi: MessageInstance | null = null;

const MessageApiContext = createContext<MessageInstance | null>(null);

export function AntdMessageProvider({ children }: { children: React.ReactNode }) {
    const [messageApi, contextHolder] = message.useMessage();

    useEffect(() => {
        globalMessageApi = messageApi;
        return () => {
            if (globalMessageApi === messageApi) {
                globalMessageApi = null;
            }
        };
    }, [messageApi]);

    return (
        <MessageApiContext.Provider value={messageApi}>
            {contextHolder}
            {children}
        </MessageApiContext.Provider>
    );
}

export function useMessageApi(): MessageInstance {
    return useContext(MessageApiContext) ?? message;
}

/**
 * Ant Design `message.useMessage()` wrapper keeping the concise `toast.*` API across the app.
 */
export const toast = {
    success: (content: React.ReactNode, duration?: number) => (globalMessageApi ?? message).success(content, duration),
    error: (content: React.ReactNode, duration?: number) => (globalMessageApi ?? message).error(content, duration),
    info: (content: React.ReactNode, duration?: number) => (globalMessageApi ?? message).info(content, duration),
    warning: (content: React.ReactNode, duration?: number) => (globalMessageApi ?? message).warning(content, duration),
    loading: (content: React.ReactNode, duration?: number) => (globalMessageApi ?? message).loading(content, duration),
};
