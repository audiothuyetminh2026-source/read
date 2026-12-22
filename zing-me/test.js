// Smoke tests for the three required Zing Me features.
// Run from this directory with: node test.js
// The server is copied to an OS temp folder so the repository's data.json is never modified.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { spawn } = require('node:child_process');

const sourceDir = __dirname;
const tempDir = fs.mkdtempSync(path.join(os.tmpdir(), 'zing-me-test-'));
const port = 18000 + Math.floor(Math.random() * 20000);
let child;

async function waitForServer(base) {
  for (let i = 0; i < 60; i++) {
    try {
      const response = await fetch(base + '/api/state');
      if (response.ok) return;
    } catch {}
    await new Promise(resolve => setTimeout(resolve, 150));
  }
  throw new Error('Server did not become ready');
}
async function request(base, route, body) {
  const response = await fetch(base + route, {
    method: body === undefined ? 'GET' : 'POST',
    headers: body === undefined ? {} : { 'Content-Type': 'application/json' },
    body: body === undefined ? undefined : JSON.stringify(body)
  });
  const data = await response.json();
  assert.equal(response.ok, true, route + ' failed: ' + JSON.stringify(data));
  return data;
}

(async () => {
  try {
    fs.copyFileSync(path.join(sourceDir, 'server.js'), path.join(tempDir, 'server.js'));
    fs.cpSync(path.join(sourceDir, 'public'), path.join(tempDir, 'public'), { recursive: true });
    child = spawn(process.execPath, ['server.js'], {
      cwd: tempDir, env: { ...process.env, PORT: String(port) }, stdio: 'ignore'
    });
    const base = 'http://127.0.0.1:' + port;
    await waitForServer(base);

    // Group: create, join/leave, post as member.
    let state = await request(base, '/api/state');
    const group = await request(base, '/api/groups', { name: 'Smoke test group', desc: 'Temporary test' });
    assert(group.members.includes(state.me));
    await request(base, '/api/groups/leave', { groupId: group.id });
    state = await request(base, '/api/state');
    assert(!state.groups.find(g => g.id === group.id).members.includes(state.me));
    await request(base, '/api/groups/join', { groupId: group.id });
    await request(base, '/api/posts', { groupId: group.id, text: 'Smoke test post' });
    state = await request(base, '/api/state');
    assert(state.posts.some(p => p.groupId === group.id && p.text === 'Smoke test post'));

    // Friends: symmetric add and remove.
    await request(base, '/api/friends/add', { userId: 'duc' });
    state = await request(base, '/api/state');
    assert(state.users.find(u => u.id === state.me).friends.includes('duc'));
    assert(state.users.find(u => u.id === 'duc').friends.includes(state.me));
    await request(base, '/api/friends/remove', { userId: 'duc' });
    state = await request(base, '/api/state');
    assert(!state.users.find(u => u.id === state.me).friends.includes('duc'));
    assert(!state.users.find(u => u.id === 'duc').friends.includes(state.me));

    // Flowers: counter and wall entry persist in state.
    const before = state.users.find(u => u.id === 'hang').flowers;
    await request(base, '/api/wall/flower', { to: 'hang', flower: '🌻', text: 'Smoke test flower' });
    state = await request(base, '/api/state');
    assert.equal(state.users.find(u => u.id === 'hang').flowers, before + 1);
    assert(state.wall.some(w => w.to === 'hang' && w.text === 'Smoke test flower' && w.flower === '🌻'));


    // Photo: create from URL, like and comment; all records persist in state.
    const photo = await request(base, '/api/photos', { image: 'https://example.com/test.jpg', caption: 'Smoke photo' });
    await request(base, '/api/photos/like', { photoId: photo.id });
    await request(base, '/api/photos/comment', { photoId: photo.id, text: 'Nice photo' });
    state = await request(base, '/api/state');
    assert.equal(state.photos.find(p => p.id === photo.id).likes, 1);
    assert.equal(state.photos.find(p => p.id === photo.id).comments[0].text, 'Nice photo');

    // Blog: create article, like and comment.
    const blog = await request(base, '/api/blog', { title: 'Smoke blog', content: 'A test article' });
    await request(base, '/api/blog/like', { blogId: blog.id });
    await request(base, '/api/blog/comment', { blogId: blog.id, text: 'Great read' });
    state = await request(base, '/api/state');
    assert.equal(state.blogs.find(b => b.id === blog.id).likes, 1);
    assert.equal(state.blogs.find(b => b.id === blog.id).comments[0].text, 'Great read');

    // Chat: create room, send message and verify member/message persistence.
    const room = await request(base, '/api/chat/rooms', { name: 'Smoke chat room' });
    assert(room.members.includes(state.me));
    await request(base, '/api/chat/messages', { roomId: room.id, text: 'Hello group' });
    state = await request(base, '/api/state');
    assert.equal(state.chatRooms.find(r => r.id === room.id).messages[0].text, 'Hello group');
    assert(state.chatRooms.find(r => r.id === room.id).members.includes(state.me));

    console.log('PASS: groups create/join/leave/post');
    console.log('PASS: friends add/remove (symmetric)');
    console.log('PASS: profile flower count/wall persistence');
    console.log('PASS: Photo upload URL/like/comment persistence');
    console.log('PASS: Blog create/like/comment persistence');
    console.log('PASS: Chat room/member/message persistence');
    console.log('PASS: original repository data.json was not used or modified');
  } finally {
    if (child) child.kill();
    fs.rmSync(tempDir, { recursive: true, force: true });
  }
})().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
