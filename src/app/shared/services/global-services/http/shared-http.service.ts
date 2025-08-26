import { BehaviorSubject, map, Observable, of } from "rxjs";

import { Injectable } from "@angular/core";
import { isEmptyObj } from "@shared/functions";
import { setFilter } from "@shared/functions/form.functions";
import { IEnumCache } from "@shared/models/interfaces/base/IBase";
import { IBaseV2, IDataV2 } from "@shared/models/interfaces/base/IBaseV2";
import { ICommonFiltersV2 } from "@shared/models/interfaces/base/IFiltersV2";
import { IRoomTypeFilter } from "@shared/models/interfaces/filters/IRoomTypeFilter";
import { IAttachmentV2 } from "@shared/models/interfaces/http/IAttachmentV2";
import { ICorpAccountCode } from "@shared/models/interfaces/http/ICorpAccountCode";
import { IToothAndArea } from "@shared/models/interfaces/http/IDentalTreatment";
import { IEnumData } from "@shared/models/interfaces/http/IEnumData";
import { IMedicalCodeChild } from "@shared/models/interfaces/http/IMedicalCodeChild";
import { IMedicalCodeParent } from "@shared/models/interfaces/http/IMedicalCodeParent";
import { IPriceParameter } from "@shared/models/interfaces/http/IPriceParameter";
import { IRequiredForm } from "@shared/models/interfaces/http/IRequiredForm";
import { IRoomType } from "@shared/models/interfaces/http/IRoomType";
import { ISeverityEnum } from "@shared/models/interfaces/http/ISeverityEnum";
import { ITmt } from "@shared/models/interfaces/http/ITmt";
import { IUnit } from "@shared/models/interfaces/http/IUnit";
import { BaseGatewayHttpService } from "@shared/services/global-services/base/base-gateway-http.service";
import { HttpClient } from "@angular/common/http";
import { ICategory, ISubCategory } from "@shared/models/interfaces/http/ICategory";

@Injectable({ providedIn: "root" })
export class SharedHttpService {
	enumCache$ = new BehaviorSubject<IEnumCache>({} as IEnumCache);

	constructor(private baseGatewayHttpService: BaseGatewayHttpService, private httpService: HttpClient) {}

	getEnumType(filters: any, isForceCall = false): Observable<IBaseV2<Array<IEnumData>>> {
		const { enum_type, search_text, ...otherFilters } = filters;
		const enumType = filters.enum_type;
		const searchTerm = filters.search_text || "";
		const currentCacheValue = this.enumCache$.value as IEnumCache;

		const filterData = (data: IBaseV2<Array<IEnumData>>, searchTerm: string): IBaseV2<Array<IEnumData>> => {
			const filteredItems = data.data.filter(item => item.name.toLowerCase().includes(searchTerm.toLowerCase()));
			return { ...data, data: filteredItems };
		};

		if (!isEmptyObj(otherFilters)) isForceCall = true;

		// Check cache first if no search term and force call is false
		if (currentCacheValue.hasOwnProperty(enumType) && !isForceCall) {
			return searchTerm ? of(filterData(currentCacheValue[enumType], searchTerm)) : of(currentCacheValue[enumType]);
		}

		return this.baseGatewayHttpService.get<IBaseV2<Array<IEnumData>>>(`enum_list`, setFilter(filters)).pipe(
			map(response => {
				if (!searchTerm) {
					currentCacheValue[enumType] = response;
					this.enumCache$.next(currentCacheValue);
				}
				return response;
			})
		);
	}

	getAllMedicalCodeParentList(filters: any): Observable<IDataV2<IMedicalCodeParent>> {
		return this.baseGatewayHttpService
			.get<IBaseV2<IDataV2<IMedicalCodeParent>>>(`medical_code`, setFilter(filters))
			.pipe(map(response => response.data));
	}

	getAllMedicalCodeChildList(filters: any): Observable<IDataV2<IMedicalCodeChild>> {
		return this.baseGatewayHttpService
			.get<IBaseV2<IDataV2<IMedicalCodeChild>>>(`medical_code`, setFilter(filters))
			.pipe(map(response => response.data));
	}

	getUnit(filters: ICommonFiltersV2): Observable<IDataV2<IUnit>> {
		return this.baseGatewayHttpService
			.get<IBaseV2<IDataV2<IUnit>>>(`unit`, setFilter(filters))
			.pipe(map(response => response.data));
	}

