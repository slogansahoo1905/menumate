"use client";
import { useState, useEffect } from "react";
import {
  Plus,
  X,
  ArrowRight,
  Trash2,
  CalendarDays,
  MapPin,
  Clock,
  Star,
  Check,
  Wallet,
  Plane,
  Layers,
  Utensils,
  Orbit,
  BriefcaseBusiness,
  Play,
  Pause,
  RotateCcw,
  ShoppingBag,
} from "lucide-react";

const money = (v: number) =>
  v.toLocaleString("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 2,
  });
function date(offset = 0) {
  const d = new Date();
  d.setDate(d.getDate() + offset);
  return [
    d.getFullYear(),
    String(d.getMonth() + 1).padStart(2, "0"),
    String(d.getDate()).padStart(2, "0"),
  ].join("-");
}
function nice(s: string) {
  return new Date(s + "T12:00").toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}
function useData<T>(seed: T) {
  const [data, set] = useState(seed);
  const [ready, open] = useState(false);
  useEffect(() => {
    const saved = localStorage.getItem("MenuMate-v1");
    if (saved) set(JSON.parse(saved));
    open(true);
  }, []);
  useEffect(() => {
    if (ready) localStorage.setItem("MenuMate-v1", JSON.stringify(data));
  }, [ready, data]);
  return [data, set, ready] as const;
}
function Shell({
  tabs,
  tab,
  go,
  children,
}: {
  tabs: string[];
  tab: string;
  go: (s: string) => void;
  children: React.ReactNode;
}) {
  return (
    <>
      <header>
        <div className="wrap flex items-center justify-between gap-4 flex-wrap">
          <strong className="flex items-center gap-2">
            <Utensils />
            MenuMate
          </strong>
          <nav>
            {tabs.map((t) => (
              <button
                key={t}
                className={tab === t ? "on" : ""}
                onClick={() => go(t)}
              >
                {t}
              </button>
            ))}
          </nav>
          <b className="avatar">JD</b>
        </div>
      </header>
      <main className="wrap">{children}</main>
    </>
  );
}
function Form({
  title,
  close,
  save,
  children,
  label = "Save",
}: {
  title: string;
  close: () => void;
  save: (v: Record<string, string>) => void;
  children: React.ReactNode;
  label?: string;
}) {
  return (
    <dialog
      ref={(d) => {
        if (d && !d.open) d.showModal();
      }}
      onCancel={close}
    >
      <form
        className="grid gap-4"
        onSubmit={(e) => {
          e.preventDefault();
          const values = Object.fromEntries(
            new FormData(e.currentTarget),
          ) as Record<string, string>;
          save(values);
          close();
        }}
      >
        <div className="row">
          <h2>{title}</h2>
          <button type="button" aria-label="Close" onClick={close}>
            <X />
          </button>
        </div>
        {children}
        <button className="primary">{label}</button>
      </form>
    </dialog>
  );
}
function Field({
  name,
  type = "text",
  value,
  options,
  min,
  max,
  optional = false,
}: {
  name: string;
  type?: string;
  value?: string | number;
  options?: string[];
  min?: number;
  max?: number;
  optional?: boolean;
}) {
  return (
    <label>
      {name}
      {options ? (
        <select name={name} defaultValue={value}>
          {options.map((o) => (
            <option key={o}>{o}</option>
          ))}
        </select>
      ) : (
        <input
          required={!optional}
          name={name}
          type={type}
          defaultValue={value}
          min={min ?? (type === "number" ? 0 : undefined)}
          max={max}
          step={type === "number" ? 0.01 : undefined}
          pattern={type === "text" ? ".*\\S.*" : undefined}
        />
      )}
    </label>
  );
}

