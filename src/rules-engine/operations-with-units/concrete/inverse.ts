import type { TAnyDimension} from '../composites/dimensions';
import {DimensionUtils} from '../composites/dimensions';
import {AOperationsTemplate} from '../operations.abstract';
import {NumberUtils} from '../../../utils';

export class Inverse extends AOperationsTemplate {
    protected static override __operateValues(x: number): number | undefined {
        if (x === 0 || NumberUtils.isNotFiniteNumber(x)) {
            return undefined;
        }
        return 1 / x;
    }

    protected static override __operateDimensions(x: TAnyDimension): TAnyDimension {
        return DimensionUtils.inverse(x);
    }
}
