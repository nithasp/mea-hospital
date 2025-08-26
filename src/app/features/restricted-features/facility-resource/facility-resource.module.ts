import { CommonModule } from "@angular/common";
import { NgModule } from "@angular/core";
import { HospitalClinicService } from "@shared/services/global-services/wrapper/hospital-clinic.service";
import { BuildingHttpService } from "@shared/services/local-services/http/building-http.service";
import { ClinicHttpService } from "@shared/services/local-services/http/clinic-http.service";
import { DepartmentHttpService } from "@shared/services/local-services/http/department-http.service";
import { EquipmentHttpService } from "@shared/services/local-services/http/equipment-http.service";
import { FloorHttpService } from "@shared/services/local-services/http/floor-http.service";
import { HospitalHttpService } from "@shared/services/local-services/http/hospital-http.service";
import { HospitalRoomHttpService } from "@shared/services/local-services/http/hospital-room-http.service";
import { NurseStationHttpService } from "@shared/services/local-services/http/nurse-station-http.service";
import { HospitalClinicStateService } from "@shared/services/local-services/state/hospital-clinic-state.service";
import { BuildingWrapperService } from "@shared/services/local-services/wrapper/building-wrapper.service";
import { ClinicWrapperService } from "@shared/services/local-services/wrapper/clinic-wrapper.service";
import { DepartmentWrapperService } from "@shared/services/local-services/wrapper/department-wrapper.service";
import { EquipmentWrapperService } from "@shared/services/local-services/wrapper/equipment-wrapper.service";
import { FloorWrapperService } from "@shared/services/local-services/wrapper/floor-wrapper.service";
import { HospitalRoomWrapperService } from "@shared/services/local-services/wrapper/hospital-room-wrapper.service";
import { HospitalWrapperService } from "@shared/services/local-services/wrapper/hospital-wrapper.service";
import { NurseStationWrapperService } from "@shared/services/local-services/wrapper/nurse-station-wrapper.service";
import { ProgressStatusWrapperService } from "@shared/services/local-services/wrapper/progress-status-wrapper.service";

import { FacilityResourceRoutingModule } from "./facility-resource-routing.module";

@NgModule({
	declarations: [],
	imports: [CommonModule, FacilityResourceRoutingModule],
	providers: [
		HospitalWrapperService,
		HospitalHttpService,
		BuildingWrapperService,
		BuildingHttpService,
		FloorWrapperService,
		FloorHttpService,
		HospitalClinicStateService,
		ProgressStatusWrapperService,
		DepartmentWrapperService,
		DepartmentHttpService,
		ClinicHttpService,
		HospitalClinicService,
		EquipmentWrapperService,
		EquipmentHttpService,
		ClinicWrapperService,
		HospitalRoomWrapperService,
		HospitalRoomHttpService,
		NurseStationHttpService,
		HospitalRoomHttpService,
		NurseStationWrapperService
	]
})
export class FacilityResourceModule {}
