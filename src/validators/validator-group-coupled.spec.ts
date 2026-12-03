import { ValidatorGroup } from './validators.abstract';
import { AlgoStringValidator } from './concretes/string-validator';
import { AlgoChooseValidator } from './concretes/choose-validator';
import { AlgoMonoListValidator } from './concretes/list-validators/mono-list-validator';
import { ConstantValidator } from './concretes/constant-validator';

interface IForm { availability: string | null; value?: string | null; notes?: string }

const REASONS = ['NotMentioned', 'NotSpecified', 'NotApplicable'];

function makeChoose() {
    return new AlgoChooseValidator<IForm>({
        isOn: (c) => !!c && c.availability !== 'Available',
        off: {
            validator: new ValidatorGroup<IForm>({
                value: new AlgoStringValidator({ required: true }),
                availability: new ConstantValidator<string | null>('Available'),
            }),
            onActivate: (c) => ({ availability: 'Available', value: c?.value ?? null }),
        },
        on: {
            validator: new ValidatorGroup<IForm>({
                availability: new AlgoMonoListValidator<string, string>({ list: REASONS, required: true }),
                value: new ConstantValidator<string | null | undefined>(null),
            }),
            onActivate: () => ({ availability: null, value: null }),
        },
    });
}

describe('ValidatorGroup cross validators', () => {
    function makeGroup() {
        return new ValidatorGroup<IForm>(
            { notes: new AlgoStringValidator({ required: true }) },
            [makeChoose()]
        );
    }

    it('passes when present with a valid value and valid plain key', () => {
        expect(makeGroup().checkErrors({ availability: 'Available', value: 'x', notes: 'n' }))
            .toEqual({ members: [], cross: [] });
    });

    it('reports the cross failure on the cross channel, not as a member key', () => {
        const errors = makeGroup().checkErrors({ availability: 'Available', value: '', notes: 'n' });
        expect(errors.members).toEqual([]);
        expect(errors.cross.length).toBeGreaterThan(0);
        expect(ValidatorGroup.hasErrors(errors)).toBe(true);
    });

    it('passes when absent (reason picked, value null)', () => {
        expect(makeGroup().checkErrors({ availability: 'NotMentioned', value: null, notes: 'n' }))
            .toEqual({ members: [], cross: [] });
    });

    it('still validates non-cross plain keys on the member channel', () => {
        const errors = makeGroup().checkErrors({ availability: 'Available', value: 'x', notes: '' });
        expect(errors.members.find(([key]) => key === 'notes')).toBeDefined();
    });

    it('carries cross validators through createFromValidatorGroup', () => {
        const merged = ValidatorGroup.createFromValidatorGroup<IForm>(makeGroup());
        expect(merged.crossValidators).toHaveLength(1);
        expect(ValidatorGroup.hasErrors(merged.checkErrors({ availability: 'Available', value: '', notes: 'n' }))).toBe(true);
    });
});
