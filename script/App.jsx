import React, { useState as state, useEffect, useRef } from "react";
import { createRoot } from "react-dom/client";
import {
  Heart,
  House,
  LayoutGrid,
  Search,
  Plus,
  X,
  ChevronLeft,
  ChevronRight,
  Clock3,
  Users,
  Shuffle,
  Check,
  Sparkles,
  Carrot,
  ArrowRight,
  CookingPot,
} from "lucide-react";

const { keys, data, cats, sub } = window.COOK;
const norm = (t) =>
  t
    .toLowerCase()
    .replace(/ي|ى/g, "ی")
    .replace(/ك/g, "ک")
    .replace(/آ/g, "ا")
    .replace(/[\s‌ـًَُِّۀ]/g, "");
const fa = (x) => String(x).replace(/\d/g, (n) => "۰۱۲۳۴۵۶۷۸۹"[n]);
const counts = keys.map(() => 0),
  grouped = {},
  byId = {},
  alias = {};
keys.forEach((k, i) => {
  alias[norm(k)] ??= i;
});
const foods = data.map(
  ([id, name, group, pic, prep, cook, serves, list, main]) => {
    const items = list.map(([i, label, amount, tag]) => {
      counts[i]++;
      return { i: alias[norm(keys[i])], label: label || keys[i], amount, tag };
    });
    const food = {
      id,
      name,
      group,
      pic,
      prep,
      cook,
      serves,
      items,
      main,
      title: norm(name),
      ids: new Set(items.map((t) => t.i)),
      time: (prep || 0) + (cook || 0),
    };
    byId[id] = food;
    (grouped[group] ??= []).push(food);
    return food;
  },
);
const order = [
  "rice",
  "stew",
  "grill",
  "chicken",
  "pasta",
  "soup",
  "salad",
  "dessert",
  "cold",
  "hot",
  "seafood",
  "pizza",
];
const labels = {
  chicken: "غذاهای مرغی",
  pasta: "پاستا",
  grill: "کباب‌ها",
  dessert: "دسر",
  rice: "پلوها",
  stew: "خورش‌ها",
  soup: "آش و سوپ",
  salad: "سالادها",
  extras: "سایر",
};
const covers = {
  rice: "iran/loobia-polo",
  stew: "types/ghormeh-sabzi",
  chicken: "iran/joojeh",
  grill: "iran/koobideh",
  soup: "iran/ash-reshteh",
  dessert: "types/strawberry-dessert",
  pasta: "iran/makaroni",
  patties: "iran/kotlet",
};
const rank = (id) => (order.includes(id) ? order.indexOf(id) : 99);
const categories = cats
  .sort((a, b) => rank(a[0]) - rank(b[0]))
  .map(([id, name, cover]) => ({
    id,
    name: labels[id] || name,
    cover: covers[id] ? "images/" + covers[id] + ".webp" : cover,
  }));
const popular = Object.values(alias).sort((a, b) => counts[b] - counts[a]);
const simple = [
  "مرغ",
  "برنج",
  "سیب‌زمینی",
  "تخم‌مرغ",
  "گوشت چرخ‌کرده",
  "پیاز",
  "گوجه فرنگی",
  "قارچ",
  "عدس",
].map((k) => alias[norm(k)]);
const featured =
  "p2209 p0363 p1534 p0230 p0617 p0748 p0027 p1827 p0514 p0240 p1252 p0913 p0414 p0468"
    .split(" ")
    .map((id) => byId[id]);
