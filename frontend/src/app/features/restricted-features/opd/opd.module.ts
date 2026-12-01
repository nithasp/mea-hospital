import { CommonModule } from "@angular/common";
import { NgModule } from "@angular/core";
import { ClinicHttpService } from "@shared/services/local-services/http/clinic-http.service";
import { CompanyHttpService } from "@shared/services/local-services/http/company-http.service";
import { DepartmentHttpService } from "@shared/services/local-services/http/department-http.service";
import { HospitalHttpService } from "@shared/services/local-services/http/hospital-http.service";
import { MedicalRecordManagementHttpService } from "@shared/services/local-services/http/medical-record-management-http.service";
import { NurseStationHttpService } from "@shared/services/local-services/http/nurse-station-http.service";
import { PatientHttpService } from "@shared/services/local-services/http/patient-http.service";
import { HospitalClinicStateService } from "@shared/services/local-services/state/hospital-clinic-state.service";
import { ClinicWrapperService } from "@shared/services/local-services/wrapper/clinic-wrapper.service";
import { CompanyWrapperService } from "@shared/services/local-services/wrapper/company-wrapper.service";
import { DepartmentWrapperService } from "@shared/services/local-services/wrapper/department-wrapper.service";
import { HospitalWrapperService } from "@shared/services/local-services/wrapper/hospital-wrapper.service";
import { MedicalRecordManagementWrapperService } from "@shared/services/local-services/wrapper/medical-record-management-wrapper.service";
import { NurseStationWrapperService } from "@shared/services/local-services/wrapper/nurse-station-wrapper.service";
import { PatientWrapperService } from "@shared/services/local-services/wrapper/patient-wrapper.service";

import { OpdRoutingModule } from "./opd-routing.module";

@NgModule({
	declarations: [],
	imports: [CommonModule, OpdRoutingModule],
	providers: [
		MedicalRecordManagementWrapperService,
		MedicalRecordManagementHttpService,
		DepartmentWrapperService,
		DepartmentHttpService,
		HospitalWrapperService,
		HospitalHttpService,
		NurseStationWrapperService,
		NurseStationHttpService,
		PatientWrapperService,
		PatientHttpService,
		CompanyWrapperService,
		CompanyHttpService,
		ClinicWrapperService,
		ClinicHttpService,
		HospitalClinicStateService
	]
})
export class OpdModule {}
