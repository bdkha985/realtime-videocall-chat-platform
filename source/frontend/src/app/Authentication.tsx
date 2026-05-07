import { useState } from 'react';
import { ServerSidebar } from './components/ServerSidebar';
import { ConversationList } from './components/ConversationList';
import { ChatArea } from './components/ChatArea';
import { VideoCallOverlay } from './components/VideoCallOverlay';
import { AddFriendModal } from './components/AddFriendModal';
import { Login } from './components/Login';
import { Register } from './components/Register';
import { RouterProvider } from "react-router";
import { router } from "./routes";

export default function Authentication() {
  return <RouterProvider router={router} />;
}
