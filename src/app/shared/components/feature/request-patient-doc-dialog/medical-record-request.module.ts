import { CommonModule } from "@angular/common";
import { NgModule } from "@angular/core";
import { TranslocoModule } from "@jsverse/transloco";
import { RequestPatientDocDialogComponent } from "@shared/components/feature/request-patient-doc-dialog/request-patient-doc-dialog.component";
import { RequestPatientDocFormComponent } from "@shared/components/feature/request-patient-doc-dialog/request-patient-doc-form/request-patient-doc-form.component";
import { ClinicHttpService } from "@shared/services/local-services/http/clinic-http.service";
import { DepartmentHttpService } from "@shared/services/local-services/http/department-http.service";
import { HospitalHttpService } from "@shared/services/local-services/http/hospital-http.service";
import { MedicalRecordManagementHttpService } from "@shared/services/local-services/http/medical-record-management-http.service";
import { NurseStationHttpService } from "@shared/services/local-services/http/nurse-station-http.service";
import { PatientHttpService } from "@shared/services/local-services/http/patient-http.service";
import { DepartmentWrapperService } from "@shared/services/local-services/wrapper/department-wrapper.service";
import { HospitalWrapperService } from "@shared/services/local-services/wrapper/hospital-wrapper.service";
import { MedicalRecordManagementWrapperService } from "@shared/services/local-services/wrapper/medical-record-management-wrapper.service";
import { NurseStationWrapperService } from "@shared/services/local-services/wrapper/nurse-station-wrapper.service";
import { PatientWrapperService } from "@shared/services/local-services/wrapper/patient-wrapper.service";
import { ButtonComponent } from "@ui/button/button.component";
import { InputDateComponent } from "@ui/controls/input-date/input-date.component";
import { InputRadioComponent } from "@ui/controls/input-radio/input-radio.component";
import { InputTextComponent } from "@ui/controls/input-text/input-text.component";
import { InputTextareaComponent } from "@ui/controls/input-textarea/input-textarea.component";
import { SelectComponent } from "@ui/controls/select/select.component";
import { DialogComponent } from "@ui/dialogs/dialog/dialog.component";
import { ModalComponent } from "@ui/dialogs/modal/modal.component";
import { IconComponent } from "@ui/icon/icon.component";

import { MedicalRecordRequestInfoPrintComponent } from "../../../../features/restricted-features/registration/medical-record-mgmt/medical-record-reports/medical-record-request-info-print/medical-record-request-info-print.component";
import { TextInfoComponent } from "../../../../ui/text/text-info/text-info.component";
import { IsEmptyPipe } from "../../../pipes/is-empty.pipe";
import { PersonComponent } from "../../wrapper/person/person.component";
import { WardSetupWrapperService } from "@shared/services/local-services/wrapper/ward-setup-wrapper.service";
import { WardSetupHttpService } from "@shared/services/local-services/http/ward-setup-item-http.service";

@NgModule({
	declarations: [RequestPatientDocDialogComponent, RequestPatientDocFormComponent],
	providers: [
		MedicalRecordManagementWrapperService,
		MedicalRecordManagementHttpService,
		NurseStationHttpService,
		HospitalWrapperService,
		PatientWrapperService,
		DepartmentWrapperService,
		NurseStationWrapperService,
		HospitalHttpService,
		PatientHttpService,
		DepartmentHttpService,
		ClinicHttpService,
    WardSetupWrapperService,
    WardSetupHttpService
	],
	imports: [
		CommonModule,
		SelectComponent,
		TranslocoModule,
		InputTextComponent,
		InputTextareaComponent,
		InputDateComponent,
		InputRadioComponent,
		ModalComponent,
		DialogComponent,
		ButtonComponent,
		IconComponent,
		TextInfoComponent,
		PersonComponent,
		IsEmptyPipe,
		MedicalRecordRequestInfoPrintComponent
	]
})
export class MedicalRecordRequestModule {}