function sample() {
  const a = foods.filter((f) => f.main && !f.pic.includes("covers/")),
    seen = new Set(),
    result = [];
  while (a.length && result.length < 8) {
    const f = a.splice(Math.floor(Math.random() * a.length), 1)[0];
    if (!seen.has(f.pic)) {
      seen.add(f.pic);
      result.push(f);
    }
  }
  return result;
}
const storagePrefix = "chi:" + new URL(".", document.baseURI).pathname + ":";
function stored(k) {
  try {
    return JSON.parse(localStorage.getItem(storagePrefix + k)) || [];
  } catch {
    return [];
  }
}
const missing = (f, s) => [
  ...new Set(f.items.filter((x) => !x.tag && !s.includes(x.i)).map((x) => x.i)),
];
function IngredientBox({ picks, set, run }) {
  const [q, type] = state(""),
    [open, show] = state(false),
    [pos, mark] = state(0),
    input = useRef(),
    area = useRef();
  const options = (
    q
      ? popular
          .filter((i) => norm(keys[i]).includes(norm(q)))
          .sort(
            (a, b) =>
              +norm(keys[b]).startsWith(norm(q)) -
              +norm(keys[a]).startsWith(norm(q)),
          )
      : [...simple, ...popular]
  )
    .filter((k, i, a) => a.indexOf(k) === i && !picks.includes(k))
    .slice(0, 8);
  function add(k) {
    if (k == null) return;
    set([...picks, k]);
    type("");
    mark(0);
    show(false);
  }
  function combined() {
    if (!q.trim() || alias[norm(q)] != null) return null;
    const values = q
      .trim()
      .split(/(?:[,،+؛]|\s+و\s+)/)
      .map((s) => s.trim())
      .filter(Boolean)
      .map((s) => alias[norm(s)]);
    if (values.length < 2 || values.some((i) => i == null)) return null;
    return [...new Set([...picks, ...values])];
  }
  function submit() {
    const multi = combined();
    if (multi) {
      set(multi);
      show(false);
      type("");
      mark(0);
      run(multi);
      return;
    }
    if (q.trim() && picks.includes(alias[norm(q)])) {
      type("");
      show(false);
      run(picks);
      return;
    }

    if (q.trim()) {
      const i = options[pos];
      if (i == null) {
        show(true);
        return;
      }
      add(i);
      run([...picks, i]);
    } else if (picks.length) run(picks);
    else {
      input.current.focus();
      show(true);
    }
  }
  return (
    <div
      ref={area}
      className="finder"
      onBlur={(e) => {
        if (!area.current.contains(e.relatedTarget)) show(false);
      }}
    >
      {picks.length > 0 && (
        <div className="chips chosen">
          {picks.map((k) => (
            <button key={k} onClick={() => set(picks.filter((i) => k !== i))}>
              {keys[k]}
              <X size={15} />
            </button>
          ))}
          <button className="clear" onClick={() => set([])}>
            پاک کردن
          </button>
        </div>
      )}
      <div className="field">
        <Carrot />
        <input
          placeholder="مواد اولیه رو وارد کن..."
          aria-label="مواد اولیه"
          ref={input}
          value={q}
          autoComplete="off"
          onFocus={() => show(true)}
          onClick={() => show(true)}
          onChange={(e) => {
            type(e.target.value);
            show(true);
            mark(0);
          }}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              if (q.trim() && !combined() && open && options.length)
                add(options[pos]);
              else submit();
            }
            if (e.key === "Escape") show(false);
            if (e.key === "ArrowDown" || e.key === "ArrowUp") {
              e.preventDefault();
              show(true);
              mark(
                Math.max(
                  0,
                  Math.min(
                    options.length - 1,
                    pos + (e.key === "ArrowDown" ? 1 : -1),
                  ),
                ),
              );
            }
          }}
        />
        <button className="primary" onClick={submit}>
          <Sparkles size={19} />
          پیشنهاد غذا
        </button>
        {open && (
          <div className="drop" onMouseDown={(e) => e.preventDefault()}>
            {options.map((k, i) => (
              <button
                key={k}
                className={pos === i ? "focus" : ""}
                onClick={() => add(k)}
              >
                {keys[k]}
                <Plus size={17} />
              </button>
            ))}
            {!options.length &&
              (combined() ? (
                <button onClick={submit}>
                  پیشنهاد با{" "}
                  {combined()
                    .map((i) => keys[i])
                    .join(" و ")}{" "}
                  <ChevronLeft size={18} />
                </button>
              ) : (
                <p>ماده‌ای پیدا نشد. اسم ساده‌تری بنویس.</p>
              ))}
          </div>
        )}
      </div>
      <div className="chips quick">
        {simple
          .filter((k) => !picks.includes(k))
          .slice(0, 4)
          .map((k) => (
            <button key={k} onClick={() => add(k)}>
              <Plus size={15} />
              {keys[k]}
            </button>
          ))}
      </div>
    </div>
  );
}
function App() {
  const [page, go] = state("home"),
    [picks, change] = state(() =>
      stored("ingredients")
        .map((k) => alias[norm(k)])
        .filter((i) => i != null),
    ),
    [fav, save] = state(() => stored("favorites").filter((k) => byId[k])),
    [cat, select] = state(null),
    [q, type] = state(""),
    [limit, more] = state(24),
    [detail, setDetail] = state(null),
    [today, rotate] = state(featured),
    [toast, tell] = state(""),
    [matching, match] = state(false);
  const result = useRef(),
    rail = useRef(),
    dialog = useRef(),
    search = useRef(),
    timer = useRef(),
    last = useRef();
  function say(msg) {
    tell(msg);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => tell(""), 2400);
  }
  function persist(key, arr) {
    try {
      localStorage.setItem(storagePrefix + key, JSON.stringify(arr));
    } catch {
      say("ذخیره در این مرورگر ممکن نیست.");
    }
  }
  function set(a) {
    change(a);
    persist(
      "ingredients",
      a.map((i) => keys[i]),
    );
    more(24);
    if (!a.length) match(false);
  }
  function toggle(id) {
    const on = fav.includes(id),
      next = on ? fav.filter((k) => k !== id) : [id, ...fav];
    save(next);
    say(on ? "از علاقه‌مندی‌ها حذف شد" : "به علاقه‌مندی‌ها اضافه شد");
    persist("favorites", next);
  }
  function view(food) {
    if (food) {
      history.pushState({ ...history.state, dish: food.id }, "");
      setDetail(food);
    } else if (history.state?.dish) history.back();
    else setDetail(null);
  }
  useEffect(() => {
    const base = { screen: "home", group: null, depth: 0 };
    history.replaceState(base, "");
    function restore(e) {
      const h = e.state || base;
      setDetail(h.dish ? byId[h.dish] : null);
      if ((h.screen || "home") !== pageRef.current) {
        pageRef.current = h.screen || "home";
        last.current = h.previous || "home";
        go(pageRef.current);
        select(categories.find((c) => c.id === h.group) || null);
        match(false);
        type("");
        more(24);
      }
    }
    window.addEventListener("popstate", restore);
    return () => window.removeEventListener("popstate", restore);
  }, []);
  const pageRef = useRef("home");
  function nav(p, c = null) {
    if (p === page && p === "home" && detail) {
      view(null);
      return;
    }
    if (p !== page) {
      const depth = history.state?.depth || 0;
      if (p === "home" && depth) {
        history.go(-depth);
        return;
      }
      if (
        page === "group" &&
        p === "cats" &&
        history.state?.previous === "cats"
      ) {
        history.back();
        return;
      }
      history.pushState(
        { screen: p, group: c?.id, previous: page, depth: depth + 1 },
        "",
      );
      pageRef.current = p;
    }
    if (page === "cats" && p === "group") last.current = "cats";
    else last.current = "home";
    go(p);
    select(c);
    match(false);
    more(24);
    type("");
    window.scrollTo(0, 0);
  }
  function run(a) {
    if (a.length) {
      match(true);
      more(24);
      requestAnimationFrame(() =>
        result.current?.scrollIntoView({
          behavior: window.matchMedia("(prefers-reduced-motion: reduce)")
            .matches
            ? "instant"
            : "smooth",
        }),
      );
    }
  }
  useEffect(() => {
    if (page === "search") search.current?.focus();
  }, [page]);
  useEffect(() => {
    if (detail) {
      dialog.current.showModal();
      document.body.style.overflow = "hidden";
      return () => {
        document.body.style.overflow = "";
        dialog.current?.close();
      };
    }
  }, [detail]);
  const active = matching && picks.length > 0;
  const list = React.useMemo(() => {
    if (page === "fav") return fav.map((i) => byId[i]);
    if (page === "group") return grouped[cat.id];
    if (page === "search") {
      const a = norm(q);
      return !a
        ? featured
        : foods
            .filter((f) => f.title.includes(a))
            .sort(
              (x, y) =>
                +y.title.startsWith(a) - +x.title.startsWith(a) ||
                x.title.length - y.title.length,
            );
    }
    if (page === "all") return foods.filter((f) => f.main);
    if (active)
      return foods
        .filter((f) => picks.every((i) => f.ids.has(i)))
        .map((f) => [f, missing(f, picks).length])
        .sort(
          (a, b) =>
            b[0].main - a[0].main || a[1] - b[1] || a[0].time - b[0].time,
        )
        .map((r) => r[0]);
    return today;
  }, [page, q, fav, cat, picks, active, today]);
  const heart = (f) => (
    <button
      className={"heart " + (fav.includes(f.id) ? "saved" : "")}
      aria-pressed={fav.includes(f.id)}
      aria-label={"علاقه‌مندی " + f.name}
      onClick={() => toggle(f.id)}
    >
      <Heart size={20} fill={fav.includes(f.id) ? "currentColor" : "none"} />
    </button>
  );
  const sections = [
    ["home", "خانه", House],
    ["cats", "دسته‌بندی‌ها", LayoutGrid],
    ["fav", "علاقه‌مندی‌ها", Heart],
    ["search", "جستجو", Search],
  ];
  const catsUI = (all) => (
    <div ref={rail} className={all ? "cats full" : "cats"}>
      {categories.map((c) => (
        <button key={c.id} onClick={() => nav("group", c)}>
          <img src={c.cover} loading="lazy" alt="" />
          <span>{c.name}</span>
          {all && <small>{fa(grouped[c.id].length)} مورد</small>}
        </button>
      ))}
    </div>
  );
  const title = {
    fav: "علاقه‌مندی‌ها",
    group: cat?.name,
    search: "جستجوی غذا",
    cats: "دسته‌بندی‌ها",
    all: "غذاهای اصلی",
  }[page];
  return (
    <>
      <header>
        <div className="wrap bar">
          <button className="brand" onClick={() => nav("home")}>
            <img src="images/logo.svg" alt="" />
            چی بپزم<span>؟</span>
          </button>
          <nav>
            {sections.map(([p, label, Icon]) => (
              <button
                key={p}
                className={(page === p ? "on " : "") + p}
                onClick={() => nav(p)}
              >
                <Icon size={19} />
                {label}
                {p === "fav" && !!fav.length && <b>{fa(fav.length)}</b>}
              </button>
            ))}
          </nav>
          <button className="lookup" onClick={() => nav("search")}>
            <Search size={20} />
            جستجوی غذا...
          </button>
        </div>
      </header>
      <main className="wrap">
        {page === "home" ? (
          <>
            <section className="hero">
              <button
                className="photo"
                aria-label="زرشک پلو با مرغ"
                onClick={() => view(byId.p0240)}
              />
              <div className="intro">
                <h1>
                  امروز <em>چی بپزم؟</em>
                </h1>
                <p>بگو چی توی خونه داری، تا بگم چی می‌تونی بپزی!</p>
                <IngredientBox {...{ picks, set, run }} />
              </div>
            </section>
            {!active && (
              <section className="shelf">
                <div className="heading">
                  <h2>دسته‌بندی‌ها</h2>
                  <button className="link" onClick={() => nav("cats")}>
                    مشاهده همه <ChevronLeft size={18} />
                  </button>
                </div>
                <div className="tray">
                  {catsUI(false)}
                  <button
                    className="prev"
                    aria-label="قبلی"
                    onClick={() =>
                      rail.current.scrollBy({
                        left: rail.current.clientWidth * 0.7,
                      })
                    }
                  >
                    <ChevronRight size={19} />
                  </button>
                  <button
                    className="next"
                    aria-label="بعدی"
                    onClick={() =>
                      rail.current.scrollBy({
                        left: -rail.current.clientWidth * 0.7,
                      })
                    }
                  >
                    <ChevronLeft size={19} />
                  </button>
                </div>
              </section>
            )}
          </>
        ) : (
          <>
            <div className="heading sub">
              <h2>
                <button
                  onClick={() => nav(page === "group" ? last.current : "home")}
                  aria-label="بازگشت"
                >
                  <ArrowRight />
                </button>
                {title}
              </h2>
              {page !== "cats" && <small>{fa(list.length)} مورد</small>}
            </div>
            {page === "cats" && catsUI(true)}
            {page === "search" && (
              <div className="field find">
                <Search />
                <input
                  ref={search}
                  value={q}
                  placeholder="اسم غذا رو بنویس..."
                  aria-label="اسم غذا"
                  onChange={(e) => {
                    type(e.target.value);
                    more(24);
                  }}
                />
                {q && (
                  <button onClick={() => type("")}>
                    <X />
                  </button>
                )}
              </div>
            )}
            {page === "fav" && (
              <p>علاقه‌مندی‌ها روی همین مرورگر ذخیره می‌شن.</p>
            )}
          </>
        )}
        {page !== "cats" && (
          <section className="results" ref={result}>
            {page === "home" && (
              <div className="heading">
                <h2>
                  {active ? "پیشنهاد با مواد شما" : "پیشنهادهای امروز"}
                  {active && <small>{fa(list.length)} مورد</small>}
                </h2>
                {active ? (
                  <button
                    className="link"
                    onClick={() => {
                      match(false);
                      window.scrollTo(0, 0);
                    }}
                  >
                    بازگشت <X size={17} />
                  </button>
                ) : (
                  <button className="link" onClick={() => rotate(sample())}>
                    <Shuffle size={18} />
                    پیشنهاد جدید
                  </button>
                )}
              </div>
            )}
            {active && (
              <p>
                همهٔ مواد انتخابی در این غذاها هستن. نمک، فلفل، آب و روغن ساده رو
                جزو مواد پایه حساب کردیم.
              </p>
            )}
            {page === "search" && !q && <h2>غذاهای پیشنهادی</h2>}
            {list.length === 0 ? (
              <div className="empty">
                <CookingPot size={46} />
                <h3>
                  {page === "fav" ? "هنوز غذایی ذخیره نکردی" : "غذایی پیدا نشد"}
                </h3>
                <p>
                  {page === "fav"
                    ? "قلب کنار هر غذا رو بزن تا اینجا ببینیش."
                    : active
                      ? "یکی از مواد رو حذف کن و دوباره امتحان کن."
                      : "اسم کوتاه‌تری رو امتحان کن."}
                </p>
                <button
                  className="primary"
                  onClick={() => (page === "search" ? type("") : nav("home"))}
                >
                  {active ? "ویرایش مواد" : "دیدن پیشنهادها"}
                </button>
              </div>
            ) : (
              <div className="cards">
                {list.slice(0, limit).map((f) => {
                  const need = active ? missing(f, picks) : [];
                  return (
                    <article key={f.id}>
                      <button className="card" onClick={() => view(f)}>
                        <img src={f.pic} alt="" loading="lazy" />
                        <div className="text">
                          <h3>{f.name}</h3>
                          <div className="meta">
                            {f.time > 0 && (
                              <span>
                                <Clock3 />
                                {fa(f.time)} دقیقه
                              </span>
                            )}
                            {!!f.serves && (
                              <span>
                                <Users />
                                {fa(f.serves)} نفر
                              </span>
                            )}
                          </div>
                          {active && (
                            <div className="need">
                              {need.length
                                ? "کم داری " +
                                  need
                                    .slice(0, 3)
                                    .map((i) => keys[i])
                                    .join("، ") +
                                  (need.length > 3
                                    ? " و " + fa(need.length - 3) + " مورد دیگه"
                                    : "")
                                : "همهٔ مواد اصلی رو داری"}
                            </div>
                          )}
                        </div>
                      </button>
                      {heart(f)}
                    </article>
                  );
                })}
              </div>
            )}
            {limit < list.length ? (
              <button className="more" onClick={() => more(limit + 24)}>
                نمایش بیشتر <Plus size={17} />
              </button>
            ) : (
              page === "home" &&
              !active && (
                <button className="more" onClick={() => nav("all")}>
                  همهٔ غذاهای اصلی <ChevronLeft size={17} />
                </button>
              )
            )}
          </section>
        )}
      </main>
      <dialog
        ref={dialog}
        onCancel={(e) => {
          e.preventDefault();
          view(null);
        }}
        onClick={(e) => {
          if (e.target === dialog.current) view(null);
        }}
        aria-label={detail?.name}
      >
        {detail && (
          <div className="detail">
            <div className="cover">
              <img src={detail.pic} alt={detail.name} />
              {heart(detail)}
              <button
                className="close"
                onClick={() => view(null)}
                aria-label="بستن"
              >
                <X size={21} />
              </button>
            </div>
            <div className="body">
              <h2>{detail.name}</h2>
              <div className="meta">
                {!!detail.prep && (
                  <span>آماده‌سازی {fa(detail.prep)} دقیقه</span>
                )}
                {!!detail.cook && <span>پخت {fa(detail.cook)} دقیقه</span>}
                {!!detail.serves && <span>{fa(detail.serves)} نفر</span>}
              </div>
              {[
                [0, picks.length ? "مواد لازم که کم داری" : "مواد لازم"],
                [1, "موادی که داری"],
                [2, "مواد پایه"],
                [3, "اختیاری"],
              ].map(([g, label]) => {
                const a = detail.items.filter(
                  (x) =>
                    (picks.includes(x.i) ? 1 : x.tag ? x.tag + 1 : 0) === g,
                );
                return a.length ? (
                  <section key={g}>
                    <h3>{label}</h3>
                    {a.map(({ i, label, amount }, j) => (
                      <div className="item" key={j}>
                        <div>
                          {g === 1 && <Check size={16} />} {label}
                          {sub[keys[i]] && (
                            <small>
                              جایگزین پیشنهادی — {sub[keys[i]].join(" یا ")}
                            </small>
                          )}
                        </div>
                        <span>{fa(amount || "")}</span>
                      </div>
                    ))}
                  </section>
                ) : null;
              })}
            </div>
          </div>
        )}
      </dialog>
      {toast && <aside role="status">{toast}</aside>}
    </>
  );
}
createRoot(document.getElementById("root")).render(<App />);
if ("serviceWorker" in navigator && location.protocol !== "file:") {
  const sw = navigator.serviceWorker;
  // The first page can finish loading its photos before a newly installed worker takes control.
  if (!sw.controller)
    sw.addEventListener(
      "controllerchange",
      () => {
        for (const img of document.images)
          if (img.complete && img.naturalWidth) fetch(img.src).catch(() => {});
      },
      { once: true },
    );
  sw.register(new URL("sw.js", document.baseURI), {
    updateViaCache: "none",
  }).catch(() => {});
}
