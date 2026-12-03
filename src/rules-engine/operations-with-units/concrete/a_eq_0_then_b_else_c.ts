import type {TAnyDimension} from '../composites/dimensions';
import {AOperationsTemplate} from '../operations.abstract';

function _isClose(a: number, b: number, epsilon = 1e-9): boolean {
    return Math.abs(a - b) < epsilon;
}

export class AEq0ThenBElseC extends AOperationsTemplate {
    protected static override __operateValues(a: number, b: number, c: number): number | undefined {
        if (_isClose(a, 0)) {
            return b;
        }
        return c;
    }

    protected static override __operateDimensions(_a: TAnyDimension, b: TAnyDimension, _c: TAnyDimension): TAnyDimension {
        return b;
    }
}

