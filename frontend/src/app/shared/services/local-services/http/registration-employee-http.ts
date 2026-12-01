import { Injectable } from "@angular/core";
import { ErrorHandlerEnum } from "@shared/enums/error-handler.enum";
import { setFilter } from "@shared/functions";
import { IBaseV2, IDataV2 } from "@shared/models/interfaces/base/IBaseV2";
import { IEmployeePosition } from "@shared/models/interfaces/http/IEmployeePosition";
import { IOrganizationDivision } from "@shared/models/interfaces/http/IOrganizationDivision";
import { IOrganizationDivisionSection } from "@shared/models/interfaces/http/IOrganizationDivisionSection";
import { IRegistrationEmployee } from "@shared/models/interfaces/http/IRegistrationEmployee";
import { IRegistrationEmployeeDetail } from "@shared/models/interfaces/http/IRegistrationEmployeeDetail";
import { BaseGatewayHttpService } from "@shared/services/global-services/base/base-gateway-http.service";
import { map, Observable } from "rxjs";

@Injectable()
export class RegistrationEmployeeHttpService {
	constructor(private baseGatewayHttpService: BaseGatewayHttpService) {}

	getPatientList(filters: any): Observable<IDataV2<IRegistrationEmployee>> {
		return this.baseGatewayHttpService
			.getWrapperV2<IBaseV2<IDataV2<IRegistrationEmployee>>>(
				`hr/employee/list`,
				ErrorHandlerEnum.REGISTRATION_EMPLOYEE_LIST,
				setFilter(filters)
			)
			.pipe(map(response => response.data));
	}

	getPatientDetailByEmployeeId(employeeId: string): Observable<IRegistrationEmployeeDetail> {
		return this.baseGatewayHttpService
			.getWrapperV2<IBaseV2<IRegistrationEmployeeDetail>>(
				`hr/employee/${employeeId}/details`,
				ErrorHandlerEnum.REGISTRATION_EMPLOYEE_DETAIL
			)
			.pipe(map(response => response.data));
	}

	getEmployeePosition(): Observable<IEmployeePosition[]> {
		return this.baseGatewayHttpService
			.getV2<IBaseV2<IEmployeePosition[]>>(`hr/employee/position`)
			.pipe(map(response => response.data));
	}

	getOrganizationDivision(): Observable<IOrganizationDivision[]> {
		return this.baseGatewayHttpService
			.getV2<IBaseV2<IOrganizationDivision[]>>(`hr/organization/division`)
			.pipe(map(response => response.data));
	}

	getOrganizationDivisionSection(id: number): Observable<IOrganizationDivisionSection[]> {
		return this.baseGatewayHttpService
			.getV2<IBaseV2<IOrganizationDivisionSection[]>>(`hr/organization/division/${id}/section`)
			.pipe(map(response => response.data));
	}
}
