import {AEnhancedEnumFactory} from "../../ts-templates";

export enum ECalculatorIds {Mean = 'mean', Median = 'median', Max = 'max', Quartile = 'quartile', GeometricalMean = 'geometrical_mean', Total = 'total'}
export enum ECalculatorTag {Number = 'number', BasicStat = 'basicStat'}

export class StatCalculator<Output> extends AEnhancedEnumFactory {
    static mean = new StatCalculator<number>(
        ECalculatorIds.Mean, 'Mean', _calcMean, _isNumber, [ECalculatorTag.Number, ECalculatorTag.BasicStat]
    );
    static median = new StatCalculator<number>(
        ECalculatorIds.Median, 'Median', _calcMedian, _isNumber, [ECalculatorTag.Number, ECalculatorTag.BasicStat]
    );
    static max = new StatCalculator<number>(
        ECalculatorIds.Max, 'Max', _calcMax, _isNumber, [ECalculatorTag.Number, ECalculatorTag.BasicStat]
    );
    static quartile = new StatCalculator<number>(
        ECalculatorIds.Quartile, 'Quartile', _calcQuartile, _isNumber, [ECalculatorTag.Number, ECalculatorTag.BasicStat]
    );
    static geometricalMean = new StatCalculator<number>(
        ECalculatorIds.GeometricalMean, 'GeoMean', _calcGeometricalMean, _isNumber, [ECalculatorTag.Number]
    );
    static total = new StatCalculator<number>(
        ECalculatorIds.Total, 'Total', _calcTotal, _isNumber, [ECalculatorTag.Number]
    );

    get title() {
        return this._title;
    }

    private constructor(
        _id: ECalculatorIds,
        private _title: string,
        private _calc: (values: unknown[]) => Output,
        private _isValid: (value: unknown) => boolean,
        _tags: ECalculatorTag[] = []
    ) {
        super(_id, _tags);
    }

    getStatFlexible(values: unknown[]): Output {
        const filteredValues = values.filter(x => this._isValid(x));
        return this._calc(filteredValues);
    }

    getStatStrict(values: unknown[]): Output | undefined {
        try {
            if (values.some(x => !this._isValid(x))) {
                throw new Error('Invalid data');
            }
        } catch (error: unknown) {
            reportError({message: (error as Error)?.message});
            return undefined;
        }
        const filteredValues = values.filter(x => this._isValid(x));
        return this._calc(filteredValues);
    }

    getStatUnsafe(values: unknown[]): Output {
        return this._calc(values);
    }
}

function _isNumber(value: unknown) {
    return typeof value === 'number';
}

function _calcMean(values?: unknown[]) {
    if (!values?.length) {
        return 0;
    }
    const nums = values as number[];
    return nums.reduce((a, b) =>  a + b, 0) / nums.length;
}

function _calcMedian(values: unknown[]): number {
    if (!values?.length) {
        return 0;
    }
    const nums = values as number[];
    const sortedData = [...nums].sort((a, b) => a - b)
    const mid = Math.floor(sortedData.length / 2)

    if (sortedData.length % 2 === 0) {
        return (sortedData[mid - 1]! + sortedData[mid]!) / 2
    }

    return sortedData[mid]!;
}

function _calcMax(values: unknown[]) {
    if (!values?.length) {
        return 0;
    }
    return Math.max(...(values as number[]));
}

function _calcQuartile(values?: unknown[]) {
    if (!values?.length) {
        return 0;
    }
    const nums = values as number[];
    const sortedData = [...nums].sort((x, y) => x - y).filter((_x, i) => {
        return i > nums.length * 0.75;
    });

    return _calcMean(sortedData);
}

function _calcGeometricalMean(values: unknown[]) {
    if (!values?.length) {
        return 1;
    }

    const nums = values as number[];
    return Math.pow(
        nums.reduce((a, b) =>  a * b, 1), 1 / nums.length
    );
}

function _calcTotal(values: unknown[]) {
    if (!values?.length) {
        return 0;
    }
    return (values as number[]).reduce((a, b) =>  a + b, 0);
}
