import { useEffect, useRef, useState } from 'react';
import { Mic, MicOff, Video, VideoOff, PhoneOff, Monitor ,ScreenShare, ScreenShareOff} from 'lucide-react';
import { Button } from './ui/button';
import { Avatar, AvatarFallback, AvatarImage } from './ui/avatar';
import { Socket } from 'socket.io-client';
import Swal from 'sweetalert2';
import { messageService } from '../../services/message.service';

interface VideoCallOverlayProps {
  isOpen: boolean;
  onClose: () => void;
  currentUser: any;
  callData: {
      isCaller: boolean;
      conversationId: string;
      partnerId: string;
      partnerName: string;
      partnerAvatar: string;
      signal?: any;
      withVideo?: boolean;
  };
  socket: Socket | null;
  onCallLogged?: (msg: any) => void;
}

const servers = {
  iceServers: [
    { urls: ['stun:stun1.l.google.com:19302', 'stun:stun2.l.google.com:19302'] },
  ],
};

export function VideoCallOverlay({ isOpen, onClose, currentUser, callData, socket, onCallLogged }: VideoCallOverlayProps) {
  const [isMuted, setIsMuted] = useState(false);
  const [isVideoOff, setIsVideoOff] = useState(false);
  const [callStatusText, setCallStatusText] = useState('Đang kết nối...');
  const [isScreenSharing, setIsScreenSharing] = useState(false);
  const screenStreamRef = useRef<MediaStream | null>(null);
  const withVideo = callData.withVideo !== false;

  const localVideoRef = useRef<HTMLVideoElement>(null);
  const remoteVideoRef = useRef<HTMLVideoElement>(null);
  const peerRef = useRef<RTCPeerConnection | null>(null);
  const localStreamRef = useRef<MediaStream | null>(null);
  const callConnectedTimeRef = useRef<number>(0);
  const hasLoggedRef = useRef(false);
  const [isEnding, setIsEnding] = useState(false);

  useEffect(() => {
    if (!isVideoOff && localVideoRef.current && localStreamRef.current) {
      localVideoRef.current.srcObject = localStreamRef.current;
    }
  }, [isVideoOff]);

  useEffect(() => {
    if (!isOpen || !socket) return;

    navigator.mediaDevices.getUserMedia({ video: withVideo, audio: true }).then((stream) => {
      localStreamRef.current = stream;

      if (!withVideo) setIsVideoOff(true);
      if (localVideoRef.current) {
        localVideoRef.current.srcObject = stream;
      }

      const peer = new RTCPeerConnection(servers);
      peerRef.current = peer;

      stream.getTracks().forEach(track => {
         peer.addTrack(track, stream);
      });

      peer.ontrack = (event) => {
         if (remoteVideoRef.current) {
            remoteVideoRef.current.srcObject = event.streams[0];
            setCallStatusText('Đã kết nối');
         }
      };

      peer.onicecandidate = (event) => {
         if (event.candidate) {
            socket.emit('ice_candidate', {
               to: callData.partnerId,
               candidate: event.candidate
            });
         }
      };

      if (callData.isCaller) {

        setCallStatusText('Đang đổ chuông...');
        peer.createOffer().then(offer => {
            peer.setLocalDescription(offer);

            socket.emit('call_user', {
               userToCall: callData.partnerId,
               signalData: offer,
               from: currentUser._id,
               name: currentUser.username,
               avatar: currentUser.avatar,
               withVideo: withVideo
            });
        });

      } else {

        setCallStatusText('Đang thiết lập...');

        peer.setRemoteDescription(new RTCSessionDescription(callData.signal)).then(() => {
            peer.createAnswer().then(answer => {
                peer.setLocalDescription(answer);
                socket.emit('answer_call', {
                   to: callData.partnerId,
                   signal: answer
                });
            });
        });
      }

      const handleCallAccepted = (signal: any) => {

          peer.setRemoteDescription(new RTCSessionDescription(signal));
          setCallStatusText('Đã kết nối');
      };

      const handleIceCandidate = (candidate: any) => {
          try {
             peer.addIceCandidate(new RTCIceCandidate(candidate));
          } catch(e) {
             console.error('Lỗi nhận ICE Candidate', e);
          }
      };

      const startTimeRef = Date.now();
      let callConnectedTime = 0;

      peer.onconnectionstatechange = () => {
          if (peer.connectionState === 'connected') {
              callConnectedTimeRef.current = Date.now();
          }
      };

      socket.on('call_accepted', handleCallAccepted);
      socket.on('ice_candidate', handleIceCandidate);

      const handleRenegotiateAnswer = (answer: any) => {
          peer.setRemoteDescription(new RTCSessionDescription(answer))
              .catch(e => console.error('Renegotiate answer error', e));
      };

      const handleRenegotiateOffer = async (offer: any) => {
          try {
              await peer.setRemoteDescription(new RTCSessionDescription(offer));
              const answer = await peer.createAnswer();
              await peer.setLocalDescription(answer);
              socket.emit('renegotiate_answer', { to: callData.partnerId, answer });
          } catch (e) {
              console.error('Renegotiate offer error', e);
          }
      };

      socket.on('renegotiate_answer', handleRenegotiateAnswer);
      socket.on('renegotiate_offer', handleRenegotiateOffer);

      const handleRemoteCallEnded = () => {
          setCallStatusText('Người kia đã thoát cuộc gọi...');
          setIsEnding(true);
          handleGracefulEnd(false);
      };

      socket.on('call_ended', handleRemoteCallEnded);

      return () => {
         socket.off('call_accepted', handleCallAccepted);
         socket.off('ice_candidate', handleIceCandidate);
         socket.off('call_ended', handleRemoteCallEnded);
         socket.off('renegotiate_answer', handleRenegotiateAnswer);
         socket.off('renegotiate_offer', handleRenegotiateOffer);

         if (localStreamRef.current) {
            localStreamRef.current.getTracks().forEach(track => track.stop());
         }

         if (peerRef.current) {
            peerRef.current.close();
         }
      };

    }).catch(err => {
  console.error("Lỗi cấp quyền Media", err);

Swal.fire({
    icon: 'error',
    title: 'Thiếu quyền truy cập',
    text: 'Bạn cần cấp quyền Camera và Microphone để thực hiện cuộc gọi!',
    confirmButtonText: 'OK',
    target: document.body,
    customClass: { 
      container: 'my-super-swal' 
    },
    didOpen: () => {
      const swalContainer = document.querySelector('.my-super-swal');
      if (swalContainer instanceof HTMLElement) {
        swalContainer.style.pointerEvents = 'auto';
      }
    }
  }).then(() => {
    onClose();
  });
});

    return () => {
       if (localStreamRef.current) {
          localStreamRef.current.getTracks().forEach(track => track.stop());
       }
       if (peerRef.current) {
          peerRef.current.close();
       }
    };
  }, [isOpen, socket, callData.isCaller]);

  const toggleMute = () => {
      if (localStreamRef.current) {
          const audioTrack = localStreamRef.current.getAudioTracks()[0];
          if (audioTrack) {
              audioTrack.enabled = !audioTrack.enabled;
              setIsMuted(!audioTrack.enabled);
          }
      }
  };

  const toggleVideo = async () => {
      if (!localStreamRef.current) return;
      const videoTracks = localStreamRef.current.getVideoTracks();

      if (videoTracks.length > 0) {

          const track = videoTracks[0];
          const newEnabled = !track.enabled;
          track.enabled = newEnabled;
          setIsVideoOff(!newEnabled);
      } else {

          try {
              const camStream = await navigator.mediaDevices.getUserMedia({ video: true, audio: false });
              const videoTrack = camStream.getVideoTracks()[0];
              if (!videoTrack) return;

              localStreamRef.current.addTrack(videoTrack);

              if (peerRef.current) {
                  const existingSender = peerRef.current.getSenders().find(s => s.track?.kind === 'video');
                  if (existingSender) {
                      await existingSender.replaceTrack(videoTrack);
                  } else {
                      peerRef.current.addTrack(videoTrack, localStreamRef.current);
                  }

                  try {
                      const offer = await peerRef.current.createOffer();
                      await peerRef.current.setLocalDescription(offer);
                      socket?.emit('renegotiate_offer', { to: callData.partnerId, offer });
                  } catch (rErr) {
                      console.error('Renegotiation failed', rErr);
                  }
              }
              setIsVideoOff(false);
          } catch (e) {
              console.error('Không bật được camera', e);
          }
      }
  };

const toggleScreenShare = async () => {
    if (!peerRef.current || !localStreamRef.current) return;

    if (!isScreenSharing) {
        try {
            const screenStream = await navigator.mediaDevices.getDisplayMedia({
                video: true,
                audio: false
            });
            screenStreamRef.current = screenStream;
            const screenTrack = screenStream.getVideoTracks()[0];

            const videoSender = peerRef.current.getSenders().find(s => s.track?.kind === 'video');
            if (videoSender) {
                await videoSender.replaceTrack(screenTrack);
            }

            if (localVideoRef.current) {
                localVideoRef.current.srcObject = screenStream;
            }

            screenTrack.onended = () => {
                stopScreenShare();
            };

            setIsScreenSharing(true);
        } catch (e) {
            console.error("Lỗi share màn hình:", e);
        }
    } else {
        stopScreenShare();
    }
};

const stopScreenShare = async () => {
    if (!peerRef.current || !localStreamRef.current) return;

    screenStreamRef.current?.getTracks().forEach(track => track.stop());

    const cameraTrack = localStreamRef.current.getVideoTracks()[0];
    
    const videoSender = peerRef.current.getSenders().find(s => s.track?.kind === 'video');
    if (videoSender && cameraTrack) {
        await videoSender.replaceTrack(cameraTrack);
    }

    if (localVideoRef.current) {
        localVideoRef.current.srcObject = localStreamRef.current;
    }

    setIsScreenSharing(false);
};

  const handleGracefulEnd = async (shouldEmitEndCall: boolean) => {
    screenStreamRef.current?.getTracks().forEach(track => track.stop());
      setIsEnding(true);

      if (shouldEmitEndCall && socket) {
         socket.emit('end_call', { to: callData.partnerId });
      }

      if (callData.isCaller && !hasLoggedRef.current && socket) {
         hasLoggedRef.current = true;
         let duration = 0;
         let status = 'missed';
         if (callConnectedTimeRef.current > 0) {
             status = 'ended';
             duration = Math.floor((Date.now() - callConnectedTimeRef.current) / 1000);
         }

         try {
            const res = await messageService.saveCallLog(callData.conversationId, status, duration);
            if (res.success) {
                socket.emit('new_message', res.message);
                if (onCallLogged) onCallLogged(res.message);
            }
         } catch(error) {
            console.error('Lỗi khi Save Call Log', error);
         }
      }

      setTimeout(() => {
          onClose();
      }, 1500);
  };

  const endCallBySelf = () => {
      setCallStatusText('Kết thúc cuộc gọi...');
      handleGracefulEnd(true);
  };

  if (!isOpen) return null;

  return (
    <div className={`fixed inset-0 bg-[#1e1f22] z-50 flex flex-col transition-opacity duration-300 ${isEnding ? 'opacity-50' : 'opacity-100'}`}>
      {}
      <div className="absolute top-0 left-0 right-0 p-6 bg-gradient-to-b from-black/60 to-transparent z-10">
        <div className="flex items-center gap-3">
          <Avatar className="w-10 h-10">
            <AvatarImage src={callData.partnerAvatar} />
            <AvatarFallback className="bg-[#5865f2] text-white">
              {callData.partnerName.charAt(0).toUpperCase()}
            </AvatarFallback>
          </Avatar>
          <div>
            <h2 className="font-semibold text-white drop-shadow-md">{callData.partnerName}</h2>
            <p className="text-sm text-green-400 font-medium drop-shadow-md">{callStatusText}</p>
          </div>
        </div>
      </div>

      {}
      <div className="flex-1 flex items-center justify-center relative bg-black">
        {}
        <video
           ref={remoteVideoRef}
           autoPlay
           playsInline
           className="w-full h-full object-cover"
        />

        {}
        <div className="absolute top-24 right-6 w-48 h-64 bg-[#2b2d31] rounded-xl overflow-hidden shadow-2xl border-2 border-[#404249]">
            {}
            <video
              ref={localVideoRef}
              autoPlay
              playsInline
              muted
              className={`w-full h-full object-cover ${isVideoOff ? 'hidden' : ''}`}
            />
            {}
            {isVideoOff && (
                <div className="absolute inset-0 flex items-center justify-center bg-gray-800">
                    <Avatar className="w-16 h-16">
                      <AvatarImage src={currentUser?.avatar} />
                      <AvatarFallback className="bg-[#5865f2] text-white">{currentUser?.username?.charAt(0)}</AvatarFallback>
                    </Avatar>
                </div>
            )}
            <div className="absolute bottom-2 left-2 bg-black/60 text-white text-xs px-2 py-1 rounded backdrop-blur-sm">
                Bạn
            </div>
        </div>
      </div>

      {}
      <div className="absolute bottom-0 left-0 right-0 p-8 bg-gradient-to-t from-black/80 to-transparent flex items-center justify-center gap-4 z-20">
          <Button
            onClick={toggleMute}
            size="icon"
            className={`w-14 h-14 rounded-full ${isMuted ? 'bg-[#f23f43] hover:bg-[#d83639]' : 'bg-[#3f4248] hover:bg-[#4e5058]'} text-white shadow-lg transition-transform hover:scale-105`}
            title={isMuted ? 'Bật Mic' : 'Tắt Mic'}
          >
            {isMuted ? <MicOff className="w-6 h-6" /> : <Mic className="w-6 h-6" />}
          </Button>

          <Button
            onClick={toggleVideo}
            size="icon"
            className={`w-14 h-14 rounded-full ${isVideoOff ? 'bg-[#f23f43] hover:bg-[#d83639]' : 'bg-[#3f4248] hover:bg-[#4e5058]'} text-white shadow-lg transition-transform hover:scale-105`}
            title={isVideoOff ? 'Bật Camera' : 'Tắt Camera'}
          >
            {isVideoOff ? <VideoOff className="w-6 h-6" /> : <Video className="w-6 h-6" />}
          </Button>


          {/* Ẩn nút share màn hình nếu camera đang tắt */}
          {!isVideoOff && (
            <Button
                onClick={toggleScreenShare}
                size="icon"
                className={`w-14 h-14 rounded-full ${isScreenSharing ? 'bg-[#23a559] hover:bg-[#1a8044]' : 'bg-[#3f4248] hover:bg-[#4e5058]'} text-white shadow-lg transition-transform hover:scale-105`}
                title={isScreenSharing ? 'Dừng chia sẻ' : 'Chia sẻ màn hình'}
            >
                {isScreenSharing ? <ScreenShareOff className="w-6 h-6" /> : <ScreenShare className="w-6 h-6" />}
            </Button>
          )}

          {}  
          <Button
            onClick={endCallBySelf}
            disabled={isEnding}
            size="icon"
            className={`w-16 h-16 rounded-full ${isEnding ? 'bg-gray-600' : 'bg-[#f23f43] hover:bg-[#d83639]'} text-white shadow-xl transition-transform hover:scale-110 ml-4`}
            title="Ngắt cuộc gọi"
          >
            <PhoneOff className="w-7 h-7" />
          </Button>
      </div>
    </div>
  );
}
