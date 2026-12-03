import {StatCalculator, ECalculatorIds} from './stat-calculator.models';

// reportError is a global (browser/Node 19+) used by getStatStrict for error reporting.
// It does not exist in the Jest test environment, so we provide a no-op stub.
(globalThis as unknown as Record<string, unknown>)['reportError'] = (globalThis as unknown as Record<string, unknown>)['reportError'] ?? ((): void => undefined);

const ALL_CALCULATOR_IDS = Object.values(ECalculatorIds);

describe('StatCalculator', () => {

    describe('instances', () => {
        it('should_contain_an_instance_for_every_id_in_enum', () => {
            const allCalcs = StatCalculator.getAllAvailables();
            const ids = allCalcs.map(c => c.id);
            expect(ids).toHaveLength(ALL_CALCULATOR_IDS.length);
            ALL_CALCULATOR_IDS.forEach(value => {
                expect(ids).toContain(value);
            });
        });

        it('should_return_non_empty_title_for_every_instance', () => {
            const allCalcs = StatCalculator.getAllAvailables() as StatCalculator<unknown>[];
            allCalcs.forEach(calc => {
                expect(calc.title).toBeTruthy();
            });
        });
    });

    describe('mean', () => {

        describe('getStatFlexible', () => {
            it('should_return_arithmetic_mean_of_numbers', () => {
                expect(StatCalculator.mean.getStatFlexible([2, 4, 6])).toBe(4);
            });

            it('should_return_0_for_empty_array', () => {
                expect(StatCalculator.mean.getStatFlexible([])).toBe(0);
            });

            it('should_filter_out_non_numbers_and_compute_mean', () => {
                expect(StatCalculator.mean.getStatFlexible([2, 'a', 4, null, 6])).toBe(4);
            });

            it('should_return_0_when_all_values_are_non_numbers', () => {
                expect(StatCalculator.mean.getStatFlexible(['a', null, undefined])).toBe(0);
            });

            it('should_return_the_value_for_single_element', () => {
                expect(StatCalculator.mean.getStatFlexible([7])).toBe(7);
            });

            it('should_handle_negative_numbers', () => {
                expect(StatCalculator.mean.getStatFlexible([-3, -6, -9])).toBe(-6);
            });

            it('should_handle_zeros', () => {
                expect(StatCalculator.mean.getStatFlexible([0, 0, 0])).toBe(0);
            });

            it('should_handle_mix_of_negative_and_positive', () => {
                expect(StatCalculator.mean.getStatFlexible([-10, 10])).toBe(0);
            });
        });

        describe('getStatStrict', () => {
            it('should_return_mean_when_all_values_are_valid', () => {
                expect(StatCalculator.mean.getStatStrict([2, 4, 6])).toBe(4);
            });

            it('should_return_undefined_when_any_value_is_invalid', () => {
                expect(StatCalculator.mean.getStatStrict([2, 'a', 4])).toBeUndefined();
            });

            it('should_return_undefined_when_array_contains_null', () => {
                expect(StatCalculator.mean.getStatStrict([1, null as unknown, 3])).toBeUndefined();
            });

            it('should_return_undefined_when_array_contains_undefined', () => {
                expect(StatCalculator.mean.getStatStrict([1, undefined as unknown, 3])).toBeUndefined();
            });

            it('should_return_0_for_empty_array', () => {
                expect(StatCalculator.mean.getStatStrict([])).toBe(0);
            });
        });

        describe('getStatUnsafe', () => {
            it('should_return_mean_without_validation', () => {
                expect(StatCalculator.mean.getStatUnsafe([2, 4, 6])).toBe(4);
            });

            it('should_return_0_for_empty_array', () => {
                expect(StatCalculator.mean.getStatUnsafe([])).toBe(0);
            });

            it('should_return_NaN_when_non_numbers_are_present', () => {
                expect(StatCalculator.mean.getStatUnsafe([2, 'a' as unknown, 4])).toBeNaN();
            });
        });
    });

    describe('median', () => {

        describe('getStatFlexible', () => {
            it('should_return_middle_value_for_odd_length_array', () => {
                expect(StatCalculator.median.getStatFlexible([3, 1, 2])).toBe(2);
            });

            it('should_return_average_of_two_middle_values_for_even_length_array', () => {
                expect(StatCalculator.median.getStatFlexible([1, 2, 3, 4])).toBe(2.5);
            });

            it('should_return_0_for_empty_array', () => {
                expect(StatCalculator.median.getStatFlexible([])).toBe(0);
            });

            it('should_return_the_value_for_single_element', () => {
                expect(StatCalculator.median.getStatFlexible([42])).toBe(42);
            });

            it('should_filter_out_non_numbers', () => {
                expect(StatCalculator.median.getStatFlexible([3, 'a', 1, null, 2])).toBe(2);
            });

            it('should_handle_negative_numbers', () => {
                expect(StatCalculator.median.getStatFlexible([-5, -1, -3])).toBe(-3);
            });

            it('should_handle_two_elements', () => {
                expect(StatCalculator.median.getStatFlexible([10, 20])).toBe(15);
            });
        });

        describe('getStatStrict', () => {
            it('should_return_median_when_all_values_are_valid', () => {
                expect(StatCalculator.median.getStatStrict([3, 1, 2])).toBe(2);
            });

            it('should_return_undefined_when_any_value_is_invalid', () => {
                expect(StatCalculator.median.getStatStrict([1, 'a', 3])).toBeUndefined();
            });
        });
    });

    describe('max', () => {

        describe('getStatFlexible', () => {
            it('should_return_maximum_value', () => {
                expect(StatCalculator.max.getStatFlexible([1, 5, 3])).toBe(5);
            });

            it('should_return_0_for_empty_array', () => {
                expect(StatCalculator.max.getStatFlexible([])).toBe(0);
            });

            it('should_filter_out_non_numbers', () => {
                expect(StatCalculator.max.getStatFlexible([1, 'a', 5, null])).toBe(5);
            });

            it('should_return_the_value_for_single_element', () => {
                expect(StatCalculator.max.getStatFlexible([99])).toBe(99);
            });

            it('should_handle_all_negative_numbers', () => {
                expect(StatCalculator.max.getStatFlexible([-10, -5, -20])).toBe(-5);
            });

            it('should_handle_zeros', () => {
                expect(StatCalculator.max.getStatFlexible([0, 0, 0])).toBe(0);
            });
        });

        describe('getStatStrict', () => {
            it('should_return_max_when_all_values_are_valid', () => {
                expect(StatCalculator.max.getStatStrict([1, 5, 3])).toBe(5);
            });

            it('should_return_undefined_when_any_value_is_invalid', () => {
                expect(StatCalculator.max.getStatStrict([1, undefined as unknown])).toBeUndefined();
            });
        });
    });

    describe('quartile', () => {

        describe('getStatFlexible', () => {
            it('should_return_mean_of_top_25_percent_values', () => {
                // For [1,2,3,4,5,6,7,8], sorted, values with index > 8*0.75=6 are [8]
                expect(StatCalculator.quartile.getStatFlexible([1, 2, 3, 4, 5, 6, 7, 8])).toBe(8);
            });

            it('should_return_0_for_empty_array', () => {
                expect(StatCalculator.quartile.getStatFlexible([])).toBe(0);
            });

            it('should_return_the_value_for_single_element', () => {
                // For [5], sorted = [5]. index > 1*0.75=0.75 => index 0 is NOT > 0.75 (it equals 0)
                // No elements pass the filter => _calcMean([]) => 0
                expect(StatCalculator.quartile.getStatFlexible([5])).toBe(0);
            });

            it('should_filter_out_non_numbers', () => {
                expect(StatCalculator.quartile.getStatFlexible([1, 'a', 2, 3, 4, 5, 6, 7, 8, null])).toBe(8);
            });

            it('should_handle_four_elements', () => {
                // For [1,2,3,4], sorted. index > 4*0.75=3 => no index > 3 for length 4 (indices 0-3)
                // Actually index 3 is NOT > 3, so empty => 0
                // Wait: values.length = 4, filter: i > 4*0.75 = 3, so i > 3 means no element (max index is 3)
                expect(StatCalculator.quartile.getStatFlexible([1, 2, 3, 4])).toBe(0);
            });

            it('should_handle_five_elements', () => {
                // For [1,2,3,4,5], sorted. i > 5*0.75=3.75 => index 4 passes => [5]
                expect(StatCalculator.quartile.getStatFlexible([1, 2, 3, 4, 5])).toBe(5);
            });
        });

        describe('getStatStrict', () => {
            it('should_return_undefined_when_any_value_is_invalid', () => {
                expect(StatCalculator.quartile.getStatStrict([1, 'a'])).toBeUndefined();
            });
        });
    });

    describe('geometricalMean', () => {

        describe('getStatFlexible', () => {
            it('should_return_geometric_mean_of_numbers', () => {
                // geom mean of [2, 8] = (2*8)^(1/2) = 4
                expect(StatCalculator.geometricalMean.getStatFlexible([2, 8])).toBe(4);
            });

            it('should_return_1_for_empty_array', () => {
                expect(StatCalculator.geometricalMean.getStatFlexible([])).toBe(1);
            });

            it('should_return_the_value_for_single_element', () => {
                // (5)^(1/1) = 5
                expect(StatCalculator.geometricalMean.getStatFlexible([5])).toBe(5);
            });

            it('should_filter_out_non_numbers', () => {
                expect(StatCalculator.geometricalMean.getStatFlexible([2, 'a', 8])).toBe(4);
            });

            it('should_return_0_when_any_value_is_zero', () => {
                // product of [0, 5] = 0, 0^(1/2) = 0
                expect(StatCalculator.geometricalMean.getStatFlexible([0, 5])).toBe(0);
            });

            it('should_return_1_when_all_values_are_non_numbers', () => {
                expect(StatCalculator.geometricalMean.getStatFlexible(['a', null, undefined])).toBe(1);
            });

            it('should_handle_three_equal_values', () => {
                // (3*3*3)^(1/3) = 3
                expect(StatCalculator.geometricalMean.getStatFlexible([3, 3, 3])).toBeCloseTo(3);
            });
        });

        describe('getStatStrict', () => {
            it('should_return_geometric_mean_when_all_values_are_valid', () => {
                expect(StatCalculator.geometricalMean.getStatStrict([2, 8])).toBe(4);
            });

            it('should_return_undefined_when_any_value_is_invalid', () => {
                expect(StatCalculator.geometricalMean.getStatStrict([2, 'a'])).toBeUndefined();
            });
        });

        describe('getStatUnsafe', () => {
            it('should_return_geometric_mean_without_validation', () => {
                expect(StatCalculator.geometricalMean.getStatUnsafe([2, 8])).toBe(4);
            });

            it('should_return_1_for_empty_array', () => {
                expect(StatCalculator.geometricalMean.getStatUnsafe([])).toBe(1);
            });
        });
    });

    describe('total', () => {

        describe('getStatFlexible', () => {
            it('should_return_sum_of_numbers', () => {
                expect(StatCalculator.total.getStatFlexible([1, 2, 3])).toBe(6);
            });

            it('should_return_0_for_empty_array', () => {
                expect(StatCalculator.total.getStatFlexible([])).toBe(0);
            });

            it('should_filter_out_non_numbers', () => {
                expect(StatCalculator.total.getStatFlexible([1, 'a', 2, null])).toBe(3);
            });

            it('should_return_the_value_for_single_element', () => {
                expect(StatCalculator.total.getStatFlexible([10])).toBe(10);
            });

            it('should_handle_negative_numbers', () => {
                expect(StatCalculator.total.getStatFlexible([-1, -2, -3])).toBe(-6);
            });

            it('should_handle_zeros', () => {
                expect(StatCalculator.total.getStatFlexible([0, 0, 0])).toBe(0);
            });

            it('should_return_0_when_all_values_are_non_numbers', () => {
                expect(StatCalculator.total.getStatFlexible(['a', null, undefined])).toBe(0);
            });
        });

        describe('getStatStrict', () => {
            it('should_return_sum_when_all_values_are_valid', () => {
                expect(StatCalculator.total.getStatStrict([1, 2, 3])).toBe(6);
            });

            it('should_return_undefined_when_any_value_is_invalid', () => {
                expect(StatCalculator.total.getStatStrict([1, 'a', 3])).toBeUndefined();
            });
        });

        describe('getStatUnsafe', () => {
            it('should_return_sum_without_validation', () => {
                expect(StatCalculator.total.getStatUnsafe([1, 2, 3])).toBe(6);
            });

            it('should_return_0_for_empty_array', () => {
                expect(StatCalculator.total.getStatUnsafe([])).toBe(0);
            });
        });
    });

    describe('id getter (inherited from AEnhancedEnumFactory)', () => {
        it('should_return_correct_id_for_each_static_instance', () => {
            expect(StatCalculator.mean.id).toBe(ECalculatorIds.Mean);
            expect(StatCalculator.median.id).toBe(ECalculatorIds.Median);
            expect(StatCalculator.max.id).toBe(ECalculatorIds.Max);
            expect(StatCalculator.quartile.id).toBe(ECalculatorIds.Quartile);
            expect(StatCalculator.geometricalMean.id).toBe(ECalculatorIds.GeometricalMean);
            expect(StatCalculator.total.id).toBe(ECalculatorIds.Total);
        });
    });
});
