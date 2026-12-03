/* eslint-disable @typescript-eslint/no-explicit-any */
import {resolve} from './resolver';
import type {IDataRow, IHistogramEntry} from './resolver.interface';
import type {IComplexNumber} from '../../rules-engine/operations-with-units';

const BASE_DATASET: IDataRow[] = [
    {years_ago: 0, segments: [{id: 'div', level: 1, value: 'd1'}, {id: 'team', level: 2, value: 't1'}], salary: {main: 100, eur: 100}, label: 'alpha'},
    {years_ago: 0, segments: [{id: 'div', level: 1, value: 'd1'}, {id: 'team', level: 2, value: 't2'}], salary: {main: 200, eur: 200}, label: 'beta'},
    {years_ago: 0, segments: [{id: 'div', level: 1, value: 'd1'}, {id: 'team', level: 2, value: 't3'}], salary: {main: 300, eur: 300}, label: 'alpha'},
    {years_ago: 0, segments: [{id: 'div', level: 1, value: 'd1'}, {id: 'team', level: 2, value: 't4'}], salary: {main: 400, eur: 400}, label: 'gamma'},
];

function _resolveTag(aggregateBy: any, tagCode = 'salary'): any {
    return resolve({
        expression: {
            type: 'tag',
            expected_type: 'numeric',
            value: tagCode,
            scope: 'div',
            aggregate_by: aggregateBy,
        } as any,
        dataset: BASE_DATASET,
        conversion_table: [],
        context: {evaluation_level: 'team', current_segment_value: 't1'},
    });
}

describe('Resolver — Aggregation modes', () => {
    describe('SUM', () => {
        it('should_sum_all_values_in_scope', () => {
            const result = _resolveTag('SUM');
            const complex = result.value as IComplexNumber;
            expect(complex.value).toEqual({main: 1000, eur: 1000});
        });
    });

    describe('MIN', () => {
        it('should_return_minimum_value', () => {
            const result = _resolveTag('MIN');
            const complex = result.value as IComplexNumber;
            expect(complex.value).toEqual({main: 100, eur: 100});
        });
    });

    describe('MAX', () => {
        it('should_return_maximum_value', () => {
            const result = _resolveTag('MAX');
            const complex = result.value as IComplexNumber;
            expect(complex.value).toEqual({main: 400, eur: 400});
        });
    });

    describe('AVG', () => {
        it('should_return_average', () => {
            const result = _resolveTag('AVG');
            const complex = result.value as IComplexNumber;
            expect(complex.value).toEqual({main: 250, eur: 250});
        });
    });

    describe('GeoAVG', () => {
        it('should_return_geometric_average', () => {
            // Geo avg of 100, 200, 300, 400
            // = (100*200*300*400)^(1/4) = (2,400,000,000)^0.25 ≈ 221.34
            const result = _resolveTag('GeoAVG');
            const complex = result.value as IComplexNumber;
            const mainValue = (complex.value as Record<string, number>)['main'];
            expect(mainValue).toBeCloseTo(221.34, 1);
        });
    });

    describe('CONCAT', () => {
        it('should_collect_all_values_as_strings', () => {
            const result = _resolveTag('CONCAT', 'label');
            expect(result.value).toEqual(['alpha', 'beta', 'alpha', 'gamma']);
        });
    });

    describe('CONCAT_UNIQUE', () => {
        it('should_collect_unique_values_as_strings', () => {
            const result = _resolveTag('CONCAT_UNIQUE', 'label');
            expect(result.value).toEqual(['alpha', 'beta', 'gamma']);
        });
    });

    describe('HISTOGRAM', () => {
        it('should_return_value_ratios', () => {
            const result = _resolveTag('HISTOGRAM', 'label');
            const histogram = result.value as IHistogramEntry[];
            expect(histogram).toEqual(expect.arrayContaining([
                {value: 'alpha', ratio: 0.5},
                {value: 'beta', ratio: 0.25},
                {value: 'gamma', ratio: 0.25},
            ]));
            expect(histogram).toHaveLength(3);
        });
    });
});
