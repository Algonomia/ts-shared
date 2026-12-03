import type {IComplexNumber} from '../../rules-engine/operations-with-units';
import type {TResolvedValue} from './resolver.interface';

export function isComplexNumber(value: TResolvedValue): value is IComplexNumber {
    return value !== null
        && value !== undefined
        && typeof value === 'object'
        && !Array.isArray(value)
        && 'value' in value
        && !('nature' in value);
}

export function extractMainNumeric(value: TResolvedValue): number {
    if (typeof value === 'number') {
        return value;
    }
    if (isComplexNumber(value)) {
        if (typeof value.value === 'number') {
            return value.value;
        }
        if (typeof value.value === 'object' && value.value !== null && 'main' in value.value) {
            return value.value['main'];
        }
    }
    return 0;
}
