import { ChiefComplaintsComponent } from "src/app/features/restricted-features/opd/opd-patient-info/chief-complaints/chief-complaints.component";
import { DiagnosisComponent } from "src/app/features/restricted-features/opd/opd-patient-info/chief-complaints/diagnosis/diagnosis.component";
import { VisitSummaryComponent } from "src/app/features/restricted-features/opd/opd-patient-info/visit-summary/visit-summary.component";
import { VitalsAndNurseNoteComponent } from "src/app/features/restricted-features/opd/opd-patient-info/vitals-and-nurse-note/vitals-and-nurse-note.component";

import { NgModule } from "@angular/core";
import { RouterModule, Routes } from "@angular/router";
import { ConfirmationGuard } from "@shared/guards/confirmation.guard";

import { ConsultTransferComponent } from "./consult-transfer/consult-transfer.component";
import { DentalTreatmentComponent } from "./dental-treatment/dental-treatment.component";
import { OpdPatientInfoComponent } from "./opd-patient-info.component";
import { ReportsComponent } from "@shared/components/feature/lab-radiology-reports/reports.component";

const routes: Routes = [
	{
		path: "",
		component: OpdPatientInfoComponent,
		children: [
			{
				path: "",
				redirectTo: "summary",
				pathMatch: "full"
			},
			{
				path: "summary",
				component: VisitSummaryComponent
			},
			{
				path: "nurse-note",
				component: VitalsAndNurseNoteComponent
			},
			{
				path: "chief-complaints",
				component: ChiefComplaintsComponent
			},
			{
				path: "examination-note",
        loadChildren: () =>
					import("./examination-note/examination-note.module").then(m => m.ExaminationNoteModule),
				data: {
					preload: true
				}
			},
			{
				path: "diagnosis",
				component: DiagnosisComponent
			},
			{
				path: "certificate-forms",
				loadChildren: () =>
					import("./certificate-and-forms/certificate-and-forms.module").then(m => m.CertificateAndFormsModule),
				data: {
					preload: true
				}
			},
			{
				path: "patient-order",
				loadChildren: () => import("./patient-order/patient-order.module").then(m => m.PatientOrderModule),
				data: {
					preload: true
				}
			},
			{
				path: "or-request",
				loadChildren: () => import("./orrequest/orrequest.module").then(m => m.OrrequestModule),
				data: {
					preload: true
				}
			},
			{
				path: "consult-transfer",
				component: ConsultTransferComponent
				// canDeactivate: [ConfirmationGuard]
			},
			{
				path: "dental-treatment",
				component: DentalTreatmentComponent,
			//	canDeactivate: [ConfirmationGuard]
			},
			{
				path: "patient-appointment",
				loadChildren: () =>
					import("./patient-appointment/patient-appointment.module").then(m => m.PatientAppointmentModule),
				data: {
					preload: true
				}
			},
			{
				path: "reports",
				component: ReportsComponent
			},
			{
				path: "admit-request",
				loadComponent: () => import("./admit-request/admit-request.component").then(m => m.AdmitRequestComponent),
				data: {
					preload: true
				}
			},
			{
				path: "emergency-accident",
				loadComponent: () => import("./emergency-and-accident/emergency-and-accident.component").then(m => m.EmergencyAndAccidentComponent),
				data: {
					preload: true
				}
			},
      {
				path: "checkup",
				loadChildren: () => import("./opd-checkup/opd-checkup.module").then(m => m.OpdCheckupModule),
				data: {
					preload: true
				}
			}
		]
	}
];

@NgModule({
	imports: [RouterModule.forChild(routes)],
	exports: [RouterModule]
})
export class OpdPatientInfoRoutingModule {}
