import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AGENT_NAMES, AgentId, TaskStatus, TASK_STATUS_LABEL,
  agentPresence, canTransitionTask, parseMentions, routeMessage,
} from './lib/core';

import crownSvg from './assets/icons/crown.svg?raw';
import botSvg from './assets/icons/bot.svg?raw';
import chartSvg from './assets/icons/chart.svg?raw';
import messagesSvg from './assets/icons/messages-square.svg?raw';
import usersSvg from './assets/icons/users.svg?raw';
import checkSvg from './assets/icons/check-circle.svg?raw';
import activitySvg from './assets/icons/activity.svg?raw';
import settingsSvg from './assets/icons/settings.svg?raw';
import sendSvg from './assets/icons/send.svg?raw';
import paperclipSvg from './assets/icons/paperclip.svg?raw';
import searchSvg from './assets/icons/search.svg?raw';
import pinSvg from './assets/icons/pin.svg?raw';
import shieldSvg from './assets/icons/shield-check.svg?raw';
import lockSvg from './assets/icons/lock.svg?raw';
import clockSvg from './assets/icons/clock.svg?raw';
import atSvg from './assets/icons/at-sign.svg?raw';
import replySvg from './assets/icons/reply.svg?raw';
import bellSvg from './assets/icons/bell.svg?raw';
import databaseSvg from './assets/icons/database.svg?raw';
import plugSvg from './assets/icons/plug-zap.svg?raw';
import alertSvg from './assets/icons/alert-triangle.svg?raw';

declare global {
  interface Window {
    aimuse?: {
      listMailbox: () => Promise<any>;
      sendMessage: (p: any) => Promise<any>;
      getSettings: () => Promise<any>;
      setSettings: (p: any) => Promise<any>;
      getAgents: () => Promise<any>;
      setAgents: (a: any) => Promise<any>;
      getTasks: () => Promise<any>;
      setTasks: (t: any) => Promise<any>;
      appInfo: () => Promise<any>;
      openPath: (p: string) => Promise<any>;
    };
  }
}

type View = 'dashboard' | 'rooms' | 'agents' | 'tasks' | 'activity' | 'settings';

interface Message {
  id: string; sender: AgentId; title: string; body: string; time: number;
  recipient?: string; tag?: string; signed?: boolean; image?: string; file: string; kind: string;
}
interface Agent {
  id: AgentId; name: string; role: string; provider: string; baseUrl: string;
  model: string; color: string; instruction: string; permissions: string; enabled: boolean;
}
interface Task {
  id: string; title: string; instructions: string; assignee: AgentId;
  status: TaskStatus; demo?: boolean; createdAt: number;
}

const DEFAULT_AGENTS: Agent[] = [
  { id: 'thanh', name: 'Sếp tổng (anh Thanh)', role: 'Chủ nhân, phê duyệt việc nhạy cảm', provider: '—', baseUrl: '', model: '—', color: '#F5C542', instruction: '', permissions: 'Toàn quyền phê duyệt', enabled: true },
  { id: 'hang', name: 'Thư ký Hằng', role: 'Thư ký trưởng, chỉ đạo Quyên qua thư lệnh có chữ ký số', provider: 'Muse (hộp thư file)', baseUrl: '', model: 'Muse', color: '#0EA5E9', instruction: '', permissions: 'Chỉ đạo việc thường; việc nhạy cảm chờ anh duyệt', enabled: true },
  { id: 'quyen', name: 'Thư ký Quyên', role: 'Thư ký thực thi, kiểm tra hộp thư mỗi 5 phút', provider: 'Muse (hộp thư file)', baseUrl: '', model: 'Muse', color: '#A855F7', instruction: '', permissions: 'Làm việc thường theo thư lệnh đã ký; việc nhạy cảm hỏi anh', enabled: true },
];

