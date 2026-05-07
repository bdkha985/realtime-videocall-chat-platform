import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router";
import { motion } from "motion/react";
import { Eye, EyeOff, MessageCircle, Mail, Lock } from "lucide-react";
import { ImageWithFallback } from "./figma/ImageWithFallback";
import { Button } from "./login_register_ui/button";
import { Input } from "./login_register_ui/input";
import { Label } from "./login_register_ui/label";
import { authService } from "../../services/auth.service";

export function Login() {
  const [showPassword, setShowPassword] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const navigate = useNavigate();

  useEffect(() => {
  const storedUser = localStorage.getItem("currentUser");
  const token = localStorage.getItem("access_token");


  if (storedUser && token) {
    try {
      const user = JSON.parse(storedUser);
      navigate(user.role === 'admin' ? '/admin' : '/chat');
    } catch (e) {
      localStorage.removeItem("currentUser");
    }
  }
}, [navigate]);

  const [errorMessage, setErrorMessage] = useState("");
  const [isLoading, setIsLoading] = useState(false);

const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage("");
    setIsLoading(true);

    try {

      const response = await authService.login({ email, password });

      if (response.success) {

        localStorage.setItem("currentUser", JSON.stringify(response.user));

        if (response.user.role === 'admin') {
          navigate('/admin');
        } else {
          navigate('/chat');
        }
      } else {
        setErrorMessage(response.message || "Đăng nhập thất bại");
      }

    } catch (error: any) {

      console.error("Lỗi thực sự khiến code bị sụp:", error);

      setErrorMessage(
        error.response?.data?.message ||
        "Lỗi kết nối đến Server. Vui lòng thử lại!"
      );
    } finally {
      setIsLoading(false);
    }
  };

  const handleSocialLogin = (provider: string) => {
    console.log(`Login with ${provider}`);
  };

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-gradient-to-br from-gray-900 via-gray-950 to-purple-950">
      {}
      <motion.div
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.6 }}
        className="hidden lg:flex lg:w-1/2 bg-gradient-to-br from-[#0066FF] to-[#6B46C1] p-12 flex-col justify-center items-center relative overflow-hidden"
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
          <h1 className="text-5xl mb-4">Chào mừng trở lại</h1>
          <p className="text-xl text-blue-100 max-w-md">
            Kết nối tức thì với bạn bè và đồng nghiệp. Luôn giữ liên lạc, chia sẻ khoảnh khắc và không bao giờ bỏ lỡ một cuộc trò chuyện.
          </p>
        </div>
      </motion.div>

      {}
      <div className="flex-1 flex items-center justify-center p-6 lg:p-12">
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
              className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-br from-[#0066FF] to-[#6B46C1] rounded-2xl mb-4"
            >
              <MessageCircle size={32} className="text-white" />
            </motion.div>
            <h2 className="text-3xl mb-2 text-white">Chào mừng trở lại</h2>
            <p className="text-gray-400">Đăng nhập để tiếp tục trò chuyện</p>
          </div>

          {}
          <div className="bg-gray-900 rounded-2xl shadow-2xl p-8 border border-gray-800">
            <div className="hidden lg:block mb-8">
              <h2 className="text-3xl mb-2 text-white">Đăng nhập</h2>
              <p className="text-gray-400">Nhập thông tin đăng nhập của bạn để truy cập tài khoản</p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5">
              {}
              <div className="space-y-2">
                <Label htmlFor="email" className="text-gray-200">Email</Label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" size={20} />
                  <Input
                    id="email"
                    type="text"
                    placeholder="Nhập email của bạn"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="pl-11 h-12 rounded-xl bg-gray-800 border-gray-700 text-white placeholder:text-gray-500 focus:border-[#0066FF] focus:ring-[#0066FF]/20 transition-all"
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
                    placeholder="Nhập mật khẩu"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="pl-11 pr-11 h-12 rounded-xl bg-gray-800 border-gray-700 text-white placeholder:text-gray-500 focus:border-[#0066FF] focus:ring-[#0066FF]/20 transition-all"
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
              </div>

              {}
              {errorMessage && (
                <div className="text-red-400 text-sm font-medium mt-1">
                  {errorMessage}
                </div>
              )}

              {}
              <div className="flex justify-end">
                <Link
                  to="/forgot-password"
                  className="text-[#0066FF] hover:text-[#3385FF] transition-colors"
                >
                  Quên mật khẩu?
                </Link>
              </div>

              {}
              <div className="relative my-8">
                <motion.div
                  initial={{ scaleX: 0 }}
                  animate={{ scaleX: 1 }}
                  transition={{ duration: 0.8, delay: 0.3 }}
                  className="h-px bg-gradient-to-r from-transparent via-blue-500/50 to-transparent"
                />
              </div>

              {}
              <Button
                type="submit"
                disabled={isLoading}
                className="w-full h-12 bg-gradient-to-r from-[#0066FF] to-[#6B46C1] hover:from-[#0052CC] hover:to-[#5A3AA8] text-white rounded-xl shadow-lg hover:shadow-xl transition-all disabled:opacity-70 disabled:cursor-not-allowed"
              >
                {isLoading ? "Signing In..." : "Sign In"}
              </Button>
            </form>

            {}
            <p className="mt-6 text-center text-gray-400">
              Chưa có tài khoản?{" "}
              <Link
                to="/register"
                className="text-[#0066FF] hover:text-[#3385FF] transition-colors"
              >
                Đăng ký ngay
              </Link>
            </p>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
