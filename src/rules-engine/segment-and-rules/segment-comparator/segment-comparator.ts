import type {TGroupSegments, IMatchSegment} from '../segments.interface';
import {ArrayUtils, NullUndefinedUtils} from "../../../utils";
const {isNullOrUndefined} = NullUndefinedUtils;

export class SegmentComparator {

    // note : we want to compare segments so that the higher the level, the finer (so the lower) the segment. In the following, sorting on level is then reversed
    static segmentComparator(segment1: IMatchSegment, segment2: IMatchSegment) {
        if (segment1.level === segment2.level) {
            if (segment1.value > segment2.value) {
                return 1;
            }
            if (segment1.value < segment2.value) {
                return -1;
            } else {
                return 0;
            }
        }
        return segment2.level - segment1.level;
    }

    static deepSortObjectsByGroupSegments<I>(arr: I[], convertFunc: ((x: I) => TGroupSegments | TGroupSegments[])): I[] {
        const range = ArrayUtils.arrRange(0, arr.length - 1);
        const cleanedPerItem = arr.map(x => this._normalizeToGroups(convertFunc(x)));
        return range.sort((x1, x2) => {
            const groups1 = cleanedPerItem[x1]!;
            const groups2 = cleanedPerItem[x2]!;
            const maxGroups = Math.max(groups1.length, groups2.length);
            for (let g = 0; g < maxGroups; g++) {
                const arr1 = groups1[g] ?? [];
                const arr2 = groups2[g] ?? [];
                if (arr1.length > 0 && arr2.length === 0) {
                    return -1;
                }
                if (arr1.length === 0 && arr2.length > 0) {
                    return 1;
                }
                if (arr1.length === 0) {
                    continue;
                }
                const minLength = Math.min(arr1.length, arr2.length);
                for (let i = 0; i < minLength; ++i) {
                    const compare = this.segmentComparator(arr1[i]!, arr2[i]!);
                    if (compare !== 0) {
                        return compare;
                    }
                }
                const lenDiff = arr2.length - arr1.length;
                if (lenDiff !== 0) {
                    return lenDiff;
                }
            }
            return 0;
        }).map(i => arr[i]!);
    }

    private static _normalizeToGroups(raw: TGroupSegments | TGroupSegments[] | null | undefined): TGroupSegments[] {
        if (!raw || raw.length === 0) {
            return [[]];
        }
        const groups = Array.isArray(raw[0]) ? raw as TGroupSegments[] : [raw as TGroupSegments];
        return groups.map(g => this._getCleanSegment(g ?? []));
    }

    static equal(left: TGroupSegments, right: TGroupSegments) {
        return left.length === right.length && this.inclusion(left, right);
    }

    static inclusion(included: TGroupSegments, container: TGroupSegments) {
        return container.every(x => included.some(y => x.level === y.level && x.value === y.value));
    }

    static getGroupSegmentKey(groupSegment: TGroupSegments) {
        const parts = this._getCleanSegment(groupSegment).map(
            (x: IMatchSegment) => `${x.level}:${x.value}`,
        );
        return parts.map(p => `${p.length}:${p}`).join('');
    }

    private static _getCleanSegment(groupSegment: TGroupSegments) {
        return (groupSegment ?? []).filter(
            x => !isNullOrUndefined(x.value) && !isNullOrUndefined(x.level)
        ).sort(SegmentComparator.segmentComparator);
    }
}
