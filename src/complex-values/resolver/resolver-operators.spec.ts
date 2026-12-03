/* eslint-disable @typescript-eslint/no-explicit-any */
import {resolve} from './resolver';
import type {IResolverInput} from './resolver.interface';
import {EMonth} from '../sub-dates/months.interface';

function _resolveExpr(expression: any, extras: Partial<IResolverInput> = {}): any {
    return resolve({
        expression,
        dataset: extras.dataset ?? [],
        conversion_table: extras.conversion_table ?? [],
        context: extras.context ?? {},
        ...extras,
    });
}

describe('Resolver — Operators', () => {
    describe('Boolean operators', () => {
        it('should_evaluate_and_true', () => {
            const result = _resolveExpr({
                type: 'operation', operator_id: '&&',
                args: [
                    {type: 'constant', expected_type: 'boolean', value: true},
                    {type: 'constant', expected_type: 'boolean', value: true},
                ],
            });
            expect(result.value).toBe(true);
        });

        it('should_evaluate_and_false', () => {
            const result = _resolveExpr({
                type: 'operation', operator_id: '&&',
                args: [
                    {type: 'constant', expected_type: 'boolean', value: true},
                    {type: 'constant', expected_type: 'boolean', value: false},
                ],
            });
            expect(result.value).toBe(false);
        });

        it('should_evaluate_or_true', () => {
            const result = _resolveExpr({
                type: 'operation', operator_id: '||',
                args: [
                    {type: 'constant', expected_type: 'boolean', value: false},
                    {type: 'constant', expected_type: 'boolean', value: true},
                ],
            });
            expect(result.value).toBe(true);
        });

        it('should_evaluate_or_false', () => {
            const result = _resolveExpr({
                type: 'operation', operator_id: '||',
                args: [
                    {type: 'constant', expected_type: 'boolean', value: false},
                    {type: 'constant', expected_type: 'boolean', value: false},
                ],
            });
            expect(result.value).toBe(false);
        });

        it('should_evaluate_not_true', () => {
            const result = _resolveExpr({
                type: 'operation', operator_id: '!',
                args: [{type: 'constant', expected_type: 'boolean', value: true}],
            });
            expect(result.value).toBe(false);
        });

        it('should_evaluate_is_true_on_truthy_value', () => {
            const result = _resolveExpr({
                type: 'operation', operator_id: '!!',
                args: [{type: 'constant', expected_type: 'numeric', value: 42}],
            });
            expect(result.value).toBe(true);
        });

        it('should_evaluate_is_true_on_zero', () => {
            const result = _resolveExpr({
                type: 'operation', operator_id: '!!',
                args: [{type: 'constant', expected_type: 'numeric', value: 0}],
            });
            expect(result.value).toBe(false);
        });
    });

    describe('Comparison operators', () => {
        it('should_evaluate_eq_true', () => {
            const result = _resolveExpr({
                type: 'operation', operator_id: '==',
                args: [
                    {type: 'constant', expected_type: 'numeric', value: 5},
                    {type: 'constant', expected_type: 'numeric', value: 5},
                ],
            });
            expect(result.value).toBe(true);
        });

        it('should_evaluate_eq_false', () => {
            const result = _resolveExpr({
                type: 'operation', operator_id: '==',
                args: [
                    {type: 'constant', expected_type: 'numeric', value: 5},
                    {type: 'constant', expected_type: 'numeric', value: 6},
                ],
            });
            expect(result.value).toBe(false);
        });

        it('should_evaluate_lt_true', () => {
            const result = _resolveExpr({
                type: 'operation', operator_id: '<',
                args: [
                    {type: 'constant', expected_type: 'numeric', value: 3},
                    {type: 'constant', expected_type: 'numeric', value: 5},
                ],
            });
            expect(result.value).toBe(true);
        });

        it('should_evaluate_lte_true_when_equal', () => {
            const result = _resolveExpr({
                type: 'operation', operator_id: '<=',
                args: [
                    {type: 'constant', expected_type: 'numeric', value: 5},
                    {type: 'constant', expected_type: 'numeric', value: 5},
                ],
            });
            expect(result.value).toBe(true);
        });

        it('should_evaluate_gte_false', () => {
            const result = _resolveExpr({
                type: 'operation', operator_id: '>=',
                args: [
                    {type: 'constant', expected_type: 'numeric', value: 3},
                    {type: 'constant', expected_type: 'numeric', value: 5},
                ],
            });
            expect(result.value).toBe(false);
        });

        it('should_compare_strings_for_equality', () => {
            const result = _resolveExpr({
                type: 'operation', operator_id: '==',
                args: [
                    {type: 'constant', expected_type: 'string', value: 'hello'},
                    {type: 'constant', expected_type: 'string', value: 'hello'},
                ],
            });
            expect(result.value).toBe(true);
        });

        it('should_compare_different_strings_as_not_equal', () => {
            const result = _resolveExpr({
                type: 'operation', operator_id: '==',
                args: [
                    {type: 'constant', expected_type: 'string', value: 'hello'},
                    {type: 'constant', expected_type: 'string', value: 'world'},
                ],
            });
            expect(result.value).toBe(false);
        });

        it('should_compare_booleans_for_equality', () => {
            const result = _resolveExpr({
                type: 'operation', operator_id: '==',
                args: [
                    {type: 'constant', expected_type: 'boolean', value: false},
                    {type: 'constant', expected_type: 'boolean', value: false},
                ],
            });
            expect(result.value).toBe(true);
        });

        it('should_compare_on_main_key_for_multi_currency', () => {
            const result = _resolveExpr({
                type: 'operation', operator_id: '>',
                args: [
                    {type: 'constant', expected_type: 'numeric', value: 100, unit: 'EUR', dimension: 'money'},
                    {type: 'constant', expected_type: 'numeric', value: 50, unit: 'USD', dimension: 'money'},
                ],
            }, {
                conversion_table: [
                    {from_currency: 'EUR', years_ago: 0, conversion_type: 'accrued', rate: 1.0},
                    {from_currency: 'USD', years_ago: 0, conversion_type: 'accrued', rate: 0.9},
                ],
            });
            // EUR main=100, USD main=45 → 100 > 45
            expect(result.value).toBe(true);
        });
    });

    describe('Numeric operators', () => {
        it('should_compute_modulo', () => {
            const result = _resolveExpr({
                type: 'operation', operator_id: '%',
                args: [
                    {type: 'constant', expected_type: 'numeric', value: 10},
                    {type: 'constant', expected_type: 'numeric', value: 3},
                ],
            });
            expect(result.value).toBe(1);
        });

        it('should_compute_abs', () => {
            const result = _resolveExpr({
                type: 'operation', operator_id: 'abs',
                args: [{type: 'constant', expected_type: 'numeric', value: -42}],
            });
            expect(result.value).toBe(42);
        });

        it('should_compute_opposite', () => {
            const result = _resolveExpr({
                type: 'operation', operator_id: 'opp',
                args: [{type: 'constant', expected_type: 'numeric', value: 7}],
            });
            expect(result.value).toBe(-7);
        });

        it('should_compute_inverse', () => {
            const result = _resolveExpr({
                type: 'operation', operator_id: 'inv',
                args: [{type: 'constant', expected_type: 'numeric', value: 4}],
            });
            expect(result.value).toBe(0.25);
        });

        it('should_compute_min', () => {
            const result = _resolveExpr({
                type: 'operation', operator_id: 'min',
                args: [
                    {type: 'constant', expected_type: 'numeric', value: 10},
                    {type: 'constant', expected_type: 'numeric', value: 3},
                    {type: 'constant', expected_type: 'numeric', value: 7},
                ],
            });
            expect(result.value).toBe(3);
        });

        it('should_compute_max', () => {
            const result = _resolveExpr({
                type: 'operation', operator_id: 'max',
                args: [
                    {type: 'constant', expected_type: 'numeric', value: 10},
                    {type: 'constant', expected_type: 'numeric', value: 3},
                    {type: 'constant', expected_type: 'numeric', value: 7},
                ],
            });
            expect(result.value).toBe(10);
        });

        it('should_compute_avg', () => {
            const result = _resolveExpr({
                type: 'operation', operator_id: 'avg',
                args: [
                    {type: 'constant', expected_type: 'numeric', value: 10},
                    {type: 'constant', expected_type: 'numeric', value: 20},
                    {type: 'constant', expected_type: 'numeric', value: 30},
                ],
            });
            expect(result.value).toBe(20);
        });

        it('should_compute_geo_avg', () => {
            const result = _resolveExpr({
                type: 'operation', operator_id: 'geo_avg',
                args: [
                    {type: 'constant', expected_type: 'numeric', value: 4},
                    {type: 'constant', expected_type: 'numeric', value: 9},
                ],
            });
            expect(result.value).toBe(6);
        });

        it('should_compute_sum_abs', () => {
            const result = _resolveExpr({
                type: 'operation', operator_id: 'sum_abs',
                args: [
                    {type: 'constant', expected_type: 'numeric', value: -3},
                    {type: 'constant', expected_type: 'numeric', value: 4},
                ],
            });
            // |−3| + |4| = 3 + 4 = 7
            expect(result.value).toBe(7);
        });

        it('should_compute_abs_sum', () => {
            const result = _resolveExpr({
                type: 'operation', operator_id: 'abs_sum',
                args: [
                    {type: 'constant', expected_type: 'numeric', value: -3},
                    {type: 'constant', expected_type: 'numeric', value: 1},
                ],
            });
            // |−3 + 1| = |−2| = 2
            expect(result.value).toBe(2);
        });

        it('should_compute_sum_when_true', () => {
            const result = _resolveExpr({
                type: 'operation', operator_id: 'sum_when_true',
                args: [
                    {type: 'constant', expected_type: 'boolean', value: true},
                    {type: 'constant', expected_type: 'numeric', value: 10},
                    {type: 'constant', expected_type: 'boolean', value: false},
                    {type: 'constant', expected_type: 'numeric', value: 20},
                    {type: 'constant', expected_type: 'boolean', value: true},
                    {type: 'constant', expected_type: 'numeric', value: 30},
                ],
            });
            // true→10, false→skip, true→30 = 40
            expect(result.value).toBe(40);
        });

        it('should_return_0_for_sum_when_true_all_false', () => {
            const result = _resolveExpr({
                type: 'operation', operator_id: 'sum_when_true',
                args: [
                    {type: 'constant', expected_type: 'boolean', value: false},
                    {type: 'constant', expected_type: 'numeric', value: 10},
                ],
            });
            expect(result.value).toBe(0);
        });

        it('should_compute_identity', () => {
            const result = _resolveExpr({
                type: 'operation', operator_id: 'Identity',
                args: [{type: 'constant', expected_type: 'numeric', value: 99}],
            });
            expect(result.value).toBe(99);
        });

        it('should_multiply_variadic', () => {
            const result = _resolveExpr({
                type: 'operation', operator_id: '*',
                args: [
                    {type: 'constant', expected_type: 'numeric', value: 2},
                    {type: 'constant', expected_type: 'numeric', value: 3},
                    {type: 'constant', expected_type: 'numeric', value: 5},
                ],
            });
            expect(result.value).toBe(30);
        });

        it('should_divide', () => {
            const result = _resolveExpr({
                type: 'operation', operator_id: '/',
                args: [
                    {type: 'constant', expected_type: 'numeric', value: 100},
                    {type: 'constant', expected_type: 'numeric', value: 4},
                ],
            });
            expect(result.value).toBe(25);
        });
    });

    describe('Text operators', () => {
        it('should_concat_strings', () => {
            const result = _resolveExpr({
                type: 'operation', operator_id: 'concat',
                args: [
                    {type: 'constant', expected_type: 'string', value: 'hello'},
                    {type: 'constant', expected_type: 'string', value: 'world'},
                ],
            });
            expect(result.value).toEqual(['hello', 'world']);
        });

        it('should_concat_when_true', () => {
            const result = _resolveExpr({
                type: 'operation', operator_id: 'concat_when_true',
                args: [
                    {type: 'constant', expected_type: 'boolean', value: true},
                    {type: 'constant', expected_type: 'string', value: 'a'},
                    {type: 'constant', expected_type: 'boolean', value: false},
                    {type: 'constant', expected_type: 'string', value: 'b'},
                    {type: 'constant', expected_type: 'boolean', value: true},
                    {type: 'constant', expected_type: 'string', value: 'c'},
                ],
            });
            expect(result.value).toEqual(['a', 'c']);
        });
    });

    describe('Date operators', () => {
        // 2023-03-15 00:00:00 UTC = 1678838400
        const MARCH_15_2023 = 1678838400;

        it('should_create_date_from_components', () => {
            const result = _resolveExpr({
                type: 'operation', operator_id: 'date_from',
                args: [
                    {type: 'constant', expected_type: 'numeric', value: 15},
                    {type: 'constant', expected_type: 'numeric', value: 3},
                    {type: 'constant', expected_type: 'numeric', value: 2023},
                ],
            });
            expect(result.value).toBe(MARCH_15_2023);
            expect(result.base_type).toBe('date');
        });

        it('should_extract_day', () => {
            const result = _resolveExpr({
                type: 'operation', operator_id: 'extract_day',
                args: [{type: 'constant', expected_type: 'date', value: MARCH_15_2023}],
            });
            expect(result.value).toBe(15);
        });

        it('should_extract_month', () => {
            const result = _resolveExpr({
                type: 'operation', operator_id: 'extract_month',
                args: [{type: 'constant', expected_type: 'date', value: MARCH_15_2023}],
            });
            expect(result.value).toBe(3);
        });

        it('should_extract_year', () => {
            const result = _resolveExpr({
                type: 'operation', operator_id: 'extract_year',
                args: [{type: 'constant', expected_type: 'date', value: MARCH_15_2023}],
            });
            expect(result.value).toBe(2023);
        });

        it('should_extract_day_month', () => {
            const result = _resolveExpr({
                type: 'operation', operator_id: 'extract_day_month',
                args: [{type: 'constant', expected_type: 'date', value: MARCH_15_2023}],
            });
            expect(result.value).toEqual({day: 15, month: EMonth.March});
        });

        it('should_extract_day_from_day_month', () => {
            const result = _resolveExpr({
                type: 'operation', operator_id: 'extract_day',
                args: [{type: 'constant', expected_type: 'day_month', value: {day: 25, month: EMonth.December}}],
            });
            expect(result.value).toBe(25);
        });

        it('should_subtract_period_from_date', () => {
            const result = _resolveExpr({
                type: 'operation', operator_id: 'date_sub',
                args: [
                    {type: 'constant', expected_type: 'date', value: MARCH_15_2023},
                    {type: 'constant', expected_type: 'period', value: {value: 1, unit: 'Months', dayCountType: 'Default'}},
                ],
            });
            // March 15 - 1 month = Feb 15
            const feb15 = new Date(Date.UTC(2023, 1, 15)).getTime() / 1000;
            expect(result.value).toBe(feb15);
        });

        it('should_compute_date_min', () => {
            const jan1 = 1672531200;
            const feb1 = 1675209600;
            const result = _resolveExpr({
                type: 'operation', operator_id: 'date_min',
                args: [
                    {type: 'constant', expected_type: 'date', value: feb1},
                    {type: 'constant', expected_type: 'date', value: jan1},
                ],
            });
            expect(result.value).toBe(jan1);
        });

        it('should_compute_date_max', () => {
            const jan1 = 1672531200;
            const feb1 = 1675209600;
            const result = _resolveExpr({
                type: 'operation', operator_id: 'date_max',
                args: [
                    {type: 'constant', expected_type: 'date', value: jan1},
                    {type: 'constant', expected_type: 'date', value: feb1},
                ],
            });
            expect(result.value).toBe(feb1);
        });

        it('should_compute_beginning_of_month', () => {
            const result = _resolveExpr({
                type: 'operation', operator_id: 'bom',
                args: [{type: 'constant', expected_type: 'date', value: MARCH_15_2023}],
            });
            const march1 = new Date(Date.UTC(2023, 2, 1)).getTime() / 1000;
            expect(result.value).toBe(march1);
        });

        it('should_compute_end_of_month', () => {
            const result = _resolveExpr({
                type: 'operation', operator_id: 'eom',
                args: [{type: 'constant', expected_type: 'date', value: MARCH_15_2023}],
            });
            const march31 = new Date(Date.UTC(2023, 2, 31)).getTime() / 1000;
            expect(result.value).toBe(march31);
        });

        it('should_compute_next_md_eod_after', () => {
            // Next Jan 1 after March 15, 2023 → end of Jan 1, 2024 → Jan 2, 2024
            const result = _resolveExpr({
                type: 'operation', operator_id: 'next_md_eod_after',
                args: [
                    {type: 'constant', expected_type: 'date', value: MARCH_15_2023},
                    {type: 'constant', expected_type: 'day_month', value: {day: 1, month: EMonth.January}},
                ],
            });
            const jan2Of2024 = new Date(Date.UTC(2024, 0, 2)).getTime() / 1000;
            expect(result.value).toBe(jan2Of2024);
        });

        it('should_add_weeks_to_date', () => {
            // March 15 + 2 weeks = March 29
            const result = _resolveExpr({
                type: 'operation', operator_id: 'date_add',
                args: [
                    {type: 'constant', expected_type: 'date', value: MARCH_15_2023},
                    {type: 'constant', expected_type: 'period', value: {value: 2, unit: 'Weeks', dayCountType: 'Default'}},
                ],
            });
            const march29 = new Date(Date.UTC(2023, 2, 29)).getTime() / 1000;
            expect(result.value).toBe(march29);
        });

        it('should_add_years_to_date', () => {
            // March 15 2023 + 2 years = March 15 2025
            const result = _resolveExpr({
                type: 'operation', operator_id: 'date_add',
                args: [
                    {type: 'constant', expected_type: 'date', value: MARCH_15_2023},
                    {type: 'constant', expected_type: 'period', value: {value: 2, unit: 'Years', dayCountType: 'Default'}},
                ],
            });
            const march15Of2025 = new Date(Date.UTC(2025, 2, 15)).getTime() / 1000;
            expect(result.value).toBe(march15Of2025);
        });

        it('should_add_calendar_days', () => {
            // March 15 + 5 calendar days = March 20
            const result = _resolveExpr({
                type: 'operation', operator_id: 'date_add',
                args: [
                    {type: 'constant', expected_type: 'date', value: MARCH_15_2023},
                    {type: 'constant', expected_type: 'period', value: {value: 5, unit: 'Days', dayCountType: 'CalendarDays'}},
                ],
            });
            const march20 = new Date(Date.UTC(2023, 2, 20)).getTime() / 1000;
            expect(result.value).toBe(march20);
        });

        it('should_add_default_days', () => {
            // March 15 + 5 default days = March 20 (same as calendar)
            const result = _resolveExpr({
                type: 'operation', operator_id: 'date_add',
                args: [
                    {type: 'constant', expected_type: 'date', value: MARCH_15_2023},
                    {type: 'constant', expected_type: 'period', value: {value: 5, unit: 'Days', dayCountType: 'Default'}},
                ],
            });
            const march20 = new Date(Date.UTC(2023, 2, 20)).getTime() / 1000;
            expect(result.value).toBe(march20);
        });

        it('should_add_weekdays_skipping_weekends', () => {
            // March 15 2023 is a Wednesday
            // +5 weekdays = Thu 16, Fri 17, Mon 20, Tue 21, Wed 22
            const result = _resolveExpr({
                type: 'operation', operator_id: 'date_add',
                args: [
                    {type: 'constant', expected_type: 'date', value: MARCH_15_2023},
                    {type: 'constant', expected_type: 'period', value: {value: 5, unit: 'Days', dayCountType: 'WeekDays'}},
                ],
            });
            const march22 = new Date(Date.UTC(2023, 2, 22)).getTime() / 1000;
            expect(result.value).toBe(march22);
        });

        it('should_return_end_of_same_date_when_next_md_is_today', () => {
            // Next March 15 after March 15 → end of March 15 (same day, "on or after") → March 16
            const result = _resolveExpr({
                type: 'operation', operator_id: 'next_md_eod_after',
                args: [
                    {type: 'constant', expected_type: 'date', value: MARCH_15_2023},
                    {type: 'constant', expected_type: 'day_month', value: {day: 15, month: EMonth.March}},
                ],
            });
            const march16 = new Date(Date.UTC(2023, 2, 16)).getTime() / 1000;
            expect(result.value).toBe(march16);
        });

        it('should_compute_day_before', () => {
            // Day before March 15, 2023 → March 14, 2023
            const result = _resolveExpr({
                type: 'operation', operator_id: 'day_before',
                args: [{type: 'constant', expected_type: 'date', value: MARCH_15_2023}],
            });
            const march14 = new Date(Date.UTC(2023, 2, 14)).getTime() / 1000;
            expect(result.value).toBe(march14);
        });

        it('should_compute_day_before_crossing_month_boundary', () => {
            // Day before March 1, 2023 → Feb 28, 2023
            const march1 = new Date(Date.UTC(2023, 2, 1)).getTime() / 1000;
            const result = _resolveExpr({
                type: 'operation', operator_id: 'day_before',
                args: [{type: 'constant', expected_type: 'date', value: march1}],
            });
            const feb28 = new Date(Date.UTC(2023, 1, 28)).getTime() / 1000;
            expect(result.value).toBe(feb28);
        });
    });
});
