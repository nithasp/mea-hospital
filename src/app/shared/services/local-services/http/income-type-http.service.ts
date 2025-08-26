import { map, Observable } from "rxjs";

import { Injectable } from "@angular/core";
import { setFilter } from "@shared/functions/form.functions";
import { IBaseV2, IDataV2 } from "@shared/models/interfaces/base/IBaseV2";
import { IEnumData } from "@shared/models/interfaces/http/IEnumData";
import { IIncomeType } from "@shared/models/interfaces/http/IIncomeType";
import { IncomeTypePayload } from "@shared/models/payload/income-type.payload";
import { BaseGatewayHttpService } from "@shared/services/global-services/base/base-gateway-http.service";

@Injectable()
export class IncomeTypeHttpService {
	constructor(private baseGatewayHttpService: BaseGatewayHttpService) {}

	addIncomeType(payload: IncomeTypePayload): Observable<IIncomeType> {
		return this.baseGatewayHttpService
			.post<IBaseV2<IIncomeType>>(`income_type`, payload)
			.pipe(map(response => response.data));
	}

	updateIncomeType(IncomeTypeId: number, payload: IncomeTypePayload): Observable<IIncomeType> {
		return this.baseGatewayHttpService
			.patch<IBaseV2<IIncomeType>>(`income_type/${IncomeTypeId}`, payload)
			.pipe(map(response => response.data));
	}

	getIncomeTypeById(IncomeTypeId: number): Observable<IIncomeType> {
		return this.baseGatewayHttpService
			.get<IBaseV2<IIncomeType>>(`income_type/${IncomeTypeId}`)
			.pipe(map(response => response.data));
	}

	getIncomeTypeList(filters: any): Observable<IDataV2<IIncomeType>> {
		return this.baseGatewayHttpService
			.get<IBaseV2<IDataV2<IIncomeType>>>(`income_type`, setFilter(filters))
			.pipe(map(response => response.data));
	}

	getUploadedRecords(filters: any, file_id: number): Observable<IDataV2<IIncomeType>> {
		return this.baseGatewayHttpService
			.get<IBaseV2<IDataV2<IIncomeType>>>(`bulk_upload/income_type/${file_id}`, setFilter(filters))
			.pipe(map(response => response.data));
	}

	getIncomeTypeHistoryLogs(incomeTypeId: number): Observable<IDataV2<IIncomeType>> {
		return this.baseGatewayHttpService
			.get<IBaseV2<IDataV2<IIncomeType>>>(`income_type/logs/${incomeTypeId}`)
			.pipe(map(response => response.data));
	}
}
