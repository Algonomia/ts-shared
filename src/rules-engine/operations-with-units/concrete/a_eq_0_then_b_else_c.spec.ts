import {EDimensionId} from '../composites/dimensions';
import {AEq0ThenBElseC} from './a_eq_0_then_b_else_c';

describe('AEq0ThenBElseC', () => {
    it('should return b when a is 0', () => {
        expect(AEq0ThenBElseC.operate(0, 10, 20)).toBe(10);
    });

    it('should return c when a is not 0', () => {
        expect(AEq0ThenBElseC.operate(5, 10, 20)).toBe(20);
    });

    it('should return b when a is close to 0', () => {
        expect(AEq0ThenBElseC.operate(1e-10, 10, 20)).toBe(10);
    });

    it('should return c when a is negative', () => {
        expect(AEq0ThenBElseC.operate(-1, 10, 20)).toBe(20);
    });

    it('should handle complex numbers with dimensions', () => {
        expect(AEq0ThenBElseC.operate(
            0,
            {value: 5, dimension: EDimensionId.Money},
            {value: 10, dimension: EDimensionId.Money}
        )).toEqual({value: 5, dimension: 'money', multiplier: 'none', precision: undefined});
    });

    it('should return c-branch with complex numbers when a != 0', () => {
        expect(AEq0ThenBElseC.operate(
            1,
            {value: 5, dimension: EDimensionId.Money},
            {value: 10, dimension: EDimensionId.Money}
        )).toEqual({value: 10, dimension: 'money', multiplier: 'none', precision: undefined});
    });
});
