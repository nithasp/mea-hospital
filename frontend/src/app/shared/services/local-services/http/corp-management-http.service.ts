import { Injectable } from "@angular/core";
import { ErrorHandlerEnum } from "@shared/enums/error-handler.enum";
import { setFilter } from "@shared/functions";
import { IBaseV2, IDataV2 } from "@shared/models/interfaces/base/IBaseV2";
import { ICommonFiltersV2 } from "@shared/models/interfaces/base/IFiltersV2";
import { ICorpManagementPayerPlan } from "@shared/models/interfaces/http/ICorpManagementPayerPlan";
import { IPricing } from "@shared/models/interfaces/http/ICorpPharmacyItem";
import { BaseGatewayHttpService } from "@shared/services/global-services/base/base-gateway-http.service";
import { map, Observable } from "rxjs";

@Injectable()
export class CorpManagementHttpService {
	constructor(private _baseGatewayHttpService: BaseGatewayHttpService) {}

	getPayerPlans(filters: ICommonFiltersV2): Observable<IDataV2<ICorpManagementPayerPlan>> {
		return this._baseGatewayHttpService
			.getWrapper<IBaseV2<IDataV2<ICorpManagementPayerPlan>>>(
				`payer_plan`,
				ErrorHandlerEnum.CORPORATEMANAGEMENT_PAYER_PLAN,
				setFilter(filters)
			)
			.pipe(map(response => response?.data));
	}

  getPricingById(itemId: number, route: string, subRouter: string = 'item') : Observable<IPricing> {
    return this._baseGatewayHttpService.get<IBaseV2<IPricing>>(`${route}/${subRouter}/${itemId}`).pipe(map(response => response?.data));
  }

  getHistoryById(itemId: number, route: string) : Observable<{pricing: IPricing}[]> {
    return this._baseGatewayHttpService.get<IBaseV2<{pricing: IPricing}[]>>(`${route}/${itemId}/history`).pipe(map(response => response?.data));
  }
}
