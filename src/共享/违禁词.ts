import { readFileSync } from "node:fs";
import { resolve } from "node:path";

type Node = {
    next: Map<string, Node>;
    fail: Node | null;
    match: string | null;
};

const build = (words: readonly string[]): Node => {
    const root: Node = {
        next: new Map(),
        fail: null,
        match: null,
    };

    for (const w of words) {
        let p = root;
        for (const ch of w) {
            let nextNode = p.next.get(ch);
            if (!nextNode) {
                nextNode = {
                    next: new Map(),
                    fail: null,
                    match: null,
                };
                p.next.set(ch, nextNode);
            }
            p = nextNode;
        }
        p.match = w;
    }

    const q: Node[] = [];
    let head = 0;

    for (const c of root.next.values()) {
        c.fail = root;
        q.push(c);
    }

    while (head < q.length) {
        const cur = q[head++]!;
        for (const [ch, nx] of cur.next) {
            let f = cur.fail;
            while (f && !f.next.has(ch)) {
                f = f.fail;
            }
            const 失配转移 = f?.next.get(ch);
            nx.fail = 失配转移 ?? root;
            nx.match = nx.match ?? nx.fail.match;
            q.push(nx);
        }
    }

    return root;
};

const IGNORE_CHARS_RE = /[\u200B-\u200D\uFEFF\p{White_Space}\p{P}\p{S}_]+/gu;

const norm = (s: string) => s.normalize("NFKC").toLowerCase().replace(IGNORE_CHARS_RE, "");

const loadWords = (): string[] => {
    const files = [
        resolve(__dirname, "..", "assets", "SensitiveLexicon.json"),
        resolve(process.cwd(), "src/assets/SensitiveLexicon.json"),
    ];

    for (const file of files) {
        try {
            const content = readFileSync(file, "utf8");
            const json = JSON.parse(content) as {
                words?: unknown;
            };

            if (Array.isArray(json.words)) {
                const seen = new Set<string>();
                const words: string[] = [];
                for (const w of json.words) {
                    if (typeof w !== "string") continue;
                    const n = norm(w);
                    if (!n || seen.has(n)) continue;
                    seen.add(n);
                    words.push(n);
                }
                return words;
            }
        } catch {}
    }
    return [];
};

const words = loadWords();
const root = build(words);

export function 检查违禁词(text: string): string | null {
    const s = norm(text);
    if (!s) return null;

    let p = root;
    for (const ch of s) {
        while (p !== root && !p.next.has(ch)) {
            if (!p.fail) {
                p = root;
                break;
            }
            p = p.fail;
        }
        p = p.next.get(ch) ?? root;

        if (p.match !== null) {
            return p.match;
        }
    }
    return null;
}
