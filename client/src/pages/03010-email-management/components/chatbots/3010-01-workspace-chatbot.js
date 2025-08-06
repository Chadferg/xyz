import React, { useEffect, useRef } from 'react';
import { getChatbotId } from '../../../../config/chatbot-ids.js';

const WorkspaceChatbot3010 = () => {
  const chatbotContainerRef = useRef(null);
  const chatbotInstanceRef = useRef(null);
  const resizeHandlerRef = useRef(null);
  const getChatbotDimensions = () => { /* Standard dimension logic */
    if (typeof window === 'undefined') return { width: 800, height: 600 };
    return { width: Math.round(window.innerWidth * 0.9), height: Math.round(window.innerHeight * 0.8) };
  };
  const getConfig = () => {
    const dimensions = getChatbotDimensions();
    const chatflowid = getChatbotId("3010", "workspace");
    return { chatflowid, apiHost, theme: { button: { backgroundColor: "#FFA500", right: 10, bottom: 10, size: "small", iconColor: "white" }, chatWindow: { /* Standard theme */ welcomeMessage: "Hello! This is the Email management Workspace chatbot.", height: dimensions.height, width: dimensions.width, /* ... other theme */ } } };
  };
  useEffect(() => { /* Standard init and cleanup logic */
    let chatbotInstance = null;
    const initChatbot = () => { if (chatbotContainerRef.current && !chatbotInstanceRef.current) { try { chatbotInstance = Chatbot.init(getConfig()); chatbotInstanceRef.current = chatbotInstance; } catch (e) { console.error(e); } } };
    const timerId = setTimeout(initChatbot, 100);
    const handleResize = () => { if (chatbotInstanceRef.current?.updateConfig) { const d = getChatbotDimensions(); chatbotInstanceRef.current.updateConfig({ theme: { chatWindow: { height: d.height, width: d.width } } }); } };
    window.addEventListener('resize', handleResize); resizeHandlerRef.current = handleResize;
    return () => { clearTimeout(timerId); if (resizeHandlerRef.current) window.removeEventListener('resize', resizeHandlerRef.current); if (chatbotInstanceRef.current?.destroy) chatbotInstanceRef.current.destroy(); chatbotInstanceRef.current = null; };
  }, []);
};
export default WorkspaceChatbot3010;
