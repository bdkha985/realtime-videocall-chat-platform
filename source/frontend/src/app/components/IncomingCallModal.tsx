import { Phone, PhoneOff } from 'lucide-react';
import { Button } from './ui/button';
import { Avatar, AvatarFallback, AvatarImage } from './ui/avatar';

interface IncomingCallModalProps {
  isOpen: boolean;
  callerName: string;
  callerAvatar: string;
  onAccept: () => void;
  onDecline: () => void;
}

export function IncomingCallModal({ isOpen, callerName, callerAvatar, onAccept, onDecline }: IncomingCallModalProps) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-[#2b2d31] rounded-2xl p-8 flex flex-col items-center shadow-2xl min-w-[320px] animate-in zoom-in-95 duration-200 border border-[#1e1f22]">

        {}
        <div className="relative mb-6">
            <div className="absolute inset-0 bg-[#5865f2] rounded-full animate-ping opacity-20 scale-150"></div>
            <Avatar className="w-24 h-24 border-4 border-[#2b2d31] shadow-xl relative z-10">
              <AvatarImage src={callerAvatar} />
              <AvatarFallback className="bg-[#5865f2] text-white text-3xl">
                {callerName.charAt(0).toUpperCase()}
              </AvatarFallback>
            </Avatar>
        </div>

        <h2 className="text-xl font-bold text-white mb-2">{callerName}</h2>
        <p className="text-[#949ba4] mb-8 font-medium">Đang gọi video cho bạn...</p>

        <div className="flex gap-8 w-full justify-center">
          <div className="flex flex-col items-center gap-2">
            <Button
              onClick={onDecline}
              size="icon"
              className="w-14 h-14 rounded-full bg-[#f23f43] hover:bg-[#d83639] text-white shadow-lg transition-transform hover:scale-110"
            >
              <PhoneOff className="w-6 h-6" />
            </Button>
            <span className="text-[#949ba4] text-sm font-medium">Từ chối</span>
          </div>

          <div className="flex flex-col items-center gap-2">
            <Button
              onClick={onAccept}
              size="icon"
              className="w-14 h-14 rounded-full bg-[#23a559] hover:bg-[#1a8546] text-white shadow-lg transition-transform hover:scale-110"
            >
              <Phone className="w-6 h-6 animate-pulse" />
            </Button>
            <span className="text-[#949ba4] text-sm font-medium">Nghe máy</span>
          </div>
        </div>
      </div>
    </div>
  );
}
