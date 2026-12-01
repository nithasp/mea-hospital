import { BehaviorSubject, EMPTY, Observable, of, shareReplay } from "rxjs";
import { map } from "rxjs/operators";

import { HttpParams } from "@angular/common/http";
import { Injectable } from "@angular/core";
import { APP_SETTINGS } from "@shared/constants/app-settings";
import { MasterDataEnum } from "@shared/enums/master-data.enum";
import { setFilter } from "@shared/functions/form.functions";
import { IBase, IEntity, IMasterCache, IPageableData, IRecordCount } from "@shared/models/interfaces/base/IBase";
import { IBaseV2 } from "@shared/models/interfaces/base/IBaseV2";
import { ICustomFilters } from "@shared/models/interfaces/base/IFilters";
import { IMasterData } from "@shared/models/interfaces/base/IMasterData";
import { IAddressEntity } from "@shared/models/interfaces/http/IAddress";
import { BaseHttpService } from "@shared/services/global-services/base/base-http.service";

import { BaseGatewayHttpService } from "../base/base-gateway-http.service";

@Injectable({ providedIn: "root" })
export class MasterDataService {
	baseUrl: string;
	apiPrefix: string;

	masterCache$ = new BehaviorSubject<IMasterCache>({} as IMasterCache);
	countryCache$: Observable<IPageableData<IEntity>>;

	private cacheSize = 1;

	constructor(private baseHttpService: BaseHttpService, private baseGatewayHttpService: BaseGatewayHttpService) {
		this.baseUrl = APP_SETTINGS.api_url;
		this.apiPrefix = APP_SETTINGS.api_prefix;
	}

	getMasterTypes(
		type: MasterDataEnum,
		includedKeys: Array<IMasterData["label"]> | "all" = "all",
		filters: ICustomFilters = {},
		isForceCall = false,
    excludeKeys: Array<IMasterData["label"]> = []
	): Observable<IPageableData<IMasterData>> {
		/* filterData function will return particular data which satisfy includedKeys this will return eg :
    for selected address type you can share
    includedKeys : [AddressTypeEnum.HEADQUARTER, AddressTypeEnum.BILLING, AddressTypeEnum.MAILING, AddressTypeEnum.OTHER]
    So , and you will get only types which has above includedKeys
    */

		const filterData = (data: IPageableData<IMasterData>, included: Array<IMasterData["label"]> | "all", excluded: Array<IMasterData["label"]>) => {
			const { items, ...pagination } = data;
			const modifiedItems = items.filter(item => 
			(included === "all" || included.includes(item.label)) && 
			!excluded.includes(item.label)
		);
			return { items: modifiedItems, ...pagination };
		};

		const currentCacheValue = this.masterCache$.value as IMasterCache;
		if (currentCacheValue.hasOwnProperty(type) && !isForceCall) {
			// this condition is used to response of data from cached data based on includedKeys
			return includedKeys === "all"
				? of(currentCacheValue[type])
				: of(filterData(currentCacheValue[type], includedKeys, excludeKeys));
		}
		return this.baseHttpService.get<IBase<IPageableData<IMasterData>>>(type, setFilter(filters), false).pipe(
			map(response => {
				currentCacheValue[type] = response.data;
				this.masterCache$.next(currentCacheValue);
				return includedKeys === "all" ? response.data : filterData(response.data, includedKeys, excludeKeys);
			})
		);
	}

	getSubDistrictsByDistrictId(districtId: string, filters: ICustomFilters = {}): Observable<IPageableData<IEntity>> {
		if (!districtId) {
			return EMPTY;
		}
		return this.baseHttpService
			.get<IBase<IPageableData<IEntity>>>(`districts/${districtId}/sub-districts`, setFilter(filters))
			.pipe(map(response => response.data));
	}

	getSubDistricts(filters: ICustomFilters = {}): Observable<IPageableData<IAddressEntity>> {
		return this.baseHttpService
			.get<IBase<IPageableData<IAddressEntity>>>(`sub-districts`, setFilter(filters))
			.pipe(map(response => response.data));
	}

	getDistrictsByProvinceId(provinceId: string, filters: ICustomFilters = {}): Observable<IPageableData<IEntity>> {
		return this.baseHttpService
			.get<IBase<IPageableData<IEntity>>>(`provinces/${provinceId}/districts`, setFilter(filters))
			.pipe(map(response => response.data));
	}

	getDistricts(filters: ICustomFilters = {}): Observable<IPageableData<IAddressEntity>> {
		return this.baseHttpService
			.get<IBase<IPageableData<IAddressEntity>>>(`districts`, setFilter(filters))
			.pipe(map(response => response.data));
	}

	getProvinces(countryId: string, filters: ICustomFilters = {}): Observable<IPageableData<IEntity>> {
		if (!countryId) {
			return EMPTY;
		}
		return this.baseHttpService
			.get<IBase<IPageableData<IEntity>>>(`countries/${countryId}/provinces`, setFilter(filters))
			.pipe(map(response => response.data));
	}

	getSubDistrictByPostalCode(filters: ICustomFilters = {}): Observable<IPageableData<IAddressEntity>> {
		return this.baseHttpService
			.get<IBase<IPageableData<IAddressEntity>>>(`sub-districts`, setFilter(filters))
			.pipe(map(response => response.data));
	}

	getDistrictByPostalCode(filters: ICustomFilters = {}): Observable<IPageableData<IAddressEntity>> {
		return this.baseHttpService
			.get<IBase<IPageableData<IAddressEntity>>>(`districts`, setFilter(filters))
			.pipe(map(response => response.data));
	}

	getCountries(): Observable<IPageableData<IEntity>> {
		if (!this.countryCache$) {
			this.countryCache$ = this.baseHttpService.get<IBase<IPageableData<IEntity>>>(`countries`).pipe(
				map(response => response.data),
				shareReplay(this.cacheSize)
			);
		}
		return this.countryCache$;
	}

	getFacilityResourceCount(filters: ICustomFilters = {}): Observable<number> {
		return this.baseHttpService
			.get<IBase<IRecordCount>>(`mso-facility-resource-count`, setFilter(filters))
			.pipe(map(response => response.data?.count || 0));
	}

	uploadFile<T>(endPoint: string, data: FormData, appendTimezone?: boolean): Observable<T> {
		const params = new HttpParams().append("uploadLogo", "true");
		return this.baseHttpService
			.uploadFile<T>(endPoint, data, params, appendTimezone)
			.pipe(map(response => response.data));
	}

	uploadFileV2<T>(endPoint: string, data: FormData, appendTimezone?: boolean): Observable<T> {
		const params = new HttpParams().append("uploadLogo", "true");
		return this.baseGatewayHttpService
			.uploadFile<T>(endPoint, data, params, appendTimezone)
			.pipe(map(response => response.data));
	}

	getDocuments(mimeType: string, endpoint: string, filter: ICustomFilters = {}): Observable<Blob> {
		return this.baseHttpService.getDocument(mimeType, `${endpoint}`, setFilter(filter));
	}

	getDocumentV2(mimeType: string, endpoint: string, filter: ICustomFilters = {}): Observable<Blob> {
		return this.baseGatewayHttpService.getDocument(mimeType, `${endpoint}`, setFilter(filter));
	}

	deleteDocumentV2(itemID: string, endpoint: string): Observable<IBaseV2<string>> {
		return this.baseGatewayHttpService
			.delete<IBaseV2<string>>(`${endpoint}/${itemID}`, {})
			.pipe(map(response => response));
	}
}
