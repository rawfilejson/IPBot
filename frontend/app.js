const GREETING = "👋 Hi! I'm **IPBot**, your assistant for the Polytechnic Institute of Bragança (IPB). Ask me about academic dates, regulations, tuition, scholarships, services, the schools or your class timetable — in any language. How can I help?";
const STORE = "ipbot_state_v4";
const LEGACY_STORE = "ipbot_state_v3";
const AVATAR = "/assets/ipb_icon.png";
const HISTORY_TURNS = 16;

const STARTERS = [
    "Quando começa o 2.º semestre?",
    "How much is tuition for international students?",
    "Horário de Engenharia Informática, 2.º ano",
    "How do I apply for a scholarship?"
];

const ICONS = {
    plus: '<line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>',
    send: '<path d="M12 19V5"/><path d="m5 12 7-7 7 7"/>',
    stop: '<rect x="6" y="6" width="12" height="12" rx="2"/>',
    copy: '<rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>',
    refresh: '<path d="M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8"/><path d="M21 3v5h-5"/><path d="M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16"/><path d="M8 16H3v5"/>',
    pin: '<path d="M12 17v5"/><path d="M9 10.8a2 2 0 0 1-1.1 1.8l-1.8.9A2 2 0 0 0 5 15.2V16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-.8a2 2 0 0 0-1.1-1.8l-1.8-.9A2 2 0 0 1 15 10.8V7a1 1 0 0 1 1-1 2 2 0 0 0 0-4H8a2 2 0 0 0 0 4 1 1 0 0 1 1 1z"/>',
    trash: '<path d="M3 6h18"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>',
    dots: '<circle cx="12" cy="12" r="1"/><circle cx="19" cy="12" r="1"/><circle cx="5" cy="12" r="1"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2"/><path d="M12 20v2"/><path d="m4.9 4.9 1.4 1.4"/><path d="m17.7 17.7 1.4 1.4"/><path d="M2 12h2"/><path d="M20 12h2"/><path d="m6.3 17.7-1.4 1.4"/><path d="m19.1 4.9-1.4 1.4"/>',
    moon: '<path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/>',
    folder: '<path d="M20 20a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.69-.9L9.6 3.9A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2Z"/>',
    folderPlus: '<path d="M20 20a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.69-.9L9.6 3.9A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2Z"/><line x1="12" y1="10" x2="12" y2="16"/><line x1="9" y1="13" x2="15" y2="13"/>',
    chevR: '<path d="m9 18 6-6-6-6"/>',
    chevD: '<path d="m6 9 6 6 6-6"/>',
    chevL: '<path d="m15 18-6-6 6-6"/>',
    menu: '<line x1="4" x2="20" y1="6" y2="6"/><line x1="4" x2="20" y1="12" y2="12"/><line x1="4" x2="20" y1="18" y2="18"/>',
    edit: '<path d="M12 20h9"/><path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z"/>',
    info: '<circle cx="12" cy="12" r="10"/><path d="M12 16v-4"/><path d="M12 8h.01"/>',
    paperclip: '<path d="m21.44 11.05-9.19 9.19a6 6 0 0 1-8.49-8.49l8.57-8.57A4 4 0 1 1 18 8.84l-8.59 8.57a2 2 0 0 1-2.83-2.83l8.49-8.48"/>',
    x: '<path d="M18 6 6 18"/><path d="m6 6 12 12"/>',
    mapPin: '<path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/>',
    check: '<path d="M20 6 9 17l-5-5"/>',
    down: '<path d="M12 5v14"/><path d="m19 12-7 7-7-7"/>'
};

function ic(n, s = 18) {
    return `<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${ICONS[n] || ""}</svg>`;
}

let state = {
    conversations: {},
    folders: {},
    current: null,
    counter: 0,
    theme: "light",
    sidebarW: 272,
    collapsed: false
};
let inputHistory = [],
    histIndex = -1,
    sending = false,
    editing = null,
    filter = "",
    inflight = null,
    openMenuEl = null;
const input = document.getElementById("input");
let attached = null;

function escapeHtml(s) {
    const d = document.createElement("div");
    d.textContent = s == null ? "" : s;
    return d.innerHTML;
}

function uid(prefix) {
    state.counter = (state.counter || 0) + 1;
    return prefix + state.counter + "_" + Date.now().toString(36);
}

// conversation tree
// every message is a node with one parent and any number of children. the
// conversation on screen is the path from the root down to `leaf`; editing a
// message or regenerating an answer adds a sibling instead of overwriting, so
// nothing you have already been told ever disappears.
function pathOf(chat) {
    const out = [];
    let id = chat.leaf;
    while (id && chat.nodes[id]) {
        out.push(chat.nodes[id]);
        id = chat.nodes[id].parent;
    }
    return out.reverse();
}

function siblingsOf(chat, node) {
    if (!node.parent) return [chat.root];
    const parent = chat.nodes[node.parent];
    return parent ? parent.children : [node.id];
}

function deepestLeaf(chat, id) {
    let cur = id;
    let guard = 0;
    while (chat.nodes[cur] && chat.nodes[cur].children.length && guard++ < 500) {
        const kids = chat.nodes[cur].children;
        cur = kids[kids.length - 1];
    }
    return cur;
}

function addNode(chat, role, content, extra) {
    const node = Object.assign({
        id: uid("n"),
        role,
        content,
        sources: [],
        doc: null,
        docText: "",
        parent: chat.leaf || null,
        children: []
    }, extra || {});
    chat.nodes[node.id] = node;
    if (node.parent && chat.nodes[node.parent]) chat.nodes[node.parent].children.push(node.id);
    else chat.root = node.id;
    chat.leaf = node.id;
    return node;
}

// a new version of an existing message, parked next to it rather than on top of it
function forkNode(chat, nodeId, content) {
    const old = chat.nodes[nodeId];
    const node = {
        id: uid("n"),
        role: old.role,
        content,
        sources: [],
        doc: old.doc,
        docText: old.docText,
        parent: old.parent,
        children: []
    };
    chat.nodes[node.id] = node;
    if (node.parent && chat.nodes[node.parent]) chat.nodes[node.parent].children.push(node.id);
    else chat.root = node.id;
    chat.leaf = node.id;
    return node;
}

function blankChat(title) {
    const chat = {
        id: uid("c"),
        title: title || "New chat",
        pinned: false,
        nodes: {},
        root: null,
        leaf: null
    };
    addNode(chat, "assistant", GREETING);
    return chat;
}

// v3 stored a flat array. replay it as a straight line so old chats survive.
function migrate(chat) {
    if (chat.nodes) return chat;
    chat.nodes = {};
    chat.root = null;
    chat.leaf = null;
    for (const m of chat.messages || []) {
        addNode(chat, m.role === "assistant" ? "assistant" : "user", m.content, {
            sources: m.sources || [],
            doc: m.doc || null,
            docText: m.docText || ""
        });
    }
    delete chat.messages;
    if (!chat.root) addNode(chat, "assistant", GREETING);
    return chat;
}