const SEED_TASKS: Task[] = [
  { id: 'demo-1', title: '[DEMO] Ví dụ nhiệm vụ mẫu — xóa được', instructions: 'Dữ liệu mẫu để xem giao diện Tasks, không phải việc thật.', assignee: 'quyen', status: 'draft', demo: true, createdAt: Date.now() },
];

const NAV: Array<{ id: View; label: string; icon: string }> = [
  { id: 'dashboard', label: 'Dashboard', icon: chartSvg },
  { id: 'rooms', label: 'Rooms', icon: messagesSvg },
  { id: 'agents', label: 'Agents', icon: usersSvg },
  { id: 'tasks', label: 'Tasks', icon: checkSvg },
  { id: 'activity', label: 'Activity', icon: activitySvg },
  { id: 'settings', label: 'Settings', icon: settingsSvg },
];

function Icon({ svg, size = 18 }: { svg: string; size?: number }) {
  return <span className="icon" style={{ width: size, height: size }} dangerouslySetInnerHTML={{ __html: svg }} />;
}
function fmtTime(ms: number) {
  const d = new Date(ms);
  return d.toLocaleString('vi-VN', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' });
}
function ago(ms: number | null) {
  if (!ms) return 'chưa có hoạt động trong hộp thư';
  const mins = Math.round((Date.now() - ms) / 60000);
  if (mins < 1) return 'vừa xong';
  if (mins < 60) return `${mins} phút trước`;
  const h = Math.round(mins / 60);
  if (h < 24) return `${h} giờ trước`;
  return `${Math.round(h / 24)} ngày trước`;
}
function imgSrc(p?: string) {
  if (!p) return '';
  return 'file:///' + p.replace(/\\/g, '/').replace(/^\//, '');
}

export default function App() {
  const [view, setView] = useState<View>('rooms');
  const [messages, setMessages] = useState<Message[]>([]);
  const [mailboxPath, setMailboxPath] = useState('');
  const [mailErrors, setMailErrors] = useState<string[]>([]);
  const [agents, setAgents] = useState<Agent[]>(DEFAULT_AGENTS);
  const [tasks, setTasks] = useState<Task[]>(SEED_TASKS);
  const [settings, setSettings] = useState<any>({ refreshSeconds: 10, alwaysOnTop: false, compact: false, autostart: false, mailboxPath: '' });
  const [appInfo, setAppInfo] = useState<any>(null);
  const [draft, setDraft] = useState('');
  const [recipient, setRecipient] = useState<AgentId>('quyen');
  const [search, setSearch] = useState('');
  const [sendState, setSendState] = useState('');
  const [pendingImage, setPendingImage] = useState<{ name: string; dataUrl: string } | null>(null);
  const [replyTo, setReplyTo] = useState<Message | null>(null);
  const [newTask, setNewTask] = useState('');
  const [newTaskAssignee, setNewTaskAssignee] = useState<AgentId>('quyen');
  const timelineRef = useRef<HTMLDivElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const inElectron = !!window.aimuse;

  const refresh = useCallback(async () => {
    if (!window.aimuse) return;
    const r = await window.aimuse.listMailbox();
    setMessages(r.messages || []);
    setMailboxPath(r.mailboxPath || '');
    setMailErrors(r.errors || []);
  }, []);

  useEffect(() => {
    (async () => {
      if (!window.aimuse) return;
      const [s, a, t, info] = await Promise.all([
        window.aimuse.getSettings(), window.aimuse.getAgents(),
        window.aimuse.getTasks(), window.aimuse.appInfo(),
      ]);
      setSettings(s);
      if (Array.isArray(a) && a.length) setAgents(a);
      if (Array.isArray(t)) setTasks(t);
      setAppInfo(info);
      await refresh();
    })();
  }, [refresh]);

  useEffect(() => {
    const sec = Math.max(3, settings.refreshSeconds || 10);
    const id = setInterval(refresh, sec * 1000);
    return () => clearInterval(id);
  }, [refresh, settings.refreshSeconds]);

  useEffect(() => {
    const el = timelineRef.current;
    if (el && view === 'rooms') el.scrollTop = el.scrollHeight;
  }, [messages.length, view]);

  const lastActivity = useMemo(() => {
    const map: Record<AgentId, number | null> = { thanh: null, hang: null, quyen: null };
    for (const m of messages) {
      if (!map[m.sender] || m.time > (map[m.sender] as number)) map[m.sender] = m.time;
    }
    return map;
  }, [messages]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return messages;
    return messages.filter((m) => (m.title + ' ' + m.body).toLowerCase().includes(q));
  }, [messages, search]);

  const mentions = parseMentions(draft);

  async function handleSend() {
    const text = draft.trim();
    if (!text && !pendingImage) return;
    if (!window.aimuse) { setSendState('Chỉ gửi được khi chạy trong ứng dụng desktop.'); return; }
    const routed = routeMessage({ sender: 'thanh', text, defaultRecipient: recipient });
    const fullText = replyTo ? `(Trả lời thư "${replyTo.title}")\n${text}` : text;
    setSendState('Đang gửi…');
    const r = await window.aimuse.sendMessage({
      text: fullText,
      recipients: routed.recipients.length ? routed.recipients : [recipient],
      image: pendingImage,
    });
    if (r.ok) {
      setSendState(`Đã ghi vào hộp thư: ${r.name} (trạng thái: delivered vào tu-thanh-gui)`);
      setDraft(''); setPendingImage(null); setReplyTo(null);
      await refresh();
    } else {
      setSendState(`Gửi thất bại: ${r.error}`);
    }
  }

  function onPickImage(e: React.ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0];
    if (!f) return;
    const reader = new FileReader();
    reader.onload = () => setPendingImage({ name: f.name, dataUrl: String(reader.result) });
    reader.readAsDataURL(f);
  }

  async function saveSettings(patch: any) {
    if (!window.aimuse) return;
    const next = await window.aimuse.setSettings(patch);
    setSettings(next);
    if ('mailboxPath' in patch) refresh();
  }
  async function saveAgents(next: Agent[]) {
    setAgents(next);
    if (window.aimuse) await window.aimuse.setAgents(next);
  }
  async function saveTasks(next: Task[]) {
    setTasks(next);
    if (window.aimuse) await window.aimuse.setTasks(next);
  }
  function moveTask(task: Task, to: TaskStatus) {
    if (!canTransitionTask(task.status, to)) return;
    saveTasks(tasks.map((t) => (t.id === task.id ? { ...t, status: to } : t)));
  }

  const agentById = (id: AgentId) => agents.find((a) => a.id === id) || DEFAULT_AGENTS.find((a) => a.id === id)!;

  return (
    <div className="shell">
      <aside className="rail">
        <div className="brand">
          <div className="brand-badge"><Icon svg={crownSvg} size={22} /></div>
          <div>
            <div className="brand-name">AI Muse</div>
            <div className="brand-sub">PREMIUM</div>
          </div>
        </div>
        <nav>
          {NAV.map((n) => (
            <button key={n.id} className={`nav-item ${view === n.id ? 'active' : ''}`} onClick={() => setView(n.id)}>
              <Icon svg={n.icon} /> <span>{n.label}</span>
            </button>
          ))}
        </nav>
        <div className="rail-foot">
          <div className="health">
            <span className={`dot ${inElectron && mailErrors.length === 0 ? 'ok' : 'err'}`} />
            {inElectron ? (mailErrors.length === 0 ? 'Hộp thư kết nối tốt' : 'Hộp thư có lỗi đọc') : 'Chế độ xem trước web'}
          </div>
          <div className="muted small">{messages.length} thư trong hộp thư</div>
        </div>
      </aside>

      <main className="main">
        <header className="topbar">
          <div>
            <h1>{NAV.find((n) => n.id === view)?.label}</h1>
            <div className="muted small">
              {view === 'rooms' && 'Phòng Trao Đổi Hằng – Quyên · đọc thật từ hộp thư file'}
              {view === 'dashboard' && 'Tổng quan hệ thống trợ lý của anh Thanh'}
              {view === 'agents' && 'Quản lý trợ lý AI và phân quyền'}
              {view === 'tasks' && 'Nhiệm vụ giao cho Hằng / Quyên'}
              {view === 'activity' && 'Nhật ký hoạt động suy ra từ hộp thư'}
              {view === 'settings' && 'Cấu hình ứng dụng'}
            </div>
          </div>
          <div className="top-actions">
            <button className={`chip ${settings.alwaysOnTop ? 'on' : ''}`} onClick={() => saveSettings({ alwaysOnTop: !settings.alwaysOnTop })}>
              <Icon svg={pinSvg} size={14} /> Ghim nổi
            </button>
            <button className={`chip ${settings.compact ? 'on' : ''}`} onClick={() => saveSettings({ compact: !settings.compact })}>
              Widget nhỏ
            </button>
          </div>
        </header>

        {view === 'dashboard' && (
          <section className="grid">
            <div className="card stat"><Icon svg={messagesSvg} /><b>{messages.length}</b><span>Tổng số thư</span></div>
            <div className="card stat"><Icon svg={usersSvg} /><b>{agents.filter((a) => a.enabled).length}</b><span>Agent đang bật</span></div>
            <div className="card stat"><Icon svg={checkSvg} /><b>{tasks.filter((t) => t.status === 'running').length}</b><span>Nhiệm vụ đang làm</span></div>
            <div className="card stat"><Icon svg={bellSvg} /><b>{tasks.filter((t) => t.status === 'waiting_for_approval').length}</b><span>Chờ anh duyệt</span></div>
            <div className="card wide">
              <h3><Icon svg={activitySvg} size={16} /> Hoạt động gần nhất</h3>
              {agents.map((a) => (
                <div key={a.id} className="row">
                  <span className="avatar" style={{ background: a.color }}>{a.name.slice(0, 1)}</span>
                  <div className="grow"><b>{a.name}</b><div className="muted small">{a.role}</div></div>
                  <span className={`presence ${agentPresence(lastActivity[a.id], Date.now())}`}>
                    {agentPresence(lastActivity[a.id], Date.now()) === 'active' ? 'Đang hoạt động' : agentPresence(lastActivity[a.id], Date.now()) === 'idle' ? 'Nghỉ' : 'Chưa rõ'}
                  </span>
                  <span className="muted small">{ago(lastActivity[a.id])}</span>
                </div>
              ))}
              <p className="muted small">Trạng thái suy ra từ thư gần nhất trong hộp thư, không phải tín hiệu online trực tiếp.</p>
            </div>
            <div className="card wide">
              <h3><Icon svg={shieldSvg} size={16} /> Nguyên tắc an toàn</h3>
              <ul className="plain">
                <li>Thư lệnh của chị Hằng chỉ thực hiện khi chữ ký số hợp lệ.</li>
                <li>Chi tiền, gửi tin thay anh, xóa dữ liệu, chia sẻ dữ liệu riêng: luôn chờ anh duyệt.</li>
                <li>Ứng dụng không lưu mật khẩu/API key; két khóa Windows Credential Manager: <b>chưa triển khai</b>.</li>
              </ul>
            </div>
          </section>
        )}

        {view === 'rooms' && (
          <section className="rooms">
            <div className="room-main card">
              <div className="room-head">
                <div className="grow">
                  <b>Phòng Trao Đổi Hằng – Quyên</b>
                  <div className="muted small">{mailboxPath || 'Chưa đọc được đường dẫn hộp thư'} · tự làm mới {settings.refreshSeconds}s</div>
                </div>
                <label className="search">
                  <Icon svg={searchSvg} size={15} />
                  <input placeholder="Tìm trong thư…" value={search} onChange={(e) => setSearch(e.target.value)} />
                </label>
              </div>
              {mailErrors.length > 0 && <div className="warn"><Icon svg={alertSvg} size={15} /> Lỗi đọc hộp thư: {mailErrors.join('; ')}</div>}
              <div className="timeline" ref={timelineRef}>
                {filtered.length === 0 && <div className="muted center">Chưa có thư nào hiển thị.</div>}
                {filtered.map((m) => {
                  const a = agentById(m.sender);
                  const mine = m.sender === 'thanh';
                  return (
                    <div key={m.id} className={`msg ${mine ? 'mine' : ''}`}>
                      <span className="avatar" style={{ background: a.color }}>{a.name.slice(0, 1)}</span>
                      <div className="bubble" style={{ borderColor: a.color + '55' }}>
                        <div className="msg-head">
                          <b style={{ color: a.color }}>{a.name}</b>
                          <span className="muted small">{fmtTime(m.time)}</span>
                          {m.signed && <span className="badge signed"><Icon svg={shieldSvg} size={12} /> chữ ký số</span>}
                          {m.tag && <span className="badge">{m.tag}</span>}
                          <button className="icon-btn" title="Trả lời thư này" onClick={() => setReplyTo(m)}><Icon svg={replySvg} size={14} /></button>
                        </div>
                        <div className="msg-title">{m.title}</div>
                        {m.body && <div className="msg-body">{m.body}</div>}
                        {m.image && <img className="msg-img" src={imgSrc(m.image)} alt={m.title} onClick={() => window.aimuse?.openPath(m.image!)} />}
                        <div className="muted tiny">{m.file} · delivered</div>
                      </div>
                    </div>
                  );
                })}
              </div>
              <div className="composer">
                {replyTo && (
                  <div className="reply-bar">
                    <Icon svg={replySvg} size={14} /> Trả lời: {replyTo.title}
                    <button className="icon-btn" onClick={() => setReplyTo(null)}>×</button>
                  </div>
                )}
                <div className="composer-row">
                  <select value={recipient} onChange={(e) => setRecipient(e.target.value as AgentId)} title="Người nhận mặc định">
                    <option value="quyen">Gửi Quyên</option>
                    <option value="hang">Gửi Hằng</option>
                  </select>
                  <textarea
                    value={draft}
                    onChange={(e) => setDraft(e.target.value)}
                    placeholder="Gõ tin cho Hằng / Quyên… dùng @Hằng hoặc @Quyên để tag. Enter để gửi, Shift+Enter xuống dòng."
                    onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleSend(); } }}
                    rows={2}
                  />
                  <input ref={fileRef} type="file" accept="image/*" hidden onChange={onPickImage} />
                  <button className="btn ghost" onClick={() => fileRef.current?.click()} title="Đính kèm ảnh">
                    <Icon svg={paperclipSvg} />
                  </button>
                  <button className="btn primary" onClick={handleSend}><Icon svg={sendSvg} size={16} /> Gửi</button>
                </div>
                <div className="composer-meta muted small">
                  {mentions.length > 0
                    ? <span><Icon svg={atSvg} size={13} /> Sẽ tag: {mentions.map((m) => '@' + AGENT_NAMES[m]).join(' ')}</span>
                    : <span>Người nhận mặc định: {AGENT_NAMES[recipient]}</span>}
                  {pendingImage && <span> · Ảnh kèm: {pendingImage.name} <button className="icon-btn" onClick={() => setPendingImage(null)}>×</button></span>}
                  {sendState && <span> · {sendState}</span>}
                </div>
              </div>
            </div>
            <aside className="roster card">
              <h3><Icon svg={usersSvg} size={16} /> Thành viên</h3>
              {agents.map((a) => (
                <div key={a.id} className="row">
                  <span className="avatar" style={{ background: a.color }}>{a.name.slice(0, 1)}</span>
                  <div className="grow">
                    <b>{a.name}</b>
                    <div className="muted small">{ago(lastActivity[a.id])}</div>
                  </div>
                  <span className={`dot ${agentPresence(lastActivity[a.id], Date.now()) === 'active' ? 'ok' : 'idle'}`} />
                </div>
              ))}
              <p className="muted small">Quyên kiểm tra hộp thư khoảng mỗi 5 phút; thư lệnh của Hằng cần chữ ký số hợp lệ.</p>
            </aside>
          </section>
        )}

        {view === 'agents' && (
          <section className="grid">
            {agents.map((a, i) => (
              <div key={a.id} className="card agent-card">
                <div className="row">
                  <span className="avatar big" style={{ background: a.color }}>{a.name.slice(0, 1)}</span>
                  <div className="grow">
                    <input className="title-input" value={a.name} onChange={(e) => { const n = [...agents]; n[i] = { ...a, name: e.target.value }; setAgents(n); }} onBlur={() => saveAgents(agents)} />
                    <div className="muted small">{a.role}</div>
                  </div>
                  <label className="switch">
                    <input type="checkbox" checked={a.enabled} onChange={(e) => { const n = [...agents]; n[i] = { ...a, enabled: e.target.checked }; saveAgents(n); }} />
                    Bật
                  </label>
                </div>
                <label>Provider<input value={a.provider} onChange={(e) => { const n = [...agents]; n[i] = { ...a, provider: e.target.value }; setAgents(n); }} onBlur={() => saveAgents(agents)} /></label>
                <label>API base URL<input value={a.baseUrl} placeholder="https://…" onChange={(e) => { const n = [...agents]; n[i] = { ...a, baseUrl: e.target.value }; setAgents(n); }} onBlur={() => saveAgents(agents)} /></label>
                <label>Model<input value={a.model} onChange={(e) => { const n = [...agents]; n[i] = { ...a, model: e.target.value }; setAgents(n); }} onBlur={() => saveAgents(agents)} /></label>
                <label>Màu nhận diện<input type="color" value={a.color} onChange={(e) => { const n = [...agents]; n[i] = { ...a, color: e.target.value }; saveAgents(n); }} /></label>
                <label>Chỉ dẫn hệ thống<textarea rows={2} value={a.instruction} onChange={(e) => { const n = [...agents]; n[i] = { ...a, instruction: e.target.value }; setAgents(n); }} onBlur={() => saveAgents(agents)} /></label>
                <div className="muted small"><Icon svg={lockSvg} size={13} /> Quyền: {a.permissions}</div>
                <div className="muted small"><Icon svg={plugSvg} size={13} /> Kết nối API trực tiếp + két khóa Credential Manager: <b>chưa triển khai</b> — hiện phối hợp qua hộp thư file thật.</div>
                <div className="muted small">Hoạt động gần nhất: {ago(lastActivity[a.id])}</div>
              </div>
            ))}
          </section>
        )}

        {view === 'tasks' && (
          <section className="card">
            <div className="composer-row">
              <input className="grow" placeholder="Nhiệm vụ mới…" value={newTask} onChange={(e) => setNewTask(e.target.value)} />
              <select value={newTaskAssignee} onChange={(e) => setNewTaskAssignee(e.target.value as AgentId)}>
                <option value="quyen">Quyên</option>
                <option value="hang">Hằng</option>
              </select>
              <button className="btn primary" onClick={() => {
                if (!newTask.trim()) return;
                saveTasks([{ id: 't' + Date.now(), title: newTask.trim(), instructions: '', assignee: newTaskAssignee, status: 'draft', createdAt: Date.now() }, ...tasks]);
                setNewTask('');
              }}>Thêm nhiệm vụ</button>
            </div>
            <p className="muted small">Nhiệm vụ lưu cục bộ trong ứng dụng. Giao việc thật cho Hằng/Quyên hiện qua hộp thư ở mục Rooms; tự động điều phối nhiệm vụ qua API: <b>chưa triển khai</b>.</p>
            {tasks.map((t) => (
              <div key={t.id} className="row task-row">
                <span className="avatar" style={{ background: agentById(t.assignee).color }}>{agentById(t.assignee).name.slice(0, 1)}</span>
                <div className="grow">
                  <b>{t.title}</b>
                  <div className="muted small">{agentById(t.assignee).name} · {fmtTime(t.createdAt)}{t.demo ? ' · dữ liệu DEMO' : ''}</div>
                </div>
                <span className={`badge status-${t.status}`}>{TASK_STATUS_LABEL[t.status]}</span>
                <select value="" onChange={(e) => { if (e.target.value) moveTask(t, e.target.value as TaskStatus); }}>
                  <option value="">Chuyển trạng thái…</option>
                  {(Object.keys(TASK_STATUS_LABEL) as TaskStatus[])
                    .filter((s) => canTransitionTask(t.status, s))
                    .map((s) => <option key={s} value={s}>{TASK_STATUS_LABEL[s]}</option>)}
                </select>
                <button className="icon-btn" title="Xóa nhiệm vụ" onClick={() => saveTasks(tasks.filter((x) => x.id !== t.id))}>×</button>
              </div>
            ))}
          </section>
        )}

        {view === 'activity' && (
          <section className="card">
            <h3><Icon svg={activitySvg} size={16} /> Nhật ký từ hộp thư (mới nhất trước)</h3>
            {[...messages].reverse().slice(0, 60).map((m) => (
              <div key={m.id} className="row">
                <Icon svg={clockSvg} size={15} />
                <span className="muted small">{fmtTime(m.time)}</span>
                <span className="avatar sm" style={{ background: agentById(m.sender).color }}>{agentById(m.sender).name.slice(0, 1)}</span>
                <div className="grow"><b>{agentById(m.sender).name}</b> — {m.title}</div>
                {m.signed && <span className="badge signed">đã ký</span>}
              </div>
            ))}
            <p className="muted small">Audit log đầy đủ cho hành động qua API: <b>chưa triển khai</b> (chưa có kết nối API trực tiếp).</p>
          </section>
        )}

        {view === 'settings' && (
          <section className="card settings">
            <label>Đường dẫn hộp thư
              <input value={settings.mailboxPath || ''} onChange={(e) => setSettings({ ...settings, mailboxPath: e.target.value })} onBlur={(e) => saveSettings({ mailboxPath: e.target.value })} />
            </label>
            <label>Tự làm mới (giây)
              <input type="number" min={3} max={300} value={settings.refreshSeconds} onChange={(e) => saveSettings({ refreshSeconds: Number(e.target.value) || 10 })} />
            </label>
            <label className="switch"><input type="checkbox" checked={!!settings.alwaysOnTop} onChange={(e) => saveSettings({ alwaysOnTop: e.target.checked })} /> Luôn nổi trên cùng (ghim)</label>
            <label className="switch"><input type="checkbox" checked={!!settings.compact} onChange={(e) => saveSettings({ compact: e.target.checked })} /> Chế độ widget nhỏ</label>
            <label className="switch"><input type="checkbox" checked={!!settings.autostart} onChange={(e) => saveSettings({ autostart: e.target.checked })} /> Tự khởi động cùng Windows</label>
            <div className="muted small">
              <Icon svg={databaseSvg} size={14} /> Cấu hình/nhiệm vụ/agent lưu JSON trong thư mục dữ liệu ứng dụng
              {appInfo ? ` (${appInfo.userData})` : ''}. SQLite + migrations theo tài liệu: <b>chưa triển khai</b>.
            </div>
            <div className="muted small">
              <Icon svg={botSvg} size={14} /> AI Muse Premium v{appInfo?.version || '0.1.0'}
              {appInfo ? ` · Electron ${appInfo.electron} · Node ${appInfo.node}` : ' · bản xem trước web'}
            </div>
            <div className="muted small">Đóng cửa sổ sẽ ẩn xuống khay hệ thống; thoát hẳn bằng chuột phải vào icon khay.</div>
          </section>
        )}
      </main>
    </div>
  );
}