	getCategories(filters: ICommonFiltersV2): Observable<IDataV2<ICategory>> {
		return this.baseGatewayHttpService
			.get<IBaseV2<IDataV2<ICategory>>>(`category/all`, setFilter(filters))
			.pipe(map(response => response.data));
	}

	getSubCategories(filters: ICommonFiltersV2): Observable<IDataV2<ISubCategory>> {
		return this.baseGatewayHttpService
			.get<IBaseV2<IDataV2<ISubCategory>>>(`sub_category`, setFilter(filters))
			.pipe(map(response => response.data));
	}

	geAccountCode(filters: any): Observable<IDataV2<ICorpAccountCode>> {
		return this.baseGatewayHttpService
			.get<IBaseV2<IDataV2<ICorpAccountCode>>>(`account_code`, setFilter(filters))
			.pipe(map(response => response.data));
	}

	getRequiredFrom(filter: any): Observable<IDataV2<IRequiredForm>> {
		return this.baseGatewayHttpService
			.get<IBaseV2<IDataV2<IRequiredForm>>>(`required_form`, setFilter(filter))
			.pipe(map(response => response.data));
	}

	getTmt(filter: any): Observable<IDataV2<ITmt>> {
		return this.baseGatewayHttpService
			.get<IBaseV2<IDataV2<ITmt>>>(`tmt`, setFilter(filter))
			.pipe(map(response => response.data));
	}

	getSeverity(filter: any): Observable<IDataV2<ISeverityEnum>> {
		return this.baseGatewayHttpService
			.get<IBaseV2<IDataV2<ISeverityEnum>>>(`order_severity`, setFilter(filter))
			.pipe(map(response => response.data));
	}

	deleteDocument(itemID: string): Observable<IBaseV2<string>> {
		return this.baseGatewayHttpService.delete<IBaseV2<string>>(`bucket/${itemID}`, {}).pipe(map(response => response));
	}

	getSelfPayEnum(filter: any): Observable<IDataV2<IPriceParameter>> {
		return this.baseGatewayHttpService
			.get<IBaseV2<IDataV2<IPriceParameter>>>(`self_pay`, setFilter(filter))
			.pipe(map(response => response.data));
	}

	deleteMedicalDocument(itemID: string): Observable<IBaseV2<string>> {
		return this.baseGatewayHttpService
			.delete<IBaseV2<string>>(`patient_order/patient_bucket/${itemID}`, {})
			.pipe(map(response => response));
	}

	getToothAndArea(filter: ICommonFiltersV2): Observable<IDataV2<IToothAndArea>> {
		return this.baseGatewayHttpService
			.get<IBaseV2<IDataV2<IToothAndArea>>>(`dental/tooth-area`, setFilter(filter))
			.pipe(map(response => response.data));
	}

	updateBucketFileParent(parentId: number, fileBucketId: Array<number>): Observable<IAttachmentV2> {
		return this.baseGatewayHttpService
			.patch<IBaseV2<IAttachmentV2>>(`patient_order/patient_bucket/${parentId}`, fileBucketId)
			.pipe(map(response => response.data));
	}

	deleteBucketFileParent(bucketId: number): Observable<IBaseV2<string>> {
		return this.baseGatewayHttpService
			.delete<IBaseV2<string>>(`patient_order/patient_bucket/${bucketId}`, {})
			.pipe(map(response => response));
	}

	getRoomType(filters: IRoomTypeFilter): Observable<IDataV2<IRoomType>> {
		return this.baseGatewayHttpService
			.post<IBaseV2<IDataV2<IRoomType>>>(`room-type/list`, filters)
			.pipe(map(response => response.data));
	}

	getCmsFile(image_url: string): Observable<string> {
		return this.httpService.get<IBaseV2<string>>(image_url).pipe(map(response => response.data));
	}

	deleteBucketFileByIds(bucketId: number): Observable<IBaseV2<string>> {
		return this.baseGatewayHttpService
			.delete<IBaseV2<string>>(`bucket/${bucketId}`, {})
			.pipe(map(response => response));
	}

	deleteDocumentFile(endpoint: string, Ids: number): Observable<IBaseV2<string>> {
		return this.baseGatewayHttpService
			.delete<IBaseV2<string>>(`${endpoint}/${Ids}`, {})
			.pipe(map(response => response));
	}
}
