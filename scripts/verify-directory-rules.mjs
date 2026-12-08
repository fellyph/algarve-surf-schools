import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { parse } from 'acorn';
import { init } from 'z3-solver';

const signatures = {
  matchesSchool: { args: { area: 'String', level: 'String', inArea: 'Bool', teachesLevel: 'Bool' }, result: 'Bool' },
  nextArea: { args: { area: 'String', action: 'String', selected: 'String' }, result: 'String' },
  nextLevel: { args: { level: 'String', action: 'String', selected: 'String' }, result: 'String' },
};
const operators = new Map([['===', '='], ['&&', 'and'], ['||', 'or']]);

function toSmt(expression, parameters) {
  switch (expression.type) {
    case 'Identifier':
      assert(parameters.includes(expression.name), `Unrecognized parameter ${expression.name}`);
      return expression.name;
    case 'Literal':
      assert.equal(typeof expression.value, 'string', 'Only string literals are supported');
      assert.match(expression.value, /^[a-z-]+$/, 'Only lowercase slug literals are supported');
      return `"${expression.value}"`;
    case 'BinaryExpression':
    case 'LogicalExpression': {
      const operator = operators.get(expression.operator);
      assert(operator, `Unsupported operator ${expression.operator}`);
      return `(${operator} ${toSmt(expression.left, parameters)} ${toSmt(expression.right, parameters)})`;
    }
    case 'ConditionalExpression':
      return `(ite ${toSmt(expression.test, parameters)} ${toSmt(expression.consequent, parameters)} ${toSmt(expression.alternate, parameters)})`;
    default:
      throw new Error(`Unsupported expression ${expression.type} in directory rules`);
  }
}

function readDefinitions(source) {
  const { body } = parse(source, { ecmaVersion: 2022 });
  assert.equal(body.length, 1, 'Expected one directory rules declaration');
  assert.equal(body[0].type, 'VariableDeclaration');
  assert.equal(body[0].kind, 'const');
  assert.equal(body[0].declarations.length, 1);
  const [{ id, init }] = body[0].declarations;
  assert.equal(id.name, 'algarveDirectoryRules');
  assert.equal(init?.type, 'ObjectExpression');
  assert.equal(init.properties.length, Object.keys(signatures).length);

  return Object.entries(signatures).map(([name, { args, result }]) => {
    const matches = init.properties.filter((property) => property.key?.name === name);
    assert.equal(matches.length, 1, `Expected one ${name} rule`);
    const [property] = matches;
    assert(property.method && !property.computed, `Expected an ordinary method for ${name}`);
    const { async, generator, params, body } = property.value;
    assert(!async && !generator, `${name} must return synchronously`);
    const parameters = Object.keys(args);
    assert.deepEqual(params.map((param) => param.name), parameters, `Unexpected parameters in ${name}`);
    assert.equal(body.body.length, 1, `${name} must contain one return statement`);
    const [statement] = body.body;
    assert.equal(statement.type, 'ReturnStatement');
    assert(statement.argument, `${name} must return a value`);

    const declarations = Object.entries(args).map(([parameter, sort]) => `(${parameter} ${sort})`).join(' ');
    return `(define-fun ${name} (${declarations}) ${result} ${toSmt(statement.argument, parameters)})`;
  }).join('\n');
}

const source = await readFile(new URL('../theme/directory-rules.js', import.meta.url), 'utf8');
const definitions = readDefinitions(source);
const { Context } = await init();
const { Solver } = new Context('directory');

async function prove(name, counterexample) {
  const solver = new Solver();
  solver.set('timeout', 5_000);
  solver.fromString(`
    ${definitions}
    (declare-const area String)
    (declare-const level String)
    (declare-const selected String)
    (declare-const inArea Bool)
    (declare-const teachesLevel Bool)
    (assert ${counterexample})
  `);
  const result = await solver.check();
  if (result === 'unsat') {
    console.log(`Proved ${name}`);
    return;
  }
  console.error(`Could not prove ${name} (${result})`);
  if (result === 'sat') console.error(solver.model().toString());
  process.exitCode = 1;
}

await prove('school visibility', `
  (distinct (matchesSchool area level inArea teachesLevel)
    (and (=> (distinct area "all") inArea) (=> (distinct level "all") teachesLevel)))
`);

const transitions = [
  ['area', 'selected', 'level'],
  ['level', 'area', 'selected'],
  ['guide', '"all"', 'selected'],
  ['reset', '"all"', '"all"'],
];
for (const [action, expectedArea, expectedLevel] of transitions) {
  await prove(`${action} transition`, `
    (or (distinct (nextArea area "${action}" selected) ${expectedArea})
        (distinct (nextLevel level "${action}" selected) ${expectedLevel}))
  `);
}