// persistence
function load() {
    let raw = null;
    try {
        raw = localStorage.getItem(STORE) || localStorage.getItem(LEGACY_STORE);
    } catch (e) {}
    if (raw) {
        try {
            state = Object.assign(state, JSON.parse(raw));
        } catch (e) {}
    }
    if (!state.folders) state.folders = {};
    if (!state.conversations) state.conversations = {};
    for (const id of Object.keys(state.conversations)) {
        const chat = state.conversations[id];
        if (!chat || typeof chat !== "object") delete state.conversations[id];
        else migrate(chat);
    }
    if (!Object.keys(state.conversations).length) newChat(false);
    if (!state.current || !state.conversations[state.current]) state.current = Object.keys(state.conversations)[0];
    rebuildInputHistory();
}

function rebuildInputHistory() {
    inputHistory = [];
    for (const chat of Object.values(state.conversations))
        for (const node of Object.values(chat.nodes || {}))
            if (node.role === "user") inputHistory.push(node.content);
    histIndex = -1;
}

function save() {
    try {
        localStorage.setItem(STORE, JSON.stringify(state));
    } catch (e) {
        // the quota is gone, almost always because of old conversations. say so
        // instead of dropping the write on the floor and looking like it worked.
        toast("Storage is full — delete some chats to keep saving.");
    }
}

function toast(text) {
    let el = document.getElementById("toast");
    if (!el) {
        el = document.createElement("div");
        el.id = "toast";
        el.className = "toast";
        document.body.appendChild(el);
    }
    el.textContent = text;
    el.classList.add("show");
    clearTimeout(el._t);
    el._t = setTimeout(() => el.classList.remove("show"), 3200);
}

// folders
function chatFolder(id) {
    for (const f of Object.values(state.folders))
        if (f.chats.includes(id)) return f;
    return null;
}

function removeFromFolders(id) {
    for (const fid of Object.keys(state.folders)) {
        state.folders[fid].chats = state.folders[fid].chats.filter(c => c !== id);
        if (!state.folders[fid].chats.length) delete state.folders[fid];
    }
}

function addToFolder(id, fid) {
    removeFromFolders(id);
    if (state.folders[fid] && !state.folders[fid].chats.includes(id)) state.folders[fid].chats.push(id);
}

function newFolder() {
    newFolderWith(state.current);
}

function newFolderWith(chatId) {
    const fid = uid("f");
    removeFromFolders(chatId);
    state.folders[fid] = {
        id: fid,
        name: "New folder",
        expanded: true,
        chats: [chatId]
    };
    save();
    renderSidebar();
}

function dropChatOnChat(dragged, target) {
    if (dragged === target) return;
    const tf = chatFolder(target);
    if (tf) {
        addToFolder(dragged, tf.id);
    } else {
        removeFromFolders(dragged);
        const fid = uid("f");
        state.folders[fid] = {
            id: fid,
            name: "New folder",
            expanded: true,
            chats: [target, dragged]
        };
    }
    save();
    renderSidebar();
}

// chats
function newChat(doSave = true) {
    for (const id of Object.keys(state.conversations)) {
        const chat = state.conversations[id];
        if (!chatFolder(id) && pathOf(chat).length <= 1) delete state.conversations[id];
    }
    const chat = blankChat();
    state.conversations[chat.id] = chat;
    state.current = chat.id;
    editing = null;
    if (doSave) {
        save();
        renderAll();
        collapseMobile();
        focusInput();
    }
}

function deleteChat(id) {
    removeFromFolders(id);
    delete state.conversations[id];
    if (!Object.keys(state.conversations).length) newChat(false);
    else if (state.current === id) state.current = Object.keys(state.conversations)[0];
    save();
    renderAll();
}

function deleteFolder(fid) {
    const f = state.folders[fid];
    if (!f) return;
    for (const cid of f.chats.slice()) delete state.conversations[cid];
    delete state.folders[fid];
    if (!Object.keys(state.conversations).length) newChat(false);
    else if (!state.conversations[state.current]) state.current = Object.keys(state.conversations)[0];
    save();
    renderAll();
}

function selectChat(id) {
    state.current = id;
    editing = null;
    save();
    renderAll();
    collapseMobile();
    focusInput();
}

function pinChat(id) {
    const c = state.conversations[id];
    c.pinned = !c.pinned;
    save();
    renderSidebar();
}

function renameChat(id, name) {
    state.conversations[id].title = (name || "").trim() || "New chat";
    save();
    renderSidebar();
}

function chatMatches(id) {
    if (!filter) return true;
    const chat = state.conversations[id];
    const needle = filter.toLowerCase();
    if ((chat.title || "").toLowerCase().includes(needle)) return true;
    return Object.values(chat.nodes).some(n => (n.content || "").toLowerCase().includes(needle));
}

// sidebar
function renderSidebar() {
    const list = document.getElementById("chat-list");
    list.innerHTML = "";
    const inFolder = new Set();
    for (const f of Object.values(state.folders))
        for (const c of f.chats) inFolder.add(c);

    for (const fid of Object.keys(state.folders).reverse()) {
        const node = renderFolder(state.folders[fid]);
        if (node) list.appendChild(node);
    }
    const loose = Object.keys(state.conversations).filter(id => !inFolder.has(id) && chatMatches(id));
    const pinned = loose.filter(id => state.conversations[id].pinned).reverse();
    const rest = loose.filter(id => !state.conversations[id].pinned).reverse();
    for (const id of pinned.concat(rest)) list.appendChild(renderChatRow(id));

    if (filter && !list.children.length) {
        const empty = document.createElement("div");
        empty.className = "no-results";
        empty.textContent = "No chats match that.";
        list.appendChild(empty);
    }
}

function renderFolder(f) {
    const visible = f.chats.filter(id => state.conversations[id] && chatMatches(id));
    if (filter && !visible.length) return null;

    const wrap = document.createElement("div");
    const head = document.createElement("div");
    head.className = "folder-head";
    const chev = document.createElement("button");
    chev.className = "chev";
    chev.innerHTML = ic(f.expanded ? "chevD" : "chevR", 16);
    chev.onclick = () => {
        f.expanded = !f.expanded;
        save();
        renderSidebar();
    };
    const fic = document.createElement("span");
    fic.className = "ficon";
    fic.innerHTML = ic("folder", 16);
    const name = document.createElement("button");
    name.className = "name";
    name.textContent = f.name;
    name.onclick = () => {
        f.expanded = !f.expanded;
        save();
        renderSidebar();
    };
    name.ondblclick = (e) => {
        e.stopPropagation();
        startRename(name, f.name, v => {
            f.name = v || "Folder";
            save();
            renderSidebar();
        });
    };
    const dots = document.createElement("button");
    dots.className = "rowbtn";
    dots.innerHTML = ic("dots", 18);
    dots.onclick = (e) => {
        e.stopPropagation();
        openFolderMenu(f, head);
    };
    head.append(chev, fic, name, dots);
    head.ondragover = (e) => {
        e.preventDefault();
        head.classList.add("drop-target");
    };
    head.ondragleave = () => head.classList.remove("drop-target");
    head.ondrop = (e) => {
        e.preventDefault();
        head.classList.remove("drop-target");
        const id = e.dataTransfer.getData("chatId");
        if (id) {
            addToFolder(id, f.id);
            f.expanded = true;
            save();
            renderSidebar();
        }
    };
    wrap.appendChild(head);
    if (f.expanded || filter) {
        const fc = document.createElement("div");
        fc.className = "folder-chats";
        for (const id of visible.slice().reverse()) fc.appendChild(renderChatRow(id));
        wrap.appendChild(fc);
    }
    return wrap;
}

