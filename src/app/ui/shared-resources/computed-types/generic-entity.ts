export type DeepestPaths<T, Path extends PropertyKey[] = []> = T extends string | boolean | number | Array<any>
	? Path
	: {
			[K in keyof T]: DeepestPaths<T[K], [...Path, K]>;
	  }[keyof T];

export type ExcludedArrayPathFrom<T, Key extends PropertyKey, Path extends PropertyKey[] = []> = T extends
	| string
	| number
	| boolean
	? Path
	: {
			[K in keyof T]: K extends Key
				? T[K] extends Array<any> | string | number | boolean | any
					? never
					: ExcludedArrayPathFrom<T[K], Key, [...Path, K]>
				: ExcludedArrayPathFrom<T[K], Key, [...Path, K]>;
	  }[keyof T];
