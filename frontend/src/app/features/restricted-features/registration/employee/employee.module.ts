import { NgModule } from "@angular/core";
import { CommonModule } from "@angular/common";
import { EmployeeRoutingModule } from "./employee-routing.module";
import { TRANSLOCO_SCOPE } from "@jsverse/transloco";
import { RegistrationEmployeeWrapperService } from "@shared/services/local-services/wrapper/registration-employee-wrapper.service";
import { RegistrationEmployeeHttpService } from "@shared/services/local-services/http/registration-employee-http";

@NgModule({
	imports: [CommonModule, EmployeeRoutingModule],
	providers: [
		{ provide: TRANSLOCO_SCOPE, useValue: "registration" },
		RegistrationEmployeeWrapperService,
		RegistrationEmployeeHttpService
	]
})
export class EmployeeModule {}
