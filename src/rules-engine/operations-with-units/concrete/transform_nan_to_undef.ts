import type {TAnyDimension} from '../composites/dimensions';
import {AOperationsTemplate} from '../operations.abstract';

export class TransformNaNToUndefined extends AOperationsTemplate {
    protected static override __operateValues(x: number): number | undefined {
        return isNaN(x) ? undefined : x;
    }

    protected static override __operateDimensions(x: TAnyDimension): TAnyDimension {
        return x;
    }
}
