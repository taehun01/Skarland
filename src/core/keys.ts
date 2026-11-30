// 객체의 열쇠를 열쇠 타입 그대로 꺼낸다. Object.keys 는 string[] 을 돌려주니 단언을 이 한 곳에만 둔다.

export const keysOf = <K extends string>(o: Partial<Record<K, unknown>>): K[] => Object.keys(o) as K[];
