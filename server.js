// server.js
const express = require("express");
const mysql = require("mysql2");
const bodyParser = require("body-parser");
const cors = require("cors");

const app = express();
app.use(cors());
app.use(bodyParser.json());
app.use(express.static("public"));

const db = mysql.createConnection({
  host: "localhost",
  user: "root",
  password: "Tien673669166", // thay bằng mật khẩu của bạn
  database: "ttcsn",
});

db.connect((err) => {
  if (err) {
    console.error("❌ Lỗi kết nối MySQL:", err);
    return;
  }
  console.log("✅ Đã kết nối MySQL thành công!");
});

// API đăng ký
app.post("/register", (req, res) => {
  const { hoten, sdt, gioitinh, ngayThangNamSinh, cccd, diachi, matkhau } =
    req.body;

  // Kiểm tra dữ liệu rỗng
  if (!hoten || !sdt || !matkhau) {
    return res
      .status(400)
      .json({ message: "Vui lòng nhập đầy đủ thông tin bắt buộc!" });
  }

  // ✅ Kiểm tra định dạng số điện thoại
  if (!/^[0-9]{10,11}$/.test(sdt)) {
    return res
      .status(400)
      .json({ message: "Số điện thoại không hợp lệ! Vui lòng nhập lại." });
  }

  // ✅ Kiểm tra xem số điện thoại đã tồn tại trong bảng khachhang chưa
  const checkSql = "SELECT * FROM khachhang WHERE sdt = ?";
  db.query(checkSql, [sdt], (err, results) => {
    if (err) {
      console.error("Lỗi khi kiểm tra số điện thoại:", err);
      return res
        .status(500)
        .json({ message: "Lỗi máy chủ khi kiểm tra số điện thoại!" });
    }

    if (results.length > 0) {
      // Nếu có ít nhất 1 dòng => sdt đã tồn tại
      return res
        .status(400)
        .json({ message: "Số điện thoại này đã được đăng ký!" });
    }

    // ✅ Nếu chưa có -> cho phép thêm mới
    const insertSql = `
      INSERT INTO khachhang (hoTen, sdt, gioiTinh, ngayThangNamSinh, CCCD, diaChi, matKhau)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `;
    db.query(
      insertSql,
      [hoten, sdt, gioitinh, ngayThangNamSinh, cccd, diachi, matkhau],
      (err2) => {
        if (err2) {
          console.error("Lỗi khi thêm khách hàng:", err2);
          return res.status(500).json({ message: "Đăng ký thất bại!" });
        }
        res.json({ message: "Đăng ký thành công!" });
      }
    );
  });
});

// ================== API ĐĂNG NHẬP ==================
app.post("/login", (req, res) => {
  const { sdt, matkhau } = req.body;

  if (!sdt || !matkhau) {
    return res
      .status(400)
      .json({ message: "Vui lòng nhập số điện thoại và mật khẩu!" });
  }

  const sql = "SELECT * FROM khachhang WHERE sdt = ? AND matKhau = ?";
  db.query(sql, [sdt, matkhau], (err, results) => {
    if (err) {
      console.error("❌ Lỗi khi truy vấn MySQL:", err);
      return res.status(500).json({ message: "Lỗi máy chủ!" });
    }

    if (results.length === 0) {
      return res
        .status(401)
        .json({ message: "Số điện thoại hoặc mật khẩu không đúng!" });
    }

    // Nếu đăng nhập thành công
    console.log("✅ Người dùng đăng nhập:", results[0].hoTen);
    res.json({
      message: "Đăng nhập thành công!",
      user: {
        id: results[0].id,
        hoTen: results[0].hoTen,
        sdt: results[0].sdt,
      },
    });
  });
});

// 📌 API lấy danh sách khoa
app.get("/api/khoa", (req, res) => {
  const sql = "SELECT idKhoa, tenKhoa FROM KHOA";
  db.query(sql, (err, results) => {
    if (err) {
      console.error("❌ Lỗi khi lấy danh sách khoa:", err);
      return res.status(500).json({ message: "Lỗi máy chủ khi lấy khoa" });
    }
    res.json(results);
  });
});

// 📌 API lấy danh sách bác sĩ theo khoa
app.get("/api/bacsi/:idKhoa", (req, res) => {
  const idKhoa = req.params.idKhoa;
  const sql = `
		SELECT idBacSi, hoTenBacSi, hocVi
		FROM BACSI
		WHERE idKhoa = ?
	`;
  db.query(sql, [idKhoa], (err, results) => {
    if (err) {
      console.error("❌ Lỗi khi lấy danh sách bác sĩ:", err);
      return res.status(500).json({ message: "Lỗi máy chủ khi lấy bác sĩ" });
    }
    res.json(results);
  });
});

// 📌 API đặt lịch khám

app.post("/api/dat-lich", (req, res) => {
  const { hoTen, lyDo, idKH, idBacSi, idKhoa, ngayKham, gioKham } = req.body;

  if (!hoTen || !idBacSi || !idKhoa || !ngayKham || !gioKham) {
    return res.status(400).json({ message: "Thiếu thông tin đặt lịch!" });
  }

  const sql = `
		INSERT INTO LICHKHAM (hoTen, lyDo, ngayKham, gioKham, idKH, idBacSi, idKhoa)
		VALUES (?, ?, ?, ?, ?, ?, ?)
	`;

  db.query(
    sql,
    [hoTen, lyDo || null, ngayKham, gioKham, idKH || null, idBacSi, idKhoa],
    (err, result) => {
      if (err) {
        console.error("❌ Lỗi khi đặt lịch khám:", err);
        return res.status(500).json({ message: "Đặt lịch thất bại!" });
      }
      console.log("✅ Đặt lịch thành công:", result.insertId);
      res.json({ message: "Đặt lịch khám thành công!" });
    }
  );
});

app.listen(3000, () => {
  console.log("🌐 Server chạy tại http://localhost:3000");
});
