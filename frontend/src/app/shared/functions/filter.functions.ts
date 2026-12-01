import { STORAGE_KEY_FILTER } from "@shared/constants/storage-keys";
import { getSessionStorageItem, setSessionStorageItem } from "@shared/functions/storage.functions";
import { IFilterData, ISessionStorageFilterData } from "@shared/models/interfaces/computed/IFilter";

export function setFilterInSessionStorage(origin: string, data: IFilterData, isFilterEmpty: boolean) {
	const filter: ISessionStorageFilterData = { origin, data, isFilterEmpty };
	setSessionStorageItem(STORAGE_KEY_FILTER, JSON.stringify(filter));
}

export function getFilterFromSessionStorage(): ISessionStorageFilterData | null {
	const data = getSessionStorageItem(STORAGE_KEY_FILTER);
	if (!data) {
		return null;
	}

	try {
		return JSON.parse(data);
	} catch (e) {
		return null;
	}
}

export function hasFilterDataInSessionStorage(origin: string): ISessionStorageFilterData | null {
	const data = getFilterFromSessionStorage();
	if (!data) {
		return null;
	}
	const hasOriginData = data && data.origin === origin && !!data.data;
	if (hasOriginData) {
		return data;
	}
	return null;
}
