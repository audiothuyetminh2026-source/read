// Logic lõi dùng chung: định tuyến @mention, phân quyền, vòng đời tin nhắn/nhiệm vụ.
// Không phụ thuộc UI để unit test được (xem core.test.ts).

export type AgentId = 'thanh' | 'hang' | 'quyen';
export type MessageStatus = 'queued' | 'sending' | 'delivered' | 'read' | 'failed';
export type TaskStatus =
  | 'draft' | 'queued' | 'running' | 'waiting_for_approval'
  | 'completed' | 'failed' | 'cancelled';

export const AGENT_NAMES: Record<AgentId, string> = {
  thanh: 'Sếp tổng',
  hang: 'Hằng',
  quyen: 'Quyên',
};

/** Tìm các @mention trong nội dung, trả về danh sách agent được nhắc (không trùng). */
export function parseMentions(text: string): AgentId[] {
  const found: AgentId[] = [];
  const lower = text.toLowerCase();
  const aliases: Array<[AgentId, string[]]> = [
    ['hang', ['@hằng', '@hang']],
    ['quyen', ['@quyên', '@quyen']],
    ['thanh', ['@sếp tổng', '@sep tong', '@anh thanh', '@thanh']],
  ];
  for (const [id, names] of aliases) {
    if (names.some((n) => lower.includes(n))) found.push(id);
  }
  return found;
}

/**
 * Định tuyến tin nhắn: ưu tiên @mention tường minh; nếu không có mention
 * thì gửi cho người nhận mặc định đã chọn trong giao diện.
 * Chống vòng lặp: người gửi không bao giờ nhận lại tin của chính mình,
 * và số chặng (hop) vượt giới hạn sẽ bị chặn.
 */
export function routeMessage(opts: {
  sender: AgentId;
  text: string;
  defaultRecipient?: AgentId;
  hop?: number;
  maxHop?: number;
}): { recipients: AgentId[]; blocked?: string } {
  const hop = opts.hop ?? 0;
  const maxHop = opts.maxHop ?? 6;
  if (hop > maxHop) return { recipients: [], blocked: 'hop-limit' };
  let recipients = parseMentions(opts.text);
  if (recipients.length === 0 && opts.defaultRecipient) {
    recipients = [opts.defaultRecipient];
  }
  recipients = recipients.filter((r) => r !== opts.sender);
  return { recipients };
}

/** Hành động nhạy cảm luôn cần anh Thanh duyệt trước, kể cả khi Hằng chỉ đạo. */
export const SENSITIVE_ACTIONS = [
  'spend_money',
  'send_on_behalf',
  'delete_data',
  'share_private_data',
  'use_credentials',
] as const;
export type SensitiveAction = (typeof SENSITIVE_ACTIONS)[number];

export function requiresApproval(action: string): boolean {
  return (SENSITIVE_ACTIONS as readonly string[]).includes(action);
}

/** Chuyển trạng thái tin nhắn hợp lệ: queued→sending→delivered→read, lỗi→failed, failed→queued (thử lại). */
const MESSAGE_FLOW: Record<MessageStatus, MessageStatus[]> = {
  queued: ['sending', 'failed'],
  sending: ['delivered', 'failed'],
  delivered: ['read'],
  read: [],
  failed: ['queued'],
};
export function canTransitionMessage(from: MessageStatus, to: MessageStatus): boolean {
  return MESSAGE_FLOW[from].includes(to);
}

/** Chuyển trạng thái nhiệm vụ hợp lệ theo ARCHITECTURE.md. */
const TASK_FLOW: Record<TaskStatus, TaskStatus[]> = {
  draft: ['queued', 'cancelled'],
  queued: ['running', 'cancelled'],
  running: ['waiting_for_approval', 'completed', 'failed', 'cancelled'],
  waiting_for_approval: ['running', 'completed', 'cancelled'],
  completed: [],
  failed: ['queued', 'cancelled'],
  cancelled: [],
};
export function canTransitionTask(from: TaskStatus, to: TaskStatus): boolean {
  return TASK_FLOW[from].includes(to);
}

export const TASK_STATUS_LABEL: Record<TaskStatus, string> = {
  draft: 'Nháp',
  queued: 'Đang chờ',
  running: 'Đang làm',
  waiting_for_approval: 'Chờ anh duyệt',
  completed: 'Hoàn thành',
  failed: 'Thất bại',
  cancelled: 'Đã hủy',
};

/** Suy ra trạng thái agent từ thời điểm hoạt động gần nhất trong hộp thư (không bịa online). */
export function agentPresence(lastActivityMs: number | null, nowMs: number): 'active' | 'idle' | 'unknown' {
  if (!lastActivityMs) return 'unknown';
  const mins = (nowMs - lastActivityMs) / 60000;
  if (mins <= 15) return 'active';
  return 'idle';
}
