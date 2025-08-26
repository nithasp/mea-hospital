import { Observable } from "rxjs";
import { map } from "rxjs/operators";

import { Injectable } from "@angular/core";
import { setFilter } from "@shared/functions/form.functions";
import { IPageableData } from "@shared/models/interfaces/base/IBase";
import { IBaseV2 } from "@shared/models/interfaces/base/IBaseV2";
import { ICommonFilters } from "@shared/models/interfaces/base/IFilters";
import { BaseGatewayHttpService } from "@shared/services/global-services/base/base-gateway-http.service";
import { BaseHttpService } from "@shared/services/global-services/base/base-http.service";

@Injectable()
export class SelfPayHttpService {
	constructor(private baseHttpService: BaseHttpService, private baseGatewayHttpService: BaseGatewayHttpService) {}
	getSelfPay(pageConfig: ICommonFilters): Observable<IPageableData<any>> {
		return this.baseGatewayHttpService
			.get<IBaseV2<IPageableData<any>>>(`self_pay`, setFilter(pageConfig))
			.pipe(map(response => response?.data));
	}

	updateSelfPay(id: number): Observable<any> {
		return this.baseGatewayHttpService.patch<IBaseV2<any>>(`self_pay/${id}`, {}).pipe(map(response => response.data));
	}
}
