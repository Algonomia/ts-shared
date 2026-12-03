import type { TAnyDimension} from '../composites/dimensions';
import {DimensionUtils, EDimensionId} from '../composites/dimensions';
import type { TAnyMultiplier} from '../composites/multipliers';
import {EMultiplierId} from '../composites/multipliers';
import {AOperationsTemplate} from '../operations.abstract';
import {NumberUtils} from '../../../utils';

export class Divide extends AOperationsTemplate {
    protected static override __operateValues(x: number, y: number): number | undefined {
        if (y === 0 || NumberUtils.isNotFiniteNumber(x) || NumberUtils.isNotFiniteNumber(y)) {
            return undefined;
        }
        return x / y;
    }

    protected static override __operateDimensions(a: TAnyDimension, b: TAnyDimension): TAnyDimension {
        const bPMin1 = DimensionUtils.inverse(b);
        return DimensionUtils.multiply(a, bPMin1);
    }

    protected static override __operateMultipliers(multipliers: TAnyMultiplier[], dims: TAnyDimension[]): TAnyMultiplier {
        const a = dims[0] ?? EDimensionId.None;
        const b = dims[1] ?? EDimensionId.None;
        const isSameMeaningfulDimension = !DimensionUtils.isNone(a) && !DimensionUtils.isUnknown(a) && DimensionUtils.isSame(a, b);
        if (isSameMeaningfulDimension) {
            return EMultiplierId.Percent;
        }
        return super.__operateMultipliers(multipliers, dims);
    }
}
