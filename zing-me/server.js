// Zing Me (bản khôi phục hoài niệm) - máy chủ Node thuần, không cần cài thêm gói.
// Chạy: node server.js  ->  http://localhost:5173
const http = require('http');
const fs = require('fs');
const path = require('path');

const PORT = process.env.PORT || 5173;
const ROOT = __dirname;
const DATA_FILE = path.join(ROOT, 'data.json');
const PUBLIC_DIR = path.join(ROOT, 'public');

function seed() {
  return {
    me: 'anh-thanh',
    users: [
      { id: 'anh-thanh', name: 'Anh Thanh', nick: 'thanh.admin', city: 'TP. Hồ Chí Minh', job: 'Quản trị viên', mood: 'Khôi phục lại Zing Me cho vui nhà vui cửa 😊', color: '#1b7fd4', flowers: 128, friends: ['hang', 'quyen', 'minh-anh', 'tuan', 'linh', 'phuong'] },
      { id: 'hang', name: 'Thư ký Hằng', nick: 'hang.thuky', city: 'TP. Hồ Chí Minh', job: 'Thư ký', mood: 'Chăm chỉ tưới bông cho mọi người mỗi sáng 🌸', color: '#e91e63', flowers: 256, friends: ['anh-thanh', 'quyen', 'linh'] },
      { id: 'quyen', name: 'Thư ký Quyên', nick: 'quyen.thuky', city: 'TP. Hồ Chí Minh', job: 'Thư ký', mood: 'Vừa dựng lại Zing Me xong nè anh!', color: '#9c27b0', flowers: 198, friends: ['anh-thanh', 'hang', 'minh-anh'] },
      { id: 'minh-anh', name: 'Minh Anh', nick: 'minhanh.9x', city: 'Hà Nội', job: 'Thiết kế đồ họa', mood: 'Nhớ Khu Vườn Trên Mây quá đi thôi ☁️', color: '#ff9800', flowers: 87, friends: ['anh-thanh', 'quyen'] },
      { id: 'tuan', name: 'Tuấn Anh', nick: 'tuan.gunny', city: 'Đà Nẵng', job: 'Kỹ sư phần mềm', mood: 'Ai còn nhớ Gunny không? Vào hội nhóm ôn lại kỷ niệm!', color: '#009688', flowers: 64, friends: ['anh-thanh'] },
      { id: 'linh', name: 'Khánh Linh', nick: 'linh.bong', city: 'Cần Thơ', job: 'Giáo viên', mood: 'Tưới bông cho nhà mình thêm tươi 🌼', color: '#f44336', flowers: 142, friends: ['anh-thanh', 'hang'] },
      { id: 'phuong', name: 'Thu Phương', nick: 'phuong.hat', city: 'Huế', job: 'Ca sĩ nghiệp dư', mood: 'Nghe nhạc Zing MP3 cả ngày không chán 🎵', color: '#3f51b5', flowers: 93, friends: ['anh-thanh'] },
      { id: 'duc', name: 'Minh Đức', nick: 'duc.nongtrai', city: 'Bình Dương', job: 'Chủ nông trại vui vẻ', mood: 'Nông trại của tui sắp thu hoạch rồi!', color: '#4caf50', flowers: 45, friends: [] },
      { id: 'trang', name: 'Huyền Trang', nick: 'trang.meo', city: 'Hải Phòng', job: 'Sinh viên', mood: 'Mới tham gia Zing Me, mọi người kết bạn với mình nhé!', color: '#795548', flowers: 21, friends: [] }
    ],
    groups: [
      { id: 'hoai-niem', name: 'Hội Hoài Niệm Zing Me 2009', desc: 'Nơi tụ họp của thế hệ 8x, 9x từng gắn bó với me.zing.vn. Chia sẻ kỷ niệm, ảnh cũ và những câu chuyện ngày xưa.', members: ['anh-thanh', 'hang', 'quyen', 'minh-anh', 'tuan', 'linh'], color: '#1b7fd4', icon: '🏠' },
      { id: 'khu-vuon', name: 'Khu Vườn Trên Mây', desc: 'Hội những người mê trồng cây, nuôi thú trên mây. Khoe vườn, trao đổi hạt giống và tưới bông cho nhau.', members: ['anh-thanh', 'minh-anh', 'linh', 'duc'], color: '#4caf50', icon: '☁️' },
      { id: 'gunny', name: 'Gunny - Gà Chiến Huyền Thoại', desc: 'Ôn lại những trận bắn gà nảy lửa, chia sẻ mẹo căn góc, đo gió và kỷ niệm leo rank.', members: ['tuan', 'anh-thanh', 'duc'], color: '#ff9800', icon: '🐔' },
      { id: 'nhac-xua', name: 'Nhạc Xưa - Zing MP3 Một Thời', desc: 'Chia sẻ những bài hát làm mưa làm gió trên Zing MP3 những năm 2009-2012.', members: ['phuong', 'hang', 'trang'], color: '#e91e63', icon: '🎵' }
    ],
    posts: [
      { id: 'p1', groupId: 'hoai-niem', author: 'hang', text: 'Chào cả nhà! Zing Me đã trở lại rồi đây. Ai còn nhớ cảm giác sáng dậy vào tưới bông trang cá nhân của bạn bè không?', time: 'Hôm nay 08:15', likes: 24 },
      { id: 'p2', groupId: 'hoai-niem', author: 'tuan', text: 'Ngày xưa tui thức tới 2 giờ sáng cày Nông Trại Vui Vẻ, bị mẹ mắng hoài. Giờ nghĩ lại thấy vui ghê!', time: 'Hôm nay 09:02', likes: 18 },
      { id: 'p3', groupId: 'khu-vuon', author: 'minh-anh', text: 'Vườn trên mây của mình vừa nở hoa hướng dương. Mọi người ghé tưới bông giúp mình với nhé 🌻', time: 'Hôm qua 20:40', likes: 31 },
      { id: 'p4', groupId: 'gunny', author: 'tuan', text: 'Công thức căn góc 65 độ huyền thoại, ai còn thuộc không? Vào đây điểm danh nào!', time: 'Hôm qua 21:15', likes: 12 },
      { id: 'p5', groupId: 'nhac-xua', author: 'phuong', text: 'Playlist nhạc xưa 2009 của mình đã sẵn sàng. Bài đầu tiên chắc chắn là "Con Đường Mưa" rồi 🎶', time: 'Hôm qua 19:30', likes: 27 }
    ],
    wall: [
      { id: 'w1', to: 'anh-thanh', from: 'hang', type: 'flower', flower: '🌸', text: 'Tưới bông cho anh Thanh nè, chúc anh một ngày thật tươi!', time: 'Hôm nay 07:45' },
      { id: 'w2', to: 'anh-thanh', from: 'quyen', type: 'flower', flower: '🌻', text: 'Em tặng anh bó hướng dương, Zing Me khôi phục xong rồi anh ơi!', time: 'Hôm nay 08:20' },
      { id: 'w3', to: 'anh-thanh', from: 'linh', type: 'flower', flower: '🌼', text: 'Ghé nhà anh tưới bông, nhà anh lúc nào cũng đông vui!', time: 'Hôm qua 21:05' },
      { id: 'w4', to: 'hang', from: 'anh-thanh', type: 'flower', flower: '🌹', text: 'Tặng Hằng đóa hồng, cảm ơn em luôn chăm chỉ.', time: 'Hôm qua 20:12' },
      { id: 'w5', to: 'quyen', from: 'hang', type: 'flower', flower: '🌷', text: 'Tưới bông cho Quyên, làm việc tốt lắm em!', time: 'Hôm qua 18:30' }
    ]
  };
}