function renderChatRow(id) {
    const c = state.conversations[id];
    const row = document.createElement("div");
    row.className = "row chat-row" + (id === state.current ? " active" : "");
    row.draggable = true;
    const name = document.createElement("button");
    name.className = "name";
    name.textContent = c.title || "New chat";
    name.onclick = () => selectChat(id);
    name.ondblclick = (e) => {
        e.stopPropagation();
        startRename(name, c.title, v => renameChat(id, v));
    };
    const pin = document.createElement("button");
    pin.className = "rowbtn" + (c.pinned ? " pinned" : "");
    pin.title = c.pinned ? "Unpin" : "Pin";
    pin.innerHTML = ic("pin", 15);
    pin.onclick = (e) => {
        e.stopPropagation();
        pinChat(id);
    };
    const dots = document.createElement("button");
    dots.className = "rowbtn";
    dots.innerHTML = ic("dots", 18);
    dots.onclick = (e) => {
        e.stopPropagation();
        openChatMenu(id, row);
    };
    row.append(name, pin, dots);
    row.ondragstart = (e) => {
        e.dataTransfer.setData("chatId", id);
        e.dataTransfer.effectAllowed = "move";
    };
    row.ondragover = (e) => {
        e.preventDefault();
        row.classList.add("drop-target");
    };
    row.ondragleave = () => row.classList.remove("drop-target");
    row.ondrop = (e) => {
        e.preventDefault();
        row.classList.remove("drop-target");
        const d = e.dataTransfer.getData("chatId");
        if (d) dropChatOnChat(d, id);
    };

    // while searching, show the line that matched so the hit is explainable
    const snippet = filter && snippetFor(c, filter);
    if (!snippet) return row;
    const hit = document.createElement("div");
    hit.className = "chat-hit";
    const text = document.createElement("div");
    text.className = "chat-snippet";
    text.innerHTML = snippet;
    text.onclick = () => selectChat(id);
    hit.append(row, text);
    return hit;
}

function snippetFor(chat, needle) {
    const low = needle.toLowerCase();
    for (const node of Object.values(chat.nodes)) {
        const body = node.content || "";
        if (body === GREETING) continue;
        const at = body.toLowerCase().indexOf(low);
        if (at < 0) continue;
        const from = Math.max(0, at - 28);
        const head = body.slice(from, at);
        const mid = body.substr(at, needle.length);
        const tail = body.slice(at + needle.length, at + needle.length + 60);
        return '<b>' + (node.role === "user" ? "You" : "IPBot") + '</b> ' +
            (from ? "…" : "") + escapeHtml(head) +
            "<mark>" + escapeHtml(mid) + "</mark>" +
            escapeHtml(tail) + "…";
    }
    return null;
}

// menus
function openChatMenu(id, anchor) {
    closeMenu();
    const c = state.conversations[id];
    const menu = document.createElement("div");
    menu.className = "menu";
    menu.append(mbtn(ic("edit", 16) + "Rename", () => {
        closeMenu();
        startRename(anchor.querySelector(".name"), c.title, v => renameChat(id, v));
    }));
    menu.append(mbtn(ic("pin", 16) + (c.pinned ? "Unpin" : "Pin chat"), () => {
        pinChat(id);
        closeMenu();
    }));
    const here = chatFolder(id);
    menu.append(mbtn(ic("folderPlus", 16) + "New folder with this", () => {
        closeMenu();
        newFolderWith(id);
    }));
    for (const fid of Object.keys(state.folders)) {
        if (here && here.id === fid) continue;
        menu.append(mbtn(ic("folder", 16) + "Move to " + escapeHtml(state.folders[fid].name || "folder"), () => {
            addToFolder(id, fid);
            save();
            renderSidebar();
            closeMenu();
        }));
    }
    if (here) menu.append(mbtn(ic("folder", 16) + "Remove from folder", () => {
        removeFromFolders(id);
        save();
        renderSidebar();
        closeMenu();
    }));
    menu.append(mbtn(ic("copy", 16) + "Export as Markdown", () => {
        closeMenu();
        exportChat(id);
    }));
    menu.append(mbtn(ic("trash", 16) + "Delete chat", () => {
        deleteChat(id);
        closeMenu();
    }, true));
    positionMenu(menu, anchor);
}

function openFolderMenu(f, anchor) {
    closeMenu();
    const menu = document.createElement("div");
    menu.className = "menu";
    menu.append(mbtn(ic("edit", 16) + "Rename folder", () => {
        closeMenu();
        startRename(anchor.querySelector(".name"), f.name, v => {
            f.name = v || "Folder";
            save();
            renderSidebar();
        });
    }));
    menu.append(mbtn(ic("trash", 16) + "Delete folder & chats", () => {
        deleteFolder(f.id);
        closeMenu();
    }, true));
    positionMenu(menu, anchor);
}

function mbtn(html, onClick, danger) {
    const b = document.createElement("button");
    if (danger) b.className = "danger";
    b.innerHTML = html;
    b.onclick = onClick;
    return b;
}

function positionMenu(menu, anchor) {
    document.body.appendChild(menu);
    const r = anchor.getBoundingClientRect();
    const mw = menu.offsetWidth,
        mh = menu.offsetHeight;
    let left = Math.max(8, Math.min(r.right - mw, window.innerWidth - mw - 8));
    let top = r.bottom + 4;
    if (top + mh > window.innerHeight - 8) top = Math.max(8, r.top - mh - 4);
    menu.style.left = left + "px";
    menu.style.top = top + "px";
    openMenuEl = menu;
}

function closeMenu() {
    if (openMenuEl) {
        openMenuEl.remove();
        openMenuEl = null;
    }
}
document.addEventListener("click", (e) => {
    if (openMenuEl && !openMenuEl.contains(e.target)) closeMenu();
}, true);

// rename
function startRename(nameEl, current, onSave) {
    const inp = document.createElement("input");
    inp.className = "rename-input";
    inp.value = current || "";
    nameEl.parentNode.replaceChild(inp, nameEl);
    inp.focus();
    inp.select();
    let done = false;
    const finish = (commit) => {
        if (done) return;
        done = true;
        if (commit) onSave(inp.value.trim());
        else renderSidebar();
    };
    inp.onkeydown = (e) => {
        if (e.key === "Enter") finish(true);
        else if (e.key === "Escape") finish(false);
    };
    inp.onblur = () => finish(true);
}

