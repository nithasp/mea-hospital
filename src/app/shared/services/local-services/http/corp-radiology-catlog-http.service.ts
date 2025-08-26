import { Injectable } from "@angular/core";
import { BaseGatewayHttpService } from "@shared/services/global-services/base/base-gateway-http.service";
import { setFilter } from "@shared/functions/form.functions";
import { IBaseV2, IDataV2 } from "@shared/models/interfaces/base/IBaseV2";

import { Observable } from "rxjs";
import { map } from "rxjs/operators";
import { IModalityType } from "@shared/models/interfaces/http/IModalityType";
import { ITmt } from "@shared/models/interfaces/http/ITmt";
import { ICorpAccountCode } from "@shared/models/interfaces/http/ICorpAccountCode";
import { IRequiredForm } from "@shared/models/interfaces/http/IRequiredForm";
import { ICategory, ISubCategory } from "@shared/models/interfaces/http/ICategory";
import { IUnit } from "@shared/models/interfaces/http/IUnit";
import { IMedicalCodeParent } from "@shared/models/interfaces/http/IMedicalCodeParent";
import { IMedicalCodeChild } from "@shared/models/interfaces/http/IMedicalCodeChild";

@Injectable()
export class RadiologyCatlogHttpService {
	constructor(private baseGatewayHttpService: BaseGatewayHttpService) {}

	getModalityType(filters: any): Observable<IDataV2<IModalityType>> {
		return this.baseGatewayHttpService
			.get<IBaseV2<IDataV2<IModalityType>>>(`modality`, setFilter(filters))
			.pipe(map(response => response.data));
	}

	getLabCategroy(filters: any): Observable<IDataV2<ICategory>> {
		return this.baseGatewayHttpService
			.get<IBaseV2<IDataV2<ICategory>>>(`category`, setFilter(filters))
			.pipe(map(response => response.data));
	}

	getLabSubCategroy(filters: any): Observable<IDataV2<ISubCategory>> {
		return this.baseGatewayHttpService
			.get<IBaseV2<IDataV2<ISubCategory>>>(`sub_category`, setFilter(filters))
			.pipe(map(response => response.data));
	}

	getTmt(filter: any): Observable<IDataV2<ITmt>> {
		return this.baseGatewayHttpService
			.get<IBaseV2<IDataV2<ITmt>>>(`tmt`, setFilter(filter))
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

	getUnit(filters: any): Observable<IDataV2<IUnit>> {
		return this.baseGatewayHttpService
			.get<IBaseV2<IDataV2<IUnit>>>(`unit`, setFilter(filters))
			.pipe(map(response => response.data));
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
}
