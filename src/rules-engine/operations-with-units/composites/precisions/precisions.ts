import {NullUndefinedUtils, NumberUtils} from '../../../../utils';

export class PrecisionUtils {
    static reconciliatePrecisions(precisions: number[], defaultPrecision?: number) {
        const filteredPrecisions = precisions?.filter(x => !NullUndefinedUtils.isNullOrUndefined(x)) ?? [];
        return !filteredPrecisions.length ? defaultPrecision : Math.max(...filteredPrecisions);
    }

    static isNone(precision: number | undefined) {
        return NumberUtils.isNotFiniteNumber(precision);
    }
}