// messages
if (window.DOMPurify) DOMPurify.addHook("afterSanitizeAttributes", (n) => {
    if (n.tagName === "A") {
        n.setAttribute("target", "_blank");
        n.setAttribute("rel", "noopener noreferrer");
    }
});

function mdToHtml(t) {
    // if either library failed to load, show the text as text. returning it raw
    // would hand unsanitised markup straight to innerHTML below.
    if (!window.marked || !window.DOMPurify) return escapeHtml(t);
    try {
        return DOMPurify.sanitize(marked.parse(t));
    } catch (e) {
        return escapeHtml(t);
    }
}

function enhanceBubble(bubble, col) {
    const places = [];
    bubble.querySelectorAll("a").forEach(a => {
        const href = a.getAttribute("href") || "";
        if (/google\.[a-z.]+\/maps|maps\.google|maps\.apple/.test(href)) {
            let q = "";
            try {
                const u = new URL(href);
                q = u.searchParams.get("query") || u.searchParams.get("q") || u.searchParams.get("daddr") || "";
            } catch (e) {}
            if (!q) {
                const m = href.match(/(?:query=|[?&]q=)([^&]+)/);
                if (m) try {
                    q = decodeURIComponent(m[1]);
                } catch (e) {
                    q = m[1];
                }
            }
            q = (q || "this location").replace(/\+/g, " ").trim();
            if (places.indexOf(q) < 0) places.push(q);
            a.textContent = "📍 Open in Google Maps";
            a.classList.add("map-link");
        } else if ((a.textContent || "").trim() === href && href.length > 32) {
            try {
                a.textContent = new URL(href).hostname.replace(/^www\./, "") + " ↗";
            } catch (e) {}
        }
    });
    places.forEach(q => col.appendChild(mapCard(q)));
}

const IPB_PLACES = [{
        re: /sa[uú]de|afonso/i,
        lat: 41.8053,
        lon: -6.7592
    },
    {
        re: /mirandela|esact|comunica|administra|turismo/i,
        lat: 41.4906,
        lon: -7.1836
    }
];

function mapCard(query) {
    const card = document.createElement("div");
    card.className = "map-card";
    let lat = 41.7967,
        lon = -6.7656;
    for (const p of IPB_PLACES)
        if (p.re.test(query)) {
            lat = p.lat;
            lon = p.lon;
            break;
        }
    const d = 0.004,
        bbox = (lon - d) + "," + (lat - d) + "," + (lon + d) + "," + (lat + d);
    const frame = document.createElement("iframe");
    frame.className = "map-frame";
    frame.loading = "lazy";
    frame.src = "https://www.openstreetmap.org/export/embed.html?bbox=" + bbox + "&layer=mapnik&marker=" + lat + "," + lon;
    const bar = document.createElement("div");
    bar.className = "map-bar";
    const label = document.createElement("span");
    label.className = "map-place";
    label.innerHTML = ic("mapPin", 15) + "<span>" + escapeHtml(query) + "</span>";
    const open = document.createElement("a");
    open.className = "map-open";
    open.target = "_blank";
    open.rel = "noopener";
    open.href = "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(query);
    open.textContent = "Open ↗";
    bar.append(label, open);
    card.append(frame, bar);
    return card;
}

function renderMessages(keepScroll) {
    const box = document.getElementById("messages");
    box.innerHTML = "";
    const chat = state.conversations[state.current];
    const path = pathOf(chat);
    path.forEach((node, i) => box.appendChild(renderMsg(node, i, path)));

    // switching to a version you never continued makes the thread go short, and
    // that reads as "my messages are gone". say where they actually are.
    const elsewhere = !sending && otherBranchNotice(chat);
    if (elsewhere) box.appendChild(renderBranchNotice(elsewhere));

    if (path.length <= 1 && !sending) box.appendChild(renderStarters());
    if (!keepScroll) scrollBottom();
    else updateScrollButton();
}

// how many messages hang below a node on its own default path
function tailLength(chat, id) {
    let n = 0,
        cur = id,
        guard = 0;
    while (chat.nodes[cur] && chat.nodes[cur].children.length && guard++ < 500) {
        const kids = chat.nodes[cur].children;
        cur = kids[kids.length - 1];
        n++;
    }
    return n;
}

function otherBranchNotice(chat) {
    const path = pathOf(chat);
    for (let i = path.length - 1; i >= 0; i--) {
        const node = path[i];
        const sibs = siblingsOf(chat, node);
        if (sibs.length < 2) continue;

        const mine = tailLength(chat, node.id);
        let best = null;
        sibs.forEach((sid, idx) => {
            if (sid === node.id) return;
            const len = tailLength(chat, sid);
            if (len > mine && (!best || len > best.len)) best = {
                id: sid,
                len,
                version: idx + 1
            };
        });
        if (!best) return null;
        return {
            from: node.id,
            to: best.id,
            extra: best.len - mine,
            version: best.version
        };
    }
    return null;
}

function renderBranchNotice(info) {
    const card = document.createElement("button");
    card.className = "branch-notice";
    card.title = "Open version " + info.version;
    card.innerHTML = ic("chevL", 15) + "<span>" + info.extra +
        " more message" + (info.extra === 1 ? "" : "s") +
        " on version " + info.version + "</span>";
    card.onclick = () => switchBranch(info.to, info.from);
    return card;
}

function renderStarters() {
    const wrap = document.createElement("div");
    wrap.className = "starters";
    for (const text of STARTERS) {
        const b = document.createElement("button");
        b.className = "starter";
        b.textContent = text;
        b.onclick = () => send(text);
        wrap.appendChild(b);
    }
    return wrap;
}

function renderMsg(m, i, path) {
    const chat = state.conversations[state.current];
    const wrap = document.createElement("div");
    wrap.className = "msg " + m.role;
    wrap.dataset.node = m.id;
    if (m.role === "assistant") {
        const av = document.createElement("img");
        av.className = "avatar";
        av.src = AVATAR;
        av.alt = "";
        wrap.appendChild(av);
    }
    const col = document.createElement("div");
    col.className = "col";

    if (editing === m.id) {
        col.appendChild(buildEditor(m));
        wrap.appendChild(col);
        return wrap;
    }

    const bubble = document.createElement("div");
    bubble.className = "bubble";
    if (m.role === "user") bubble.textContent = m.content;
    else bubble.innerHTML = mdToHtml(m.content);
    col.appendChild(bubble);
    if (m.role === "assistant") enhanceBubble(bubble, col);

    if (m.sources && m.sources.length) {
        const sd = document.createElement("div");
        sd.className = "sources";
        for (const s of m.sources) {
            const a = document.createElement("a");
            a.className = "chip";
            a.href = s.url;
            a.target = "_blank";
            a.rel = "noopener";
            a.textContent = s.label;
            sd.appendChild(a);
        }
        col.appendChild(sd);
    }
    if (m.doc) {
        const f = document.createElement("div");
        f.className = "msg-file";
        f.innerHTML = ic("paperclip", 13) + "<span>" + escapeHtml(m.doc.name) + "</span>";
        col.appendChild(f);
    }

    const actions = document.createElement("div");
    actions.className = "actions";

    const sibs = siblingsOf(chat, m);
    if (sibs.length > 1) actions.appendChild(branchNav(chat, m, sibs));

    const copy = document.createElement("button");
    copy.className = "action";
    copy.title = "Copy";
    copy.setAttribute("aria-label", "Copy this message");
    copy.innerHTML = ic("copy", 16);
    copy.onclick = () => copyText(m.content, copy);
    actions.appendChild(copy);

    // index 0 is the canned greeting, there is nothing there worth editing
    if (i > 0 && !sending) {
        const ed = document.createElement("button");
        ed.className = "action";
        ed.title = m.role === "user" ? "Edit and ask again" : "Edit this answer";
        ed.setAttribute("aria-label", ed.title);
        ed.innerHTML = ic("edit", 16);
        ed.onclick = () => startEdit(m.id);
        actions.appendChild(ed);
    }
    if (m.role === "assistant" && i === path.length - 1 && i >= 1 && !sending) {
        const re = document.createElement("button");
        re.className = "action";
        re.title = "Try another answer";
        re.setAttribute("aria-label", "Try another answer");
        re.innerHTML = ic("refresh", 16);
        re.onclick = regenerate;
        actions.appendChild(re);
    }
    col.appendChild(actions);
    wrap.appendChild(col);
    return wrap;
}

