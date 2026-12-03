import {resolve} from './resolver';
import type {
    IResolverInput, IDataRow, IConversionEntry, IRange,
} from './resolver.interface';
import type { TComplexValue} from '../complex-value.interface';
import {EValueType, EBaseTypes} from '../complex-value.interface';
import type {IComplexNumber} from '../../rules-engine/operations-with-units';
import { EDimensionId} from '../../rules-engine/operations-with-units';
import {EPeriodUnit} from '../periods/period-units.interface';
import {EDayCountType} from '../periods/day-counts.interface';

const CONVERSION_TABLE: IConversionEntry[] = [
    {from_currency: 'USD', years_ago: 0, conversion_type: 'spot_end', rate: 0.92},
    {from_currency: 'USD', years_ago: 0, conversion_type: 'spot_start', rate: 0.89},
    {from_currency: 'USD', years_ago: 0, conversion_type: 'accrued', rate: 0.905},
    {from_currency: 'USD', years_ago: 1, conversion_type: 'spot_end', rate: 0.94},
    {from_currency: 'USD', years_ago: 1, conversion_type: 'accrued', rate: 0.91},
    {from_currency: 'GBP', years_ago: 0, conversion_type: 'spot_end', rate: 1.16},
    {from_currency: 'GBP', years_ago: 0, conversion_type: 'accrued', rate: 1.15},
    {from_currency: 'GBP', years_ago: 1, conversion_type: 'spot_end', rate: 1.15},
    {from_currency: 'EUR', years_ago: 0, conversion_type: 'accrued', rate: 1.0},
];

const DATASET: IDataRow[] = [
    {
        years_ago: 0,
        segments: [
            {id: 'division', level: 1, value: 'division_a'},
            {id: 'team', level: 2, value: 'team_x'},
        ],
        salary: {main: 75000, eur: 75000},
        bonus: {main: 5000, eur: 5000},
        headcount: 1.0,
        start_date: 1672531200,
    },
    {
        years_ago: 0,
        segments: [
            {id: 'division', level: 1, value: 'division_a'},
            {id: 'team', level: 2, value: 'team_y'},
        ],
        salary: {main: 75440, usd: 82000},
        bonus: {main: 5520, usd: 6000},
        headcount: 1.0,
        start_date: 1675209600,
    },
    {
        years_ago: 0,
        segments: [
            {id: 'division', level: 1, value: 'division_b'},
        ],
        salary: {main: 104400, gbp: 90000},
        bonus: {main: 0, gbp: 0},
        headcount: 0.8,
        start_date: 1677628800,
    },
    {
        years_ago: 1,
        segments: [
            {id: 'division', level: 1, value: 'division_a'},
            {id: 'team', level: 2, value: 'team_x'},
        ],
        salary: {main: 70000, eur: 70000},
        bonus: {main: 4000, eur: 4000},
        headcount: 1.0,
        start_date: 1641024000,
    },
];

