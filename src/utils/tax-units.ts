const SUPPORTED_TAX_UNITS: readonly {code: string, symbol: string, name: string}[] = [
    { code: 'TU_AU_PU', symbol: 'AU_PU', name: 'Australia — Penalty unit' },
    { code: 'TU_UFV', symbol: 'UFV', name: 'Bolivia — Unidad de Fomento de Vivienda' },
    { code: 'TU_UTA', symbol: 'UTA', name: 'Chile — Unidad Tributaria Anual' },
    { code: 'TU_UVT', symbol: 'UVT', name: 'Colombia — Unidad de Valor Tributario' },
    { code: 'TU_CR_SB', symbol: 'CR_SB', name: 'Costa Rica — Salario base' },
    { code: 'TU_DO_SM', symbol: 'DO_SM', name: 'Dominican Republic — Salario mínimo' },
    { code: 'TU_SV_SMM', symbol: 'SV_SMM', name: 'El Salvador — Salario mínimo mensual' },
    { code: 'TU_GH_CP', symbol: 'GH_CP', name: 'Ghana — Currency point' },
    { code: 'TU_MCI', symbol: 'MCI', name: 'Kazakhstan — Monthly calculation index' },
    { code: 'TU_LR_CP', symbol: 'LR_CP', name: 'Liberia — Currency point' },
    { code: 'TU_NI_UM', symbol: 'NI_UM', name: 'Nicaragua — Unidad de Multa' },
    { code: 'TU_UIT', symbol: 'UIT', name: 'Peru — Unidad Impositiva Tributaria' },
    { code: 'TU_TZ_CP', symbol: 'TZ_CP', name: 'Tanzania — Currency point' },
    { code: 'TU_UG_CP', symbol: 'UG_CP', name: 'Uganda — Currency point' },
    { code: 'TU_UA_PM', symbol: 'UA_PM', name: 'Ukraine — Прожитковий мінімум для працездатної особи' },
    { code: 'TU_UI', symbol: 'UI', name: 'Uruguay — Unidad Indexada' },
    { code: 'TU_BHM', symbol: 'BHM', name: 'Uzbekistan — Bazaviy hisoblash miqdori' },
    { code: 'TU_VE_BCV_FX', symbol: 'VE_BCV_FX', name: 'Venezuela — Tipo de cambio oficial de la moneda de mayor valor publicado por el Banco Central de Venezuela' },
    { code: 'TU_ZM_PU', symbol: 'ZM_PU', name: 'Zambia — Penalty unit' }
];

function getAllTaxUnits() {
    return SUPPORTED_TAX_UNITS.map(x => ({...x}));
}

export const TaxUnitsUtil = {
    getAllTaxUnits,
};