function branchNav(chat, node, sibs) {
    const nav = document.createElement("div");
    nav.className = "branches";
    const at = sibs.indexOf(node.id);

    const prev = document.createElement("button");
    prev.className = "branch-btn";
    prev.innerHTML = ic("chevL", 14);
    prev.title = "Previous version";
    prev.setAttribute("aria-label", "Previous version");
    prev.disabled = at <= 0;
    prev.onclick = () => switchBranch(sibs[at - 1], node.id);

    const count = document.createElement("span");
    count.className = "branch-count";
    count.textContent = (at + 1) + "/" + sibs.length;

    const next = document.createElement("button");
    next.className = "branch-btn";
    next.innerHTML = ic("chevR", 14);
    next.title = "Next version";
    next.setAttribute("aria-label", "Next version");
    next.disabled = at >= sibs.length - 1;
    next.onclick = () => switchBranch(sibs[at + 1], node.id);

    nav.append(prev, count, next);
    return nav;
}

function switchBranch(nodeId, fromId) {
    if (!nodeId || sending) return;
    const chat = state.conversations[state.current];
    const scroller = document.getElementById("scroll");

    // where the message you clicked on is sitting right now, so the new version
    // can be put in the same place instead of throwing you to the bottom
    const before = fromId && document.querySelector('.msg[data-node="' + fromId + '"]');
    const anchorTop = before ? before.getBoundingClientRect().top : null;

    chat.leaf = deepestLeaf(chat, nodeId);
    editing = null;
    save();
    renderMessages(true);

    const after = document.querySelector('.msg[data-node="' + nodeId + '"]');
    if (after && anchorTop !== null) {
        scroller.scrollTop += after.getBoundingClientRect().top - anchorTop;
        updateScrollButton();
    }
    if (after) {
        after.classList.add("just-switched");
        setTimeout(() => after.classList.remove("just-switched"), 700);
    }
}

// editing
function startEdit(id) {
    if (sending) return;
    editing = id;
    renderMessages();
}

function cancelEdit() {
    editing = null;
    renderMessages();
}

async function applyEdit(id, value) {
    const chat = state.conversations[state.current];
    const node = chat.nodes[id];
    const text = (value || "").trim();
    editing = null;
    if (!text || text === node.content) {
        renderMessages();
        return;
    }

    // the old wording stays put as a sibling, so the answer it produced is still
    // one click away under the version arrows
    const fresh = forkNode(chat, id, text);
    if (node.role !== "user") {
        save();
        renderMessages();
        return;
    }
    if (chat.title === "New chat") chat.title = text.slice(0, 40);
    save();
    renderSidebar();
    renderMessages();
    await ask();
}

async function sendBack(id, value) {
    const chat = state.conversations[state.current];
    const text = (value || "").trim();
    editing = null;
    if (!text) {
        renderMessages();
        return;
    }
    // the answer stays where it is; the corrected wording goes in underneath as
    // your own message, so IPBot replies to what you wrote
    chat.leaf = id;
    addNode(chat, "user", text);
    save();
    renderSidebar();
    renderMessages();
    await ask();
}

function buildEditor(m) {
    const box = document.createElement("div");
    box.className = "editor" + (m.role === "user" ? " user" : "");

    const area = document.createElement("textarea");
    area.className = "edit-area";
    area.value = m.content;
    area.rows = Math.min(16, m.content.split("\n").length + 2);
    area.setAttribute("aria-label", "Edit this message");

    const row = document.createElement("div");
    row.className = "edit-actions";

    const confirm = document.createElement("button");
    confirm.className = "edit-save";
    confirm.innerHTML = ic("check", 15) + "<span>" + (m.role === "user" ? "Save & resend" : "Save") + "</span>";
    confirm.onclick = () => applyEdit(m.id, area.value);

    const cancel = document.createElement("button");
    cancel.className = "edit-cancel";
    cancel.textContent = "Cancel";
    cancel.onclick = cancelEdit;

    const hint = document.createElement("span");
    hint.className = "edit-hint";
    hint.textContent = "Saves as a new version — the old one stays";

    // fixing what IPBot said and handing it straight back, so the next answer
    // builds on your corrected wording instead of its own
    let back = null;
    if (m.role !== "user") {
        back = document.createElement("button");
        back.className = "edit-back";
        back.innerHTML = ic("send", 15) + "<span>Send back</span>";
        back.title = "Send this corrected text to IPBot as your next message";
        back.onclick = () => sendBack(m.id, area.value);
    }

    area.onkeydown = (e) => {
        if (e.key === "Escape") {
            e.preventDefault();
            cancelEdit();
        } else if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) {
            e.preventDefault();
            applyEdit(m.id, area.value);
        }
    };

    row.append(confirm);
    if (back) row.append(back);
    row.append(cancel, hint);
    box.append(area, row);
    setTimeout(() => {
        area.focus();
        area.setSelectionRange(area.value.length, area.value.length);
        area.style.height = Math.min(area.scrollHeight, 320) + "px";
    }, 0);
    return box;
}

function copyText(text, btn) {
    navigator.clipboard.writeText(text).then(() => {
        if (btn) {
            const o = btn.innerHTML;
            btn.textContent = "✓";
            setTimeout(() => btn.innerHTML = o, 1100);
        }
    }).catch(() => {});
}

// import / export
function download(text, filename, type) {
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([text], {
        type
    }));
    a.download = filename;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 2000);
}

function safeName(s) {
    return (s || "ipbot").replace(/[^\w\-]+/g, "_").replace(/^_+|_+$/g, "").slice(0, 50) || "ipbot";
}

function chatToMarkdown(chat) {
    const lines = ["# " + (chat.title || "IPBot chat"), ""];
    for (const node of pathOf(chat)) {
        lines.push(node.role === "user" ? "## You" : "## IPBot", "", node.content, "");
        if (node.sources && node.sources.length)
            lines.push("Sources: " + node.sources.map(s => `[${s.label}](${s.url})`).join(" · "), "");
    }
    return lines.join("\n");
}

