/*
 * Copyright (c) 2026.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

/* eslint-disable -- An input of the parity corpus, kept the way it was probed. */

import { Controller, Get, Mount } from '../_stubs';

declare function fn(): void;
export interface NumIndex { [key: number]: string }
export interface SymProp { id: string; s: symbol }
export interface QueryProp { id: string; t: typeof fn }
export interface CtorProp { id: string; c: new () => void }
export interface OptTuple { id: string; t: [string, number?] }
export type AliasSym = { id: string; s: symbol };
// @ts-expect-error -- The input is a declaration that does not type-check.
export interface NoType { id: string; x }
export interface Tpl { id: string; w: `${number}px` }
export class ClsNum { [key: number]: string; id: string }
export interface Holder { id: string; inner: SymProp }
export interface HolderNum { id: string; inner: NumIndex }
export interface BadValidator {
    /** @minLength abc */
    id: string;
}
export interface Orphan { id: number }
export class Tilde { id = 'a'; mask = ~1; }
export interface WithTilde { id: string; inner: Tilde }
export interface Merged { a: string }
export interface Merged { b: string }
export interface Gen<T> { v: T }
// @ts-expect-error -- The input is a declaration that does not type-check.
export interface NoArg { g: Gen }
export interface KeyBad { k: keyof symbol; i: SymProp['s'] }
export enum En { A = 'a' }
export interface Ext extends NumIndex { id: string }
declare function mk<T>(): T;

@Controller()
@Mount('p')
export class C {
    @Get() @Mount('a') public numIndex(): NumIndex { return mk(); }
    @Get() @Mount('a') public numIndexI() { return mk<NumIndex>(); }
    @Get() @Mount('a') public symProp(): SymProp { return mk(); }
    @Get() @Mount('a') public symPropI() { return mk<SymProp>(); }
    @Get() @Mount('a') public queryProp(): QueryProp { return mk(); }
    @Get() @Mount('a') public ctorProp(): CtorProp { return mk(); }
    @Get() @Mount('a') public optTuple(): OptTuple { return mk(); }
    @Get() @Mount('a') public aliasSym(): AliasSym { return mk(); }
    @Get() @Mount('a') public aliasSymI() { return mk<AliasSym>(); }
    @Get() @Mount('a') public noType(): NoType { return mk(); }
    @Get() @Mount('a') public tpl(): Tpl { return mk(); }
    @Get() @Mount('a') public clsNum(): ClsNum { return mk(); }
    @Get() @Mount('a') public holder(): Holder { return mk(); }
    @Get() @Mount('a') public holderNum(): HolderNum { return mk(); }
    @Get() @Mount('a') public holderNumI() { return mk<HolderNum>(); }
    @Get() @Mount('a') public badValidator(): BadValidator { return mk(); }
    @Get() @Mount('a') public partialNum(): Partial<NumIndex> { return mk(); }
    @Get() @Mount('a') public arrSym(): SymProp[] { return mk(); }
    @Get() @Mount('a') public tilde(): Tilde { return mk(); }
    @Get() @Mount('a') public tildeI() { return mk<Tilde>(); }
    @Get() @Mount('a') public withTilde(): WithTilde { return mk(); }
    @Get() @Mount('a') public merged(): Merged { return mk(); }
    @Get() @Mount('a') public mergedI() { return mk<Merged>(); }
    @Get() @Mount('a') public noArg(): NoArg { return mk(); }
    @Get() @Mount('a') public keyBad(): KeyBad { return mk(); }
    @Get() @Mount('a') public ext(): Ext { return mk(); }
    @Get() @Mount('a') public extI() { return mk<Ext>(); }
    @Get() @Mount('a') public mapS(): Map<string, number> { return mk(); }
    @Get() @Mount('a') public setI() { return mk<Set<string>>(); }
    @Get() @Mount('a') public symDirect(): symbol { return mk(); }
    @Get() @Mount('a') public symDirectI() { return mk<symbol>(); }
}
