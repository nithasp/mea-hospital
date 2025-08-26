import { Observable } from "rxjs";

import { DeepestPaths } from "@ui/shared-resources/computed-types/generic-entity";

export class AutoCompleteData<T> {
	recordCount: number;
	items: Array<AutoCompleteOption<T>>;
}

export class AutoCompleteOption<T> {
	id: string | number | boolean | any;
	value: string | number | boolean;
	thaiValue?: string | number | boolean;
	displayValue$?: Observable<string>;
	disabled?: boolean;
	data: T;
	label?: string | number | boolean | any;

	static mapData<T = any>(
		data: T,
		idKey: DeepestPaths<T>,
		valueKey: DeepestPaths<T>,
		thaiValueKey?: DeepestPaths<T>
	): AutoCompleteOption<T> {
		const getValue = (path: string[]) => {
			let value = "";
			path.forEach((key, i) => {
				if (i === 0) {
					// @ts-ignore
					value = data[key];
				} else {
					// @ts-ignore
					value = value && value[key];
				}
			});
			return value;
		};

		const idKeyPath = idKey ? (idKey as string[]) : [];
		const valueKeyPath = valueKey ? (valueKey as string[]) : [];
		const thaiValueKeyPath = thaiValueKey ? (thaiValueKey as string[]) : valueKeyPath;
		const idValue = getValue(idKeyPath);
		const value = getValue(valueKeyPath);
		const thaiValue = getValue(thaiValueKeyPath);

		const optionData = new AutoCompleteOption<T>();
		optionData.id = idValue;
		optionData.value = value;
		optionData.thaiValue = thaiValue;
		optionData.data = data;
		return optionData;
	}
}
