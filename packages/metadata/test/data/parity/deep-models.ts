/*
 * Copyright (c) 2026.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

/* eslint-disable -- An input of the parity corpus, kept the way it was probed. */
import { Controller, Get, Mount } from '../_stubs';
export interface Page<T> { items: T[]; total: number }
export interface Resp<T> { data: T; error?: string }
export interface M16_0 { id: string; children: Page<M16_1>; related: M16_2[]; owner?: M16_15 }
export interface M16_1 { id: string; children: Page<M16_2>; related: M16_3[]; owner?: M16_0 }
export interface M16_2 { id: string; children: Page<M16_3>; related: M16_4[]; owner?: M16_1 }
export interface M16_3 { id: string; children: Page<M16_4>; related: M16_5[]; owner?: M16_2 }
export interface M16_4 { id: string; children: Page<M16_5>; related: M16_6[]; owner?: M16_3 }
export interface M16_5 { id: string; children: Page<M16_6>; related: M16_7[]; owner?: M16_4 }
export interface M16_6 { id: string; children: Page<M16_7>; related: M16_8[]; owner?: M16_5 }
export interface M16_7 { id: string; children: Page<M16_8>; related: M16_9[]; owner?: M16_6 }
export interface M16_8 { id: string; children: Page<M16_9>; related: M16_10[]; owner?: M16_7 }
export interface M16_9 { id: string; children: Page<M16_10>; related: M16_11[]; owner?: M16_8 }
export interface M16_10 { id: string; children: Page<M16_11>; related: M16_12[]; owner?: M16_9 }
export interface M16_11 { id: string; children: Page<M16_12>; related: M16_13[]; owner?: M16_10 }
export interface M16_12 { id: string; children: Page<M16_13>; related: M16_14[]; owner?: M16_11 }
export interface M16_13 { id: string; children: Page<M16_14>; related: M16_15[]; owner?: M16_12 }
export interface M16_14 { id: string; children: Page<M16_15>; related: M16_0[]; owner?: M16_13 }
export interface M16_15 { id: string; children: Page<M16_0>; related: M16_1[]; owner?: M16_14 }
export interface AR26_0 { id: string; n?: AR26_1[] }
export interface AR26_1 { id: string; n?: AR26_2[] }
export interface AR26_2 { id: string; n?: AR26_3[] }
export interface AR26_3 { id: string; n?: AR26_4[] }
export interface AR26_4 { id: string; n?: AR26_5[] }
export interface AR26_5 { id: string; n?: AR26_6[] }
export interface AR26_6 { id: string; n?: AR26_7[] }
export interface AR26_7 { id: string; n?: AR26_8[] }
export interface AR26_8 { id: string; n?: AR26_9[] }
export interface AR26_9 { id: string; n?: AR26_10[] }
export interface AR26_10 { id: string; n?: AR26_11[] }
export interface AR26_11 { id: string; n?: AR26_12[] }
export interface AR26_12 { id: string; n?: AR26_13[] }
export interface AR26_13 { id: string; n?: AR26_14[] }
export interface AR26_14 { id: string; n?: AR26_15[] }
export interface AR26_15 { id: string; n?: AR26_16[] }
export interface AR26_16 { id: string; n?: AR26_17[] }
export interface AR26_17 { id: string; n?: AR26_18[] }
export interface AR26_18 { id: string; n?: AR26_19[] }
export interface AR26_19 { id: string; n?: AR26_20[] }
export interface AR26_20 { id: string; n?: AR26_21[] }
export interface AR26_21 { id: string; n?: AR26_22[] }
export interface AR26_22 { id: string; n?: AR26_23[] }
export interface AR26_23 { id: string; n?: AR26_24[] }
export interface AR26_24 { id: string; n?: AR26_25[] }
export interface AR26_25 { id: string; n?: AR26_0[] }
export interface NU26_0 { id: string; n?: NU26_1 | null }
export interface NU26_1 { id: string; n?: NU26_2 | null }
export interface NU26_2 { id: string; n?: NU26_3 | null }
export interface NU26_3 { id: string; n?: NU26_4 | null }
export interface NU26_4 { id: string; n?: NU26_5 | null }
export interface NU26_5 { id: string; n?: NU26_6 | null }
export interface NU26_6 { id: string; n?: NU26_7 | null }
export interface NU26_7 { id: string; n?: NU26_8 | null }
export interface NU26_8 { id: string; n?: NU26_9 | null }
export interface NU26_9 { id: string; n?: NU26_10 | null }
export interface NU26_10 { id: string; n?: NU26_11 | null }
export interface NU26_11 { id: string; n?: NU26_12 | null }
export interface NU26_12 { id: string; n?: NU26_13 | null }
export interface NU26_13 { id: string; n?: NU26_14 | null }
export interface NU26_14 { id: string; n?: NU26_15 | null }
export interface NU26_15 { id: string; n?: NU26_16 | null }
export interface NU26_16 { id: string; n?: NU26_17 | null }
export interface NU26_17 { id: string; n?: NU26_18 | null }
export interface NU26_18 { id: string; n?: NU26_19 | null }
export interface NU26_19 { id: string; n?: NU26_20 | null }
export interface NU26_20 { id: string; n?: NU26_21 | null }
export interface NU26_21 { id: string; n?: NU26_22 | null }
export interface NU26_22 { id: string; n?: NU26_23 | null }
export interface NU26_23 { id: string; n?: NU26_24 | null }
export interface NU26_24 { id: string; n?: NU26_25 | null }
export interface NU26_25 { id: string; n?: NU26_0 | null }
export interface RS18_0 { id: string; n?: Resp<RS18_1> }
export interface RS18_1 { id: string; n?: Resp<RS18_2> }
export interface RS18_2 { id: string; n?: Resp<RS18_3> }
export interface RS18_3 { id: string; n?: Resp<RS18_4> }
export interface RS18_4 { id: string; n?: Resp<RS18_5> }
export interface RS18_5 { id: string; n?: Resp<RS18_6> }
export interface RS18_6 { id: string; n?: Resp<RS18_7> }
export interface RS18_7 { id: string; n?: Resp<RS18_8> }
export interface RS18_8 { id: string; n?: Resp<RS18_9> }
export interface RS18_9 { id: string; n?: Resp<RS18_10> }
export interface RS18_10 { id: string; n?: Resp<RS18_11> }
export interface RS18_11 { id: string; n?: Resp<RS18_12> }
export interface RS18_12 { id: string; n?: Resp<RS18_13> }
export interface RS18_13 { id: string; n?: Resp<RS18_14> }
export interface RS18_14 { id: string; n?: Resp<RS18_15> }
export interface RS18_15 { id: string; n?: Resp<RS18_16> }
export interface RS18_16 { id: string; n?: Resp<RS18_17> }
export interface RS18_17 { id: string; n?: Resp<RS18_0> }
export interface Q17_0 { id: string; n?: Resp<Q17_1>; l?: Page<Q17_1> }
export interface Q17_1 { id: string; n?: Resp<Q17_2>; l?: Page<Q17_2> }
export interface Q17_2 { id: string; n?: Resp<Q17_3>; l?: Page<Q17_3> }
export interface Q17_3 { id: string; n?: Resp<Q17_4>; l?: Page<Q17_4> }
export interface Q17_4 { id: string; n?: Resp<Q17_5>; l?: Page<Q17_5> }
export interface Q17_5 { id: string; n?: Resp<Q17_6>; l?: Page<Q17_6> }
export interface Q17_6 { id: string; n?: Resp<Q17_7>; l?: Page<Q17_7> }
export interface Q17_7 { id: string; n?: Resp<Q17_8>; l?: Page<Q17_8> }
export interface Q17_8 { id: string; n?: Resp<Q17_9>; l?: Page<Q17_9> }
export interface Q17_9 { id: string; n?: Resp<Q17_10>; l?: Page<Q17_10> }
export interface Q17_10 { id: string; n?: Resp<Q17_11>; l?: Page<Q17_11> }
export interface Q17_11 { id: string; n?: Resp<Q17_12>; l?: Page<Q17_12> }
export interface Q17_12 { id: string; n?: Resp<Q17_13>; l?: Page<Q17_13> }
export interface Q17_13 { id: string; n?: Resp<Q17_14>; l?: Page<Q17_14> }
export interface Q17_14 { id: string; n?: Resp<Q17_15>; l?: Page<Q17_15> }
export interface Q17_15 { id: string; n?: Resp<Q17_16>; l?: Page<Q17_16> }
export interface Q17_16 { id: string; n?: Resp<Q17_0>; l?: Page<Q17_0> }
export interface PG14_0 { id: string; n?: Page<PG14_1>; m?: PG14_1[] }
export interface PG14_1 { id: string; n?: Page<PG14_2>; m?: PG14_2[] }
export interface PG14_2 { id: string; n?: Page<PG14_3>; m?: PG14_3[] }
export interface PG14_3 { id: string; n?: Page<PG14_4>; m?: PG14_4[] }
export interface PG14_4 { id: string; n?: Page<PG14_5>; m?: PG14_5[] }
export interface PG14_5 { id: string; n?: Page<PG14_6>; m?: PG14_6[] }
export interface PG14_6 { id: string; n?: Page<PG14_7>; m?: PG14_7[] }
export interface PG14_7 { id: string; n?: Page<PG14_8>; m?: PG14_8[] }
export interface PG14_8 { id: string; n?: Page<PG14_9>; m?: PG14_9[] }
export interface PG14_9 { id: string; n?: Page<PG14_10>; m?: PG14_10[] }
export interface PG14_10 { id: string; n?: Page<PG14_11>; m?: PG14_11[] }
export interface PG14_11 { id: string; n?: Page<PG14_12>; m?: PG14_12[] }
export interface PG14_12 { id: string; n?: Page<PG14_13>; m?: PG14_13[] }
export interface PG14_13 { id: string; n?: Page<PG14_0>; m?: PG14_0[] }
export interface RP10_0 { id: string; n?: Resp<Page<RP10_1>> }
export interface RP10_1 { id: string; n?: Resp<Page<RP10_2>> }
export interface RP10_2 { id: string; n?: Resp<Page<RP10_3>> }
export interface RP10_3 { id: string; n?: Resp<Page<RP10_4>> }
export interface RP10_4 { id: string; n?: Resp<Page<RP10_5>> }
export interface RP10_5 { id: string; n?: Resp<Page<RP10_6>> }
export interface RP10_6 { id: string; n?: Resp<Page<RP10_7>> }
export interface RP10_7 { id: string; n?: Resp<Page<RP10_8>> }
export interface RP10_8 { id: string; n?: Resp<Page<RP10_9>> }
export interface RP10_9 { id: string; n?: Resp<Page<RP10_0>> }
export interface PA18_0 { id: string; n?: Partial<PA18_1> }
export interface PA18_1 { id: string; n?: Partial<PA18_2> }
export interface PA18_2 { id: string; n?: Partial<PA18_3> }
export interface PA18_3 { id: string; n?: Partial<PA18_4> }
export interface PA18_4 { id: string; n?: Partial<PA18_5> }
export interface PA18_5 { id: string; n?: Partial<PA18_6> }
export interface PA18_6 { id: string; n?: Partial<PA18_7> }
export interface PA18_7 { id: string; n?: Partial<PA18_8> }
export interface PA18_8 { id: string; n?: Partial<PA18_9> }
export interface PA18_9 { id: string; n?: Partial<PA18_10> }
export interface PA18_10 { id: string; n?: Partial<PA18_11> }
export interface PA18_11 { id: string; n?: Partial<PA18_12> }
export interface PA18_12 { id: string; n?: Partial<PA18_13> }
export interface PA18_13 { id: string; n?: Partial<PA18_14> }
export interface PA18_14 { id: string; n?: Partial<PA18_15> }
export interface PA18_15 { id: string; n?: Partial<PA18_16> }
export interface PA18_16 { id: string; n?: Partial<PA18_17> }
export interface PA18_17 { id: string; n?: Partial<PA18_0> }
export interface RN14_0 { id: string; name: string; ref?: RN14_1; parent?: Partial<RN14_1>; }
export interface RN14_1 { id: string; name: string; ref?: RN14_2; parent?: Partial<RN14_2>; }
export interface RN14_2 { id: string; name: string; ref?: RN14_3; parent?: Partial<RN14_3>; }
export interface RN14_3 { id: string; name: string; ref?: RN14_4; parent?: Partial<RN14_4>; }
export interface RN14_4 { id: string; name: string; ref?: RN14_5; parent?: Partial<RN14_5>; }
export interface RN14_5 { id: string; name: string; ref?: RN14_6; parent?: Partial<RN14_6>; }
export interface RN14_6 { id: string; name: string; ref?: RN14_7; parent?: Partial<RN14_7>; }
export interface RN14_7 { id: string; name: string; ref?: RN14_8; parent?: Partial<RN14_8>; }
export interface RN14_8 { id: string; name: string; ref?: RN14_9; parent?: Partial<RN14_9>; }
export interface RN14_9 { id: string; name: string; ref?: RN14_10; parent?: Partial<RN14_10>; }
export interface RN14_10 { id: string; name: string; ref?: RN14_11; parent?: Partial<RN14_11>; }
export interface RN14_11 { id: string; name: string; ref?: RN14_12; parent?: Partial<RN14_12>; }
export interface RN14_12 { id: string; name: string; ref?: RN14_13; parent?: Partial<RN14_13>; }
export interface RN14_13 { id: string; name: string; ref?: RN14_0; parent?: Partial<RN14_0>; }
export interface RN16_0 { id: string; name: string; ref?: RN16_1; parent?: Partial<RN16_1>; }
export interface RN16_1 { id: string; name: string; ref?: RN16_2; parent?: Partial<RN16_2>; }
export interface RN16_2 { id: string; name: string; ref?: RN16_3; parent?: Partial<RN16_3>; }
export interface RN16_3 { id: string; name: string; ref?: RN16_4; parent?: Partial<RN16_4>; }
export interface RN16_4 { id: string; name: string; ref?: RN16_5; parent?: Partial<RN16_5>; }
export interface RN16_5 { id: string; name: string; ref?: RN16_6; parent?: Partial<RN16_6>; }
export interface RN16_6 { id: string; name: string; ref?: RN16_7; parent?: Partial<RN16_7>; }
export interface RN16_7 { id: string; name: string; ref?: RN16_8; parent?: Partial<RN16_8>; }
export interface RN16_8 { id: string; name: string; ref?: RN16_9; parent?: Partial<RN16_9>; }
export interface RN16_9 { id: string; name: string; ref?: RN16_10; parent?: Partial<RN16_10>; }
export interface RN16_10 { id: string; name: string; ref?: RN16_11; parent?: Partial<RN16_11>; }
export interface RN16_11 { id: string; name: string; ref?: RN16_12; parent?: Partial<RN16_12>; }
export interface RN16_12 { id: string; name: string; ref?: RN16_13; parent?: Partial<RN16_13>; }
export interface RN16_13 { id: string; name: string; ref?: RN16_14; parent?: Partial<RN16_14>; }
export interface RN16_14 { id: string; name: string; ref?: RN16_15; parent?: Partial<RN16_15>; }
export interface RN16_15 { id: string; name: string; ref?: RN16_0; parent?: Partial<RN16_0>; }
export interface CH18_0 { id: string; name: string; ref?: CH18_1; parent?: Partial<CH18_1>; }
export interface CH18_1 { id: string; name: string; ref?: CH18_2; parent?: Partial<CH18_2>; }
export interface CH18_2 { id: string; name: string; ref?: CH18_3; parent?: Partial<CH18_3>; }
export interface CH18_3 { id: string; name: string; ref?: CH18_4; parent?: Partial<CH18_4>; }
export interface CH18_4 { id: string; name: string; ref?: CH18_5; parent?: Partial<CH18_5>; }
export interface CH18_5 { id: string; name: string; ref?: CH18_6; parent?: Partial<CH18_6>; }
export interface CH18_6 { id: string; name: string; ref?: CH18_7; parent?: Partial<CH18_7>; }
export interface CH18_7 { id: string; name: string; ref?: CH18_8; parent?: Partial<CH18_8>; }
export interface CH18_8 { id: string; name: string; ref?: CH18_9; parent?: Partial<CH18_9>; }
export interface CH18_9 { id: string; name: string; ref?: CH18_10; parent?: Partial<CH18_10>; }
export interface CH18_10 { id: string; name: string; ref?: CH18_11; parent?: Partial<CH18_11>; }
export interface CH18_11 { id: string; name: string; ref?: CH18_12; parent?: Partial<CH18_12>; }
export interface CH18_12 { id: string; name: string; ref?: CH18_13; parent?: Partial<CH18_13>; }
export interface CH18_13 { id: string; name: string; ref?: CH18_14; parent?: Partial<CH18_14>; }
export interface CH18_14 { id: string; name: string; ref?: CH18_15; parent?: Partial<CH18_15>; }
export interface CH18_15 { id: string; name: string; ref?: CH18_16; parent?: Partial<CH18_16>; }
export interface CH18_16 { id: string; name: string; ref?: CH18_17; parent?: Partial<CH18_17>; }
export interface CH18_17 { id: string; name: string;  }
declare function mk<T>(): T;
@Controller() @Mount('p')
export class C {
    @Get() @Mount('a') public m16(): Page<M16_0> { return mk(); }
    @Get() @Mount('a') public ar26(): AR26_0 { return mk(); }
    @Get() @Mount('a') public nu26(): NU26_0 { return mk(); }
    @Get() @Mount('a') public rs18(): RS18_0 { return mk(); }
    @Get() @Mount('a') public q17(): Q17_0 { return mk(); }
    @Get() @Mount('a') public pg14(): PG14_0 { return mk(); }
    @Get() @Mount('a') public rp10(): RP10_0 { return mk(); }
    @Get() @Mount('a') public pa18(): PA18_0 { return mk(); }
    @Get() @Mount('a') public rn14(): RN14_0 { return mk(); }
    @Get() @Mount('a') public rn16(): RN16_0 { return mk(); }
    @Get() @Mount('a') public ch18(): CH18_0 { return mk(); }
}