function exportChat(id) {
    const chat = state.conversations[id || state.current];
    download(chatToMarkdown(chat), safeName(chat.title) + ".md", "text/markdown");
}

function exportChats(ids, format) {
    const chats = ids.map(id => state.conversations[id]).filter(Boolean);
    if (!chats.length) return toast("Pick at least one chat first.");

    if (format === "md") {
        if (chats.length === 1) return exportChat(chats[0].id);
        const body = chats.map(chatToMarkdown).join("\n\n---\n\n");
        return download(body, "ipbot_chats.md", "text/markdown");
    }

    // folders come along, but only the ones that still hold an exported chat
    const picked = new Set(ids);
    const folders = {};
    for (const [fid, f] of Object.entries(state.folders)) {
        const kept = f.chats.filter(c => picked.has(c));
        if (kept.length) folders[fid] = Object.assign({}, f, {
            chats: kept
        });
    }
    const payload = {
        app: "ipbot",
        version: 1,
        exported: new Date().toISOString(),
        chats,
        folders
    };
    const name = chats.length === 1 ? safeName(chats[0].title) : "ipbot_chats_" + chats.length;
    download(JSON.stringify(payload, null, 1), name + ".json", "application/json");
}

// every id is reissued on the way in, so importing the same file twice makes
// two copies instead of overwriting whatever happened to share an id
function adoptChat(raw) {
    if (!raw || typeof raw !== "object") return null;
    const chat = {
        id: uid("c"),
        title: String(raw.title || "Imported chat").slice(0, 120),
        pinned: false,
        nodes: {},
        root: null,
        leaf: null
    };
    const node = (role, content, extra, parent) => {
        const n = Object.assign({
            id: uid("n"),
            role: role === "assistant" ? "assistant" : "user",
            content: String(content == null ? "" : content),
            sources: [],
            doc: null,
            docText: "",
            parent: parent || null,
            children: []
        }, extra || {});
        chat.nodes[n.id] = n;
        return n;
    };

    if (raw.nodes && typeof raw.nodes === "object") {
        const map = {};
        for (const old of Object.keys(raw.nodes)) map[old] = uid("n");
        for (const [old, n] of Object.entries(raw.nodes)) {
            if (!n || typeof n !== "object") continue;
            chat.nodes[map[old]] = {
                id: map[old],
                role: n.role === "assistant" ? "assistant" : "user",
                content: String(n.content == null ? "" : n.content),
                sources: Array.isArray(n.sources) ? n.sources : [],
                doc: n.doc || null,
                docText: typeof n.docText === "string" ? n.docText : "",
                parent: n.parent && map[n.parent] ? map[n.parent] : null,
                children: (Array.isArray(n.children) ? n.children : []).map(c => map[c]).filter(Boolean)
            };
        }
        chat.root = raw.root && map[raw.root] ? map[raw.root] : null;
        chat.leaf = raw.leaf && map[raw.leaf] ? map[raw.leaf] : null;
    } else if (Array.isArray(raw.messages)) {
        // an export from the old flat format
        let prev = null;
        for (const m of raw.messages) {
            if (!m || typeof m !== "object") continue;
            const n = node(m.role, m.content, {
                sources: Array.isArray(m.sources) ? m.sources : [],
                doc: m.doc || null,
                docText: typeof m.docText === "string" ? m.docText : ""
            }, prev);
            if (prev) chat.nodes[prev].children.push(n.id);
            else chat.root = n.id;
            prev = n.id;
        }
        chat.leaf = prev;
    }

    if (!chat.root || !chat.nodes[chat.root]) {
        const orphan = Object.values(chat.nodes).find(n => !n.parent);
        if (!orphan) return null;
        chat.root = orphan.id;
    }
    if (!chat.leaf || !chat.nodes[chat.leaf]) chat.leaf = deepestLeaf(chat, chat.root);
    return chat;
}

function importPayload(text) {
    let data;
    try {
        data = JSON.parse(text);
    } catch (e) {
        throw new Error("That file is not valid JSON.");
    }
    const list = Array.isArray(data) ? data : (Array.isArray(data.chats) ? data.chats : null);
    if (!list) throw new Error("That does not look like an IPBot export.");

    let added = 0;
    for (const raw of list) {
        const chat = adoptChat(raw);
        if (!chat) continue;
        state.conversations[chat.id] = chat;
        added++;
    }
    if (!added) throw new Error("No readable chats in that file.");
    save();
    rebuildInputHistory();
    renderSidebar();
    renderPickList();
    return added;
}

async function importFiles(files) {
    let total = 0;
    const problems = [];
    for (const file of files) {
        try {
            total += importPayload(await file.text());
        } catch (e) {
            problems.push(file.name + ": " + e.message);
        }
    }
    if (total) toast(`Imported ${total} chat${total === 1 ? "" : "s"}.`);
    if (problems.length) toast(problems[0]);
}

// the picker
let picked = new Set();
let pickFilter = "";

function openManage() {
    picked = new Set([state.current]);
    pickFilter = "";
    document.getElementById("manage-search").value = "";
    document.getElementById("manage").classList.remove("hidden");
    renderPickList();
}

function pickableIds() {
    const needle = pickFilter.toLowerCase();
    return Object.keys(state.conversations).filter(id => {
        if (!needle) return true;
        const chat = state.conversations[id];
        if ((chat.title || "").toLowerCase().includes(needle)) return true;
        return Object.values(chat.nodes).some(n => (n.content || "").toLowerCase().includes(needle));
    }).reverse();
}

function renderPickList() {
    const list = document.getElementById("pick-list");
    if (!list) return;
    list.innerHTML = "";
    const ids = pickableIds();

    for (const id of ids) {
        const chat = state.conversations[id];
        const row = document.createElement("label");
        row.className = "pick-row";
        const box = document.createElement("input");
        box.type = "checkbox";
        box.checked = picked.has(id);
        box.onchange = () => {
            if (box.checked) picked.add(id);
            else picked.delete(id);
            updatePickMeta();
        };
        const name = document.createElement("span");
        name.className = "pick-name";
        name.textContent = chat.title || "New chat";
        const meta = document.createElement("span");
        meta.className = "pick-meta";
        const turns = Object.values(chat.nodes).filter(n => n.role === "user").length;
        const versions = Object.values(chat.nodes).filter(n => (chat.nodes[n.parent] || {
            children: []
        }).children.length > 1).length;
        meta.textContent = turns + (turns === 1 ? " question" : " questions") + (versions ? " · branched" : "");
        row.append(box, name, meta);
        list.appendChild(row);
    }
    if (!ids.length) {
        const empty = document.createElement("div");
        empty.className = "no-results";
        empty.textContent = "Nothing matches that.";
        list.appendChild(empty);
    }
    updatePickMeta();
}

