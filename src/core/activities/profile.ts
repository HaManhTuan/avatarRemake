import { checkName, newSave, wears } from '../profile.ts';
import { SCENES } from '../data/scenes.ts';
import { carryForReset } from '../reset.ts';
import { type Activity, nothing, type State, whenIdle } from './activity.ts';

export const profile = (state: State): Activity => ({
  rules: {
    createProfile: {
      skip: () => !!state.save,
      can: (command) => checkName(command.name),
      run({ name, gender, outfitId }) {
        state.save = newSave({ name, gender, outfitId }, state.carry);
        state.carry = null;
        return { ...nothing(), events: [{ type: 'profileCreated' }], persist: true };
      },
    },
    setLook: {
      can: (look) => whenIdle(state, () => (wears(look) ? { ok: true } : { ok: false, reason: 'no_such_item' })),
      run({ gender, outfitId }) {
        Object.assign(state.save!.profile, { gender, outfitId });
        return { events: [], persist: true };
      },
    },
    setMuted: {
      // chỉ là cài đặt của máy, nên giữa lượt câu cũng tắt được
      can: () => (state.save ? { ok: true } : { ok: false, reason: 'not_here' }),
      run({ muted }) {
        state.save!.settings.muted = muted;
        return { events: [], persist: true };
      },
    },
    /** Đã xem hết hoặc bỏ qua hướng dẫn: đóng lại, từ nay không tự mở nữa. */
    guideDone: {
      can: () => (state.save ? { ok: true } : { ok: false, reason: 'not_here' }),
      run() {
        state.save!.settings.guideSeen = true;
        if (state.panel === 'guide') state.panel = null;
        return { events: [], persist: true };
      },
    },
    reset: {
      can: () => whenIdle(state, () => ({ ok: true })),
      // Session đã ghi phần giữ lại trước khi gửi lệnh này, nên ở đây không yêu cầu lưu
      run() {
        const carry = carryForReset(state.save!);
        Object.assign(state, { save: null, carry, panel: null, rest: null });
        state.walker.enter(SCENES.village);
        return { events: [{ type: 'resetDone', carry }], persist: false };
      },
    },
  },
});