const cuisines = [
  "Italian",
  "Japanese",
  "Mexican",
  "American",
  "Indian",
  "Thai",
];
const kinds = ["Starters", "Mains", "Desserts", "Drinks"];
const shops = [
  "Casa Rosa",
  "Nori Club",
  "Sol & Lime",
  "Stack House",
  "Saffron Table",
  "Basil Garden",
].map((name, i) => ({
  name,
  cuisine: cuisines[i],
  icon: ["🍕", "🍣", "🌮", "🍔", "🍛", "🍜"][i],
  color: ["#f6aea1", "#c2d9cb", "#ffd471", "#e9bc91", "#ffbd76", "#b7d7de"][i],
  street:
    [12, 45, 75, 112, 88, 31][i] +
    " " +
    ["Prince", "Orchard", "Grand", "Mercer", "Spring", "Canal"][i] +
    " St",
  minutes: 15 + i * 3,
  rating: [4.9, 4.8, 4.7, 4.6, 4.9, 4.8][i],
}));
const seed = {
  menus: shops.map((s, i) =>
    [
      "Burrata|Margherita|Truffle rigatoni|Tiramisu|Lemon soda",
      "Edamame|Salmon nigiri|Spicy tuna roll|Matcha mochi|Iced sencha",
      "Chips & guac|Birria tacos|Chicken burrito|Churros|Horchata",
      "Onion rings|Double smash|Crispy chicken|Apple pie|Vanilla shake",
      "Aloo chaat|Butter chicken|Paneer tikka|Kulfi|Mango lassi",
      "Spring rolls|Pad Thai|Green curry|Mango sticky rice|Thai tea",
    ][i]
      .split("|")
      .map((name, j) => ({
        name,
        cat: kinds[[0, 1, 1, 2, 3][j]],
        price: [7, 14, 16, 6, 4][j] + i * 0.5,
        active: true,
      })),
  ),
  cart: [] as { shop: number; item: number; count: number }[],
  orders: [] as {
    shop: number;
    total: number;
    summary: string;
    id: number;
    customer: string;
    done: boolean;
  }[],
};
export default function Page() {
  const [d, set, ready] = useData(seed);
  const [shop, pick] = useState(0),
    [tab, go] = useState("Discover"),
    [filter, choose] = useState("All"),
    [cat, kind] = useState("All"),
    [modal, open] = useState(""),
    [query, search] = useState("");
  useEffect(() => {
    function route() {
      const i = shops.findIndex(
        (s) => location.hash === "#/" + encodeURIComponent(s.name),
      );
      if (i >= 0) {
        pick(i);
        kind("All");
        go("Menu");
      } else
        go(
          location.hash === "#owner"
            ? "Owner"
            : location.hash === "#cart"
              ? "Cart"
              : "Discover",
        );
    }
    route();
    window.addEventListener("hashchange", route);
    return () => window.removeEventListener("hashchange", route);
  }, []);
  if (!ready) return null;
  const current = shops[shop],
    menu = d.menus[shop],
    orders = d.orders.filter((o) => o.shop === shop);
  const list = shops.filter(
    (s) =>
      (filter === "All" || filter === s.cuisine) &&
      s.name.toLowerCase().includes(query.toLowerCase()),
  );
  const count = d.cart.reduce((s, x) => s + x.count, 0);
  const total = d.cart.reduce(
    (s, x) => s + x.count * d.menus[x.shop][x.item].price,
    0,
  );
  function change(i: number, delta: number) {
    if (
      count &&
      d.cart[0].shop !== shop &&
      !confirm(
        "Start a new cart for " +
          current.name +
          "? This clears your previous cart.",
      )
    )
      return;
    const cart = d.cart.filter((x) => x.shop === shop);
    set({
      ...d,
      cart: cart.some((x) => x.item === i)
        ? cart
            .map((x) => (x.item === i ? { ...x, count: x.count + delta } : x))
            .filter((x) => x.count > 0)
        : [...cart, { shop, item: i, count: 1 }],
    });
  }
  function update(items: typeof menu) {
    set({ ...d, menus: d.menus.map((m, i) => (i === shop ? items : m)) });
  }
  const cartTab = "Cart · " + count;
  return (
    <Shell
      tabs={["Discover", cartTab, "Owner"]}
      tab={tab === "Cart" ? cartTab : tab === "Menu" ? "Discover" : tab}
      go={(t) => (location.hash = t === cartTab ? "cart" : t.toLowerCase())}
    >
      {tab === "Discover" ? (
        <>
          <div className="row">
            <div>
              <em>Pickup · Lower Manhattan</em>
              <h1>What’s cooking?</h1>
            </div>
            <input
              placeholder="Find a restaurant"
              value={query}
              onChange={(e) => search(e.target.value)}
            />
          </div>
          <nav className="my-7">
            {["All", ...cuisines].map((c) => (
              <button
                key={c}
                className={filter === c ? "primary" : "chip"}
                onClick={() => choose(c)}
              >
                {c}
              </button>
            ))}
          </nav>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {list.map((s) => (
              <a
                href={"#/" + encodeURIComponent(s.name)}
                className="card !p-0 overflow-hidden"
                key={s.name}
              >
                <div className="poster" style={{ backgroundColor: s.color }}>
                  <span>{s.icon}</span>
                </div>
                <div className="p-5">
                  <div className="row">
                    <h2>{s.name}</h2>
                    <b className="actions">
                      <Star fill="#ffa825" color="#ffa825" />
                      {s.rating}
                    </b>
                  </div>
                  <div className="row mt-2">
                    <p>{s.cuisine}</p>
                    <small className="actions">
                      <Clock />
                      {s.minutes} min
                    </small>
                  </div>
                </div>
              </a>
            ))}
            {!list.length && <p>No matching restaurants.</p>}
          </div>
        </>
      ) : tab === "Cart" ? (
        <section className="card max-w-2xl mx-auto">
          <h2>Your pickup order</h2>
          {count ? (
            <>
              <p>
                {shops[d.cart[0].shop].name} · {shops[d.cart[0].shop].street}
              </p>
              {d.cart.map((x) => {
                const food = d.menus[x.shop][x.item];
                return (
                  <div className="row line" key={x.item}>
                    <b>{food.name}</b>
                    <div className="actions">
                      <button
                        onClick={() =>
                          set({
                            ...d,
                            cart: d.cart
                              .map((y) =>
                                y.item === x.item
                                  ? { ...y, count: y.count - 1 }
                                  : y,
                              )
                              .filter((y) => y.count),
                          })
                        }
                      >
                        −
                      </button>
                      {x.count}
                      <button
                        onClick={() =>
                          set({
                            ...d,
                            cart: d.cart.map((y) =>
                              y.item === x.item
                                ? { ...y, count: y.count + 1 }
                                : y,
                            ),
                          })
                        }
                      >
                        +
                      </button>
                      {money(food.price * x.count)}
                    </div>
                  </div>
                );
              })}
              <button
                className="primary mt-5"
                onClick={() => open("Simulated checkout")}
              >
                Checkout · {money(total)}
              </button>
            </>
          ) : (
            <p className="my-5">Your cart is empty.</p>
          )}
          <button onClick={() => (location.hash = "discover")}>
            Browse restaurants
          </button>
          {d.orders.map((o) => (
            <div className="line" key={o.id}>
              <b>
                {shops[o.shop].name} · {money(o.total)}
              </b>
              <p>{o.summary}</p>
              <span className="tag">
                {o.done ? "Ready for pickup" : "Order received"}
              </span>
            </div>
          ))}
        </section>
      ) : (
        <>
          {tab === "Owner" ? (
            <div className="row">
              <h1>Owner dashboard</h1>
              <select
                aria-label="Restaurant"
                value={shop}
                onChange={(e) => pick(+e.target.value)}
              >
                {shops.map((s, i) => (
                  <option key={i} value={i}>
                    {s.name}
                  </option>
                ))}
              </select>
            </div>
          ) : (
            <button onClick={() => (location.hash = "discover")}>
              ← Restaurants
            </button>
          )}
          <section
            className="card my-6 row"
            style={{ background: current.color }}
          >
            <div>
              <em>
                {current.cuisine} · ★ {current.rating}
              </em>
              <h1>{current.name}</h1>
              {current.street} · Pickup in {current.minutes} minutes
            </div>
            <span className="text-7xl">{current.icon}</span>
          </section>
          {tab === "Owner" ? (
            <section className="card mb-5">
              <h2>
                {orders.length} orders ·{" "}
                {money(orders.reduce((s, o) => s + o.total, 0))}
              </h2>
              {orders.map((o) => (
                <div key={o.id} className="row line">
                  {o.customer} · {o.summary}
                  <button
                    disabled={o.done}
                    onClick={() =>
                      set({
                        ...d,
                        orders: d.orders.map((x) =>
                          x === o ? { ...o, done: true } : x,
                        ),
                      })
                    }
                  >
                    {o.done ? "Ready" : "Mark ready"}
                  </button>
                </div>
              ))}
            </section>
          ) : (
            <nav className="mb-5">
              {["All", ...kinds].map((k) => (
                <button
                  key={k}
                  className={cat === k ? "primary" : "chip"}
                  onClick={() => kind(k)}
                >
                  {k}
                </button>
              ))}
            </nav>
          )}
          <section className="card">
            <div className="row">
              <h2>Menu</h2>
              {tab === "Owner" ? (
                <button onClick={() => open("New dish")}>
                  <Plus />
                  Add dish
                </button>
              ) : (
                <button onClick={() => (location.hash = "cart")}>
                  <ShoppingBag />
                  View cart ({count})
                </button>
              )}
            </div>
            {menu.map((x, i) =>
              tab === "Owner" ||
              (x.active && (cat === "All" || x.cat === cat)) ? (
                <div className="row line" key={i}>
                  <div>
                    <small>{x.cat}</small>
                    <h3>{x.name}</h3>
                  </div>
                  <div className="actions">
                    {money(x.price)}
                    {tab === "Owner" ? (
                      <button
                        disabled={d.cart.some(
                          (y) => y.shop === shop && y.item === i,
                        )}
                        onClick={() =>
                          update(
                            menu.map((y) =>
                              y === x ? { ...y, active: !y.active } : y,
                            ),
                          )
                        }
                      >
                        {d.cart.some((y) => y.shop === shop && y.item === i)
                          ? "In cart"
                          : x.active
                            ? "Hide"
                            : "Show"}
                      </button>
                    ) : (
                      <button className="on" onClick={() => change(i, 1)}>
                        <Plus />
                        Add
                      </button>
                    )}
                  </div>
                </div>
              ) : null,
            )}
          </section>
        </>
      )}
      {modal && (
        <Form
          title={modal}
          label={modal === "New dish" ? "Save" : "Place demo order"}
          close={() => open("")}
          save={(v) => {
            if (modal === "New dish")
              update([
                ...menu,
                {
                  name: v.Dish,
                  price: +v.Price,
                  cat: v.Category,
                  active: true,
                },
              ]);
            else
              set({
                ...d,
                cart: [],
                orders: [
                  {
                    id: Date.now(),
                    customer: v.Name,
                    total,
                    done: false,
                    shop: d.cart[0].shop,
                    summary: d.cart
                      .map(
                        (x) => x.count + " × " + d.menus[x.shop][x.item].name,
                      )
                      .join(", "),
                  },
                  ...d.orders,
                ],
              });
          }}
        >
          {modal === "New dish" ? (
            <>
              <Field name="Dish" />
              <Field name="Price" type="number" min={0.01} />
              <Field name="Category" options={kinds} />
            </>
          ) : (
            <>
              <p>Pickup · {money(total)} · No payment will be taken.</p>
              <Field name="Name" />
            </>
          )}
        </Form>
      )}
    </Shell>
  );
}
