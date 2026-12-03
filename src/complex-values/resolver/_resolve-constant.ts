import type { TConstantValue} from '../complex-value.interface';
import {EBaseTypes} from '../complex-value.interface';
import type { IComplexNumber} from '../../rules-engine/operations-with-units';
import {EDimensionId} from '../../rules-engine/operations-with-units';
import type {TConversionType, ITypedResolvedValue} from './resolver.interface';
import {convertConstantToCurrency} from './_currency-conversion';

export function resolveConstant(
    node: TConstantValue,
    conversionIndex: Map<string, number>,
    conversionType: TConversionType = 'accrued'
): ITypedResolvedValue {
    switch (node.expected_type) {
        case EBaseTypes.Numeric:
            return _resolveNumericConstant(node, conversionIndex, conversionType);
        case EBaseTypes.String:
        case EBaseTypes.Boolean:
        case EBaseTypes.Date:
        case EBaseTypes.Period:
        case EBaseTypes.DayMonth:
            return {value: node.value, base_type: node.expected_type};
        default: {
            const exhaustiveCheck: never = node;
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            throw new Error(`Unexpected base type: ${(exhaustiveCheck as any).expected_type}`);
        }
    }
}

function _resolveNumericConstant(
    node: TConstantValue & {expected_type: EBaseTypes.Numeric; value: number},
    conversionIndex: Map<string, number>,
    conversionType: TConversionType
): ITypedResolvedValue {
    const numNode = node as {value: number; unit?: string | null; dimension?: string | null};

    if (numNode.dimension === EDimensionId.Money && numNode.unit) {
        const complex = convertConstantToCurrency(numNode.value, numNode.unit, conversionIndex, conversionType);
        return {value: complex, base_type: EBaseTypes.Numeric};
    }

    if (numNode.dimension && numNode.dimension !== 'none') {
        const complex: IComplexNumber = {
            value: numNode.value,
            dimension: numNode.dimension as EDimensionId,
        };
        return {value: complex, base_type: EBaseTypes.Numeric};
    }

    return {value: numNode.value, base_type: EBaseTypes.Numeric};
}
