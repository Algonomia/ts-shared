import type {ITagValue} from '../complex-value.interface';
import type {IComplexNumber} from '../../rules-engine/operations-with-units';
import { EDimensionId} from '../../rules-engine/operations-with-units';
import type {
    IDataRow, IResolverContext, IResolverEnv, ITypedResolvedValue, TResolvedValue
} from './resolver.interface';
import {
    EResolverErrorCode, ResolverError
} from './resolver.interface';
import type { TAggregateBy} from './_aggregation';
import {aggregate} from './_aggregation';

export function resolveTag(node: ITagValue, env: IResolverEnv): ITypedResolvedValue {
    const yearsAgo = node.years_ago ?? 0;

    const sourceRows = node.scope
        ? env.fullDataset.filter(r => { return (r.years_ago ?? 0) === yearsAgo; })
        : env.contextRows.filter(r => { return (r.years_ago ?? 0) === yearsAgo; });

    const rowsForAggregation = _selectRowsByScope(sourceRows, node.scope, env.resolverContext);

    const values = _extractTagValues(rowsForAggregation, node.value);
    const mode: TAggregateBy = node.aggregate_by ?? 'SUM';
    const result = aggregate(values, mode);

    return {value: result, base_type: node.expected_type};
}

function _selectRowsByScope(
    rows: IDataRow[],
    scope: string | null | undefined,
    context: IResolverContext
): IDataRow[] {
    if (!scope) {
        return rows;
    }

    const currentSegmentValue = _findCurrentScopeValue(rows, scope, context);
    if (currentSegmentValue === undefined) {
        return rows;
    }

    return rows.filter(row => {
        const seg = row.segments.find(s => s.id === scope);
        return seg !== undefined && seg.value === currentSegmentValue;
    });
}

function _findCurrentScopeValue(
    rows: IDataRow[],
    scope: string,
    context: IResolverContext
): string | undefined {
    if (!context.evaluation_level || !context.current_segment_value) {
        return undefined;
    }

    const contextRow = rows.find(row => {
        const evalSeg = row.segments.find(s => s.id === context.evaluation_level);
        return evalSeg !== undefined && evalSeg.value === context.current_segment_value;
    });

    if (!contextRow) {
        return undefined;
    }

    const scopeSeg = contextRow.segments.find(s => s.id === scope);
    return scopeSeg?.value;
}

function _extractTagValues(rows: IDataRow[], tagCode: string): TResolvedValue[] {
    const values: TResolvedValue[] = [];
    for (const row of rows) {
        if (!(tagCode in row)) {
            throw new ResolverError(
                EResolverErrorCode.TAG_NOT_FOUND,
                `Tag "${tagCode}" not found in data row`
            );
        }
        values.push(_normalizeTagValue(row[tagCode]));
    }
    return values;
}

function _normalizeTagValue(value: unknown): TResolvedValue {
    if (value === null || value === undefined) {
        return undefined;
    }
    if (typeof value === 'number' || typeof value === 'string' || typeof value === 'boolean') {
        return value;
    }
    if (typeof value === 'object' && !Array.isArray(value)) {
        const obj = value as Record<string, unknown>;
        if ('value' in obj && ('dimension' in obj || 'multiplier' in obj || 'precision' in obj)) {
            return value as IComplexNumber;
        }
        if ('main' in obj && Object.values(obj).every(v => typeof v === 'number')) {
            return {value: obj as Record<string, number>, dimension: EDimensionId.Money} as IComplexNumber;
        }
    }
    throw new ResolverError(
        EResolverErrorCode.TYPE_MISMATCH,
        `Unrecognized tag value type: ${typeof value}`
    );
}
