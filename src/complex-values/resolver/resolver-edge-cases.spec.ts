/* eslint-disable @typescript-eslint/no-explicit-any */
import {resolve} from './resolver';
import type {IResolverInput, IDataRow} from './resolver.interface';
import type {IComplexNumber} from '../../rules-engine/operations-with-units';
import { EDimensionId} from '../../rules-engine/operations-with-units';

function _resolveWith(expression: any, extras: Partial<IResolverInput> = {}): any {
    return resolve({
        expression,
        dataset: extras.dataset ?? [],
        conversion_table: extras.conversion_table ?? [],
        context: extras.context ?? {},
        ...extras,
    });
}

describe('Resolver — Edge cases', () => {
    describe('Constants', () => {
        it('should_resolve_numeric_without_dimension', () => {
            const result = _resolveWith({type: 'constant', expected_type: 'numeric', value: 42});
            expect(result.value).toBe(42);
            expect(result.base_type).toBe('numeric');
        });

        it('should_resolve_numeric_with_non_currency_dimension', () => {
            const result = _resolveWith({type: 'constant', expected_type: 'numeric', value: 1.5, dimension: 'fte'});
            const complex = result.value as IComplexNumber;
            expect(complex.value).toBe(1.5);
            expect(complex.dimension).toBe(EDimensionId.Fte);
        });

        it('should_resolve_string_constant', () => {
            const result = _resolveWith({type: 'constant', expected_type: 'string', value: 'hello'});
            expect(result.value).toBe('hello');
            expect(result.base_type).toBe('string');
        });

        it('should_resolve_boolean_constant', () => {
            const result = _resolveWith({type: 'constant', expected_type: 'boolean', value: true});
            expect(result.value).toBe(true);
        });

        it('should_resolve_date_constant', () => {
            const result = _resolveWith({type: 'constant', expected_type: 'date', value: 1672531200});
            expect(result.value).toBe(1672531200);
            expect(result.base_type).toBe('date');
        });

        it('should_resolve_period_constant', () => {
            const period = {value: 3, unit: 'Months', dayCountType: 'Default'};
            const result = _resolveWith({type: 'constant', expected_type: 'period', value: period});
            expect(result.value).toEqual(period);
            expect(result.base_type).toBe('period');
        });

        it('should_resolve_day_month_constant', () => {
            const dayMonth = {day: 25, month: 12};
            const result = _resolveWith({type: 'constant', expected_type: 'day_month', value: dayMonth});
            expect(result.value).toEqual(dayMonth);
            expect(result.base_type).toBe('day_month');
        });
    });

    describe('Context', () => {
        it('should_resolve_without_evaluation_level', () => {
            const dataset: IDataRow[] = [
                {years_ago: 0, segments: [], salary: 100},
                {years_ago: 0, segments: [], salary: 200},
            ];
            const result = _resolveWith(
                {type: 'tag', expected_type: 'numeric', value: 'salary'},
                {dataset, context: {}}
            );
            // No evaluation_level → all rows visible, SUM = 300
            expect(result.value).toBe(300);
        });

        it('should_use_full_dataset_when_scope_set', () => {
            const dataset: IDataRow[] = [
                {years_ago: 0, segments: [{id: 'div', level: 1, value: 'a'}, {id: 'team', level: 2, value: 't1'}], x: 10},
                {years_ago: 0, segments: [{id: 'div', level: 1, value: 'a'}, {id: 'team', level: 2, value: 't2'}], x: 20},
                {years_ago: 0, segments: [{id: 'div', level: 1, value: 'b'}, {id: 'team', level: 2, value: 't3'}], x: 30},
            ];
            const result = _resolveWith(
                {type: 'tag', expected_type: 'numeric', value: 'x', scope: 'div', aggregate_by: 'SUM'},
                {dataset, context: {evaluation_level: 'team', current_segment_value: 't1'}}
            );
            // scope=div → group by div → t1 is in div=a → sum t1+t2 = 30
            expect(result.value).toBe(30);
        });

        it('should_use_all_rows_in_scope_when_scope_segment_not_found', () => {
            const dataset: IDataRow[] = [
                {years_ago: 0, segments: [{id: 'team', level: 1, value: 't1'}], x: 10},
                {years_ago: 0, segments: [{id: 'team', level: 1, value: 't2'}], x: 20},
            ];
            const result = _resolveWith(
                {type: 'tag', expected_type: 'numeric', value: 'x', scope: 'nonexistent'},
                {dataset, context: {evaluation_level: 'team', current_segment_value: 't1'}}
            );
            // scope uses fullDataset, scope segment not found on any row → fallback to all rows → 10+20
            expect(result.value).toBe(30);
        });
    });

    describe('IF edge cases', () => {
        it('should_return_else_branch_when_all_conditions_false', () => {
            const result = _resolveWith({
                type: 'operation', operator_id: 'if',
                args: [
                    {type: 'constant', expected_type: 'boolean', value: false},
                    {type: 'constant', expected_type: 'numeric', value: 1},
                    {type: 'constant', expected_type: 'numeric', value: 99},
                ],
            });
            expect(result.value).toBe(99);
        });

        it('should_handle_multi_condition_if', () => {
            // WHEN false THEN 1 ELSE WHEN true THEN 2 ELSE 3
            const result = _resolveWith({
                type: 'operation', operator_id: 'if',
                args: [
                    {type: 'constant', expected_type: 'boolean', value: false},
                    {type: 'constant', expected_type: 'numeric', value: 1},
                    {type: 'constant', expected_type: 'boolean', value: true},
                    {type: 'constant', expected_type: 'numeric', value: 2},
                    {type: 'constant', expected_type: 'numeric', value: 3},
                ],
            });
            expect(result.value).toBe(2);
        });

        it('should_handle_if_without_else', () => {
            // WHEN false THEN 1 — no ELSE branch (even number of args)
            const result = _resolveWith({
                type: 'operation', operator_id: 'if',
                args: [
                    {type: 'constant', expected_type: 'boolean', value: false},
                    {type: 'constant', expected_type: 'numeric', value: 1},
                ],
            });
            expect(result.value).toBeUndefined();
        });
    });

    describe('Tag edge cases', () => {
        it('should_filter_by_years_ago', () => {
            const dataset: IDataRow[] = [
                {years_ago: 0, segments: [{id: 't', level: 1, value: 'a'}], x: 100},
                {years_ago: 1, segments: [{id: 't', level: 1, value: 'a'}], x: 80},
            ];
            const result = _resolveWith(
                {type: 'tag', expected_type: 'numeric', value: 'x', years_ago: 1},
                {dataset, context: {evaluation_level: 't', current_segment_value: 'a'}}
            );
            expect(result.value).toBe(80);
        });

        it('should_default_years_ago_to_0', () => {
            const dataset: IDataRow[] = [
                {years_ago: 0, segments: [{id: 't', level: 1, value: 'a'}], x: 100},
                {years_ago: 1, segments: [{id: 't', level: 1, value: 'a'}], x: 80},
            ];
            const result = _resolveWith(
                {type: 'tag', expected_type: 'numeric', value: 'x'},
                {dataset, context: {evaluation_level: 't', current_segment_value: 'a'}}
            );
            expect(result.value).toBe(100);
        });

        it('should_aggregate_single_element', () => {
            const dataset: IDataRow[] = [
                {years_ago: 0, segments: [{id: 't', level: 1, value: 'a'}], x: 42},
            ];
            const result = _resolveWith(
                {type: 'tag', expected_type: 'numeric', value: 'x'},
                {dataset, context: {evaluation_level: 't', current_segment_value: 'a'}}
            );
            expect(result.value).toBe(42);
        });
    });

    describe('Range edge cases', () => {
        it('should_create_range_from_single_value', () => {
            const result = _resolveWith({
                type: 'operation', operator_id: 'to_range',
                args: [{type: 'constant', expected_type: 'numeric', value: 5}],
            });
            expect(result.value).toEqual({nature: 'range', values: [5, 5]});
        });

        it('should_add_scalar_to_range', () => {
            const result = _resolveWith({
                type: 'operation', operator_id: '+',
                args: [
                    {
                        type: 'operation', operator_id: 'to_range',
                        args: [
                            {type: 'constant', expected_type: 'numeric', value: 10},
                            {type: 'constant', expected_type: 'numeric', value: 20},
                        ],
                    },
                    {type: 'constant', expected_type: 'numeric', value: 5},
                ],
            });
            expect(result.value).toEqual({nature: 'range', values: [15, 25]});
        });
    });

    describe('Nested operations', () => {
        it('should_resolve_deeply_nested_arithmetic', () => {
            // (3 + 4) * 2 = 14
            const result = _resolveWith({
                type: 'operation', operator_id: '*',
                args: [
                    {
                        type: 'operation', operator_id: '+',
                        args: [
                            {type: 'constant', expected_type: 'numeric', value: 3},
                            {type: 'constant', expected_type: 'numeric', value: 4},
                        ],
                    },
                    {type: 'constant', expected_type: 'numeric', value: 2},
                ],
            });
            expect(result.value).toBe(14);
        });

        it('should_resolve_tag_inside_operation', () => {
            const dataset: IDataRow[] = [
                {years_ago: 0, segments: [{id: 't', level: 1, value: 'a'}], x: 10},
            ];
            // x * 3 = 30
            const result = _resolveWith(
                {
                    type: 'operation', operator_id: '*',
                    args: [
                        {type: 'tag', expected_type: 'numeric', value: 'x'},
                        {type: 'constant', expected_type: 'numeric', value: 3},
                    ],
                },
                {dataset, context: {evaluation_level: 't', current_segment_value: 'a'}}
            );
            expect(result.value).toBe(30);
        });
    });
});
