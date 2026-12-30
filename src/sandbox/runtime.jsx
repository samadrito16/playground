import React from 'react'
import * as DOM from 'react-dom'
import { createRoot } from 'react-dom/client'
import * as Router from 'react-router-dom'
import * as fixtures from './fixtures'
const { shows, times, bookings, venue } = fixtures
const host = document.getElementById('stage')
const nativeTimer = window.setTimeout.bind(window)
const wait = (ms = 12) => new Promise((r) => nativeTimer(r, ms))
const send = (data) => window.parent.postMessage(data, '*')
const describe = (x) => (typeof x === 'string' ? x : JSON.stringify(x))
const log = (...a) => send({ log: a.map(describe).join(' ') })
console.log = log
let ended = false
function error(e) {
  if (!ended) send({ error: e?.message ?? String(e) })
  ended = true
}
window.onerror = (_, url, line, c, e) => error(e || _)
window.onunhandledrejection = (e) => error(e.reason)
const root = createRoot(host, { onUncaughtError: error, onCaughtError() {} })
const sync = (fn) => DOM.flushSync(fn)
const draw = (node) => sync(() => root.render(node))
const clear = () => draw(null)
const checks = []
function ok(value, label = 'Unexpected result') {
  if (!value) throw Error(label)
  checks.push(label)
}
function eq(value, expected, label = 'Check the result') {
  const norm = (v) =>
    JSON.stringify(v, (_, x) =>
      x && Object.getPrototypeOf(x) === Object.prototype
        ? Object.fromEntries(
            Object.keys(x)
              .sort()
              .map((k) => [k, x[k]]),
          )
        : x,
    )
  ok(
    norm(value) === norm(expected),
    label + ' · Expected ' + describe(expected) + ' but received ' + describe(value),
  )
}
const all = (sel) => Array.from(host.querySelectorAll(sel))
function get(sel) {
  if (typeof sel !== 'string') return sel
  const x = host.querySelector(sel)
  if (!x) throw Error('Missing element: ' + sel)
  return x
}
const txt = (s = host) => get(s).textContent.trim().replace(/\s+/g, ' ')
const see = (s, v) => eq(txt(s), v, s)
const lines = (s, v) =>
  eq(
    all(s).map((x) => txt(x)),
    v,
    s,
  )
