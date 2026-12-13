/**
 * alova 运行时入口：统一从 vendor/alova.js（官方 UMD 产物）取运行时函数，
 * 类型仍来自 alova 包的类型声明（import type 运行时会被擦除，不触发 require('alova')）。
 * 背景见 vendor/alova.js 文件头。
 */
import type { createAlova as CreateAlovaFn, invalidateCache as InvalidateCacheFn } from 'alova';

declare const require: (id: string) => unknown;

const alovaUmd = require('../../vendor/alova.js') as {
  createAlova: typeof CreateAlovaFn;
  invalidateCache: typeof InvalidateCacheFn;
};

export const createAlova = alovaUmd.createAlova;
export const invalidateCache = alovaUmd.invalidateCache;