function updatePickMeta() {
    const ids = pickableIds();
    const n = ids.filter(id => picked.has(id)).length;
    document.getElementById("pick-count").textContent =
        n + " of " + Object.keys(state.conversations).length + " selected";
    const all = document.getElementById("pick-all");
    all.checked = n > 0 && n === ids.length;
    all.indeterminate = n > 0 && n < ids.length;
}

// file upload
async function uploadFile(file) {
    const chip = document.getElementById("attach-chip");
    chip.classList.remove("hidden");
    chip.innerHTML = ic("paperclip", 14) + "<span>Reading " + escapeHtml(file.name) + "…</span>";
    const fd = new FormData();
    fd.append("file", file);
    try {
        const res = await fetch("/api/upload", {
            method: "POST",
            body: fd
        });
        const data = await res.json();
        if (!data.text) {
            showAttachError(data.error || "Could not read this file.");
            return;
        }
        attached = {
            name: data.name,
            text: data.text
        };
    } catch (e) {
        showAttachError("Upload failed.");
        return;
    }
    renderAttachChip();
}

function renderAttachChip() {
    const chip = document.getElementById("attach-chip");
    if (!attached) {
        chip.classList.add("hidden");
        chip.innerHTML = "";
        return;
    }
    chip.classList.remove("hidden");
    chip.innerHTML = ic("paperclip", 14) + "<span>" + escapeHtml(attached.name) + "</span>";
    const x = document.createElement("button");
    x.className = "chip-x";
    x.title = "Remove";
    x.setAttribute("aria-label", "Remove the attached file");
    x.innerHTML = ic("x", 14);
    x.onclick = () => {
        attached = null;
        renderAttachChip();
    };
    chip.appendChild(x);
}

function showAttachError(msg) {
    attached = null;
    const chip = document.getElementById("attach-chip");
    chip.classList.remove("hidden");
    chip.innerHTML = ic("paperclip", 14) + "<span>" + escapeHtml(msg) + "</span>";
    setTimeout(() => {
        if (!attached) renderAttachChip();
    }, 3500);
}

// chat flow
async function send(text) {
    text = (text || "").trim();
    if ((!text && !attached) || sending) return;
    const chat = state.conversations[state.current];
    const doc = attached;
    attached = null;
    renderAttachChip();
    const content = text || ("Please read this file: " + doc.name);
    if (chat.title === "New chat") chat.title = (text || doc.name).slice(0, 40);
    addNode(chat, "user", content, {
        doc: doc ? {
            name: doc.name
        } : null,
        docText: doc ? doc.text : ""
    });
    if (text) {
        inputHistory.push(text);
        histIndex = -1;
    }
    save();
    renderSidebar();
    renderMessages();
    await ask();
}

async function ask() {
    const chatId = state.current;
    const chat = state.conversations[chatId];
    const path = pathOf(chat);
    const last = path[path.length - 1];
    if (!last || last.role !== "user") return;

    setSending(true);
    const box = document.getElementById("messages");
    const t = document.createElement("div");
    t.className = "msg assistant";
    t.innerHTML = '<img class="avatar thinking-avatar" src="' + AVATAR + '" alt=""><div class="col"><div class="thinking-text">Thinking…</div></div>';
    box.appendChild(t);
    scrollBottom();

    // the server keeps only the last 16 turns, so there is no reason to upload
    // an entire conversation on every question
    const history = path.slice(0, -1).slice(-HISTORY_TURNS).map(n => ({
        role: n.role === "assistant" ? "assistant" : "user",
        content: n.content
    }));

    inflight = new AbortController();
    let result;
    try {
        result = await chatAPI(last.content, history, last.docText || "", inflight.signal);
    } catch (e) {
        result = {
            answer: e.name === "AbortError" ? "⏹️ Stopped." : "⚠️ Network error. Please try again.",
            sources: []
        };
    }
    inflight = null;

    // the answer belongs to the branch it was asked on, whatever the user is
    // looking at now
    const target = state.conversations[chatId];
    if (target && target.nodes[last.id]) {
        const node = {
            id: uid("n"),
            role: "assistant",
            content: result.answer,
            sources: result.sources || [],
            doc: null,
            docText: "",
            parent: last.id,
            children: []
        };
        target.nodes[node.id] = node;
        target.nodes[last.id].children.push(node.id);
        if (target.leaf === last.id) target.leaf = node.id;
    }

    setSending(false);
    save();
    if (state.current === chatId) {
        renderMessages();
        focusInput();
    } else {
        renderSidebar();
    }
}

function setSending(on) {
    sending = on;
    const btn = document.getElementById("send");
    btn.innerHTML = ic(on ? "stop" : "send", 18);
    btn.title = on ? "Stop" : "Send";
    btn.setAttribute("aria-label", btn.title);
    btn.classList.toggle("stopping", on);
}

function stopGenerating() {
    if (inflight) inflight.abort();
}

// a second answer to the same question, parked beside the first
async function regenerate() {
    const chat = state.conversations[state.current];
    if (sending) return;
    const path = pathOf(chat);
    const last = path[path.length - 1];
    if (!last || last.role !== "assistant" || !last.parent) return;
    chat.leaf = last.parent;
    save();
    renderMessages();
    await ask();
}

async function chatAPI(message, history, docText, signal) {
    const res = await fetch("/api/chat", {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify({
            message,
            history,
            doc_text: docText || ""
        }),
        signal
    });
    // a 5xx from the Space returns an HTML page, which would blow up in json()
    if (!res.ok) throw new Error("http " + res.status);
    return await res.json();
}

// ui helpers
function setTheme(t) {
    state.theme = t;
    document.documentElement.setAttribute("data-theme", t);
    document.getElementById("theme-toggle").innerHTML = ic(t === "dark" ? "sun" : "moon", 20);
    save();
}

function renderAll() {
    renderSidebar();
    renderMessages();
}

function scrollBottom() {
    const s = document.getElementById("scroll");
    s.scrollTop = s.scrollHeight;
    updateScrollButton();
}

function updateScrollButton() {
    const s = document.getElementById("scroll");
    const btn = document.getElementById("scroll-down");
    const away = s.scrollHeight - s.scrollTop - s.clientHeight > 220;
    btn.classList.toggle("hidden", !away);
}

function focusInput() {
    if (window.innerWidth > 760) try {
        input.focus();
    } catch (e) {}
}

function collapseMobile() {
    if (window.innerWidth <= 760) {
        state.collapsed = true;
        document.getElementById("app").classList.add("collapsed");
    }
}

function autoGrow() {
    input.style.height = "auto";
    input.style.height = Math.min(input.scrollHeight, 170) + "px";
}

function doSend() {
    if (sending) {
        stopGenerating();
        return;
    }
    const v = input.value;
    if (!v.trim() && !attached) return;
    input.value = "";
    autoGrow();
    histIndex = -1;
    send(v);
}

function editLastUserMessage() {
    const chat = state.conversations[state.current];
    const path = pathOf(chat);
    for (let i = path.length - 1; i >= 0; i--)
        if (path[i].role === "user") return startEdit(path[i].id);
}

