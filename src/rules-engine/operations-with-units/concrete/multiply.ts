import type { TAnyDimension} from '../composites/dimensions';
import {DimensionUtils} from '../composites/dimensions';
import {AOperationsTemplate} from '../operations.abstract';
import {NumberUtils} from '../../../utils';

export class Multiply extends AOperationsTemplate {
    protected static override __operateValues(...args: number[]): number | undefined {
        if (!args?.length) {
            return undefined;
        }
        if (args.some(x => NumberUtils.isNotFiniteNumber(x))) {
            return undefined;
        }
        return args.reduce((x, y) => x * y);
    }

    protected static override __operateDimensions(...args: TAnyDimension[]): TAnyDimension {
        return DimensionUtils.multiply(...args);
    }
}
