import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router";
import { motion, AnimatePresence } from "motion/react";
import { Eye, EyeOff, MessageCircle, Mail, Lock, User, CheckCircle2, XCircle } from "lucide-react";
import axios from "axios";
import { ImageWithFallback } from "./figma/ImageWithFallback";
import { Button } from "./login_register_ui/button";
import { Input } from "./login_register_ui/input";
import { Label } from "./login_register_ui/label";
import { Progress } from "./login_register_ui/progress";
import { authService } from "../../services/auth.service";

interface PasswordStrength {
  score: number;
  label: string;
  color: string;
}

export function Register() {
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [formData, setFormData] = useState({
    username: "",
    email: "",
    password: "",
    confirmPassword: "",
  });

  const [passwordStrength, setPasswordStrength] = useState<PasswordStrength>({
    score: 0,
    label: "",
    color: "#E5E7EB",
  });
  const [passwordsMatch, setPasswordsMatch] = useState(true);

  const [errorMessage, setErrorMessage] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const navigate = useNavigate();

  const calculatePasswordStrength = (password: string): PasswordStrength => {
    let score = 0;
    if (password.length === 0) return { score: 0, label: "", color: "#E5E7EB" };
    if (password.length >= 8) score += 25;
    if (password.length >= 12) score += 10;
    if (/[a-z]/.test(password) && /[A-Z]/.test(password)) score += 20;
    if (/\d/.test(password)) score += 20;
    if (/[^a-zA-Z0-9]/.test(password)) score += 25;

    if (score < 40) return { score, label: "Weak", color: "#EF4444" };
    if (score < 70) return { score, label: "Fair", color: "#F59E0B" };
    if (score < 90) return { score, label: "Good", color: "#3B82F6" };
    return { score: 100, label: "Strong", color: "#10B981" };
  };

  useEffect(() => {
    setPasswordStrength(calculatePasswordStrength(formData.password));
  }, [formData.password]);

  useEffect(() => {
    if (formData.confirmPassword) {
      setPasswordsMatch(formData.password === formData.confirmPassword);
    } else {
      setPasswordsMatch(true);
    }
  }, [formData.password, formData.confirmPassword]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (formData.password !== formData.confirmPassword) return;
    if (passwordStrength.score < 40) return;

    setErrorMessage("");
    setIsLoading(true);

    try {

      const response = await authService.register({
        username: formData.username,
        email: formData.email,
        password: formData.password
      });

      if (response.success) {

        setShowSuccessModal(true);
      }
    } catch (error: any) {
      if (error.response) {
        setErrorMessage(error.response.data.message);
      } else {
        setErrorMessage("Lỗi kết nối máy chủ. Vui lòng thử lại sau.");
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleSocialLogin = (provider: string) => {
    console.log(`Register with ${provider}`);
  };

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-gradient-to-br from-purple-950 via-gray-950 to-gray-900 relative">
      {}
      <div className="flex-1 flex items-center justify-center p-6 lg:p-12 order-2 lg:order-1">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.2 }}
          className="w-full max-w-md"
        >
          {}
          <div className="lg:hidden text-center mb-8">
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ type: "spring", stiffness: 200 }}
              className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-br from-[#6B46C1] to-[#0066FF] rounded-2xl mb-4"
            >
              <MessageCircle size={32} className="text-white" />
            </motion.div>
            <h2 className="text-3xl mb-2 text-white">Tạo tài khoản</h2>
            <p className="text-gray-400">Tham gia cộng đồng của chúng tôi ngay hôm nay</p>
          </div>

          {}
          <div className="bg-gray-900 rounded-2xl shadow-2xl p-8 border border-gray-800 relative z-10">
            <div className="hidden lg:block mb-8">
              <h2 className="text-3xl mb-2 text-white">Tạo tài khoản</h2>
              <p className="text-gray-400">Điền thông tin của bạn để bắt đầu</p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5">
              {}
              <div className="space-y-2">
                <Label htmlFor="username" className="text-gray-200">Tên tài khoản</Label>
                <div className="relative">
                  <User className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" size={20} />
                  <Input
                    id="username"
                    type="text"
                    placeholder="Nhập tên người dùng"
                    value={formData.username}
                    onChange={(e) => setFormData({ ...formData, username: e.target.value })}
                    className="pl-11 h-12 rounded-xl bg-gray-800 border-gray-700 text-white placeholder:text-gray-500 focus:border-[#6B46C1] focus:ring-[#6B46C1]/20 transition-all"
                    required
                  />
                </div>
              </div>

              {}
              <div className="space-y-2">
                <Label htmlFor="email" className="text-gray-200">Email</Label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" size={20} />
                  <Input
                    id="email"
                    type="email"
                    placeholder="Nhập email"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    className="pl-11 h-12 rounded-xl bg-gray-800 border-gray-700 text-white placeholder:text-gray-500 focus:border-[#6B46C1] focus:ring-[#6B46C1]/20 transition-all"
                    required
                  />
                </div>
              </div>

              {}
              <div className="space-y-2">
                <Label htmlFor="password" className="text-gray-200">Mật khẩu</Label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" size={20} />
                  <Input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    placeholder="Tạo mật khẩu"
                    value={formData.password}
                    onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                    className="pl-11 pr-11 h-12 rounded-xl bg-gray-800 border-gray-700 text-white placeholder:text-gray-500 focus:border-[#6B46C1] focus:ring-[#6B46C1]/20 transition-all"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-300 transition-colors"
                  >
                    {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                  </button>
                </div>
                {formData.password && (
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <Progress
                        value={passwordStrength.score}
                        className="flex-1 h-2 bg-gray-800"
                        style={
                          {
                            "--progress-background": passwordStrength.color,
                          } as React.CSSProperties
                        }
                      />
                      <span className="ml-3 text-sm" style={{ color: passwordStrength.color }}>
                        {passwordStrength.label}
                      </span>
                    </div>
                    <div className="text-xs text-gray-400 space-y-1">
                      <p className="flex items-center gap-1">
                        {formData.password.length >= 8 ? (
                          <CheckCircle2 size={14} className="text-green-500" />
                        ) : (
                          <XCircle size={14} className="text-gray-600" />
                        )}
                        Ít nhất 8 ký tự
                      </p>
                      <p className="flex items-center gap-1">
                        {/[A-Z]/.test(formData.password) && /[a-z]/.test(formData.password) ? (
                          <CheckCircle2 size={14} className="text-green-500" />
                        ) : (
                          <XCircle size={14} className="text-gray-600" />
                        )}
                        Chữ hoa và chữ thường
                      </p>
                      <p className="flex items-center gap-1">
                        {/\d/.test(formData.password) ? (
                          <CheckCircle2 size={14} className="text-green-500" />
                        ) : (
                          <XCircle size={14} className="text-gray-600" />
                        )}
                        Có ít nhất một số
                      </p>
                    </div>
                  </div>
                )}
              </div>

              {}
              <div className="space-y-2">
                <Label htmlFor="confirmPassword" className="text-gray-200">Xác nhận mật khẩu</Label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" size={20} />
                  <Input
                    id="confirmPassword"
                    type={showConfirmPassword ? "text" : "password"}
                    placeholder="Nhập lại mật khẩu"
                    value={formData.confirmPassword}
                    onChange={(e) => setFormData({ ...formData, confirmPassword: e.target.value })}
                    className={`pl-11 pr-11 h-12 rounded-xl bg-gray-800 border-gray-700 text-white placeholder:text-gray-500 focus:border-[#6B46C1] focus:ring-[#6B46C1]/20 transition-all ${
                      !passwordsMatch && formData.confirmPassword ? "border-red-500" : ""
                    }`}
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-300 transition-colors"
                  >
                    {showConfirmPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                  </button>
                </div>
                {!passwordsMatch && formData.confirmPassword && (
                  <p className="text-sm text-red-400 flex items-center gap-1">
                    <XCircle size={14} />
                    Mật khẩu không khớp
                  </p>
                )}
              </div>

              {}
              {errorMessage && (
                <div className="text-red-400 text-sm font-medium mt-1">
                  {errorMessage}
                </div>
              )}

              {}
              <div className="relative my-8">
                <motion.div
                  initial={{ scaleX: 0 }}
                  animate={{ scaleX: 1 }}
                  transition={{ duration: 0.8, delay: 0.3 }}
                  className="h-px bg-gradient-to-r from-transparent via-purple-500/50 to-transparent"
                />
              </div>

              {}
              <Button
                type="submit"
                disabled={isLoading || !passwordsMatch || passwordStrength.score < 40}
                className="w-full h-12 bg-gradient-to-r from-[#6B46C1] to-[#0066FF] hover:from-[#5A3AA8] hover:to-[#0052CC] text-white rounded-xl shadow-lg hover:shadow-xl transition-all disabled:opacity-70 disabled:cursor-not-allowed"
              >
                {isLoading ? "Creating Account..." : "Create Account"}
              </Button>
            </form>

            {}
            <p className="mt-6 text-center text-gray-400">
              Đã có tài khoản?{" "}
              <Link
                to="/"
                className="text-[#6B46C1] hover:text-[#8B6DE1] transition-colors"
              >
                Đăng nhập
              </Link>
            </p>
          </div>
        </motion.div>
      </div>

      {}
      <motion.div
        initial={{ opacity: 0, x: 20 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.6 }}
        className="hidden lg:flex lg:w-1/2 bg-gradient-to-br from-[#6B46C1] to-[#0066FF] p-12 flex-col justify-center items-center relative overflow-hidden order-1 lg:order-2"
      >
        <div className="relative z-10 text-center text-white">
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ delay: 0.2, type: "spring", stiffness: 200 }}
            className="mb-8 inline-block"
          >
            <MessageCircle size={80} strokeWidth={1.5} />
          </motion.div>
          <h1 className="text-5xl mb-4">Tham gia cuộc trò chuyện</h1>
          <p className="text-xl text-purple-100 max-w-md">
            Tạo tài khoản và bắt đầu kết nối với mọi người trên toàn thế giới. Nhắn tin thời gian thực đơn giản và bảo mật.
          </p>
        </div>
      </motion.div>

      {}
      <AnimatePresence>
        {showSuccessModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm px-4"
          >
            <motion.div
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: 20 }}
              className="bg-gray-900 border border-gray-700 p-8 rounded-2xl shadow-2xl max-w-sm w-full text-center relative overflow-hidden"
            >
              {}
              <div className="absolute top-0 left-1/2 -translate-x-1/2 w-32 h-32 bg-green-500/20 blur-3xl rounded-full pointer-events-none" />

              <div className="relative z-10">
                <div className="w-16 h-16 bg-green-500/20 text-green-400 rounded-full flex items-center justify-center mx-auto mb-5">
                  <CheckCircle2 size={36} strokeWidth={2.5} />
                </div>
                <h3 className="text-2xl font-bold text-white mb-3">Đăng ký thành công!</h3>
                <p className="text-gray-400 mb-8 text-sm leading-relaxed">
                  Tài khoản của bạn đã được tạo. Vui lòng kiểm tra hộp thư email của bạn để xác nhận tài khoản nhé.
                </p>

                <Button
                  onClick={() => navigate("/")}
                  className="w-full h-12 bg-gradient-to-r from-[#6B46C1] to-[#0066FF] hover:from-[#5A3AA8] hover:to-[#0052CC] text-white rounded-xl shadow-lg transition-all font-medium text-lg"
                >
                  Đăng nhập ngay
                </Button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
