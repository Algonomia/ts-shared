import type {TAnyDimension} from '../composites/dimensions';
import {AOperationsTemplate} from '../operations.abstract';
import {NumberUtils} from '../../../utils';

export class NegAbs extends AOperationsTemplate {
    protected static override __operateValues(x: number): number | undefined {
        if (NumberUtils.isNotFiniteNumber(x)) {
            return undefined;
        }
        return -Math.abs(x);
    }

    protected static override __operateDimensions(x: TAnyDimension): TAnyDimension {
        return x;
    }
}
