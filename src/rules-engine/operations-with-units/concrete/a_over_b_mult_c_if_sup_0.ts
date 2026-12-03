import type { TAnyDimension} from '../composites/dimensions';
import {DimensionUtils} from '../composites/dimensions';
import {AOperationsTemplate} from '../operations.abstract';
import {NumberUtils} from '../../../utils';

export class AovBxCIfBpositive extends AOperationsTemplate {
    protected static override __operateValues(a: number, b: number, c: number): number | undefined {
        const isBFinite = NumberUtils.isFiniteNumber(b);
        if (isBFinite && b <= 0) {
            return 0;
        } else if (NumberUtils.isNotFiniteNumber(a) && !isBFinite && NumberUtils.isNotFiniteNumber(c)) {
            return undefined;
        }
        return a / b * c;
    }

    protected static override __operateDimensions(a: TAnyDimension, b: TAnyDimension, c: TAnyDimension): TAnyDimension {
        const invB = DimensionUtils.inverse(b);
        return DimensionUtils.multiply(a, invB, c);
    }
}
