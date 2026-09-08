import {NullUndefinedUtils} from './null-undefined';

describe('NullUndefinedUtils', () => {
    describe('isNullOrUndefined', () => {
        it('returns true for null', () => {
            expect(NullUndefinedUtils.isNullOrUndefined(null)).toBe(true);
        });
        it('returns true for undefined', () => {
            expect(NullUndefinedUtils.isNullOrUndefined(undefined)).toBe(true);
        });
        it('returns false for non-null/undefined values', () => {
            expect(NullUndefinedUtils.isNullOrUndefined(0)).toBe(false);
            expect(NullUndefinedUtils.isNullOrUndefined('')).toBe(false);
            expect(NullUndefinedUtils.isNullOrUndefined(false)).toBe(false);
            expect(NullUndefinedUtils.isNullOrUndefined({})).toBe(false);
            expect(NullUndefinedUtils.isNullOrUndefined([])).toBe(false);
        });
    });
    describe('isNotNullOrUndefined', () => {
        it('returns false for null', () => {
            expect(NullUndefinedUtils.isNotNullOrUndefined(null)).toBe(false);
        });
        it('returns false for undefined', () => {
            expect(NullUndefinedUtils.isNotNullOrUndefined(undefined)).toBe(false);
        });
        it('returns true for non-null/undefined values', () => {
            expect(NullUndefinedUtils.isNotNullOrUndefined(0)).toBe(true);
            expect(NullUndefinedUtils.isNotNullOrUndefined('')).toBe(true);
            expect(NullUndefinedUtils.isNotNullOrUndefined(false)).toBe(true);
            expect(NullUndefinedUtils.isNotNullOrUndefined({})).toBe(true);
            expect(NullUndefinedUtils.isNotNullOrUndefined([])).toBe(true);
        });
    });

    describe('areSomeNullOrUndefined', () => {
        it('returns true when at least one value is null or undefined', () => {
            expect(NullUndefinedUtils.areSomeNullOrUndefined([1, null, 2])).toBe(true);
            expect(NullUndefinedUtils.areSomeNullOrUndefined([undefined])).toBe(true);
        });
        it('returns false when no value is null or undefined', () => {
            expect(NullUndefinedUtils.areSomeNullOrUndefined([0, '', false, {}, []])).toBe(false);
        });
        it('returns false for an empty array', () => {
            expect(NullUndefinedUtils.areSomeNullOrUndefined([])).toBe(false);
        });
        it('only checks the first level', () => {
            expect(NullUndefinedUtils.areSomeNullOrUndefined([1, [null]])).toBe(false);
        });
    });
    describe('areAllNullOrUndefined', () => {
        it('returns true when every value is null or undefined', () => {
            expect(NullUndefinedUtils.areAllNullOrUndefined([null, undefined, null])).toBe(true);
        });
        it('returns false when at least one value is defined', () => {
            expect(NullUndefinedUtils.areAllNullOrUndefined([null, 0])).toBe(false);
            expect(NullUndefinedUtils.areAllNullOrUndefined([undefined, ''])).toBe(false);
        });
        it('returns true for an empty array', () => {
            expect(NullUndefinedUtils.areAllNullOrUndefined([])).toBe(true);
        });
        it('only checks the first level', () => {
            expect(NullUndefinedUtils.areAllNullOrUndefined([null, [null]])).toBe(false);
        });
    });
    describe('notSomeNullOrUndefined', () => {
        it('returns true when no value is null or undefined', () => {
            expect(NullUndefinedUtils.notSomeNullOrUndefined([0, '', false, {}, []])).toBe(true);
            expect(NullUndefinedUtils.notSomeNullOrUndefined([])).toBe(true);
        });
        it('returns false when at least one value is null or undefined', () => {
            expect(NullUndefinedUtils.notSomeNullOrUndefined([1, null])).toBe(false);
            expect(NullUndefinedUtils.notSomeNullOrUndefined([1, undefined])).toBe(false);
        });
    });
    describe('notAllNullOrUndefined', () => {
        it('returns true when at least one value is defined', () => {
            expect(NullUndefinedUtils.notAllNullOrUndefined([null, 0])).toBe(true);
            expect(NullUndefinedUtils.notAllNullOrUndefined([undefined, ''])).toBe(true);
        });
        it('returns false when every value is null or undefined', () => {
            expect(NullUndefinedUtils.notAllNullOrUndefined([null, undefined])).toBe(false);
            expect(NullUndefinedUtils.notAllNullOrUndefined([])).toBe(false);
        });
    });
});
