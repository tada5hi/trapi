/*
 * Copyright (c) 2026.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

/* eslint-disable -- An input of the parity corpus: base types that lead to a type that extends them. */
import { Controller, Get, Mount } from '../_stubs';
// Interfaces.
export interface Animal { name: string; friend?: Dog }
export interface Dog extends Animal { breed: string }
// Several levels, and several types that extend the same base type.
export interface Being { name: string; young?: Puppy; rival?: Kitten }
export interface Hound extends Being { breed: string }
export interface Puppy extends Hound { age: number }
export interface Kitten extends Being { color: string }
// Reached through a third model.
export interface Kennel { guard: Hound; guest: Being }
export interface Shelter { puppy: Puppy; kennel: Kennel }
// Classes.
export class Plant { name!: string; host?: Ivy; self?: Plant }
export class Ivy extends Plant { length!: number }
export class Moss extends Ivy { wet!: boolean }
// A base type with type arguments.
export interface Box<T> { value: T; text?: TextBox; own?: OwnBox<T>; maybe?: Partial<T> }
export interface TextBox extends Box<{ a: string }> { lang: string }
export interface OwnBox<T> extends Box<T> { owner: T }
// An alias as base type: of a model, of an object, of an instantiation, of an alias.
export interface Shape { id: string; circle?: Circle; ring?: Ring }
export type ShapeAlias = Shape;
export type ShapeAlias2 = ShapeAlias;
export interface Circle extends ShapeAlias { radius: number }
export interface Ring extends ShapeAlias2 { inner: number }
// Not reached from the base type: the alias is cached before this type is resolved.
export interface Square extends ShapeAlias { side: number }
export type Point = { x: number; next?: Point3 };
export interface Point3 extends Point { z: number }
export interface Crate<T> { item: T; steel?: SteelCrate }
export type TextCrate = Crate<string>;
export interface SteelCrate extends TextCrate { weight: number }
export type Slim = Omit<Wide, 'id'>;
export interface Wide { id: string; w: number; tiny?: Tiny }
export interface Tiny extends Slim { t: number }
// An overridden property, also one that depends on the instantiation.
export interface Vehicle { id: string; owner: string | number; truck?: Truck }
export interface Truck extends Vehicle { owner: string }
export interface Store<T extends { id: string }> { create: Omit<T, 'id'>; keep: Omit<T, 'id'>; special?: Special }
export interface Special extends Store<{ id: string; n: number }> { create: { n: number; extra: string } & Omit<{ id: string; n: number }, 'id'> }
declare function mk<T>(): T;
@Controller() @Mount('p')
export class C {
    @Get() @Mount('a') public animal(): Animal { return mk(); }
    @Get() @Mount('a') public dog(): Dog { return mk(); }
    @Get() @Mount('a') public being(): Being { return mk(); }
    @Get() @Mount('a') public hound(): Hound { return mk(); }
    @Get() @Mount('a') public puppy(): Puppy { return mk(); }
    @Get() @Mount('a') public kitten(): Kitten { return mk(); }
    @Get() @Mount('a') public kennel(): Kennel { return mk(); }
    @Get() @Mount('a') public shelter(): Shelter { return mk(); }
    @Get() @Mount('a') public plant(): Plant { return mk(); }
    @Get() @Mount('a') public ivy(): Ivy { return mk(); }
    @Get() @Mount('a') public moss(): Moss { return mk(); }
    @Get() @Mount('a') public box(): Box<{ a: string }> { return mk(); }
    @Get() @Mount('a') public boxAnimal(): Box<Animal> { return mk(); }
    @Get() @Mount('a') public textBox(): TextBox { return mk(); }
    @Get() @Mount('a') public ownBox(): OwnBox<Animal> { return mk(); }
    @Get() @Mount('a') public shape(): Shape { return mk(); }
    @Get() @Mount('a') public shapeAlias(): ShapeAlias { return mk(); }
    @Get() @Mount('a') public shapeAlias2(): ShapeAlias2 { return mk(); }
    @Get() @Mount('a') public circle(): Circle { return mk(); }
    @Get() @Mount('a') public ring(): Ring { return mk(); }
    @Get() @Mount('a') public square(): Square { return mk(); }
    @Get() @Mount('a') public point(): Point { return mk(); }
    @Get() @Mount('a') public point3(): Point3 { return mk(); }
    @Get() @Mount('a') public crate(): Crate<string> { return mk(); }
    @Get() @Mount('a') public textCrate(): TextCrate { return mk(); }
    @Get() @Mount('a') public steelCrate(): SteelCrate { return mk(); }
    @Get() @Mount('a') public slim(): Slim { return mk(); }
    @Get() @Mount('a') public wide(): Wide { return mk(); }
    @Get() @Mount('a') public tiny(): Tiny { return mk(); }
    @Get() @Mount('a') public vehicle(): Vehicle { return mk(); }
    @Get() @Mount('a') public truck(): Truck { return mk(); }
    @Get() @Mount('a') public store(): Store<{ id: string; n: number }> { return mk(); }
    @Get() @Mount('a') public special(): Special { return mk(); }
}
