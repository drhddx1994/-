const express = require('express');
const multer = require('multer');
const path = require('path');
const http = require('http');
const socketIo = require('socket.io');
const fs = require('fs');

// 创建Express应用
const app = express();
const server = http.createServer(app);
const io = socketIo(server);

// 设置静态文件目录
app.use(express.static(path.join(__dirname, 'public')));

// 配置文件存储
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadDir = path.join(__dirname, 'uploads');
    if (!fs.existsSync(uploadDir)){
      fs.mkdirSync(uploadDir);
    }
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    cb(null, Date.now() + '-' + file.originalname);
  }
});

// 创建multer实例
const upload = multer({
  storage: storage,
  limits: {
    fileSize: 500 * 1024 * 1024, // 500MB
  },
});

// 处理文件上传
app.post('/upload', upload.single('file'), (req, res) => {
  if (!req.file) {
    return res.status(400).send('没有文件被上传');
  }

  const fileInfo = {
    name: req.file.originalname,
    path: req.file.path,
    size: req.file.size,
    mimetype: req.file.mimetype,
    uploadTime: new Date().toISOString()
  };

  // 广播文件上传信息给所有客户端
  io.emit('fileUploaded', fileInfo);

  res.json({
    success: true,
    message: '文件上传成功',
    file: fileInfo
  });
});

// 获取文件列表
app.get('/files', (req, res) => {
  const uploadDir = path.join(__dirname, 'uploads');
  if (!fs.existsSync(uploadDir)){
    return res.json([]);
  }

  fs.readdir(uploadDir, (err, files) => {
    if (err) {
      return res.status(500).json({ success: false, message: '读取文件列表失败' });
    }

    const fileList = [];
    files.forEach(file => {
      const filePath = path.join(uploadDir, file);
      const stats = fs.statSync(filePath);
      fileList.push({
        name: file.split('-').slice(1).join('-'), // 移除时间戳
        originalName: file,
        size: stats.size,
        mtime: stats.mtime.toISOString()
      });
    });

    res.json(fileList);
  });
});

// 下载文件
app.get('/download/:fileName', (req, res) => {
  const fileName = req.params.fileName;
  const filePath = path.join(__dirname, 'uploads', fileName);

  if (fs.existsSync(filePath)) {
    const originalName = fileName.split('-').slice(1).join('-');
    res.download(filePath, originalName, (err) => {
      if (err) {
        res.status(500).send('文件下载失败');
      }
    });
  } else {
    res.status(404).send('文件不存在');
  }
});

// 获取本地IP地址
app.get('/local-ip', (req, res) => {
  res.send(getLocalIP());
});

// WebSocket连接处理
io.on('connection', (socket) => {
  console.log('新客户端连接:', socket.id);

  // 发送当前文件列表给新连接的客户端
  const uploadDir = path.join(__dirname, 'uploads');
  if (fs.existsSync(uploadDir)){
    fs.readdir(uploadDir, (err, files) => {
      if (!err) {
        const fileList = [];
        files.forEach(file => {
          const filePath = path.join(uploadDir, file);
          const stats = fs.statSync(filePath);
          fileList.push({
            name: file.split('-').slice(1).join('-'),
            originalName: file,
            size: stats.size,
            mtime: stats.mtime.toISOString()
          });
        });
        socket.emit('fileList', fileList);
      }
    });
  }

  socket.on('disconnect', () => {
    console.log('客户端断开连接:', socket.id);
  });
});

// 创建public目录
const publicDir = path.join(__dirname, 'public');
if (!fs.existsSync(publicDir)){
  fs.mkdirSync(publicDir);
}

// 设置端口并启动服务器
const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
  console.log(`服务器运行在 http://localhost:${PORT}`);
  console.log(`局域网访问地址: http://${getLocalIP()}:${PORT}`);
});

// 获取本地IP地址
function getLocalIP() {
  const interfaces = require('os').networkInterfaces();
  for (const devName in interfaces) {
    const iface = interfaces[devName];
    for (let i = 0; i < iface.length; i++) {
      const alias = iface[i];
      if (alias.family === 'IPv4' && alias.address !== '127.0.0.1' && !alias.internal) {
        return alias.address;
      }
    }
  }
  return '127.0.0.1';
}