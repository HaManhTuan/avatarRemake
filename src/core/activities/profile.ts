import { checkName, newSave } from '../profile.ts';
import { type Activity, nothing, type State } from './activity.ts';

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
  },
});
