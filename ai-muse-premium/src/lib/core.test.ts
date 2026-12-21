import { describe, expect, it } from 'vitest';
import {
  agentPresence, canTransitionMessage, canTransitionTask,
  parseMentions, requiresApproval, routeMessage,
} from './core';

describe('parseMentions', () => {
  it('nhận diện @Hằng và @Quyên có dấu', () => {
    expect(parseMentions('@Hằng ơi, @Quyên xem giúp')).toEqual(['hang', 'quyen']);
  });
  it('nhận diện không dấu', () => {
    expect(parseMentions('@quyen lam ngay')).toEqual(['quyen']);
  });
});

describe('routeMessage', () => {
  it('ưu tiên mention tường minh', () => {
    expect(routeMessage({ sender: 'thanh', text: '@Quyên làm việc này', defaultRecipient: 'hang' }).recipients)
      .toEqual(['quyen']);
  });
  it('không có mention thì dùng người nhận mặc định', () => {
    expect(routeMessage({ sender: 'thanh', text: 'alo', defaultRecipient: 'hang' }).recipients).toEqual(['hang']);
  });
  it('người gửi không nhận lại tin của mình (chống vòng lặp)', () => {
    expect(routeMessage({ sender: 'quyen', text: '@Quyên tự nhắc' }).recipients).toEqual([]);
  });
  it('chặn khi vượt giới hạn hop', () => {
    expect(routeMessage({ sender: 'hang', text: '@Quyên', hop: 99 }).blocked).toBe('hop-limit');
  });
});

describe('permissions', () => {
  it('hành động nhạy cảm cần anh duyệt', () => {
    expect(requiresApproval('spend_money')).toBe(true);
    expect(requiresApproval('delete_data')).toBe(true);
    expect(requiresApproval('read_mailbox')).toBe(false);
  });
});

describe('message state', () => {
  it('luồng hợp lệ queued→sending→delivered→read', () => {
    expect(canTransitionMessage('queued', 'sending')).toBe(true);
    expect(canTransitionMessage('sending', 'delivered')).toBe(true);
    expect(canTransitionMessage('delivered', 'read')).toBe(true);
    expect(canTransitionMessage('read', 'queued')).toBe(false);
    expect(canTransitionMessage('failed', 'queued')).toBe(true);
  });
});

describe('task state', () => {
  it('luồng nhiệm vụ theo kiến trúc', () => {
    expect(canTransitionTask('draft', 'queued')).toBe(true);
    expect(canTransitionTask('running', 'waiting_for_approval')).toBe(true);
    expect(canTransitionTask('completed', 'running')).toBe(false);
  });
});

describe('agentPresence', () => {
  it('suy ra từ hoạt động gần nhất, không bịa online', () => {
    const now = Date.now();
    expect(agentPresence(now - 5 * 60000, now)).toBe('active');
    expect(agentPresence(now - 5 * 3600000, now)).toBe('idle');
    expect(agentPresence(null, now)).toBe('unknown');
  });
});
