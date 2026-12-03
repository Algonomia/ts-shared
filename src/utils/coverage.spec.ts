import type { IBucket } from './coverage';
import { CoverageCalculator } from './coverage';

const FRUIT_BUCKETS: IBucket[] = [
    { id: 'CIT', labelKey: 'citrus', items: ['lemon', 'orange'] },
    { id: 'BER', labelKey: 'berries', items: ['strawberry', 'blueberry', 'raspberry'] },
];

const COLOR_BUCKETS: IBucket[] = [
    { id: 'YEL', labelKey: 'yellow', items: ['lemon'] },
    { id: 'ORA', labelKey: 'orange', items: ['orange'] },
    { id: 'RED', labelKey: 'red', items: ['strawberry', 'raspberry'] },
    { id: 'BLU', labelKey: 'blue', items: ['blueberry'] },
];

const LEAF = { dimension: 'fruit' as const, labelKeyOf: (item: string) => `label.${item}` };
const DISTRIBUTIONS = [
    { dimension: 'family' as const, buckets: FRUIT_BUCKETS },
    { dimension: 'color' as const, buckets: COLOR_BUCKETS },
];

describe('getBucketsCoverage', () => {
    it('reports_touched_buckets_in_bucket_order_with_their_missing_count', () => {
        expect(new CoverageCalculator({distributions: [], leaf: LEAF}).getBucketsCoverage(FRUIT_BUCKETS, ['strawberry', 'lemon', 'orange'])).toEqual([
            { id: 'CIT', labelKey: 'citrus', missingCount: 0 },
            { id: 'BER', labelKey: 'berries', missingCount: 2 },
        ]);
    });

    it('ignores_items_belonging_to_no_bucket_and_duplicate_selections', () => {
        expect(new CoverageCalculator({distributions: [], leaf: LEAF}).getBucketsCoverage(FRUIT_BUCKETS, ['lemon', 'lemon', 'unknown'])).toEqual([
            { id: 'CIT', labelKey: 'citrus', missingCount: 1 },
        ]);
    });

    it('breaks_equal_size_ties_by_coarsest_distribution_then_declaration_order', () => {
        const tied = new CoverageCalculator({
            distributions: [
                { dimension: 'coarse' as const, buckets: [{ id: 'c1', labelKey: 'C1', items: ['a', 'b'] }, { id: 'c2', labelKey: 'C2', items: ['c', 'd'] }] },
                { dimension: 'fine' as const, buckets: [{ id: 'f1', labelKey: 'F1', items: ['a', 'b'] }, { id: 'f2', labelKey: 'F2', items: ['c', 'd'] }] },
            ],
            leaf: { dimension: 'item' as const, labelKeyOf: item => item },
        });
        expect(tied.getBestDimensionCoverage(['a', 'b', 'c', 'd'])).toEqual({
            dimension: 'coarse',
            buckets: [
                { id: 'c1', labelKey: 'C1', missingCount: 0 },
                { id: 'c2', labelKey: 'C2', missingCount: 0 },
            ],
        });
    });

    it('treats_a_bucket_with_duplicate_items_as_covered_once_the_item_is_selected', () => {
        const duplicated: IBucket[] = [{ id: 'x', labelKey: 'X', items: ['p', 'p'] }];
        expect(new CoverageCalculator({distributions: [], leaf: LEAF}).getBucketsCoverage(duplicated, ['p'])).toEqual([{ id: 'x', labelKey: 'X', missingCount: 0 }]);
        expect(new CoverageCalculator({distributions: [{ dimension: 'a' as const, buckets: duplicated }], leaf: { dimension: 'p' as const, labelKeyOf: item => item }}).getBestDimensionCoverage(['p'])).toEqual({
            dimension: 'a',
            buckets: [{ id: 'x', labelKey: 'X', missingCount: 0 }],
        });
    });

    it('returns_nothing_for_an_empty_selection', () => {
        expect(new CoverageCalculator({distributions: [], leaf: LEAF}).getBucketsCoverage(FRUIT_BUCKETS, [])).toEqual([]);
    });
});

describe('getBestDimensionCoverage', () => {
    it('returns_the_first_dimension_where_every_touched_bucket_is_complete', () => {
        expect(new CoverageCalculator({distributions: DISTRIBUTIONS, leaf: LEAF}).getBestDimensionCoverage(['lemon', 'orange'])).toEqual({
            dimension: 'family',
            buckets: [{ id: 'CIT', labelKey: 'citrus', missingCount: 0 }],
        });
    });

    it('picks_the_dimension_with_the_fewest_missing_items_when_none_is_complete', () => {
        expect(new CoverageCalculator({distributions: DISTRIBUTIONS, leaf: LEAF}).getBestDimensionCoverage(['strawberry', 'blueberry', 'lemon'])).toEqual({
            dimension: 'color',
            buckets: [
                { id: 'YEL', labelKey: 'yellow', missingCount: 0 },
                { id: 'RED', labelKey: 'red', missingCount: 1 },
                { id: 'BLU', labelKey: 'blue', missingCount: 0 },
            ],
        });
    });

    it('combines_distributions_when_complete_buckets_exactly_cover_the_selection', () => {
        expect(new CoverageCalculator({distributions: DISTRIBUTIONS, leaf: LEAF}).getBestDimensionCoverage(['strawberry', 'raspberry', 'blueberry', 'lemon'])).toEqual({
            dimension: 'color',
            buckets: [
                { id: 'BER', labelKey: 'berries', missingCount: 0 },
                { id: 'YEL', labelKey: 'yellow', missingCount: 0 },
            ],
        });
    });

    it('prefers_one_larger_bucket_over_several_finer_ones_in_an_exact_cover', () => {
        expect(new CoverageCalculator({distributions: DISTRIBUTIONS, leaf: LEAF}).getBestDimensionCoverage(['lemon', 'orange'])).toEqual({
            dimension: 'family',
            buckets: [{ id: 'CIT', labelKey: 'citrus', missingCount: 0 }],
        });
    });

    it('ignores_unknown_items_when_looking_for_a_complete_coverage', () => {
        expect(new CoverageCalculator({distributions: DISTRIBUTIONS, leaf: LEAF}).getBestDimensionCoverage(['lemon', 'orange', 'unknown'])).toEqual({
            dimension: 'family',
            buckets: [{ id: 'CIT', labelKey: 'citrus', missingCount: 0 }],
        });
    });

    it('keeps_the_coarsest_dimension_on_a_missing_count_tie', () => {
        expect(new CoverageCalculator({distributions: DISTRIBUTIONS, leaf: LEAF}).getBestDimensionCoverage(['strawberry', 'blueberry']).dimension).toBe('family');
    });

    it('falls_back_to_leaf_labels_when_bucketing_adds_more_missing_than_selected', () => {
        expect(new CoverageCalculator({distributions: [{ dimension: 'family' as const, buckets: FRUIT_BUCKETS }], leaf: LEAF}).getBestDimensionCoverage(['strawberry'])).toEqual({
            dimension: 'fruit',
            buckets: [{ id: 'strawberry', labelKey: 'label.strawberry', missingCount: 0 }],
        });
    });

    it('returns_an_empty_leaf_coverage_for_an_empty_selection', () => {
        expect(new CoverageCalculator({distributions: DISTRIBUTIONS, leaf: LEAF}).getBestDimensionCoverage([])).toEqual({ dimension: 'fruit', buckets: [] });
    });
});
