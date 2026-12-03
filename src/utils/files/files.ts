import {NullUndefinedUtils} from '../null-undefined';
import type {IFile} from '../../interface/file.interface';

export type TFileUnits = 'GB' | 'MB' | 'KB' | '';

const KB = 1024;
const MB = 1024 * KB;
const GB = 1024 * MB;

function getByteSize(unitSize: number, unit: TFileUnits = ''): number {
    let multiplier = 1;
    switch (unit) {
        case 'GB': multiplier = GB; break;
        case 'MB': multiplier = MB; break;
        case 'KB': multiplier = KB; break;
    }
    return unitSize * multiplier;
}

function getUnitSize(byteSize: number, unit: TFileUnits = ''): number {
    let multiplier = 1;
    switch (unit) {
        case 'GB': multiplier = GB; break;
        case 'MB': multiplier = MB; break;
        case 'KB': multiplier = KB; break;
    }
    return byteSize / multiplier;
}

function getIFile(file: File): IFile {
    return {
        name: file.name,
        extension: getExtensionFromFileName(file.name),
        size: file.size
    };
}

function convertFileSize(bytes: number, decimals = 2): string {
    if (NullUndefinedUtils.isNullOrUndefined(bytes) || bytes === 0) {
        return '0 B';
    }

    const k = 1024;
    const dm = decimals < 0 ? 0 : decimals;
    const sizes = ['B', 'KB', 'MB', 'GB', 'TB', 'PB', 'EB', 'ZB', 'YB'];
    const multiplier = Math.floor(Math.log(bytes) / Math.log(k));

    return `${parseFloat((bytes / Math.pow(k, multiplier)).toFixed(dm))} ${sizes[multiplier]}`;
}

function getExtensionFromFileName(name: string): string {
    const match = name.match(/\.(\w+)$/);
    return match?.[1] ?? '';
}

export const FileUtils = {
    KB,
    MB,
    GB,
    getByteSize,
    getUnitSize,
    getIFile,
    convertFileSize,
    getExtensionFromFileName,
};
