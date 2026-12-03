export interface IBucket {
    id: string;
    labelKey: string;
    items: readonly string[];
}

interface IDistribution<D extends string> {
    dimension: D;
    buckets: readonly IBucket[];
}

interface ILeaf<D extends string> {
    dimension: D;
    labelKeyOf: (item: string) => string;
}

export interface IHierarchy<D extends string> {
    distributions: readonly IDistribution<D>[];
    leaf: ILeaf<D>;
}

export interface IBucketCoverage {
    id: string;
    labelKey: string;
    missingCount: number;
}

export interface IDimensionCoverage<D extends string> {
    dimension: D;
    buckets: IBucketCoverage[];
}

export class CoverageCalculator<D extends string> {
    private readonly _bucketIndexes = new WeakMap<readonly IBucket[], Map<string, IBucket>>();

    constructor(private readonly _hierarchy: IHierarchy<D>) {}

    get leafDimension(): D {
        return this._hierarchy.leaf.dimension;
    }

    getBuckets(dimension: D): readonly IBucket[] {
        const distribution = this._hierarchy.distributions.find(candidate => candidate.dimension === dimension);
        if (!distribution) {
            throw new Error(`No bucket distribution for dimension '${dimension}'`);
        }
        return distribution.buckets;
    }

    getBestDimensionCoverage(selected: readonly string[]): IDimensionCoverage<D> {
        if (!selected.length) {
            return this._leafCoverage(selected);
        }
        return this._completeBucketsCoverage(selected) ?? this._bestDistributionCoverage(selected);
    }

    private _leafCoverage(selected: readonly string[]): IDimensionCoverage<D> {
        const { leaf } = this._hierarchy;
        return {
            dimension: leaf.dimension,
            buckets: selected.map(item => ({ id: item, labelKey: leaf.labelKeyOf(item), missingCount: 0 })),
        };
    }

    private _completeBucketsCoverage(selected: readonly string[]): IDimensionCoverage<D> | null {
        const { distributions } = this._hierarchy;
        const toCover = new Set(selected.filter(item => distributions.some(({ buckets }) => this._bucketIndexOf(buckets).has(item))));
        const selectedSet = new Set(selected);
        const completeBuckets = distributions.flatMap(({ dimension, buckets }) => buckets
            .filter(bucket => bucket.items.length > 0 && bucket.items.every(item => selectedSet.has(item)))
            .map(bucket => ({ dimension, bucket })));

        const picked = new Set<{ dimension: D, bucket: IBucket }>();
        const biggestFirst = [...completeBuckets].sort((a, b) => b.bucket.items.length - a.bucket.items.length);
        for (const candidate of biggestFirst) {
            if (candidate.bucket.items.every(item => toCover.has(item))) {
                picked.add(candidate);
                candidate.bucket.items.forEach(item => toCover.delete(item));
            }
        }
        if (!picked.size || toCover.size) {
            return null;
        }

        const pickedInDistributionOrder = completeBuckets.filter(candidate => picked.has(candidate));
        const finestPickedDimension = pickedInDistributionOrder[pickedInDistributionOrder.length - 1]!.dimension;
        return {
            dimension: finestPickedDimension,
            buckets: pickedInDistributionOrder.map(({ bucket }) => ({ id: bucket.id, labelKey: bucket.labelKey, missingCount: 0 })),
        };
    }

    private _bucketIndexOf(buckets: readonly IBucket[]): Map<string, IBucket> {
        const cached = this._bucketIndexes.get(buckets);
        if (cached) {
            return cached;
        }
        const index = new Map<string, IBucket>();
        buckets.forEach(bucket => bucket.items.forEach(item => index.set(item, bucket)));
        this._bucketIndexes.set(buckets, index);
        return index;
    }

    private _bestDistributionCoverage(selected: readonly string[]): IDimensionCoverage<D> {
        const perDistribution = this._hierarchy.distributions.map(({ dimension, buckets }) => ({ dimension, buckets: this.getBucketsCoverage(buckets, selected) }));
        const complete = perDistribution.find(({ buckets }) => buckets.every(entry => entry.missingCount === 0));
        if (complete) {
            return complete;
        }

        const best = perDistribution.reduce((coarsest, candidate) => this._totalMissing(candidate) < this._totalMissing(coarsest) ? candidate : coarsest);
        return this._totalMissing(best) > selected.length ? this._leafCoverage(selected) : best;
    }

    private _totalMissing({ buckets }: IDimensionCoverage<D>): number {
        return buckets.reduce((sum, entry) => sum + entry.missingCount, 0);
    }

    getBucketsCoverage(buckets: readonly IBucket[], selected: readonly string[]): IBucketCoverage[] {
        const selectedSet = new Set(selected);
        return buckets
            .map(bucket => {
                const missingCount = bucket.items.filter(item => !selectedSet.has(item)).length;
                const hasSelectedItem = missingCount < bucket.items.length;
                return { bucket, missingCount, hasSelectedItem };
            })
            .filter(({ hasSelectedItem }) => hasSelectedItem)
            .map(({ bucket, missingCount }) => ({ id: bucket.id, labelKey: bucket.labelKey, missingCount: missingCount }));
    }
}
