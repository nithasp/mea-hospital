import { CommonModule } from "@angular/common";
import { NgModule } from "@angular/core";
import { NameTranslationPipe } from "@shared/pipes/name-translation.pipe";
import { AppointmentHttpService } from "@shared/services/local-services/http/appointment-http.service";
import { ClinicHttpService } from "@shared/services/local-services/http/clinic-http.service";
import { CompanyHttpService } from "@shared/services/local-services/http/company-http.service";
import { DepartmentHttpService } from "@shared/services/local-services/http/department-http.service";
import { HospitalHttpService } from "@shared/services/local-services/http/hospital-http.service";
import { MassAddHttpService } from "@shared/services/local-services/http/mass-add-http.service";
import { MergePatientHttpService } from "@shared/services/local-services/http/merge-patient-http.service";
import { NoteAlertHttpService } from "@shared/services/local-services/http/note-alert-http.service";
import { NurseStationHttpService } from "@shared/services/local-services/http/nurse-station-http.service";
import { PatientHttpService } from "@shared/services/local-services/http/patient-http.service";
import { PaymentTypeHttpService } from "@shared/services/local-services/http/payment-type-http.service";
import { StaffHttpService } from "@shared/services/local-services/http/staff-http.service";
import { UserPreferenceHttpService } from "@shared/services/local-services/http/user-preference-http.service";
import { HospitalClinicStateService } from "@shared/services/local-services/state/hospital-clinic-state.service";
import { AppointmentWrapperService } from "@shared/services/local-services/wrapper/appointment-wrapper.service";
import { ClinicWrapperService } from "@shared/services/local-services/wrapper/clinic-wrapper.service";
import { CompanyWrapperService } from "@shared/services/local-services/wrapper/company-wrapper.service";
import { DepartmentWrapperService } from "@shared/services/local-services/wrapper/department-wrapper.service";
import { HospitalWrapperService } from "@shared/services/local-services/wrapper/hospital-wrapper.service";
import { MassAddWrapperService } from "@shared/services/local-services/wrapper/mass-add-wrapper.service";
import { MergePatientWrapperService } from "@shared/services/local-services/wrapper/merge-patient-wrapper.service";
import { NoteAlertWrapperService } from "@shared/services/local-services/wrapper/note-alert-wrapper.service";
import { NurseStationWrapperService } from "@shared/services/local-services/wrapper/nurse-station-wrapper.service";
import { PatientWrapperService } from "@shared/services/local-services/wrapper/patient-wrapper.service";
import { PaymentTypeWrapperService } from "@shared/services/local-services/wrapper/payment-type-wrapper.service";
import { ProgressStatusWrapperService } from "@shared/services/local-services/wrapper/progress-status-wrapper.service";
import { StaffWrapperService } from "@shared/services/local-services/wrapper/staff-wrapper.service";
import { UserPreferenceWrapperService } from "@shared/services/local-services/wrapper/user-preference-wrapper.service";

import { RegistrationRoutingModule } from "./registration-routing.module";
import { PayerTypeWrapperService } from "@shared/services/local-services/wrapper/payer-type-wrapper.service";
import { PayerTypeHttpService } from "@shared/services/local-services/http/payer-type-http.service";
import { CorpPatientBillingCodeWrapperService } from "@shared/services/local-services/wrapper/corp-patient-billing-code-wrapper.service";
import { CorpPatientBillingCodeHttpService } from "@shared/services/local-services/http/corp-patient-billing-code-http.service";
import { InsuranceManagementWrapperServices } from "@shared/services/local-services/wrapper/insurance-management-wrapper.services";
import { InsuranceManagementHttpServices } from "@shared/services/local-services/http/insurance-management-http.services";
import { GovernmentManagementWrapperServices } from "@shared/services/local-services/wrapper/government-management-wrapper.services";
import { GovernmentManagementHttpServices } from "@shared/services/local-services/http/government-management-http.services";
import { AppointmentManagementWrapperService } from "@shared/services/local-services/wrapper/appointment-management-wrapper.service";
import { AppointmentManagementHttpService } from "@shared/services/local-services/http/appointment-management-http.service";
import { PatientOrderWrapperService } from "@shared/services/local-services/wrapper/patient-order-wrapper.service";
import { PatientOrderHttpService } from "@shared/services/local-services/http/patient-order-http.service";

@NgModule({
	imports: [CommonModule, RegistrationRoutingModule],
	providers: [
		UserPreferenceWrapperService,
		UserPreferenceHttpService,
		PatientWrapperService,
		PatientHttpService,
		PaymentTypeWrapperService,
		PaymentTypeHttpService,
		CompanyWrapperService,
		CompanyHttpService,
		HospitalWrapperService,
		HospitalHttpService,
		ClinicWrapperService,
		ClinicHttpService,
		HospitalClinicStateService,
		StaffWrapperService,
		StaffHttpService,
		ProgressStatusWrapperService,
		AppointmentWrapperService,
		AppointmentHttpService,
		AppointmentManagementWrapperService,
		AppointmentManagementHttpService,
		NurseStationWrapperService,
		NurseStationHttpService,
		DepartmentHttpService,
		DepartmentWrapperService,
		MassAddWrapperService,
		MassAddHttpService,
		NameTranslationPipe,
		MergePatientWrapperService,
		MergePatientHttpService,
		NoteAlertWrapperService,
		NoteAlertHttpService,
		PayerTypeWrapperService,
		PayerTypeHttpService,
		CorpPatientBillingCodeWrapperService,
		CorpPatientBillingCodeHttpService,
		InsuranceManagementWrapperServices,
		InsuranceManagementHttpServices,
		GovernmentManagementWrapperServices,
		GovernmentManagementHttpServices,
    PatientOrderWrapperService,
    PatientOrderHttpService
	]
})
export class RegistrationModule {}
