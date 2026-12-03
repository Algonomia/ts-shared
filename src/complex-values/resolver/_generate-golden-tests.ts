/* eslint-disable @typescript-eslint/no-explicit-any, no-console -- dev script, excluded from build */
import * as fs from 'node:fs';
import * as path from 'node:path';
import {fileURLToPath} from 'node:url';
import {resolve} from './resolver';

interface IGoldenTest {
    name: string;
    description: string;
    input: any;
    output: unknown;
}

const CONVERSION_TABLE = [
    {from_currency: 'USD', years_ago: 0, conversion_type: 'spot_end' as const, rate: 0.92},
    {from_currency: 'USD', years_ago: 0, conversion_type: 'spot_start' as const, rate: 0.89},
    {from_currency: 'USD', years_ago: 0, conversion_type: 'accrued' as const, rate: 0.905},
    {from_currency: 'USD', years_ago: 1, conversion_type: 'spot_end' as const, rate: 0.94},
    {from_currency: 'USD', years_ago: 1, conversion_type: 'accrued' as const, rate: 0.91},
    {from_currency: 'GBP', years_ago: 0, conversion_type: 'spot_end' as const, rate: 1.16},
    {from_currency: 'GBP', years_ago: 0, conversion_type: 'accrued' as const, rate: 1.15},
    {from_currency: 'GBP', years_ago: 1, conversion_type: 'spot_end' as const, rate: 1.15},
    {from_currency: 'EUR', years_ago: 0, conversion_type: 'accrued' as const, rate: 1.0},
];

const DATASET = [
    {
        years_ago: 0,
        segments: [
            {id: 'division', level: 1, value: 'division_a'},
            {id: 'team', level: 2, value: 'team_x'},
        ],
        salary: {main: 75000, eur: 75000},
        bonus: {main: 5000, eur: 5000},
        headcount: 1.0,
        start_date: 1672531200,
    },
    {
        years_ago: 0,
        segments: [
            {id: 'division', level: 1, value: 'division_a'},
            {id: 'team', level: 2, value: 'team_y'},
        ],
        salary: {main: 75440, usd: 82000},
        bonus: {main: 5520, usd: 6000},
        headcount: 1.0,
        start_date: 1675209600,
    },
    {
        years_ago: 0,
        segments: [
            {id: 'division', level: 1, value: 'division_b'},
        ],
        salary: {main: 104400, gbp: 90000},
        bonus: {main: 0, gbp: 0},
        headcount: 0.8,
        start_date: 1677628800,
    },
    {
        years_ago: 1,
        segments: [
            {id: 'division', level: 1, value: 'division_a'},
            {id: 'team', level: 2, value: 'team_x'},
        ],
        salary: {main: 70000, eur: 70000},
        bonus: {main: 4000, eur: 4000},
        headcount: 1.0,
        start_date: 1641024000,
    },
];

