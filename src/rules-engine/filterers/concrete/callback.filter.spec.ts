import {CallbackFilter} from './callback.filter';

describe('CallbackFilter', () => {
    describe('evaluate', () => {
        it('should_return_true_when_callback_returns_true', () => {
            const filter = new CallbackFilter<number>(() => true);
            expect(filter.evaluate(1)).toBe(true);
        });

        it('should_return_false_when_callback_returns_false', () => {
            const filter = new CallbackFilter<number>(() => false);
            expect(filter.evaluate(1)).toBe(false);
        });

        it('should_pass_input_to_callback', () => {
            const filter = new CallbackFilter<number>(x => x > 10);
            expect(filter.evaluate(11)).toBe(true);
            expect(filter.evaluate(10)).toBe(false);
        });

        it('should_work_with_string_predicate', () => {
            const filter = new CallbackFilter<string>(x => x.startsWith('a'));
            expect(filter.evaluate('apple')).toBe(true);
            expect(filter.evaluate('banana')).toBe(false);
        });

        it('should_work_with_object_predicate', () => {
            const filter = new CallbackFilter<{ age: number }>(x => x.age >= 18);
            expect(filter.evaluate({ age: 18 })).toBe(true);
            expect(filter.evaluate({ age: 17 })).toBe(false);
        });
    });

    describe('evaluateArray', () => {
        it('should_return_only_elements_for_which_callback_returns_true', () => {
            const filter = new CallbackFilter<number>(x => x % 2 === 0);
            expect(filter.evaluateArray([1, 2, 3, 4, 5])).toEqual([2, 4]);
        });

        it('should_return_empty_array_when_no_match', () => {
            const filter = new CallbackFilter<number>(() => false);
            expect(filter.evaluateArray([1, 2, 3])).toEqual([]);
        });

        it('should_return_empty_array_for_empty_input', () => {
            const filter = new CallbackFilter<number>(() => true);
            expect(filter.evaluateArray([])).toEqual([]);
        });
    });
});
