import React, { useState } from 'react';
import { Link } from 'react-router';
import { Mail, ArrowLeft, Loader2, AlertCircle } from 'lucide-react';
import axios from 'axios';
import { authService } from "../../services/auth.service";

export const ForgotPassword = () => {
  const [email, setEmail] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isSent, setIsSent] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setErrorMsg('');

    try {

      const response = await authService.forgotPassword(email);

      if (response.success) {
        setIsSent(true);
      }
    } catch (error: any) {

      setErrorMsg(error.response?.data?.message || 'Có lỗi xảy ra, không thể gửi email. Vui lòng thử lại.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#0f172a] p-4">
      <div className="w-full max-w-md bg-[#1e293b] rounded-2xl shadow-xl p-8 border border-slate-700">

        {}
        <Link
          to="/"
          className="inline-flex items-center text-sm text-slate-400 hover:text-white transition-colors mb-6"
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          Quay lại đăng nhập
        </Link>

        {!isSent ? (
          <>
            <h2 className="text-2xl font-bold text-white mb-2">Quên mật khẩu?</h2>
            <p className="text-slate-400 mb-6">
              Nhập địa chỉ email của bạn và chúng tôi sẽ gửi cho bạn một liên kết để đặt lại mật khẩu.
            </p>

            {}
            {errorMsg && (
              <div className="mb-6 flex items-center gap-2 text-sm text-red-400 bg-red-400/10 p-3 rounded-xl border border-red-400/20">
                <AlertCircle className="w-5 h-5 shrink-0" />
                <p>{errorMsg}</p>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-300 ml-1">Email</label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-500" />
                  <input
                    type="email"
                    required
                    className="w-full bg-[#0f172a] border border-slate-600 rounded-xl py-3 pl-11 pr-4 text-white placeholder:text-slate-600 focus:outline-none focus:ring-2 focus:ring-[#6B46C1] focus:border-transparent transition-all"
                    placeholder="name@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={isLoading}
                className="w-full bg-gradient-to-r from-[#6B46C1] to-[#8B6DE1] hover:from-[#5b3bb1] hover:to-[#7a5dd1] text-white font-semibold py-3 rounded-xl shadow-lg shadow-purple-500/20 transition-all flex items-center justify-center disabled:opacity-70"
              >
                {isLoading ? (
                  <Loader2 className="w-5 h-5 animate-spin" />
                ) : (
                  "Gửi lại liên kết reset"
                )}
              </button>
            </form>
          </>
        ) : (

          <div className="text-center py-4">
            <div className="w-16 h-16 bg-green-500/10 rounded-full flex items-center justify-center mx-auto mb-6">
              <Mail className="w-8 h-8 text-green-500" />
            </div>
            <h2 className="text-2xl font-bold text-white mb-2">Kiểm tra email của bạn</h2>
            <p className="text-slate-400 mb-8">
              Chúng tôi đã gửi một liên kết đặt lại mật khẩu đến <br />
              <span className="text-white font-medium">{email}</span>
            </p>
            <button
              onClick={() => {
                setIsSent(false);
                setErrorMsg('');
              }}
              className="text-[#8B6DE1] hover:text-white text-sm font-medium transition-colors"
            >
              Không nhận được email? Nhấn để thử lại
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
