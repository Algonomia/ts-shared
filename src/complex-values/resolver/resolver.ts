import type { TComplexValue, TConstantValue, IOperationValue, ITagValue} from '../complex-value.interface';
import {EValueType} from '../complex-value.interface';
import type {
    IDataRow, IResolverContext, IResolverInput, IResolverEnv, ITypedResolvedValue
} from './resolver.interface';
import {resolveConstant} from './_resolve-constant';
import {resolveTag} from './_resolve-tag';
import {resolveOperation} from './_resolve-operation';
import {buildConversionIndex} from './_currency-conversion';

export function resolve(input: IResolverInput): ITypedResolvedValue {
    const contextRows = _filterByEvaluationLevel(input.dataset, input.context);
    const env: IResolverEnv = {
        contextRows,
        fullDataset: input.dataset,
        conversionTable: input.conversion_table,
        conversionIndex: buildConversionIndex(input.conversion_table),
        resolverContext: input.context,
    };
    return resolveNode(input.expression, env);
}

export function resolveNode(node: TComplexValue, env: IResolverEnv): ITypedResolvedValue {
    switch (node.type) {
        case EValueType.Constant:
            return resolveConstant(
                node as TConstantValue,
                env.conversionIndex,
                env.resolverContext.conversion_type ?? 'accrued'
            );
        case EValueType.Tag:
            return resolveTag(node as ITagValue, env);
        case EValueType.Operation:
            return resolveOperation(node as IOperationValue, env, resolveNode);
        default: {
            const exhaustiveCheck: never = node;
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            throw new Error(`Unexpected node type: ${(exhaustiveCheck as any).type}`);
        }
    }
}

function _filterByEvaluationLevel(dataset: IDataRow[], context: IResolverContext): IDataRow[] {
    if (!context.evaluation_level || !context.current_segment_value) {
        return dataset;
    }
    return dataset.filter(row => {
        const seg = row.segments.find(s => s.id === context.evaluation_level);
        return seg !== undefined && seg.value === context.current_segment_value;
    });
}
