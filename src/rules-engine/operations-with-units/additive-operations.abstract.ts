import type { TAnyDimension} from './composites/dimensions';
import {DimensionUtils} from './composites/dimensions';
import type { TNumber} from './composites/values';
import {ComplexNumberUtils} from './composites/values';
import {AOperationsTemplate} from './operations.abstract';
import {NullUndefinedUtils} from '../../utils';

// zeros and missing operands add nothing, so they don't change the dimension, multiplier, precision or units of the result
export abstract class AAdditiveOperationsTemplate extends AOperationsTemplate {
    protected static override __operateDimensions(...dims: TAnyDimension[]): TAnyDimension {
        return DimensionUtils.add(...dims);
    }

    protected static override __operateOriginalUnits(values: TNumber[]): string[] {
        return ComplexNumberUtils.mergeAdditiveOriginalUnits(values);
    }

    protected static override __metadataOperands(values: TNumber[]): TNumber[] {
        const meaningfulValues = values.filter(x => !_isNeutral(x));
        return meaningfulValues.length > 0 ? meaningfulValues : values;
    }
}

function _isNeutral(x: TNumber): boolean {
    if (NullUndefinedUtils.isNullOrUndefined(x)) {
        return true;
    }
    const value = typeof x === 'number' ? x : x.value;
    return ComplexNumberUtils.isZero(value) || ComplexNumberUtils.isNonValid(value);
}
