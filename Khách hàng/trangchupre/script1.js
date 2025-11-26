const chatBtn = document.getElementById("chatBtn");
const chatWindow = document.getElementById("chatWindow");
const closeChat = document.getElementById("closeChat");
const chatBody = document.getElementById("chatBody");
const userInput = document.getElementById("userInput");
const sendBtn = document.getElementById("sendBtn");

// Bấm vào nút -> mở hộp chat
chatBtn.onclick = () => {
	chatWindow.style.display = "flex";
};
closeChat.onclick = () => {
	chatWindow.style.display = "none";
};
sendBtn.onclick = sendMessage;
userInput.addEventListener("keypress", (e) => {
	if (e.key === "Enter") sendMessage();
});

function sendMessage() {
	const msg = userInput.value.trim();
	if (!msg) return;
	const userMsg = document.createElement("div");
	userMsg.className = "chat-message user";
	userMsg.textContent = msg;
	chatBody.appendChild(userMsg);
	userInput.value = "";
	chatBody.scrollTop = chatBody.scrollHeight;

	setTimeout(() => {
		const botMsg = document.createElement("div");
		botMsg.className = "chat-message bot";
		botMsg.textContent = "ICare: Tôi đã nhận được tin nhắn của bạn!";
		chatBody.appendChild(botMsg);
		chatBody.scrollTop = chatBody.scrollHeight;
	}, 600);
}

// ================== CÁC MODAL ==================
const modal = document.getElementById("modalAuth");
const btnDatLich = document.getElementById("btnDatLich");
const btnHoSo = document.getElementById("btnHoSo");
const closeModal = document.getElementById("closeModal");

const formLogin = document.getElementById("formLogin");
const formRegister = document.getElementById("formRegister");
const switchToRegister = document.getElementById("switchToRegister");
const switchToLogin = document.getElementById("switchToLogin");

const headerLogin = document.getElementById("headerLogin");
const headerRegister = document.getElementById("headerRegister");

function openModal(type = "login") {
	modal.style.display = "flex";
	if (type === "login") {
		formLogin.style.display = "block";
		formRegister.style.display = "none";
	} else {
		formLogin.style.display = "none";
		formRegister.style.display = "block";
	}
}

btnDatLich.onclick = () => openModal("login");
btnHoSo.onclick = () => openModal("login");
headerLogin.onclick = () => openModal("login");
headerRegister.onclick = () => openModal("register");

closeModal.onclick = () => (modal.style.display = "none");
window.onclick = (e) => {
	if (e.target === modal) modal.style.display = "none";
};

switchToRegister.onclick = () => openModal("register");
switchToLogin.onclick = () => openModal("login");

// ================== OTP & RESET MẬT KHẨU ==================
let otpCode = "123456";

function openForm() {
	document.getElementById("overlay").classList.add("active");
	showStep(1);
}

function closeForm() {
	document.getElementById("overlay").classList.remove("active");
	document
		.querySelectorAll(".container")
		.forEach((c) => c.classList.add("hidden"));
}

function showStep(step) {
	document
		.querySelectorAll(".container")
		.forEach((c) => c.classList.add("hidden"));
	document.getElementById("step" + step).classList.remove("hidden");
}

function sendOTP() {
	const error = document.getElementById("error1");
	error.textContent = "";
	showStep(2);
	alert("OTP giả lập được gửi: " + otpCode);
}

function verifyOTP() {
	const otp = document.getElementById("otp").value;
	const error = document.getElementById("error2");
	if (otp !== otpCode) {
		error.textContent = "Mã OTP không đúng hoặc đã hết hạn!";
		return;
	}
	error.textContent = "";
	showStep(3);
}

function resendOTP() {
	alert("Mã OTP mới đã được gửi!");
}

function resetPassword() {
	const pass1 = document.getElementById("newPass").value;
	const pass2 = document.getElementById("confirmPass").value;
	const error = document.getElementById("error3");
	const success = document.getElementById("successMsg");

	if (pass1.length < 6) {
		error.textContent = "Mật khẩu phải có ít nhất 6 ký tự!";
		return;
	}
	if (pass1 !== pass2) {
		error.textContent = "Mật khẩu nhập lại không khớp!";
		return;
	}

	error.textContent = "";
	success.textContent = "Đặt lại mật khẩu thành công! Đang chuyển hướng...";
	setTimeout(() => {
		alert("Chuyển đến trang Tài khoản của bạn");
		closeForm();
	}, 1500);
}

// ================== XỬ LÝ ĐĂNG KÝ NGƯỜI DÙNG ==================
const registerForm = document.getElementById("formRegister");

if (registerForm) {
	registerForm.addEventListener("submit", async (e) => {
		e.preventDefault();

		const hoten = document.getElementById("hoten").value.trim();
		const sdt = document.getElementById("sdt").value.trim();
		const gioitinh = document.getElementById("gioitinh").value;
		const ngayThangNamSinh = document.getElementById("ngayThangNamSinh").value;
		const cccd = document.getElementById("cccd").value.trim();
		const diachi = document.getElementById("diachi").value.trim();
		const matkhau = document.getElementById("matkhau").value.trim();

		if (!hoten || !sdt || !matkhau) {
			alert("Vui lòng nhập đầy đủ thông tin bắt buộc!");
			return;
		// ✅ Thêm đoạn kiểm tra định dạng số điện thoại
			if (!/^[0-9]{10,11}$/.test(sdt)) {
				alert("Số điện thoại không hợp lệ! Vui lòng nhập lại.");
				return;
			}
		}

		try {
			const res = await fetch("http://localhost:3000/register", {
				method: "POST",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify({
					hoten,
					sdt,
					gioitinh,
					ngayThangNamSinh,
					cccd,
					diachi,
					matkhau,
				}),
			});

			const data = await res.json();
			if (res.ok) {
				alert(data.message);
				openModal("login");
			} else {
				alert("❌ " + data.message);
			}
		} catch (err) {
			console.error("Lỗi:", err);
			alert("Không thể kết nối server!");
		}
	});
}

// ================== XỬ LÝ ĐĂNG NHẬP NGƯỜI DÙNG ==================
const loginBtn = document.getElementById("btnLogin");

if (loginBtn) {
	loginBtn.addEventListener("click", async () => {
		const sdtInput = document
			.querySelector("#formLogin input[type='number']")
			.value.trim();
		const matkhauInput = document
			.querySelector("#formLogin input[type='password']")
			.value.trim();

		if (!sdtInput || !matkhauInput) {
			alert("Vui lòng nhập đầy đủ số điện thoại và mật khẩu!");
			return;
		}

		try {
			const res = await fetch("http://localhost:3000/login", {
				method: "POST",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify({ sdt: sdtInput, matkhau: matkhauInput }),
			});

			const data = await res.json();

			if (res.ok) {
				alert("✅ Đăng nhập thành công!");

				// ✅ thêm dòng này để lưu trạng thái đăng nhập
				localStorage.setItem("loggedIn", "true");

				modal.style.display = "none"; // đóng modal
				window.location.href = "../trangchu/trangchu1.html"; // chuyển sang trang chính
			} else {
				alert("❌ " + data.message);
			}
		} catch (error) {
			console.error("Lỗi khi đăng nhập:", error);
			alert("Không thể kết nối đến server!");
		}
	});
}
