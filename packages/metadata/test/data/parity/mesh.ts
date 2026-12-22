/*
 * Copyright (c) 2026.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

/* eslint-disable -- An input of the parity corpus, kept the way it was probed. */
import { Controller, Get, Mount } from '../_stubs';
export interface K3_0<T> { v: T; p0?: K3_0<T[]>; p1?: K3_1<{ x: T }>; p2?: K3_2<[T]> }
export interface K3_1<T> { v: T; p0?: K3_0<{ x: T }>; p1?: K3_1<[T]>; p2?: K3_2<Promise<T>> }
export interface K3_2<T> { v: T; p0?: K3_0<[T]>; p1?: K3_1<Promise<T>>; p2?: K3_2<T | null> }
export interface K4_0<T> { v: T; p0?: K4_0<T[]>; p1?: K4_1<{ x: T }>; p2?: K4_2<[T]>; p3?: K4_3<Promise<T>> }
export interface K4_1<T> { v: T; p0?: K4_0<{ x: T }>; p1?: K4_1<[T]>; p2?: K4_2<Promise<T>>; p3?: K4_3<T | null> }
export interface K4_2<T> { v: T; p0?: K4_0<[T]>; p1?: K4_1<Promise<T>>; p2?: K4_2<T | null>; p3?: K4_3<() => T> }
export interface K4_3<T> { v: T; p0?: K4_0<Promise<T>>; p1?: K4_1<T | null>; p2?: K4_2<() => T>; p3?: K4_3<Set<T>> }
export interface K5_0<T> { v: T; p0?: K5_0<T[]>; p1?: K5_1<{ x: T }>; p2?: K5_2<[T]>; p3?: K5_3<Promise<T>>; p4?: K5_4<T | null> }
export interface K5_1<T> { v: T; p0?: K5_0<{ x: T }>; p1?: K5_1<[T]>; p2?: K5_2<Promise<T>>; p3?: K5_3<T | null>; p4?: K5_4<() => T> }
export interface K5_2<T> { v: T; p0?: K5_0<[T]>; p1?: K5_1<Promise<T>>; p2?: K5_2<T | null>; p3?: K5_3<() => T>; p4?: K5_4<Set<T>> }
export interface K5_3<T> { v: T; p0?: K5_0<Promise<T>>; p1?: K5_1<T | null>; p2?: K5_2<() => T>; p3?: K5_3<Set<T>>; p4?: K5_4<T[]> }
export interface K5_4<T> { v: T; p0?: K5_0<T | null>; p1?: K5_1<() => T>; p2?: K5_2<Set<T>>; p3?: K5_3<T[]>; p4?: K5_4<{ x: T }> }
export interface K6_0<T> { v: T; p0?: K6_0<T[]>; p1?: K6_1<{ x: T }>; p2?: K6_2<[T]>; p3?: K6_3<Promise<T>>; p4?: K6_4<T | null>; p5?: K6_5<() => T> }
export interface K6_1<T> { v: T; p0?: K6_0<{ x: T }>; p1?: K6_1<[T]>; p2?: K6_2<Promise<T>>; p3?: K6_3<T | null>; p4?: K6_4<() => T>; p5?: K6_5<Set<T>> }
export interface K6_2<T> { v: T; p0?: K6_0<[T]>; p1?: K6_1<Promise<T>>; p2?: K6_2<T | null>; p3?: K6_3<() => T>; p4?: K6_4<Set<T>>; p5?: K6_5<T[]> }
export interface K6_3<T> { v: T; p0?: K6_0<Promise<T>>; p1?: K6_1<T | null>; p2?: K6_2<() => T>; p3?: K6_3<Set<T>>; p4?: K6_4<T[]>; p5?: K6_5<{ x: T }> }
export interface K6_4<T> { v: T; p0?: K6_0<T | null>; p1?: K6_1<() => T>; p2?: K6_2<Set<T>>; p3?: K6_3<T[]>; p4?: K6_4<{ x: T }>; p5?: K6_5<[T]> }
export interface K6_5<T> { v: T; p0?: K6_0<() => T>; p1?: K6_1<Set<T>>; p2?: K6_2<T[]>; p3?: K6_3<{ x: T }>; p4?: K6_4<[T]>; p5?: K6_5<Promise<T>> }
export interface W7<T> { v: T; p0?: W7<T[]>; p1?: W7<{ x: T }>; p2?: W7<[T]>; p3?: W7<Promise<T>>; p4?: W7<T | null>; p5?: W7<() => T>; p6?: W7<Set<T>> }
declare function mk<T>(): T;
@Controller() @Mount('p')
export class C {
    @Get() @Mount('a') public k3(): K3_0<string> { return mk(); }
    @Get() @Mount('a') public k4(): K4_0<string> { return mk(); }
    @Get() @Mount('a') public k5(): K5_0<string> { return mk(); }
    @Get() @Mount('a') public k6(): K6_0<string> { return mk(); }
    @Get() @Mount('a') public w7(): W7<string> { return mk(); }
}