describe('Resolver — Spec Examples', () => {
    describe('Example A: simple addition with currency conversion', () => {
        it('should_produce_main_140500_for_100k_usd_plus_50k_eur', () => {
            const input: IResolverInput = {
                expression: {
                    type: EValueType.Operation,
                    operator_id: '+',
                    args: [
                        {type: EValueType.Constant, expected_type: EBaseTypes.Numeric, value: 100000, unit: 'USD', dimension: 'money'},
                        {type: EValueType.Constant, expected_type: EBaseTypes.Numeric, value: 50000, unit: 'EUR', dimension: 'money'},
                    ],
                },
                dataset: [],
                conversion_table: CONVERSION_TABLE,
                context: {},
            };

            const result = resolve(input);

            const complex = result.value as IComplexNumber;
            expect(complex.value).toEqual({main: 140500});
            expect(complex.dimension).toBe(EDimensionId.Money);
        });
    });

    describe('Example B: tag lookup with scope and aggregation', () => {
        it('should_sum_salaries_within_division_a_producing_main_150440', () => {
            const input: IResolverInput = {
                expression: {
                    type: EValueType.Tag,
                    expected_type: EBaseTypes.Numeric,
                    value: 'salary',
                    scope: 'division',
                    aggregate_by: 'SUM',
                },
                dataset: DATASET,
                conversion_table: CONVERSION_TABLE,
                context: {evaluation_level: 'team', current_segment_value: 'team_x'},
            };

            const result = resolve(input);

            const complex = result.value as IComplexNumber;
            expect(complex.value).toEqual({main: 150440});
        });
    });

    describe('Example C: conditional with tag and constant', () => {
        it('should_return_salary_when_headcount_above_0_5', () => {
            const expression: TComplexValue = {
                type: EValueType.Operation,
                operator_id: 'if',
                args: [
                    {
                        type: EValueType.Operation,
                        operator_id: '>',
                        args: [
                            {type: EValueType.Tag, expected_type: EBaseTypes.Numeric, value: 'headcount'},
                            {type: EValueType.Constant, expected_type: EBaseTypes.Numeric, value: 0.5},
                        ],
                    },
                    {type: EValueType.Tag, expected_type: EBaseTypes.Numeric, value: 'salary'},
                    {type: EValueType.Constant, expected_type: EBaseTypes.Numeric, value: 0},
                ],
            };

            const result = resolve({
                expression,
                dataset: DATASET,
                conversion_table: CONVERSION_TABLE,
                context: {evaluation_level: 'team', current_segment_value: 'team_x'},
            });

            const complex = result.value as IComplexNumber;
            expect(complex.value).toEqual({main: 75000, eur: 75000});
            expect(complex.dimension).toBe(EDimensionId.Money);
        });

        it('should_return_0_when_headcount_below_0_5', () => {
            const lowHeadcountDataset: IDataRow[] = [{
                years_ago: 0,
                segments: [{id: 'team', level: 2, value: 'team_z'}],
                salary: {main: 50000, eur: 50000},
                headcount: 0.3,
            }];

            const result = resolve({
                expression: {
                    type: EValueType.Operation,
                    operator_id: 'if',
                    args: [
                        {
                            type: EValueType.Operation,
                            operator_id: '>',
                            args: [
                                {type: EValueType.Tag, expected_type: EBaseTypes.Numeric, value: 'headcount'},
                                {type: EValueType.Constant, expected_type: EBaseTypes.Numeric, value: 0.5},
                            ],
                        },
                        {type: EValueType.Tag, expected_type: EBaseTypes.Numeric, value: 'salary'},
                        {type: EValueType.Constant, expected_type: EBaseTypes.Numeric, value: 0},
                    ],
                },
                dataset: lowHeadcountDataset,
                conversion_table: CONVERSION_TABLE,
                context: {evaluation_level: 'team', current_segment_value: 'team_z'},
            });

            expect(result.value).toBe(0);
        });
    });

    describe('Example D: historical tag (year N-1 data, year N conversion)', () => {
        it('should_subtract_previous_salary_from_current', () => {
            const input: IResolverInput = {
                expression: {
                    type: EValueType.Operation,
                    operator_id: '-',
                    args: [
                        {type: EValueType.Tag, expected_type: EBaseTypes.Numeric, value: 'salary'},
                        {type: EValueType.Tag, expected_type: EBaseTypes.Numeric, value: 'salary', years_ago: 1},
                    ],
                },
                dataset: DATASET,
                conversion_table: CONVERSION_TABLE,
                context: {evaluation_level: 'team', current_segment_value: 'team_x'},
            };

            const result = resolve(input);

            const complex = result.value as IComplexNumber;
            expect(complex.value).toEqual({main: 5000, eur: 5000});
        });
    });

    describe('Example E: date addition with business days', () => {
        it('should_add_10_business_days_to_jan_1_2023', () => {
            const input: IResolverInput = {
                expression: {
                    type: EValueType.Operation,
                    operator_id: 'date_add',
                    args: [
                        {type: EValueType.Constant, expected_type: EBaseTypes.Date, value: 1672531200},
                        {
                            type: EValueType.Constant,
                            expected_type: EBaseTypes.Period,
                            value: {value: 10, unit: EPeriodUnit.Days, dayCountType: EDayCountType.BusinessDays},
                        },
                    ],
                },
                dataset: [],
                conversion_table: [],
                context: {},
            };

            const result = resolve(input);

            expect(result.value).toBe(1673568000);
            expect(result.base_type).toBe(EBaseTypes.Date);
        });
    });

    describe('Example F: aggregation across scopes with AVG', () => {
        it('should_average_headcount_within_division_a', () => {
            const input: IResolverInput = {
                expression: {
                    type: EValueType.Tag,
                    expected_type: EBaseTypes.Numeric,
                    value: 'headcount',
                    scope: 'division',
                    aggregate_by: 'AVG',
                },
                dataset: DATASET,
                conversion_table: CONVERSION_TABLE,
                context: {evaluation_level: 'team', current_segment_value: 'team_x'},
            };

            const result = resolve(input);

            expect(result.value).toBe(1.0);
        });
    });

    describe('Example G: range creation and arithmetic', () => {
        it('should_multiply_two_ranges_with_cartesian_product', () => {
            const input: IResolverInput = {
                expression: {
                    type: EValueType.Operation,
                    operator_id: '*',
                    args: [
                        {
                            type: EValueType.Operation,
                            operator_id: 'to_range',
                            args: [
                                {type: EValueType.Constant, expected_type: EBaseTypes.Numeric, value: 1},
                                {type: EValueType.Constant, expected_type: EBaseTypes.Numeric, value: 2},
                            ],
                        },
                        {
                            type: EValueType.Operation,
                            operator_id: 'to_range',
                            args: [
                                {type: EValueType.Constant, expected_type: EBaseTypes.Numeric, value: -3},
                                {type: EValueType.Constant, expected_type: EBaseTypes.Numeric, value: 4},
                            ],
                        },
                    ],
                },
                dataset: [],
                conversion_table: [],
                context: {},
            };

            const result = resolve(input);

            const range = result.value as IRange<number>;
            expect(range.nature).toBe('range');
            expect(range.values).toEqual([-6, 8]);
        });
    });

    describe('Example H: range with currency values', () => {
        it('should_multiply_currency_range_by_scalar_range', () => {
            const input: IResolverInput = {
                expression: {
                    type: EValueType.Operation,
                    operator_id: '*',
                    args: [
                        {
                            type: EValueType.Operation,
                            operator_id: 'to_range',
                            args: [
                                {type: EValueType.Constant, expected_type: EBaseTypes.Numeric, value: 1000, unit: 'EUR', dimension: 'money'},
                                {type: EValueType.Constant, expected_type: EBaseTypes.Numeric, value: 2000, unit: 'EUR', dimension: 'money'},
                            ],
                        },
                        {
                            type: EValueType.Operation,
                            operator_id: 'to_range',
                            args: [
                                {type: EValueType.Constant, expected_type: EBaseTypes.Numeric, value: 0.8},
                                {type: EValueType.Constant, expected_type: EBaseTypes.Numeric, value: 1.2},
                            ],
                        },
                    ],
                },
                dataset: [],
                conversion_table: CONVERSION_TABLE,
                context: {},
            };

            const result = resolve(input);

            const range = result.value as IRange<IComplexNumber>;
            expect(range.nature).toBe('range');
            const [low, high] = range.values;
            expect((low as IComplexNumber).value).toEqual({main: 800, eur: 800});
            expect((high as IComplexNumber).value).toEqual({main: 2400, eur: 2400});
        });
    });
});