const btn = (name) => {
  const el = all('button').find((x) => (x.getAttribute('aria-label') || txt(x)) === name)
  if (!el) throw Error('Missing button: ' + name)
  return el
}
const click = (s) => sync(() => (typeof s === 'string' ? btn(s) : s).click())
const pressed = (s, b) => eq(btn(s).getAttribute('aria-pressed'), String(b), s + ' aria-pressed')
function type(s, value) {
  const el = get(s)
  Object.getOwnPropertyDescriptor(Object.getPrototypeOf(el), 'value').set.call(el, value)
  sync(() =>
    el.dispatchEvent(new Event(el.tagName === 'SELECT' ? 'change' : 'input', { bubbles: true })),
  )
}
function press(key, target = window) {
  const e = new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true })
  sync(() => target.dispatchEvent(e))
  return e
}
const submit = () => sync(() => get('form').requestSubmit())
const spy = () => {
  const fn = (...args) => fn.calls.push(args)
  fn.calls = []
  return fn
}
const deferred = () => {
  let resolve, reject
  const promise = new Promise((a, b) => {
    resolve = a
    reject = b
  })
  return { promise, resolve, reject }
}
const requests = []
const feeds = new Set()
function connect(id, notify) {
  const feed = { id, notify }
  feeds.add(feed)
  const t = testing ? 0 : setInterval(() => notify(Math.floor(Math.random() * 20)), 2000)
  return () => {
    feeds.delete(feed)
    clearInterval(t)
  }
}
const fake = {
  applyPromo: (code) => {
    if (code !== 'DIWALI20') throw Error('Try DIWALI20')
    return { code, off: 40 }
  },
  getShows: () => shows,
  getShow: (id) => shows.find((s) => s.id === id) || shows[0],
  getShowtimes: (id) =>
    times
      .filter((s) => s.show === id)
      .map((t) => ({ ...t, when: t.day + ', ' + t.time, venueName: t.venue })),
  getVenues: () => [venue],
  getBookings: () => bookings.map((b) => ({ ...b, amount: b.price * 2, fee: 40 })),
  getSeatsLeft: () => 27,
  searchShows: (q) => shows.filter((s) => s.title.toLowerCase().includes(q.toLowerCase())),
  quickBook: () => ({ id: 'PB81820' }),
  bookSeats: () => ({ id: 'PB81820' }),
  markInterested: () => 415,
  getShowsPage: ({ page, kind }) => {
    const a = shows.filter((x) => kind === 'all' || x.kind === kind)
    return { shows: a.slice((page - 1) * 2, page * 2), hasMore: a.length > page * 2 }
  },
}
let testing = false
function call(name, ...args) {
  const d = deferred()
  requests.push({ name, args, ...d })
  if (!testing)
    nativeTimer(() => {
      try {
        d.resolve(fake[name]?.(...args) ?? { discount: 50, id: 'PB81820' })
      } catch (e) {
        d.reject(e)
      }
    }, 550)
  return d.promise
}
const api = new Proxy(
  { __esModule: true },
  { get: (o, k) => o[k] ?? ((...args) => call(k, ...args)) },
)
const req = (i) => {
  if (!requests[i]) throw Error('Missing API call ' + (i + 1))
  return requests[i]
}
const reply = async (i, value) => {
  req(i).resolve(value)
  await wait(30)
}
const fail = async (i, message) => {
  req(i).reject(Error(message))
  await wait(30)
}
const timers = new Map()
function clock() {
  let id = 0,
    now = 0
  const add =
    (repeat) =>
    (fn, ms = 0, ...args) => {
      timers.set(++id, {
        fn: () => fn(...args),
        due: now + ms,
        repeat: repeat ? Math.max(ms, 1) : 0,
      })
      return id
    }
  window.setInterval = add(true)
  window.setTimeout = add(false)
  window.clearInterval = window.clearTimeout = (i) => timers.delete(i)
  return (ms) => {
    const end = now + ms
    let limit = 1000
    while (limit--) {
      const entry = [...timers].sort((a, b) => a[1].due - b[1].due)[0]
      if (!entry || entry[1].due > end) break
      const [i, t] = entry
      now = t.due
      if (t.repeat) t.due += t.repeat
      else timers.delete(i)
      sync(t.fn)
    }
    now = end
  }
}
const MemberContext = React.createContext(null)
const CartContext = React.createContext(null)
// Cross-origin frames cannot reliably take browser focus. Track requested focus for DOM assertions.
function trackFocus() {
  let active = document.body
  Object.defineProperty(document, 'activeElement', { get: () => active })
  HTMLElement.prototype.focus = function () {
    active = this
  }
  HTMLElement.prototype.blur = function () {
    active = document.body
  }
}
const counters = {}
function track(id) {
  counters[id] = (counters[id] || 0) + 1
}
const libs = {
  react: React,
  'react-dom': DOM,
  'react-dom/client': { createRoot },
  'react-router-dom': Router,
  'react-router': Router,
  './parda': { ...fixtures, MemberContext, CartContext, connect, track },
  './api': api,
}
const unit = {}
let deadline = 0
function budget() {
  if (performance.now() > deadline + 1500)
    throw Error('Long-running loop stopped. Check the loop condition.')
}
Object.assign(window, {
  ...fixtures,
  show: shows[0],
  ...Router,
  React,
  MemberContext,
  CartContext,
  host,
  trackFocus,
  counters,
  log,
  draw,
  clear,
  sync,
  wait,
  ok,
  eq,
  all,
  get,
  txt,
  see,
  lines,
  btn,
  click,
  pressed,
  type,
  press,
  submit,
  spy,
  deferred,
  requests,
  req,
  reply,
  fail,
  clock,
  timers,
  feeds,
  unit,
  __budget: budget,
  exports: unit,
  require: (name) => {
    const lib = libs[name.replace(/\.jsx?$/, '')]
    if (!lib) throw Error('Module unavailable: ' + name)
    return lib
  },
})
function load(source) {
  return new Promise((resolve, reject) => {
    const el = document.createElement('script')
    el.src = URL.createObjectURL(new Blob([source], { type: 'text/javascript' }))
    el.onload = () => {
      URL.revokeObjectURL(el.src)
      resolve()
    }
    el.onerror = () => reject(Error('Could not load exercise'))
    document.body.append(el)
  })
}
window.addEventListener(
  'message',
  async (e) => {
    if (e.source !== parent || !e.data.code) return
    try {
      testing = e.data.check
      deadline = performance.now()
      setInterval(() => {
        deadline = performance.now()
      }, 250)
      for (const [name, source] of Object.entries(e.data.modules || {})) {
        window.companion = {}
        await load('(function(exports,require){' + source + '\n})(window.companion,window.require)')
        libs['./' + name.replace(/\.jsx?$/, '')] = window.companion
      }
      await load('(function(exports,require){' + e.data.code + '\n})(unit,window.require)')
      if (ended) return
      window.C = unit.default
      window.m = (props = {}) => draw(React.createElement(unit.default, props))
      await load(e.data.scenario)
      await window.scenario()
      if (testing && !ended) {
        if (!checks.length) throw Error('No assertions ran')
        send({ passed: checks.length })
      } else if (!ended) send({ ready: true })
    } catch (e) {
      error(e)
    }
  },
  { once: true },
)
