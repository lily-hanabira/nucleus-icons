// Short scenes of people who handle things, for Storybook and for pictures. Runs in any JS host. Each has a look for the person, props
// that only stand there, and set, which tells a handler what to do and gives who or what is hit as extra people
import { add, axes, through } from './bones.js'
import { measure } from './humanoid.js'
import { bodySolid, propSolid } from './solids.js'
import { plugOf, thingOf, toolOf } from './things.js'

const GROCERIES = ['tin_tomatoes', 'cereal_granola', 'jar_honey', 'tin_tuna'], foeAt = (rig, far) => ({ at: [0, 0, far], turn: 180 })
const anvilAt = rig => {
  const m = measure(rig)
  return [0, m.hip * 0.88 - 0.78, 0.5 * m.arm + m.spare * 1.5]
}
// Someone to hit, as far away as a tool is long
const spar = (tool, way, up) => (me, { rig, foe }) => {
  const m = measure(rig), f = measure(foe.rig), made = toolOf(tool), far = 0.12 * m.arm + made.high[1] * 0.72 + 0.5 * m.arm, where = foeAt(rig, far + 0.12 * f.wide.girth + f.spare)
  // Nobody aims over their own head
  me.add(tool, made).give(tool, 'r').solid(bodySolid('foe', foe.rig, {}, { where, kilos: 80 })).wait(0.5).strike([0.02, Math.min(f.hip + up * f.torso, m.hip + m.torso * 0.75), far], { way }).wait(1)
  return { foe: where }
}
const forge = tool => (me, { rig, props }) => {
  const at = add(anvilAt(rig), [0, 0, tool === 'hammer' ? 0 : 0.35])
  me.add(tool, toolOf(tool)).give(tool, 'r').solid(propSolid('anvil', props.anvil, { at })).wait(0.5)
  for (const power of [1, 0.8, 1]) me.strike(add(at, [0, 0.78, -0.04]), { power }).wait(0.2)
  return { still: [{ prop: 'anvil', at }] }
}
export const DEMOS = {
  shop: { props: ['basket_shop_red', ...GROCERIES], set(me, { rig, props }) {
    const m = measure(rig)
    me.add('basket_shop_red', thingOf('basket_shop_red', props.basket_shop_red)).give('basket_shop_red', 'l')
    for (const [i, name] of GROCERIES.entries()) me.add(name, thingOf(name, props[name]), { at: [(-0.3 + i * 0.17) * m.arm, m.hip, 0.58 * m.arm] }).pick(name, { hand: 'r' }).stow(name, 'basket_shop_red')
    return {}
  } },
  plug: { props: ['socket_wall'], set(me, { rig }) {
    const m = measure(rig), at = [-0.2 * m.tall, 0.95 * m.tall, 0.58 * m.tall + m.spare]
    me.add('plug', plugOf('mains')).give('plug', 'r').wait(0.4).plug('plug', { at, way: [0, 0, -1], port: 'wall' }).wait(0.6).unplug('plug').wait(0.6)
    return { still: [{ prop: 'socket_wall', at: add(at, [0.045, 0, 0]), turn: 180 }] }
  } },
  press: { set(me, { rig }) {
    const m = measure(rig), at = n => [(-0.2 + n * 0.1) * m.tall, 0.92 * m.tall, 0.46 * m.tall + m.spare]
    for (const n of [0, 1, 2, 3, 4]) me.press(at(n), { way: [0, 1, 0], deep: 0.01 })
    return { still: [0, 1, 2, 3, 4].map(n => ({ prop: 'button', at: at(n) })) }
  } },
  hammer: { props: ['anvil'], set: forge('hammer') }, sledgehammer: { props: ['anvil'], set: forge('sledgehammer') },
  sword: { foe: true, set: spar('sword', 'side', 0.4) }, dagger: { foe: true, set: spar('dagger', 'thrust', 0.3) }, quarterstaff: { foe: true, set: spar('quarterstaff', 'over', 0.7) }, axe: { foe: true, set: spar('axe', 'side', 0.4) }, bat: { foe: true, set: spar('bat_baseball', 'side', 0.3) },
}
// What things are made of that are not props
const SIMPLE = { plug: [{ shape: 'box', texture: 'plastic_white', size: [0.046, 0.046, 0.03], at: [0, -0.023, -0.015] }], button: [{ shape: 'box', texture: 'plastic_red', size: [0.05, 0.03, 0.05], at: [0, -0.03, 0] }] }
export const partsOf = (name, props) => props[name]?.parts ?? SIMPLE[name] ?? toolOf(name).parts
const placed = (triangles, { at, axes: turn }) => triangles.map(t => ({ ...t, p: t.p.map(v => add(at, through(turn, v))), n: t.n.map(v => through(turn, v)) }))
// All of a moment as triangles. body is the person as they are posed, and skinFor gives those of a thing by its name
export const gathered = (body, { where, things }, still, skinFor) => [...placed(body, { at: where.at, axes: axes(0, where.turn) }), ...[...things.values()].flatMap(t => placed(skinFor(t.id), t)), ...still.flatMap(({ prop, at, turn = 0 }) => placed(skinFor(prop), { at, axes: axes(0, turn) }))]
export const standing = (body, { at, turn }) => placed(body, { at, axes: axes(0, turn) })
