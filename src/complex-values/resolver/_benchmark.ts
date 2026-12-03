/* eslint-disable @typescript-eslint/no-explicit-any, no-console -- dev script, excluded from build */
import {resolve} from './resolver';
import type {IResolverInput, IDataRow} from './resolver.interface';

const CURRENCIES = ['EUR', 'USD', 'GBP', 'JPY', 'CHF', 'CAD', 'AUD', 'SEK', 'NOK', 'DKK'];

// ---------------------------------------------------------------------------
// Generators
// ---------------------------------------------------------------------------

function _generateMultiCurrencyAdd(n: number): IResolverInput {
    const args = [];
    const conversionTable = [];
    for (let i = 0; i < n; i++) {
        const currency = CURRENCIES[i % CURRENCIES.length];
        args.push({
            type: 'constant',
            expected_type: 'numeric',
            value: 1000 + i,
            unit: currency,
            dimension: 'money',
        });
    }
    for (const currency of CURRENCIES) {
        conversionTable.push({
            from_currency: currency,
            years_ago: 0,
            conversion_type: 'accrued' as const,
            rate: currency === 'EUR' ? 1.0 : 0.9 + Math.random() * 0.3,
        });
    }
    return {
        expression: {type: 'operation', operator_id: '+', args} as any,
        dataset: [],
        conversion_table: conversionTable,
        context: {},
    };
}

function _generateDeepIf(depth: number): IResolverInput {
    function _nest(d: number): any {
        if (d === 0) {
            return {type: 'constant', expected_type: 'numeric', value: 0};
        }
        return {
            type: 'operation',
            operator_id: 'if',
            args: [
                {
                    type: 'operation',
                    operator_id: '>',
                    args: [
                        {type: 'tag', expected_type: 'numeric', value: 'x'},
                        {type: 'constant', expected_type: 'numeric', value: d},
                    ],
                },
                {type: 'constant', expected_type: 'numeric', value: d},
                _nest(d - 1),
            ],
        };
    }

    return {
        expression: _nest(depth) as any,
        dataset: [{years_ago: 0, segments: [{id: 'team', level: 1, value: 't1'}], x: 0}],
        conversion_table: [],
        context: {evaluation_level: 'team', current_segment_value: 't1'},
    };
}

function _generateLargeDataset(nRows: number): IResolverInput {
    const nDivisions = 10;
    const dataset: IDataRow[] = [];
    for (let i = 0; i < nRows; i++) {
        const divIndex = i % nDivisions;
        dataset.push({
            years_ago: 0,
            segments: [
                {id: 'division', level: 1, value: `div_${divIndex}`},
                {id: 'team', level: 2, value: `team_${i}`},
            ],
            salary: {main: 50000 + i * 10, eur: 50000 + i * 10},
        });
    }
    return {
        expression: {
            type: 'tag',
            expected_type: 'numeric',
            value: 'salary',
            scope: 'division',
            aggregate_by: 'SUM',
        } as any,
        dataset,
        conversion_table: [],
        context: {evaluation_level: 'team', current_segment_value: 'team_0'},
    };
}

function _generateNestedRanges(nRanges: number): IResolverInput {
    function _buildRange(i: number): any {
        return {
            type: 'operation',
            operator_id: 'to_range',
            args: [
                {type: 'constant', expected_type: 'numeric', value: i},
                {type: 'constant', expected_type: 'numeric', value: i + 2},
            ],
        };
    }

    let expr: any = _buildRange(1);
    for (let i = 2; i <= nRanges; i++) {
        expr = {
            type: 'operation',
            operator_id: '*',
            args: [expr, _buildRange(i)],
        };
    }

    return {
        expression: expr,
        dataset: [],
        conversion_table: [],
        context: {},
    };
}

// ---------------------------------------------------------------------------
// Runner
// ---------------------------------------------------------------------------

function _runBench(name: string, generator: (size: number) => IResolverInput, sizes: number[]): void {
    console.log(`\n=== ${name} ===`);
    const runs = 3;

    for (const size of sizes) {
        const input = generator(size);

        // warmup
        resolve(input);

        const times: number[] = [];
        for (let r = 0; r < runs; r++) {
            const start = process.hrtime.bigint();
            resolve(input);
            const end = process.hrtime.bigint();
            times.push(Number(end - start) / 1e6);
        }

        times.sort((a, b) => a - b);
        const median = times[Math.floor(times.length / 2)] ?? Number.NaN;
        const label = String(size).padStart(6);
        console.log(`  N=${label}    ${median.toFixed(2).padStart(10)} ms`);
    }
}

// ---------------------------------------------------------------------------
// Main
// ---------------------------------------------------------------------------

console.log('Resolver Benchmark — single large resolve()');
console.log('=============================================');

_runBench(
    'Arithmétique multi-devises (+)',
    _generateMultiCurrencyAdd,
    [10, 100, 1000, 10000]
);

_runBench(
    'Récursion profonde (if imbriqués)',
    _generateDeepIf,
    [10, 100, 500, 1000]
);

_runBench(
    'Dataset large (tag + scope + SUM)',
    _generateLargeDataset,
    [100, 1000, 10000, 50000]
);

_runBench(
    'Ranges imbriqués (* de ranges)',
    _generateNestedRanges,
    [2, 4, 6, 8, 10]
);

// ---------------------------------------------------------------------------
// Multi-segment benchmark: same expression evaluated for N segments
// ---------------------------------------------------------------------------

function _runMultiSegmentBench(): void {
    console.log('\n=== Multi-segment: loop over N divisions (50k rows) ===');
    const runs = 3;

    // const baseInput = _generateLargeDataset(50000);
    // Switch to division-level evaluation (10 groups of 5000 rows)
    const nDivisions = 10;

    for (const nRows of [100, 1000, 10000, 50000]) {
        const input = _generateLargeDataset(nRows);

        // Warmup
        for (let d = 0; d < nDivisions; d++) {
            resolve({
                ...input,
                context: {evaluation_level: 'division', current_segment_value: `div_${d}`},
            });
        }

        const times: number[] = [];
        for (let r = 0; r < runs; r++) {
            const start = process.hrtime.bigint();
            for (let d = 0; d < nDivisions; d++) {
                resolve({
                    ...input,
                    context: {evaluation_level: 'division', current_segment_value: `div_${d}`},
                });
            }
            const end = process.hrtime.bigint();
            times.push(Number(end - start) / 1e6);
        }

        times.sort((a, b) => a - b);
        const median = times[Math.floor(times.length / 2)] ?? Number.NaN;
        const label = String(nRows).padStart(6);
        console.log(`  N=${label}  10 divs    ${median.toFixed(2).padStart(10)} ms`);
    }
}

_runMultiSegmentBench();

console.log('\nDone.');