const FIXTURES: Omit<IGoldenTest, 'output'>[] = [
    {
        name: 'example_a_addition_with_currency_conversion',
        description: '100k USD + 50k EUR = {main: 140500} with accrued rates',
        input: {
            expression: {
                type: 'operation' as const,
                operator_id: '+',
                args: [
                    {type: 'constant' as const, expected_type: 'numeric' as const, value: 100000, unit: 'USD', dimension: 'money'},
                    {type: 'constant' as const, expected_type: 'numeric' as const, value: 50000, unit: 'EUR', dimension: 'money'},
                ],
            },
            dataset: [],
            conversion_table: CONVERSION_TABLE,
            context: {},
        },
    },
    {
        name: 'example_b_tag_scope_aggregation',
        description: 'SUM salary within division_a (scope) from team_x context',
        input: {
            expression: {
                type: 'tag' as const,
                expected_type: 'numeric' as const,
                value: 'salary',
                scope: 'division',
                aggregate_by: 'SUM' as const,
            },
            dataset: DATASET,
            conversion_table: CONVERSION_TABLE,
            context: {evaluation_level: 'team', current_segment_value: 'team_x'},
        },
    },
    {
        name: 'example_c1_conditional_true_branch',
        description: 'if(headcount > 0.5, salary, 0) with headcount=1.0 → salary',
        input: {
            expression: {
                type: 'operation' as const,
                operator_id: 'if',
                args: [
                    {
                        type: 'operation' as const,
                        operator_id: '>',
                        args: [
                            {type: 'tag' as const, expected_type: 'numeric' as const, value: 'headcount'},
                            {type: 'constant' as const, expected_type: 'numeric' as const, value: 0.5},
                        ],
                    },
                    {type: 'tag' as const, expected_type: 'numeric' as const, value: 'salary'},
                    {type: 'constant' as const, expected_type: 'numeric' as const, value: 0},
                ],
            },
            dataset: DATASET,
            conversion_table: CONVERSION_TABLE,
            context: {evaluation_level: 'team', current_segment_value: 'team_x'},
        },
    },
    {
        name: 'example_c2_conditional_false_branch',
        description: 'if(headcount > 0.5, salary, 0) with headcount=0.3 → 0',
        input: {
            expression: {
                type: 'operation' as const,
                operator_id: 'if',
                args: [
                    {
                        type: 'operation' as const,
                        operator_id: '>',
                        args: [
                            {type: 'tag' as const, expected_type: 'numeric' as const, value: 'headcount'},
                            {type: 'constant' as const, expected_type: 'numeric' as const, value: 0.5},
                        ],
                    },
                    {type: 'tag' as const, expected_type: 'numeric' as const, value: 'salary'},
                    {type: 'constant' as const, expected_type: 'numeric' as const, value: 0},
                ],
            },
            dataset: [{
                years_ago: 0,
                segments: [{id: 'team', level: 2, value: 'team_z'}],
                salary: {main: 50000, eur: 50000},
                headcount: 0.3,
            }],
            conversion_table: CONVERSION_TABLE,
            context: {evaluation_level: 'team', current_segment_value: 'team_z'},
        },
    },
    {
        name: 'example_d_historical_tag_subtraction',
        description: 'salary(N) - salary(N-1) for team_x',
        input: {
            expression: {
                type: 'operation' as const,
                operator_id: '-',
                args: [
                    {type: 'tag' as const, expected_type: 'numeric' as const, value: 'salary'},
                    {type: 'tag' as const, expected_type: 'numeric' as const, value: 'salary', years_ago: 1},
                ],
            },
            dataset: DATASET,
            conversion_table: CONVERSION_TABLE,
            context: {evaluation_level: 'team', current_segment_value: 'team_x'},
        },
    },
    {
        name: 'example_e_date_add_business_days',
        description: '2023-01-01 + 10 business days = 2023-01-13',
        input: {
            expression: {
                type: 'operation' as const,
                operator_id: 'date_add',
                args: [
                    {type: 'constant' as const, expected_type: 'date' as const, value: 1672531200},
                    {
                        type: 'constant' as const,
                        expected_type: 'period' as const,
                        value: {value: 10, unit: 'Days', dayCountType: 'BusinessDays'},
                    },
                ],
            },
            dataset: [],
            conversion_table: [],
            context: {},
        },
    },
    {
        name: 'example_f_avg_aggregation_scope',
        description: 'AVG headcount in division_a = 1.0',
        input: {
            expression: {
                type: 'tag' as const,
                expected_type: 'numeric' as const,
                value: 'headcount',
                scope: 'division',
                aggregate_by: 'AVG' as const,
            },
            dataset: DATASET,
            conversion_table: CONVERSION_TABLE,
            context: {evaluation_level: 'team', current_segment_value: 'team_x'},
        },
    },
    {
        name: 'example_g_range_multiplication',
        description: 'to_range(1,2) * to_range(-3,4) = [-6, 8]',
        input: {
            expression: {
                type: 'operation' as const,
                operator_id: '*',
                args: [
                    {
                        type: 'operation' as const,
                        operator_id: 'to_range',
                        args: [
                            {type: 'constant' as const, expected_type: 'numeric' as const, value: 1},
                            {type: 'constant' as const, expected_type: 'numeric' as const, value: 2},
                        ],
                    },
                    {
                        type: 'operation' as const,
                        operator_id: 'to_range',
                        args: [
                            {type: 'constant' as const, expected_type: 'numeric' as const, value: -3},
                            {type: 'constant' as const, expected_type: 'numeric' as const, value: 4},
                        ],
                    },
                ],
            },
            dataset: [],
            conversion_table: [],
            context: {},
        },
    },
    {
        name: 'example_h_range_with_currency',
        description: 'to_range(1000 EUR, 2000 EUR) * to_range(0.8, 1.2)',
        input: {
            expression: {
                type: 'operation' as const,
                operator_id: '*',
                args: [
                    {
                        type: 'operation' as const,
                        operator_id: 'to_range',
                        args: [
                            {type: 'constant' as const, expected_type: 'numeric' as const, value: 1000, unit: 'EUR', dimension: 'money'},
                            {type: 'constant' as const, expected_type: 'numeric' as const, value: 2000, unit: 'EUR', dimension: 'money'},
                        ],
                    },
                    {
                        type: 'operation' as const,
                        operator_id: 'to_range',
                        args: [
                            {type: 'constant' as const, expected_type: 'numeric' as const, value: 0.8},
                            {type: 'constant' as const, expected_type: 'numeric' as const, value: 1.2},
                        ],
                    },
                ],
            },
            dataset: [],
            conversion_table: CONVERSION_TABLE,
            context: {},
        },
    },
];

function _generate(): void {
    const goldenTests: IGoldenTest[] = FIXTURES.map(fixture => {
        const output = resolve(fixture.input);
        return {...fixture, output};
    });

    const outputPath = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../../resolver/fixtures/golden-tests.json');
    fs.mkdirSync(path.dirname(outputPath), {recursive: true});
    fs.writeFileSync(outputPath, JSON.stringify(goldenTests, null, 2) + '\n');

    console.log(`Generated ${goldenTests.length} golden tests → ${outputPath}`);
}

_generate();
