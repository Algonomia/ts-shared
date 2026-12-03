export abstract class AJoinCondition<L, R> {
    preprocessFindMatch(_right: R[]): void {
        // Optional hook: no preprocessing by default
    }

    abstract findMatches(left: L): R[];
    abstract findFirstMatch(left: L): R | undefined;
}
