import {EMultiplierId} from '../composites/multipliers';
import {EDimensionId} from '../composites/dimensions';
import {ToPercent} from './toPercent';

describe('ToPercent', () => {
    it('should convert simple number to percent', () => {
        expect(ToPercent.operate(0.1)).toEqual({value: 0.1, multiplier: EMultiplierId.Percent});
    });

    it('should set multiplier to percent on complex number', () => {
        expect(ToPercent.operate({value: 0.5, dimension: EDimensionId.Money})).toEqual({
            value: 0.5, dimension: EDimensionId.Money, multiplier: EMultiplierId.Percent
        });
    });

    it('should override existing multiplier', () => {
        expect(ToPercent.operate({value: 2, multiplier: EMultiplierId.Thousands})).toEqual({
            value: 2, multiplier: EMultiplierId.Percent
        });
    });

    it('should return undefined for undefined', () => {
        expect(ToPercent.operate(undefined)).toBeUndefined();
    });
});
