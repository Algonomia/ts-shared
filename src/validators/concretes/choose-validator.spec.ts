import { AlgoChooseValidator } from './choose-validator';
import { AlgoStringValidator } from './string-validator';
import { AlgoMonoListValidator } from './list-validators/mono-list-validator';
import { ConstantValidator } from './constant-validator';
import { ValidatorGroup } from '../validators.abstract';

interface IAvailability {
    availability: string | null;
    value: string | null;
}

const REASONS = ['NotMentioned', 'NotSpecified', 'NotApplicable'];

function makeValidator() {
    return new AlgoChooseValidator<IAvailability>({
        toggleText: 'Absent',
        isOn: (c) => !!c && c.availability !== 'Available',
        off: {
            validator: new ValidatorGroup<IAvailability>({
                value: new AlgoStringValidator({ required: true }),
                availability: new ConstantValidator<string | null>('Available'),
            }),
            onActivate: (c) => ({ availability: 'Available', value: c?.value ?? null }),
        },
        on: {
            validator: new ValidatorGroup<IAvailability>({
                availability: new AlgoMonoListValidator<string, string>({ list: REASONS, required: true }),
                value: new ConstantValidator<string | null>(null),
            }),
            onActivate: () => ({ availability: null, value: null }),
        },
    });
}

describe('AlgoChooseValidator', () => {
    const v = makeValidator();

    describe('off branch (availability = Available)', () => {
        it('passes with a valid value', () => {
            expect(ValidatorGroup.hasErrors(v.checkErrors({ availability: 'Available', value: 'x' }))).toBe(false);
        });
        it('fails with an invalid value', () => {
            expect(ValidatorGroup.hasErrors(v.checkErrors({ availability: 'Available', value: '' }))).toBe(true);
        });
    });

    describe('on branch (availability = absence reason)', () => {
        it('passes with a valid reason and null value', () => {
            expect(ValidatorGroup.hasErrors(v.checkErrors({ availability: 'NotMentioned', value: null }))).toBe(false);
        });
        it('fails when no reason is picked', () => {
            expect(ValidatorGroup.hasErrors(v.checkErrors({ availability: null, value: null }))).toBe(true);
        });
        it('fails when the value is not the null constant', () => {
            expect(ValidatorGroup.hasErrors(v.checkErrors({ availability: 'NotMentioned', value: 'x' }))).toBe(true);
        });
    });

    describe('introspection', () => {
        it('exposes the union of both branches\' member keys', () => {
            expect(Object.keys(v.memberValidators()).sort()).toEqual(['availability', 'value']);
        });
        it('branchValidators returns every member of the active branch, constants included', () => {
            expect(Object.keys(v.branchValidators(false)).sort()).toEqual(['availability', 'value']);
            expect(Object.keys(v.branchValidators(true)).sort()).toEqual(['availability', 'value']);
        });
    });
});
