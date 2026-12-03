import type { TAnyDimension} from './composites/dimensions';
import {DimensionUtils, EDimensionId} from './composites/dimensions';
import type {TAnyMultiplier} from './composites/multipliers';
import { EMultiplierId, MultipliersUtils} from './composites/multipliers';
import type {IComplexNumber, TNumber, TAnyNumber, TNumberOnlyJson} from './composites/values';
import { ComplexNumberUtils} from './composites/values';
import {PrecisionUtils} from './composites/precisions';
import {NullUndefinedUtils} from '../../utils';

export abstract class AOperations {
    static operate: (...numbers: TNumber[]) => TNumber;
}

export abstract class AOperationsTemplate extends AOperations {
    public static override operate(...numbers: TNumber[]): TNumber {
        return this._operate(...numbers);
    }

    protected static __operateValues(..._args: number[]): number | undefined {
        return undefined;
    }

    protected static __operateDimensions(..._dims: TAnyDimension[]): TAnyDimension {
        return EDimensionId.None;
    }

    protected static __operateMultipliers(multipliers: TAnyMultiplier[], _dims: TAnyDimension[]): TAnyMultiplier {
        return MultipliersUtils.reconciliateMultipliers(multipliers);
    }

    protected static __operateOriginalUnits(values: TNumber[]): string[] {
        return ComplexNumberUtils.mergeOriginalUnits(values);
    }

    // the operands giving the dimension, multiplier, precision and original units of the result
    protected static __metadataOperands(values: TNumber[]): TNumber[] {
        return values;
    }

    private static _operate(...values: TNumber[]): TNumber {
        if (values.every(x => typeof x === 'number' || NullUndefinedUtils.isNullOrUndefined(x))) {
            return this.__operateValues(...(values as number[]));
        }

        const value = this._getValue(values);
        if (ComplexNumberUtils.isZero(value)) {
            return 0;
        } else if (ComplexNumberUtils.isNonValid(value)) {
            return undefined;
        }

        const metadataOperands = this.__metadataOperands(values);
        const dimensions = this._getDimensions(metadataOperands);
        const dimension = this.__operateDimensions(...dimensions);
        const multiplier = this.__operateMultipliers(this._getMultipliers(metadataOperands), dimensions);
        const precision = this._getPrecision(metadataOperands);
        const originalUnits = this.__operateOriginalUnits(metadataOperands);

        if (this._onlyValueNeeded(dimension, multiplier, precision, value, originalUnits)) {
            return value as number;
        }

        const result: IComplexNumber = {
            value: value,
            dimension: dimension,
            multiplier: multiplier,
            precision: precision
        };
        if (originalUnits.length > 0) {
            result.original_units = originalUnits;
        }
        return result;
    }

    private static _onlyValueNeeded(
        dimension: TAnyDimension, multiplier: TAnyMultiplier, precision: number | undefined, value: TAnyNumber, originalUnits: string[]
    ) {
        return DimensionUtils.isNone(dimension) &&
               MultipliersUtils.isNone(multiplier) &&
               PrecisionUtils.isNone(precision) &&
               ComplexNumberUtils.isSimplified(value) &&
               originalUnits.length === 0;
    }

    private static _getValue(values: TNumber[]) {
        const groupedValues: Map<string, number[]> = ComplexNumberUtils.assembleNumbers(values);
        const convertedValues: TNumberOnlyJson = {};
        groupedValues.forEach((values, key) => {
            convertedValues[key] = this.__operateValues(...values) ?? 0;
        });
        return ComplexNumberUtils.simplify(convertedValues);
    }

    private static _getMultipliers(values: TNumber[]): TAnyMultiplier[] {
        return values.map(x => typeof x === 'number' || x === undefined ? EMultiplierId.None : x?.multiplier ?? EMultiplierId.None);
    }

    private static _getPrecision(values: TNumber[]) {
        const precisions = values.map(x => typeof x === 'number' || x === undefined ? undefined : x?.precision);
        return PrecisionUtils.reconciliatePrecisions(precisions as number[]);
    }

    private static _getDimensions(values: TNumber[]): TAnyDimension[] {
        return values.map(
            x => (typeof x === 'number' || x === undefined) ? EDimensionId.None : (x?.dimension ?? EDimensionId.None)
        );
    }
}