// inputs
input.addEventListener("input", () => {
    histIndex = -1;
    autoGrow();
});
input.addEventListener("keydown", (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
        e.preventDefault();
        doSend();
    } else if (e.key === "ArrowUp" && e.ctrlKey) {
        e.preventDefault();
        editLastUserMessage();
    } else if (e.key === "ArrowUp" && (input.value === "" || histIndex !== -1)) {
        if (!inputHistory.length) return;
        e.preventDefault();
        histIndex = histIndex === -1 ? inputHistory.length - 1 : Math.max(0, histIndex - 1);
        input.value = inputHistory[histIndex];
        autoGrow();
    } else if (e.key === "ArrowDown" && histIndex !== -1) {
        e.preventDefault();
        if (histIndex < inputHistory.length - 1) {
            histIndex++;
            input.value = inputHistory[histIndex];
        } else {
            histIndex = -1;
            input.value = "";
        }
        autoGrow();
    }
});

const overlayOpen = () => [...document.querySelectorAll(".modal")].some(m => !m.classList.contains("hidden"));

function closeOverlays() {
    for (const m of document.querySelectorAll(".modal")) m.classList.add("hidden");
}

document.addEventListener("keydown", (e) => {
    const a = document.activeElement;
    const typing = a && (a.tagName === "INPUT" || a.tagName === "TEXTAREA" || a.isContentEditable);

    if (e.key === "Escape") {
        if (overlayOpen()) return closeOverlays();
        if (sending) return stopGenerating();
        if (editing !== null) return cancelEdit();
    }
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        const box = document.getElementById("chat-search");
        state.collapsed = false;
        document.getElementById("app").classList.remove("collapsed");
        box.focus();
        box.select();
        return;
    }
    if ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key.toLowerCase() === "o") {
        e.preventDefault();
        return newChat();
    }
    if (typing) return;
    if (e.ctrlKey || e.metaKey || e.altKey || e.key.length !== 1) return;
    if (overlayOpen()) return;
    input.focus();
});

document.addEventListener("click", (e) => {
    if (overlayOpen()) return;
    if (e.target.closest("button, a, input, textarea, select, label, .row, .folder-head, .menu, .chip, .action, .rowbtn, .sidebar")) return;
    if (window.getSelection && String(window.getSelection())) return;
    focusInput();
});

// resize
document.getElementById("resize").onmousedown = (e) => {
    e.preventDefault();
    const sx = e.clientX,
        sw = document.getElementById("sidebar").offsetWidth;
    const mv = (ev) => {
        let w = Math.max(200, Math.min(440, sw + ev.clientX - sx));
        state.sidebarW = w;
        document.documentElement.style.setProperty("--sidebar-w", w + "px");
    };
    const up = () => {
        document.removeEventListener("mousemove", mv);
        document.removeEventListener("mouseup", up);
        save();
    };
    document.addEventListener("mousemove", mv);
    document.addEventListener("mouseup", up);
};

// init
function init() {
    load();
    if (window.innerWidth <= 760) state.collapsed = true;
    document.documentElement.style.setProperty("--sidebar-w", (state.sidebarW || 272) + "px");
    document.getElementById("app").classList.toggle("collapsed", !!state.collapsed);
    setTheme(state.theme || "light");
    setSending(false);
    document.getElementById("attach-btn").innerHTML = ic("paperclip", 18);
    document.getElementById("new-folder").innerHTML = ic("folderPlus", 18);
    document.getElementById("sidebar-toggle").innerHTML = ic("menu", 18);
    document.getElementById("about-btn").innerHTML = ic("info", 18);
    document.getElementById("scroll-down").innerHTML = ic("down", 18);
    document.getElementById("new-chat").innerHTML = ic("plus", 18) + "<span>New Chat</span>";
    renderAll();

    document.getElementById("new-chat").onclick = () => newChat();
    document.getElementById("new-folder").onclick = newFolder;
    document.getElementById("theme-toggle").onclick = () => setTheme(state.theme === "dark" ? "light" : "dark");
    document.getElementById("send").onclick = doSend;
    document.getElementById("attach-btn").onclick = () => document.getElementById("file-input").click();
    document.getElementById("file-input").onchange = (e) => {
        const f = e.target.files[0];
        if (f) uploadFile(f);
        e.target.value = "";
    };
    document.getElementById("sidebar-toggle").onclick = () => {
        state.collapsed = !state.collapsed;
        document.getElementById("app").classList.toggle("collapsed", state.collapsed);
        save();
    };
    document.getElementById("chat-search").oninput = (e) => {
        filter = e.target.value.trim();
        renderSidebar();
    };
    document.getElementById("scroll").onscroll = updateScrollButton;
    document.getElementById("scroll-down").onclick = scrollBottom;

    document.getElementById("pick-all").onchange = (e) => {
        const ids = pickableIds();
        if (e.target.checked) ids.forEach(id => picked.add(id));
        else ids.forEach(id => picked.delete(id));
        renderPickList();
    };
    document.getElementById("manage-search").oninput = (e) => {
        pickFilter = e.target.value.trim();
        renderPickList();
    };
    document.getElementById("export-json").onclick = () => exportChats([...picked], "json");
    document.getElementById("export-md").onclick = () => exportChats([...picked], "md");
    document.getElementById("import-btn").onclick = () => document.getElementById("import-file").click();
    document.getElementById("import-file").onchange = (e) => {
        const files = [...e.target.files];
        e.target.value = "";
        if (files.length) importFiles(files);
    };

    for (const [btn, id] of [
            ["about-btn", "about"],
            ["report-btn", "report"],
            ["shortcuts-btn", "shortcuts"],
            ["manage-btn", "manage"]
        ]) {
        document.getElementById(btn).onclick = () => document.getElementById(id).classList.remove("hidden");
        document.getElementById(id + "-close").onclick = () => document.getElementById(id).classList.add("hidden");
        document.getElementById(id).onclick = (e) => {
            if (e.target.id === id) e.currentTarget.classList.add("hidden");
        };
    }
    // after the loop above, which would otherwise replace this with a plain "show"
    document.getElementById("manage-btn").onclick = openManage;

    document.getElementById("backdrop").onclick = () => {
        state.collapsed = true;
        document.getElementById("app").classList.add("collapsed");
        save();
    };

    const MAIL = "demee.metreveli@gmail.com",
        SUBJ = "IPBot feedback";
    document.getElementById("report-copy").onclick = (e) => {
        navigator.clipboard.writeText(MAIL);
        const b = e.target,
            o = b.textContent;
        b.textContent = "Copied";
        setTimeout(() => b.textContent = o, 1200);
    };
    document.getElementById("report-gmail").href = "https://mail.google.com/mail/?view=cm&fs=1&to=" + MAIL + "&su=" + encodeURIComponent(SUBJ);
    document.getElementById("report-outlook").href = "https://outlook.office.com/mail/deeplink/compose?to=" + MAIL + "&subject=" + encodeURIComponent(SUBJ);
    document.getElementById("report-default").href = "mailto:" + MAIL + "?subject=" + encodeURIComponent(SUBJ);

    focusInput();
}
init();
