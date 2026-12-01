import { map, Observable } from "rxjs";

import { Injectable } from "@angular/core";
import { setFilter } from "@shared/functions/form.functions";
import { IBaseV2, IDataV2 } from "@shared/models/interfaces/base/IBaseV2";
import { ICorpPatientBillingCode } from "@shared/models/interfaces/http/ICorpPatientBillingCode";
import { BaseGatewayHttpService } from "@shared/services/global-services/base/base-gateway-http.service";

import { CorpPatientBillingCodePayload } from "./../../../models/payload/corp-patient-billing-code.payload";

@Injectable()
export class CorpPatientBillingCodeHttpService {
	constructor(private baseGatewayHttpService: BaseGatewayHttpService) {}

	getPatientBillingItemList(filters: any): Observable<IDataV2<ICorpPatientBillingCode>> {
		return this.baseGatewayHttpService
			.get<IBaseV2<IDataV2<ICorpPatientBillingCode>>>(`patient_billing_code`, setFilter(filters))
			.pipe(map(response => response.data));
	}

	createBillingCodeInformation(payload: CorpPatientBillingCodePayload): Observable<ICorpPatientBillingCode> {
		return this.baseGatewayHttpService
			.post<IBaseV2<ICorpPatientBillingCode>>(`patient_billing_code`, payload)
			.pipe(map(response => response.data));
	}

	getPatientBillingItemById(id: number): Observable<ICorpPatientBillingCode> {
		return this.baseGatewayHttpService
			.get<IBaseV2<ICorpPatientBillingCode>>(`patient_billing_code/${id}`)
			.pipe(map(response => response.data));
	}

	updatePatientBillingItem(id: number, payload: CorpPatientBillingCodePayload): Observable<IBaseV2<string>> {
		return this.baseGatewayHttpService
			.patch<IBaseV2<string>>(`patient_billing_code/${id}`, payload)
			.pipe(map(response => response));
	}
}
