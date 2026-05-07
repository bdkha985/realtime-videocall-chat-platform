import React, { useState } from 'react';
import { Link, useParams, useNavigate } from 'react-router';
import { Lock, ArrowLeft, Loader2, AlertCircle, CheckCircle2 } from 'lucide-react';
import axios from 'axios';
import { authService } from "../../services/auth.service";

export const ResetPassword = () => {
  const { token } = useParams();
  const navigate = useNavigate();

  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if (password !== confirmPassword) {
      setErrorMsg("Mật khẩu xác nhận không khớp!");
      return;
    }

    if (password.length < 6) {
      setErrorMsg("Mật khẩu phải có ít nhất 6 ký tự!");
      return;
    }

    setIsLoading(true);

    try {

      const url = `/api/v1/auth/reset-password/${token}`;
      const response = await axios.post(url, {
        newPassword: password
      });

      if (response.data.success) {
        setIsSuccess(true);

        setTimeout(() => {
          navigate('/');
        }, 3000);
      }
    } catch (error: any) {
      setErrorMsg(error.response?.data?.message || 'Có lỗi xảy ra, không thể đổi mật khẩu.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#0f172a] p-4">
      <div className="w-full max-w-md bg-[#1e293b] rounded-2xl shadow-xl p-8 border border-slate-700">

        {!isSuccess && (
          <Link to="/" className="inline-flex items-center text-sm text-slate-400 hover:text-white transition-colors mb-6">
            <ArrowLeft className="w-4 h-4 mr-2" /> Quay lại đăng nhập
          </Link>
        )}

        {!isSuccess ? (
          <>
            <h2 className="text-2xl font-bold text-white mb-2">Tạo mật khẩu mới</h2>
            <p className="text-slate-400 mb-6">Mật khẩu mới của bạn phải khác với mật khẩu cũ để đảm bảo an toàn.</p>

            {errorMsg && (
              <div className="mb-6 flex items-center gap-2 text-sm text-red-400 bg-red-400/10 p-3 rounded-xl border border-red-400/20">
                <AlertCircle className="w-5 h-5 shrink-0" />
                <p>{errorMsg}</p>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-300 ml-1">Mật khẩu mới</label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-500" />
                  <input
                    type="password"
                    required
                    className="w-full bg-[#0f172a] border border-slate-600 rounded-xl py-3 pl-11 pr-4 text-white placeholder:text-slate-600 focus:outline-none focus:ring-2 focus:ring-[#6B46C1] transition-all"
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                  />
                </div>
              </div>

              <div className="space-y-2 pb-2">
                <label className="text-sm font-medium text-slate-300 ml-1">Xác nhận mật khẩu</label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-500" />
                  <input
                    type="password"
                    required
                    className="w-full bg-[#0f172a] border border-slate-600 rounded-xl py-3 pl-11 pr-4 text-white placeholder:text-slate-600 focus:outline-none focus:ring-2 focus:ring-[#6B46C1] transition-all"
                    placeholder="••••••••"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={isLoading}
                className="w-full bg-gradient-to-r from-[#6B46C1] to-[#8B6DE1] hover:from-[#5b3bb1] hover:to-[#7a5dd1] text-white font-semibold py-3 rounded-xl shadow-lg transition-all flex items-center justify-center disabled:opacity-70"
              >
                {isLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : "Xác nhận đổi mật khẩu"}
              </button>
            </form>
          </>
        ) : (
          <div className="text-center py-4">
            <div className="w-16 h-16 bg-green-500/10 rounded-full flex items-center justify-center mx-auto mb-6">
              <CheckCircle2 className="w-8 h-8 text-green-500" />
            </div>
            <h2 className="text-2xl font-bold text-white mb-2">Thành công!</h2>
            <p className="text-slate-400 mb-6">Mật khẩu của bạn đã được thay đổi an toàn.</p>
            <p className="text-sm text-[#8B6DE1] animate-pulse">Đang tự động chuyển về trang Đăng nhập...</p>
          </div>
        )}
      </div>
    </div>
  );
};
