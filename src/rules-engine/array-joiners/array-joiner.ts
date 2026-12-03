import type {AJoinCondition} from './conditions';
import type {IJoinProjection} from './projections';
import { SpreadMergeProjection} from './projections';

type _TRec = Record<string, unknown>;

export class ArrayJoiner<L extends _TRec = _TRec, R extends _TRec = _TRec, Out = L & R> {
    private readonly _condition: AJoinCondition<L, R>;
    private readonly _projection: IJoinProjection<L, R, Out>;

    constructor(
        condition: AJoinCondition<L, R>,
        projection?: IJoinProjection<L, R, Out>,
    ) {
        this._condition = condition;
        this._projection = projection ?? new SpreadMergeProjection<L, R>() as unknown as IJoinProjection<L, R, Out>;
    }

    innerJoin(left: L[], right: R[]): Out[] {
        this._condition.preprocessFindMatch(right ?? []);
        const results: Out[] = [];
        for (const l of (left ?? [])) {
            for (const r of this._condition.findMatches(l)) {
                results.push(this._projection.merge(l, r));
            }
        }
        return results;
    }

    innerJoinFirst(left: L[], right: R[]): Out[] {
        this._condition.preprocessFindMatch(right ?? []);
        const results: Out[] = [];
        for (const l of (left ?? [])) {
            const r = this._condition.findFirstMatch(l);
            if (r !== undefined) {
                results.push(this._projection.merge(l, r));
            }
        }
        return results;
    }

    leftJoin(left: L[], right: R[]): Out[] {
        this._condition.preprocessFindMatch(right ?? []);
        const results: Out[] = [];
        for (const l of (left ?? [])) {
            const matches = this._condition.findMatches(l);
            if (matches.length > 0) {
                for (const r of matches) {
                    results.push(this._projection.merge(l, r));
                }
            } else {
                results.push(this._projection.leftOnly(l));
            }
        }
        return results;
    }

    rightJoin(left: L[], right: R[]): Out[] {
        const safeLeft = left ?? [];
        const safeRight = right ?? [];
        this._condition.preprocessFindMatch(safeRight);
        const results: Out[] = [];
        const matchedRight = new Set<R>();

        for (const l of safeLeft) {
            for (const r of this._condition.findMatches(l)) {
                results.push(this._projection.merge(l, r));
                matchedRight.add(r);
            }
        }

        for (const r of safeRight) {
            if (!matchedRight.has(r)) {
                results.push(this._projection.rightOnly(r));
            }
        }

        return results;
    }

    fullJoin(left: L[], right: R[]): Out[] {
        const safeLeft = left ?? [];
        const safeRight = right ?? [];
        this._condition.preprocessFindMatch(safeRight);
        const results: Out[] = [];
        const matchedRight = new Set<R>();

        for (const l of safeLeft) {
            const matches = this._condition.findMatches(l);
            if (matches.length > 0) {
                for (const r of matches) {
                    results.push(this._projection.merge(l, r));
                    matchedRight.add(r);
                }
            } else {
                results.push(this._projection.leftOnly(l));
            }
        }

        for (const r of safeRight) {
            if (!matchedRight.has(r)) {
                results.push(this._projection.rightOnly(r));
            }
        }

        return results;
    }
}
