# TypeScript API

`@trapi/metadata` needs `typescript` 7.1 or later. The compiler runs in a child process: `typescript/sync` is the client (program, checker, types, symbols), `typescript/ast` the syntax tree. There is no fallback to the API of TypeScript 6.

## Lifecycle

`generateMetadata()` owns the process: it creates the `API`, hands it to `MetadataGenerator` and closes it in a `finally`. The generator owns its program (`dispose()`). An error of the client is a plain `Error`; `core/error/compiler.ts` recognises it by its origin and wraps it in a `GeneratorError` (`COMPILER_FAILED`). Errors of this package and of preset handlers are thrown as they are. A `catch` that skips something has to let a compiler error through (`findCompilerError`), or a process that is gone gives an incomplete result.

## Identity

Types, symbols and nodes are compared with `===` throughout the resolver. This holds within one program: a type and a symbol are interned, and a declaration handle always resolves to the same node.

## Traps

- **Fields of a node are getters of its prototype.** `Object.hasOwn(node, 'type')` is always false and `'type' in node` is always true, whatever the kind. Test the value or the kind.
- **Declarations are handles.** `symbol.declarations`, `symbol.valueDeclaration`, `IndexInfo.declaration` and tuple labels need `.resolve()`; `getSymbolDeclarations()` does it.
- **A base type of an interface is a `TypeReference` node**, the one of a class an `ExpressionWithTypeArguments`.
- **The target of a tuple reports no type parameters**; its type arguments are its elements.
- **The question mark of a property is `postfixToken`** (`hasQuestionToken()`), which is also `!`.
- **Use `symbol.escapedName` to find private names** (`__#1@#name`); `symbol.name` is `#name`.
- **Comments are always node arrays**, with the whitespace at their end (`transformJSDocComment()`, `getPlainJSDocComment()`). The documentation text of a symbol from the checker drops `{@link …}` and does not find every overridden member: use `getSymbolDescription()`.
- **The standard library is not in `node_modules/typescript`** but in `node_modules/@typescript/typescript-<platform>/lib`.
- **`SyntaxKind` numbers** are not those of TypeScript 6. Never store one.
- **Compiler options** come from `resolveCompilerOptions()`. A string where the API expects an enum value ends the process.

## Cost

Reading a node is local. A question to the checker is a request of about 20 microseconds, and the client does not remember most answers. `createRememberingChecker()` (`adapters/typescript/checker/remember.ts`) is the checker of a run: it asks every question once and sends questions that belong together in one request (the symbols and types a declaration names, the properties of a type with their types).

- **An answer must not depend on what was asked before.** Only a question that depends on nothing but its subject may be remembered.
- **Ask the checker, not the type**, where both can answer: `checker.getPropertiesOfType(type)` loads the types of the properties as well, `type.getProperties()` does not.
- **Look at the syntax first.** Read the instance of a reference only once it is known not to be built yet (`getInstance` in the resolver).

`request-budget.spec.ts` limits the number of requests for two fixtures. The source files of dependencies are not fetched to look for controllers.
