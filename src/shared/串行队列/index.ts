// 进程内按键串行化：同键任务严格 FIFO，跨键互不阻塞
// 用途：把「读快照 → await → 写绝对值」的竞态临界区收敛到同一键内排队执行。
// 锁获取顺序约定（防死锁）：army → player → coalition / global / region，禁止反序嵌套。

const 队尾 = new Map<string, Promise<void>>();

/**
 * 同键任务串行执行：后提交者等待先提交者落定后再运行，不同键互不影响。
 * 异常原样向调用方传播，不会打断同键后续任务的排队（尾链吞掉前驱异常）。
 * 任务落定且同键无后续排队者时清理 Map 条目，防止键集合无限增长。
 */
export function 串行执行<T>(键: string, 任务: () => Promise<T>): Promise<T> {
    const 前驱 = 队尾.get(键) ?? Promise.resolve();
    const 结果 = 前驱.then(任务);
    const 新尾 = 结果.then(
        () => {},
        () => {},
    );
    队尾.set(键, 新尾);
    void 新尾.then(() => {
        if (队尾.get(键) === 新尾) {
            队尾.delete(键);
        }
    });
    return 结果;
}

// 统一键格式：`维度:标识`，竞争双方必须经由同一构造器拿到同一键
export const 玩家键 = (uid: string): string => `player:${uid}`;
export const 联军键 = (联军编号: string): string => `coalition:${联军编号}`;
export const 军队键 = (军队编号: number): string => `army:${军队编号}`;
export const 地区键 = (地区编号: string): string => `region:${地区编号}`;
export const 全球数据键 = (): string => "global:global";
