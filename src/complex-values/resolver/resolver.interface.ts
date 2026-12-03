import type {EBaseTypes, TComplexValue} from '../complex-value.interface';
import type {IComplexNumber} from '../../rules-engine/operations-with-units';
import type {IPeriod} from '../periods';
import type {IDayMonth} from '../sub-dates';

export interface IResolverSegment {
    id: string;
    level: number;
    value: string;
}

export interface IDataRow {
    years_ago?: number;
    segments: IResolverSegment[];
    [tag_code: string]: unknown;
}

export interface IConversionEntry {
    from_currency: string;
    years_ago: number;
    conversion_type: 'spot_start' | 'spot_end' | 'accrued';
    rate: number;
}

export type TConversionType = IConversionEntry['conversion_type'];

export interface IResolverContext {
    evaluation_level?: string | null;
    current_segment_value?: string | null;
    conversion_type?: TConversionType;
}

export interface IResolverInput {
    expression: TComplexValue;
    dataset: IDataRow[];
    conversion_table: IConversionEntry[];
    context: IResolverContext;
}

export interface IRange<T> {
    nature: 'range';
    values: [T, T];
}

export interface IHistogramEntry {
    value: string;
    ratio: number;
}

export type TResolvedValue =
    | number
    | IComplexNumber
    | boolean
    | string
    | string[]
    | IPeriod
    | IDayMonth
    | IRange<TResolvedValue>
    | IHistogramEntry[]
    | undefined;

export interface ITypedResolvedValue {
    value: TResolvedValue;
    base_type: EBaseTypes;
}

export enum EResolverErrorCode {
    UNKNOWN_OPERATOR = 'UNKNOWN_OPERATOR',
    TAG_NOT_FOUND = 'TAG_NOT_FOUND',
    DIVISION_BY_ZERO = 'DIVISION_BY_ZERO',
    DIMENSION_MISMATCH = 'DIMENSION_MISMATCH',
    TYPE_MISMATCH = 'TYPE_MISMATCH',
    MISSING_RATE = 'MISSING_RATE',
    INVALID_ARGS = 'INVALID_ARGS',
}

export interface IResolverEnv {
    contextRows: IDataRow[];
    fullDataset: IDataRow[];
    conversionTable: IConversionEntry[];
    conversionIndex: Map<string, number>;
    resolverContext: IResolverContext;
}

export class ResolverError extends Error {
    constructor(
        readonly code: EResolverErrorCode,
        message: string
    ) {
        super(message);
        this.name = 'ResolverError';
    }
}
