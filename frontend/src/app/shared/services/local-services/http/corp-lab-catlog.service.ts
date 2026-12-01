import { Injectable } from "@angular/core";
import { BaseGatewayHttpService } from "@shared/services/global-services/base/base-gateway-http.service";
import { setFilter } from "@shared/functions/form.functions";
import { IBaseV2, IDataV2 } from "@shared/models/interfaces/base/IBaseV2";
import { ICorpLabItem } from "@shared/models/interfaces/http/ICorpLabItem";

import { Observable } from "rxjs";
import { map } from "rxjs/operators";
import { CropLabClass } from "@shared/models/interfaces/http/ICorpLabClass";
import { ICropSpecimen } from "@shared/models/interfaces/http/ICorpSpecimen";
import { IIncomeType } from "@shared/models/interfaces/http/IIncomeType";
import { ISlPCode } from "@shared/models/interfaces/http/ISlPCode";
import { IRequiredForm } from "@shared/models/interfaces/http/IRequiredForm";
import { ITmt } from "@shared/models/interfaces/http/ITmt";
import { LabItemPayload } from "@shared/models/payload/corp-lab-item.payload";
import { ILabItem } from "@shared/models/interfaces/http/ILabItem";
import { IPatientCondition } from "@shared/models/interfaces/http/IPatientCondition";
import { ICorpAccountCode } from "@shared/models/interfaces/http/ICorpAccountCode";
import { ILabCategory } from "@shared/models/interfaces/http/ILabCategory";
import { ICategory, ISubCategory } from "@shared/models/interfaces/http/ICategory";
import { IUnit } from "@shared/models/interfaces/http/IUnit";

@Injectable()
export class LabCatLogHttpService {
	constructor(private baseGatewayHttpService: BaseGatewayHttpService) {}

	getLabClass(filters: any): Observable<IDataV2<CropLabClass>> {
		return this.baseGatewayHttpService
			.get<IBaseV2<IDataV2<CropLabClass>>>(`lab_class`, setFilter(filters))
			.pipe(map(response => response.data));
	}

	getLabSpecimen(filters: any): Observable<IDataV2<ICropSpecimen>> {
		return this.baseGatewayHttpService
			.get<IBaseV2<IDataV2<ICropSpecimen>>>(`lab_specimen`, setFilter(filters))
			.pipe(map(response => response.data));
	}

	getIncomeTypeList(filters: any): Observable<IDataV2<IIncomeType>> {
		return this.baseGatewayHttpService
			.get<IBaseV2<IDataV2<IIncomeType>>>(`income_type`, setFilter(filters))
			.pipe(map(response => response.data));
	}

	getSlpCode(filter: any): Observable<IDataV2<ISlPCode>> {
		return this.baseGatewayHttpService
			.get<IBaseV2<IDataV2<ISlPCode>>>(`slp_code`, setFilter(filter))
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

	getPatientCondition(filter: any): Observable<IDataV2<IPatientCondition>> {
		return this.baseGatewayHttpService
			.get<IBaseV2<IDataV2<IPatientCondition>>>(`patient_condition`, setFilter(filter))
			.pipe(map(response => response.data));
	}

	getLabItemList(filters: any): Observable<IDataV2<ILabItem>> {
		return this.baseGatewayHttpService
			.get<IBaseV2<IDataV2<ILabItem>>>(`lab_item`, setFilter(filters))
			.pipe(map(response => response.data));
	}

	geAccountCode(filters: any): Observable<IDataV2<ICorpAccountCode>> {
		return this.baseGatewayHttpService
			.get<IBaseV2<IDataV2<ICorpAccountCode>>>(`account_code`, setFilter(filters))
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

	getUnit(filters: any): Observable<IDataV2<IUnit>> {
		return this.baseGatewayHttpService
			.get<IBaseV2<IDataV2<IUnit>>>(`unit`, setFilter(filters))
			.pipe(map(response => response.data));
	}
}