function load() {
  try { return JSON.parse(fs.readFileSync(DATA_FILE, 'utf8')); }
  catch { const d = seed(); save(d); return d; }
}
function save(d) { fs.writeFileSync(DATA_FILE, JSON.stringify(d, null, 2), 'utf8'); }
let db = load();
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
const now = () => 'Vừa xong';

function send(res, code, body, type = 'application/json; charset=utf-8') {
  res.writeHead(code, { 'Content-Type': type, 'Cache-Control': 'no-store' });
  res.end(typeof body === 'string' || Buffer.isBuffer(body) ? body : JSON.stringify(body));
}
function readBody(req) {
  return new Promise(resolve => {
    let s = '';
    req.on('data', c => { s += c; if (s.length > 3200000) req.destroy(); });
    req.on('end', () => { try { resolve(JSON.parse(s || '{}')); } catch { resolve({}); } });
  });
}

const MIME = { '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.png': 'image/png', '.jpg': 'image/jpeg', '.ico': 'image/x-icon', '.svg': 'image/svg+xml' };

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, 'http://localhost');
  const p = url.pathname;

  if (p === '/api/state') return send(res, 200, db);

  if (req.method === 'POST' && p === '/api/groups') {
    const b = await readBody(req);
    const name = typeof b.name === 'string' ? b.name.trim().slice(0, 80) : '';
    if (!name) return send(res, 400, { error: 'Thiếu tên nhóm' });
    const desc = typeof b.desc === 'string' ? b.desc.trim().slice(0, 500) : '';
    const g = { id: uid(), name, desc: desc || 'Hội nhóm mới trên Zing Me.', members: [db.me], color: '#1b7fd4', icon: typeof b.icon === 'string' ? b.icon.slice(0, 8) : '👥' };
    db.groups.unshift(g); save(db); return send(res, 200, g);
  }
  if (req.method === 'POST' && p === '/api/groups/join') {
    const b = await readBody(req);
    const g = db.groups.find(x => x.id === b.groupId);
    if (!g) return send(res, 404, { error: 'Không thấy nhóm' });
    if (!g.members.includes(db.me)) g.members.push(db.me);
    save(db); return send(res, 200, g);
  }
  if (req.method === 'POST' && p === '/api/groups/leave') {
    const b = await readBody(req);
    const g = db.groups.find(x => x.id === b.groupId);
    if (!g) return send(res, 404, { error: 'Không thấy nhóm' });
    g.members = g.members.filter(m => m !== db.me);
    save(db); return send(res, 200, g);
  }
  if (req.method === 'POST' && p === '/api/posts') {
    const b = await readBody(req);
    const g = db.groups.find(x => x.id === b.groupId);
    if (!g || !b.text || !b.text.trim()) return send(res, 400, { error: 'Thiếu nội dung' });
    if (!g.members.includes(db.me)) return send(res, 403, { error: 'Anh chưa là thành viên nhóm này' });
    const post = { id: uid(), groupId: b.groupId, author: db.me, text: b.text.trim(), time: now(), likes: 0 };
    db.posts.unshift(post); save(db); return send(res, 200, post);
  }
  if (req.method === 'POST' && p === '/api/posts/like') {
    const b = await readBody(req);
    const post = db.posts.find(x => x.id === b.postId);
    if (!post) return send(res, 404, { error: 'Không thấy bài' });
    post.likes++; save(db); return send(res, 200, post);
  }
  if (req.method === 'POST' && p === '/api/friends/add') {
    const b = await readBody(req);
    const current = db.users.find(u => u.id === db.me);
    const other = db.users.find(u => u.id === b.userId);
    if (!current || !other) return send(res, 404, { error: 'Không thấy người dùng' });
    if (other.id === current.id) return send(res, 400, { error: 'Không thể tự kết bạn với chính mình' });
    if (!Array.isArray(current.friends)) current.friends = [];
    if (!Array.isArray(other.friends)) other.friends = [];
    if (!current.friends.includes(other.id)) current.friends.push(other.id);
    if (!other.friends.includes(current.id)) other.friends.push(current.id);
    save(db); return send(res, 200, { ok: true, friends: current.friends });
  }
  if (req.method === 'POST' && p === '/api/friends/remove') {
    const b = await readBody(req);
    const current = db.users.find(u => u.id === db.me);
    const other = db.users.find(u => u.id === b.userId);
    if (!current || !other) return send(res, 404, { error: 'Không thấy người dùng' });
    current.friends = (current.friends || []).filter(id => id !== other.id);
    other.friends = (other.friends || []).filter(id => id !== current.id);
    save(db); return send(res, 200, { ok: true, friends: current.friends });
  }
  // Tưới bông: tặng hoa lên tường trang cá nhân
  if (req.method === 'POST' && p === '/api/wall/flower') {
    const b = await readBody(req);
    const to = db.users.find(u => u.id === b.to);
    if (!to) return send(res, 404, { error: 'Không thấy trang cá nhân' });
    const allowedFlowers = ['🌸','🌻','🌼','🌹','🌷','🌺','💐','🌿'];
    const flower = allowedFlowers.includes(b.flower) ? b.flower : '🌸';
    const message = typeof b.text === 'string' ? b.text.trim().slice(0, 500) : '';
    if (!Array.isArray(db.wall)) db.wall = [];
    to.flowers = (Number(to.flowers) || 0) + 1;
    const item = { id: uid(), to: b.to, from: db.me, type: 'flower', flower, text: message || 'Tưới bông cho bạn nè, chúc bạn luôn tươi như hoa!', time: now() };
    db.wall.unshift(item); save(db); return send(res, 200, item);
  }
  if (req.method === 'POST' && p === '/api/profile/mood') {
    const b = await readBody(req);
    const me = db.users.find(u => u.id === db.me);
    if (b.mood && b.mood.trim()) me.mood = b.mood.trim();
    save(db); return send(res, 200, me);
  }


  // Photo: local uploads arrive as data URLs; pasted image URLs are also supported.
  if (req.method === 'POST' && p === '/api/photos') {
    const b = await readBody(req), image = typeof b.image === 'string' ? b.image.trim() : '';
    const validUrl = /^https?:\\/\\//i.test(image);
    const validData = /^data:image\\/(png|jpeg|jpg|gif|webp);base64,[a-z0-9+/=]+$/i.test(image);
    if (!image || (!validUrl && !validData)) return send(res, 400, { error: 'Ảnh phải là link HTTP(S) hoặc ảnh tải lên hợp lệ' });
    if (image.length > 2800000) return send(res, 413, { error: 'Ảnh quá lớn (giới hạn khoảng 2 MB)' });
    const photo = { id: uid(), author: db.me, image, caption: String(b.caption || '').trim().slice(0, 500), time: now(), likes: 0, comments: [] };
    if (!Array.isArray(db.photos)) db.photos = [];
    db.photos.unshift(photo); save(db); return send(res, 201, photo);
  }
  if (req.method === 'POST' && p === '/api/photos/like') {
    const b = await readBody(req), photo = (db.photos || []).find(x => x.id === b.photoId);
    if (!photo) return send(res, 404, { error: 'Không thấy ảnh' });
    photo.likes = (Number(photo.likes) || 0) + 1; save(db); return send(res, 200, photo);
  }
  if (req.method === 'POST' && p === '/api/photos/comment') {
    const b = await readBody(req), photo = (db.photos || []).find(x => x.id === b.photoId);
    const text = typeof b.text === 'string' ? b.text.trim().slice(0, 500) : '';
    if (!photo) return send(res, 404, { error: 'Không thấy ảnh' });
    if (!text) return send(res, 400, { error: 'Bình luận không được để trống' });
    photo.comments = Array.isArray(photo.comments) ? photo.comments : [];
    const comment = { id: uid(), author: db.me, text, time: now() };
    photo.comments.push(comment); save(db); return send(res, 201, comment);
  }
  // Independent blog articles.
  if (req.method === 'POST' && p === '/api/blog') {
    const b = await readBody(req), title = typeof b.title === 'string' ? b.title.trim().slice(0, 120) : '';
    const content = typeof b.content === 'string' ? b.content.trim().slice(0, 12000) : '';
    if (!title || !content) return send(res, 400, { error: 'Cần nhập tiêu đề và nội dung blog' });
    if (!Array.isArray(db.blogs)) db.blogs = [];
    const article = { id: uid(), author: db.me, title, content, time: now(), likes: 0, comments: [] };
    db.blogs.unshift(article); save(db); return send(res, 201, article);
  }
  if (req.method === 'POST' && p === '/api/blog/like') {
    const b = await readBody(req), article = (db.blogs || []).find(x => x.id === b.blogId);
    if (!article) return send(res, 404, { error: 'Không thấy bài blog' });
    article.likes = (Number(article.likes) || 0) + 1; save(db); return send(res, 200, article);
  }
  if (req.method === 'POST' && p === '/api/blog/comment') {
    const b = await readBody(req), article = (db.blogs || []).find(x => x.id === b.blogId);
    const text = typeof b.text === 'string' ? b.text.trim().slice(0, 500) : '';
    if (!article) return send(res, 404, { error: 'Không thấy bài blog' });
    if (!text) return send(res, 400, { error: 'Bình luận không được để trống' });
    article.comments = Array.isArray(article.comments) ? article.comments : [];
    const comment = { id: uid(), author: db.me, text, time: now() };
    article.comments.push(comment); save(db); return send(res, 201, comment);
  }
  // Group chat rooms and durable messages.
  if (req.method === 'POST' && p === '/api/chat/rooms') {
    const b = await readBody(req), name = typeof b.name === 'string' ? b.name.trim().slice(0, 80) : '';
    if (!name) return send(res, 400, { error: 'Thiếu tên phòng chat' });
    if (!Array.isArray(db.chatRooms)) db.chatRooms = [];
    const room = { id: uid(), name, creator: db.me, members: [db.me], messages: [], createdAt: now() };
    db.chatRooms.unshift(room); save(db); return send(res, 201, room);
  }
  if (req.method === 'POST' && p === '/api/chat/join') {
    const b = await readBody(req), room = (db.chatRooms || []).find(x => x.id === b.roomId);
    if (!room) return send(res, 404, { error: 'Không thấy phòng chat' });
    room.members = Array.isArray(room.members) ? room.members : [];
    if (!room.members.includes(db.me)) room.members.push(db.me);
    save(db); return send(res, 200, room);
  }
  if (req.method === 'POST' && p === '/api/chat/messages') {
    const b = await readBody(req), room = (db.chatRooms || []).find(x => x.id === b.roomId);
    const message = typeof b.text === 'string' ? b.text.trim().slice(0, 2000) : '';
    if (!room) return send(res, 404, { error: 'Không thấy phòng chat' });
    if (!(room.members || []).includes(db.me)) return send(res, 403, { error: 'Anh cần tham gia phòng chat trước' });
    if (!message) return send(res, 400, { error: 'Tin nhắn không được để trống' });
    room.messages = Array.isArray(room.messages) ? room.messages : [];
    const item = { id: uid(), author: db.me, text: message, time: now() };
    room.messages.push(item); save(db); return send(res, 201, item);
  }

  // Tệp tĩnh
  let file = p === '/' ? '/index.html' : p;
  const full = path.join(PUBLIC_DIR, path.normalize(file).replace(/^(\.\.[/\\])+/, ''));
  if (!full.startsWith(PUBLIC_DIR) || !fs.existsSync(full) || fs.statSync(full).isDirectory()) {
    return send(res, 404, 'Không tìm thấy trang', 'text/plain; charset=utf-8');
  }
  send(res, 200, fs.readFileSync(full), MIME[path.extname(full)] || 'application/octet-stream');
});

server.listen(PORT, () => {
  console.log(`Zing Me (bản khôi phục) đang chạy tại http://localhost:${PORT}`);
});
